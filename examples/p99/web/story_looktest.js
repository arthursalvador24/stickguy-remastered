// p99 LOOK TEST (2026-12-05): five framings of the real sets and cast, to judge the look before the voice.
// The full story is written after the owner's yes and timed to the voice's word times.
import { clamp, ramp, lerp, lerp3, smooth, CH, talkAt, walkAt, setT, lightOf, mixLight, LIGHTS } from './common.js';
import { flight } from './flight.js';
import { puffs, pop } from './fx.js';

export const THEME = 'whatif';
export const FPS = 30;
export const TOTAL = 300;
const br = (f, ph = 0) => Math.sin(f * 0.11 + ph) * 0.012;
const sw = (f, ph = 0, k = 4) => Math.sin(f * 0.07 + ph) * k;
const mvp = (f, f0, f1, p0, p1) => lerp3(p0, p1, smooth((f - f0) / (f1 - f0)));
const WK = (who, o, f, f0, f1, p0, p1, ex = {}) => CH(who, f > f0 && f < f1 ? { ...o, walk: walkAt(f, 1 / 24, who.length * 0.2) } : o, mvp(f, f0, f1, p0, p1), ex);
const B = 60;   // the mall is set B (x = 60)

const SHOTS = [
  { id: 'stall', a: 0, light: 'street', cinf: 6,
    comps: [[0, [0.7, 1.7, 6.2], [0, 1.35, -0.6], 46, 0, { mv: 0, push: 0.08, d: [0.3, 0, 0.2] }]],
    act: (f) => [
      CH('mercy', { expr: 'deadpan', L: 'hang', R: 'hip', look: 1, headTilt: sw(f, 0, 3), squash: br(f) }, [0.05, 0, -1.35]),
      WK('obrero', { expr: 'deadpan', L: 'hang', R: 'hang', look: 1 }, f, 0, 60, [-1.0, 0, 3.1], [1.6, 0, 3.1]),
      WK('lolaC', { expr: 'unimpressed', L: 'hang', R: 'hang', look: -1 }, f, 8, 60, [1.5, 0, 2.3], [-0.6, 0, 2.3]),
    ],
    world: () => ({ flip: 0, nines: 1 }),
  },
  { id: 'night', a: 60, in: 'dip', light: 'night', cinf: 8,
    comps: [[60, [0.35, 1.6, 2.4], [-0.2, 1.3, -0.7], 46, 0, { push: 0.07 }]],
    act: (f) => [
      CH('mercy', { expr: 'scheme', L: 'hang', R: 'holdUp', propR: 'marker', look: 1, squash: br(f) }, [-0.3, 0, -1.35]),
      CH('kaye', { expr: 'yell', L: 'point', R: 'hang', look: -1, talk: talkAt(f), squash: br(f, 2) + Math.max(0, Math.sin(f * 0.5)) * 0.03 }, [0.55, 0, 0.6]),
    ],
    world: (f) => ({ night: 1, flip: clamp((f - 70) / 45), nines: 1 }),
  },
  { id: 'stage', a: 120, in: 'dip', light: 'dim', cinf: 12,
    comps: [[120, [0.2, 2.1, 8.6], [0, 2.15, 2.3], 57, 0, { push: 0.05 }]],
    world: (f) => ({ flip: 1, giants: clamp((f - 122) / 20), eyeOn: 1, eye: -1 + 2 * smooth(clamp((f - 140) / 22)), lit: [clamp((f - 150) / 8), 0], stamp: f >= 164 ? clamp((f - 164) / 5) : 0, nines: 1 }),
  },
  { id: 'mall', a: 180, in: 'dip', light: 'mall', cinf: 7,
    comps: [[180, [B + 0.6, 1.75, 5.6], [B - 0.4, 1.3, 0.2], 50, 0, { push: 0.07 }]],
    act: (f) => [
      CH('kaye', { expr: f < 205 ? 'gasp' : 'yell', L: 'hang', R: 'point', look: -1, talk: f > 205 ? talkAt(f) : 0, fx: ['sparkle'], squash: br(f) }, [B - 0.2, 0, 1.3]),
      CH('joy', { expr: 'sweet', L: 'hang', R: 'hold', look: -1, squash: br(f, 1) }, [B + 0.35, 0, -0.75]),
    ],
    world: () => ({ flip: 1 }),
  },
  { id: 'nines', a: 240, in: 'xf', light: 'street', cinf: 9,
    comps: [[240, [-5.6, 1.5, 3.4], [-4.5, 1.2, -0.6], 46, 0, { push: 0.04 }], [268, [4.0, 1.5, 3.4], [4.9, 1.25, -0.6], 46, 0, { push: 0.04 }]],
    world: (f) => ({ flip: 1, nines: f < 268 ? clamp((f - 244) / 14) * 0.5 : 0.5 + clamp((f - 272) / 14) * 0.5 }),
  },
];

const TINT = { street: '#ffffff', night: '#dfe3ff', dim: '#ece4f6', mall: '#f6f9ff' };
const F = flight(SHOTS, TOTAL, [], [], THEME);
export { SHOTS };
export const shotAt = F.shotAt;
export const camAt = F.camAt;
export const dofAt = F.dofAt;
export const dofOf = F.dofOf;
export const lightFor = (S, f) => (S.lightAt ? S.lightAt(f) : lightOf(S));
export const worldAt = (f) => { const S = shotAt(f); return { wind: 1.8, ...(S.world ? S.world(f) : {}) }; };
export const fxAt = (f) => { const S = shotAt(f); return S.fx ? S.fx(f) : {}; };
export const actorsAt = (f, T) => { setT(T, f); const S = shotAt(f), tint = TINT[S.light] || '#ffffff'; return (S.act ? S.act(f) : []).filter(Boolean).map((a) => ({ tint, ...a })); };
export const worldFor = (S, f) => ({ wind: 1.8, ...(S.world ? S.world(f) : {}) });
export const fxFor = (S, f) => (S.fx ? S.fx(f) : {});
export const actorsFor = (S, f, T) => { setT(T, f); const tint = TINT[S.light] || '#ffffff'; return (S.act ? S.act(f) : []).filter(Boolean).map((a) => ({ tint, ...a })); };
