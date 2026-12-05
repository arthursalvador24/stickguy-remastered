# Story, camera, world and physics: the rules (from a frame-by-frame study, 2026-12-05)

Four hit what-if Shorts in this style (10-32M views, plus one drama that scored far lower) were measured frame by
frame (2 fps contact sheets, 6-10 fps strips of the physics moments, shot breakdowns, Whisper on the separated voice).
This file keeps the rules that came out of it, not the videos: never remake another channel's stories; ours are
always our own. The kit's own 19-video study (`kit/docs/07_RICKS_DEEP_STUDY.md`: the numbers, the 7 motion layers,
the sound mix) stays the base. Read §1 before writing any story, §3 before writing shots, §4-5 before building a set.

## 0. The answer

Each video is **one person, one strange act, one hidden reason, one payoff**, told in 7 parts. The picture acts out
every clause. The camera changes **how** it moves with the **job of the beat**: it flies or falls to show size, holds
a locked macro while time passes, follows the moving object, matches the framing for comparisons and repeats it for a
running gag. It goes inside the mechanism (a head, a photo, a driver's eyes) for the explanation, and ends on the
biggest spectacle with reaction faces. Light follows story time (morning, noon, sunset, night), and the explanation or
the loss is always the darkest part. Invisible things (heat, happiness, attention, a decision) become props and
colours. Physics uses real formulas with **cartoon timing**: falls start already tipped and land fast. Every impact
throws one loose part (a hat, a tyre) on its own slower arc, so it lands last, and every impact has dust and a kick.

## 1. Story building

### 1.1 The shared skeleton (share of the running time)
1. **HOOK (0-6 %)**: the strangest moment of the story, already happening, with a visible stake (a train coming up
   behind him, a bullet in flight, a crash). A rule, a dare or an absurd act, never a question about a topic.
2. **SETUP (6-17 %)**: one or two sentences of rule or stakes ("You see, ..."), shown on a big set: fly over it, fall
   into it, aerial descent.
3. **CONFLICT (15-30 %)**: the person and the doubter, with one quoted line that is a joke or a jab.
4. **ESCALATION in three rounds (30-65 %)**, each bigger, with time markers ("In May ... By July", "Eventually").
   Fixes make it worse, and someone ironic profits.
5. **THE QUESTION (60-75 %)**, said aloud ("How is that possible?").
6. **THE REASON, shown physically (65-90 %)**: a locked macro time-lapse, a POV, a room inside the head, an everyday
   analogy acted out in the story's world. The strongest hit never says the reason in words at all.
7. **PAYOFF (last 5-10 %)**: the biggest spectacle (trick or what-if), or the emotional twist (drama), then a
   reaction. The last line calls back the hook. The video ends 0.3 s after the last word.

A joke every ~10 s in comedy. Specific numbers (39 feet, 15 miles an hour, P9,999). Present tense and "you" for the
psychology stories.

Our p99 short on this skeleton (`examples/p99/beat_plan.md`): HOOK P99 vs P100 cards (0 s) → SETUP the ukay-ukay
where nobody buys (8 s) → CONFLICT the night of the marker and the daughter's jab (13 s) → ESCALATION the crowd, the
reason at dusk, the store tests, the 9s everywhere → the doubter saves for a phone → PAYOFF she buys at P9,999 and her
mother is behind her; the last line turns the hook around.

### 1.2 What each theme changes
| | what-if / trick (whatif) | drama | horror |
|---|---|---|---|
| hook | the absurd act + visible danger | the sacrifice or the loss, with the person in it | the wrong thing, already happening, shown partly |
| setup | the rule in 1-2 lines | **one line** of world rule, then straight to the relationship | the place and its one rule |
| conflict | a mocker with a quoted jab | a need inside a relationship (a sick sibling) | a warning nobody heeds |
| escalation | 3 rounds, fixes backfire, an ironic winner | 3 sacrifices, each costing more; a witness who warns | 3 incidents with time markers, each closer |
| the reason | shown: macro, POV, inside the head | a memory device: photo, keepsake, ledger | half-shown: what the light reveals |
| payoff | spectacle + reaction faces | an emotional twist that turns the hook around, then a quiet held two-shot | a last sting, then silence |
| jokes | every ~10 s | one dry one at most | none, or one nervous laugh before the scare |
| light | bright day → sunset climax | warm memories, blue loss | dusk → night; one light source |

### 1.3 Why the drama scored a twentieth of the others
Its person arrived 40 % into the video, after 28 s of world rules: the first half was an explainer of a made-up
world. The title was a saying, not a mystery. The ending was strong, but most viewers had already gone. **For our
drama:** put the person and the relationship in the hook, give the world one line, and reach the relationship by 8 s.
Keep the payoff that turns the hook inside out.

## 2. From a line to a picture
Every clause gets an action on its key word: "sawed" (sparks), "face goes purple" (purple rises from the chin), "a
coin" (a coin drops into the gap), "nineties pa lang" (a NINETIES PA LANG! tag pops), "both hands on the wheel" (a
close shot of both hands). Comparisons are shot as **matching framings** (P99 card vs P100 card, the same lens on
both). A running gag reuses **the same framing** every time, so the viewer recognises it and laughs sooner.

## 3. Camera grammar: the move follows the beat's job
"flight.js" is how to build it with the skill's camera (scripts/flight.js).
| beat job | move | flight.js |
|---|---|---|
| hook | already moving, low lens, the danger behind the hero | first comp with `mv: 0`; a foreground prop near the lens |
| show size ("so deep", "for miles") | rise and fly out over it, **fall into it** with an object, aerial descent | 2-3 comps, the fall as `track` on the falling object |
| new place in the same beat | **sky wipe** (tilt up to the sky, down on the new place), **speed whip**, **moving dissolve** | tilt comps; `in: 'xf'` (scripts/xfade.md) |
| meet a character | **tilt from the prop the line names** up to the face; a low wide-angle orbit around a doubter | macro comp then a tilt; orbit = pos on a circle via `track` |
| quoted jab | push in on the speaker, low angle, the listener's reaction in a two-shot | push 0.07-0.12 |
| comparison | the same framing for both sides | copy the comp, move it to the other side |
| time passing | **locked macro time-lapse**: the frame stays 3-5 s while the state changes (colour, coins, a calendar) | `hold: true`; the change carries the motion layer |
| repeat gag | the same lateral wide every time | one saved comp reused |
| "meanwhile" / dread | one-point-perspective push along rails or a road to a far figure | slow push (creep in horror) |
| walk and joke | lateral track beside the walker | `track` = walker's position + a side offset |
| chase / projectile | camera behind the car; ride with the bullet | `track` |
| the question line | extreme close-up of the confused face | short comp, the face 50-60 % of the width |
| the reason | **POV**, **into the eye** to a room inside the head and back out, **into a photo** for the flashback, an X-ray macro | push until the pupil/photo fills the frame, then `xf` or a cut into the new set framed by a round window / the photo's frame |
| payoff | wide spectacle, then pull back to reaction faces in the foreground | pull-back comp (push < 0), reactors near the lens |
| drama faces | hold 2-5 s, slow push, the expression changes inside the hold; soft dissolves between scenes; slow pull back at the end | theme 'drama' |

Two speeds stay the rule (fast move in, slow drift). The hold-type framings (time-lapse macro, drama faces) are long
because the state or the face keeps changing inside them, not because nothing moves.

## 4. How the world and the items are rendered
**Two looks.** (a) **Painterly toon**: gradient skies, painted wood and brick, soft shadows, saturated. This is our
three.js engine's look and the default. (b) **Near-realistic sets**: grass blades, leafy trees, gravel, volumetric
clouds, god rays, glossy paint, depth of field, motion blur on whips; only the characters stay flat 2D cards. Our
route to (b) is the kit's Blender stage with CC0 assets (Poly Haven); it has not been built or tested yet, so (b) is
a per-video choice.

**Light follows story time.** Morning → noon heat → sunset climax; or noon → sunset → a dark night for the explanation
→ night ending. **The explanation or the loss is the darkest part; the happy memory is golden.** (p99: bright street
→ night of the marker → dim dusk for the reason → bright street → cool bright mall.)

**Faces.** Comedy keeps heads white and unlit, except for gags that colour the face on purpose: anger fills it
red or purple from the chin up with steam puffs; rage gives red glowing eyes; hypnosis or shock gives spiral eyes; a
fall leaves dirt specks; plus sweat drops and tears. These are `fx` and faces in `scripts/rick_plus.js`, and the
emotion colours are an `EMO_OF` block in the cast file (`examples/p99/p99_cast.js`). **In drama the faces take the
scene light** (blue moonlight in loss, a warm lamp in comfort).

**Invisible things become props or colours:** heat → rails shifting purple → yellow → white (`fx.heat`); a price →
giant cards on a stage; a decision → a stamp that slams before the eye finishes reading; attention → a glowing
object, a flashing arrow; time → a calendar page, a thermometer, a "days since" counter, coins in a jar.

**Signs in the world (3-8 per video), each a fact or a joke**, readable for about a second (p99: UKAY-UKAY NI MERCY,
P99 / P100, DESIDIDO, NINETIES PA LANG!, LEFT-DIGIT EFFECT, PAGSUBOK 1-3, SALE P9,999). Never a real brand.

## 5. Physics: what moves how (measured frame by frame)
Rule: real formulas, cartoon timing. Every impact gets dust, a camera kick, and one loose part on its own slower
arc that lands last. Each row lists the skill's `scripts/fx.js` function that reproduces it.
| event | what happens | timing | fx.js |
|---|---|---|---|
| rails kick sideways | an S-bend grows and travels toward the camera, sparks fly off the bend, the train yaws to follow | 1.1 s | `buckle` + `burst` (sparks) |
| derailment | the cars follow the engine over the edge one by one like a rope, hang, fall; the smoke trail bends behind | 1.2 s | `chain` on a path, `puffs` with wind |
| explosion | a frame-filling fireball (the one flash: a real light), an orange → brown cloud rising, sparks, then pull back to the watchers | 0.4 s flash + cloud | `puffs` (large, growing), FLASH |
| car into a tree | dust plume, the car lifts, the front crumples, a tyre flies off, rolls, wobbles and spins down flat; leaves fall | 1.5 s | `puffs`, `squash`, `ballistic` + `settle`, `flutter` |
| car on its nose | stands vertical about 1 s, then drops back | 1.5 s | `topple` reversed |
| face-plant | the hat pops up, the body tips stiff as a plank, slides in a dust trail, the hat lands last | tip 0.4 s, slide 0.3 s | `ballistic` (hat), `topple`, `puffs` |
| bullet | slow motion with a heat streak; the camera rides it | 3 s | `track` |
| tree chopped | a slash streak, the tree falls, a dust shock ring, debris | ~1.3 s | `topple`, `ring`, `burst` |
| growth time-lapse | sapling to full tree with an overshoot | 0.5 s | `pop` |
| money, leaves, paper | swinging, rocking fall | 1-3 s | `flutter` |
| coin into a gap | drop, a small bounce, settle | 0.4 s | `ballistic` e 0.3 |
| shock (hat) | the hat jumps off, spins, lands | 0.6 s | `ballistic` |

## 6. Sound
About 13-59 effects per video, mostly dings and pops on reveals and text, and whooshes on fast moves; dramas use
chimes and bells under the bed. One bright narrator, 3.35-3.9 words/s. Mix targets: the bed ~20 dB under the voice,
about 8 effects per 10 s, -14 LUFS, -2 dBTP (`examples/p99/mix.py`).

## 7. Not built yet
- The near-realistic look (Blender + CC0 assets); three.js stays the default.
- Motion blur on speed whips and volumetric god rays (god rays can be faked with additive cones).
- The iris through an eye or a photo as a shader mask: done with geometry instead (push into the black pupil or the
  photo, then `xf` or a cut to a set framed by a round window or the photo's border).
