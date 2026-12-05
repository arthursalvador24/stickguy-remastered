// The stickguy-remastered camera flight with a pacing profile per story theme (owner, 2026-12-05: "adjust the camera pacing
// and movements so it fits the type of theme: drama, horror, and what ifs - this is the current pacing").
// Copy into projects/<slug>/web/ and import it from story.js:  import { flight } from './flight.js';
//   const CAM = flight(SHOTS, TOTAL, KICKS, FLASH, THEME);      // THEME = 'whatif' | 'drama' | 'horror'
//
// A shot = { id, a, light, in: 'fly'|'dip'|'cut'|'xf', comps: [[at, pos, look, fov, roll, opts]] }. Each composition is
// brought in by an eased move (mv frames) from where the last one ended, then drifts (push-in, roll, fov) until the
// next one. The theme sets the defaults; any comp can still override them with opts.
//
// comp opts: mv (move frames) | push (drift toward look, <0 pulls back) | p2/l2 (drift end) | d/dl (drift offsets)
//   fov2 | roll2 | ease (eased drift) | focus/cinf (depth of field) |
//   snap: true   a scare: the move takes PACE.snap frames and kicks the camera (horror; a hard cut on purpose)
//   hold: true   a locked-off frame: no push, no roll swing, only the breath (horror: something in the background)
//   dutch: deg   a tilted frame held through the comp (dread, unease)
//   creep: k     horror push-in that speeds up slowly (k = how far, default the theme's push)
//   track: (f) => ({ pos, look })   follow a moving thing for the whole comp (the bullet down the street, the train
//                over the edge, the car chase): the camera rides the function; the move into the comp lands on
//                track(at + mv) and the next comp's move starts from track(end). fov/roll still drift as usual.
// Shot: in: 'dip' fades through black (time jumps, light changes); the dip length follows the theme.
//       in: 'xf' is his moving dissolve (his most common scene change): the last comp of the shot before keeps
//       drifting on while this shot fades in over PACE.xf frames. camAt returns C.xf = { t, from } while it runs;
//       the project's renderFrame draws both views and mixes them (scripts/xfade.md has the drop-in code).

export const PACE = {
  // The whatif pace (the kit's 19-video reference study; huwag-hamunin held framings 1.2-2.3 s, median 1.7): fast whip-in moves, steady drift.
  whatif: { gap: [1.0, 2.4], mv1: 18, mv: 14, push: 0.07, roll: 1.8, fov: -1.5, breath: 0.004, bf: 1.0, ease: false,
            dip: 7, snap: 6, kick: 1.0, xf: 8 },
  // Drama (owner 2026-12-05: "do not move it as much like the reference channel ... copy the slow pacing movements
  // in camera of my skills anithur"): anithur's camera, measured in its story.ts files (tawag, sunod, piga, sumama,
  // lagusan): holds ~3 s (2.5-5), smootherstep glides of 30-38 frames, no roll, no handheld breath, no fov drift,
  // and every hold creeps in at a steady rate (distance x exp(-rate x frames); anithur 0.0008-0.0019, median ~0.0016;
  // 0.0012 here = ~10 % closer over a 3 s hold). Kicks only when a KICKS entry asks (a real shock).
  drama:  { gap: [2.5, 5.0], mv1: 40, mv: 34, push: 0.06, rate: 0.0012, roll: 0, fov: 0, breath: 0, bf: 0.7, ease: false,
            dip: 12, snap: 8, kick: 0.5, xf: 12 },
  // Horror: slow dread, then a spike. Long creeping push-ins (linear, never settling), a slower and heavier breath
  // (someone holding the camera, watching), slow 1-1.3 s glides, small tilt; scares snap in 5 frames with a kick.
  horror: { gap: [2.2, 4.8], mv1: 40, mv: 32, push: 0.11, roll: 0.9, fov: -2.5, breath: 0.006, bf: 0.45, ease: false,
            dip: 16, snap: 5, kick: 1.4, xf: 14 },
};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add3 = (a, b) => a.map((v, i) => v + b[i]), sub3 = (a, b) => a.map((v, i) => v - b[i]), mul3 = (a, k) => a.map((v) => v * k);

export function flight(SHOTS, TOTAL, KICKS = [], FLASH = [], theme = 'whatif') {
  const P = PACE[theme];
  if (!P) throw new Error(`flight: unknown theme "${theme}" (whatif | drama | horror)`);
  SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL - 1; });
  const C = [];
  SHOTS.forEach((s, si) => s.comps.forEach((c, ci) => C.push({ si, at: c[0], pos: c[1], look: c[2], fov: c[3] ?? 40,
    roll: c[4] ?? 0, o: c[5] || {}, first: ci === 0, mode: ci === 0 ? (s.in || 'fly') : 'fly' })));
  const kicks = KICKS.slice();
  C.forEach((c, i) => {
    const nx = C[i + 1], o = c.o; c.end = nx ? nx.at - 1 : TOTAL - 1;
    const push = o.hold ? 0 : (o.push ?? o.creep ?? (P.rate ? 1 - Math.exp(-P.rate * Math.max(0, c.end - c.at)) : P.push)), dir = sub3(c.look, c.pos);
    c.roll += o.dutch ?? 0;
    c.pos2 = o.p2 || add3(add3(c.pos, mul3(dir, push)), o.d || [0, 0, 0]);
    c.look2 = o.l2 || add3(c.look, o.dl || [0, 0, 0]);
    c.fov2 = o.fov2 ?? (o.hold ? c.fov : c.fov + P.fov);
    c.roll2 = o.roll2 ?? (o.hold || o.dutch ? c.roll : c.roll + (i % 2 ? P.roll : -P.roll));
    c.ease = o.ease ?? (o.creep ? 'in' : P.ease);
    c.mv = c.mode === 'fly' ? (o.mv ?? (o.snap ? P.snap : c.first ? P.mv1 : P.mv)) : 0;
    if (o.track) {
      const a = o.track(c.at + c.mv), b = o.track(c.end);
      c.pos = a.pos; c.look = a.look; c.pos2 = b.pos; c.look2 = b.look;
    }
    if (o.snap) kicks.push([c.at + c.mv, 0.5 * P.kick]);
  });
  const find = (f) => { let lo = 0; for (let i = 0; i < C.length; i++) if (C[i].at <= f) lo = i; return lo; };
  // where comp c's drift puts the camera at frame f (after its move-in)
  const drift = (c, f) => {
    const t0 = c.at + c.mv;
    const u = clamp((f - t0) / Math.max(1, c.end - t0));
    // 'in': never stops, gathers speed (creep) | 'soft': eased but never at rest (a still camera reads as dead
    // frames to the motion gate) | true: full ease, stops at both ends
    const e = c.ease === 'in' ? u * u * 0.6 + u * 0.4 : c.ease === 'soft' ? 0.5 * u + 0.5 * smooth(u) : c.ease ? smooth(u) : u;
    let pos, look;
    if (c.o.track) { const T = c.o.track(f); pos = T.pos; look = T.look; }
    else { pos = lerp3(c.pos, c.pos2, e); look = lerp3(c.look, c.look2, e); }
    return { pos, look, fov: lerp(c.fov, c.fov2, e), roll: lerp(c.roll, c.roll2, e) };
  };
  // handheld breath: the theme sets how much and how slow
  const breathe = (pos, look, f) => {
    const d = dist(pos, look) * P.breath, b = P.bf;
    return [look[0] + Math.sin(f * 0.071 * b) * d, look[1] + Math.sin(f * 0.053 * b + 1.3) * d, look[2] + Math.sin(f * 0.061 * b + 2.1) * d];
  };
  const camAt = (f) => {
    const i = find(f), c = C[i], p = C[i - 1];
    let pos, look, fov, roll;
    const t0 = c.at + c.mv;
    if (p && f < t0) {
      const t = smooth((f - c.at) / c.mv);
      pos = lerp3(p.pos2, c.pos, t); look = lerp3(p.look2, c.look, t); fov = lerp(p.fov2, c.fov, t); roll = lerp(p.roll2, c.roll, t);
    } else ({ pos, look, fov, roll } = drift(c, f));
    look = breathe(pos, look, f);
    for (const k of kicks) {
      const dd = f - k[0];
      if (dd >= 0 && dd < 8) { const s = (dd % 2 ? -1 : 1) * k[1] * (1 - dd / 8); look = [look[0] + s * 2, look[1] + s * 3, look[2] + s * 2]; roll += s * 18; }
    }
    const S = SHOTS[c.si]; let dark = 0;
    const nS = SHOTS[c.si + 1], h = P.dip;                         // dip through black at time jumps
    if (nS && nS.in === 'dip' && f > nS.a - h) dark = Math.max(dark, smooth((f - (nS.a - h)) / (h - 1)));
    if (S.in === 'dip' && f < S.a + h + 1) dark = Math.max(dark, 1 - smooth((f - S.a) / (h + 1)));
    if (S.dark) dark = Math.max(dark, S.dark(f));
    let flash = 0; for (const [ff, du, a] of FLASH) if (f >= ff && f < ff + du) flash = Math.max(flash, a * (1 - (f - ff) / du));
    const out = { pos, look, fov, roll, dark, flash, comp: c };
    // moving dissolve: the outgoing comp keeps going at the speed it ended with while this shot fades in
    if (c.first && c.mode === 'xf' && p && f < c.at + P.xf) {
      const A = drift(p, p.end), B = drift(p, p.end - 1), k = f - p.end;
      const go = (a, b) => (p.o.track ? null : a.map((v, j) => v + (v - b[j]) * k));
      const T = p.o.track ? p.o.track(f) : null;
      const fpos = T ? T.pos : go(A.pos, B.pos), flook = T ? T.look : go(A.look, B.look);
      out.xf = { t: smooth((f - c.at + 1) / (P.xf + 1)),
        from: { pos: fpos, look: breathe(fpos, flook, f), fov: A.fov + (A.fov - B.fov) * k, roll: A.roll + (A.roll - B.roll) * k,
          dark: 0, flash: 0, comp: p, shot: SHOTS[p.si] } };
    }
    return out;
  };
  const shotAt = (f) => { let s = SHOTS[0]; for (const x of SHOTS) if (x.a <= f) s = x; return s; };
  // depth of field for any camera state (camAt(f) or its C.xf.from)
  const dofOf = (C_) => {
    const c = C_.comp, S = SHOTS[c.si], fp = c.o.focus || C_.look;
    return { focus: dist(C_.pos, fp), cinf: c.o.cinf ?? S.cinf ?? (theme === 'whatif' ? 7 : 5), near: 1 };
  };
  const dofAt = (f) => dofOf(camAt(f));
  return { camAt, shotAt, dofAt, dofOf, comps: C, theme, pace: P };
}

/** Compositions held shorter or longer than the theme's gap (seconds). Used by pace_check.mjs. */
export function paceCheck(SHOTS, TOTAL, theme = 'whatif', FPS = 30) {
  const P = PACE[theme], at = [];
  SHOTS.forEach((s) => s.comps.forEach((c) => at.push({ f: c[0], shot: s.id, snap: !!(c[5] && c[5].snap) })));
  at.sort((a, b) => a.f - b.f);
  const holds = at.map((c, i) => ({ ...c, s: ((i + 1 < at.length ? at[i + 1].f : TOTAL) - c.f) / FPS }));
  const short = holds.filter((h) => h.s < P.gap[0] && !h.snap), long = holds.filter((h) => h.s > P.gap[1]);
  const mean = (TOTAL / FPS) / Math.max(1, holds.length);
  return { theme, gap: P.gap, comps: holds.length, mean, short, long };
}
