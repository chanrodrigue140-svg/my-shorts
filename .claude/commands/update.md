---
description: Install a new version of the pack from a zip, keeping the user's own work
---
1. Unzip the new zip into a new temporary folder (never straight over this one).
2. Read its `CHANGELOG.md` and compare with ours: the entries above our top version are what's new.
3. Copy from the new folder: `engine/` (except `src/films/` and `public/` files the user made), `tools/`, `setup/`, `assets/`, `.claude/commands/`, `CLAUDE.md`, `START HERE.md`, `NOTICE.md`, `CHANGELOG.md`.
4. `rules/`, `bible/`, `formats/`: the user's notes changed lines in these files. For each file, keep the user's lines and bring in only the changes the new version made (compare the new file with ours line by line). Never drop a line the user's note wrote.
5. Never touch `channel/`, `videos/`, `out/`, `engine/.gl`.
6. Run the setup check (`.claude/commands/setup.md`, check only) so new tools get installed, then make one test still.
7. No `channel/look.json` yet: run `python3 tools/channel_look.py` (the channel's own colours, used from the next video on). In the middle of a story with more parts to come: do it after the last part, so its rooms don't change colour. A look.json without `torso` keeps the people as they were: show `assets/styles.jpg` once and ask if they want a new style (1, 2, 3, a mix, or keep theirs); on a pick run `python3 tools/channel_look.py style <pick>`, with the same warning about a story in parts.
8. Tell the user in short plain words what's new (from the changelog) and that their channel and notes are kept. Delete the temporary folder.
