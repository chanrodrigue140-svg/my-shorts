# ENGINE — the 3D engine (three.js + Remotion), commands, speed
Runs in the cloud session with NO graphics card (software GL, `--gl=swangle`). Metres, Y up; the camera looks toward -Z by default; a person facing the lens has rotY 0. Times below were measured 2026-12-16 on a desktop CPU with software GL; a cloud session is slower (measure on the first video and correct this line).

## 1. Commands (run from the pack root)
| step | command | time |
|---|---|---|
| stills (storyboard, checks) | `node engine/make.mjs <topic> stills 20,105,230` → `out/<topic>_stills/s_NNNN.jpg` + `storyboard.jpg` | ~15 s bundle + ~5 s per still |
| quick draft | `node engine/make.mjs <topic> draft` → `out/<topic>-draft.mp4` (half size) | about half the full time |
| full | `node engine/make.mjs <topic> full` → `out/<topic>.mp4` with voice + captions | ~1.1 s per frame (≈ 35 min per 60 s) on a PC CPU |
| type check | `cd engine && npx tsc --noEmit` | 1 min |
- Long renders run as background tasks; `progress.md` reads their "Rendered N/TOTAL" lines.
- Dissolve frames draw the world twice (slower); a film with many dissolves takes longer.
- `GL=angle` uses a graphics card when the machine has one.

## 2. A film
`engine/src/films/<topic>.tsx` exports a `FilmDef` (engine/src/film/film.ts) and gets one line in `engine/src/films/index.ts`. Code reference: `engine/src/films/test_sala.tsx` (a place, two people, scolding with lip-sync, one travelling shot with a `via` stop, then a cut).
- `frames` = voice seconds × 30 + 15. `voice`, `words`, `mouth` are file names in `engine/public/` (rules/PIPELINE.md §1).
- `shots`: `{ f, from: {pos, target, fov}, via?: [{ f, pos, target, fov }], to?, trans?: 'dissolve'|'cut'|'flash', fly? }`. One shot = one scene: `via` lists the framings the camera reaches on the way, each on its word's frame, so it travels without a jump. A shot without `to` pushes in 12 %. The camera never stops; a dissolve keeps the old shot moving under the new one for 9 frames. A dissolve between two PLACES: `World` also gets `old` (true in the fading-out picture): draw the place before the join there. `serye: true` makes hard cuts the default: only older films use it, never set it on a new one (rules/STORY.md §3).
- `World({ f, voice })` draws the set and the cast for frame f. Pass `voice` into the speaker's `track` so the mouth follows the voice inside `say` windows.
- `grade` tunes the finish per film (default: AO, bloom, ACES Filmic, saturation, contrast, vignette; `ao`, `bloom` … per film). `look`: 'real' (default, PBR world + reflections) or 'toon'. Quality tier v1 phone / v2 pc: `engine/src/film/quality.ts`.
- **New story = new cast:** design each lead fresh (`design`: troupe body, hair, garment, print, colours, skin) and check nobody repeats an earlier video's look (rules/CHARACTERS.md).

## 3. Kit — extend it, don't rewrite it (build it the way `rules/threejs_capabilities.md` says)
- `src/style/Person3D.tsx` — every human: the troupe drawing with 3D volume, bold ink, garment + face drawings painted on, acted by `puppet.ts` beats (`bible/ACTIONS.md` lists every action), `say`/`mood` for talking, `reachL/R` to hold props.
- `src/style/toon.tsx` — props: `TBox` `TSphere` `TCyl` `TTorus` `TBlob`, `Floor` `Wall` `Sky`, `makeTex` (planks, tiles, wallpaper, …), `surface()` (map + bumpMap + roughnessMap for PBR floors and walls), `Shadow`. World ink is thin (`WORLD_INK`); `outline={0}` on thin pieces flat against a wall.
- `src/style/kit.tsx` — `Lights`, `Env` (reflections), `Glow`, `LightShaft`, `Sign`, `Captions`, `Grade` (AO, bloom, ACES), easing helpers.
- `src/sets/` — places. `Sala` (closed living room with kitchen doorway; `time` dusk | night) · `Tindahan` (sari-sari store on a sunny street). A missing place = a new file in `src/sets/` that brings its own light, never inside a film.
- `src/film/` — camera and the Film composition. `engine/make.mjs` renders.
- Every new prop, place or helper another story could use goes into the kit.

## 4. Gotchas
- Thin boxes against a wall with a hull outline turn black: `outline={0}`.
- The grade does the tone mapping (AgX); the canvas uses `NoToneMapping`. Don't add a second one.
- Depth-of-field blurred the actors in the first test: not used until it is fixed.
- Geometry made per frame (limbs) is cheap; textures are not: redraw a canvas texture only when its drawing changes (Person3D's face does this).
- Files in `engine/public/` are what `staticFile()` can load; voice, words and mouth go there.
