#!/usr/bin/env python3
"""hook-twist-reel · voice.py — speak the lines locally and time every word.

  python3 <skill>/scripts/voice.py my-reel                 Supertonic 3 (free, CPU) speaks film.js's lines
  python3 <skill>/scripts/voice.py my-reel --takes <dir>   use recordings instead: <dir>/<line id>.wav (a person's own voice)
  python3 <skill>/scripts/voice.py my-reel --sample F1,F3,M2   hear the first line in several voices (out/sample-*.wav)

Writes voice.json (timings only; commit it) and cache/voice/<id>.wav (audio; never committed). A line whose text and voice
did not change is not spoken again. Words are timed with faster-whisper and matched to the script. A line Whisper hears
differently is reported: respell it with `read:` in film.js.
film.js: voiceAs: { name: 'F3', speed: 1.1 }. Needs: pip install supertonic faster-whisper soundfile
"""
import argparse, difflib, hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument("reel"); ap.add_argument("--takes"); ap.add_argument("--sample"); ap.add_argument("--whisper", default="small"); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); d = json.loads(subprocess.check_output(["node", os.path.join(here, "plan.mjs"), a.reel, "--lines"]))
cache = os.path.join(a.reel, "cache", "voice"); os.makedirs(cache, exist_ok=True); lang = d["lang"]; name = d["voice"].get("name", "F3"); speed = d["voice"].get("speed", 1.1); steps = d["voice"].get("steps", 12)
_t = None
def speak(text, voice):
    global _t
    if _t is None:
        from supertonic import TTS
        _t = TTS(auto_download=True)
    w, _ = _t.synthesize(text, voice_style=_t.get_voice_style(voice_name=voice), lang=lang, speed=speed, total_steps=steps)
    return np.asarray(w).squeeze().astype(np.float32), _t.sample_rate
def trim(x, sr):
    e = np.abs(x); i = np.where(e > .02 * e.max())[0]; return x[max(0, i[0] - int(.02 * sr)): i[-1] + int(.08 * sr)]
if a.sample:
    os.makedirs(os.path.join(a.reel, "out"), exist_ok=True)
    for v in a.sample.split(","):
        x, sr = speak(d["lines"][0]["read"], v); p = os.path.join(a.reel, "out", f"sample-{v}.wav"); sf.write(p, x, sr); print(p)
    sys.exit()
norm = lambda s: re.sub(r"[^\w%]", "", s.lower())
old = os.path.join(a.reel, "voice.json"); prev = json.load(open(old))["lines"] if os.path.exists(old) else {}
wm = None; out = {}; bad = 0
for l in d["lines"]:
    p = os.path.join(cache, l["id"] + ".wav")
    if a.takes:
        x, sr = sf.read(os.path.join(a.takes, l["id"] + ".wav"), dtype="float32"); x = x.mean(1) if x.ndim > 1 else x; key = hashlib.sha1(x.tobytes()).hexdigest()[:10]
    else: key = hashlib.sha1(json.dumps([l["read"], name, speed, steps, lang]).encode()).hexdigest()[:10]
    q = prev.get(l["id"])
    if q and q.get("key") == key and q["say"] == l["say"] and os.path.exists(p): out[l["id"]] = q; continue
    if not a.takes: x, sr = speak(l["read"], name)
    x = trim(x, sr); x = x / max(1e-6, np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2))) * .11; sf.write(p, x, sr); dur = len(x) / sr
    if wm is None:
        from faster_whisper import WhisperModel
        wm = WhisperModel(a.whisper, device="cpu", compute_type="int8")
    pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]), np.float32)  # not av: its API moves
    PAD = .5; pcm = np.concatenate([np.zeros(int(PAD * 16000), np.float32), pcm, np.zeros(16000, np.float32)])  # a bare one-second clip makes Whisper invent a sentence
    segs, _ = wm.transcribe(pcm, language=lang, word_timestamps=True, initial_prompt=l["say"], condition_on_previous_text=False)
    heard = [(norm(w.word), max(0, w.start - PAD), min(dur, max(.05, w.end - PAD)), w.word) for s in segs for w in s.words if norm(w.word)]; ws = l["say"].split(); mine = [norm(w) for w in ws]
    if difflib.SequenceMatcher(None, "".join(mine), "".join(h[0] for h in heard), autojunk=False).ratio() < .5: heard = []  # not this line: spread the words by length instead
    # match on characters, so "sixty-one" / "61" or a split Korean word still lands in the right place
    A = "".join(mine); B = "".join(h[0] for h in heard); ta = []
    for h, s, e, _ in heard: ta += [(s + (e - s) * i / len(h), s + (e - s) * (i + 1) / len(h)) for i in range(len(h))]
    at = [None] * (len(A) + 1)
    for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for i in range(m.size): at[m.a + i] = ta[m.b + i]
    ks = [(i, v[0]) for i, v in enumerate(at) if v]; ks = [(0, .02)] * (not ks or ks[0][0] > 0) + ks + [(len(A), dur - .06)]; xs, ys = zip(*ks); ys = np.maximum.accumulate(ys); T = lambda i: float(np.interp(i, xs, ys)); i = 0; words = []
    for w, m in zip(ws, mine):
        n = len(m); e = at[i + n - 1][1] if n and at[i + n - 1] else T(i + n); words.append([w, round(T(i), 3), round(min(dur, max(e, T(i) + .06)), 3)]); i += n
    hit = difflib.SequenceMatcher(None, A, B, autojunk=False).ratio(); note = "" if hit > .82 else "   << heard: " + "".join(h[3] for h in heard); bad += hit <= .82
    out[l["id"]] = {"say": l["say"], "key": key, "dur": round(dur, 3), "heard": round(hit, 2), "words": words}; print(f"{l['id']:10} {dur:5.2f} s  heard {hit:.2f}{note}", flush=True)
json.dump({"voice": "own recording" if a.takes else f"Supertonic 3 · {name} · speed {speed}", "lang": lang, "lines": out}, open(old, "w"), ensure_ascii=False, indent=1)
print(f"{old}: {sum(v['dur'] for v in out.values()):.1f} s of speech" + (f", {bad} line(s) to check" if bad else ""))
