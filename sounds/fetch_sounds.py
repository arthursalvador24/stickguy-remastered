"""Download the sound library the examples' mixes use, straight from Mixkit (free licence, no account).

usage: python sounds/fetch_sounds.py [--only p99]
Files go to $STICKGUY_OUT/_sound/{Music,SFX} (default ~/Videos/stickguy/_sound), named as in manifest.tsv, which is
what the mix.py files look for. Files already there are skipped. The audio is not in this repository: Mixkit's licence
lets you use the files in your videos but not redistribute them as files.
Music: Mixkit Stock Music Free License. Sound effects: Mixkit Sound Effects Free License (mixkit.co/license).
"""
from __future__ import annotations

import os
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = Path(os.environ.get("STICKGUY_OUT", Path.home() / "Videos" / "stickguy")) / "_sound"


def main() -> None:
    rows = [line.split("\t") for line in (HERE / "manifest.tsv").read_text(encoding="utf-8").splitlines()[1:] if line]
    want = None
    if "--only" in sys.argv:
        mix = HERE.parent / "examples" / sys.argv[sys.argv.index("--only") + 1] / "mix.py"
        text = mix.read_text(encoding="utf-8")
        want = {r[1] for r in rows if f"mixkit-{r[1]}-" in text or f'"{r[1]}"' in text}
    got = skipped = 0
    for kind, sid, name, url in rows:
        if want is not None and sid not in want:
            continue
        dest = OUT / ("Music" if kind == "music" else "SFX") / name
        if dest.exists():
            skipped += 1
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "stickguy-remastered/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        tmp = dest.with_suffix(dest.suffix + ".part")
        tmp.write_bytes(data)
        tmp.replace(dest)
        got += 1
        print("got", name)
    print(f"done: {got} downloaded, {skipped} already there -> {OUT}")


if __name__ == "__main__":
    main()
