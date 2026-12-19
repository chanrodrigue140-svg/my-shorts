---
description: First-time setup — installs the tools, asks about your channel, makes a test picture
argument-hint: "[questions = only change your channel answers]"
---
Set up ShortsPack for this user. They are on a phone and may not be technical: plain words, short messages, one step at a time. Work in the pack folder (the one with CLAUDE.md).
If they only want to change their channel ("questions"), do only Part 2 and Part 4.

## Part 1. Tools
1. Run the check (it changes nothing): `bash setup/setup.sh` (on a Windows computer: `powershell -NoProfile -ExecutionPolicy Bypass -File setup\setup-windows.ps1`; to install, add `-Install` there instead of `--install`)
2. `ALL TOOLS READY`: say "All tools are ready" and go to Part 2.
3. Something MISSING: say in one line that you will install the video tools (about 1 GB, 5–15 minutes, needs internet) and run `bash setup/setup.sh --install` as a background task. Don't ask technical questions. While it runs, start Part 2.
4. Still MISSING afterwards: read the error, fix that one item, run the check again. If a download is blocked by the session's network (npm, PyPI, the Remotion browser or the Whisper model from Hugging Face), tell the user in plain words that the cloud environment needs internet access turned on for those sites (Claude app → the environment's settings → network access), and stop there. Never say setup is done while something is MISSING.
5. Remotion is free for individuals and companies of up to 3 people; bigger companies need its paid licence (remotion.dev/license). Say this once.

## Part 2. The channel (plain questions, at most 4 at a time, numbered so they can answer "1b 2a")
If `channel/PROFILE.md` exists, show it in 5 lines and ask what to change; keep the rest.
Round 1:
1. "What kind of videos do you want?" Knowledge (true facts and how things work, told as a story) · Relatable stories (made-up stories about everyday life) · something else.
2. "What should they be about?" Offer 3–4 narrow ideas that fit answer 1 if it is known, otherwise broad ones (history, science, money, animals / family, work, school, love); they can type their own.
3. "What language is the voice?" English · Tagalog · Spanish · other.
4. "Where do the stories happen?" Anywhere (changes per video) · their country · another place.
Round 2:
5. "What mood?" Funny · Serious and interesting · Heartfelt · A mix.
6. "How long?" About 60 seconds · 60–90 seconds · up to 3 minutes.
7. "What is your channel called?" They type it, or "not yet".
8. "Anything we should never make?" (politics, religion, scary things, nothing special).
Language: Whisper times the words in most languages; captions always use the script's spelling. Languages with other alphabets (Arabic, Hindi, Japanese, Russian …) are not tested yet: say so honestly.

Write the answers to `channel/PROFILE.md` in exactly the shape of `setup/PROFILE-EXAMPLE.md`. "Format" is `knowledge` or `stories`. For any other kind, pick the closer one as the base, copy it to `formats/<short-name>.md`, adapt it, and use that name.
Then write 12 starting ideas that fit the profile into `channel/TOPICS.md` (columns: # · title · first moment · mood · status; status = new). Ideas only: no research now.
Then run `python3 tools/writer_prompt.py`: it makes `channel/SCRIPT-WRITER-PROMPT.md`, for people who like writing scripts in ChatGPT or another AI.

## Part 3. Test picture (only when nothing is MISSING)
Run as a background task: `node engine/make.mjs test_sala stills 20,105` (a few minutes the first time). Look at the stills in `out/test_sala_stills/` yourself: two drawn 3D people in a rich, warm living room, the mother scolding. Push them and send the link (rules/PIPELINE.md §5); on a computer, send them as chat attachments instead.
- Setup is finished only when this picture is right. If it isn't, say what failed.

## Part 4. Finish
Say it is ready in 4 short lines: say "ideas" = video ideas · "write it" = a script · then they record the voice (or make it in a voice app) and send it here · "make the video" = they get the video. Ask if they want their first ideas now; on yes, do `topics.md`.
