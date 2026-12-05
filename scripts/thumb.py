"""Thumbnails for a stickguy-remastered video: a 9:16 cover (Reels, TikTok) and a 16:9 thumbnail (YouTube).

Usage (kit venv python):
  thumb.py <frame.jpg> <out_dir> <slug> --title "HUWAG HAMUNIN" --sub "ANG MGA NILALANG SA TEACHERS' CAMP"
           [--small "Baguio · 1993"] [--accent 246,214,150] [--split 1]
<frame.jpg> is a raw render frame (frames*/fNNNN.jpg, no captions): pick it from a contact sheet, a frame
that tells the story with one clear face or object, never a spoiler of the ending.
Writes <out_dir>/<slug>_thumb_9x16.jpg and <slug>_thumb_16x9.jpg (never overwritten: _v2, _v3).
The 16:9 puts the title on the left (split after word --split: "HUWAG" / "HAMUNIN") and the frame on the right.
First made for huwag-hamunin (2026-12-04).
"""
from __future__ import annotations

import argparse
import os
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

FONT = str(Path(os.environ.get("STICKGUY_KIT", Path.home() / "stickguy-kit")) / "tools" / "fonts" / "LilitaOne.ttf")
PALE = (232, 240, 244)
GREY = (190, 200, 208)


def glow(img: Image.Image) -> Image.Image:
    """The finish look: highlights above mid-grey, blurred, screened on at 40 %."""
    hi = img.point(lambda v: max(0, v - 128) * 2).filter(ImageFilter.GaussianBlur(20))
    return Image.blend(img, ImageChops.screen(img, hi), 0.4)


def vignette(img: Image.Image, strength: float) -> Image.Image:
    w, h = img.size
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).ellipse((-w * 0.25, -h * 0.12, w * 1.25, h * 1.12), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) * 0.12))
    return Image.composite(img, ImageEnhance.Brightness(img).enhance(1 - strength), m)


def bottom_shade(img: Image.Image, start: float, alpha: int) -> Image.Image:
    w, h = img.size
    g = Image.linear_gradient("L").resize((w, h))
    g = g.point(lambda v: 0 if v < start * 255 else int(alpha * (v - start * 255) / (255 - start * 255)))
    return Image.composite(Image.new("RGB", (w, h), (4, 6, 10)), img, g)


def text(d: ImageDraw.ImageDraw, xy: tuple[int, int], s: str, size: int, fill: tuple[int, ...],
         anchor: str, stroke: int, maxw: int) -> None:
    f = ImageFont.truetype(FONT, size)
    while f.getlength(s) + 2 * stroke > maxw and size > 20:      # shrink to fit
        size -= 4
        f = ImageFont.truetype(FONT, size)
    x, y = xy
    d.text((x + stroke // 2, y + stroke), s, font=f, fill=(0, 0, 0), anchor=anchor,
           stroke_width=stroke, stroke_fill=(0, 0, 0))                # drop shadow
    d.text((x, y), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))


def lines(s: str, n: int) -> list[str]:
    """Split a subtitle into n roughly equal lines at word breaks."""
    words, out = s.split(), []
    per = max(1, round(len(words) / n))
    for i in range(0, len(words), per):
        out.append(" ".join(words[i:i + per]))
    return out


def cover(base: Image.Image, a: argparse.Namespace, accent: tuple[int, ...]) -> Image.Image:
    img = bottom_shade(vignette(base.resize((1080, 1920), Image.LANCZOS), 0.45), 0.62, 235)
    d = ImageDraw.Draw(img)
    text(d, (540, 1470), a.title, 150, accent, "mm", 9, 1000)
    text(d, (540, 1590), a.sub, 50, PALE, "mm", 5, 1000)
    if a.small:
        text(d, (540, 1660), a.small, 44, GREY, "mm", 4, 1000)
    return img


def wide(base: Image.Image, a: argparse.Namespace, accent: tuple[int, ...]) -> Image.Image:
    bg = base.resize((1280, 2276), Image.LANCZOS).crop((0, 600, 1280, 1320))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(26))).enhance(0.38)
    bg.paste(base.resize((405, 720), Image.LANCZOS), (875, 0))
    img = vignette(bg, 0.35)
    d = ImageDraw.Draw(img)
    words = a.title.split()
    title = [" ".join(words[:a.split]), " ".join(words[a.split:])] if 0 < a.split < len(words) else [a.title]
    y = 250 if len(title) == 2 else 330
    for t in title:
        text(d, (70, y), t, 168, accent, "ls", 9, 800)
        y += 170
    y -= 90                                                       # subtitle sits 80 px under the title
    for t in lines(a.sub, 2 if len(a.sub) > 22 else 1):
        text(d, (74, y), t, 54, PALE, "ls", 5, 780)
        y += 66
    if a.small:
        text(d, (76, y + 8), a.small, 40, GREY, "ls", 4, 780)
    return img


def free(path: Path) -> Path:
    k, out = 2, path
    while out.exists():
        out = path.with_name(f"{path.stem}_v{k}{path.suffix}")
        k += 1
    return out


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("frame", type=Path)
    p.add_argument("out_dir", type=Path)
    p.add_argument("slug")
    p.add_argument("--title", required=True)
    p.add_argument("--sub", required=True)
    p.add_argument("--small", default="")
    p.add_argument("--accent", default="246,214,150", help="title colour r,g,b (default: warm lamp light)")
    p.add_argument("--split", type=int, default=1, help="16:9 title: words on the first line")
    a = p.parse_args()
    accent = tuple(int(x) for x in a.accent.split(","))
    base = glow(Image.open(a.frame).convert("RGB"))
    a.out_dir.mkdir(parents=True, exist_ok=True)
    for name, img in (("9x16", cover(base, a, accent)), ("16x9", wide(base, a, accent))):
        out = free(a.out_dir / f"{a.slug}_thumb_{name}.jpg")
        img.save(out, quality=92)
        print(out, img.size)


if __name__ == "__main__":
    main()
