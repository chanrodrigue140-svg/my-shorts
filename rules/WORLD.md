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
| `Sala` | a lived-in Filipino living room at dusk: sofa, jalousie window, lamp, clock, photos, plant, rug |

- The phone kit is young: most stories need a NEW place. Build it as `engine/src/sets/<Place>.tsx` (its own light, rich dressing, rules/LOOK.md), never inside a film, so the next video has it too. Never save on a place's look.
- A place with Filipino signs or details is only for Filipino stories; for another country, add an option for what is fixed.

## 3. Voice language
- Whisper times the words of most languages (set `WHISPER_LANG`, e.g. `tl`, `en`, `es`); the captions always show the SCRIPT's spelling. Always compare a few word times with the voice before building.
- Only if Whisper is not installed does the old English aligner run; it then prints UNKNOWN WORDS (sound-alikes go in `videos/current/spoken.json` "overrides").
- Other alphabets are not tested (the caption font knows Latin letters).
