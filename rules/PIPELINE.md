# PIPELINE — from script and voice to the finished video
The user gives a script + a voice file → you deliver the finished 9:16 mp4 (voice, effects and captions inside, ready to post) + a cover (+ a phone copy if over 30 MB). Short replies, no technical questions.

## 0. Start
Read `channel/PROFILE.md` and `rules/` (CORE first, then WORLD, STORY, CHARACTERS, LOOK, SOUND, ENGINE). `bible/` only when a step points there. The script is `videos/<topic>/script.txt`, the voice `videos/<topic>/voice.*`. You are the director: you plan every scene, the user checks the storyboard pictures.

## 1. Voice (`python3`)
- `python3 tools/voice/align.py videos/<topic>/voice.<ext> videos/<topic>/script.txt` → Whisper word times snapped to the script (captions always show the script's words) + a trimmed voice.wav in `engine/public/`. `WHISPER_LANG=tl` (or en, es …) when the language is known. Rename to `engine/public/<topic>-voice.wav` / `<topic>-words.json`.
- FRAMES = voice seconds × 30 + 15.
- Lip-sync: `python3 tools/voice/mouth_env.py engine/public/<topic>-voice.wav engine/public/<topic>-mouth.json`.

## 2. Storyboard → OK from the user
`storyboard.md`: the checks below, then one still per SHOT on ONE numbered sheet. Every resend is the WHOLE sheet again, never only the changed shots. Build nothing else before the OK.

## 3. Build
- `engine/src/films/<topic>.tsx` from the kit (rules/ENGINE.md). Camera shots from the plan in one pass (rules/STORY.md §4).
- **Only TWO looks per video**:
  1. QUICK DRAFT, before the full render: `node engine/make.mjs <topic> draft` (half size, with the voice). One contact sheet, start to end, against the Checks below; fix everything in ONE batch; stills only of the shots that changed.
  2. The FINAL, once, before delivery (§4).
- SFX: `videos/<topic>/sfx-events.json` tied to the exact frames of the movements → mix + `sfx_check.py` (rules/SOUND.md §2) → `engine/public/<topic>-sfx.wav`, set `sfx` in the film.

## 4. Render + check
- `node engine/make.mjs <topic> full` as a background task → `out/<topic>.mp4` (voice + effects + captions, ready to post). `out/<topic>-voiceover.wav` (the voice alone) stays in `out/`; send it only if the user asks.
- `python3 tools/look_check.py out/<topic>.mp4` (`--moody` for night films).
- One contact sheet of the final: `ffmpeg -i out/<topic>.mp4 -vf "fps=2,scale=200:-1,tile=12x4" out/<topic>-contact%d.jpg`. Redo only what a viewer would notice; small things become a rule for the next video.

## 5. Deliver (the user is on a phone)
- Phone copy if over 30 MB: `ffmpeg -i out/<topic>.mp4 -c:v libx264 -crf 28 -c:a copy out/<topic>-phone.mp4`.
- Cover `out/<topic>-cover.png`: a strong real frame of the final (hook or payoff), ≤ 3 huge bold words low or at the edge, never over a face (Pillow). Must not look AI-made.
- Commit the mp4 (+ phone copy) and the cover to the session's branch and push. Tell the user in one line per file: open it on GitHub (the link), tap the file, then Download (⋯ → Download on the phone). GitHub refuses files over 100 MB: send the phone copy then.
- The storyboard sheet and drafts go the same way.
- After the user's OK: delete `out/.bundle`; old versions → `videos/<topic>/vN/`.

## 6. Learn
Every problem fixed into the kit/rules (CORE "Learning").

## Checks (what to look for in the two looks, not separate steps)
1. Every scripted event acted fully; every named character shown doing it.
2. Frame 0 = the hook image; judge its still as a thumbnail.
3. Camera shots from the plan in one pass; check framing on the stills.
4. In walks and tight sets: no giant faces, nobody squeezed, camera out of walk paths.
5. Nobody pops; nothing walls the lens; no face cut.
6. Hands hold every moving prop (reachL/R on the prop).
7. Characters brighter than the set everywhere (night too); glare ≤ 1 %.
8. No flicker sources: thin stripes, fast sweeps, thin grass.
9. Beats at least 18 f apart; shots in frame order.
10. Contact sheet of the FINAL mp4 before delivery.
11. Pacing (animatic): no new shot or action per phrase; visual phrases develop across sentences; hit words land.
12. Acting: every action has a wind-up and a settle; no character repeats a gesture back to back; leads move at their own tempo.
13. Camera: every new place gets an establishing view or reveal move; no snap moves; framing by kind.
14. Look: characters at their drawn colours and brighter than the set (look_check contrast); hero objects detailed, glass/metal/water reflect.

## Limits
Claude can't hear audio. Real people/logos → generic stand-ins. The cloud session has no graphics card: renders use software GL (rules/ENGINE.md speed) and the session must stay open until a render finishes.
