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
const GREEN = "ansi256(71)";
const TEAL = "ansi256(73)";
const PURPLE = "ansi256(141)";
const GREY = "ansi256(242)";
const DARK_GREEN = "ansi256(65)";

const DOTS = 10;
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
    for (const [kind, label, withDate] of [["five_hour", "current", false], ["seven_day", "weekly", true]]) {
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
    Text({ color: BLUE, children: now.model }),
    separator(Text),
    "✍️ ",
    Text({ color: GREEN, children: `${now.percent}%` }),
    separator(Text),
    Text({ color: TEAL, children: now.folder }),
  ];
  if (effort !== undefined) {
    parts.push(separator(Text), Text({ color: PURPLE, children: `● ${effort}` }));
  }
  return Text({ wrap: "truncate-end", children: parts });
}

function separator(Text) {
  return Text({ color: GREY, children: " │ " });
}

function usage(Text, label, limit, withDate) {
  const percent = Math.trunc(limit.percentUsed);
  const full = Math.max(0, Math.min(DOTS, Math.floor((percent + 5) / 10)));
  const parts = [
    label.padEnd(8),
    Text({ color: GREEN, children: "●".repeat(full) }),
    Text({ color: DARK_GREEN, children: "○".repeat(DOTS - full) }),
    Text({ color: GREEN, children: ` ${`${percent}%`.padStart(4)}` }),
  ];
  const resets = resetTime(limit.resetsAt, withDate);
  if (resets) {
    parts.push(Text({ color: GREY, children: " ⟳" }), ` ${resets}`);
  }
  return Text({ wrap: "truncate-end", children: parts });
}

// Local time, as "7:50pm" or "dec 28, 7:00am".
function resetTime(iso, withDate) {
  const at = new Date(iso ?? NaN);
  if (Number.isNaN(at.getTime())) {
    return "";
  }
  const hours = at.getHours();
  const time = `${hours % 12 || 12}:${String(at.getMinutes()).padStart(2, "0")}${hours < 12 ? "am" : "pm"}`;
  return withDate ? `${MONTHS[at.getMonth()]} ${at.getDate()}, ${time}` : time;
}
