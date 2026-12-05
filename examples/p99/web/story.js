// p99: "Bakit P99 at Hindi P100?" (2026-12-05). Timed to work/words.json (voice_tight.wav, Kuya Manny, 30 fps,
// 101.1 s). THEME whatif: a new framing every 1.0-2.4 s, whip moves, kicks on the punch words (never in close-ups).
// White faces; the face colour follows the feeling (p99_cast.js EMO_OF: hot red, disgust purple, scared pale,
// embarrassed pink). The look-test version is web/story_looktest.js.
import { clamp, ramp, lerp, lerp3, smooth, CH, talkAt, walkAt, setT, lightOf, LIGHTS } from './common.js';
import { flight } from './flight.js';
import { puffs, pop } from './fx.js';

export const THEME = 'whatif';
export const FPS = 30;
export const TOTAL = 3100;
const B = 60;   // the mall is set B (x = 60)
const IN = (f, a, b) => f >= a && f < b;
const tk = (f, a, b) => (f >= a && f <= b ? talkAt(f) : 0);
const br = (f, ph = 0) => Math.sin(f * 0.11 + ph) * 0.012;
const sw = (f, ph = 0, k = 4) => Math.sin(f * 0.07 + ph) * k;
const laughSq = (f, ph = 0) => br(f, ph) + Math.abs(Math.sin(f * 0.45 + ph)) * 0.04;
const mvp = (f, f0, f1, p0, p1) => lerp3(p0, p1, smooth((f - f0) / (f1 - f0)));
const WK = (who, o, f, f0, f1, p0, p1, ex = {}, rate = 1 / 24) => CH(who, f > f0 && f < f1 ? { ...o, walk: walkAt(f, rate, who.length * 0.2) } : o, mvp(f, f0, f1, p0, p1), ex);
const hop = (f, f0, h = 0.3, d = 16) => (f >= f0 && f < f0 + d ? h * Math.sin(Math.PI * (f - f0) / d) : 0);
// a card: o overrides; ph de-syncs the breathing
const V = (who, f, x, z, o = {}, ph = 0, y = 0) => CH(who, { expr: 'smile', L: 'hang', R: 'hang', look: -1, squash: br(f, ph), headTilt: sw(f, ph, 3), ...o }, [x, y, z]);
// something flying: lands at frame l after d frames, from p0 to p1 (kind 0 coin, 1 shirt)
const fly = (f, l, d, p0, p1, arc = 0.35, kind = 0) => [...p0, ...p1, (f - (l - d)) / d, arc, kind];
// a few twinkles around c for ~18 frames after f0
const glints = (f, f0, c, r = 0.22, n = 5, s = 0.14) => Array.from({ length: n }, (_, i) => {
  const t = (f - f0 - i * 3) / 16; if (t <= 0 || t >= 1) return null; const a = i * 2.4;
  return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 1.3) * r * 0.7, c[2] + 0.05, s * Math.sin(Math.PI * t)];
}).filter(Boolean);
const popAt = (f, f0, o) => (f >= f0 ? pop(f, f0, o) : 0);
// dusk dust motes drifting in front of the giant cards (3D puffs; each grows in and out over its own cycle, no pops)
const motes = (f) => Array.from({ length: 44 }, (_, i) => { const r = (k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
  const T = 150 + 90 * r(1); const ph = ((f + r(2) * T) % T) / T;
  return { pos: [-1.5 + 3.0 * r(3) + 0.2 * Math.sin(f * 0.021 + i), 1.1 + 1.6 * r(4) + 0.4 * ph, 2.55 + 0.6 * r(5)], size: 0.13 * Math.sin(Math.PI * ph) }; });
const dust = (f, f0, c, n = 8) => (IN(f, f0, f0 + 26) ? puffs(f, { from: f0, to: f0 + 4, every: 1, life: 22, emitter: () => c, vel: [0, 0.35, 0.25], spread: 0.35, grow: [0.12, 0.45], seed: n }) : []);

// ---- places used more than once (the comparison rule: the same subject from the same place) ----
const C99 = [[-0.75, 1.7, 6.0], [-0.88, 1.62, 2.4]];        // the P99 card (hook)
const C100 = [[0.75, 1.7, 6.0], [0.88, 1.62, 2.4]];         // the P100 card
const EYE99 = [[-0.35, 2.6, 5.4], [-0.55, 2.35, 2.2]];      // the eye over P99
const EYE100 = [[0.4, 2.6, 5.4], [0.55, 2.35, 2.2]];        // the eye over P100
const MERCY_CU = [[-0.15, 1.62, 0.75], [-0.3, 1.52, -1.35]];  // Mercy behind her table
const KAYE_STALL = [1.25, 0, 0.35];                        // Kaye by the boxes (day)
// the crowd: the five extras and five more in other colours
const EXTRAS = [['lolaC', {}], ['estud', {}], ['titaC', {}], ['obrero', {}], ['binata', {}],
  ['titaC', { top: '#2fa39a' }], ['obrero', { top: '#3f7fd0', hatCol: '#c8432a' }], ['binata', { top: '#e5508a' }], ['estud', { top: '#f2b733' }], ['lolaC', { top: '#e2453c' }]];
const X = (i, f, x, z, o = {}, y = 0) => { const [w, over] = EXTRAS[i % EXTRAS.length]; return V(w, f, x, z, { over, ...o }, i + 3, y); };
// passers-by on the street (they keep walking past): [extra, x0, x1, z, f0, f1, opts]
const passers = (f, list) => list.map(([i, x0, x1, z, f0, f1, o], k) => {
  if (f < f0 || f > f1 + 2) return null; const [w, over] = EXTRAS[i]; return WK(w, { expr: 'smile', look: x1 > x0 ? 1 : -1, over, squash: br(f, k), ...(o || {}) }, f, f0, f1, [x0, 0, z], [x1, 0, z], {}, 1 / 20);
});

const SHOTS = [
  // ===== 1. HOOK "Alam n'yo bang mas mura sa tingin natin ang ninety-nine pesos kaysa sa one hundred, kahit piso lang
  //          naman ang diperensya?" (0..193)
  { id: 'hook', a: 0, light: 'street', cinf: 6,
    comps: [
      [0, [0.5, 3.6, 8.4], [0, 1.6, 2.4], 48, 0, { mv: 0, push: 0.12, d: [0, -0.9, -1.0] }],   // down from the sky onto the two cards
      [60, ...C99, 46, 0, { cinf: 2.2, d: [0.15, 0, 0] }],                                   // P99 lights up on "ninety-nine"
      [108, ...C100, 46, 0, { cinf: 2.2, d: [-0.15, 0, 0] }],                                 // P100 on "one hundred"
      [143, [0.1, 1.6, 3.8], [0, 1.55, 2.55], 38, 0, { cinf: 1.2, push: 0.06 }],             // the one peso spins between them
    ],
    act: (f) => [
      V('mercy', f, -0.2, -1.35, { expr: 'bored', R: 'hip', look: 1 }),
      ...passers(f, [[1, -3.2, 3.2, 1.0, 0, 150], [2, 3.0, -3.0, 0.7, 20, 190], [3, -3.0, 2.6, 3.6, 70, 190]]),
    ],
    world: (f) => ({ flip: 0, nines: 1, giants: 1, lit: [ramp(f, 60, 70), ramp(f, 110, 120)], coin: popAt(f, 140, { dur: 10, over: 0.2 }),
      coinSpin: f < 140 ? 0 : 8 * Math.PI * (1 - (1 - ramp(f, 140, 186)) ** 2) }),
    fx: (f) => ({ glints: [...(IN(f, 63, 85) ? glints(f, 63, [-0.88, 1.62, 2.5], 0.45, 4, 0.12) : []), ...(IN(f, 186, 194) ? glints(f, 186, [0, 1.55, 2.6], 0.2, 3, 0.08) : [])] }),
  },

  // ===== 2. "Sa ukay-ukay ni Aling Mercy, one hundred pesos ang bawat damit, pero halos walang bumibili." (194..376)
  { id: 'stall', a: 194, light: 'street', cinf: 7,
    comps: [
      [194, [0.3, 4.0, 5.8], [0, 1.4, -1.2], 50, 0, { d: [0, -1.5, -0.3] }],                  // crane down over the tarp
      [247, [-0.55, 1.55, 1.9], [-0.55, 1.3, -0.4], 44, 0, { cinf: 2, d: [0.35, 0, 0] }],      // P100 on every card
      [313, [2.4, 1.6, 5.0], [0.3, 1.3, -0.4], 46, 0, { d: [-1.2, 0, 0] }],                    // they walk past; nobody buys
    ],
    act: (f) => [
      V('mercy', f, -0.2, -1.35, { expr: f < 247 ? 'beam' : f < 330 ? 'smile' : 'hot', emoK: ramp(f, 330, 350), L: IN(f, 232, 262) ? 'wave' : 'hang', R: f < 330 ? 'hang' : 'hip', look: 1, fx: f >= 330 ? ['sweat'] : [] }, 0, hop(f, 236, 0.08, 12)),
      f >= 300 ? (f < 352 ? V('lolaC', f, 0.35, 0.35, { expr: f < 338 ? 'smile' : 'disgust', emoK: ramp(f, 338, 350), L: 'hang', R: f < 338 ? 'reach' : 'hang', look: -1 }, 2)
        : WK('lolaC', { expr: 'disgust', emoK: 1, look: 1 }, f, 352, 400, [0.35, 0, 0.35], [2.8, 0, 0.6], {}, 1 / 20)) : null,   // reads P100, pulls a face, walks off
      ...passers(f, [[1, -3.0, 3.6, 1.1, 200, 300], [3, 3.4, -3.4, 2.4, 230, 340], [4, -3.4, 3.4, 1.4, 310, 376], [7, 3.6, -3.0, 2.9, 320, 376], [5, -3.6, 1.2, 3.6, 300, 376]]),
    ],
    world: () => ({ flip: 0, nines: 1 }),
  },

  // ===== 3. "Kaya isang gabi, kinuha niya ang marker, at isa-isa niyang pinalitan ang mga presyo. Ninety-nine pesos na
  //          lahat." (377..594)
  { id: 'night', a: 377, in: 'dip', light: 'night', cinf: 6,
    comps: [
      [377, [1.0, 2.0, 5.4], [0, 1.5, -0.7], 46, 0, { push: 0.08, d: [-0.3, 0, 0] }],          // the stall at night under the bulb
      [425, ...MERCY_CU, 40, 0, { cinf: 2, push: 0.06 }],                                       // the marker, cap off on "marker"
      [469, [-1.7, 1.45, 1.1], [-0.5, 1.33, -0.25], 42, 0, { cinf: 2.2, d: [1.5, 0.05, 0.2] }],  // along the table: the cards flip
      [537, [0.6, 1.85, 0.6], [1.3, 1.9, -1.62], 44, 0, { cinf: 2, push: 0.05 }],              // the last card on "lahat"
    ],
    act: (f) => {
      const mx = f < 469 ? -0.3 : f < 537 ? lerp(-0.95, 0.55, smooth(ramp(f, 472, 528))) : 0.95;
      return [
        CH('mercy', { expr: f < 425 ? 'think' : f < 537 ? 'sly2' : f < 576 ? 'smug2' : 'proud', L: 'hang', R: f < 438 ? 'hang' : f < 537 ? 'holdUp' : f < 576 ? 'up' : 'thumb', propR: IN(f, 438, 576) ? 'marker' : undefined,
          look: 1, squash: br(f), headTilt: sw(f, 0, 3), walk: IN(f, 472, 528) ? walkAt(f, 1 / 20) : undefined }, [mx, 0, f < 537 ? -1.35 : -1.3]),
        f < 469 ? V('kaye', f, 1.1, 0.4, { expr: 'bored', L: 'hang', R: 'holdUp', propR: 'phone', look: 1 }, 2) : null,
      ];
    },
    world: (f) => ({ night: 1, nines: 1, flip: f < 537 ? 0.85 * ramp(f, 472, 530) : 0.85 + 0.075 * ramp(f, 562, 575) }),
    fx: (f) => ({ glints: IN(f, 575, 600) ? glints(f, 575, [1.5, 2.02, -1.55], 0.2, 4, 0.1) : [] }),
  },

  // ===== 4. 'Natawa ang anak niyang si Kaye. "Ma, piso lang 'yan! Sino naman ang maloloko diyan?"' (595..753)
  { id: 'kaye', a: 595, light: 'night', cinf: 4,
    comps: [
      [595, [1.5, 1.55, 2.5], [0.75, 1.45, 0.4], 42, 0, { cinf: 2.5, push: 0.06, d: [-0.15, 0, 0] }],   // she laughs
      [643, [0.35, 1.55, 1.75], [0.75, 1.5, 0.4], 38, 0, { cinf: 1.5, push: 0.05 }],                     // "Ma, piso lang 'yan!"
      [701, [0.45, 1.6, 2.7], [0.15, 1.45, -0.6], 46, 0, { cinf: 3, d: [0.15, 0, 0] }],                   // the two of them: Mercy only smiles
    ],
    act: (f) => [
      V('kaye', f, 0.75, 0.4, { expr: f < 643 ? 'laugh' : f < 701 ? 'smug2' : 'laugh', L: f < 643 ? 'clutch' : 'hip', R: IN(f, 643, 735) ? 'point' : 'hang', look: -1, talk: tk(f, 643, 750), squash: f < 643 || f > 735 ? laughSq(f) : br(f) }, 0, hop(f, 600, 0.06, 10)),
      V('mercy', f, -0.2, -1.35, { expr: f < 701 ? 'deadpan' : 'sly2', L: 'hang', R: f < 701 ? 'hang' : 'holdUp', propR: f < 701 ? undefined : 'card99', look: 1 }, 1),
    ],
    world: () => ({ night: 1, nines: 1, flip: 1 }),
  },

  // ===== 5. "Pero kinabukasan, dinumog ng tao ang puwesto nila." (754..863)
  { id: 'crowd', a: 754, in: 'xf', light: 'street', cinf: 6,
    comps: [
      [754, [1.4, 3.8, 7.6], [0, 1.0, -0.6], 50, 0, { push: 0.06 }],                          // morning: they start coming
      [784, [0.5, 3.2, 3.0], [0, 0.9, -0.7], 50, 0, { cinf: 3 }],                              // "dinumog": high over the crowd
      [828, [0.2, 2.4, 1.4], [0.15, 1.45, -1.3], 44, 0, { cinf: 2.5, push: 0.05 }],            // Mercy proud, Kaye can't believe it
    ],
    act: (f) => {
      const rush = f >= 790, out = [];
      for (let i = 0; i < 10; i++) {
        const tx = -1.05 + (i % 5) * 0.52, tz = i < 5 ? 0.25 : 0.75, sx = (i % 2 ? 1 : -1) * (3.2 + (i % 3) * 0.6), sz = 1.2 + (i % 4) * 0.7;
        const f0 = 758 + i * 3, f1 = f0 + 30;
        if (f < f1) out.push(f < f0 ? null : WK(EXTRAS[i][0], { expr: 'gasp', look: tx > sx ? 1 : -1, over: EXTRAS[i][1] }, f, f0, f1, [sx, 0, sz], [tx, 0, tz], {}, 1 / 16));
        else out.push(X(i, f, tx + (rush ? Math.sin(f * 0.6 + i) * 0.05 : 0), tz, { expr: ['beam', 'gasp', 'laugh', 'beam', 'proud'][i % 5], L: i % 2 ? 'grab' : 'reach', R: i % 3 ? 'holdUp' : 'reach', propR: i % 3 ? 'shirt' : undefined, look: -1 + 2 * (i % 2), lean: -6, squash: laughSq(f, i) }));
      }
      out.push(V('mercy', f, -0.25, -1.35, { expr: f < 828 ? 'gasp' : 'proud', L: f < 828 ? 'hang' : 'hip', R: f < 828 ? 'reach' : 'thumb', look: 1 }, 1, hop(f, 834, 0.08, 12)));
      out.push(V('kaye', f, 0.6, -1.3, { expr: 'shock', L: 'hang', R: f >= 840 ? 'facepalm' : 'hang', look: -1, fx: f >= 840 ? ['sweat'] : [] }, 2));
      return out;
    },
    world: (f) => ({ nines: 1, flip: 1, flies: Array.from({ length: 10 }, (_, i) => fly(f, 812 + i * 4, 18, [-0.8 + (i % 5) * 0.4, 0.95, -0.7], [-1.2 + (i % 5) * 0.6, 0.9, 0.9 + (i % 2) * 0.4], 0.9, 1)) }),
    fx: (f) => ({ puffs: dust(f, 796, [0, 0.1, 0.4], 3) }),
  },

  // ===== 6. "Ang sikreto, nasa paraan ng pagbasa natin. Binabasa natin ang numero mula sa kaliwa, at bago pa natin
  //          matapos basahin, may desisyon na ang utak natin." (864..1181) the reading stage at dusk
  { id: 'stage', a: 864, in: 'dip', light: 'dim', cinf: 12,
    comps: [
      [864, [0.1, 0.8, 5.8], [0, 1.7, 2.4], 50, 0, { d: [0, 0.6, 0] }],                         // low: the giant cards rise
      [899, [0.2, 2.3, 8.4], [0, 2.2, 2.2], 56, 0, { push: 0.05, d: [0.3, 0, 0] }],             // the eye opens over them
      [971, [-0.4, 1.9, 6.0], [0, 1.8, 2.3], 50, 0, { d: [0.5, 0, 0] }],                        // we read numbers...
      [1010, [-1.2, 1.4, 4.8], [-1.0, 1.1, 2.8], 46, 0, { cinf: 3, d: [2.0, 0, 0] }],           // ...from the left (ride the arrow)
      [1048, [-0.45, 2.2, 4.5], [-0.6, 2.0, 2.3], 46, 0, { cinf: 3, push: 0.05 }],              // before the eye gets to the end
      [1110, [-0.7, 1.65, 3.8], [-0.8, 1.58, 2.45], 44, 0, { cinf: 2, push: 0.08, d: [0.22, 0, 0] }],            // DESIDIDO slams on "desisyon"
    ],
    world: (f) => ({ flip: 1, nines: 1, giants: ramp(f, 866, 892), eyeOn: f >= 899 ? 1 : 0,
      eye: f < 980 ? -1 : f < 1048 ? -1 + 2 * smooth(ramp(f, 990, 1045)) : -1 + 1.2 * smooth(ramp(f, 1052, 1126)) + (f > 1126 ? 0.12 * Math.sin((f - 1126) * 0.13) : 0),
      arrow: smooth(ramp(f, 1000, 1045)), stamp: f >= 1129 ? clamp((f - 1129) / 5) : 0 }),
    fx: (f) => ({ puffs: [...dust(f, 880, [-0.88, 0.1, 2.6], 4), ...dust(f, 886, [0.88, 0.1, 2.6], 5), ...(f >= 896 ? motes(f) : [])] }),
  },

  // ===== 7. "Pag ninety-nine, ang unang nakikita ng mata, 'yong nine. Kaya ang dating sa utak, nineties pa lang.
  //          Pero pag one hundred, ang unang nakikita, 'yong one. Kaya ang dating, isandaan na. Mahal na.
  //          Left-digit effect ang tawag d'yan ng mga eksperto." (1182..1669)
  { id: 'digits', a: 1182, light: 'dim', cinf: 12,
    comps: [
      [1182, ...EYE99, 50, 0, { cinf: 4, d: [-0.2, 0, 0] }],                                     // the eye goes to P99
      [1240, [-0.86, 1.62, 3.45], [-0.9, 1.6, 2.4], 40, 0, { cinf: 1.5, push: 0.08, d: [-0.18, 0, 0] }],          // the 9 lights up on "nine"
      [1290, [-0.5, 2.1, 4.9], [-0.75, 2.0, 2.4], 46, 0, { cinf: 3, push: -0.07, d: [0.4, 0, 0] }],              // "ang dating sa utak"
      [1335, [-0.7, 2.25, 4.1], [-0.85, 2.2, 2.45], 44, 0, { cinf: 2, push: 0.05, d: [-0.3, 0, 0] }],            // NINETIES PA LANG!
      [1376, ...EYE100, 50, 0, { cinf: 4, d: [0.2, 0, 0] }],                                     // whip to P100
      [1430, [0.68, 1.62, 3.45], [0.67, 1.6, 2.4], 40, 0, { cinf: 1.5, push: 0.08, d: [0.18, 0, 0] }],           // the 1 lights up red on "one"
      [1481, [1.5, 1.9, 5.0], [0.88, 1.9, 2.4], 46, 0, { cinf: 3, d: [-0.3, 0, 0] }],           // "isandaan na"
      [1525, [1.2, 2.1, 5.8], [0.88, 2.2, 2.4], 50, 0, { cinf: 3 }],                             // the weight MAHAL lands on "Mahal"
      [1569, [0, 1.5, 6.6], [0, 1.45, 2.4], 50, 0, { cinf: 4, push: 0.06 }],                    // LEFT-DIGIT EFFECT
      [1620, [-0.6, 1.1, 4.4], [0, 1.1, 2.6], 46, 0, { cinf: 3, d: [1.2, 0, 0] }],              // along the label
    ],
    world: (f) => ({ flip: 1, nines: 1, giants: 1, eyeOn: 1, arrow: 1, stamp: 0,
      eye: f < 1376 ? -0.9 + 0.1 * Math.sin((f - 1182) * 0.13) : f < 1569 ? -1 + 1.9 * smooth(ramp(f, 1380, 1396)) - 0.1 * Math.sin((f - 1396) * 0.13) * ramp(f, 1396, 1410) : Math.cos((f - 1569) * 0.06),
      lit: [smooth(ramp(f, 1266, 1290)), smooth(ramp(f, 1458, 1480))], tag90: popAt(f, 1339, { dur: 10, over: 0.2 }),
      weight: f < 1535 ? 0 : ramp(f, 1535, 1549), wt1: ramp(f, 1549, 1575), label: popAt(f, 1569, { dur: 12, over: 0.15 }) }),
    fx: (f) => ({ puffs: [...dust(f, 1549, [0.88, 2.15, 2.6], 7), ...motes(f)], glints: [...(IN(f, 1279, 1300) ? glints(f, 1279, [-0.9, 1.62, 2.5], 0.3, 4, 0.1) : []), ...(IN(f, 1339, 1360) ? glints(f, 1339, [-0.88, 2.45, 2.6], 0.4, 4, 0.1) : [])] }),
  },

  // ===== 8. "May mga mananaliksik pang nag-eksperimento sa totoong tindahan, at sa lahat ng tatlong pagsubok nila,
  //          mas mabenta ang presyong nagtatapos sa nine." (1670..1941)
  { id: 'tests', a: 1670, in: 'dip', light: 'street', cinf: 6,
    comps: [
      [1670, [-1.0, 2.2, 7.4], [0, 1.2, 0], 52, 0, { d: [1.2, 0, 0] }],                         // real stores, real shoppers
      [1718, [0, 1.5, 9.1], [0, 1.15, 2.9], 52, 0, { d: [0.4, 0, 0] }],                          // three tests pop up
      [1764, [-1.9, 1.25, 4.6], [-1.15, 1.1, 2.9], 44, 0, { cinf: 3, d: [2.3, 0, 0] }],           // past the boards
      [1812, [0, 1.5, 9.1], [0, 1.15, 2.9], 52, 0, { push: 0.05 }],                           // "tatlong pagsubok"
      [1850, [-0.3, 1.3, 8.2], [0, 1.15, 2.9], 52, 0, { d: [0.5, 0, 0] }],                       // the 9 bars shoot up
      [1895, [0.22, 1.1, 4.1], [0.15, 1.0, 2.95], 40, 0, { cinf: 2, push: 0.05 }],                // MAY 9 wins on "nine"
    ],
    act: (f) => [
      ...(f < 1718 ? [X(0, f, -4.2, 0.3, { expr: 'beam', R: 'reach', look: 1 }), X(2, f, 4.9, 0.3, { expr: 'smile', R: 'reach', look: -1 }), X(4, f, -0.4, 0.3, { expr: 'beam', R: 'holdUp', propR: 'shirt', look: 1 }),
        V('mercy', f, -0.2, -1.35, { expr: 'proud', R: 'thumb', look: 1 })] : []),
      ...passers(f, [[1, -4.0, 4.0, 4.4, 1670, 1780], [6, 4.0, -4.0, 1.2, 1700, 1830], [8, -4.0, 4.0, 4.6, 1840, 1941]]),
    ],
    world: (f) => ({ flip: 1, nines: 1, boards: [popAt(f, 1718, { dur: 10 }), popAt(f, 1728, { dur: 10 }), popAt(f, 1738, { dur: 10 })],
      bars: [ramp(f, 1860, 1885), ramp(f, 1866, 1891), ramp(f, 1872, 1897)] }),
    fx: (f) => ({ glints: IN(f, 1926, 1945) ? glints(f, 1926, [0.22, 1.25, 3.0], 0.15, 4, 0.08) : [] }),
  },

  // ===== 9. "Kaya pala kahit saan ka tumingin, may nine. Four ninety-nine. Nineteen ninety-nine." (1942..2115)
  { id: 'nines', a: 1942, light: 'street', cinf: 8,
    comps: [
      [1942, [0, 2.6, 9.0], [0, 1.3, -1.0], 50, 0, { d: [-0.8, 0, 0] }],                       // down the street
      [1985, [0.4, 1.6, 1.9], [0, 1.45, -1.0], 44, 0, { cinf: 2.5, push: 0.05 }],               // Mercy's P99s on "may nine"
      [2023, [-4.6, 1.5, 2.6], [-3.45, 1.25, -0.3], 44, 0, { cinf: 2.5, push: 0.05 }],           // P499 at the shoe stall
      [2064, [4.2, 1.5, 2.6], [5.35, 1.3, -0.3], 44, 0, { cinf: 2.5, push: 0.05 }],            // P1,999 at the housewares
    ],
    act: (f) => [
      V('mercy', f, -0.2, -1.35, { expr: f < 2005 ? 'smile' : 'proud', R: f < 2005 ? 'hang' : 'thumb', look: 1 }, 0, hop(f, 2010, 0.06, 10)),
      X(2, f, -3.1, 0.15, { expr: f < 2030 ? 'smile' : 'gasp', R: f < 2030 ? 'hang' : 'point', look: -1 }),
      X(4, f, 5.7, 0.2, { expr: f < 2071 ? 'smile' : 'beam', R: f < 2071 ? 'hang' : 'point', look: -1 }),
      ...passers(f, [[0, -4.0, 4.0, 2.2, 1942, 2030], [7, 4.0, -4.0, 3.6, 1950, 2050]]),
    ],
    world: (f) => ({ flip: 1, nines: [f < 2023 ? 1 : popAt(f, 2023, { dur: 10, over: 0.25 }), f < 2064 ? 1 : popAt(f, 2064, { dur: 10, over: 0.25 })] }),
    fx: (f) => ({ glints: [...(IN(f, 2030, 2050) ? glints(f, 2030, [-3.7, 1.25, -0.35], 0.3, 4, 0.1) : []), ...(IN(f, 2071, 2092) ? glints(f, 2071, [5.0, 1.3, -0.35], 0.3, 4, 0.1) : [])] }),
  },

  // ===== 10. "Si Kaye, tawa pa rin nang tawa. Hindi raw siya kailanman maloloko ng ganyan. Ilang buwan siyang nag-ipon
  //           para sa bagong cellphone." (2116..2350)
  { id: 'kaye2', a: 2116, light: 'street', cinf: 4,
    comps: [
      [2116, [2.2, 1.45, 2.5], [1.3, 1.35, 0.3], 44, 0, { cinf: 2.5, d: [-0.3, 0, 0] }],        // still laughing
      [2184, [0.95, 1.55, 2.0], [1.25, 1.5, 0.35], 40, 0, { cinf: 1.5, push: 0.06 }],           // arms crossed: never me
      [2226, [0.6, 1.6, 0.6], [-0.1, 1.5, -1.35], 42, 0, { cinf: 2, d: [0.15, 0, 0] }],          // Mercy only smiles
      [2264, [1.55, 1.0, 1.4], [1.7, 0.98, -0.05], 48, 0, { cinf: 1.5, d: [0.1, 0, 0] }],      // months of coins in the jar
      [2300, [0.95, 1.5, 1.9], [1.2, 1.45, 0.3], 42, 0, { cinf: 2, d: [0.25, 0, 0] }],          // dreaming of the new phone
    ],
    act: (f) => [
      CH('kaye', { expr: f < 2184 ? 'laugh' : f < 2264 ? 'smug2' : f < 2300 ? 'smile' : 'sweet', L: f < 2184 ? 'clutch' : f < 2264 ? 'cross' : 'hang', R: f < 2184 ? 'point' : f < 2264 ? 'cross' : f < 2300 ? 'reach' : 'holdUp',
        propR: IN(f, 2264, 2300) ? 'piso' : f >= 2300 ? 'phone' : undefined, look: f < 2264 ? -1 : 1, talk: tk(f, 2184, 2255), squash: f < 2184 ? laughSq(f) : br(f), headTilt: sw(f, 0, 3),
        fx: f >= 2312 ? ['sparkle'] : [] }, f < 2264 ? KAYE_STALL : [1.3, 0, 0.3]),
      V('mercy', f, -0.2, -1.35, { expr: f < 2226 ? 'smile' : 'sly2', R: f < 2226 ? 'hang' : 'chin', look: 1 }, 1),
      ...passers(f, [[3, -3.4, 3.4, 2.4, 2116, 2200], [8, 3.6, -3.0, 3.0, 2150, 2264]]),
    ],
    world: (f) => ({ flip: 1, nines: 1, jar: 0.1 + 0.85 * ramp(f, 2266, 2346), month: 4.99 * ramp(f, 2266, 2346),
      flies: Array.from({ length: 9 }, (_, i) => fly(f, 2276 + i * 8, 7, [1.42, 0.95, 0.15], [1.6, 0.68, -0.25], 0.12, 0)) }),
  },

  // ===== 11. "Pagdating niya sa mall, may nakita siyang naka-sale: nine thousand nine hundred ninety-nine. "Uy! Wala pang
  //           ten thousand!" At binili niya agad." (2351..2611)
  { id: 'mall', a: 2351, in: 'xf', light: 'mall', cinf: 6,
    comps: [
      [2351, [B + 2.6, 2.3, 7.4], [B, 1.3, 0.5], 50, 0, { d: [-1.0, 0, 0] }],                   // into the mall
      [2387, [B + 0.4, 1.5, 3.0], [B - 0.5, 1.45, 1.2], 44, 0, { cinf: 3, d: [-0.2, 0, 0] }],   // she stops
      [2429, [B - 1.1, 1.62, 3.35], [B - 1.25, 1.55, 0.75], 40, 0, { cinf: 1.5, push: 0.05 }],  // P9,999 spins in
      [2468, [B - 0.05, 1.5, 2.3], [B - 0.2, 1.48, 1.3], 40, 0, { cinf: 1.5, push: 0.05 }],     // her eyes
      [2507, [B + 0.6, 1.55, 3.0], [B - 0.5, 1.45, 1.1], 44, 0, { cinf: 3, d: [0.2, 0, 0] }],   // "Uy! Wala pang ten thousand!"
      [2572, [B + 1.5, 1.75, 2.9], [B + 0.1, 1.15, 0.2], 46, 0, { cinf: 3 }],                    // cash down, the box: "agad"
    ],
    act: (f) => [
      f < 2572 ? WK('kaye', { expr: f < 2400 ? 'smile' : f < 2507 ? 'gasp' : 'beam', L: f < 2507 ? 'hang' : 'cheer', R: f < 2507 ? 'hang' : 'point', look: -1, talk: tk(f, 2507, 2568),
        fx: f >= 2440 ? ['sparkle'] : [], squash: f >= 2507 ? laughSq(f) : br(f) }, f, 2351, 2400, [B + 2.2, 0, 3.0], [B - 0.2, 0, 1.3], {}, 1 / 20)
        : WK('kaye', { expr: 'beam', L: 'hang', R: f < 2583 ? 'reach' : f < 2602 ? 'hang' : 'holdUp', propR: f < 2583 ? 'cash' : f >= 2602 ? 'phoneBox' : undefined, look: 1, squash: br(f) }, f, 2572, 2582, [B - 0.2, 0, 1.3], [B + 0.2, 0, 0.85], {}, 1 / 16),
      V('joy', f, B + 0.35, -0.75, { expr: f < 2583 ? 'smile' : 'sweet', R: IN(f, 2585, 2602) ? 'reach' : 'hang', propR: IN(f, 2585, 2602) ? 'phoneBox' : undefined, look: -1 }, 1),
      ...passers(f, [[1, B - 4.0, B + 4.0, 3.6, 2351, 2440], [2, B + 4.0, B - 4.0, 2.4, 2360, 2470], [4, B - 4.0, B + 4.0, 4.2, 2420, 2560], [7, B + 4.0, B - 3.5, 3.4, 2500, 2612]]),
    ],
    world: (f) => ({ big: f < 2429 ? 0 : popAt(f, 2429, { dur: 14, over: 0.2 }), bigSpin: f < 2429 ? 0 : (1 - smooth(ramp(f, 2429, 2447))) * Math.PI * 4, cash: f >= 2583 }),
    fx: (f) => ({ glints: [...(IN(f, 2447, 2470) ? glints(f, 2447, [B - 1.25, 1.6, 0.85], 0.4, 5, 0.12) : []), ...(IN(f, 2602, 2620) ? glints(f, 2602, [B + 0.3, 1.3, 0.9], 0.2, 3, 0.1) : [])] }),
  },

  // ===== 12. 'Paglingon niya, nandoon pala ang nanay niya, nakangiti. "Sino ulit ang hindi maloloko?"' and the end:
  //           "Kaya sa susunod na makakita ka ng ninety-nine, tandaan mo: piso lang ang natipid mo. Pero ang utak mo,
  //           nineties ang nabasa." (2612..end)
  { id: 'caught', a: 2612, light: 'mall', cinf: 5,
    comps: [
      [2612, [B - 0.05, 1.6, 3.4], [B - 0.15, 1.45, 1.0], 42, 0, { cinf: 2.5, d: [-0.15, 0, 0] }],  // she turns...
      [2650, [B - 0.25, 1.55, 2.4], [B - 0.5, 1.5, 1.3], 40, 0, { cinf: 1.5, push: 0.06 }],     // ...her mother, smiling
      [2722, [B + 0.5, 1.6, 3.3], [B - 0.15, 1.45, 1.0], 46, 0, { cinf: 3, push: 0.06 }],        // "Sino ulit ang hindi maloloko?"
      [2777, [B + 1.2, 2.0, 4.4], [B - 0.3, 1.4, 0.8], 48, 0, { cinf: 4, push: -0.06 }],        // both laugh
      [2820, [B + 1.0, 2.2, 3.2], [B - 1.5, 1.9, -4.4], 52, 0, { cinf: 6, d: [-1.2, 0, 0] }],   // every 9 in the mall glows
      [2858, [B + 0.75, 1.5, 2.3], [B + 0.15, 1.3, 0.4], 42, 0, { cinf: 2.5 }],                  // one peso of change
      [2900, [B + 0.45, 1.35, 2.4], [B + 0.2, 1.25, 0.85], 42, 0, { cinf: 1.5, push: 0.05 }],    // the peso she saved
      [2936, [B + 0.3, 1.7, 3.6], [B - 0.4, 1.4, 0.8], 48, 0, { cinf: 4, d: [0.3, 0, 0] }],     // "nineties ang nabasa"
      [2990, [B + 0.5, 3.4, 5.8], [B - 0.2, 1.2, 0.2], 52, 0, { d: [0, 0.8, 0.6] }],            // crane up over the kiosk
      [3045, [B + 0.2, 4.0, 7.8], [B, 1.2, -0.5], 54, 0, { push: -0.06, d: [-0.4, 0, 0] }],     // the end
    ],
    act: (f) => {
      const turned = f >= 2620, end = f >= 2777;
      return [
        V('kaye', f, B + 0.2, 0.85, { expr: !turned ? 'beam' : f < 2745 ? 'scared' : f < 2777 ? 'embarrassed' : f < 2858 ? 'laugh' : f < 2936 ? 'awkward' : 'laugh',
          emoK: f < 2745 ? ramp(f, 2620, 2634) : ramp(f, 2745, 2762), L: f < 2777 ? 'hang' : f < 2858 ? 'facepalm' : 'hang', R: f < 2777 ? 'holdUp' : f < 2884 ? 'hang' : 'holdUp',
          propR: f < 2777 ? 'phoneBox' : f >= 2884 ? 'piso' : undefined, look: turned ? -1 : 1, fx: IN(f, 2620, 2745) ? ['sweats'] : IN(f, 2745, 2858) ? ['blush', 'sweat'] : f >= 2884 && f < 2936 ? ['sweat'] : [],
          squash: (f >= 2777 && f < 2858) || f >= 2936 ? laughSq(f) : br(f) }, 0, hop(f, 2617, 0.1, 10)),
        V('mercy', f, B - 0.5, 1.3, { expr: f < 2722 ? 'sly2' : f < 2777 ? 'smug2' : 'laugh', L: 'hang', R: IN(f, 2722, 2777) ? 'point' : f >= 2777 ? 'clutch' : 'hip', look: f < 2722 ? 1 : -1,
          talk: tk(f, 2722, 2771), squash: end ? laughSq(f, 2) : br(f, 2) }, 2),
        V('joy', f, B + 0.35, -0.75, { expr: f < 2858 ? 'smile' : 'sweet', R: IN(f, 2862, 2884) ? 'reach' : 'hang', propR: IN(f, 2862, 2878) ? 'piso' : undefined, look: -1 }, 1),
        ...passers(f, [[0, B - 4.0, B + 4.0, 3.6, 2700, 2800], [5, B + 4.0, B - 4.0, 2.6, 2780, 2900], [3, B - 4.0, B + 4.0, -2.2, 2820, 2900], [9, B + 4.0, B - 4.0, 3.0, 2950, 3100], [2, B - 4.5, B + 3.5, 4.0, 2990, 3100]]),
      ];
    },
    world: (f) => ({ cash: f >= 2583, mall9: f < 2975 ? ramp(f, 2826, 2858) : ramp(f, 2975, 3010),
      flies: f >= 2872 && f < 2885 ? [fly(f, 2884, 12, [B + 0.35, 1.25, -0.55], [B + 0.25, 1.2, 0.85], 0.3, 0)] : [] }),
    fx: (f) => ({ glints: [...(IN(f, 2835, 2858) ? glints(f, 2835, [B - 1.25, 1.6, 0.85], 0.4, 5, 0.12) : []), ...(IN(f, 2884, 2905) ? glints(f, 2884, [B + 0.25, 1.25, 0.9], 0.15, 3, 0.08) : []),
      ...(IN(f, 2975, 3000) ? glints(f, 2975, [B - 1.25, 1.6, 0.85], 0.5, 5, 0.14) : [])] }),
  },
];

const KICKS = [[798, 0.25], [1549, 0.2], [2602, 0.2]];   // wides and mediums only
const TINT = { street: '#ffffff', night: '#e6e8fa', dim: '#f1eef8', mall: '#f8faff' };
const F = flight(SHOTS, TOTAL, KICKS, [], THEME);
export { SHOTS };
export const shotAt = F.shotAt;
export const camAt = F.camAt;
export const dofAt = F.dofAt;
export const dofOf = F.dofOf;
export const lightFor = (S, f) => (S.lightAt ? S.lightAt(f) : lightOf(S));
export const worldAt = (f) => { const S = shotAt(f); return { wind: 2.0, ...(S.world ? S.world(f) : {}) }; };
export const fxAt = (f) => { const S = shotAt(f); return S.fx ? S.fx(f) : {}; };
export const actorsAt = (f, T) => { setT(T, f); const S = shotAt(f), tint = TINT[S.light] || '#ffffff'; return (S.act ? S.act(f) : []).filter(Boolean).map((a) => ({ tint, ...a })); };
export const worldFor = (S, f) => ({ wind: 2.0, ...(S.world ? S.world(f) : {}) });
export const fxFor = (S, f) => (S.fx ? S.fx(f) : {});
export const actorsFor = (S, f, T) => { setT(T, f); const tint = TINT[S.light] || '#ffffff'; return (S.act ? S.act(f) : []).filter(Boolean).map((a) => ({ tint, ...a })); };
