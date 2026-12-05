"""Mix p99: voice + four Mixkit tracks never used before + Mixkit SFX cues -> work/mix.wav (-14 LUFS, -2 dBTP).

Usage: python mix.py   (from projects/p99; template: projects/paluwagan/mix.py)
Music (first use of each, music_log.md; picked by measurement, nobody has listened):
  - mixkit-10-playful.mp3        f 0..880 (ss 0)         the tiangge, the night of the marker, the crowd
  - mixkit-647-fun-jazz.mp3      f 860..1680 (ss 16)     humorous and sneaky, under the secret at dusk
  - mixkit-11-just-kidding.mp3   f 1660..2360 (ss 8)     the store tests, the 9s everywhere, Kaye saving
  - mixkit-5-feeling-happy.mp3   f 2340..end (ss 0)      the mall and the payoff
The voice is the one ElevenLabs take (33e96625b3aa, Kuya Manny), never re-sent; it is only compressed here.
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
TOTAL = 3100
HERE = Path(__file__).resolve().parent
RAW = Path(os.environ.get("STICKGUY_OUT", Path.home() / "Videos" / "stickguy")) / "p99" / "Raw"
SND = Path(os.environ.get("STICKGUY_OUT", Path.home() / "Videos" / "stickguy")) / "_sound"
SFX = SND / "SFX"
MUS = SND / "Music"
# framing starts in web/story.js (a whoosh on each; "dip" framings get the soft swish)
COMPS = ("0 60 108 143 194 247 313 dip:377 425 469 537 595 643 701 dip:754 784 828 dip:864 899 971 1010 1048 1110 1182 1240 "
         "1290 1335 1376 1430 1481 1525 1569 1620 dip:1670 1718 1764 1812 1850 1895 1942 1985 2023 2064 2116 2184 2226 2264 2300 "
         "dip:2351 2387 2429 2468 2507 2572 2612 2650 2722 2777 2820 2858 2900 2936 2990 3045")   # dip: = a dip or a dissolve


def fx(name: str) -> Path:
    hits = list(SFX.glob(f"mixkit-{name}-*.wav"))
    assert len(hits) == 1, name
    return hits[0]


def load(path: Path, lp: float = 0, hp: float = 0) -> np.ndarray:
    af = ["aresample=48000"]
    if hp:
        af.append(f"highpass=f={hp}")
    if lp:
        af.append(f"lowpass=f={lp}")
    raw = subprocess.run(
        ["ffmpeg", "-v", "quiet", "-i", str(path), "-af", ",".join(af), "-ac", "2", "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def active_rms_db(x: np.ndarray) -> float:
    m = x.mean(1)
    w = SR // 10
    n = max(1, len(m) // w)
    r = np.sqrt((m[: n * w].reshape(n, w) ** 2).mean(1)) + 1e-12
    db = 20 * np.log10(r)
    return float(10 * np.log10(np.mean(10 ** (db[db > db.max() - 30] / 10))))


def cue(bus: np.ndarray, ref_db: float, f: int, path: Path, g: float, **o) -> None:
    x = load(path, o.get("lp", 0), o.get("hp", 0))
    x = x[int(o.get("ss", 0) * SR):]
    if "d" in o:
        n = int(o["d"] * SR)
        if o.get("loop") and len(x) < n:
            x = np.tile(x, (n // len(x) + 1, 1))
        x = x[:n]
    fi, fo = int(o.get("fi", 0.01) * SR), int(o.get("fo", 0.05) * SR)
    env = np.ones(len(x))
    if fi:
        env[: min(fi, len(x))] = np.linspace(0, 1, min(fi, len(x)))
    if fo:
        k = min(fo, len(x))
        env[-k:] *= np.linspace(1, 0, k)
    gain = 10 ** ((ref_db + g - active_rms_db(x)) / 20)
    a = int(f / FPS * SR)
    b = min(len(bus), a + len(x))
    if b > a:
        bus[a:b] += (x * env[:, None] * gain)[: b - a]


def duck_envelope(n_samples: int, phrases: list[dict], base_db: float, duck_db: float) -> np.ndarray:
    env = np.full(n_samples, 10 ** (base_db / 20), dtype=np.float64)
    for ph in phrases:
        a = max(0, int((ph["s"] - 0.10) * SR))
        b = min(n_samples, int((ph["e"] + 0.15) * SR))
        env[a:b] = 10 ** (duck_db / 20)
    win = int(0.18 * SR)
    return np.convolve(env, np.ones(win) / win, mode="same")


def main() -> None:
    work = HERE / "work"
    n = int(TOTAL / FPS * SR)
    v_comp = work / "voice_comp.wav"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(RAW / "voice_tight.wav"),
        "-af", "acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=3dB",
        "-ar", str(SR), "-ac", "2", str(v_comp),
    ], check=True)
    voice = load(v_comp)
    voice = np.pad(voice, ((0, max(0, n - len(voice))), (0, 0)))[:n]
    ref_db = active_rms_db(voice)

    phrases = json.loads((work / "phrases.json").read_text(encoding="utf-8"))["phrases"]
    music = np.zeros((n, 2))
    PLAY, JAZZ = MUS / "mixkit-10-playful.mp3", MUS / "mixkit-647-fun-jazz.mp3"
    KID, HAPPY = MUS / "mixkit-11-just-kidding.mp3", MUS / "mixkit-5-feeling-happy.mp3"
    cue(music, ref_db, 0, PLAY, 0.0, ss=0.0, d=880 / FPS, fi=0.05, fo=0.8, lp=9000)
    cue(music, ref_db, 860, JAZZ, -1.0, ss=16.0, d=820 / FPS, fi=0.6, fo=0.8, lp=8500)
    cue(music, ref_db, 1660, KID, 0.0, ss=8.0, d=700 / FPS, fi=0.5, fo=0.7, lp=9000)
    cue(music, ref_db, 2340, HAPPY, 0.0, ss=0.0, d=(TOTAL - 2340) / FPS, fi=0.5, fo=1.5, lp=9500)
    music *= duck_envelope(n, phrases, base_db=-15.0, duck_db=-20.0)[:, None]

    sfx = np.zeros((n, 2))
    ST = dict(loop=True, lp=6000)
    beds = [
        (0, 376, "375", -32, dict(fi=0.2, fo=0.4, **ST)),                       # the tiangge street by day
        (0, 376, "364", -35, dict(fi=0.2, fo=0.4, loop=True, lp=5000)),
        (377, 753, "1789", -33, dict(fi=0.4, fo=0.4, loop=True, lp=6000)),     # the night of the marker
        (377, 753, "3199", -33, dict(fi=0.4, fo=0.4, loop=True)),
        (754, 863, "364", -29, dict(fi=0.3, fo=0.3, loop=True, lp=5500)),      # the crowd
        (754, 863, "375", -33, dict(fi=0.3, fo=0.3, **ST)),
        (864, 1669, "3199", -32, dict(fi=0.4, fo=0.4, loop=True)),             # the reading stage at dusk
        (864, 1669, "2427", -37, dict(fi=0.6, fo=0.6, loop=True, lp=5000)),
        (1670, 2350, "375", -32, dict(fi=0.3, fo=0.4, **ST)),                  # the street again
        (1670, 2350, "364", -35, dict(fi=0.3, fo=0.4, loop=True, lp=5000)),
        (2351, TOTAL, "364", -32, dict(fi=0.4, fo=1.0, loop=True, lp=4200)),   # the mall
    ]
    for f0, f1, fid, g, o in beds:
        cue(sfx, ref_db, f0, fx(fid), g, d=(f1 - f0) / FPS, **o)

    WH = ("1490", -27, dict(d=0.5, fi=0.005, fo=0.2))                      # whip into a framing
    AIR = ("1489", -29, dict(d=0.6, fi=0.01, fo=0.3))                      # softer whip
    SW = ("1495", -28, dict(d=0.45, fi=0.05, fo=0.25, lp=4000))            # a dip
    POP = ("2364", -22, dict(d=0.4, fi=0.002, fo=0.15))
    EXPOP = ("3005", -21, dict(d=0.7, fi=0.002, fo=0.2))
    CLUSTER = ("2359", -23, dict(d=1.2, fi=0.005, fo=0.3))
    COIN = ("2003", -24, dict(d=0.5, fi=0.002, fo=0.2))
    CLINK = ("1993", -24, dict(d=1.4, fi=0.01, fo=0.4))
    HANDLE = ("1939", -24, dict(d=1.2, fi=0.01, fo=0.3))
    BAG = ("1989", -23, dict(d=0.8, fi=0.002, fo=0.3))
    SPARK = ("871", -25, dict(d=1.0, fi=0.005, fo=0.4))
    PRIZE = ("1999", -23, dict(d=1.2, fi=0.005, fo=0.4))
    PUNCH = ("2151", -20, dict(d=0.4, fi=0.002, fo=0.15))
    BOING = ("2894", -26, dict(d=0.6, fi=0.002, fo=0.3))
    PEN = ("2368", -24, dict(d=0.6, fi=0.005, fo=0.2))                     # writing on the board
    PAPER = ("2379", -25, dict(d=0.8, fi=0.005, fo=0.3))
    PAGE = ("1104", -24, dict(d=0.6, fi=0.002, fo=0.2))
    LAUGH = ("2882", -22, dict(d=1.8, fi=0.01, fo=0.5))
    WAH = ("744", -25, dict(d=1.8, fi=0.01, fo=0.5))
    cues = []
    for i, tok in enumerate(COMPS.split()):
        if tok.startswith("dip:"):
            cues.append((int(tok[4:]), *SW))
        elif int(tok) > 0:
            cues.append((int(tok), *(WH if i % 3 else AIR)))
    SLIDE = ("2888", -26, dict(d=1.2, fi=0.01, fo=0.3))
    MAGIC = ("3082", -24, dict(d=1.0, fi=0.005, fo=0.3))
    cues += [
        # 1 hook: P99 lights up, P100 lights up, the peso pops and spins
        (63, *POP), (64, *SPARK), (112, *PUNCH), (140, *POP), (142, *COIN), (148, *CLINK), (186, *("871", -29, dict(d=0.7, fi=0.005, fo=0.3))),
        # 2 the stall: Mercy waves; the lola reads P100 and pulls a face
        (236, *BOING), (338, *POP), (346, *WAH),
        # 3 the marker, the cards flip one by one, the last on "lahat"
        (440, *POP), (446, *PEN), (478, *PEN), (490, *PAGE), (496, *PAGE), (502, *PAGE), (508, *PAGE), (548, *PEN), (568, *PAGE), (575, *SPARK),
        # 4 Kaye laughs; Mercy holds up a P99
        (600, *LAUGH), (703, *POP), (725, *("2882", -27, dict(d=1.4, fi=0.01, fo=0.5))),
        # 5 the crowd mobs the stall; shirts fly
        (796, *PUNCH), (797, *CLUSTER), (800, *PAPER), (815, *PAPER), (830, *PAPER), (834, *BOING), (842, *POP),
        # 6 the giant cards rise, the eye opens, the arrow, DESIDIDO
        (870, *EXPOP), (890, *BOING), (900, *MAGIC), (1000, *SLIDE), (1129, *PUNCH), (1130, *("2364", -19, dict(d=0.4, fi=0.002, fo=0.15))),
        # 7 the 9 lights up, NINETIES PA LANG!, the 1 lights up, the weight MAHAL, the label
        (1190, *AIR), (1279, *SPARK), (1280, *POP), (1339, *EXPOP), (1380, *AIR), (1469, *PUNCH), (1537, *("1490", -24, dict(d=0.5, fi=0.005, fo=0.2))),
        (1549, *("1989", -18, dict(d=0.8, fi=0.002, fo=0.3))), (1550, *("2151", -18, dict(d=0.4, fi=0.002, fo=0.15))), (1569, *POP), (1572, *SPARK),
        # 8 the three tests pop; the 9 bars shoot up; MAY 9 wins
        (1718, *POP), (1728, *POP), (1738, *POP), (1862, *SLIDE), (1926, *PRIZE),
        # 9 the 9s everywhere: P499, P1,999
        (2011, *SPARK), (2023, *POP), (2025, *COIN), (2064, *POP), (2066, *COIN), (2071, *SPARK),
        # 10 Kaye still laughs; months of coins in the jar; the phone she dreams of
        (2120, *("2882", -25, dict(d=1.6, fi=0.01, fo=0.5))), (2186, *POP), *[(2276 + i * 8, *("2003", -27, dict(d=0.4, fi=0.002, fo=0.15))) for i in range(9)],
        *[(2282 + k * 16, *PAGE) for k in range(4)], (2312, *SPARK),
        # 11 the mall: P9,999 spins in; "Uy!"; cash down, the box
        (2429, *MAGIC), (2430, *EXPOP), (2447, *SPARK), (2507, *POP), (2583, *BAG), (2584, *CLINK), (2602, *PRIZE), (2603, *PUNCH),
        # 12 she turns: her mother; "Sino ulit ang hindi maloloko?"; the 9s glow; one peso of change
        (2617, *WH), (2620, *("489", -25, dict(d=1.3, fi=0.02, fo=0.5))), (2756, *WAH), (2771, *LAUGH), (2790, *("2882", -26, dict(d=1.6, fi=0.01, fo=0.5))),
        (2828, *SPARK), (2840, *SPARK), (2852, *SPARK), (2884, *COIN), (2886, *("871", -28, dict(d=0.7, fi=0.005, fo=0.3))),
        (2975, *SPARK), (2990, *CLUSTER), (3050, *("501", -30, dict(d=2.0, fi=0.05, fo=0.6))),
    ]
    for f, fid, g, opts in cues:
        cue(sfx, ref_db, f, fx(fid), g, **opts)
    print(f"{len(cues)} SFX cues in {TOTAL / FPS:.1f} s = {len(cues) / (TOTAL / FPS) * 10:.1f} per 10 s, {len(beds)} beds")

    raw_mix = voice + music + sfx
    fo = int(0.25 * SR)
    raw_mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    pre = work / "mix_pre.wav"
    sf.write(str(pre), raw_mix, SR, subtype="FLOAT")

    def measure(p: Path) -> dict:
        e = subprocess.run(["ffmpeg", "-v", "info", "-i", str(p), "-af",
                            "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True, check=True).stderr
        return json.loads(e[e.rfind("{"): e.rfind("}") + 1])

    in_i = float(measure(pre)["input_i"])
    gain_db = -14.0 - in_i
    out = work / "mix.wav"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(pre),
        "-af", f"volume={gain_db:.2f}dB,aresample=192000,alimiter=limit=-2.6dB:level=false:attack=5:release=50,aresample=48000",
        "-ar", str(SR), "-ac", "2", str(out),
    ], check=True)
    vj = measure(out)
    print(f"wrote {out} | in {in_i:.2f} LUFS -> {gain_db:+.2f} dB -> {vj['input_i']} LUFS, TP {vj['input_tp']} dBTP")


if __name__ == "__main__":
    main()
