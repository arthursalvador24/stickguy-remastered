"""Finish p99: AI disclosure (small, top, first seconds), screen glow 0.4, captions, mix
-> $STICKGUY_OUT/p99/Rendered/p99.mp4 (never overwrites: _v2, _v3)."""
from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = HERE.parents[1]
OUT = Path(os.environ.get("STICKGUY_OUT", Path.home() / "Videos" / "stickguy")) / "p99" / "Rendered"
FPS = 30
TOTAL = 3100

STYLES = """Style: T,Lilita One,84,&H00FFF6E2,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,2,0,1,7,4,5,40,40,0,1
Style: S,Lilita One,44,&H00F2C14E,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,4,2,5,40,40,0,1
Style: D,Arial,28,&H00E8ECEF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,2,1,5,40,40,0,1
"""


def ts(sec: float) -> str:
    cs = int(round(sec * 100))
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def ev(a: float, b: float, style: str, x: int, y: int, text: str, fade: tuple[int, int] = (250, 250)) -> str:
    return f"Dialogue: 1,{ts(a)},{ts(b)},{style},,0,0,0,,{{\\pos({x},{y})\\fad({fade[0]},{fade[1]})}}{text}"


def main() -> None:
    work = HERE / "work"
    src = (work / "captions.ass").read_text(encoding="utf-8")
    head, events = src.split("[Events]")
    head = head.rstrip() + "\n" + STYLES + "\n"
    extras = [
        ev(0.3, 4.2, "D", 540, 140, "Kathang-isip ang mga tauhan."),
        ev(0.3, 4.2, "D", 540, 180, "AI-assisted animation · AI voice (ElevenLabs)"),
        ev(52.3, 55.5, "D", 540, 1760, "Pag-aaral: Thomas at Morwitz (2005), Journal of Consumer Research"),
        ev(55.7, 64.6, "D", 540, 1760, "Pag-aaral: Anderson at Simester (2003), tatlong pagsubok sa tindahan"),
    ]
    (work / "captions_final.ass").write_text(head + "[Events]" + events.rstrip() + "\n" + "\n".join(extras) + "\n",
                                             encoding="utf-8")
    fonts = work / "fonts"
    fonts.mkdir(exist_ok=True)
    shutil.copy2(KIT / "tools" / "fonts" / "LilitaOne.ttf", fonts / "LilitaOne.ttf")

    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / "p99.mp4"
    k = 2
    while out.exists():
        out = OUT / f"p99_v{k}.mp4"
        k += 1
    vf = (
        "[0:v]format=gbrp,split[a][b];"
        "[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];"
        "[a][g]blend=all_mode=screen:all_opacity=0.4,"
        "format=yuv420p,ass=captions_final.ass:fontsdir=fonts[v];"
        "[1:a]anull[au]"
    )
    subprocess.run([
        "ffmpeg", "-v", "error", "-y",
        "-framerate", str(FPS), "-i", str(HERE / "frames" / "f%04d.jpg"), "-i", "mix.wav",
        "-filter_complex", vf, "-map", "[v]", "-map", "[au]", "-t", f"{TOTAL / FPS:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out),
    ], cwd=work, check=True)
    print("wrote", out)


if __name__ == "__main__":
    main()
