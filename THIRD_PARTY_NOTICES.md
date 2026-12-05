# Third-party notices

- **The engine kit** in `kit/` is the "ricksclips-style" kit by @caesarscales, MIT License (`kit/LICENSE`), vendored
  with its own notices (`kit/THIRD_PARTY_NOTICES.md`): the Pen / head / face drawing base from
  mromidev/claude-animated-shorts (MIT), three.js (MIT, `engine/web/lib/three.module.js`), and the Lilita One font
  (SIL Open Font License). Its docs describe the style study it was built from; neither the kit nor this repository
  is affiliated with or endorsed by the channel it studied. Left out of the vendored copy: the kit's `reference/`
  folder and `characters/sheets/faces_vs_ricks.jpg` (frame sheets, a transcript and data taken from other creators'
  videos). The kit's docs still mention those files.
- **stickguy-remastered** (`SKILL.md`, `scripts/`, `reference/`, `templates/`, `examples/`, `sounds/`,
  `setup.sh`): MIT, Copyright (c) 2026 arthursalvador24 (`LICENSE`). It builds on the kit: `scripts/rick_plus.js`
  and `scripts/build_toon_plus.py` patch a copy of the kit's `characters/rick.js` at build time (the kit's file is
  never edited), and `examples/p99/web/` carries copies of the kit's engine files (`motion.js`, `paint.js`,
  `toonbase.js`, the base of `main.js`), which remain under the kit's notice: MIT License, Copyright (c) 2026
  @caesarscales (`kit/LICENSE`).
- **Sound:** no audio is included. `sounds/fetch_sounds.py` downloads the files in `sounds/manifest.tsv` from Mixkit
  (Mixkit Stock Music Free License, Mixkit Sound Effects Free License: free to use in videos, not to redistribute as
  files).
- **Voices:** the example was narrated with an ElevenLabs library voice ("Kuya Manny - Soothing Narrator"); the audio
  is not included. Use of ElevenLabs is under your own ElevenLabs account and terms.
