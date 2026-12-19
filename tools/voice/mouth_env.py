"""mouth_env.py — lip-sync: how open the mouth is on every frame (0..1), read from the voiceover's loudness (30 fps).
The film loads it with film.cast.lipsync(<json>); a character's mouth follows it ONLY inside its own `say` windows,
so the right character speaks each quoted line.

  python3 tools/voice/mouth_env.py <voice.wav|mp3> <out.json>     (use the voice on the FILM clock, pauses included)
"""
import json, math, subprocess, sys
import numpy as np

FPS, SR = 30, 16000
LO, HI = -42.0, -14.0          # dB below LO = closed, above HI = fully open


def envelope(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    hop = SR // FPS
    n = math.ceil(len(x) / hop)
    x = np.pad(x, (0, n * hop - len(x)))
    rms = np.sqrt((x.reshape(n, hop) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    o = np.clip((db - LO) / (HI - LO), 0, 1)
    out, v = [], 0.0
    for t in o:                 # fast open, slower close: reads as speech, no 1-frame flutter
        v = t if t > v else v + (t - v) * 0.45
        out.append(round(float(v), 3))
    return out


if __name__ == '__main__':
    env = envelope(sys.argv[1])
    assert env and 0 <= min(env) and max(env) <= 1, 'mouth envelope out of range'
    json.dump(env, open(sys.argv[2], 'w'))
    talk = sum(v > 0.15 for v in env) / len(env)
    print(f'mouth envelope -> {sys.argv[2]}  ({len(env)} frames, open {talk:.0%} of the time)')
