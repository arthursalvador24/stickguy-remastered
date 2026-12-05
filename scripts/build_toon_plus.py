"""Build a project's web/toon.js with the premium character layer (rick_plus.js, 2026-12-05).

usage (from the kit root): .venv/Scripts/python.exe ~/.claude/skills/stickguy-remastered/scripts/build_toon_plus.py projects/<slug>

toon.js = engine/web/toonbase.js + a PATCHED COPY of characters/rick.js + characters/rick_ext.js + this folder's
rick_plus.js + the project's *_cast.js files (cut before `export const CAST`). characters/rick.js is never edited.
The patches (each must match exactly once, or the build stops):
  head      per-character skin (o.skin), ball shading toward opts.light, chin shade, opts.tint (PLUS.head)
  brows     the round-stroke brows are switched off and wedge brows are drawn after the hair and hat (always visible)
  overlays  reaction overlays after the head (opts.fx + the face's own fx)
  details   costume details inside the body (o.details: collar, nametag:TEXT, logo:fish, buttons, belt, ...)
  ink       heads and bodies: ink heaviest at the lower right (PLUS.inkAng)
  arms      new arm poses (cheer shrug ear facepalm peer grab type reach pocket flail clutch slump)
  lean      opts.lean tips the whole figure around its feet
Replaces tools/build_toon.py and the projects' build_toon_skin.py (it includes the skin patch).
"""
from __future__ import annotations

import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get("STICKGUY_KIT", os.path.join(os.path.expanduser("~"), "stickguy-kit"))

PATCHES = [
    ("head",
     "softShade(g, hp, hcx, hcy, 100, HEAD, HEAD_SH); inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);",
     "PLUS.head(g, hp, hcx, hcy, o, opts); inkRing(g, hp, 13 * weight, 0.6, PLUS.inkAng, FC);"),
    ("brows", "face(g, hcx, hcy, expr, look, { blink: opts.blink,",
     "face(g, hcx, hcy, expr, look, { noBrows: true, blink: opts.blink,"),
    ("overlays", "if (o.laurel) HATS.laurel(g, hcx, hcy, o);",
     "PLUS.afterHead(g, hcx, hcy, expr, look, o, opts); if (o.laurel) HATS.laurel(g, hcx, hcy, o);"),
    ("details", '(OUTFIT[o.outfit ?? "tee"])(g, b, o);',
     '(OUTFIT[o.outfit ?? "tee"])(g, b, o); PLUS.details(g, b, o);'),
    ("ink", "inkRing(g, pill, 11 * weight, 0.35, Math.PI * 0.5, FC);",
     "inkRing(g, pill, 12 * weight, 0.6, PLUS.inkAng, FC);"),
    ("arms", 'const front = new Set(["hold", "chin", "mouth", "cross"]);',
     'PLUS.arms(ARM, sh, BW, bodyTop, hcy); const front = new Set(["hold", "chin", "mouth", "cross", ...PLUS.frontArms]);'),
    ("lean",
     "export const rick = (g, o, opts = {}) => { const q = opts.squash || 0; if (!q) return rickBody(g, o, opts); "
     "g.save(); g.scale(1 + q, 1 - q); rickBody(g, o, opts); g.restore(); };",
     "export const rick = (g, o, opts = {}) => { const q = opts.squash || 0, ln = opts.lean || 0; g.save(); "
     "if (ln) g.rotate(ln * D2R); if (q) g.scale(1 + q, 1 - q); rickBody(g, o, opts); g.restore(); };"),
]


def main() -> None:
    proj = os.path.abspath(sys.argv[1])
    rick = open(os.path.join(KIT, "characters", "rick.js"), encoding="utf-8").read()
    for name, old, new in PATCHES:
        n = rick.count(old)
        if n != 1:
            sys.exit(f"build_toon_plus: patch '{name}' matched {n} times (rick.js changed?)")
        rick = rick.replace(old, new)
    parts = [open(os.path.join(KIT, "engine", "web", "toonbase.js"), encoding="utf-8").read(), rick,
             open(os.path.join(KIT, "characters", "rick_ext.js"), encoding="utf-8").read(),
             open(os.path.join(HERE, "rick_plus.js"), encoding="utf-8").read()]
    for cast in sorted(glob.glob(os.path.join(proj, "*_cast.js"))):
        c = open(cast, encoding="utf-8").read()
        parts.append(c[: c.index("export const CAST")] if "export const CAST" in c else c)
    out = os.path.join(proj, "web", "toon.js")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(parts))
    print("wrote", out, "(rick_plus: " + ", ".join(p[0] for p in PATCHES) + ")")


if __name__ == "__main__":
    main()
