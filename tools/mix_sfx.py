#!/usr/bin/env python3
"""
mix_sfx.py — SFX mixer for NexusPack
Mixes voice + SFX events into a final mix.wav at -14 LUFS.
SFX sit ~14 dB under the voice (voice is ALWAYS dominant).

Usage: python3 tools/mix_sfx.py <voice.wav> <sfx-events.json> <output.wav> <sfx_library_dir>

sfx-events.json format:
[
  {"frame": 806, "sfx": "coin", "volume": 1.5, "see": "the coin drops into the jar"}
]
"frame" = the exact frame of the movement (30 fps), from the film code. Optional "start"/"length" (s) = only a part of the recording.
After a mix: tools/sfx_check.py shows the picture around every sound.

If the library dir has no file for an SFX, a synthesized one is generated
(numpy: filtered-noise whooshes, pitched thuds, bell partials — not plain beeps).
Drop your own .wav files into the library dir with the same names to override.
"""

import sys
import json
import wave
import subprocess
from pathlib import Path

import numpy as np

from sfx_real import CATALOG

SR = 44100
OWN = Path(__file__).resolve().parent.parent / "channel" / "sounds"
NAMES = ["whoosh", "pop", "impact", "glitch", "ding", "horror_sting", "crowd_gasp",
         "typing", "explosion", "slide_whistle",
         # v4.12
         "knock", "drip", "cluck", "crickets", "cheer", "cash", "thud", "steps", "squeak", "swoosh_cloth", "chop",
         # v4.13 pudding: shop + mail sounds and two ambience beds
         "beep", "snip", "paper", "phone_ring", "coin", "rattle", "store_bed", "cabin_bed", "clang", "crinkle", "flip",
         # v5.1 coca-cola: battle, pharmacy, soda fountain + beds (wind, fire, battle, murmur)
         "sword", "cannon", "glug", "fizz", "boil", "clink", "cough", "buzz", "flutter", "crackle", "hammer", "sugar_pour",
         "wind_bed", "battle_bed", "murmur_bed", "fire_bed",
         # Christmas house sounds
         "door", "rewind", "jingle", "xmas_bed", "sniff", "sizzle", "tin",
         # v6.2 mailbank: wagons, horses, bricks, stamps, pens, town + office + modern street beds
         "hooves", "creak", "lick", "clack", "scribble", "snort", "boing", "birds_bed", "tick_bed", "traffic_bed",
         # v6.3 mailbank v5: vintage truck, steam, crow, wet mortar
         "engine", "hiss", "caw", "splat",
         # v6.4 christmas-drop: propeller drone (tonal, no hiss), surf, splash, parachute snap
         "prop_bed", "waves_bed", "splash", "fwump", "plane_pass"]


def _env(n, attack, decay_rate):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t * decay_rate)


def _noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def _lowpass(x, cutoff):
    # one-pole low-pass; cutoff may be an array (time-varying)
    cutoff = np.broadcast_to(cutoff, x.shape)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        a = 1 - np.exp(-2 * np.pi * cutoff[i] / SR)
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def synth(name: str) -> np.ndarray:
    # ── v6.3 mailbank v5 ──
    if name == "engine":          # old truck engine labouring uphill: low irregular chug, 2 s
        n = int(2.0 * SR); t = np.arange(n) / SR
        rate = 9 + 2 * np.sin(2 * np.pi * 0.7 * t)
        pulse = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(rate) / SR))) ** 2
        body = _lowpass(_noise(n, 101), 260) * 1.4 + np.sin(2 * np.pi * np.cumsum(55 + 8 * np.sin(2 * np.pi * 0.7 * t)) / SR) * 0.35
        return body * (0.35 + 0.65 * _lowpass(pulse, 40)) * np.minimum(1, t / 0.15) * np.minimum(1, (t[-1] - t) / 0.2)
    if name == "hiss":            # radiator steam jet, 1.1 s
        n = int(1.1 * SR); t = np.arange(n) / SR
        return (_noise(n, 102) - _lowpass(_noise(n, 102), 3000)) * 0.55 * _env(n, 0.01, 2.2)
    if name == "caw":             # crow caw, 0.45 s
        n = int(0.45 * SR); t = np.arange(n) / SR
        f = 720 - 260 * t / t[-1]
        tone = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + _lowpass(_noise(n, 103), 1800) * 0.4
        return _lowpass(tone, 1600) * np.sin(np.pi * t / t[-1]) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 35 * t))
    if name == "splat":           # wet mortar slapped down, 0.3 s
        n = int(0.3 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 104), 900 + 1200 * np.exp(-t * 30)) * _env(n, 0.001, 18) * 1.3
    # ── v6.2 mailbank ──
    if name == "hooves":          # clip-clop of a slow team, 2 s
        n = int(2.0 * SR); x = np.zeros(n)
        for k, s0 in enumerate([0.0, 0.18, 0.5, 0.68, 1.0, 1.18, 1.5, 1.68]):
            m = int(0.05 * SR); i = int(s0 * SR)
            t = np.arange(m) / SR
            x[i:i + m] += (np.sin(2 * np.pi * (520 + 60 * (k % 2)) * t) * 0.6 + _lowpass(_noise(m, 90 + k), 2500) * 0.5) * _env(m, 0.0005, 90)
        return x
    if name == "creak":           # heavy wooden wagon creak / groan, 1.2 s
        n = int(1.2 * SR); t = np.arange(n) / SR
        f = 140 + 60 * np.sin(2 * np.pi * 0.9 * t)
        saw = ((np.cumsum(f) / SR) % 1.0) * 2 - 1
        return _lowpass(saw * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)), 900) * np.sin(np.pi * t / t[-1]) * 0.9
    if name == "lick":            # wet tongue lick on a stamp, 0.35 s
        n = int(0.35 * SR); t = np.arange(n) / SR
        return (_lowpass(_noise(n, 91), 3500) - _lowpass(_noise(n, 91), 900)) * np.sin(np.pi * t / t[-1]) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t))
    if name == "clack":           # brick set on brick: dry stony clack
        n = int(0.25 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 900 * t) * 0.4 + np.sin(2 * np.pi * 1450 * t) * 0.25 + _lowpass(_noise(n, 92), 4000) * 0.7) * _env(n, 0.0003, 45)
    if name == "scribble":        # pen scratching a signature, 1 s
        n = int(1.0 * SR); t = np.arange(n) / SR
        g = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 2.3 * t) * 2))
        return (_noise(n, 93) - _lowpass(_noise(n, 93), 2500)) * 0.35 * g * np.minimum(1, t / 0.05) * np.minimum(1, (t[-1] - t) / 0.1)
    if name == "snort":           # horse snort / blow, 0.6 s
        n = int(0.6 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 94), 700 + 500 * np.exp(-t * 6)) * _env(n, 0.01, 6) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)) * 1.4
    if name == "boing":           # scale spring wobble, 0.8 s
        n = int(0.8 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(220 + 90 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)) / SR) * _env(n, 0.002, 5) * 0.7
    if name == "birds_bed":       # small-town morning: a few far bird chirps over soft air, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 95), 250) * 0.5
        rng = np.random.default_rng(96)
        for s0 in rng.uniform(0.2, 3.6, 6):
            m = int(0.12 * SR); i = int(s0 * SR); tt = np.arange(m) / SR
            x[i:i + m] += np.sin(2 * np.pi * np.cumsum(3200 + 900 * np.sin(2 * np.pi * 18 * tt)) / SR) * np.sin(np.pi * tt / tt[-1]) * rng.uniform(0.08, 0.18)
        return x * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)
    if name == "tick_bed":        # post office room: a wall clock ticking + faint room air, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 97), 200) * 0.25
        for k in range(8):
            m = int(0.02 * SR); i = int(k * 0.5 * SR)
            x[i:i + m] += np.sin(2 * np.pi * 2600 * np.arange(m) / SR) * _env(m, 0.0002, 300) * 0.25
        return x * np.minimum(1, t / 0.3) * np.minimum(1, (t[-1] - t) / 0.3)
    if name == "traffic_bed":     # today's street: soft far traffic swell, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 98), 220 + 120 * np.sin(2 * np.pi * 0.25 * t)) * 1.1 * np.minimum(1, t / 0.6) * np.minimum(1, (t[-1] - t) / 0.6)
    # ── v4.15 FB aguinaldo ──
    if name == "door":            # wooden door: short creak + latch knock
        n = int(SR * 0.9); t = np.arange(n) / SR
        f = 380 + 160 * np.sin(t * 9) + 90 * t
        creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 * _env(n, 0.05, 3.5) * (0.6 + 0.4 * np.sin(t * 47))
        knock = np.zeros(n); k = int(SR * 0.02); knock[:k * 6] = _noise(k * 6, 11) * _env(k * 6, 0.001, 60)
        return (creak * 0.6 + _lowpass(knock, 900) * 1.2) * 0.8
    if name == "rewind":          # VHS rewind: rising whir with tape flutter, 1.7 s
        n = int(SR * 1.7); t = np.arange(n) / SR
        f = 220 + 900 * (t / 1.7) ** 1.5
        w = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(t * 2 * np.pi * 13))
        hiss = _lowpass(_noise(n, 5), 3000) * 0.25
        return (w * 0.35 + hiss) * np.clip(t / 0.1, 0, 1) * np.clip((1.7 - t) / 0.15, 0, 1)
    if name == "jingle":          # sleigh bells shimmer, 1.4 s
        n = int(SR * 1.4); t = np.arange(n) / SR; out = np.zeros(n)
        rng = np.random.default_rng(3)
        for k in range(14):
            st = int(rng.uniform(0, 0.9) * SR); m = n - st; tt = np.arange(m) / SR
            fr = rng.uniform(3200, 5200)
            out[st:] += (np.sin(2 * np.pi * fr * tt) + 0.5 * np.sin(2 * np.pi * fr * 1.5 * tt)) * np.exp(-tt * 14) * 0.18
        return out
    if name == "xmas_bed":        # soft Christmas room tone: warm pad + sparse bell twinkles, 4 s (loop it)
        n = int(SR * 4.0); t = np.arange(n) / SR
        pad = sum(np.sin(2 * np.pi * f * t) for f in (261.6, 329.6, 392.0)) * 0.05 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 4))
        tw = np.zeros(n)
        for k, (at, f) in enumerate([(0.3, 1568), (1.4, 1318), (2.2, 2093), (3.3, 1760)]):
            st = int(at * SR); tt = np.arange(n - st) / SR; tw[st:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) * 0.08
        return pad + tw
    if name == "sniff":           # a long blissful inhale through the nose
        n = int(SR * 0.7); t = np.arange(n) / SR
        return _lowpass(_noise(n, 21), 1800 + 1500 * t) * np.sin(np.pi * t / 0.7) ** 1.5 * 0.5
    if name == "sizzle":          # frying pan / boiling pot bed, 3 s
        n = int(SR * 3.0); x = _noise(n, 8); crack = (np.random.default_rng(9).random(n) > 0.9993) * 3.0
        return (_lowpass(x, 5000) - _lowpass(x, 1500)) * 0.12 + _lowpass(crack * _noise(n, 10), 4000) * 0.15
    if name == "tin":             # cookie-tin lid: metallic pop + ring
        n = int(SR * 0.8); t = np.arange(n) / SR
        ring = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1240, 0.5), (1890, 0.3), (2730, 0.2))) * np.exp(-t * 9)
        return ring * 0.5 + _lowpass(_noise(n, 4), 2500) * _env(n, 0.001, 50) * 0.6
    if name == "whoosh":
        n = int(0.42 * SR); t = np.arange(n) / SR
        sweep = 300 + 3200 * np.sin(np.pi * t / t[-1]) ** 2
        x = _lowpass(_noise(n, 1), sweep) - _lowpass(_noise(n, 1), sweep * 0.25)
        return x * np.sin(np.pi * t / t[-1]) ** 1.5
    if name == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR
        f = 900 * np.exp(-t * 30) + 250
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 38)
    if name == "impact":
        n = int(0.5 * SR); t = np.arange(n) / SR
        f = 120 * np.exp(-t * 9) + 45
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 9)
        click = _lowpass(_noise(n, 2), 2500) * _env(n, 0.0005, 70) * 0.8
        return body + click
    if name == "glitch":
        n = int(0.32 * SR); t = np.arange(n) / SR
        gate = (np.floor(t * 40) % 2).astype(float)
        sq = np.sign(np.sin(2 * np.pi * (220 + 440 * (np.floor(t * 25) % 3)) * t))
        return (sq * 0.5 + _noise(n, 3) * 0.3) * gate * _env(n, 0.003, 6)
    if name == "ding":
        n = int(0.9 * SR); t = np.arange(n) / SR
        x = sum(a * np.sin(2 * np.pi * 1320 * m * t) for m, a in [(1, 1), (2.76, 0.4), (5.4, 0.18)])
        return x * _env(n, 0.002, 5)
    if name == "horror_sting":
        n = int(1.2 * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 58.3 * t) + 0.3 * _lowpass(_noise(n, 4), 300)
        return x * np.minimum(1, t / 0.3) * np.exp(-t * 1.8)
    if name == "crowd_gasp":
        n = int(0.6 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 5), 1800) - _lowpass(_noise(n, 5), 500)
        return x * np.sin(np.pi * np.minimum(1, t / 0.6)) ** 0.7
    if name == "typing":
        n = int(0.4 * SR); x = np.zeros(n)
        for k, start in enumerate([0, 0.07, 0.13, 0.21, 0.28]):
            s = int(start * SR); m = int(0.02 * SR)
            x[s:s + m] += _lowpass(_noise(m, 10 + k), 4000) * _env(m, 0.0005, 200)
        return x
    if name == "explosion":
        n = int(1.0 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 6), 1800 * np.exp(-t * 4) + 120) * _env(n, 0.003, 3.5) * 1.6
    if name == "slide_whistle":
        n = int(0.6 * SR); t = np.arange(n) / SR
        f = 1400 - 1000 * (t / t[-1])
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) * 0.8
    if name == "knock":          # two knocks on a wooden box
        n = int(0.45 * SR); x = np.zeros(n); t0 = np.arange(int(0.12 * SR)) / SR
        for s0 in (0.0, 0.2):
            k = (np.sin(2 * np.pi * 190 * t0) * 0.8 + _lowpass(_noise(len(t0), 21), 1500) * 0.6) * np.exp(-t0 * 45)
            i = int(s0 * SR); x[i:i + len(k)] += k
        return x
    if name == "drip":           # milk drop: quick upward bloop
        n = int(0.16 * SR); t = np.arange(n) / SR
        f = 500 + 1400 * (t / t[-1]) ** 0.6
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.003, 32)
    if name == "cluck":          # three cartoon clucks
        n = int(0.5 * SR); x = np.zeros(n)
        for k, (s0, f0) in enumerate([(0.0, 620), (0.13, 700), (0.27, 560)]):
            m = int(0.09 * SR); t = np.arange(m) / SR
            f = f0 * (1 + 0.35 * np.exp(-t * 40))
            ph = 2 * np.pi * np.cumsum(f) / SR
            v = (np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.4) * _env(m, 0.004, 30)
            i = int(s0 * SR); x[i:i + m] += _lowpass(v, 2600)
        return x
    if name == "crickets":       # night bed, 3 s of chirps
        n = int(3.0 * SR); t = np.arange(n) / SR
        chirp = (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.2) * ((t * 2.3) % 1 < 0.28))
        chirp2 = (np.sin(2 * np.pi * 4900 * t) * (np.sin(2 * np.pi * 31 * t) > 0.3) * (((t + 0.4) * 1.9) % 1 < 0.22)) * 0.6
        return (chirp + chirp2) * np.minimum(1, t / 0.4) * np.minimum(1, (t[-1] - t) / 0.4)
    if name == "cheer":          # crowd swell + claps, 2.5 s
        n = int(2.5 * SR); t = np.arange(n) / SR
        x = (_lowpass(_noise(n, 22), 2200) - _lowpass(_noise(n, 22), 350)) * np.sin(np.pi * t / t[-1]) ** 0.6
        rng = np.random.default_rng(23)
        for s0 in rng.uniform(0.1, 2.2, 40):
            m = int(0.015 * SR); i = int(s0 * SR)
            x[i:i + m] += _lowpass(_noise(m, int(s0 * 1000)), 5000) * _env(m, 0.0005, 300) * 1.5
        return x
    if name == "cash":           # cash register: ching
        n = int(0.7 * SR); t = np.arange(n) / SR
        x = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(2100, 1), (3150, 0.6), (4400, 0.3)]) * _env(n, 0.001, 7)
        m = int(0.05 * SR); x[:m] += _lowpass(_noise(m, 24), 4000) * _env(m, 0.0005, 90)
        return x
    if name == "thud":           # soft heavy thud (door shut, landing)
        n = int(0.4 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 6) + 40) / SR) * _env(n, 0.002, 12) + _lowpass(_noise(n, 25), 600) * _env(n, 0.001, 40) * 0.5
    if name == "steps":          # four footsteps on dirt
        n = int(1.4 * SR); x = np.zeros(n)
        for k in range(4):
            m = int(0.08 * SR); i = int(k * 0.34 * SR)
            x[i:i + m] += _lowpass(_noise(m, 30 + k), 900) * _env(m, 0.002, 60)
        return x
    if name == "squeak":         # wooden door / lid squeak
        n = int(0.5 * SR); t = np.arange(n) / SR
        f = 900 + 500 * np.sin(2 * np.pi * 3 * t)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * t)) * np.sin(np.pi * t / t[-1]) * 0.6
    if name == "swoosh_cloth":   # cloth yanked off
        n = int(0.35 * SR); t = np.arange(n) / SR
        return (_lowpass(_noise(n, 26), 5000) - _lowpass(_noise(n, 26), 1200)) * np.sin(np.pi * t / t[-1]) ** 2
    if name == "chop":           # axe into wood: crack + thunk
        n = int(0.5 * SR); t = np.arange(n) / SR
        crack = _lowpass(_noise(n, 27), 6000) * _env(n, 0.0003, 120)
        thunk = np.sin(2 * np.pi * np.cumsum(160 * np.exp(-t * 14) + 70) / SR) * _env(n, 0.001, 14)
        return crack * 0.9 + thunk
    if name == "beep":           # checkout scanner beep
        n = int(0.14 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * 2350 * t) * np.minimum(1, t / 0.004) * np.minimum(1, (t[-1] - t) / 0.01) * 0.6
    if name == "snip":           # scissors: metal shear click
        n = int(0.12 * SR); t = np.arange(n) / SR
        x = (_lowpass(_noise(n, 40), 8000) - _lowpass(_noise(n, 40), 2500)) * _env(n, 0.0005, 70)
        return x + np.sin(2 * np.pi * 3400 * t) * _env(n, 0.0005, 90) * 0.4
    if name == "paper":          # paper rip / rustle
        n = int(0.3 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 41), 6000) - _lowpass(_noise(n, 41), 900)
        return x * (0.5 + 0.5 * (np.sin(2 * np.pi * 37 * t) > 0)) * np.sin(np.pi * t / t[-1])
    if name == "phone_ring":     # old desk phone ring, 1 s
        n = int(1.0 * SR); t = np.arange(n) / SR
        x = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (np.sin(2 * np.pi * 20 * t) > 0)
        return x * (t < 0.8) * 0.5
    if name == "coin":           # a quarter lands, rings and spins down
        n = int(0.9 * SR); t = np.arange(n) / SR
        ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(5200, 1), (7400, 0.5)]) * _env(n, 0.0005, 6)
        wob = (np.sin(2 * np.pi * (8 + 30 * t) * t) > 0.6) * _lowpass(_noise(n, 42), 7000) * _env(n, 0.001, 3) * 0.3
        return ring * 0.6 + wob
    if name == "rattle":         # shopping cart rolling: wire rattle + wheel rumble, 1 s
        n = int(1.0 * SR); t = np.arange(n) / SR
        rr = _lowpass(_noise(n, 43), 300) * 0.8
        ch = (_lowpass(_noise(n, 44), 7000) - _lowpass(_noise(n, 44), 3000)) * (np.sin(2 * np.pi * 13 * t) > 0.5) * 0.5
        return (rr + ch) * np.sin(np.pi * t / t[-1]) ** 0.5
    if name == "store_bed":      # supermarket ambience: fridge hum + distant murmur, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        hum = np.sin(2 * np.pi * 120 * t) * 0.15 + np.sin(2 * np.pi * 240 * t) * 0.05
        mur = (_lowpass(_noise(n, 45), 900) - _lowpass(_noise(n, 45), 200)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t))
        return (hum + mur * 0.8) * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)
    if name == "cabin_bed":      # plane cabin roar, 3 s
        n = int(3.0 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 46), 500) * np.minimum(1, t / 0.4) * np.minimum(1, (t[-1] - t) / 0.4)
    if name == "clang":          # metal mailbox door / lid
        n = int(0.6 * SR); t = np.arange(n) / SR
        x = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(420, 1), (1130, 0.6), (2270, 0.3)]) * _env(n, 0.001, 9)
        return x + _lowpass(_noise(n, 47), 3000) * _env(n, 0.0005, 80) * 0.5
    if name == "crinkle":        # foil lid peeled / plastic crinkle
        n = int(0.45 * SR); t = np.arange(n) / SR
        rng = np.random.default_rng(48); x = np.zeros(n)
        for s0 in rng.uniform(0, 0.4, 30):
            m = int(0.006 * SR); i = int(s0 * SR)
            x[i:i + m] += (_lowpass(_noise(m, int(s0 * 9999)), 9000)) * rng.uniform(0.3, 1.0)
        return x
    if name == "flip":           # flip counter clatter, 1.5 s
        n = int(1.5 * SR); x = np.zeros(n)
        for k in range(26):
            m = int(0.02 * SR); i = int(k * 0.055 * SR)
            x[i:i + m] += _lowpass(_noise(m, 60 + k), 5000) * _env(m, 0.0005, 160)
        return x
    if name == "sword":          # sabre swing: air swish + bright steel ring
        n = int(0.7 * SR); t = np.arange(n) / SR
        sw = (_lowpass(_noise(n, 70), 7000) - _lowpass(_noise(n, 70), 1800)) * np.exp(-((t - 0.08) / 0.05) ** 2)
        ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(2900, 1), (4350, 0.5), (6100, 0.25)]) * _env(n, 0.001, 6) * (t > 0.1)
        return sw * 0.8 + ring * 0.5
    if name == "cannon":         # distant cannon: low boom + rumble tail
        n = int(1.6 * SR); t = np.arange(n) / SR
        boom = np.sin(2 * np.pi * np.cumsum(55 * np.exp(-t * 4) + 30) / SR) * _env(n, 0.004, 3.5)
        return boom + _lowpass(_noise(n, 71), 220) * _env(n, 0.01, 2.2) * 0.8
    if name == "glug":           # liquid pouring out of a bottle neck: 5 glugs
        n = int(1.0 * SR); x = np.zeros(n)
        for k in range(5):
            m = int(0.12 * SR); i = int(k * 0.18 * SR); tt = np.arange(m) / SR
            f = 260 + 180 * tt / tt[-1]
            x[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(m, 0.004, 22)
        return _lowpass(x, 1500) + _lowpass(_noise(n, 72), 900) * 0.08
    if name == "fizz":           # soda fizz: dense tiny crackles under a hiss, 1.5 s
        n = int(1.5 * SR); t = np.arange(n) / SR
        hiss = (_noise(n, 73) - _lowpass(_noise(n, 73), 5000)) * 0.25
        rng = np.random.default_rng(74); cr = np.zeros(n)
        for s0 in rng.uniform(0, 1.45, 220):
            m = int(0.002 * SR); i = int(s0 * SR)
            cr[i:i + m] += rng.uniform(0.2, 1.0) * np.hanning(m)
        return (hiss + cr * 0.6) * np.minimum(1, t / 0.05) * np.exp(-t * 0.9)
    if name == "boil":           # thick bubbling pot, 2 s
        n = int(2.0 * SR); x = np.zeros(n)
        rng = np.random.default_rng(75)
        for s0 in rng.uniform(0, 1.9, 34):
            m = int(0.06 * SR); i = int(s0 * SR); tt = np.arange(m) / SR
            f = rng.uniform(140, 320) * (1 + tt * 8)
            x[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(m, 0.003, 50) * rng.uniform(0.4, 1.0)
        return x
    if name == "clink":          # two glasses touch
        n = int(0.8 * SR); t = np.arange(n) / SR
        return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(3300, 1), (4950, 0.5), (3520, 0.6)]) * _env(n, 0.0005, 9) * 0.6
    if name == "cough":          # two dry coughs
        n = int(0.9 * SR); x = np.zeros(n)
        for k, i0 in enumerate((0.0, 0.42)):
            m = int(0.22 * SR); i = int(i0 * SR)
            x[i:i + m] += (_lowpass(_noise(m, 76 + k), 1800) - _lowpass(_noise(m, 76 + k), 250)) * _env(m, 0.004, 18)
        return x * 1.4
    if name == "buzz":           # a fly circling, 2 s
        n = int(2.0 * SR); t = np.arange(n) / SR
        f = 190 + 25 * np.sin(2 * np.pi * 1.3 * t)
        x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t) ** 2)
        return _lowpass(x, 1800) * 0.35 * np.minimum(1, t / 0.2) * np.minimum(1, (t[-1] - t) / 0.2)
    if name == "flutter":        # moth wings
        n = int(0.8 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 78), 2500) * (np.sin(2 * np.pi * 22 * t) > 0.3) * np.sin(np.pi * t / t[-1]) * 0.5
    if name == "crackle":        # stove fire catches: whoomp + crackles
        n = int(1.2 * SR); t = np.arange(n) / SR
        wh = _lowpass(_noise(n, 79), 400) * _env(n, 0.03, 4) * 0.9
        rng = np.random.default_rng(80); cr = np.zeros(n)
        for s0 in rng.uniform(0.05, 1.1, 40):
            m = int(0.004 * SR); i = int(s0 * SR)
            cr[i:i + m] += rng.uniform(0.3, 1.0) * np.hanning(m)
        return wh + cr * 0.7
    if name == "hammer":         # hammer on wood / nail
        n = int(0.35 * SR); t = np.arange(n) / SR
        return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1600, 0.6), (2400, 0.3)]) * _env(n, 0.0005, 40) + _lowpass(_noise(n, 81), 3000) * _env(n, 0.0005, 60) * 0.8
    if name == "sugar_pour":     # dry grains pouring, 1.2 s
        n = int(1.2 * SR); t = np.arange(n) / SR
        return (_noise(n, 82) - _lowpass(_noise(n, 82), 2500)) * 0.4 * np.sin(np.pi * t / t[-1]) ** 0.7
    if name == "wind_bed":       # soft outdoor wind, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 83), 300 + 250 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t)))
        return x * 1.2 * np.minimum(1, t / 0.6) * np.minimum(1, (t[-1] - t) / 0.6)
    if name == "battle_bed":     # far battle: rumbling, faint distant shots, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        x = _lowpass(_noise(n, 84), 180) * 1.1
        rng = np.random.default_rng(85)
        for s0 in rng.uniform(0.2, 3.6, 7):
            m = int(0.12 * SR); i = int(s0 * SR)
            x[i:i + m] += _lowpass(_noise(m, int(s0 * 777)), 1400) * _env(m, 0.001, 40) * rng.uniform(0.2, 0.5)
        return x * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)
    if name == "murmur_bed":     # people chatting in a shop/street, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        x = (_lowpass(_noise(n, 86), 1100) - _lowpass(_noise(n, 86), 260)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.6 * t))
        return x * 0.9 * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)
    if name == "prop_bed":        # 4-engine propeller drone heard from inside/near the plane: tonal thrum + blade pulse, NO hiss, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        base = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((62, 0.55, 0), (124, 0.3, 1.1), (93, 0.25, 2.0), (186, 0.12, 0.4)))
        pulse = 0.75 + 0.25 * np.sin(2 * np.pi * 15.5 * t) * np.sin(2 * np.pi * 0.7 * t)
        body = _lowpass(_noise(n, 101), 140) * 0.35
        return (base * pulse + body) * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)
    if name == "waves_bed":       # surf on a beach: slow swells breaking + wash, 4 s
        n = int(4.0 * SR); t = np.arange(n) / SR
        sw = 0.35 + 0.65 * np.clip(np.sin(2 * np.pi * t / 4.0 - 0.6), 0, 1) ** 2
        x = _lowpass(_noise(n, 102), 900 + 700 * sw) - _lowpass(_noise(n, 102), 120)
        return x * sw * 0.9 * np.minimum(1, t / 0.4) * np.minimum(1, (t[-1] - t) / 0.4)
    if name == "splash":          # a body / box into shallow water, 0.8 s
        n = int(0.8 * SR); t = np.arange(n) / SR
        x = (_noise(n, 103) - _lowpass(_noise(n, 103), 500)) * _env(n, 0.002, 7)
        bl = np.zeros(n); rng = np.random.default_rng(104)
        for s0 in rng.uniform(0.05, 0.6, 9):
            m = int(0.03 * SR); i = int(s0 * SR); tt = np.arange(m) / SR
            bl[i:i + m] += np.sin(2 * np.pi * np.cumsum(700 + 1800 * tt / tt[-1]) / SR) * np.hanning(m) * rng.uniform(0.1, 0.3)
        return x * 0.8 + bl
    if name == "fwump":           # a canopy snapping open: cloth whump + low thump, 0.5 s
        n = int(0.5 * SR); t = np.arange(n) / SR
        return _lowpass(_noise(n, 105), 400 + 1200 * np.exp(-t * 18)) * _env(n, 0.01, 9) * 1.3 + np.sin(2 * np.pi * 70 * t) * _env(n, 0.005, 14) * 0.6
    if name == "fire_bed":       # stove fire, 4 s of soft crackle
        n = int(4.0 * SR); t = np.arange(n) / SR
        rng = np.random.default_rng(87); cr = np.zeros(n)
        for s0 in rng.uniform(0.05, 3.9, 90):
            m = int(0.004 * SR); i = int(s0 * SR)
            cr[i:i + m] += rng.uniform(0.2, 1.0) * np.hanning(m)
        return (cr * 0.5 + _lowpass(_noise(n, 88), 250) * 0.4) * np.minimum(1, t / 0.4) * np.minimum(1, (t[-1] - t) / 0.4)
    return np.zeros(int(0.1 * SR))


def write_wav(path: str, x: np.ndarray):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def generate_sfx_tones(sfx_dir: str):
    Path(sfx_dir).mkdir(parents=True, exist_ok=True)
    for name in NAMES:
        out = Path(sfx_dir) / f"{name}.wav"
        if not out.exists():
            write_wav(str(out), synth(name))


# filtered white noise looped under a scene = TV/radio static to the user's ear. Never mixed.
NOISE_BEDS = {"store_bed", "cabin_bed", "wind_bed", "waves_bed", "traffic_bed", "murmur_bed", "battle_bed", "fire_bed"}
# (breadwinner): door creaks sounded "like a horse", crickets ran under everything. Never mixed.
BANNED = {"crickets", "creak", "door", "squeak", "cheer"}   # cheer = teens shouting "yeah"; use applause
SFX_ONLY_LUFS = -26.0   # the SFX track sits ~10 dB under the -16 LUFS voiceover (tools/voice/vo_master.py), every video


SFX_PEAK_DB = -10.5     # a track with few sounds is never pushed up until its hits jump out over the voice


def _peak(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    import re as _re
    m = _re.findall(r"max_volume:\s+(-?[\d.inf]+) dB", r.stderr)
    return float(m[-1]) if m else float("-inf")


def _is_silent(path):
    return _peak(path) < -60


def check_events(events):
    """every sound belongs to a movement on screen: the exact frame it lands on + what the viewer sees there (rules/SOUND.md)"""
    for e in events:
        if "frame" not in e or not e.get("see"):
            print(f"WARNING {e.get('sfx')} at {e.get('time', e.get('frame'))}: no \"frame\" + \"see\" (which movement makes this sound?). Tie it to the animation or delete it")


def mix(voice_path: str, events_path: str, output_path: str, sfx_dir: str):
    with open(events_path, "r") as f:
        events = json.load(f)
    sfx_only = _is_silent(voice_path)   # the YT track: voice is a separate file, this is SFX only
    target = SFX_ONLY_LUFS if sfx_only else -14.0
    post = "lowpass=f=12000," if sfx_only else ""   # real recordings keep their sparkle, no hiss on top
    if sfx_only:
        check_events(events)
    else:   # computer-made sounds are only for the old voice+SFX mix
        generate_sfx_tones(sfx_dir)

    inputs = ["-i", voice_path]
    parts, labels = [], ["[0:a]"]
    for i, ev in enumerate(events):
        key = ev.get("sfx", "pop").replace("-", "_")
        if key in BANNED:
            print(f"skipped {key} at {ev.get('time', 0)} s: banned (rules/SOUND.md)")
            continue
        if key in NOISE_BEDS:  # + 2026-12-01: "out of coverage tv or radio sound" = filtered-noise beds
            continue
        path = OWN / f"{key}.wav"   # the user's own sound first (tools/sfx_own.py), then the pack's recordings (tools/sfx_real.py)
        if not path.exists():
            path = Path(sfx_dir).parent / "sfx-real" / f"{key}.wav"
            if sfx_only and (key not in CATALOG or not path.exists()):
                raise SystemExit(f"{key}: no real recording. Add one with tools/sfx_own.py (.claude/commands/sounds.md); computer-made sounds are not used")
        if not path.exists():
            path = Path(sfx_dir) / f"{key}.wav"
        if not path.exists():
            path = Path(sfx_dir) / "pop.wav"
        vol = ev.get("volume", 0.6) * 0.2  # ≈ -14 dB under voice
        delay = max(0, int((ev["frame"] / 30 if "frame" in ev else ev.get("time", 0)) * 1000))
        cut = ""   # "start"/"length" (s): only the part of the recording that fits the movement
        if "start" in ev or "length" in ev:
            n = ev.get("length", 30)
            cut = f"atrim=start={ev.get('start', 0)}:duration={n},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={max(0, n - 0.4)}:d=0.4,"
        inputs += ["-i", str(path)]
        parts.append(f"[{len(labels)}:a]{cut}aresample={SR},adelay={delay}|{delay},volume={vol:.3f}[s{i}]")
        labels.append(f"[s{i}]")

    if parts:
        graph = ";".join(parts) + f";[0:a]aresample={SR}[v];" + "".join(["[v]"] + labels[1:]) + \
            f"amix=inputs={len(labels)}:duration=first:normalize=0,{post}aresample={SR}[out]"
    else:
        graph = f"[0:a]loudnorm=I=-14:LRA=11:TP=-1,aresample={SR}[out]"
    cmd = ["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-filter_complex", graph, "-map", "[out]", "-ac", "2", output_path]
    subprocess.run(cmd, check=True)
    # one static gain to the target (no loudnorm: it rode the level up between cues = louder hiss)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", output_path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       capture_output=True, text=True)
    import re as _re
    m = _re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    if m:
        gain = target - float(m[-1])
        if sfx_only and events:
            gain = min(gain, SFX_PEAK_DB - _peak(output_path))
        if abs(gain) > 0.3:
            tmp = output_path + ".tmp.wav"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", output_path, "-af",
                            f"volume={gain:.2f}dB,alimiter=limit=0.891:level=false", "-ar", str(SR), tmp], check=True)
            Path(tmp).replace(output_path)
    print(f"Mix complete -> {output_path} ({len(events)} SFX events, {'SFX-only ' if sfx_only else ''}{target} LUFS)")


if __name__ == "__main__":
    if len(sys.argv) < 5:
        print("Usage: python3 mix_sfx.py <voice.wav> <sfx-events.json> <output.wav> <sfx_dir>")
        sys.exit(1)
    mix(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4])
