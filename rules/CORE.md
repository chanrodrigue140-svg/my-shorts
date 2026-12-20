# CORE — the main rules (read first)
Order when two lines clash: the user's own words, channel/PROFILE.md, this file, the other rule files.

## The 10 non-negotiables
1. **Actions, not faces.** Every story event is ACTED on screen (setup → action → result → reaction) with real logic and physics. A shocked face is never the beat. → STORY
2. **One smooth guided story.** The camera travels through the 3D world. Travel first, cut last: inside a scene it glides from one thing to the next; a new place joins by a soft dissolve while the camera keeps moving; a hard cut is only for a hit. No super zooms, no whoosh transitions. → STORY
3. **Natural voice pauses, no dead air, no rush.** Never strip the breaths out of the voice (SOUND §1). The film runs on the raw voice. One visual phrase spans several sentences; only 1–2 hit words per scene are synced. → STORY §0, SOUND
4. **Room to breathe.** Nobody squeezed, nobody huge in the foreground, the camera never in the actors' path. → STORY
5. **No pops, no flicker.** Nobody appears out of nowhere; flicker is fixed at the source, never masked. → LOOK
6. **2D paper characters in a 3D world, always lit.** Nobody looks at the camera. Smooth motion on every frame. Hands hold every prop; characters are brighter than the set in every light. → CHARACTERS
7. **Rich, detailed, clean worlds**, true to the place and time of the story. No HDRIs. → LOOK, WORLD
8. **Hook in under 2 s.** Frame 0 = the hook shown literally and big, mid-action. → STORY
9. **Few, clear sounds on story beats, no music.** → SOUND
10. **Every video ships with:** the mp4 with the voice inside (ready to post), a cover that doesn't look AI-made, and a phone copy if it is over 30 MB. → PIPELINE §5

## Working with the user
- They may not be technical. Few messages, short, plain, in the language they chat in. Never ask about technical settings.
- Only the storyboard needs their OK; then build the full video. Show it as ONE numbered sheet.
- A note with a time = fix exactly that. A general note = change one rule line.
- A redo starts from a new plan; the old version goes to `videos/<topic>/v1/`.
- Long renders run as background tasks. Before downloading an asset: say its name and size, and ask.
- Stay inside the pack folder.

| topic | file |
|---|---|
| this user's channel | `channel/PROFILE.md`, `formats/<format>.md` |
| three.js places, props, structure, motion (STRICT) | `rules/threejs_environment_master.md` |
| three.js engine: materials, geometry, light, reflections, post (STRICT) | `rules/threejs_capabilities.md` |
| camera, framing, lens, composition, light direction, pacing (STRICT) | `rules/master_cinematography.md` |
| acting, staging, camera, transitions, hook | `rules/STORY.md` |
| characters, faces, mouths, animals | `rules/CHARACTERS.md` |
| places, countries, languages | `rules/WORLD.md` |
| worlds, props, light, effects, flicker, checks | `rules/LOOK.md` |
| voice, effects, captions | `rules/SOUND.md` |
| engine kit, commands, speed | `rules/ENGINE.md` |
| scripts and ideas | `rules/SCRIPT.md`, `channel/TOPICS.md` |
| steps and delivery | `rules/PIPELINE.md` |
| list of ready-made actions | `bible/ACTIONS.md` |

## Learning
Every note, and every problem that cost extra work, is fixed at the highest level that fits: make it impossible in the kit → catch it in a check → one line in the rule file that owns it (edit the old line, never a duplicate).
