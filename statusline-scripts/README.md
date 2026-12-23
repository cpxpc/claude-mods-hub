# Status line scripts

The three [`usage-statusline`](../usage-statusline/) styles as plain shell scripts, for use without the mod. They're cpxpc's own work, not Anthropic's.

**`original.sh`**

```text
Opus 5.6 │ ✍️ 8% │ my-project │ ● medium
current ●●●●●●○○○○  57% ⟳ 7:50pm
weekly  ○○○○○○○○○○   1% ⟳ dec 28, 7:00am
```

**`restyled.sh`**

```text
◆ Opus 5.6  ·  ctx 8%  ·  ▸ my-project  ·  ●●○○○ medium
current ██████▉░░░░░  57%  ↻ 7:50pm (in 1h 59m)
weekly  ▏░░░░░░░░░░░   1%  ↻ mon dec 28, 7:00am (in 4d 13h)
```

**`thin.sh`**

```text
◆ Opus 5.6  ·  ctx 8%  ·  ▸ my-project  ·  ●●○○○ medium
current ██████▉─────  57%  ↻ 7:50pm (in 1h 59m)
weekly  ▏───────────   1%  ↻ mon dec 28, 7:00am (in 4d 13h)
```

## Use one

You need [`jq`](https://jqlang.org/).

1. From this folder, copy the script you want. If you already have a `~/.claude/statusline.sh`, back it up first, because this replaces it.

   ```bash
   cp thin.sh ~/.claude/statusline.sh
   ```

2. Add this to `~/.claude/settings.json`:

   ```json
   {
     "statusLine": {
       "type": "command",
       "command": "~/.claude/statusline.sh"
     }
   }
   ```

3. Start a new Claude Code session.

## Good to know

- **Use a script or the mod, not both.** If the `usage-statusline` mod is installed, it replaces the script's output.
- **`restyled.sh` and `thin.sh` are for macOS.** They read reset times with macOS's `date -r`. `original.sh` also has a fallback for Linux, which hasn't been tested.
- **The usage bars need a Claude subscription.** Without limits to report, only the first row shows.

Licensed under the Apache License, Version 2.0; see the [LICENSE](../LICENSE). Copyright 2026 cpxpc.
