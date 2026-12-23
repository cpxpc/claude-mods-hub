# Usage Statusline

A Claude Code mod that draws the status line under the prompt: model, context use, folder and effort, plus bars for your 5-hour and weekly usage limits.

This is cpxpc's own work. It is not one of Anthropic's sample mods.

```text
Opus 5.6 │ ✍️ 8% │ my-project │ ● medium
current ○○○○○○○○○○   3% ⟳ 7:50pm
weekly  ○○○○○○○○○○   1% ⟳ dec 28, 7:00am
```

| Part | What it shows |
| --- | --- |
| `Opus 5.6` | The session's model |
| `✍️ 8%` | Context used, measured against the session's real auto-compact limit (for example 400k), as `/context` does |
| `my-project` | The current folder's name |
| `● medium` | The effort level of the last request |
| `current` | 5-hour usage, and when it resets in your local time |
| `weekly` | 7-day usage, and when it resets |

## Try it for one session

From this repository's folder:

```bash
claude --plugin-dir ./usage-statusline
```

## Install

```bash
claude plugin marketplace add cpxpc/claude-mods-hub
claude plugin install usage-statusline@claude-mods-hub --scope user
```

It needs no settings, and no `jq` or shell script.

## If you already have a status line

The mod takes the place of whatever your `statusLine` setting prints, so nothing shows twice. The command still runs in the background; remove the setting if you no longer need it. Uninstall the mod and your own status line comes back.

If your organization's managed settings name the command, Claude Code always draws that output, and this mod's rows go under it.

## Good to know

- **Effort appears after the first request.** Mods can't read the session's effort before then. A change made with `/effort` shows on the next request.
- **Context reads 0% until the first response.**
- **The usage bars need a Claude subscription.** Without limits to report, only the first row shows.
- **It can be cut short.** Claude Code gives the status line up to five rows, and fewer when the screen is crowded.
- **It replaces other mods' status lines** if they load beneath it.
- **Terminal only.** Claude Code doesn't draw a status line on other surfaces.
- **Private.** The mod sends nothing and saves nothing.

Tested on Claude Code 2.1.357, on macOS. Earlier versions haven't been tested.

## Licence

Copyright 2026 cpxpc. Licensed under the Apache License, Version 2.0; see the [LICENSE](../LICENSE) in the repository root. Unofficial, and not affiliated with or endorsed by Anthropic.
