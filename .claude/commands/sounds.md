---
description: Better sounds. Connect a free professional sound library, or add your own sound files
argument-hint: "[what sound you need, for example: a roll-up gate]"
---
The pack has its own free sounds (CC0), so this is optional. Plain words, one step at a time. Never upload, share or zip the user's sound files.

## A. On a computer: a professional library (free, once)
1. Suggest the **Sonniss GDC Game Audio Bundle**: free sounds from professional sound companies, allowed in videos that earn money, no credit needed. It is big (the 2026 one is about 7.5 GB, more when unzipped): check the free space first.
2. **The user downloads it themselves**: search "Sonniss GDC Game Audio Bundle", open it on sonniss.com, read the licence and accept it. Never accept it for them, never download it by script. Tell them in one line what to look for: it must allow commercial videos, and the raw sound files may not be resold.
3. They tell you the folder. Unzip there, in a folder outside this pack. Then `python3 tools/sfx_own.py library "<folder>"` (Windows: `py -3.13`).
Any other library they have the right to use works the same way.

## B. On the phone (cloud session): single files
A whole library is too big for a phone session. Say which sounds the video still needs, one line each (what it is, how long). The user sends those files here: from a library they have, from bigsoundbank.com (free, CC0: open the page, tap MP3), or recorded with the phone close to the thing in a quiet room.

## C. Use them
1. `python3 tools/sfx_own.py find <words>` (English words: `gate metal`, `coin drop`). The name must say it is the exact thing on screen: a machine shutter is not a hand-lifted gate. Nothing exact = ask for a file or leave it silent.
2. `python3 tools/sfx_own.py add "<file>" <name> <start> <length>`: only the part that fits the movement. A noise WARNING on a single hit = pick another recording.
3. You can't hear it: send the user the cut sound (`channel/sounds/<name>.wav`) before it goes into a video, and ask if it sounds right.
4. Then use `"sfx": "<name>"` in sfx-events.json like any other sound (rules/SOUND.md §2). A name the pack already has (like `coin`) replaces the pack's sound.

If `$ARGUMENTS` names a sound, start at C with it.
