# WORLD — place, people and language of the channel
The profile's "World" and "People" lines decide. Nothing here is a default country.

## 1. True to the place and time
- Before building, list for this place and time: what houses and streets look like, what people wear, eat and ride, the light and weather, what stands on a shelf or a wall. Unsure = check it; a wrong detail is the first thing locals see.
- People: skin (`skin=` fair · light · tan · brown · dark · deep), hair and clothes fit the place, the time and the role. Crowds are mixed the way that place is.
- Signs, labels, headlines and screens are in the language of that place, short and spelled correctly. The kit's signs can be rewritten (`s.sign('...')`, each place's options at the top of its file).
- Everyday goods are generic look-alikes, never real brand logos.
- Respect: no mocking of a country, region, religion or group. Folk beliefs are told as beliefs.

## 2. Ready-made places (`engine/src/sets/`)
| name | what it is |
|---|---|
| `Sala` | a lived-in Filipino living room at dusk or night |
| `Tindahan` | a sari-sari store on a sunny street |
| `Kwarto` · `Hapag` · `Palengke` (`Rooms2.tsx`) | a young creator's bedroom at night · a family dining room at night · a market street by day |

- **No two channels share a world.** Every place takes its main colours and building style from `LOOK` (`engine/src/style/look.ts`, rolled per channel into `channel/look.json`); a new place does too. Between videos change the dressing: which furniture, where it stands, the pictures, the goods, the time of day.
- **These five are examples, not the channel's world.** Most stories need a NEW place, true to that story. Use a ready-made one only when the story really happens there, and not in two videos in a row.
- **★ Every new place is as rich as the ready-made ones, or richer.** Open `engine/src/sets/Tindahan.tsx` first: it is the standard. Build `engine/src/sets/<Place>.tsx` (never inside a film, so the next video has it too) with:
  1. its main colours and building style from `LOOK`, so it belongs to this channel;
  2. a real surface on everything big (`PMat`: wood, plaster, brick, tile, concrete, tin, fabric), never a bare flat colour on a wall, a floor, a bed or a table;
  3. a floor with a pattern, joints, a rug or wear; a wall with a lower part, an edge or things on it;
  4. 15 or more objects that belong to that place, three of them telling who lives or works there, with labels and signs that can be read;
  5. small things people leave around, and something that moves;
  6. its own light, and something to see through every door and window.
- **Check it:** render one wide still of the new place next to one of `Tindahan` (`demo_tindahan`, frame 200). If yours looks emptier or plainer, add to it before any storyboard is shown.
- A place with Filipino signs or details is only for Filipino stories; for another country, add an option for what is fixed.

## 3. Voice language
- Whisper times the words of most languages (set `WHISPER_LANG`, e.g. `tl`, `en`, `es`); the captions always show the SCRIPT's spelling. Always compare a few word times with the voice before building.
- Only if Whisper is not installed does the old English aligner run; it then prints UNKNOWN WORDS (sound-alikes go in `videos/current/spoken.json` "overrides").
- Other alphabets are not tested (the caption font knows Latin letters).
