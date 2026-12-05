"""Word timings that keep the SCRIPT's words (any language) -> words.json + phrases.json for the kit.

  python words_script.py voice.wav script.txt --out work [--lang tl|en]

The kit's tools/timing.py uses Whisper base.en: English only, and its captions are Whisper's words.
This hears the voice with faster-whisper (large-v3 for Tagalog, or a local copy named by $STICKGUY_WHISPER_TL; base.en for English),
then lays the script's own words onto those times (difflib match; unmatched words share the time
between their matched neighbours by length). [audio tags] are dropped. ASR text never replaces the script.
Output keys match timing.py, so tools/captions.py reads words.json as it is.
"""
from __future__ import annotations

import difflib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

FW_LARGE = Path(os.environ.get("STICKGUY_WHISPER_TL", Path.home() / "filipino-stt" / "models" / "large-v3"))


def norm(w: str) -> str:
    return re.sub(r"[^0-9a-zñ]", "", w.lower())


def duration(path: str) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout
    return float(out)


def heard(path: str, lang: str) -> list[dict]:
    from faster_whisper import WhisperModel
    src = "base.en" if lang == "en" else (str(FW_LARGE) if FW_LARGE.exists() else "large-v3")
    # CUDA needs cuBLAS 12 on PATH; this venv usually has none, so CPU int8 is the normal path.
    for device, ctype in (("cuda", "float16"), ("cpu", "int8")):
        try:
            model = WhisperModel(src, device=device, compute_type=ctype)
            segs, _ = model.transcribe(path, language=lang, word_timestamps=True, vad_filter=False)
            return [{"w": w.word.strip(), "s": float(w.start), "e": float(w.end)} for s in segs for w in s.words]
        except RuntimeError as error:
            if device == "cpu":
                raise
            print(f"(GPU Whisper unavailable: {str(error)[:80]}; using the CPU)")
    return []


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else Path(".")
    lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "tl"
    args = [a for a in args if a not in {str(out), lang}]
    audio, script = args[0], Path(args[1]).read_text(encoding="utf-8")
    script = re.sub(r"\[[^\]]*\]", " ", script)
    words = script.split()
    asr = heard(audio, lang)
    D = duration(audio)
    a_norm, s_norm = [norm(x["w"]) for x in asr], [norm(w) for w in words]
    times: list[list[float] | None] = [None] * len(words)
    sm = difflib.SequenceMatcher(None, s_norm, a_norm, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            x = asr[blk.b + k]
            times[blk.a + k] = [x["s"], x["e"]]
    # replaced runs: same count -> take the heard words' times one to one
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "replace" and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                times[i1 + k] = [asr[j1 + k]["s"], asr[j1 + k]["e"]]
    matched = sum(t is not None for t in times)
    # fill gaps between known neighbours, shared by word length
    i = 0
    while i < len(words):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else (asr[0]["s"] if asr else 0.0)
        t1 = times[j][0] if j < len(words) else (asr[-1]["e"] if asr else D)
        if t1 < t0:
            t1 = t0
        lens = [max(1, len(s_norm[k])) for k in range(i, j)]
        tot, t = sum(lens), t0
        for k, L in zip(range(i, j), lens):
            d = (t1 - t0) * L / tot
            times[k] = [t, t + d]
            t += d
        i = j
    res = [{"w": w, "s": round(t[0], 3), "e": round(max(t[1], t[0] + 0.05), 3)} for w, t in zip(words, times)]
    phrases, cur = [], []
    for w in res:
        cur.append(w)
        if re.search(r"[,.;:!?…]['\"”’]?$", w["w"]):
            phrases.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
            cur = []
    if cur:
        phrases.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
    out.mkdir(parents=True, exist_ok=True)
    (out / "words.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    src = f"script words on whisper times ({lang}), {matched}/{len(words)} words matched"
    (out / "phrases.json").write_text(json.dumps({"duration": D, "frames30": int(round(D * 30)), "source": src,
                                                  "segments": [], "phrases": phrases}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"source={src} duration={D:.2f}s frames={int(round(D * 30))}")
    if matched < 0.7 * len(words):
        print("WARNING: under 70% of the script was heard. Listen-check the voice against the script; tell the owner.")
    for p in phrases:
        print(f"{p['s']:6.2f}-{p['e']:6.2f}  f{int(p['s'] * 30):4d}-{int(p['e'] * 30):4d}  {p['text']}")


if __name__ == "__main__":
    main()
