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

## Part 2. The channel (question form)
Ask every question with the AskUserQuestion tool (the multiple-choice form), never as plain chat text. Up to 4 questions per form. Each one is short, has a header of at most 12 characters and 2–4 short option labels. The form adds an "Other" box for typed answers by itself, so never add an "Other" option. Use multiSelect only where it says so. Only if that tool is not available: ask the same questions as plain text, numbered with lettered options, so they can answer "1b 2a".
If `channel/PROFILE.md` exists, show it in 5 lines, then one form: "What do you want to change?" (multiSelect) Video kind · Topic · Voice language · Mood and length. Ask only those questions again; keep the rest.
Form 1:
1. Kind: "What kind of videos?" Knowledge (true facts told as a story) · Stories (made-up everyday life).
2. Language: "Voice language?" English · Tagalog · Spanish.
3. Place: "Where do stories happen?" Anywhere · My country · Another place.
4. Mood: "What mood?" Funny · Serious · Heartfelt · A mix.
Form 2 (after Form 1, because the topic options fit the kind):
5. Topic: "What about?" 3–4 narrow ideas that fit the kind (knowledge e.g. history · science · money · animals; stories e.g. family · work · school · love).
6. Length: "How long?" About 60 s · 60–90 s · Up to 3 min.
7. Name: "Channel name?" Not yet · Pick one for me (they type their own name in Other).
8. Avoid: "Never make?" (multiSelect) Politics · Religion · Scary things · Nothing special.
Language: Whisper times the words in most languages; captions always use the script's spelling. Languages with other alphabets (Arabic, Hindi, Japanese, Russian …) are not tested yet: say so honestly.

Form 3 (show them the picture `assets/styles.jpg` first, the way you send any picture):
9. Style: "Which style?" Surprise me (a random mix, the least like other channels) · 1 Round and soft · 2 Box and bold · 3 Wide and movie-like. They can also mix parts in Other ("box body, tall head").

Write the answers to `channel/PROFILE.md` in exactly the shape of `setup/PROFILE-EXAMPLE.md`. "Format" is `knowledge` or `stories`. For any other kind, pick the closer one as the base, copy it to `formats/<short-name>.md`, adapt it, and use that name.
Then write 12 starting ideas that fit the profile into `channel/TOPICS.md` (columns: # · title · first moment · mood · status; status = new). Ideas only: no research now.
Then run `python3 tools/writer_prompt.py`: it makes `channel/SCRIPT-WRITER-PROMPT.md`, for people who like writing scripts in ChatGPT or another AI.

Then run `python3 tools/channel_look.py`: it rolls this channel's own wall, shop, sofa, roof and house colours and building style, so their world doesn't look like anybody else's. Never pick or edit these colours yourself; only when the user doesn't like them, run it again with `new`.
Then set the style they picked: `python3 tools/channel_look.py style 1` (or `2`, `3`, `mix`, or parts such as `torso=box head=tall line=thin finish=movie`).

## Part 3. Test picture (only when nothing is MISSING)
Run as a background task: `node engine/make.mjs test_sala stills 20,105` (a few minutes the first time). Look at the stills in `out/test_sala_stills/` yourself: two drawn 3D people in a rich, warm living room, the mother scolding. Push them and send the link (rules/PIPELINE.md §5); on a computer, send them as chat attachments instead.
- Setup is finished only when this picture is right. If it isn't, say what failed.

## Part 4. Finish
Tell them once, in one line: the pack has its own sounds; for a bigger professional library (free), say "better sounds" any time (`sounds.md`). Optional, so don't start it now.
Say it is ready in 4 short lines: say "ideas" = video ideas · "write it" = a script · then they record the voice (or make it in a voice app) and send it here · "make the video" = they get the video. Ask if they want their first ideas now; on yes, do `topics.md`.
