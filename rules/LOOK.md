# LOOK — worlds, props, light, effects, checks
Format: 9:16, 720×1280, 30 fps. No stock footage, photos or AI images. Set dressing from the kit (`engine/src/style`, `engine/src/sets`) and CC0 textures (`tools/polyhaven.py`). NO HDRIs ever.

## 0. ENVIRONMENT
- **A set is a PLACE built for the story**, not an empty landscape: walls, an interior, a ship deck, a mine tunnel, a betting hall, a fort gate. It fills the frame BEHIND the characters at 3–10 m. Open nature only as a quick establishing shot / backdrop (green hills, patchwork fields, blue sky with white puffy clouds). A street or room never ends in open land: close the far end with buildings (a T-junction, a row of houses, a wall); hills/mountains sit far and hazy ABOVE the rooftops.
- **Framing** is set by `rules/STORY.md` §3 (character height by shot kind). Never two tiny figures in a big empty field: a wide always has a place around them.
- **Real materials**: textured stone, planks, plaster, metal, cloth. No flat procedural colour, no blob trees, no noise-sprinkled ground. Grass = dense soft TRUE green (hue 105–113°), lit by the sun, never neon yellow-green.
- **Quality over quantity**: don't add objects to fill space. Each place has 2–3 HERO OBJECTS the story uses (the bomber, the cart, the bunk), built to close-up quality: real parts (panels, rivets, hinges, handles), bevelled edges, a texture set, wear where hands touch. Dressing then goes by purpose: story props → life props (what the people here use) → scale cues (doors, fences, trees). Every shot has a foreground edge element, the actors in the mid, and a readable background (the next room, the street, the horizon).
- **One colour family per place** (pink cell, blue storm, amber mine, green fort) + clean neutral whites. Image saturation 0.37–0.63 (ours was 0.77 = eye pain). Green covers 1–18 % of a frame, never most of it (ours 61 %).
- **Shadows lifted and coloured** (RGB ≈ 0.17–0.30, often blue), never near-black. Highlights NEUTRAL white, not yellow. Ink/black pixels 1–4 % of the frame (ours 12 %).
- **Ink outlines: bold on CHARACTERS**; the 3D world gets none or only thin, sparse lines on props and architecture silhouettes. Never ink on grass, terrain or water. (This line wins over any "world traced in ink" wording.)
- **Light**: one clear key with long readable cast shadows, warm practicals (lanterns, candles), visible shafts through windows/doorways, soft bloom. Story moods by colour of light, not by darkening.

## 1. Worlds and props
- **QUALITY GATE (before any storyboard is sent):**
  1. **No placeholder primitives:** no single cube, sphere or cylinder standing for a real thing (no coloured balls for food, no plain blocks for appliances or furniture). Build every prop from parts with bevels and a readable silhouette: plates with raised rims (`core.lathe`), bowls, glasses, spoon and fork, platters, multi-part dishes; furniture and rooms with trim, baseboards, frames, handles, cushions, cloth folds and wall depth; hero props (phones, screens, bags, tools) with screens, buttons, borders, straps and cords.
  2. **No flat colours:** use kit `paint()` / `wood()` / `materials.painted` (noise, bump, grime) for grain, grout, weave, plaster and wear. Matte (wood, cloth, walls) roughness 0.6–0.9; glossy (glass, ceramic, metal, screens) 0.05–0.3.
  3. **Dressing density:** any event (party, family meal, hospital, work) is dressed in 3 tiers, listed in storyboard.md BEFORE building (10–15 named objects, never "food on table"): hero props 2–4 · supporting props 5–10 · background dressing 5+.
  4. **Visibility:** no wall or foreground thing covering the subject; no half-cut heads at the edges (unless a deliberate close); no empty frames; text and UI readable and never over a face. Look at every still for blob props, flat surfaces and empty tables or walls, and rebuild them before sending the sheet.
- **Phone screens** keep a phone's shape (tall, about half the frame, beside the person) and never cover the whole screen or a face; `popup.Screen(..., width=0.52, at_x=0.46)`; a series refuses `full=True`.
- **Series look:** amber tungsten grade (`render.compositor(warm=True)`), vignette 0.45, bloom 0.3; Film sets it by itself for a series.
- THE LOOK: flat 2D paper characters lit as if they physically exist in the world: they catch the key light (warm on the lit side) and cast real shadows on the ground and walls. The world is real 3D geometry with believable stylised materials (thin sparse ink only, §0). Colours rich but in the measured range (§0 saturation 0.37–0.63): warm highlights, cool blue shadows; the CHARACTERS are the most saturated thing in frame. Light follows the story (mood, time of day, emotion). Sharp background (no DOF).
- **RICH, rich, rich — never save on looks** (owner 2026-12-16: "always be rich, walang tipid"; the phone engine must look at least as rich as the Blender films: AgX grade, bloom, saturated light, full sets): every frame is lush, saturated and lit with intent, never a plain room under one ceiling lamp. Strong sky colour in day exteriors, a saturated hero colour per place (red gate, teal wall, pink house), plants and texture everywhere, deep contrast between sun and shade, practical lights glowing at night (lamps, signs, phone glow, string lights), colour bounce on faces. Night interiors play a cool blue moon/ambient against the warm lamps (kit/times.py night), never one flat yellow wash. A test still that looks plain or grey is rebuilt before the user sees it.
- **Busy places are never empty**: a hall, mall, market, street, bus, office or church always has its crowd: `troupe.crowd(film, 'x', spots, act=...)` fills it cheaply (a few drawn extras reused). Every extra sits, walks or reacts, never stands frozen.
- **Lived-in, specific places**: furniture and appliances, personal things, signs/posters/labels/calendars, patterns and material contrast, small imperfections (stains, cracks, tape, worn paint), background objects and a foreground element for depth. Every detail says where we are, the mood or the story; no random clutter, no plain walls, no empty areas.
- **Colour is storytelling**, picked per scene from place, time, weather, emotion and focus, never one palette for the whole film and never every scene equally bright: warm golden for cosy home moments, amber/orange evening streets, cool blue-teal (or purple) nights against one warm bulb, soft daylight for ordinary days, muted earth for old neighbourhoods, strong contrast for markets. Warm vs cool and complementary pairs, controlled saturation (§0); never dull or washed out, never random.
- **Believable sources**: sun through windows, warm bulbs, fluorescent tubes, street lamps, storefronts, bounce from walls; directional light, soft or crisp shadows as the source says, contact shadows, occlusion, small reflections, atmospheric depth. Never flat even light.
- **Clocks of the story**: a wall clock showing the hour (3:00 at the call center), a calendar with crossed-out days, season dressing (lanterns, Christmas lights) when the date matters. Night = a purple-blue wash with ONE warm practical on the subject; day = hard sun with patterned shadows (gate, grille, leaves).
- **Text and screens live in the world**: phones held to the lens with full readable UIs, a giant social post floating over the street, signboards and billboards ("OPEN / SOLD OUT"), a paper sign taped to the wall ("YOU OWE BOB 50"), a meter glowing on a chest, a real book or study title on a 3D prop for the explainer. No flat overlays except captions and the REW effect.
- **Camera optics**: shallow depth of field in close shots (near floor and far background soft), motion blur on whip-pans.
- **The world is alive** (pick what fits, never distracting): curtains moving, steam from food, sun-lit dust, passing vehicles, a flickering tube, moving leaves, background pedestrians, changing light.
- Every set full of real story props (lamps, string lights, crates, shelves, plants, lit windows), fore/mid/background detail, empty ground ≤ 25 %. Never plain floor + sky.
- Hero props rich in parts (knots, labels, stamps, bolts) and they WORK: wheels roll with distance, lids open, needles swing.
- Real objects only: no digital/glitch graphics or floating UI.
- Consistency + physics: places, props and costumes look the same in every shot; things fall, settle, pour down, swing on hinges; nothing hovers.
- Terrain is sculpted (noise-displaced grids, rutted roads), never a box with a stripe.
- Sky = kit gradient (`kit.times`); stars only at night. Night is BLUE, never black (L* ~30, near-black ~3 %): a big moon, deep-blue sky, a moonlit ground, warm campfires/lanterns lighting the ground and faces; small props get an emissive accent so they read. ONE warm practical (lantern, sign, campfire) is the brightest thing and lights the faces; put the moon behind the hero's head as a rim/halo.
- Time of day is the story clock: day → golden/dusk → rain night → dawn inside one place; the sky shifts during a dissolve.

## 1b. Materials (toon kit `makeTex` + colours in `engine/src/style/toon.tsx`; stylised but believable; the table's roughness is the look to aim for)
| material | kit | roughness | other |
|---|---|---|---|
| wood | `planks()` / PH texture set | 0.45–0.7 | visible grain, varnish coat 0.1–0.2 on furniture |
| painted metal / steel | `metal()`, `painted(metal=)` | 0.25–0.5 | metallic 1 for bare metal; needs the sphere probe to reflect |
| glass | `glass()` panes · `glass(refract=True)` bottles/jars/lenses | 0.02–0.05 | panes stay see-through (actors behind show) with probe reflections; solid glass refracts |
| water | `liquid()` / fx3 | 0.03–0.1 | ripple normal, reflects the sky probe |
| stone, brick, plaster | `bricks()`, PH texture sets | 0.7–0.9 | normal map/bump; displacement only on terrain and hero walls |
| cloth, paper, rubber | `solid()` | 0.8–0.95 | no coat |
- Hero objects and floors/walls the camera sees close use a Poly Haven texture set (colour + roughness + normal) (`tools/polyhaven.py`, loaded as a three.js texture); procedural `makeTex` is fine for mid/background.
- Every kit box is bevelled (`TBox round` 0.035 default; hero objects more) so edges catch the light.

## 1c. Object detail by importance
Every scene plan sorts its objects into three tiers; detail goes where the camera can see it, not everywhere.
| tier | which objects | how they are built |
|---|---|---|
| HERO | what the story uses or the camera goes near (the car, the bomb, the box, the door that opens) | its own kit function, proportions from a real reference, every functional part (handles, hinges, seams, bolts, panels, rims, a lid that really opens), bevels 0.02–0.04, a material with surface variation (grain, pattern, wear where hands touch), 1–2 readable details (a sign, a number, a sticker) |
| SUPPORT | what actors touch or what frames the action (chairs, tables, stalls, carts) | the right silhouette + the 2–3 parts that define it (a chair = legs, rails, seat edge); kit materials |
| BACKGROUND | dressing past ~6 m or outside the action | silhouette + colour; never shown close |
- Visible detail only: a part smaller than ~1 % of the frame height at the nearest planned camera is wasted work; a hero seen close needs parts down to ~2 cm. No meaningless micro-detail.
- No primitive as a finished object: a plain box or cylinder is only ever a background silhouette or an intentional design. A crate is planks + battens + nails, a door has a frame, panels, hinges and a handle.
- Materials read as what they are (§1b): wood shows grain or planks, metal is metallic with reflections, painted metal has a coat and chips, glass is see-through, cloth is matte.
- One hero = one object for the whole film: built once, reused in every shot, its changes (dent, open lid, new paint) keyed on that object, never swapped for another model.
- Check: a still of each hero object at its closest planned framing in the preview stills, before the full render.

## 2. Light
- The hero gets a volumetric sun shaft or lamp cone (a spotlight in the corner of the frame) when introduced.
- Each place owns ONE strong colour; adjacent places differ. The characters (skin, role colour, glow) pop against it.
- Every place: hard sun (crisp shadows) + cool fill + warm rim + bounce; world ambient ≤ 0.22. A spot sun covers the whole path of a moving shot.
- (Blender only, kept for reference:) indirect light and reflections came from baked light probes (`light.probes()`: one volume probe over the set, one sphere probe per reflective area); every kit place adds them. Screen-space raytracing stays off (crawls on turns).
- A place = 2 to 5 big lamps with shadow. Small decoration lamps (shelves, signs, strings) stay at 10 W or less: no shadow on those.
- The warm rim is `Lights rim=` (a back light) behind the characters (no shadow map, so it costs nothing against the ~25 shadowed-light limit): the set gets real back light and every paper card a soft edge glow on that side (`card=` strength, `cast.RIM_GAIN` global, `card_rim=` per actor). Characters' true colours and outline are untouched; the glow only adds.
- Characters always highlighted (Person3D self-light 0.22): never darker than the wall behind them, close to their drawn colours, and tinted a little by the key light so they sit in the place, not on it. look_check measures character vs background contrast.
- Never blinding: no blown windows/lamps filling the frame, glare ≤ 1 %, bloom ≤ 0.2.

## 3. Effects
- Small, clean, physical: flat paper puffs + chips on every hit (not in the phone kit yet: build it in `engine/src/style/` the first time a story needs it), flat thought bubbles and decals, never 3D spheres or floating 3D text.
- Liquids are continuous streams from a visible spout with ripples (not in the phone kit yet: build it in `engine/src/style/` the first time a story needs it); steam = soft puffs. Never beads.
- Glows/flashes swell and fade over 3+ frames. Sparks are bright and spray on every hit of metal.
- The payoff effect is BIG, soft and colourful: a fireball may swallow the frame for ~0.5 s (bright white-out, never black), smoke trails stay white with blue sky visible, then a dissolve to the reaction wide.
- Every impact settles with physics: the hat lands, rolls on its rim and wobbles flat (~1 s); tyres roll and fall; cars bounce.
- Text only in-world: signs, headlines, chalk on the floor ("10 FT ↑"), never overlays, except screen pop-ups:
- **Phone screens are read ON the phone**: a close-up where the character holds the phone up to the lens at chest height, the body fills the frame behind it, the head sits at the top or is cut by the frame edge, and the screen is big enough to read (the balance, the chat, the reels). Build it with `popup.Screen(..., full=True)`: the phone fills the frame while the voice is on it, then shrinks into the hand and shows the face.
- **Screen pop-ups**: when the story lives on a screen or a paper (text messages, a chat, the calculator, a bank balance, a payslip, a notification, a photo), a big flat 2D pop-up of that screen grows out of the device in the character's hand (scale-up with a soft overshoot, ~0.3 s), fills the upper part of the frame while the voice is on it, shows its content in the voice language, readable (bubbles arriving one by one, numbers ticking down), then shrinks back into the device. Drawn in the paper style (thick outline, flat colours), never a real app's logo or design. The character and the device stay visible; it never covers a face: frame the face on one third and put the pop-up BESIDE it on the other (`popup.Screen(..., fov=<the camera's real lens>, at_x=±0.5, width=0.46)`). It is the one allowed overlay; it never appears without its device on screen.

## 4. Flicker (fix at the source, never in post)
- Causes: thin high-contrast stripes in pans, fast sweeps, thin grass, walk legs flipping faster than every 6 frames. Use wide bands, slower moves, fewer thin edges.

## 5. Measured — `python3 tools/look_check.py <mp4>` (the faces-cut and character-contrast rows need a faces file the phone engine does not write yet: judge those on the contact sheet)
| check | target |
|---|---|
| L* mean / darkest second / near-black | 41–52 / ≥ 18 / ≤ 10 % (`--moody` for night/dark films: 28–58 / ≥ 12 / ≤ 22 %) |
| glare | ≤ 1 % |
| chroma | 15–34 |
| frozen picture | ≤ 1.2 s |
| faces cut by the edge | 0 frames (walk-throughs exempt) |
| character contrast (|head L* − surrounding L*|, sampled every 0.5 s on visible heads) | ≥ 15 on ≥ 90 % of samples |
Flicker is judged by eye on the contact sheet (the meter also flags motion blur).

## 6. Before delivery
look_check PASS · contact sheet of the final mp4 checked (hook, no giant faces, nobody squeezed, nothing walls the lens, props held) · video has no voice · voiceover WAV + cover + phone copy ready.
