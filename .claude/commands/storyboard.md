---
description: Plan every scene and show it as pictures before the video is made
argument-hint: "<topic> (attach the voice file)"
---
Read channel/PROFILE.md (missing = do setup.md instead), rules/CORE.md, rules/master_cinematography.md, rules/threejs_capabilities.md, rules/threejs_environment_master.md, then WORLD, STORY, LOOK, CHARACTERS, SOUND, ENGINE.
Video: $ARGUMENTS
If the script or the voice is missing (a voice file sent in chat or committed to `videos/<topic>/`), say only: "Please send your script and voice file." and wait.
You are the director. Plan the whole video as a film the viewer lives, not pictures under a voice:
1. Time the voice (rules/PIPELINE.md §1). Split it into VISUAL PHRASES by idea, not by word (4–10 s each, 1–3 sentences, 1–2 hit words synced: rules/STORY.md §0).
2. Per scene decide the place (3–5 rich sets in total, each with its own mood light), who is there, and the ACTION that tells the story: what people DO with their hands and props (pick up → carry → use → result). Faces only support an action. Go line by line with rules/STORY.md §0 "From the voice to the animation".
3. Camera — STRICT: read `rules/master_cinematography.md` now. Every shot fills its §6 checklist: lens 22–32 mm (≤ 1.5 s punch-ins at 50 mm+), people 20–45 % of the frame, foreground · midground · background, subject on a third with leading lines, a visible light source + rim on the people, a new framing every 36–120 f with size AND angle changed, reached by one travelling move (rules/STORY.md §3 "Travel first, cut last"), life in the scene. A shot that misses one is re-planned before the sheet is made.
4. Detail: sort objects into HERO / SUPPORT / BACKGROUND (rules/LOOK.md §1c); list the effects, the sounds, and check the logic (every object comes from somewhere and stays where it was left).
5. Hook: frame 0 shows the first line literally and big, mid-action.
6. Build every new place to the standard in rules/WORLD.md §2 (the ready-made places are examples, not the default). Build sets, cast and camera in `engine/src/films/<topic>.tsx` (one line in `engine/src/films/index.ts`), then render ONE still per framing (every shot and every `via` stop): `node engine/make.mjs <topic> stills <a frame at each framing>` (rules/ENGINE.md).
7. Save the plan as videos/<topic>/storyboard.md, per shot: time · sentences · hit words · action · the 8 points of rules/STORY.md §5 · hero objects · sounds · the checklist values (lens/fov · people % · FG/MG/BG · third + leading line · light source + rim · length · how it is reached: pan, follow, dissolve, or cut + why).

Show the user ONE numbered sheet with every shot (`out/<topic>_stills/storyboard.jpg`, made by the same command; push it and send the link, rules/PIPELINE.md §5) and one line per scene. Then wait for OK or notes. After notes, show the WHOLE sheet again. Build nothing more before the OK.
