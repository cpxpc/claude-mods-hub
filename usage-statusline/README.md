# Usage Statusline

A Claude Code mod that draws the status line under the prompt: model, context use, folder and effort, plus bars for your 5-hour and weekly usage limits.

This is cpxpc's own work. It is not one of Anthropic's sample mods.

It comes in three styles.

**`original`** (the default): circles, one for every 10%.

```text
Opus 5.6 │ ✍️ 8% │ my-project │ ● medium
current ●●●●●●○○○○  57% ⟳ 7:50pm
weekly  ○○○○○○○○○○   1% ⟳ dec 28, 7:00am
```

**`restyled`**: fine-step bars on a shaded track, effort dots, and countdowns to each reset.

```text
◆ Opus 5.6  ·  ctx 8%  ·  ▸ my-project  ·  ●●○○○ medium
current ██████▉░░░░░  57%  ↻ 7:50pm (in 1h 59m)
weekly  ▏░░░░░░░░░░░   1%  ↻ mon dec 28, 7:00am (in 4d 13h)
```

**`thin`**: the same as `restyled`, with a thin, light grey track. Try it if `░` looks like a heavy block in your font.

```text
◆ Opus 5.6  ·  ctx 8%  ·  ▸ my-project  ·  ●●○○○ medium
current ██████▉─────  57%  ↻ 7:50pm (in 1h 59m)
weekly  ▏───────────   1%  ↻ mon dec 28, 7:00am (in 4d 13h)
```

In `restyled` and `thin`, the bars and all three percentages are green, then amber from 50% and red from 80%.

## What it shows

- **Model**, then **context used**. The percentage is measured against the session's real auto-compact limit (for example 400k), as `/context` does.
- **Folder**, then the **effort** level of the last request.
- **`current`**: your 5-hour usage, and when it resets in your local time.
- **`weekly`**: your 7-day usage, and when it resets.

## Pick a style

When you install it:

```bash
claude plugin install usage-statusline@claude-mods-hub --scope user --config style=thin
```

Later, open `/config` in Claude Code and change the mod's **Style** row. Or set it in `~/.claude/settings.json`:

```json
{
  "pluginConfigs": {
    "usage-statusline@claude-mods-hub": {
      "options": { "style": "thin" }
    }
  }
}
```

Any other value counts as `original`.

## Updating from 0.2.0 or earlier

Version 0.2.0 had only the `restyled` look. `original` is now the default, so **after updating you'll see the circles**. To keep the look you had, set `style` to `restyled`.

## Try it for one session

From this repository's folder:

```bash
claude --plugin-dir ./usage-statusline
```

To try another style, add it for that session:

```bash
claude --plugin-dir ./usage-statusline --settings '{"pluginConfigs":{"usage-statusline":{"options":{"style":"thin"}}}}'
```

## Install

```bash
claude plugin marketplace add cpxpc/claude-mods-hub
claude plugin install usage-statusline@claude-mods-hub --scope user
```

It works without any settings, and needs no `jq` or shell script.

## If you already have a status line

The mod takes the place of whatever your `statusLine` setting prints, so nothing shows twice. The command still runs in the background; remove the setting if you no longer need it. Uninstall the mod and your own status line comes back.

If your organization's managed settings name the command, Claude Code always draws that output, and this mod's rows go under it.

## Good to know

- **Effort appears after the first request.** Mods can't read the session's effort before then. A change made with `/effort` shows on the next request.
- **Context reads 0% until the first response.**
- **The countdown (`restyled` and `thin`) moves when the line redraws**, such as after a reply. It doesn't tick while the session is idle.
- **The usage bars need a Claude subscription.** Without limits to report, only the first row shows.
- **It can be cut short.** Claude Code gives the status line up to five rows, and fewer when the screen is crowded.
- **It replaces other mods' status lines** if they load beneath it.
- **Terminal only.** Claude Code doesn't draw a status line on other surfaces.
- **Private.** The mod sends nothing and saves nothing.

Tested on Claude Code 2.1.357, on macOS. Earlier versions haven't been tested.

## Licence

Copyright 2026 cpxpc. Licensed under the Apache License, Version 2.0; see the [LICENSE](../LICENSE) in the repository root. Unofficial, and not affiliated with or endorsed by Anthropic.
