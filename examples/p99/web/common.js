// Shared machinery for p99: easing, lights, cast, card actors (camera: flight.js, theme whatif).
export const FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);


// ---------- lights (Version Six premium light: bright clean day, warm practicals, cool shade, the loss darkest) ----------
// ---------- lights (Version Six premium light; story time: a bright tiangge day -> the night Mercy rewrites the cards ->
// the reading stage at dusk (the explanation, darkest) -> the mall's cool bright fluorescents) ----------
export const LIGHTS = {
  street: {      // late morning on the tiangge street: clean blue sky, warm-white sun, cool lilac shade
    az: 120, el: 50, sky: '#b4d2ff', ground: '#8c8aa6', hemi: 1.55, sun: '#fff0d4', sunI: 2.4,
    fog: '#cfe0f2', fogNear: 40, fogFar: 260, skyTop: '#3f8fe0', skyHor: '#cfe6fb',
    sat: 1.42, gain: '#fffdf6', vig: 0.1, shadowExt: 18, cloud: '#ffffff',
  },
  night: {       // the night of the marker: blue night, the warm bulb and string lights over the stall
    az: 300, el: 38, sky: '#4a5f9a', ground: '#2a2840', hemi: 1.15, sun: '#b0c0ff', sunI: 0.6,
    fog: '#1c2444', fogNear: 18, fogFar: 140, skyTop: '#0b1534', skyHor: '#2f3f78',
    sat: 1.28, gain: '#e8e8ff', vig: 0.28, shadowExt: 18, cloud: '#3a4a7a', stars: true,
  },
  dim: {         // the reading stage: dusk blue, a low orange sun down the street onto the giant cards
    az: 45, el: 28, sky: '#9aaae2', ground: '#584a6c', hemi: 1.35, sun: '#ffa868', sunI: 1.9,
    fog: '#5a6aa0', fogNear: 20, fogFar: 160, skyTop: '#2a3f86', skyHor: '#f0a070',
    sat: 1.3, gain: '#e0dcf4', vig: 0.28, shadowExt: 16, cloud: '#e8a090',
  },
  mall: {        // the mall: cool, even, very bright fluorescent light
    az: 100, el: 72, sky: '#e4eeff', ground: '#b8c4d4', hemi: 1.75, sun: '#f4f8ff', sunI: 1.5,
    fog: '#e6eef6', fogNear: 30, fogFar: 160, skyTop: '#9fc4ef', skyHor: '#e8f2fb',
    sat: 1.34, gain: '#f4f8ff', vig: 0.1, shadowExt: 14, cloud: '#ffffff',
  },
};
export const lightOf = (S) => ({ ...LIGHTS[S.light || Object.keys(LIGHTS)[0]], ...(S.lt || {}) });
// mix two light presets (numbers lerp, '#rrggbb' colours mix): a time-lapse sun, a light change over a shot
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixLight = (A, B, t) => { const o = { ...A }; for (const k of Object.keys(B)) { const a = A[k], b = B[k];
  if (typeof a === 'number' && typeof b === 'number') o[k] = a + (b - a) * t;
  else if (typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#' && a.length === 7 && b.length === 7) { const p = hx(a), q = hx(b); o[k] = '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  else o[k] = t < 0.5 ? a : b; } return o; };

// ---------- cast (mirrors p99_cast.js) ----------
export const CAST = {
  mercy:   { outfit: "printBlouse", top: "#2fa39a", print: "#f2b733", pants: "#3b3f52", hairStyle: "curly", hat: "curly", hair: "#2a1c17", glasses: "round" },
  kaye:    { outfit: "cropJacket", top: "#e5508a", shirt: "#fbfaf5", pants: "#4a6fa8", hairStyle: "ponytail", hat: "ponytail", hair: "#1e1714" },
  joy:     { outfit: "suit", top: "#1f2a44", shirt: "#fbfaf5", tie: "#c8432a", hairStyle: "bun", hat: "bun", hair: "#1e1714", details: ["nametag:JOY"] },
  lolaC:   { outfit: "dress", top: "#7a4fc0", hairStyle: "bun", hat: "bun", hair: "#e9e4dc", glasses: "round" },
  estud:   { outfit: "school", top: "#ffffff", pants: "#1f3a6a", hat: "hair", hair: "#1e1714", backpack: "#3f7fd0" },
  titaC:   { outfit: "dress", top: "#f08a2a", hairStyle: "bun", hat: "bun", hair: "#4a3020" },
  obrero:  { outfit: "tee", top: "#c8432a", pants: "#3b3f52", hat: "flatcap", hatCol: "#3a3d4a", moustache: "#1e1714" },
  binata:  { outfit: "hoodie", top: "#5db04a", pants: "#2c3140", hat: "hair", hair: "#1e1714", details: ["logo:circle"], detailCol: "#f2b733" },
};

export const blinkAt = (f, seed) => {
  const per = 44 + (seed * 17) % 33, ph = (f + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};
export const talkAt = (f, on = true) => (on ? q(0.5 + 0.5 * Math.sin(f * 1.25), 1) : 0);
export const walkAt = (f, rate = 1 / 28, ph = 0) => q((f * rate + ph) % 1, 2);
let T_ = null, F_ = 0;
export const setT = (T, f) => { T_ = T; F_ = f; };

export const CH = (who, o, pos, ex = {}) => {
  const look = { ...CAST[who], ...(o.over || {}) }, opts = { ...o };
  delete opts.over;
  const seed = who.length * 7 + (who.charCodeAt(0) % 11);
  if (opts.blink === undefined) opts.blink = blinkAt(F_, seed);
  return {
    key: who + (ex.oy ?? '') + JSON.stringify(opts) + JSON.stringify(o.over || {}),
    draw: (p) => { p.g.translate(300, ex.oy ?? 975); p.g.scale(1.15, 1.15); T_.rick(p.g, look, opts); },
    x: pos[0], y: pos[1], z: pos[2], ground: ex.ground ?? pos[1], seed, ...ex,
  };
};
