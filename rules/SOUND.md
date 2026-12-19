# SOUND — voice, effects, captions

## 1. Voice
- **VOICE PACING**. Use the voice as recorded: never change its speed, never strip its pauses to ~0.1 s.
  1. **Micro-pauses 0.2–0.6 s** between sentences and clauses stay.
  2. **Dramatic / reaction beats 0.5–1.2 s** on a reveal, a reaction or an emotional turn stay, and always carry a push-in or reaction shot, acting or hair movement, and an SFX or ambience.
  3. **No dead air ≠ zero pauses:** never more than ~1.0–1.5 s without voice, clear action or sound. Only a gap over 1.2 s in the recording is shortened: `ffmpeg -i <voice> -af "silenceremove=stop_periods=-1:stop_duration=1.2:stop_threshold=-40dB:stop_silence=0.6" <voice.wav>`.
  4. **Start and end clean:** a strong line at 0:00; end on the punchline, twist or a lingering beat, no trailing silence. Length = voice + ~0.5 s tail.
- The finished video has the voice INSIDE, together with the effects. make.mjs masters the voice (`tools/voice/vo_master.py`: -16 LUFS, TP -1.5, 48 kHz, no denoise), mixes it over the effects at about -14 LUFS, and also leaves the voice alone as `out/<topic>-voiceover.wav` (only for a user who wants to edit).

## 2. Effects
- The effects track = SFX only on a silent bed of the final length (make.mjs adds the voice at the end):
  `ffmpeg -f lavfi -i anullsrc=r=48000:cl=mono -t <sec> engine/public/<topic>-silence.wav`
  `python3 tools/mix_sfx.py engine/public/<topic>-silence.wav videos/<topic>/sfx-events.json engine/public/<topic>-sfx.wav engine/public/sfx`
- **Sounds come from the ANIMATION, never from the words**. A sound exists only when the viewer SEES something hit, land, drop, open, break or drive past, and it plays on that exact frame. Read the frames from the film code (the coin is drawn until frame 806 → the coin sound is at 806), never from the word times. How to:
  1. Walk the film code and list only the movements that would be heard in real life. Most shots have none: that is fine, the voice carries them.
  2. One event each in sfx-events.json: `{"frame": 806, "sfx": "coin", "volume": 1.5, "see": "the coin drops into the jar"}`. A long recording (a motor) is cut to the movement with `"start"` + `"length"` (s), its loudest part on the moment itself.
  3. After the draft: `python3 tools/sfx_check.py <draft.mp4> <sfx-events.json> <out.jpg>` and LOOK: the red picture must show the hit. Nothing moves in the row = delete the sound.
  **No limit on how many**: an action scene can have many, a quiet talk none. The only test is the picture: every visible movement that really makes a sound gets one, nothing else does. Never: a sound only because the narration says a word, a still phone or clock, pops on captions, whooshes on cuts. Not visible in the picture = no sound.
- Beds: NONE. No crickets, no noise beds (wind, surf, traffic, murmur = "radio static"). Silence under the voice is fine. mix_sfx.py skips them, and also `creak`, `door`, `squeak` (a door creak was heard as a horse).
- REAL recordings only: the CATALOG in `tools/sfx_real.py` is the pack's list, or the user's own sounds in `channel/sounds/`; mix_sfx.py stops on any other name. A new sound: `.claude/commands/sounds.md` (a professional library the user downloaded, a file they sent, or a phone recording; never fetch BigSoundBank's audio by script, its files are closed to robots and AI). **Clean recordings only**: no hiss, no room echo, no cheap microphone; `tools/sfx_own.py add` warns. The sound must be the thing itself (phone taps for typing, a bell for "Ding!"). A door = one simple thud (`door_shut`), never a creak. Clapping = `applause` (claps only), never shouting or a show crowd. Read the recording's description on its page before using it, since Claude can't hear it. Cut to the hit: no lead-in noise. Sharp short sounds (taps, coins, things landing) stay under a 0.3 peak.
- SFX track at -26 LUFS (10 dB under the voice), peaks never above -10.5 dB, never loudnormed up. Check: `ffmpeg -i <file> -af ebur128 -f null -`.
- No background music.


## 3. Captions and text
- Captions: 1–3 words at a time exactly as spoken, white bold with a black outline, centred at ~70 % height, never over a face or hero prop. Size 54 px on the 720 frame (72 read too big).
- In-world text: big, bold, short, never mirrored.
