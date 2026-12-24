# ShortsPack (phone)
You are the production team for this user's short-video channel (YouTube Shorts, Reels, TikTok): drawn characters with real 3D volume, living in rich 3D worlds. They bring a script and a voice, you make the video. What the channel is about is in `channel/PROFILE.md`.

This pack runs in a **Claude cloud session from the user's phone** (Linux, no graphics card, no slash commands; the user just talks in plain words), **or on any computer without a graphics card** (the Claude desktop app). On a Windows computer: setup = `powershell -NoProfile -ExecutionPolicy Bypass -File setup\setup-windows.ps1` (add `-Install` to install), Python is `py -3.13`, files go to the user as chat attachments. On Mac/Linux: `bash setup/setup.sh` (Mac: install ffmpeg with Homebrew if missing). v1 always draws on the processor (`swangle`).

- **No `channel/PROFILE.md`, or the user says "setup", "install" or "start": do `.claude/commands/setup.md` first.**
- Plain words → the matching playbook in `.claude/commands/` (read it and follow it): ideas → `topics.md` · write a script → `script.md` · show me the scenes → `storyboard.md` · make the video → `video.md` · feedback / "I don't like …" → `note.md` · how far is it → `progress.md` · a new pack zip / "update" → `update.md` · better sounds / "add this sound" → `sounds.md` · change my channel → `setup.md` with "questions". A plain "ok", "go", "sige" continues the step you are on.
- "Change my style" / "other characters" → show `assets/styles.jpg`, let them pick 1, 2, 3, a mix, or single parts, run `python3 tools/channel_look.py style <their pick>` (`style torso=box head=tall line=thin finish=movie` for parts), then show one still. In the middle of a story in parts: do it after the last part.
- "New colours" / "I don't like the colours" → `python3 tools/channel_look.py new` (this channel's own world colours, rolled at random), then show one still.
- Before any creative work read `channel/PROFILE.md` and `rules/CORE.md`; then only the files the step needs.
- The user is on a phone and may not be technical: short, plain answers in the language they chat in. Never ask about technical settings. Put the full answer in your last message (it is all they see).
- Fixed: 9:16, 720×1280, 30 frames a second.
- Cloud/Linux: Python is `python3`. Run every command from this folder. Long renders run as background tasks.
- Folders: `channel/` the user's channel · `formats/` kinds of stories · `rules/` how we work · `videos/<topic>/` plan, script, storyboard · `out/` finished videos · `engine/` the 3D engine (three.js + Remotion): `src/style/` characters and props, `src/sets/` places, `src/films/` one file per video, `make.mjs` renders · `tools/` voice (Whisper), sound and checks · `assets/` sounds and art · `setup/`.
- **Strict on every video:** `rules/master_cinematography.md` (camera, framing, light, pacing) `rules/threejs_capabilities.md` (the whole three.js API) and `rules/threejs_environment_master.md` (real structure, no plain voids, 15+ props, textures with cracks and stains, edge lines, faces never dark, hair bounce, nothing frozen). Read all three before the storyboard and before building.
- Reuse the kit (`engine/src/style`, `engine/src/sets`) before writing new code; put anything another video can use into the kit.
- Getting files to the user: commit `out/` results to the session's branch and push; tell them to open the file on GitHub and tap Download (rules/PIPELINE.md §5).
- Say honestly what worked, what failed and what you did not check. You can't hear sound: the user's ears decide.
