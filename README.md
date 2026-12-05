# stickguy-remastered

A Claude Code skill that makes vertical story Shorts (9:16, 30 fps): white bean-head stick figures as 2D cards acting
inside an inked 3D toon world, one continuous camera flight, captions, a mixed soundtrack and thumbnails. What-if,
trick, loophole and heist stories with a twist, plus drama and horror (the camera pacing follows the theme).
Tagalog first, English on request.

The quality bar is the example in `examples/p99/` ("Bakit P99 at Hindi P100?", 1:43): every new video is scaffolded
from it, with the same light, camera, physics, gates and mix.

## Install

```bash
git clone https://github.com/arthursalvador24/stickguy-remastered ~/.claude/skills/stickguy-remastered
cd ~/.claude/skills/stickguy-remastered
bash setup.sh            # kit -> ~/stickguy-kit (or $STICKGUY_KIT), venv, Playwright; outputs -> ~/Videos/stickguy
```

Needs git, Node 22+, ffmpeg/ffprobe on PATH and Python 3.13 (or [uv](https://docs.astral.sh/uv/)). On Windows use
Git Bash; frames render in Microsoft Edge through Playwright (elsewhere Playwright's Chromium). A GPU is not needed.
Optional: an ElevenLabs key (`ELEVENLABS_API_KEY` in the environment or `$STICKGUY_KIT/.env`) for the narration; it
is never committed or printed, and each script is sent exactly once (`scripts/voice_once.py` keeps a ledger).

Settings (environment variables):

| variable | default | what |
|---|---|---|
| `STICKGUY_KIT` | `~/stickguy-kit` | the installed kit; projects live in `projects/` there |
| `STICKGUY_OUT` | `~/Videos/stickguy` | deliveries (`<slug>/{Raw,Claude,Rendered}`), `_sound/`, `_voice/` ledger |
| `STICKGUY_WHISPER_TL` | `~/filipino-stt/models/large-v3` | optional local faster-whisper large-v3 for Tagalog word timing (else it is downloaded) |

## Use

In Claude Code: `/stickguy-remastered` with an idea, a summary, your own script, or nothing (it suggests three
stories). There is one approval stop (script, beat plan, cast sheet, look test, voice cost); then it voices, builds,
checks and delivers. `SKILL.md` is the whole procedure.

Start a project by hand: `"$PY" scripts/new_from_example.py <slug>` (see SKILL.md, "Paths and commands").
Sound library for the example mix: `"$PY" sounds/fetch_sounds.py --only p99` (Mixkit, free licence).

## What is in here

```
SKILL.md                  the procedure (read by Claude)
scripts/                  camera (flight.js), physics (fx.js), premium characters (rick_plus.js, build_toon_plus.py),
                          gates (pace_check, qa_theme, qa_where, measure_look), stills, cast sheet, thumbnails,
                          the one-send voice (voice_once.py), word timing (words_script.py), the project scaffold
reference/                story-and-camera.md, acting-and-look.md: the measured rules
templates/                beat plan template + the filled p99 plan
examples/p99/             the reference project: beat plan, script, cast, world, story, mix, finish, word timing
sounds/                   manifest.tsv (Mixkit ids and URLs) + fetch_sounds.py; no audio files
kit/                      the vendored engine kit (MIT, see THIRD_PARTY_NOTICES.md)
setup.sh, requirements.txt
```

Not included: rendered frames or videos, the narration audio, music or sound-effect files (fetched from Mixkit
instead), API keys, and the upstream kit's study material taken from other creators' videos.

## Licence

stickguy-remastered is MIT, Copyright (c) 2026 arthursalvador24 (see `LICENSE`). The engine kit it is built on,
vendored in `kit/` and copied into parts of `examples/p99/web/`, stays under its original author's MIT notice
(`kit/LICENSE`, `kit/THIRD_PARTY_NOTICES.md`), which the MIT licence requires to travel with every copy; see
`THIRD_PARTY_NOTICES.md`. Videos made with it should carry an AI disclosure (the finish step adds one).
