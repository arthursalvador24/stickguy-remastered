# Acting and look: the measured gap and the fixes (2026-12-05)

Three more hit what-if Shorts in this style were measured shot by shot (1 fps contact sheets, close crops and
`scripts/measure_look.py`) against our own renders. This file keeps the numbers and the fixes. Read it before
designing a cast and before building sets.

## 1. The look numbers (measure_look.py, one sample per second, caption band masked)

| | reference (three hits) | an early render of ours | look test, flat light | premium light | p99 (final) |
|---|---|---|---|---|---|
| L (lightness) | 56-58 | 40.5 | 42.2 | 55.7 | 55.6 |
| p95 | 84-90 | 68.9 | 72.3 | 77.7 | 79.7 |
| shad% (L* < 35) | 22-24 | 47.5 | 34.1 | 18.6 | 17.4 |
| ink% | ~4 | - | 19.6 | 10.0 | 0.4 |
| C (chroma) | 32-34 | 27 | 23.4 | 28.5 | 30.5 |
| M (colourfulness) | 79-87 | 59.8 | 65.9 | 79.4 | 85.5 |
| edge% (detail) | 4.1-5.4 | 2.9 | 6.8 | 6.7 | 3.7 |
| sky% | ~7 | - | 0.8 | 8.3 | 7.4 |

"Premium light" is the lighting in `examples/p99/web/main.js.orig` (see §3). Still open: p95 (the reference whites
are brighter: real bloom on highlights).

## 2. Characters and acting

- **Faces carry the joke.** Wedge brows (thick inside, tapering out) on every face, lidded and half-lidded eyes,
  teeth grins, pin-point shock eyes, spiral and X eyes; the face changes ON the word, not before.
- **Reaction overlays**: sweat drops, blush bars, a red or purple face, pale, tears, steam, a vein mark, sparkles,
  shock lines. In `scripts/rick_plus.js` as `fx`.
- **Big poses**: arms thrown up, a 30-45° lean, hands on the face, pointing into the lens. rick_plus adds `lean` and
  12 arm poses; use at least one big pose per beat.
- **Costumes say the job**: collars, name tags, logos, lanyards, pockets with pens, belts, stripes (rick_plus
  `details`). One readable detail per character beats several small ones.
- **Ball-shaded heads**: the shading follows the key light (rick_plus `light`), warm-grey shade, ink heaviest at the
  bottom-right.
- **Listeners react**: the person not talking has their own face change and gets their own framing.
- **Emotion colours** (white faces): red when angry, purple with disgust, pale when scared, pink when embarrassed
  (`EMO_OF` in `examples/p99/p99_cast.js`; `emo` overrides, `emoK` eases it in).

## 3. Light and colour

- Bright clean day as the default: high sun, blue sky in the frame (~7 % of pixels), lifted shade (about a fifth of
  the frame, never muddy), a cool plum or lilac shadow against a warm-white key.
- Night is saturated blue with warm practical lights that really light the room (PointLights), never grey.
- Sun shafts through windows and blind stripes on walls and floors; pendant lamps with a glow sprite.
- A soft 4-step toon ramp, linear filtered; a 2-step hard ramp reads cheap.
- The ffmpeg glow 0.4 in finish.py stands in for bloom on highlights.
- The explanation or the loss is the darkest beat; the payoff and a happy memory are golden.

## 4. Sets and detail

- A sign, poster or price board on every wall, carrying a fact or a joke (3-8 per video, readable for ~1 s).
- Shelves of colourful goods, painted textures on walls and floors (tiles, planks, corrugated metal), clutter in
  the foreground.
- Close-ups: strong background blur (`cinf` 12-16 in close-ups, 5-7 in wides).
- Wide-angle low and high angles (fov 50-56 low, looking up) for the big character moments.

## 5. Camera (measured)

About one hard cut per video and ~13 dissolves of 3-6 frames; an average take of 4.2 s, with the camera moving 77 %
of the time. Push-ins are 53 % of moves and pull-backs 22 %. A move lasts ~1.3 s, peaks at 40 % of its length and
lands on the word. flight.js `whatif` matches this; dissolves are `in: 'xf'`.

## 6. Working habits that keep the quality

- Build 10 s first: a look test of 3-5 framings with the real sets and cast, measured, before the full piece.
- Keep every version (`_v2`, `_v3`); never overwrite.
- Logic and framing checks before the render: every prop where the story says it is, every face readable, no head
  cut by the frame unless it is a close-up, every sign and number readable (both faces of a spinning coin).
