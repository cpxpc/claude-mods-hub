// Copyright 2026 cpxpc
// SPDX-License-Identifier: Apache-2.0
//
// Usage Statusline: model, context %, folder and effort, with 5-hour and
// weekly usage bars, drawn in the status line under the prompt.
//
// session.start, session.measure, turn.complete: read the figures again.
// turn.step: note the effort the main conversation's request really carries.
// ui.render (StatusLine): draw up to three rows in place of the output of the
// `statusLine` command, if the settings name one.
//
// The host reads on(...) and $.noun.method(...) from source, so they are
// spelled literally, and helpers that take $ are top-level functions.

// 256-colour palette numbers, so every terminal draws the same shades.
const BLUE = "ansi256(75)";
const TEAL = "ansi256(80)";
const LABEL = "ansi256(245)";
const DIM = "ansi256(240)";
const GREEN = "ansi256(114)";
const AMBER = "ansi256(214)";
const RED = "ansi256(203)";

// Each level's dots, out of five, and their colour.
const EFFORTS = {
  low: { dots: 1, color: "ansi256(245)" },
  medium: { dots: 2, color: "ansi256(80)" },
  high: { dots: 3, color: "ansi256(141)" },
  xhigh: { dots: 4, color: "ansi256(177)" },
  max: { dots: 5, color: "ansi256(207)" },
};

// A bar is CELLS wide and moves in eighths of a cell.
const CELLS = 12;
const EIGHTHS = ["", "▏", "▎", "▍", "▌", "▋", "▊", "▉"];

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// The last reading: { model, percent, folder, limits }, or null before one.
let now = null;
// Known from the first request on; before that, the mod API doesn't give it.
let effort;

export function register(on) {
  on("session.start", async ($, e, next) => {
    const result = await next(e);
    await refresh($);
    return result;
  });

  on("session.measure", async ($, e, next) => {
    await refresh($);
    return next(e);
  });

  on("turn.step", async function* ($, e, next) {
    if (!e.agentId && e.effort !== effort) {
      effort = e.effort;
      $.ui.invalidate("ui.render");
    }
    return yield* next(e);
  });

  on("turn.complete", async ($, e, next) => {
    const result = await next(e);
    if (!e.agentId) {
      await refresh($);
    }
    return result;
  });

  on("ui.render", { component: "StatusLine" }, ($, e, next) => {
    if (!now) {
      return next(e);
    }
    const { Box, Text } = $.ui.resolve(e);
    const rows = [summary(Text)];
    for (const [kind, label, withDate] of [["five_hour", "current", false], ["seven_day", "weekly ", true]]) {
      const limit = now.limits.find((l) => l.kind === kind);
      if (limit) {
        rows.push(usage(Text, label, limit, withDate));
      }
    }
    return Box({ flexDirection: "column", children: rows.slice(0, e.props.maxRows) });
  });
}

async function refresh($) {
  try {
    // The "summary" breakdown is estimated locally and sends no request. Its
    // rawMaxTokens is the limit /context measures against, which can be smaller
    // than the model's full window (context.window).
    const { context, rateLimits } = await $.session.usage({ breakdown: "summary" });
    const limit = context.breakdown?.rawMaxTokens || context.window;
    const cwd = await $.session.cwd();
    now = {
      model: context.breakdown?.modelLabel || (await $.session.model()) || "Claude",
      percent: limit ? Math.round(((context.tokens ?? 0) / limit) * 100) : 0,
      folder: cwd.split(/[\\/]/).filter(Boolean).pop() ?? cwd,
      limits: rateLimits,
    };
    $.ui.invalidate("ui.render");
  } catch {
    // No reading this time; the line keeps the last one.
  }
}

function summary(Text) {
  const parts = [
    Text({ color: BLUE, bold: true, children: `◆ ${now.model}` }),
    separator(Text),
    Text({ color: LABEL, children: "ctx " }),
    Text({ color: levelColor(now.percent), children: `${now.percent}%` }),
  ];
  if (now.folder) {
    parts.push(separator(Text), Text({ color: TEAL, children: `▸ ${now.folder}` }));
  }
  const level = EFFORTS[effort];
  if (level) {
    const dots = "●".repeat(level.dots) + "○".repeat(5 - level.dots);
    parts.push(separator(Text), Text({ color: level.color, children: `${dots} ${effort}` }));
  }
  return Text({ wrap: "truncate-end", children: parts });
}

function separator(Text) {
  return Text({ color: DIM, children: "  ·  " });
}

function levelColor(percent) {
  if (percent >= 80) return RED;
  return percent >= 50 ? AMBER : GREEN;
}

function usage(Text, label, limit, withDate) {
  const percent = Math.max(0, Math.min(100, Math.trunc(limit.percentUsed)));
  const color = levelColor(percent);
  // Anything above 0% shows at least the thinnest step.
  const eighths = Math.max(percent > 0 ? 1 : 0, Math.floor((percent * CELLS * 8 + 50) / 100));
  const fill = "█".repeat(Math.floor(eighths / 8)) + EIGHTHS[eighths % 8];
  const parts = [
    Text({ color: LABEL, children: label }),
    " ",
    Text({ color, children: fill }),
    Text({ color: DIM, children: "░".repeat(CELLS - fill.length) }),
    " ",
    Text({ color, children: `${String(percent).padStart(3)}%` }),
  ];
  const at = new Date(limit.resetsAt ?? NaN);
  if (!Number.isNaN(at.getTime())) {
    parts.push("  ", Text({ color: DIM, children: "↻" }), Text({ dimColor: true, children: ` ${resetTime(at, withDate)}` }));
    const left = countdown(Math.floor((at.getTime() - Date.now()) / 1000));
    if (left) {
      parts.push(" ", Text({ color: DIM, children: `(in ${left})` }));
    }
  }
  return Text({ wrap: "truncate-end", children: parts });
}

// Local time, as "7:50pm" or "mon dec 28, 7:00am".
function resetTime(at, withDate) {
  const hours = at.getHours();
  const time = `${hours % 12 || 12}:${String(at.getMinutes()).padStart(2, "0")}${hours < 12 ? "am" : "pm"}`;
  return withDate ? `${DAYS[at.getDay()]} ${MONTHS[at.getMonth()]} ${at.getDate()}, ${time}` : time;
}

// "4d 13h" or "1h 59m"; nothing once the time has passed.
function countdown(seconds) {
  if (seconds <= 0) return "";
  if (seconds > 86400) return `${Math.floor(seconds / 86400)}d ${Math.floor((seconds % 86400) / 3600)}h`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}
