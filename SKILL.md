---
name: stickguy-remastered
description: Use when the user runs /stickguy-remastered or asks for a video made with "the stickguy kit" / "stickguy-remastered" - a vertical story Short (what-if, con, loophole, heist, clever-trick story with a twist, drama or horror; the camera pacing follows the theme) with white bean-head 2D character cards acting inside an inked 3D toon world, one continuous camera flight, made from an idea, a summary or the user's own script (or a story it suggests), with one approval stop; or asks to plan a story beat by beat, continue, re-render or finish one, merge its parts into one full video, make its thumbnails, or for a no-voice sample. Code kit (three.js engine rendered in a browser + ffmpeg, optional Blender sets), narrated with ElevenLabs (one send only), Tagalog first (English on request).
---

# stickguy-remastered: a vertical stick-figure story Short, at the p99 quality

This skill drives the kit in `kit/` (MIT, the original ricksclips-style kit by @caesarscales, vendored with its
licence; see `THIRD_PARTY_NOTICES.md`), with our own layer on top: the theme camera (`scripts/flight.js`), cartoon
physics (`scripts/fx.js`), the premium character layer (`scripts/rick_plus.js`; the file names come from the kit),
premium light, quality gates, a one-send ElevenLabs voice and thumbnails. **The quality bar is `examples/p99/`**, the
last video made with it (1:43, whatif, qa_theme PASS, look L 55.6 / M 85.5): every new video starts as a copy of it
(`scripts/new_from_example.py`) and is judged against it.

**Install once:** `bash setup.sh` (copies the kit to `$STICKGUY_KIT`, default `~/stickguy-kit`, makes its venv and
installs Playwright). **The kit's `CLAUDE.md` and `RULEBOOK.md` are mandatory** (RULEBOOK wins over every other kit
doc). Read RULEBOOK.md, docs/04 (pipeline) and docs/05 (lessons) once per run, docs/02 + docs/03 before writing a
script, and docs/07 §3 (motion layers) before writing shots. **`reference/story-and-camera.md`** says how hit stories
in this style are built beat by beat (§1), which camera move goes with which kind of beat (§3), how the world, light,
faces and signs are rendered (§4) and how things move (§5): read §1 before the story, §3 before the shots, §4-5
before building sets. **`reference/acting-and-look.md`** says how the characters act and how the light and detail
are made, with measured numbers: read it before the cast and before the sets.

Effort: `high` for the whole run (the session writes the script, cast, sets and shots and judges every still; no
writer agents). A later turn of the same run ("yes", "continue <slug>") starts by invoking this skill again.

## Standing choices (they override the kit where they differ)
- **One stop, never skipped while ElevenLabs is used.** Show together: the 3 titles + the chosen one, the script
  (numbered sentences; Tagalog with a short English gloss after each), the beat plan (beats with feelings, and the
  shot plan's events, camera and physics; "Story: two ways in" below), the theme and the look, the cast design sheet
  (the kit's rule D19), the voice (name + ID) and the credit cost from `voice_once.py plan`. Wait for the user's yes.
  "Skip the approval" skips the script review only when there is no paid voice (no-voice sample or the user's own
  recording). "Don't ask for my approval" for a batch means: decide by your own recommendation and finish, but the
  voice of each video is still sent only once, after its script is final.
- **Tagalog first:** narration and captions in Tagalog, English only on request. Tell the story in Filipino from its
  facts and beats, never line by line from English; predicate-first sentences joined by at/tapos/pero/kaya, real
  particles (na, pa, lang, naman, pala, kasi), English only where Filipinos use it (6-14 % of the words), numbers as
  said ("ninety-nine pesos", "nine thousand nine hundred ninety-nine"). The kit's money-lane story rules (RULEBOOK A)
  still apply; Filipino settings, names and pesos where the story allows.
- **The user's own script** is used word for word in its own language; an English script makes an English video.
  The kit's checks only propose changes at the approval stop.
- **ElevenLabs: one send.** Never call `kit/tools/tts.py` (no ledger: a rerun pays twice and overwrites). Use
  `scripts/voice_once.py`: `voices` (free list of your voices), `plan` (cost and credits, sends nothing), then
  `go --max-credits N` once, with the number the user approved. No test calls, no voice trials that cost credits. A
  wrong take is reported to the user, never re-voiced on our own. The key is `ELEVENLABS_API_KEY` in the environment
  or `$STICKGUY_KIT/.env`; never copy, print or commit it.
- **Never redo a voice.** `voice_once.py` sends eleven_v4 + `language_code` fil + the voice's stored settings and
  STOPs before any send on: a voice not high quality on the model, [audio tags], digits, ALL-CAPS words. Also check
  the sent text back against script.txt offline (undo the spellings: identical). After the send, fix everything in
  post; never offer a re-voice.
- **Default voices** (ElevenLabs library, both high quality on `eleven_v4`): **Kuya Manny - Soothing Narrator**
  (`MUVOVB3VWCo7pumU3SIO`, middle-aged serious Filipino male) and **Kuya Pedro Penduko - Gentle Storyteller**
  (`DxICOrDlizHfox9uSCDm`, young casual Filipino male); take turns across a batch unless the user picks one.
- **Word timing:** `scripts/words_script.py` (not `kit/tools/timing.py`, which is English-only and puts Whisper's
  words in the captions). It keeps the script's own words and drops [audio tags]; `--lang tl` (default) or `--lang en`.
- **Sound:** real downloaded music and SFX (kit rules 15, 16, 50). The library is `$STICKGUY_OUT/_sound/{Music,SFX}`
  with `music_log.md` (video, track, licence, source). `python sounds/fetch_sounds.py` downloads the starter library
  (Mixkit, free licence; `sounds/manifest.tsv`); add more from Mixkit / Pixabay / Freesound CC0 (download only; never
  an account or payment) and credit CC BY tracks in POST.md. **Never reuse a music track or a cast across videos**
  (check music_log.md). Synthesized sounds only when the user says simple sounds are fine.
- **Faces:** white heads (the kit's look) with **emotion colours**: red when angry, purple with disgust, pale when
  scared, pink when embarrassed (the `EMO_OF` block in the example's cast file; `emo` overrides, `emoK` eases it in).
  Brown skin per character (`skin`) when the user asks for it.
- **Never:** the reference channel's name, its characters, or any real channel, person, brand or famous character in
  titles, captions, signs or post text (the style is studied, the brand is not); posting or uploading; spending
  money; editing `kit/characters/rick.js` (the locked look) or the kit's engine files in place (copy into the
  project); overwriting a finished render (`_v2`, `_v3`).

## Camera pacing by theme
Every video has a THEME, picked from the story and shown at the approval stop ("Theme: whatif"); the user can change
it there. The camera is `scripts/flight.js` (already in the example's `web/`; `export const THEME = '...'` in
story.js, and the camera is built with `flight(SHOTS, TOTAL, KICKS, FLASH, THEME)`). `whatif` is the measured pace of
the reference what-if Shorts. **Drama** is a slow glide camera (measured from slow-paced drama shorts). Always set
`THEME = 'drama'` for family/love/betrayal stories.

| | whatif (what-if, con, heist, loophole, comedy) | drama (family, love, sacrifice, true-life) | horror |
|---|---|---|---|
| Hold per framing | 1.0-2.4 s (~1.7) | 2.5-5.0 s (~3.3) | 2.2-4.8 s (~3.3); scare snaps exempt |
| Move into a framing | 0.47 s whip (14 fr; 18 the first) | 1.13 s smootherstep glide (34 fr; 40) | 1.07 s slow glide (32 fr; 40) |
| Drift while held | push 7 %, roll ±1.8°, fov -1.5, linear | steady creep (rate 0.0012/frame, ~10 % per 3 s), no roll, no fov drift | push 11 % linear creep, roll ±0.9°, fov -2.5 |
| Handheld breath | normal | none | heavier, slowest (someone watching) |
| Dip through black | 0.23 s | 0.4 s | 0.53 s |
| Kicks | on gags and turns | none unless a KICKS entry (a real shock) | only on scares, 1.4x, with `snap` |

Shot grammar per theme (what to put in the comps):
- **whatif:** one framing per beat or joke, wide-close-wide, reveal a gag on its word, kick on the punchline.
- **drama:** hold on faces while they speak; over-the-shoulder pairs; a slow push-in (`push: 0.08`) on the emotional
  word; the listener's reaction gets its own framing; pull back (`push: -0.06`) on endings and loneliness; no
  kicks except a real shock.
- **horror:** dread first, scare later; never scare every shot. Slow creep toward a doorway or a dark corner
  (`creep: 0.14`); locked-off frames with something moving in the background (`hold: true`); a tilted frame in the
  worst moments (`dutch: 6`); a pull-back that reveals emptiness; the scare is `snap: true` (5-frame move + kick,
  maybe a FLASH), then a long held frame after it. Time jumps and light changes `in: 'dip'`. Silent dark end.

Checks: `node $SK/pace_check.mjs web/story.js` (reads THEME; lists framings held too short or too long for it) before
the stills, and `$PY $SK/qa_theme.py <video.mp4> <theme>` instead of the bare qa_motion gate (same measurements;
whatif = the kit's targets, drama and horror lower targets plus a "not faster than" pace floor). The drama and horror
targets are starting values, not measured from reference videos: when a result looks wrong, say so.

More camera (story-and-camera.md §3): `track: (f) => ({ pos, look })` on a comp makes the camera ride a moving thing
(a bullet, a falling train, a car chase, a lateral walk-along); `in: 'xf'` on a shot is a moving dissolve (8 / 12 /
14 frames by theme), already wired into the example's main.js (`scripts/xfade.md` explains the drop-in). The beat's
job picks the move: fly or fall into a place to show its size, a locked macro time-lapse (`hold`) while time passes,
the same framing for both sides of a comparison and for every repeat of a running gag, into an eye or a photo for the
explanation or a memory, a wide spectacle then reaction faces for the payoff.

## Story: two ways in
- **No story given** (no topic, a topic only, or "suggest one"): put **3 story options** at the approval stop, each with
  a title that passes the title test (a mystery the viewer cannot answer; hit shapes: "The [thing] That [did the
  impossible]", "Why [perfect or obvious thing] Doesn't Work", "Why [group] [did an odd thing]", "Bakit [odd fact]?"),
  the theme, a logline (a person, a strange act, the hidden reason, the twist), the payoff picture, the Filipino
  setting and one line on why it works. Lanes that hit: clever tricks, loopholes and hidden mechanisms (money stories
  most often), everyday reflexes and psychology, Filipino history and places told as a heist or a mystery; drama = a
  sacrifice inside a family; horror = one rule of a place. Check YouTube for copycats (rule A4). Write the full
  script and beat plan for the first (recommended) one in the same stop, so one "yes" is enough.
- **The user's own story or script** (any length): their words stay; plan everything around them in
  `projects/<slug>/beat_plan.md`, from `templates/beat_plan.md` (the filled example is `templates/beat_plan_example.md`,
  the p99 plan): the cast (look, wants, arc), sets and light by story time, the **beats** (part, the event you can
  see, the viewer's feeling -9..+9) and the **shot plan** (one row per framing: words, set, event, the action on the
  word, faces, the camera move, physics from `fx.js`, signs, sound). Check the feeling curve: no three beats in a row
  at the same feeling, a dip before the payoff, the payoff the highest. Where their story breaks the study (the
  person arrives after ~8 s, the reason is told instead of shown, no payoff picture), propose the fix at the stop;
  never change their words without a yes.
- Either way the beat plan goes to the stop with the script. After the voice is sent, re-time the shot plan from the
  word times (step 7).

## Paths and commands (Git Bash on Windows; any bash elsewhere)
```bash
KIT="${STICKGUY_KIT:-$HOME/stickguy-kit}"                     # setup.sh installs the kit here; projects live in $KIT/projects
PY="$KIT/.venv/Scripts/python.exe"; [ -x "$PY" ] || PY="$KIT/.venv/bin/python"
SK=~/.claude/skills/stickguy-remastered/scripts
OUT="${STICKGUY_OUT:-$HOME/Videos/stickguy}/<slug>"            # {Raw,Claude,Rendered} per kit rule I44
```
- **Scaffold:** `$PY $SK/new_from_example.py <slug>` makes `$KIT/projects/<slug>/` from `examples/p99`: web/ with the
  premium-light `main.js.orig`, flight.js, fx.js and the dissolve; `world_base.js` + the example's `world_src.js` /
  `world_state.js` (rewrite both for the new story's sets); `<slug>_cast.js` (replace the people, keep `EMO_OF`);
  `web/story.js` (rewrite); mix.py / finish.py (rewrite the cues and the source lines). After every world edit:
  `cd $KIT/projects && $PY <slug>/splice_world.py <slug> <slug>/world_base.js` (rebuilds web/main.js from
  main.js.orig + world_base.js + world_src.js, and the per-frame block from world_state.js). The kit's own
  `kit/tools/new_project.py` starts from the plain kit template (flat light): don't use it for finished videos.
- **Cast:** new OUTFIT / HATS / PROPS in `<slug>_cast.js` (they extend rick.js; `export const CAST` is only for the
  sheet), then `$PY $SK/build_toon_plus.py projects/<slug>` from `$KIT` (rerun after every cast edit: it builds
  web/toon.js with the premium faces, costume details, reaction overlays, more arms and `lean`, all in
  `$SK/rick_plus.js`). Cards draw with `T.rick(p.g, outfit, opts)` after `p.g.translate(300, 975); p.g.scale(s, s)`
  (card = 600x1000 design units = 2.25 m; the figure is ~650 units tall without a hat, so s ≈ 1.1-1.2 for an adult).
  opts: `expr, look, L, R, propL, propR, walk, blink, talk, headTilt, squash, weight, lean (degrees, around the
  feet), fx (['sweat','blush',...]), light ([x,y] toward the key light), tint ([colour, amount]), emo, emoK`; arm
  poses: hang hip wave up point hold holdUp staff chin mouth cross thumb + cheer shrug ear facepalm peer grab type
  reach pocket flail clutch slump. Faces: deadpan unimpressed smug2 boss scheme panic awkward embarrassed hot fury
  rage2 cry2 dazed ko proud gasp (spiral eyes) scared sly2 yell sweet; fx: sweat sweats blush red purple pale tears
  steam vein sparkle shock; look fields `skin`, `details: ['collar','placket','buttons','pocket','belt','stripes',
  'badge','lanyard','nametag:NAME','logo:fish|star|cross|circle']`, `collarCol`, `detailCol`. A prop the cast file
  does not define falls back to nothing: add it to PROPS first (the example adds `cash` and `piso`).
- **Stills (check sheet):** `cd $KIT/projects/<slug> && node $SK/stills.mjs stills/r1 "6,45,100,..."` renders a list
  of frames (18 frames in ~8 s); `node $KIT/tools/render_pc.mjs stills/x <a>-<b>` renders a range. Contact sheet:
  name the files `f*.jpg`, then `$PY $KIT/tools/sheet.py stills/r1 stills/r1_sheet.jpg 6`, and Read it.
- **Full frames:** `node $KIT/tools/render_pc.mjs frames 0-<LAST>` from the project folder, in the background
  (Edge on Windows, else Playwright's Chromium). Measured on a laptop's Intel UHD: 0.16-0.46 s/frame (p99: 3,100
  frames at 0.16 s/frame). Then `ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libx264 -preset veryfast -crf 18
  -pix_fmt yuv420p work/raw.mp4` for the gate, and `$PY finish.py` for the final (glow 0.4, captions, the AI
  disclosure at the top in the first seconds, small on-screen source lines, the mix) to `$OUT/Rendered/<slug>.mp4`;
  it never overwrites (`_v2`, `_v3`).
- **Master** (the example's mix.py does all of this): voice compressed, music from cue sheets per shot, ducked to
  -20 dB under the voice / -15 in the gaps, SFX ~8 per 10 s at ~-12 dB under the voice, a fixed gain + 4x
  oversampled `alimiter` to -14 LUFS / -2 dBTP, then re-measured (a two-pass loudnorm on a compressed ElevenLabs
  voice goes `dynamic` and flattens it). Check the level every 4 s after the mix (it should stay within ~2 dB).
- **Mixkit downloads without an account:** listing pages `mixkit.co/free-sound-effects/<category>/` and
  `mixkit.co/free-stock-music/tag/<tag>/` (no JSON-LD: parse the mp3 URLs, nearby h2 titles and tags with a regex);
  full WAV `assets.mixkit.co/active_storage/sfx/<id>/<id>.wav`, music `assets.mixkit.co/music/<id>/<id>.mp3`. Save
  downloads in their own folder and read them with `python -I`. The session cannot hear: pick music by measurement
  (onsets/s, centroid, level over time, where it is quiet) and say so.
- **Look check:** `$PY $SK/measure_look.py <ours.mp4> [<reference.mp4>]` (one sample a second, the caption band
  masked) prints lightness, shadow area, ink, chroma, colourfulness, warm/cool, edge detail and sky. Targets for a
  bright what-if: L 56-58, p95 84-90, shad% 18-24, C 30-34, M 79-87, sky% ~7 (p99 final: L 55.6, shad 17.4, C 30.5,
  M 85.5, sky 7.4). Run it on the look test before the approval stop and on the final.
- **Premium light** (in `examples/p99/web/main.js.orig`, so every scaffolded project has it): a soft linear 4-step
  toon ramp (no hard band), the ink pass lifts deep shade toward a cool plum and draws plum ink (not black) at px
  1.9, real warm PointLights for practical lamps (the bulb mesh alone lights nothing), additive light shafts with a
  fading alphaMap, glow sprites on bulbs, and LIGHTS at hemi ~2.0 / sunI ~2.0 / sat ~1.3 for a bright day; TINT per
  light name in story.js for night, dim and mall moods.
- **World gotchas:** a 9:16 frame is narrow: the horizontal half-angle is atan(tan(fov/2) · 0.5625) (~29° wide at
  fov 50), so check that extras and cards fall inside it before the stills; cards are invisible from straight above;
  a camera on a walking lane gets walked through; files 0.25 m apart overlap from the side (use a 3/4 angle). The
  first comp of a video needs `mv: 0`. When you replace the world, replace `worldState` too (splice_world.py does).
- **Gate:** `$PY $SK/qa_theme.py work/raw.mp4 <theme>` must PASS before the final (rule 48). If it fails,
  `$PY $KIT/tools/study/motion.py work/raw.mp4 work/raw_motion.npz` then `$PY $SK/qa_where.py work/raw.mp4
  work/raw_motion.npz` prints the frame numbers of every dead run and hard cut; for "local moving %" list the runs of
  frames whose `moving_frac` <= 0.01 from the npz. Read the frames on both sides, fix in story.js / the world, and
  re-render only the changed ranges. Known causes and fixes:
  - qa_motion counts any one-frame jump of the whole frame's colours as a hard cut (limit 2): flicker shallow and
    eased over several frames; change light or place with `in: 'dip'`; grow big planes and full-screen things in over
    6-20 frames; pop a group of boards away one by one; hide particles within 1.4 m of the lens; fade camera-facing
    mist sheets by their depth. A glow switched on over 12 frames can still read as a cut: ease it over ~22.
  - **Dead frames in flat close-ups** (p99, 2026-12-06: giant price cards at dusk, 1.6 s dead): a camera push on a
    flat card reads as camera motion only. Fix: a sideways truck `d` (~12-18 % of the distance) and a stronger push
    (0.08) on each still close-up, a slow wobble on anything that looks around (the giant eye), and **drifting 3D
    dust motes** in front of the cards (40-45 small `puffs`, each growing in and out over its own 150-240-frame cycle,
    so none pops; `motes(f)` in `examples/p99/web/story.js`). Local motion went 87.7 → 93.2 %, dead frames 5.7 → 3.4 %.
  - whatif's "avg moving area >= 30 %": straight push-ins and locked macros sit near 23 %; parallax and things
    crossing the frame lift it: a sideways truck on still framings, passers-by walking through wides, a breeze on
    hanging things, a foreground wipe. No kicks in close-ups or macros (a kick throws the frame off the face).
  - A held close-up of one card with nothing else moving is a dead run: give it a breath (`squash`), a head sway and
    a slow `push`. Static end cards are dead frames: put disclaimers small at the top in the first seconds instead.
- **Spinning or turning objects:** every face that can turn toward the camera must read upright mid-turn (p99: the
  back cap of a spinning coin showed the text upside down; give the back face its own texture turned 180°). Check
  the frames in the middle of every spin, not only the rest pose.
- **Blender sets** (`kit/blender/README.md`) only when the user asks for them: `export.mjs` → `data/frames.json` →
  EEVEE; not built for this skill's look yet.

## The run
1. **Name it.** `<slug>` = short ASCII kebab-case. If `$KIT/projects/<slug>/` exists, resume at the first unfinished
   step.
2. **Story, script and beat plan:** RULEBOOK A + B (a person, a trick, a twist, never an explainer; triple hook;
   145-250 words) and "Story: two ways in" above. Check YouTube for copycats (rule A4). Write
   `projects/<slug>/script.txt` and `projects/<slug>/beat_plan.md`, with real sources for every fact (shown later as
   small on-screen source lines and in POST.md).
3. **Scaffold and cast sheet:** `new_from_example.py <slug>`; a new cast in the locked style (D18-D21); after
   `build_toon_plus.py`, `cd projects/<slug> && node $SK/castsheet.mjs stills/cast_sheet.jpg
   "who:expr:L:R:propL:propR[:lean=-10:fx=sweat+blush:headTilt=-6],..."` draws every CAST entry plus the extra poses;
   check it against `kit/characters/sheets/roster.jpg`. Faceless figures: a hat that covers the head.
4. **Approval stop** (above), with the beat plan, the theme (whatif / drama / horror) and the look (toon three.js by
   default), with a 10 s look test (3-5 framings of the real sets and cast; `web/story_looktest.js` in the example
   shows how) measured with measure_look.py. Nothing paid happens before the yes.
5. **Voice:** a script over 3,000 characters goes as parts split at scene breaks (each its own take, each sent
   once). Show every part's `plan` cost at the stop. `$PY $SK/voice_once.py go projects/<slug>/script.txt
   "$OUT/Raw/voice.mp3" --voice ID --max-credits N`. Then `$PY $KIT/tools/tighten_voice.py voice.mp3 voice_tight.wav
   --speed 1.0` (never time-stretch) and `$PY $SK/words_script.py voice_tight.wav script.txt --out projects/<slug>/work`.
6. **Captions:** `$PY $KIT/tools/captions.py work/words.json work/captions.ass`; read every word back.
7. **World + story:** `world_src.js` / `world_state.js` (then splice) and `web/story.js` (SHOTS with comps
   `[at, pos, look, fov, roll, {mv, push, d, cinf}]`, `in: 'dip' | 'xf'`, world(f), act(f), fx(f), CH(who, opts,
   pos)), following the example. Word-by-word action timeline first (E23): every framing starts on a word from
   `work/words.json`; every shot ≥ 4 motion layers incl. A or D + F + G; the camera from flight.js with the story's
   THEME and its shot grammar; only characters are 2D, every FX is 3D (D22b). Slower themes need more life inside
   each held frame (breathing, flicker, mist, motes, background figures), or the gate reads dead frames. Use fx.js
   for anything that falls, flies, topples, smokes, bursts or pops (snappy falls, a loose part that lands last, dust
   and a kick on every impact), `track` for follow shots and `in: 'xf'` for dissolves. Light follows story time (the
   explanation or the loss is the darkest part, a happy memory golden); 3-8 signs that carry a fact or a joke;
   invisible ideas become props or colours; emotion colours on the word that causes them.
8. **`node $SK/pace_check.mjs web/story.js` until PACE OK, then stills of the middle of every shot** on one or a few
   contact sheets; fix framing problems (cropped cards or signs, a blocked view, crowd heads in front of the subject,
   a stamp or text covering the thing it labels, anything reading sideways or upside down) and repeat (at most 3
   rounds), then a full render and `$PY $SK/qa_theme.py work/raw.mp4 <theme>`. Fix until PASS (re-render only the
   changed ranges).
9. **Mix** (rules C13-C17; the example's mix.py is the template): voice compressed, music ~20 dB under, ~8 SFX per
   10 s, -14 LUFS, true peak -2 dBTP, end ~0.3 s after the last word. Log the music in `music_log.md`.
10. **Deliver** to `$OUT/`: `Rendered/<slug>.mp4` (check the length, -14 LUFS, the look numbers), `Claude/` (the
    render package: beat plan, script, cast, world files, web/*.js, mix.py, finish.py, words.json, captions, mix.wav,
    the check frames), a contact sheet of the final (20 frames), and `POST.md` (title, two-line caption and 5-8
    hashtags in the video's language, the sources, music credits, "AI-assisted animation; the voice is an AI voice
    (ElevenLabs, <voice name>)", and a note that the characters and places are invented). Tick the RULEBOOK
    pre-delivery checklist in the final message, with the length, the voice, credits spent and the render times. The
    session cannot hear: say so.
11. **Thumbnails** (every delivery, or when the user asks): pick one raw frame (one clear face or object that tells
    the story, never the ending; every word or number on it must be complete, not cut by the frame edge), then
    `$PY $SK/thumb.py projects/<slug>/frames/fNNNN.jpg "$OUT" <slug> --title "2-3 WORDS" --sub "REST OF THE TITLE"
    [--small "Place · Year"] [--split N] [--accent r,g,b]` makes `<slug>_thumb_9x16.jpg` (Reels/TikTok cover) and
    `<slug>_thumb_16x9.jpg` (YouTube); it never overwrites (`_v2`). Read both images back: the 9:16 text sits at
    y 1430-1680, so keep faces and key text above it.
12. **Full video from parts** (when the user asks to merge parts into one video): never glue the finished part files
    (they carry PART labels, a "to be continued" card and a second disclaimer). Join the frames and mixes of every
    part, drop the part labels and cards, keep the disclaimer once, and dip through black at the join when the light
    changes. Check the length, -14 LUFS, the frames around the join, and `qa_theme.py` with the theme.

## Red flags
- `kit/tools/tts.py`, a second `go` for the same script, or any ElevenLabs call before the user's yes.
- Captions from Whisper's words, or `timing.py` on Tagalog.
- A full render before pace_check, the stills sheet and qa_theme pass; a parked camera; a feet-only or hat-only frame.
- A drama or horror story cut at the whatif pace (or a whatif with horror holds): the theme sets the camera.
- 2D sticker FX (dust, splashes, coins) instead of 3D geometry.
- A story whose person arrives after ~8 s or that explains its world before the relationship; a reason told in words
  where a picture could show it; an ending with no payoff picture.
- Real-time physics timing (slow, floaty falls) instead of fx.js's cartoon timing; an impact with no dust or kick.
- Reusing a cast or a music track from an earlier video; a project started from the plain kit template (flat light)
  instead of the example.
- A thumbnail or sign whose text is cut by the frame; a spinning object that reads upside down mid-turn.
