# claude-mods-hub

Four [Claude Code](https://code.claude.com/docs/en/plugins) mods, ready to install from one marketplace. Three were made by Anthropic's Claude Code DevRel team and are repackaged here, with a fix to Token Weather. The fourth, Usage Statusline, is [my own](#my-own-mod-usage-statusline).

## Anthropic's mods

| Mod | What it does |
| --- | --- |
| [`token-weather`](token-weather/) (modified) | Shows a live forecast of your context window above the prompt. |
| [`blast-radius`](blast-radius/) | Holds risky shell commands (`rm -rf`, `git reset --hard`, force pushes, migrations) and shows what they would change, with Proceed and Cancel buttons. |
| [`replay-theater`](replay-theater/) | Lets you step through the file edits Claude made in the last turn, one diff at a time. Open it with `/replay`. |

## My own mod: Usage Statusline

[`usage-statusline`](usage-statusline/) was made by cpxpc. **It is not from Anthropic.** It draws the status line under the prompt: model, context use, folder and effort, plus bars for your 5-hour and weekly usage limits. It comes in three styles: `original` (the default, shown here), `restyled` and `thin`. See [its README](usage-statusline/#pick-a-style) for samples and how to pick one.

```text
Opus 5.6 │ ✍️ 8% │ my-project │ ● medium
current ●●●●●●○○○○  57% ⟳ 7:50pm
weekly  ○○○○○○○○○○   1% ⟳ dec 28, 7:00am
```

It takes the place of your existing `statusLine` output while it's installed. If you installed it before version 0.3.0, updating switches you to `original`.

Prefer a plain script to a mod? The same three styles are in [`statusline-scripts`](statusline-scripts/).

## Install

You need Claude Code 2.1.287 or later. Usage Statusline has only been tested on 2.1.357.

```bash
claude plugin marketplace add cpxpc/claude-mods-hub
claude plugin install token-weather@claude-mods-hub --scope user
claude plugin install blast-radius@claude-mods-hub --scope user
claude plugin install replay-theater@claude-mods-hub --scope user
claude plugin install usage-statusline@claude-mods-hub --scope user
```

Then start a new session. If you already installed Anthropic's mods from `claude-code-playground-mods`, uninstall those copies first.

To remove one: `claude plugin uninstall <name>@claude-mods-hub --scope user`

## Good to know

- **Blast Radius needs a screen.** In a headless `claude -p` test it refused `rm -rf` instead of asking.
- **One mod at a time can draw above the prompt.** If another mod takes that line in a narrow terminal, Blast Radius's buttons may not show. About 144 columns gives it its own side pane.
- **The READMEs of Anthropic's three mods are the originals.** Their install steps point to the original repository.

## What's changed from Anthropic's originals

Only `token-weather/hooks/token-weather.mjs`:

- The total and percentage use `rawMaxTokens`, the session's real auto-compact limit (for example 400k), instead of the model's full window (1M). They now match `/context`.
- The total is hidden until the first response, because Claude Code reports the full window until then.

Token Weather's own README and screenshots still describe the original behaviour. Blast Radius and Replay Theater are unchanged.

## Credit and licence

Token Weather, Blast Radius and Replay Theater: original source [anthropics/claude-code-playground, `claude-code/mods`](https://github.com/anthropics/claude-code-playground/tree/569c5283d9a0a7ee7938df85bb32e4f48cbb8c86/claude-code/mods). Copyright 2026 Anthropic PBC.

Usage Statusline: copyright 2026 cpxpc.

All four are licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE). Shared as-is, with no support.

This is an unofficial repository, not affiliated with or endorsed by Anthropic. Claude and Anthropic are trademarks of Anthropic, PBC.
