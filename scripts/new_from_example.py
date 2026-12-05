"""Start a new video from the p99 example, so it begins at the same quality (premium light, flight.js camera,
moving dissolves, fx.js, the world splice, the emotion-colour cast block, the mix and finish scripts).

usage (kit venv python): python ~/.claude/skills/stickguy-remastered/scripts/new_from_example.py <slug>
Creates $STICKGUY_KIT/projects/<slug>/ (default ~/stickguy-kit/projects/<slug>) with:
  web/            the engine as the example used it (main.js.orig = the premium-light base, flight.js, fx.js, ...)
  world_base.js   shared world helpers; world_src.js / world_state.js = the example's world: REWRITE both for the new
                  story, then run `python ../splice ...` (see below) to put them into web/main.js
  <slug>_cast.js  the example's cast file with the EMO_OF block: replace the people, keep the block
  web/story.js    the example's story: REWRITE it from the new beat plan and word times
  mix.py, finish.py, beat_plan.md (blank template), script.txt (empty)
Nothing of the example's voice, words or captions is copied. Re-run is refused if the folder exists.
After editing world_src.js / world_state.js:  cd $STICKGUY_KIT/projects && python <slug>/splice_world.py <slug> <slug>/world_base.js
After editing the cast:                       python ~/.claude/skills/stickguy-remastered/scripts/build_toon_plus.py projects/<slug>
"""
from __future__ import annotations

import os
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
EX = SKILL / "examples" / "p99"
KIT = Path(os.environ.get("STICKGUY_KIT", Path.home() / "stickguy-kit"))


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    slug = sys.argv[1]
    if not slug.replace("-", "").isalnum() or slug != slug.lower():
        sys.exit("slug: short lowercase ASCII kebab-case, e.g. jeep-boundary")
    dst = KIT / "projects" / slug
    if dst.exists():
        sys.exit(f"{dst} exists: resume it instead")
    (dst / "work").mkdir(parents=True)
    (dst / "stills").mkdir()
    shutil.copytree(EX / "web", dst / "web")
    for name in ("world_base.js", "world_src.js", "world_state.js", "splice_world.py", "lights.js"):
        shutil.copy2(EX / name, dst / name)
    shutil.copy2(EX / "p99_cast.js", dst / f"{slug}_cast.js")
    for name in ("mix.py", "finish.py"):
        text = (EX / name).read_text(encoding="utf-8")
        text = text.replace('"p99"', f'"{slug}"').replace("p99.mp4", f"{slug}.mp4").replace("p99_v", f"{slug}_v")
        (dst / name).write_text(text.replace("Mix p99:", f"Mix {slug}:").replace("Finish p99:", f"Finish {slug}:"),
                                encoding="utf-8")
    shutil.copy2(SKILL / "templates" / "beat_plan.md", dst / "beat_plan.md")
    (dst / "script.txt").write_text("", encoding="utf-8")
    print("created", dst)
    print("next: beat_plan.md + script.txt, then the cast, world_src.js / world_state.js, web/story.js (SKILL.md, The run)")


if __name__ == "__main__":
    main()
