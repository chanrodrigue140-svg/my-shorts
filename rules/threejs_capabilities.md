# THREE.JS — full capabilities (strict, every place, prop and shot)
Use the whole three.js API to make every scene rich. Never fall back on bare primitives or flat lighting when three.js has a native tool for it. Exact parameters: check the installed types yourself (`engine/node_modules/@types/three/src/...`, three r178; post effects: `engine/node_modules/postprocessing/build/types/index.d.ts`). Camera framing, lens and pacing stay governed by `rules/master_cinematography.md`.

**Two quality tiers, one engine** (`QUALITY` in `engine/src/film/quality.ts`, set by `engine/make.mjs`):
- **v1 phone** — cloud session, no graphics card (`--gl=swangle`): everything below, at half-res AO, 2048 shadow maps, transmission glass only on hero windows.
- **Environment master on both tiers** (owner 2026-12-16 "pwede din sa v1, hindi masyado, mas lamang padin ang v2"): v1 also gets real exteriors, edge lines, hair bounce, swaying curtains, fans and plants, but lighter (fewer tree leaves, no dust motes, no god rays, no mirror floor, no bump, half AO off); v2 keeps every showpiece.
- **v2 PC + phone** — a PC with a graphics card (`GL=angle`, written to `engine/.gl` by setup), driven from the phone by Remote Control: **1080×1920** (make.mjs `--scale=1.5`), full-res AO (stronger, wider), 4096 shadow maps, bump maps on every surface, mipmap bloom, real `transmission` glass (`GlassSlat`), and **automatic depth of field on every shot** (focus = the distance from the lens to the shot's target: the subject sharp, the room softly blurred in front and behind). The difference must be visible side by side; if a v2 feature can't be seen, make it stronger.

## 1. Renderer, tone mapping, colour
- Colour textures `colorSpace = THREE.SRGBColorSpace`; data maps (bump, roughness) stay linear (no colour space).
- **ACES Filmic tone mapping.** Our renderer runs post effects (pmndrs `EffectComposer`), so the canvas uses `THREE.NoToneMapping` and the `<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />` effect does it (one tone map only, never two). Exposure 0.95–1.25 per mood via `Grade exposure`.
- Soft shadows: the canvas `shadows` prop = `THREE.PCFSoftShadowMap`. Every lit object `castShadow` + `receiveShadow`.

## 2. Materials and procedural surface maps
- The world uses `MeshStandardMaterial` (look `'real'`, the default); characters keep their toon material + bold ink (rules/CHARACTERS.md).
- **No flat single colour on architecture or hero props.** `CanvasTexture` with `wrapS = wrapT = THREE.RepeatWrapping` drives:
  - `map`: wood planks and grain, tiles, fabric weave, cracks, stains, decals, framed art, readable signs;
  - `bumpMap` + `bumpScale`: wood grooves, plaster cracks, tile grout, concrete grain;
  - `roughnessMap`: matte plaster / wood vs semi-gloss tiles and table tops.
  Kit: `makeTex` / `surface()` in `engine/src/style/toon.tsx` (one canvas per kind, cached).
- `MeshPhysicalMaterial` where it is real: glass and windows (`transmission` ~1, `roughness` 0.05–0.15, `ior` 1.5, `thickness` 0.01–0.05), polished or wet floors and lacquered tables (`clearcoat`, `clearcoatRoughness`), fabric sheen on sofas and curtains (`sheen`, `sheenColor`, `sheenRoughness`).
- Characters are 3D volumes (Person3D), not cards; they cast real shadows onto floors and furniture.

## 3. Geometry beyond boxes
- `ExtrudeGeometry` + `Shape` (with `bevelEnabled`, `bevelThickness`, `bevelSize`, `bevelSegments`, `depth`): window and door mouldings, picture frames, arched doorways, baseboards, furniture silhouettes, bevelled trim.
- `LatheGeometry`: bowls, plates with rims, cups, mugs, bottles, lampshades, vases, turned table legs.
- `TubeGeometry` + `CatmullRomCurve3`: wires, cables, hanging string lights, vines, hoses, hand rails, handles.
- `InstancedMesh`: anything repeated many times: string-light bulbs, floor tiles, rain, dust motes, grass and leaves, crowds of small props, goods on shelves.

## 4. Light and environment
- Key `DirectionalLight` with a tightly fitted `shadow.camera`, `shadow.mapSize` 2048 (v1) / 4096 (v2), tuned `shadow.bias` and `shadow.normalBias` (no acne, no peter-panning).
- `HemisphereLight` sky/ground bounce: tinted, readable shadows, never black.
- Practicals: `PointLight` / `SpotLight` for lamps, TV glow, window pools and **rim lights** behind the people (rules/master_cinematography.md §3).
- `RectAreaLight` (after `RectAreaLightUniformsLib.init()`, from `three/examples/jsm/lights/`) for soft window light and fluorescent panels; it lights only Standard/Physical materials.
- Reflections: `PMREMGenerator` + `RoomEnvironment` → `scene.environment` (`scene.environmentIntensity` 0.3–0.6). Kit: `<Env />` in `kit.tsx`, always on.
- Depth: `Fog` / `FogExp2` subtly on big, outdoor or moody scenes.
- Ambient occlusion: `<N8AO />` in the grade (contact shading in corners and under furniture).

## 5. Camera
- The film's shots drive a camera + target (`engine/src/film/film.ts`, `CameraRig`), never raw Euler guesses; `camera.updateProjectionMatrix()` after every fov change.
- `fov` follows `rules/master_cinematography.md` (wide 22–32 mm = fov 78–59, house 66; punch-ins ≤ 1.5 s at fov ≤ 40).
- Motion is eased (smoothstep / cubic) and layered: dolly + lateral truck + a subtle handheld drift (already in `camAt`), so no shot is frozen.

## 6. Post-processing
Our composer is pmndrs `EffectComposer` (`@react-three/postprocessing`), the equivalent of `RenderPass` + `UnrealBloomPass` + `OutputPass`:
- Bloom: `luminanceThreshold` 0.85+, `intensity` 0.2–0.45, `mipmapBlur`: windows, bulbs and warm highlights glow like film without washing out faces.
- Then ACES tone mapping, saturation/contrast, a subtle vignette (`Grade` in `kit.tsx`).
- Depth of field (`DepthOfField` with `worldFocusDistance` = lens-to-target distance, `worldFocusRange` ≥ 1.6 m): v2 only, automatic in `FilmView`. Aim each shot's `target` AT the subject so they stay sharp.
