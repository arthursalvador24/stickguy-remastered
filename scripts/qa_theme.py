"""The kit's motion gate, judged by the video's theme (owner, 2026-12-05: camera pacing per theme).

Usage: $PY $SK/qa_theme.py <video.mp4> whatif|drama|horror
Runs the kit's tools/study/qa_motion.py unchanged (the kit stays untouched), reads its numbers and judges them
against the theme's targets. whatif = the kit's own targets (75 % of the 19 reference videos). drama and horror are
slower on purpose, so their targets are lower; they are starting values set 2026-12-05 (not measured from a
reference set) and huwag-hamunin, a horror story cut at the whatif pace, measured area 22.8-25.1 %.
Exit 0 = PASS, 1 = FAIL.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

import os

KIT = Path(os.environ.get("STICKGUY_KIT", Path.home() / "stickguy-kit"))
PY = next((p for p in (KIT / ".venv" / "Scripts" / "python.exe", KIT / ".venv" / "bin" / "python")
           if p.exists()), Path(sys.executable))

# name in qa_motion's output -> (op, whatif, drama, horror)
TARGETS = {
    "anything moving %": (">=", 95, 92, 88),
    "local (non-camera) moving %": (">=", 91, 85, 80),
    "dead frames %": ("<=", 4.5, 6.0, 9.0),
    "longest dead stretch s": ("<=", 0.7, 1.0, 1.5),
    "avg moving area %": (">=", 30, 22, 15),
    "composition change every s": ("<=", 2.2, 3.9, 4.2),   # drama: anithur holds ~3 s (2026-12-05)
    "hard cuts": ("<=", 2, 2, 4),        # horror: a scare snap may read as a cut
}
ADVISORY = {
    "camera roll frames %": (">=", 25, 0, 10),          # drama: no roll (anithur)
    "pull-back frames %": (">=", 14, 8, 8),
}
COL = {"whatif": 1, "drama": 2, "horror": 3}
# The pace itself: the gate above only catches a video that is too slow. Drama and horror must also not be cut at the
# whatif pace. qa_motion detects ~0.78 changes per authored composition (huwag-hamunin: 1.72 s authored, 1.34 s
# detected), so these are the themes' shortest average holds (2.0 / 2.2 s) times 0.78.
PACE_MIN = {"whatif": 0.0, "drama": 1.95, "horror": 1.7}   # drama: 2.5 s x 0.78 (anithur pace, 2026-12-05)


def main() -> None:
    if len(sys.argv) != 3 or sys.argv[2] not in COL:
        sys.exit("usage: qa_theme.py <video.mp4> whatif|drama|horror")
    video, theme = sys.argv[1], sys.argv[2]
    out = subprocess.run([str(PY), str(KIT / "tools" / "study" / "qa_motion.py"), video],
                         capture_output=True, text=True, check=True).stdout
    vals = {}
    for line in out.splitlines():
        m = re.match(r"^\s*(?:PASS|FAIL|ok|LOW)\s+(.+?)\s+(-?\d+(?:\.\d+)?)\s+\(", line)
        if m:
            vals[m.group(1).strip()] = float(m.group(2))
    missing = [k for k in (*TARGETS, *ADVISORY) if k not in vals]
    if missing:
        print(out)
        sys.exit(f"qa_theme: could not read {missing} from qa_motion's output")
    print(f"{video}\ntheme: {theme}")
    fails = 0
    for name, row in TARGETS.items():
        op, tgt, val = row[0], row[COL[theme]], vals[name]
        good = val >= tgt if op == ">=" else val <= tgt
        fails += not good
        print(f"{'PASS' if good else 'FAIL'}  {name:30s} {val:7.2f}   (target {op} {tgt})")
    if PACE_MIN[theme]:
        name, val, tgt = "composition change every s", vals["composition change every s"], PACE_MIN[theme]
        good = val >= tgt
        fails += not good
        print(f"{'PASS' if good else 'FAIL'}  {'  ...not faster than (pace)':30s} {val:7.2f}   (target >= {tgt}"
              f"{'' if good else '; cut at a faster pace than ' + theme + ': hold compositions longer'})")
    for name, row in ADVISORY.items():
        tgt, val = row[COL[theme]], vals[name]
        print(f"{'ok  ' if val >= tgt else 'LOW '}  {name:30s} {val:7.2f}   (advisory >= {tgt})")
    print("\nRESULT:", "PASS" if not fails else f"{fails} FAIL(S)")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
