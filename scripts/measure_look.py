"""Measure the look of videos in numbers (the kit's rule: "a number -> a comparison -> a prompt", never an opinion).

usage: python measure_look.py <a.mp4> [<b.mp4> ...] [--every 0.5] [--csv out.csv]
Prints one row per video. The caption band (y 60-76 % of the height) is masked out, so captions do not count.
Columns:
  L      mean lightness L* (0-100)              p5/p95  dark / bright ends of L*
  shad%  pixels with L* < 35 (shadow area)      ink%    near-black, low-chroma pixels (outlines, deep shade)
  C      mean chroma C* (colour strength)       M       Hasler-Suesstrunk colourfulness
  warm%  / cool%  saturated pixels (C* > 20) whose hue is red-orange-yellow / green-teal-blue-violet
  edge%  Canny edge pixels at 540x960 (how much detail: props, textures, lines)
  tex    mean std of L* in 16 px blocks (surface texture, painted detail)
  sky%   pixels brighter than L* 92 (burnt / blown areas)
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np


def frames(path: Path, every: float):
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    step = max(1, int(round(every * fps)))
    for i in range(0, n, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, fr = cap.read()
        if not ok:
            break
        yield fr
    cap.release()


def measure(fr: np.ndarray) -> dict[str, float]:
    fr = cv2.resize(fr, (540, 960), interpolation=cv2.INTER_AREA)
    h = fr.shape[0]
    keep = np.ones(fr.shape[:2], bool)
    keep[int(h * 0.60):int(h * 0.76), :] = False
    lab = cv2.cvtColor(fr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255
    a = lab[..., 1] - 128
    b = lab[..., 2] - 128
    C = np.hypot(a, b)
    hue = (np.degrees(np.arctan2(b, a)) + 360) % 360
    Lk, Ck, hk = L[keep], C[keep], hue[keep]
    sat = Ck > 20
    warm = sat & ((hk < 105) | (hk > 345))
    cool = sat & (hk >= 150) & (hk <= 330)
    rgb = fr[..., ::-1].astype(np.float32)
    rg = (rgb[..., 0] - rgb[..., 1])[keep]
    yb = (0.5 * (rgb[..., 0] + rgb[..., 1]) - rgb[..., 2])[keep]
    M = np.hypot(rg.std(), yb.std()) + 0.3 * np.hypot(rg.mean(), yb.mean())
    gray = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 60, 140) > 0
    hh, ww = (h // 16) * 16, (540 // 16) * 16
    blocks = L[:hh, :ww].reshape(hh // 16, 16, ww // 16, 16).std(axis=(1, 3))
    bkeep = keep[:hh:16, :ww:16]
    return {
        "L": float(Lk.mean()), "p5": float(np.percentile(Lk, 5)), "p95": float(np.percentile(Lk, 95)),
        "shad%": float((Lk < 35).mean() * 100), "ink%": float(((Lk < 22) & (Ck < 15)).mean() * 100),
        "C": float(Ck.mean()), "M": float(M),
        "warm%": float(warm.mean() * 100), "cool%": float(cool.mean() * 100),
        "edge%": float(edges[keep].mean() * 100), "tex": float(blocks[bkeep].mean()),
        "sky%": float((Lk > 92).mean() * 100),
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("videos", nargs="+")
    ap.add_argument("--every", type=float, default=0.5)
    ap.add_argument("--csv")
    a = ap.parse_args()
    cols = ["L", "p5", "p95", "shad%", "ink%", "C", "M", "warm%", "cool%", "edge%", "tex", "sky%"]
    rows = []
    print(f"{'video':28s}" + "".join(f"{c:>7s}" for c in cols))
    for v in a.videos:
        ms = [measure(f) for f in frames(Path(v), a.every)]
        if not ms:
            print(v, "no frames", file=sys.stderr)
            continue
        avg = {c: float(np.mean([m[c] for m in ms])) for c in cols}
        rows.append((Path(v).stem, avg))
        print(f"{Path(v).stem[:28]:28s}" + "".join(f"{avg[c]:7.1f}" for c in cols))
    if a.csv:
        with open(a.csv, "w", encoding="utf-8") as fh:
            fh.write("video," + ",".join(cols) + "\n")
            for name, avg in rows:
                fh.write(name + "," + ",".join(f"{avg[c]:.2f}" for c in cols) + "\n")


if __name__ == "__main__":
    main()
