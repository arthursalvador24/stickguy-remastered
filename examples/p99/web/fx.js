// Physics and FX timing for the stickguy-remastered engine, measured from the reference videos (2026-12-05 study,
// reference/four-video-study.md section 5). Every function takes the frame number and returns a state, so any
// frame renders on its own (the kit renders frames out of order). Units: metres, seconds, 30 fps.
// Copy into projects/<slug>/web/ and import what you need:  import { ballistic, topple, puffs } from './fx.js';
// These give positions, angles, sizes and alphas; the project's world code owns the meshes (3D toon geometry,
// never 2D stickers: rule D22b).

export const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** A thrown or dropped object (hat, tyre, coin, rock) with bounces on a flat floor.
 *  e = how much bounce is kept (0.3 dirt, 0.5 wood, 0.7 rubber); mu = sideways speed kept per bounce.
 *  Returns { pos, vel, bounces, rest }. A dropped coin: v0 [0,0,0]; a popped hat: v0 [0.6, 3.2, 0]. */
export function ballistic(f, f0, p0, v0, { g = 9.8, floor = 0, e = 0.35, mu = 0.6, maxB = 4 } = {}) {
  let t = Math.max(0, (f - f0) / FPS), p = [...p0], v = [...v0], b = 0;
  while (true) {
    // time until this arc meets the floor: p.y + v.y t - g t^2 / 2 = floor
    const A = -g / 2, B = v[1], C = p[1] - floor, disc = B * B - 4 * A * C;
    const tHit = disc < 0 ? Infinity : (-B - Math.sqrt(disc)) / (2 * A);
    if (t <= tHit || b >= maxB) {
      const tt = b >= maxB ? Math.min(t, Math.max(0, tHit)) : t;
      const pos = [p[0] + v[0] * tt, Math.max(floor, p[1] + v[1] * tt - (g / 2) * tt * tt), p[2] + v[2] * tt];
      return { pos, vel: [v[0], v[1] - g * tt, v[2]], bounces: b, rest: b >= maxB && t >= tHit };
    }
    p = [p[0] + v[0] * tHit, floor, p[2] + v[2] * tHit];
    v = [v[0] * mu, -(v[1] - g * tHit) * e, v[2] * mu];
    t -= tHit; b += 1;
    if (Math.abs(v[1]) < 0.25) b = maxB;          // too slow to bounce again: it slides to a stop where it is
  }
}

/** Something stiff falling over about its base (a man face-planting, a tree, a sign, a pole): a rod with gravity,
 *  slow at first and fast at the end, then a small rebound. His falls are snappier than real physics (a real man
 *  tipping from upright takes 1.3 s; the Western face-plant takes 0.4 s), so it starts already tipped (`start`, rad)
 *  with a push (`w0`, rad/s): the defaults land a 1.8 m man in 13 frames. A big tree: len 8, start 0.2, w0 0.5 (1.3 s).
 *  Returns { angle (rad, 0 = upright), landed, impact (frame of the hit) }. */
export function topple(f, f0, { len = 1.8, g = 9.8, start = 0.25, w0 = 2.0, end = Math.PI / 2, e = 0.12 } = {}) {
  const dt = 1 / 240, k = (3 * g) / (2 * len);
  let th = start, w = w0, t = 0, impact = null;
  const T = Math.max(0, (f - f0) / FPS);
  while (t < T) {
    w += k * Math.sin(th) * dt; th += w * dt; t += dt;
    if (th >= end) {
      if (impact === null) impact = f0 + t * FPS;
      if (w < 0.6) { th = end; w = 0; break; }
      th = end; w = -w * e;                         // rebound
    }
  }
  return { angle: Math.min(th, end), landed: impact !== null, impact };
}

/** Leaf, paper, banknote or feather: drifts down while swinging side to side and rocking.
 *  Returns { pos, rot: [rx, ry, rz], landed }. */
export function flutter(f, f0, p0, { vt = 0.55, amp = 0.35, w = 2.6, seed = 1, floor = 0 } = {}) {
  const r = rng(seed), ph = r() * 6.28, dir = r() * 6.28, t = Math.max(0, (f - f0) / FPS);
  const y = p0[1] - vt * t, landed = y <= floor, tt = landed ? (p0[1] - floor) / vt : t;
  const s = Math.sin(w * tt + ph);
  return {
    pos: [p0[0] + Math.cos(dir) * amp * s, Math.max(floor, y), p0[2] + Math.sin(dir) * amp * s],
    rot: landed ? [Math.PI / 2, dir, 0] : [0.9 * Math.cos(w * tt + ph), dir + 0.3 * tt, 0.6 * s],
    landed,
  };
}

/** Smoke plume, dust cloud, steam, chimney or locomotive smoke: puffs born every `every` frames at emitter(frame),
 *  rising and growing, fading over `life` frames. Locomotive smoke: emitter = the funnel's position, vel [0,1.8,0],
 *  wind [-0.8,0,0] so a moving train leaves a trail behind. Returns [{ pos, size, alpha, age }] (oldest first). */
export function puffs(f, { from = 0, to = Infinity, every = 3, life = 45, emitter = () => [0, 0, 0], vel = [0, 1, 0],
  wind = [0, 0, 0], spread = 0.25, grow = [0.3, 1.4], alpha = 0.85, seed = 1 } = {}) {
  const out = [];
  const first = Math.max(from, Math.ceil((f - life) / every) * every);
  for (let b = first; b <= Math.min(f, to); b += every) {
    if (b < from) continue;
    const r = rng(seed * 7919 + b), age = (f - b) / life;
    if (age < 0 || age >= 1) continue;
    const t = (f - b) / FPS, e0 = emitter(b), jx = (r() - 0.5) * spread, jz = (r() - 0.5) * spread, slow = 1 - 0.45 * age;
    out.push({
      pos: [e0[0] + (vel[0] * slow + wind[0]) * t + jx, e0[1] + vel[1] * slow * t, e0[2] + (vel[2] * slow + wind[2]) * t + jz],
      size: lerp(grow[0], grow[1], Math.sqrt(age)) * (0.85 + 0.3 * r()),
      alpha: alpha * (age < 0.1 ? age / 0.1 : 1 - smooth((age - 0.1) / 0.9)),
      age,
    });
  }
  return out;
}

/** Debris from an impact (splinters, rocks, sparks, bits of a car): n chunks thrown up and out in a cone
 *  (cone = half-angle from straight up, rad), pushed toward `bias` (e.g. [2, 0, 0] = the way the car was going),
 *  each a ballistic arc with bounces and a tumble. Sparks: e 0, the project draws them as short streaks. */
export function burst(f, f0, at, { n = 10, speed = [2, 5], cone = 0.9, bias = [0, 0, 0], floor = 0, e = 0.3, seed = 1 } = {}) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, c = r() * cone, s = lerp(speed[0], speed[1], r());
    const d = [Math.cos(a) * Math.sin(c) * s + bias[0], Math.cos(c) * s + bias[1], Math.sin(a) * Math.sin(c) * s + bias[2]];
    const st = ballistic(f, f0, at, d, { floor, e, mu: 0.5 });
    // tumble that slows down as it settles (continuous, so a chunk never snaps back when it comes to rest)
    const spin = (r() - 0.5) * 20, tt = (1 - Math.exp(-2 * Math.max(0, (f - f0) / FPS))) / 2;
    out.push({ ...st, rot: [spin * tt, spin * 0.7 * tt, spin * 0.4 * tt], size: 0.5 + r() });
  }
  return out;
}

/** Shock ring on the ground (a tree crashing down, a landing, a stomp): fast out, fades. { r, alpha, on } */
export function ring(f, f0, { dur = 12, r0 = 0.2, r1 = 4 } = {}) {
  const u = (f - f0) / dur;
  if (u < 0 || u > 1) return { r: 0, alpha: 0, on: false };
  return { r: lerp(r0, r1, 1 - (1 - u) ** 3), alpha: 1 - u * u, on: true };
}

/** Pop-in with a springy overshoot (a sign popping up, a tree growing in the hook, a hat popping off, a coin glint).
 *  Returns a scale 0 -> 1 + over (at about half of dur) -> 1 (settled by about 2 x dur). */
export function pop(f, f0, { dur = 10, over = 0.18 } = {}) {
  const u = (f - f0) / dur;
  if (u <= 0) return 0;
  if (u >= 3) return 1;
  const z = 0.45, wn = 7.5, wd = wn * Math.sqrt(1 - z * z);
  const s = 1 - Math.exp(-z * wn * u) * (Math.cos(wd * u) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * u));
  return s > 1 ? 1 + (s - 1) * (over / 0.205) : s;   // 0.205 = this spring's own overshoot
}

/** Linked cars along a path (a train, a wagon line, a conga of guards), the head at arc length headS.
 *  path(s) -> [x,y,z] by arc length. Each car is `gap` behind the one in front, so when the head goes over a
 *  ledge the cars follow it over one by one (the Railroads derailment). Returns [{ pos, dir }] head first. */
export function chain(path, headS, n, gap) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = headS - i * gap, a = path(s - 0.05), b = path(s + 0.05);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
    out.push({ pos: path(s), dir: d.map((x) => x / l) });
  }
  return out;
}

/** A rail (or any long straight thing) kicking sideways like a snake: the sideways offset at distance x along it.
 *  The bend grows over `dur` frames and travels toward x0 (the camera end) with `travel`. */
export function buckle(x, f, f0, { dur = 30, amp = 0.9, waves = 1.5, len = 30, x0 = 0, travel = 0.4 } = {}) {
  const g = smooth((f - f0) / dur);
  if (g <= 0) return 0;
  const u = (x - x0) / len + travel * g;
  return amp * g * Math.sin(u * waves * Math.PI * 2) * Math.sin(clamp((x - x0) / len) * Math.PI);
}

/** Heat made visible (the Railroads rails): 0 cool purple -> pink -> orange -> yellow -> 1 white-hot. Hex string. */
export function heat(t) {
  const stops = [[0, [106, 62, 161]], [0.3, [224, 71, 158]], [0.55, [242, 140, 40]], [0.8, [255, 210, 63]], [1, [255, 246, 213]]];
  t = clamp(t);
  let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [ta, ca] = stops[i], [tb, cb] = stops[i + 1], u = (t - ta) / (tb - ta);
  return '#' + ca.map((c, k) => Math.round(lerp(c, cb[k], u)).toString(16).padStart(2, '0')).join('');
}

/** A wheel, coin or plate spinning down flat (the tyre after the crash): rolls, wobbles faster and faster, lies flat.
 *  Returns { tilt (rad from upright), yaw (rad) , flat }. */
export function settle(f, f0, { dur = 24, spin = 14 } = {}) {
  const u = clamp((f - f0) / dur);
  return { tilt: (Math.PI / 2) * u ** 2.2, yaw: spin * u * (1 + 2 * u), flat: u >= 1 };
}

/** Squash on landing (a body, a bag, a cake hitting the ground): a scale [sx, sy] that squashes then recovers. */
export function squash(f, fHit, { amt = 0.25, dur = 8 } = {}) {
  const u = (f - fHit) / dur;
  if (u < 0 || u > 1) return [1, 1];
  const k = amt * Math.sin(u * Math.PI) * (1 - u);
  return [1 + k, 1 - k];
}
