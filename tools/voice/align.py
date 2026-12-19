#!/usr/bin/env python3
"""
align.py — Forced word alignment for NexusPack
Produces: words.json (word-level timing), spoken.json, script.json, trimmed voice.wav

Usage: python3 tools/voice/align.py <audio_file> <script.txt>
Output: engine/public/words.json, engine/public/voice.wav, videos/current/spoken.json

Alignment engines, best first (all offline after install):
  1. WhisperX            (if installed and its models are reachable)
  2. PocketSphinx forced alignment against the script text (bundled en-us model)
  3. Speech-region + syllable-weighted fallback (never evenly spaced)

Unknown words (not in the pronunciation dictionary) are printed as
"UNKNOWN WORDS: ...". Put a phonetic spelling for each into
videos/current/spoken.json under "overrides", e.g.
  {"overrides": {"Kruger": "kroo ger", "1999": "nineteen ninety nine"}}
and rerun. Captions always show the ORIGINAL script word.
"""

import sys
import os
import re
import json
import wave
import subprocess
from pathlib import Path

FPS = 30
SPOKEN_PATH = "videos/current/spoken.json"

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num_words(n: int) -> str:
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        r = n % 100
        return ONES[n // 100] + " hundred" + ("" if r == 0 else " " + num_words(r))
    if n < 1_000_000:
        r = n % 1000
        return num_words(n // 1000) + " thousand" + ("" if r == 0 else " " + num_words(r))
    r = n % 1_000_000
    return num_words(n // 1_000_000) + " million" + ("" if r == 0 else " " + num_words(r))


def year_words(n: int) -> str:
    # 1999 -> nineteen ninety nine ; 2005 -> two thousand five
    if 1100 <= n <= 1999 or 2010 <= n <= 2099:
        hi, lo = divmod(n, 100)
        return num_words(hi) + " " + ("hundred" if lo == 0 else ("oh " + ONES[lo] if lo < 10 else num_words(lo)))
    return num_words(n)


def normalize_token(tok: str) -> str:
    """Script token -> lowercase speakable text (may be several words)."""
    t = tok.lower().strip(".,!?;:\"'()[]—–-…")
    t = t.replace("’", "'")
    m = re.fullmatch(r"(\d+)%", t)
    if m:
        return num_words(int(m.group(1))) + " percent"
    m = re.fullmatch(r"(\d{1,3}(,\d{3})+|\d+)(st|nd|rd|th|s)?", t)
    if m:
        n = int(m.group(1).replace(",", ""))
        if 1100 <= n <= 2099 and "," not in m.group(1):
            return year_words(n)
        return num_words(n)
    t = re.sub(r"[^a-z0-9' ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def syllables(word: str) -> int:
    w = word.lower()
    groups = re.findall(r"[aeiouy]+", w)
    n = len(groups)
    if w.endswith("e") and n > 1:
        n -= 1
    return max(1, n)


def trim_silences(input_path: str, output_path: str, silence_threshold="-40dB"):
    """Trim leading/trailing silence only (internal pauses are performance)."""
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-i", input_path,
        "-af", f"silenceremove=start_periods=1:start_silence=0.1:start_threshold={silence_threshold},"
               f"areverse,silenceremove=start_periods=1:start_silence=0.1:start_threshold={silence_threshold},"
               f"areverse",
        "-ar", "44100", "-ac", "1", output_path
    ]
    subprocess.run(cmd, check=True, capture_output=True)


def get_audio_duration(path: str) -> float:
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True
    )
    return float(result.stdout.strip())


def to_16k(path: str) -> bytes:
    tmp = "videos/current/_a16k.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", "16000", "-ac", "1",
                    "-sample_fmt", "s16", tmp], check=True)
    with wave.open(tmp) as w:
        data = w.readframes(w.getnframes())
    os.remove(tmp)
    return data


def speech_regions(path: str, dur: float):
    """ffmpeg silencedetect -> list of (start, end) speech regions."""
    r = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=n=-35dB:d=0.18", "-f", "null", "-"],
                       capture_output=True, text=True)
    sil = []
    s0 = None
    for line in r.stderr.splitlines():
        m = re.search(r"silence_start: ([\d.]+)", line)
        if m:
            s0 = float(m.group(1))
        m = re.search(r"silence_end: ([\d.]+)", line)
        if m and s0 is not None:
            sil.append((s0, float(m.group(1))))
            s0 = None
    regions, cur = [], 0.0
    for a, b in sil:
        if a > cur + 0.05:
            regions.append((cur, a))
        cur = b
    if cur < dur - 0.05:
        regions.append((cur, dur))
    return regions or [(0.0, dur)]


# ---------------------------------------------------------------- engines

def try_whisperx_align(audio_path: str):
    try:
        import whisperx  # noqa
        model = whisperx.load_model("base", "cpu", compute_type="int8")
        result = model.transcribe(audio_path)
        model_a, metadata = whisperx.load_align_model(language_code=result["language"], device="cpu")
        aligned = whisperx.align(result["segments"], model_a, metadata, audio_path, "cpu")
        words = [{"word": s["word"], "start": s.get("start", 0), "end": s.get("end", 0)}
                 for s in aligned.get("word_segments", []) if "start" in s]
        return words or None
    except Exception:
        return None


def try_faster_whisper(audio_path: str):
    """Whisper (faster-whisper, CPU int8): word times for any language, Tagalog included. Phone pack primary engine."""
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")
        import numpy as np   # decode with ffmpeg (always installed) instead of PyAV: PyAV versions break faster-whisper's loader
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio_path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        lang = os.environ.get("WHISPER_LANG") or None   # e.g. tl; None = detect
        segs, _ = model.transcribe(np.frombuffer(raw, np.float32), language=lang, word_timestamps=True, vad_filter=False)
        return [{"word": w.word.strip(), "start": w.start, "end": w.end} for s in segs for w in (s.words or [])] or None
    except Exception as e:
        print(f"   (faster-whisper not used: {e})")
        return None


def snap_to_script(display, heard):
    """Give every SCRIPT word a time from what Whisper heard: matched words take Whisper's time,
    the rest are spread between their matched neighbours. Captions always show the script word."""
    import difflib
    norm = lambda w: re.sub(r"[^0-9a-zñ]", "", w.lower())
    sm = difflib.SequenceMatcher(None, [norm(d) for d in display], [norm(h["word"]) for h in heard], autojunk=False)
    times = [None] * len(display)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            h = heard[blk.b + k]; times[blk.a + k] = (h["start"], h["end"])
    if not any(times):
        return None
    first = next(i for i, t in enumerate(times) if t); last = max(i for i, t in enumerate(times) if t)
    t0 = times[first][0]; t1 = times[last][1]
    i = 0
    while i < len(times):
        if times[i]:
            i += 1; continue
        j = i
        while j < len(times) and not times[j]:
            j += 1
        a = times[i - 1][1] if i > 0 else max(0.0, t0 - 0.3 * (first - i + 1))
        b = times[j][0] if j < len(times) else t1 + 0.3 * (j - i)
        step = (b - a) / (j - i)
        for k in range(i, j):
            times[k] = (a + step * (k - i), a + step * (k - i + 1))
        i = j
    return [(d, s, e) for d, (s, e) in zip(display, times)]


def load_dict():
    import pocketsphinx
    words = set()
    with open(os.path.join(pocketsphinx.get_model_path(), "en-us", "cmudict-en-us.dict"), encoding="utf-8") as f:
        for line in f:
            words.add(line.split(" ", 1)[0].split("(")[0])
    return words


def sphinx_align(pcm: bytes, spoken_words):
    """Forced alignment. Returns list of (word, start, end) for spoken words, or None."""
    from pocketsphinx import Decoder
    for beam in (1e-48, 1e-80, 1e-120):
        try:
            d = Decoder(samprate=16000, bestpath=False, loglevel="FATAL", beam=beam, wbeam=beam * 1e8, pbeam=beam)
            d.set_align_text(" ".join(spoken_words))
            d.start_utt()
            d.process_raw(pcm, full_utt=True)
            d.end_utt()
            segs = d.seg()
            if segs is None:
                continue
            out = []
            for s in segs:
                w = re.sub(r"\(\d+\)$", "", s.word)
                if w.startswith("<") or w.startswith("[") or w == "<sil>":
                    continue
                out.append((w, s.start_frame / 100.0, (s.end_frame + 1) / 100.0))
            if len(out) == len(spoken_words):
                return out
        except Exception:
            continue
    return None


def silences(path: str, thresh="-32dB", d=0.12):
    r = subprocess.run(["ffmpeg", "-i", path, "-af", f"silencedetect=n={thresh}:d={d}", "-f", "null", "-"],
                       capture_output=True, text=True)
    out, s0 = [], None
    for line in r.stderr.splitlines():
        m = re.search(r"silence_start: ([\d.]+)", line)
        if m: s0 = float(m.group(1))
        m = re.search(r"silence_end: ([\d.]+)", line)
        if m and s0 is not None: out.append((s0, float(m.group(1)))); s0 = None
    return out


def refine_by_sentences(pcm: bytes, path: str, display, expansions, res):
    """Second pass: snap each sentence end to the nearest real pause (±1.2 s), then
    re-align every sentence on its own audio slice. Fixes drift on shouted/stretched lines."""
    sil = silences(path)
    if not sil:
        return res
    # word index ranges of sentences (in flat spoken-word space)
    bounds, i, start = [], 0, 0
    for d, e in zip(display, expansions):
        i += len(e)
        if re.search(r"[.!?]['\"’”]?$", d):
            bounds.append((start, i)); start = i
    if start < i:
        bounds.append((start, i))
    # cut points between sentences, snapped to the pause nearest the first-pass estimate
    cuts = [0.0]
    for (a, b), (c, _) in zip(bounds[:-1], bounds[1:]):
        est = (res[b - 1][2] + res[c][1]) / 2
        cand = [((s0 + s1) / 2, s0, s1) for s0, s1 in sil if abs((s0 + s1) / 2 - est) < 1.2 and (s0 + s1) / 2 > cuts[-1] + 0.2]
        cuts.append(min(cand, key=lambda x: abs(x[0] - est))[0] if cand else est)
    cuts.append(len(pcm) / 2 / 16000)
    out = []
    flat = [w for e in expansions for w in e]
    for (a, b), t0, t1 in zip(bounds, cuts[:-1], cuts[1:]):
        seg = pcm[int(t0 * 16000) * 2:int(t1 * 16000) * 2]
        r = sphinx_align(seg, flat[a:b])
        if r is None:
            out.extend(res[a:b]); continue
        out.extend((w, s + t0, e + t0) for w, s, e in r)
    return out if len(out) == len(res) else res


def fallback_align(path, dur, units):
    """Distribute spoken units across detected speech regions, weighted by syllables."""
    regions = speech_regions(path, dur)
    total_speech = sum(b - a for a, b in regions)
    weights = [syllables(u) + 0.3 for u in units]
    total_w = sum(weights)
    out, acc = [], 0.0

    def at(x):  # speech-time -> wall time
        for a, b in regions:
            if x <= (b - a):
                return a + x
            x -= (b - a)
        return regions[-1][1]
    for u, w in zip(units, weights):
        s = acc / total_w * total_speech
        acc += w
        e = acc / total_w * total_speech
        out.append((u, at(s), at(e - 1e-4)))
    return out


# ---------------------------------------------------------------- main

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 align.py <audio_file> <script.txt>")
        sys.exit(1)
    audio_input, script_file = sys.argv[1], sys.argv[2]
    with open(script_file, "r", encoding="utf-8") as f:
        script = f.read().strip()

    Path("engine/public").mkdir(parents=True, exist_ok=True)
    Path("videos/current").mkdir(parents=True, exist_ok=True)

    overrides = {}
    if os.path.exists(SPOKEN_PATH):
        try:
            overrides = {k.lower(): v for k, v in json.load(open(SPOKEN_PATH)).get("overrides", {}).items()}
        except Exception:
            overrides = {}

    trimmed_wav = "engine/public/voice.wav"
    print(f"🎙  Trimming edge silence: {audio_input} → {trimmed_wav}")
    try:
        trim_silences(audio_input, trimmed_wav)
    except Exception:
        subprocess.run(["ffmpeg", "-y", "-i", audio_input, trimmed_wav], check=True, capture_output=True)
    duration = get_audio_duration(trimmed_wav)
    print(f"⏱  Duration: {duration:.2f}s ({round(duration * FPS)} frames at {FPS}fps)")

    # Script tokens (display words) and their spoken expansions.
    display = [t for t in script.split() if re.search(r"[A-Za-z0-9]", t)]
    expansions = []
    for t in display:
        key = t.lower().strip(".,!?;:\"'()[]—–-…")
        sp = overrides.get(key) or normalize_token(t)
        expansions.append(sp.split() if sp else [key])

    flat = [w for e in expansions for w in e]
    engine = None
    spans = None

    print("🔤 Aligning words to audio...")
    fw = try_faster_whisper(trimmed_wav)
    if fw:
        spans = snap_to_script(display, fw)
        if spans:
            engine = "faster-whisper"
    wx = None if spans else try_whisperx_align(trimmed_wav)
    if wx and len(wx) == len(display):
        spans = [(d, w["start"], w["end"]) for d, w in zip(display, wx)]
        engine = "whisperx"

    if spans is None:
        try:
            vocab = load_dict()
            unknown = sorted({w for w in flat if w not in vocab})
            if unknown:
                print("UNKNOWN WORDS: " + ", ".join(unknown))
                print(f"   → add phonetic spellings to {SPOKEN_PATH} under \"overrides\" and rerun.")
                # Keep going with fallback so the pipeline still has timings to inspect.
            else:
                pcm = to_16k(trimmed_wav)
                res = sphinx_align(pcm, flat)
                if not res:
                    # christmas-drop 2026-12-01: a 59 s read fails as ONE utterance; align sentence by sentence on silence-snapped
                    # slices, seeded with the speech-region estimate (never fall back to guessed timings when sentences align)
                    est = fallback_align(trimmed_wav, duration, [" ".join(e) for e in expansions])
                    seed = []
                    for (_, s, e), ex in zip(est, expansions):
                        d = (e - s) / len(ex)
                        seed += [(w, s + k * d, s + (k + 1) * d) for k, w in enumerate(ex)]
                    res2 = refine_by_sentences(pcm, trimmed_wav, display, expansions, seed)
                    moved = sum(1 for a, b in zip(res2, seed) if abs(a[1] - b[1]) > 1e-6)
                    if moved > 0.8 * len(seed):
                        res = res2
                        print(f"   sentence-by-sentence forced alignment ({moved}/{len(seed)} words aligned)")
                if res:
                    res = refine_by_sentences(pcm, trimmed_wav, display, expansions, res)
                    spans, i = [], 0
                    for d, e in zip(display, expansions):
                        seg = res[i:i + len(e)]
                        i += len(e)
                        spans.append((d, seg[0][1], seg[-1][2]))
                    engine = "pocketsphinx-forced"
        except ImportError:
            pass

    if spans is None:
        units = [" ".join(e) for e in expansions]
        res = fallback_align(trimmed_wav, duration, units)
        spans = [(d, s, e) for d, (_, s, e) in zip(display, res)]
        engine = "speech-region-syllable"
        print("⚠️  Using speech-region fallback alignment")
    else:
        print(f"✅ {engine} alignment: {len(spans)} words")

    words = []
    for d, s, e in spans:
        clean = d.strip("\"'()[]“”‘’")
        words.append({
            "word": clean.upper(),
            "raw": d,
            "start": round(max(0.0, s), 3),
            "end": round(min(duration, max(e, s + 0.05)), 3),
            "frame": int(round(s * FPS)),
        })

    with open("engine/public/words.json", "w") as f:
        json.dump(words, f, indent=2)
    with open(SPOKEN_PATH, "w") as f:
        json.dump({"engine": engine, "overrides": overrides, "words": words, "duration": duration}, f, indent=2)
    with open("engine/public/script.json", "w") as f:
        json.dump({"text": script, "duration": duration, "word_count": len(words),
                   "frames": round(duration * FPS), "engine": engine}, f, indent=2)

    print("\n✅ Voice prep complete:")
    print(f"   words.json  → {len(words)} words ({engine})")
    print(f"   voice.wav   → {duration:.2f}s")
    print(f"   Set durationInFrames = {round(duration * FPS)} in Root.tsx")


if __name__ == "__main__":
    main()
