# claude-mods-hub

Three [Claude Code](https://code.claude.com/docs/en/plugins) mods, ready to install from one marketplace. They were made by Anthropic's Claude Code DevRel team; this repository repackages them, with a fix to Token Weather.

| Mod | What it does |
| --- | --- |
| [`token-weather`](token-weather/) (modified) | Shows a live forecast of your context window above the prompt. |
| [`blast-radius`](blast-radius/) | Holds risky shell commands (`rm -rf`, `git reset --hard`, force pushes, migrations) and shows what they would change, with Proceed and Cancel buttons. |
| [`replay-theater`](replay-theater/) | Lets you step through the file edits Claude made in the last turn, one diff at a time. Open it with `/replay`. |

## Install

You need Claude Code 2.1.287 or later.

```bash
claude plugin marketplace add cpxpc/claude-mods-hub
claude plugin install token-weather@claude-mods-hub --scope user
claude plugin install blast-radius@claude-mods-hub --scope user
claude plugin install replay-theater@claude-mods-hub --scope user
```

Then start a new session. If you already installed these mods from `claude-code-playground-mods`, uninstall those copies first.

To remove one: `claude plugin uninstall <name>@claude-mods-hub --scope user`

## Good to know

- **Blast Radius needs a screen.** In a headless `claude -p` test it refused `rm -rf` instead of asking.
- **One mod at a time can draw above the prompt.** If another mod takes that line in a narrow terminal, Blast Radius's buttons may not show. About 144 columns gives it its own side pane.
- **Each mod's own README is Anthropic's original.** Its install steps point to the original repository.

## What's changed from the original

Only `token-weather/hooks/token-weather.mjs`:

- The total and percentage use `rawMaxTokens`, the session's real auto-compact limit (for example 400k), instead of the model's full window (1M). They now match `/context`.
- The total is hidden until the first response, because Claude Code reports the full window until then.

Token Weather's own README and screenshots still describe the original behaviour. The other two mods are unchanged.

## Credit and licence

Original source: [anthropics/claude-code-playground, `claude-code/mods`](https://github.com/anthropics/claude-code-playground/tree/569c5283d9a0a7ee7938df85bb32e4f48cbb8c86/claude-code/mods). Copyright 2026 Anthropic PBC.

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE). Shared as-is, with no support.

This is an unofficial repository, not affiliated with or endorsed by Anthropic. Claude and Anthropic are trademarks of Anthropic, PBC.
