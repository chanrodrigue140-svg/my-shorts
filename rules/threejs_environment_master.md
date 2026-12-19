# THREE.JS ENVIRONMENT MASTER — realism, props, motion (strict, every scene build)
Read before building any place, prop or shot (step 5), together with `rules/threejs_capabilities.md` and `rules/master_cinematography.md`. A scene that breaks a line here is fixed before any still is shown.

## 1. Real structure, never a plain void
- **Real sky, never plain blue:** a layered sky: gradient from horizon to zenith, a sun or moon glow, drifting clouds, a hazy horizon band, distant hills, roofs and trees (kit `SkyDome` + `Neighborhood`).
- **No plain solid voids:** never a plain blue / grey / blank backdrop behind the camera, a window or a door. Every opening shows real exterior depth: a neighbour's wall and roof, trees or foliage, wires and street details, and a sky gradient with clouds and a horizon.
- **No bare boxes, no lazy minimal buildings:** real structure: thick walls, a foundation and steps, posts and beams, roof overhangs/eaves with fascia and gutters, recessed windows (frame, sill, iron grill) and doorways, railings, shelves and counters; everything grounded at y = 0 or exactly on its surface. Houses and stalls are built from parts (kit `NeighborHouse`, `MarketStall`), never one box with a roof.
- **Busy, warm, colourful:** stacked goods, containers, tools, cables and wires, hanging signs and lights, plants, seating and clutter, with clear colour contrast and lighting: the world looks busy and alive, never empty or generic.
- **Super rich, lived-in:** 15+ specific props per place across foreground, midground and background: hero props, household or work items, wall art, clocks, calendars, plants, cables and switches, exterior depth. Every frame, sign and screen carries real CanvasTexture content, never a blank rectangle.

## 2. Surfaces, reflections, lines, cracks
- `scene.environment` from `PMREMGenerator` + `RoomEnvironment` (kit `<Env />`, always on). `MeshPhysicalMaterial` where real: `clearcoat` on polished wood and tiles, `transmission` glass, `sheen` on fabric.
- Procedural `CanvasTexture` sets on walls, floors, wood, concrete, fabric and props: `map` (sRGB) + `bumpMap` + `roughnessMap` (linear), `RepeatWrapping`, calibrated `bumpScale` (kit `textures.ts` `pbr()`, `furniture.tsx` `PMat`). Matte plaster and fabric vs smoother tile, wood, metal and glass.
- Real-world materials with distinct character and colour variety: planked and grained wood with seams; brick or hollow block with mortar, cracks and stains (`pbr('brick')`, `pbr('hollowblock')`); corrugated tin roofs (`pbr('tin')`); brushed or aged metal with edge wear and reflections; patterned, folded cloth.
- Surface linework and weathering in the map and the bump: planks, grain, knots, seams, grout, weave, stitching, panel lines, branching cracks, chips, dirt and water stains, edge wear.
- Crisp definition: `EdgesGeometry` + `LineSegments` (thin dark lines) on structural and prop edges (kit `Edges`).

## 3. Light, shadows, atmosphere
- sRGB output, ACES Filmic, `PCFSoftShadowMap`.
- Key light (directional or spot) with a tight shadow frustum, `mapSize` 2048/4096, tuned `bias` / `normalBias`; tinted `HemisphereLight` fill (shadows coloured, never black); practicals and rim lights on lamps, windows and screens.
- **Faces stay bright and true** (characters self-lit, rules/CHARACTERS.md): no light setup may darken or muddy a face.
- Subtle `Fog` / `FogExp2` for depth; bloom with a high threshold and low strength.

## 4. Multi-part props
- A recognisable object is never one raw primitive. Combine `ExtrudeGeometry` (mouldings, frames, trim, brackets), `LatheGeometry` (bowls, cups, plates, bottles, lampshades, vases, pots), `TubeGeometry` + `CatmullRomCurve3` (wires, cables, cords, pipes, string lights, handles), `InstancedMesh` (tiles, bulbs, foliage, goods on shelves, particles).

## 5. Nothing is frozen
- **Hair bounce and secondary motion:** hair pieces (bangs, back hair, buns, ponytails) and hanging accessories lag behind the head on a damped spring: overshoot and settle on every move or reaction (kit: Person3D hair spring).
- **Hair is real 3D, never a flat cap** (owner 2026-12-16): every style is built from separate tapered locks (`engine/src/style/hair3d.ts`): fringe, temples, crown, curtain, bun/tail/curls, each lock inked, dark roots, a whitish shine band and glint (black hair never pure black). New style = a new recipe in `buildHair`, never a smooth dome.
- **Environment life in every shot:** curtains, foliage and cables sway gently, fans spin, lights and TVs flicker softly, dust drifts, clouds move.
- **Camera:** smooth, motivated, always moving (dolly, lateral parallax, organic drift), clear sightlines, no accidental obstruction and no empty-void framing (rules/master_cinematography.md).
