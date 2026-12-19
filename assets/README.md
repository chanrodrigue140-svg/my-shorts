# assets
- `polyhaven/`: free 3D models and textures (Poly Haven, CC0), downloaded only when a story needs them (keeps the pack small): `python3 tools/polyhaven.py search models --q desk`, then `get <id>` (tell the user the name + size first). Each folder gets its LICENSE.json. In a film: load the `.gltf` with three.js `GLTFLoader` (wrap it in a kit component in `engine/src/style/`).
- `sfx-real/`: the licence of the recorded sounds in `engine/public/sfx-real/` (BigSoundBank, CC0). More: one CATALOG line in `tools/sfx_real.py`, then run it.
- `fx/`: drawn smoke puffs and chips.
