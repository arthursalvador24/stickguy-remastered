// ---------- rick_plus: the premium character layer (2026-12-05) ----------
// Bundled after rick.js + rick_ext.js by $SK/build_toon_plus.py, which also patches the bundled copy of rick.js
// (never the file itself) so the head, brows, ink, costume details, arm poses and lean go through PLUS.
// Measured from his Shorts (study: reference/acting-and-look-study.md) and the Version Six kit's shape guide
// (04_SHAPE_GUIDE.md: wedge brows, lidded eyes, ball-shaded heads, ink heavy at the lower right).
// New opts on T.rick(g, look, opts):
//   lean: degrees, the whole figure tips around its feet (+ = toward screen right)
//   fx: ['sweat','sweats','blush','red','purple','pale','tears','steam','vein','sparkle','shock'] reaction overlays
//   light: [x, y] unit vector toward the light in card space (y down); default top-left [-0.5, -0.87]
//   tint: ['#rrggbb', amount 0..1] scene colour multiplied into the face (drama faces take the scene light)
// New look (cast) fields: details: ['collar','placket','nametag:KYLE','logo:fish','buttons','pocket','belt',
//   'lanyard','badge','stripes'], detailCol (accent colour)
const PLUS = {};
PLUS.inkAng = Math.PI * 0.28;           // heaviest ink at the lower right of every head and body (kit: 34 of 38 heads)

// ---- head: ball shading that follows the light, a softer chin, optional scene tint ----
PLUS.head = (g, hp, hcx, hcy, o, opts) => {
  const base = o.skin ?? HEAD, shade = o.skin ? mulc(o.skin, 0.74) : "#cfc4bb";
  const lt = opts.light ?? [-0.5, -0.87];
  P(g, hp); g.fillStyle = base; g.fill();
  g.save(); P(g, hp); g.clip();
  const gr = g.createRadialGradient(hcx + lt[0] * 42, hcy + lt[1] * 42, 8, hcx + lt[0] * 26, hcy + lt[1] * 26, 168);
  gr.addColorStop(0, base); gr.addColorStop(0.5, base); gr.addColorStop(0.86, shade); gr.addColorStop(1, mulc(shade, 0.9));
  g.fillStyle = gr; g.fillRect(hcx - 130, hcy - 130, 260, 260);
  const ch = g.createLinearGradient(0, hcy + 36, 0, hcy + 100); ch.addColorStop(0, "rgba(60,30,30,0)"); ch.addColorStop(1, "rgba(60,30,30,0.16)");
  g.fillStyle = ch; g.fillRect(hcx - 130, hcy + 30, 260, 80);
  if (opts.tint) { g.globalCompositeOperation = "multiply"; g.globalAlpha = opts.tint[1]; g.fillStyle = opts.tint[0]; g.fillRect(hcx - 130, hcy - 130, 260, 260); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  g.restore();
};

// ---- wedge brows: blunt inner end, tapering to a point (kit: 5-6 % of the head width, angle carries the mood) ----
PLUS.wedge = (g, a, c, b, w0 = 14, w1 = 2.6, col = FC) => {
  const pts = qc(a, c, b, 16), L = [], R = [];
  pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)]; let nx = r[1] - q[1], ny = q[0] - r[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const t = i / (pts.length - 1), w = (w1 + (w0 - w1) * Math.pow(1 - t, 0.75)) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); });
  P(g, [...L, ...R.reverse()]); g.fillStyle = col; g.fill();
};
PLUS.brows = (g, cx, cy, F, look, o) => {
  if (!F.brows || o.noBrows) return;
  const ey = cy - 10, lx = look * 8, col = o.browCol ?? FC;
  [-1, 1].forEach((s, i) => { const [di, dout, arch] = F.brows[i], by = ey - 31, a = [cx + s * 10 + lx, by + di], b = [cx + s * 44 + lx, by + dout];
    PLUS.wedge(g, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - arch], b, F.browW ?? 14, 2.6, col); });
};

// ---- reaction overlays (study: sweat, blush, red face, purple anger, tears, steam, vein, sparkle, shock lines) ----
const headPts = (hcx, hcy) => sup(hcx, hcy, 102, 95, 2.05, 2.25, 80);
const drop = (g, x, y, s = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  P(g, [[0, -26], ...qc([0, -26], [22, 4], [0, 18]), ...qc([0, 18], [-22, 4], [0, -26])]); fillLine(g, "#8fd3f7", 4, FC);
  ell(g, -5, 4, 4, 6, "rgba(255,255,255,0.9)", 0); g.restore(); };
const puff = (g, x, y, r) => { for (const [dx, dy, k] of [[0, 0, 1], [r * 0.8, -r * 0.3, 0.75], [-r * 0.8, -r * 0.2, 0.7], [r * 0.2, -r * 0.8, 0.7]]) ell(g, x + dx, y + dy, r * k, r * k, "#f4f6f8", 4); };
const star4 = (g, x, y, r) => { P(g, [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]]); fillLine(g, "#fff3b0", 3, FC); };
const FX = {
  sweat: (g, x, y) => drop(g, x + 78, y - 58, 1.15, 0.2),
  sweats: (g, x, y) => { drop(g, x + 84, y - 70, 0.9, 0.5); drop(g, x - 88, y - 62, 0.8, -0.5); drop(g, x + 104, y - 22, 0.65, 0.9); },
  blush: (g, x, y) => { for (const s of [-1, 1]) ell(g, x + s * 50, y + 30, 24, 13, "rgba(240,96,110,0.55)", 0); },
  red: (g, x, y) => { g.save(); P(g, headPts(x, y)); g.clip(); const gr = g.createLinearGradient(0, y - 100, 0, y + 70); gr.addColorStop(0, "rgba(226,58,58,0.85)"); gr.addColorStop(1, "rgba(226,58,58,0.05)"); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240); g.restore(); },
  purple: (g, x, y) => { g.save(); P(g, headPts(x, y)); g.clip(); const gr = g.createLinearGradient(0, y + 100, 0, y - 60); gr.addColorStop(0, "rgba(120,52,150,0.92)"); gr.addColorStop(1, "rgba(120,52,150,0.0)"); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240); g.restore(); },
  pale: (g, x, y) => { g.save(); P(g, headPts(x, y)); g.clip(); const gr = g.createLinearGradient(0, y - 100, 0, y + 40); gr.addColorStop(0, "rgba(120,170,200,0.75)"); gr.addColorStop(1, "rgba(120,170,200,0.0)"); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240); g.restore(); },
  tears: (g, x, y) => { for (const s of [-1, 1]) { P(g, [[x + s * 22, y], [x + s * 40, y], ...qc([x + s * 40, y], [x + s * 46, y + 50], [x + s * 36, y + 92]), [x + s * 26, y + 92], ...qc([x + s * 26, y + 92], [x + s * 30, y + 46], [x + s * 22, y])]); fillLine(g, "rgba(143,211,247,0.9)", 3, FC); } },
  steam: (g, x, y) => { puff(g, x - 112, y - 96, 20); puff(g, x + 112, y - 96, 20); },
  vein: (g, x, y) => { g.save(); g.translate(x + 58, y - 62); for (const r of [0, 1, 2, 3]) { g.save(); g.rotate(r * Math.PI / 2); line(g, qc([6, -4], [14, -6], [16, -18]), 6, "#d7283a"); g.restore(); } g.restore(); },
  sparkle: (g, x, y) => { star4(g, x + 112, y - 84, 20); star4(g, x - 118, y - 40, 14); star4(g, x + 126, y + 10, 10); },
  shock: (g, x, y) => { for (let i = 0; i < 7; i++) { const a = (-160 + i * 23) * D2R; line(g, [[x + Math.cos(a) * 126, y - 6 + Math.sin(a) * 120], [x + Math.cos(a) * 156, y - 6 + Math.sin(a) * 150]], 6, FC); } },
};
PLUS.FX = FX;
PLUS.afterHead = (g, hcx, hcy, expr, look, o, opts) => {
  const F = FACES[expr] ?? FACES.neutral;
  g.save(); g.translate(hcx, hcy - 8); g.scale(1.2, 1.2); g.translate(-hcx, -(hcy - 8));
  PLUS.brows(g, hcx, hcy, F, look, { browCol: o.beard && o.hairStyle === "bald" ? "#9a958c" : FC });
  g.restore();
  for (const k of [...(F.fx ?? []), ...(opts.fx ?? [])]) if (FX[k]) FX[k](g, hcx, hcy);
};

// ---- eyes (units: head radius 100, drawn at 1.2x) ----
Object.assign(EYES, {
  // his default: a tall black oval cut by a flat upper lid that tilts down toward the nose (deadpan, smug, bored)
  lid: (g, x, y, s) => { const t = 4 * s; g.save(); g.beginPath(); g.moveTo(x - 22, y - 4 + t); g.lineTo(x + 22, y - 4 - t); g.lineTo(x + 22, y + 30); g.lineTo(x - 22, y + 30); g.closePath(); g.clip(); ell(g, x, y + 2, 9.5, 14, FC, 0); g.restore(); line(g, [[x - 14, y - 4 + t * 0.7], [x + 14, y - 4 - t * 0.7]], 6.5, FC); },
  lidlow: (g, x, y, s) => { const t = 3 * s; g.save(); g.beginPath(); g.moveTo(x - 22, y + 3 + t); g.lineTo(x + 22, y + 3 - t); g.lineTo(x + 22, y + 30); g.lineTo(x - 22, y + 30); g.closePath(); g.clip(); ell(g, x, y + 4, 9.5, 12, FC, 0); g.restore(); line(g, [[x - 14, y + 3 + t * 0.7], [x + 14, y + 3 - t * 0.7]], 6.5, FC); },
  wide: (g, x, y, s) => { ell(g, x, y, 21, 24, "#ffffff", 5.5); ell(g, x - s * 2, y + 1, 7.5, 8.5, FC, 0); ell(g, x - s * 2, y + 1, 13, 14, null, 3); },
  pin: (g, x, y) => { ell(g, x, y, 20, 22, "#ffffff", 5.5); ell(g, x, y + 1, 4, 4, FC, 0); },
  spiral: (g, x, y) => { const p = []; for (let i = 0; i <= 40; i++) { const a = i * 0.42, r = 2 + i * 0.48; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } line(g, p, 3.6, FC); },
  xx: (g, x, y) => { line(g, [[x - 12, y - 12], [x + 12, y + 12]], 6.5, FC); line(g, [[x - 12, y + 12], [x + 12, y - 12]], 6.5, FC); },
  sad: (g, x, y, s) => line(g, qc([x - 14, y - 2 - s * 3], [x, y + 8], [x + 14, y - 2 + s * 3]), 7, FC),
  glow: (g, x, y) => { const gr = g.createRadialGradient(x, y, 2, x, y, 26); gr.addColorStop(0, "#fff2a8"); gr.addColorStop(0.35, "#ff4a2e"); gr.addColorStop(1, "rgba(255,40,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.fill(); ell(g, x, y, 8, 9, "#fff8d0", 0); },
  look: (g, x, y, s) => { ell(g, x, y, 9.5, 13, FC, 0); ell(g, x - 3, y - 4, 3, 3.5, "rgba(255,255,255,0.85)", 0); },
});
// ---- mouths ----
Object.assign(RMOUTH, {
  // the boss grin: a wide rounded block of teeth in a grid (two rows)
  teeth: (g, x, y) => { const L = x - 44, R = x + 44, T = y - 6, B = y + 34; P(g, [...qc([L, T], [x, T - 6], [R, T]), ...qc([R, T], [R + 6, (T + B) / 2], [R - 6, B]), ...qc([R - 6, B], [x, B + 8], [L + 6, B]), ...qc([L + 6, B], [L - 6, (T + B) / 2], [L, T])]); fillLine(g, "#ffffff", 6, FC);
    g.save(); g.clip(); line(g, [[L, (T + B) / 2 + 2], [R, (T + B) / 2 + 2]], 4, FC); for (let i = -3; i <= 3; i++) line(g, [[x + i * 12.5, T - 4], [x + i * 12.5, B + 6]], 3.6, FC); g.restore(); },
  smirk2: (g, x, y) => { const p = qc([x - 18, y + 8], [x + 6, y + 13], [x + 24, y - 2]); line(g, p, 7, FC); line(g, [[x + 22, y - 4], [x + 27, y - 8]], 5, FC); },
  line2: (g, x, y) => line(g, [[x - 11, y + 5], [x + 12, y + 2]], 6.5, FC),
  wobble: (g, x, y) => { const p = []; for (let i = 0; i <= 14; i++) p.push([x - 22 + i * 3.2, y + 6 + 4 * Math.sin(i * 1.25)]); line(g, p, 5.5, FC); },
  shout: (g, x, y) => { const p = [[x - 30, y - 4], [x + 30, y - 4], [x + 22, y + 52], [x - 22, y + 52]]; P(g, p); fillLine(g, FC, 6, FC); g.save(); P(g, p); g.clip(); ell(g, x, y + 50, 20, 14, "#d8566a", 0); g.fillStyle = "#fff"; g.fillRect(x - 26, y - 6, 52, 11); g.restore(); },
  pout: (g, x, y) => ell(g, x + 3, y + 8, 8, 6, null, 5.5),
  bigsmile: (g, x, y) => { const top = qc([x - 40, y - 6], [x, y + 2], [x + 40, y - 6], 16), bot = qc([x + 40, y - 6], [x, y + 50], [x - 40, y - 6], 16); P(g, [...top, ...bot]); fillLine(g, FC, 0); g.save(); P(g, [...top, ...bot]); g.clip(); ell(g, x, y + 34, 20, 12, "#d8566a", 0); g.restore(); P(g, [...top, ...bot]); fillLine(g, null, 6, FC); },
});
// ---- faces: eyes, wedge brows [innerDy, outerDy, arch], mouth, default reaction overlays ----
Object.assign(FACES, {
  deadpan:     { eyes: ["lid", "lid"],       brows: [[0, 0, 2], [0, 0, 2]],        mouth: "line2" },
  unimpressed: { eyes: ["lidlow", "lidlow"], brows: [[2, 2, 1], [2, 2, 1]],        mouth: "tinyfrown" },
  smug2:       { eyes: ["lid", "lid"],       brows: [[4, 0, 2], [-6, -14, 7]],     mouth: "smirk2" },
  boss:        { eyes: ["happy", "happy"],   brows: [[-6, -3, 6], [-6, -3, 6]],    mouth: "teeth" },
  scheme:      { eyes: ["wide", "wide"],     brows: [[10, -8, 0], [10, -8, 0]],    mouth: "teeth" },
  panic:       { eyes: ["pin", "pin"],       brows: [[-14, 4, 3], [-14, 4, 3]],    mouth: "wobble", fx: ["sweat"] },
  awkward:     { eyes: ["lid", "lid"],       brows: [[-8, 2, 2], [-8, 2, 2]],      mouth: "wobble", fx: ["sweat"] },
  embarrassed: { eyes: ["happy", "happy"],   brows: [[-8, 2, 3], [-8, 2, 3]],      mouth: "wobble", fx: ["blush", "sweat"] },
  hot:         { eyes: ["pin", "pin"],       brows: [[-12, 2, 3], [-12, 2, 3]],    mouth: "wobble", fx: ["red", "sweat"] },
  fury:        { eyes: ["half", "half"],     brows: [[14, -8, 0], [14, -8, 0]],    mouth: "teeth", browW: 16, fx: ["purple", "steam", "vein"] },
  rage2:       { eyes: ["glow", "glow"],     brows: [[16, -10, 0], [16, -10, 0]],  mouth: "shout", browW: 17, fx: ["vein"] },
  cry2:        { eyes: ["sad", "sad"],       brows: [[-14, 4, 2], [-14, 4, 2]],    mouth: "wobble", fx: ["tears"] },
  dazed:       { eyes: ["spiral", "spiral"], brows: [[-4, -2, 4], [-4, -2, 4]],    mouth: "o" },
  ko:          { eyes: ["xx", "xx"],         brows: [[-2, 0, 3], [-2, 0, 3]],      mouth: "o" },
  proud:       { eyes: ["happy", "happy"],   brows: [[-8, -6, 7], [-8, -6, 7]],    mouth: "bigsmile", fx: ["sparkle"] },
  gasp:        { eyes: ["wide", "wide"],     brows: [[-14, -8, 6], [-14, -8, 6]],  mouth: "o", fx: ["shock"] },
  scared:      { eyes: ["pin", "pin"],       brows: [[-14, 6, 2], [-14, 6, 2]],    mouth: "wobble", fx: ["pale", "sweats"] },
  sly2:        { eyes: ["lid", "look"],      brows: [[6, 0, 2], [-8, -14, 8]],     mouth: "smirk2" },
  yell:        { eyes: ["half", "half"],     brows: [[12, -6, 0], [12, -6, 0]],    mouth: "shout", browW: 16 },
  sweet:       { eyes: ["look", "look"],     brows: [[-4, -2, 6], [-4, -2, 6]],    mouth: "smile" },
});

// ---- costume details painted inside the body (identity: a name tag, a logo, a collar; study: KYLE, the fish logo) ----
const DET = {
  collar: (g, b, o) => { const c = o.collarCol ?? mulc(o.top ?? "#4f7fb8", 0.86); for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 2], [b.cx + s * 46, b.y0 - 8], [b.cx + s * 40, b.y0 + 26], [b.cx + s * 10, b.y0 + 22]]); fillLine(g, c, 3.5, FC); } },
  placket: (g, b, o) => { line(g, [[b.cx, b.y0 + 20], [b.cx, b.y0 + 64]], 3, FC); for (const k of [32, 54]) ell(g, b.cx + 6, b.y0 + k, 3.6, 3.6, "#f4f1ea", 2); },
  buttons: (g, b, o) => { for (const k of [40, 80, 120]) ell(g, b.cx, b.y0 + k, 5, 5, o.detailCol ?? "#e5c158", 2.5); },
  pocket: (g, b, o) => { const x = b.cx - 46, y = b.y0 + 52; P(g, [[x - 18, y], [x + 18, y], [x + 18, y + 30], [x - 18, y + 30]]); fillLine(g, mulc(o.top ?? "#4f7fb8", 0.9), 2.5, FC); line(g, [[x - 6, y - 14], [x - 6, y + 10]], 5, "#2a5f9a"); ell(g, x - 6, y - 15, 3, 3, "#f2c14e", 0); },
  belt: (g, b, o) => { const y = b.y1 - 52; g.fillStyle = o.beltCol ?? "#2b211c"; g.fillRect(b.x0 - 20, y, b.w + 40, 16); line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 2.5, FC); line(g, [[b.x0 - 20, y + 16], [b.x1 + 20, y + 16]], 2.5, FC); P(g, [[b.cx - 12, y - 2], [b.cx + 12, y - 2], [b.cx + 12, y + 18], [b.cx - 12, y + 18]]); fillLine(g, "#e5c158", 3, FC); },
  stripes: (g, b, o) => { for (let k = 0; k < 6; k++) { g.fillStyle = o.detailCol ?? "rgba(255,255,255,0.35)"; g.fillRect(b.x0 - 20, b.y0 + 30 + k * 34, b.w + 40, 12); } },
  badge: (g, b, o) => { const x = b.cx - 40, y = b.y0 + 56, p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 17; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P(g, p); fillLine(g, "#f2c14e", 3, FC); },
  lanyard: (g, b, o) => { line(g, [[b.cx - 30, b.y0 - 4], [b.cx - 4, b.y0 + 70]], 4, o.detailCol ?? "#2a5f9a"); line(g, [[b.cx + 30, b.y0 - 4], [b.cx + 4, b.y0 + 70]], 4, o.detailCol ?? "#2a5f9a"); P(g, [[b.cx - 18, b.y0 + 70], [b.cx + 18, b.y0 + 70], [b.cx + 18, b.y0 + 112], [b.cx - 18, b.y0 + 112]]); fillLine(g, "#f8f6f2", 3, FC); g.fillStyle = "#7aa7d8"; g.fillRect(b.cx - 12, b.y0 + 78, 24, 12); },
  nametag: (g, b, o, txt) => { const x = b.cx + 16, y = b.y0 + 64, w = 56; P(g, sup(x, y, w / 2, 15, 4, 4)); fillLine(g, "#fbfaf6", 3.5, FC);
    if (txt) { const fs = Math.min(20, Math.floor(84 / Math.max(3, txt.length))); g.fillStyle = FC; g.font = `bold ${fs}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x, y + 1); } },
  logo: (g, b, o, kind) => { const x = b.cx - 42, y = b.y0 + 60; ell(g, x, y, 17, 17, "#fbfaf6", 3.5); const c = o.detailCol ?? "#2a6fb8";
    if (kind === "fish") { P(g, [[x - 10, y], ...qc([x - 10, y], [x, y - 9], [x + 6, y]), ...qc([x + 6, y], [x, y + 9], [x - 10, y])]); fillLine(g, c, 0); P(g, [[x + 5, y], [x + 12, y - 6], [x + 12, y + 6]]); fillLine(g, c, 0); }
    else if (kind === "star") { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 11; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P(g, p); fillLine(g, c, 0); }
    else if (kind === "cross") { g.fillStyle = c; g.fillRect(x - 3.5, y - 10, 7, 20); g.fillRect(x - 10, y - 3.5, 20, 7); }
    else ell(g, x, y, 9, 9, c, 0); },
};
PLUS.details = (g, b, o) => { for (const d of o.details ?? []) { const [k, arg] = String(d).split(":"); if (DET[k]) DET[k](g, b, o, arg); } };
PLUS.DET = DET;

// ---- more arm poses (study: cheering, shrugging, a phone to the ear, a face-palm, peering, typing, flailing) ----
PLUS.frontArms = ["ear", "facepalm", "peer", "grab", "type", "pocket", "clutch"];
PLUS.arms = (ARM, sh, BW, bodyTop, hcy) => Object.assign(ARM, {
  cheer: (s) => [sh(s), [s * (BW + 66), bodyTop - 6], [s * (BW + 92), bodyTop - 104]],
  shrug: (s) => [sh(s), [s * (BW + 44), bodyTop + 96], [s * (BW + 78), bodyTop + 46]],
  ear: (s) => [sh(s), [s * (BW + 44), bodyTop + 70], [s * 74, hcy + 26]],
  facepalm: (s) => [sh(s), [s * (BW + 30), bodyTop + 66], [s * 8, hcy + 4]],
  peer: (s) => [sh(s), [s * (BW + 56), bodyTop + 10], [s * 26, hcy - 52]],
  grab: (s) => [sh(s), [s * (BW + 46), bodyTop + 40], [s * (BW + 6), hcy + 46]],
  type: (s) => [sh(s), [s * (BW + 22), bodyTop + 128], [s * (BW - 14), bodyTop + 156]],
  reach: (s) => [sh(s), [s * (BW + 54), bodyTop + 86], [s * (BW + 118), bodyTop + 132]],
  pocket: (s) => [sh(s), [s * (BW + 18), bodyTop + 120], [s * (BW - 26), bodyTop + 176]],
  flail: (s) => [sh(s), [s * (BW + 74), bodyTop - 26], [s * (BW + 128), bodyTop - 66]],
  clutch: (s) => [sh(s), [s * (BW + 30), bodyTop + 110], [s * 22, bodyTop + 70]],
  slump: (s) => [sh(s), [s * (BW + 10), bodyTop + 140], [s * (BW + 4), bodyTop + 214]],
});
