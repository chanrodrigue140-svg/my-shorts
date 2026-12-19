# SOUND — voice, effects, captions

## 1. Voice
- NO voice pauses: the film is timed to the raw voice; long actions keep going under the next words. Length = voice + ~0.5 s tail. Never speed the voice up.
- The voice is never muxed into the video. make.mjs masters it (`tools/voice/vo_master.py`: -16 LUFS, TP -1.5, 48 kHz, no denoise) and writes `out/<topic>-voiceover.wav`, same length as the video, sent as its own file.

## 2. Effects
- The video's audio = SFX only on a silent bed of the final length:
  `ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t <sec> engine/public/<topic>-silence.wav`
  `python3 tools/mix_sfx.py engine/public/<topic>-silence.wav videos/<topic>/sfx-events.json engine/public/<topic>-sfx.wav engine/public/sfx`
- **Few and clear**: about 8 cues per 60 s, volume 0.15–0.35. A cue stays only if the narration NAMES the sound or the moment ("Ding!", "Everybody clapped"), or a big thing on screen clearly makes it (bills landing, REW). Each event in sfx-events.json has a `why`; no good why = no sound. One sound per moment, never two together. No filler (steps, rustles, paper, pops on every bubble, objects "talking", doors), NO whoosh on transitions or camera moves.
- Beds: NONE. No crickets, no noise beds (wind, surf, traffic, murmur = "radio static"). Silence under the voice is fine. mix_sfx.py skips them, and also `creak`, `door`, `squeak` (a door creak was heard as a horse).
- REAL recordings only: `tools/sfx_real.py` (CC0 BigSoundBank). mix_sfx.py stops on a sound without a recording: add one CATALOG line. The sound must be the thing itself (phone taps for typing, a bell for "Ding!"). A door = one simple thud (`door_shut`), never a creak. Clapping = `applause` (claps only), never shouting or a show crowd. Read the recording's description on its page before using it, since Claude can't hear it. Cut to the hit: no lead-in noise. Sharp short sounds (taps, coins, things landing) stay under a 0.3 peak.
- SFX track at -26 LUFS (10 dB under the voice), never loudnormed up. Check: `ffmpeg -i <file> -af ebur128 -f null -`.
- No background music.


## 3. Captions and text
- Captions: 1–3 words at a time exactly as spoken, white bold with a black outline, centred at ~70 % height, never over a face or hero prop.
- In-world text: big, bold, short, never mirrored.
