// p99 cast (2026-12-05): "Bakit P99 at Hindi P100?". New people only. Built with $SK/build_toon_plus.py.

// ---- outfits ----
// a flower-print blouse with a belt pouch (the ukay seller)
OUTFIT.printBlouse = (g, b, o) => {
  const c = o.top ?? "#2fa39a", pr = o.print ?? "#f2b733";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const [dx, dy] of [[-34, 40], [26, 30], [-10, 86], [38, 96], [-38, 130], [16, 150]]) {
    for (let k = 0; k < 5; k++) ell(g, b.cx + dx + Math.cos(k * 1.26) * 8, b.y0 + dy + Math.sin(k * 1.26) * 8, 5, 5, pr, 0);
    ell(g, b.cx + dx, b.y0 + dy, 3.5, 3.5, "#fbf3e0", 0);
  }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 42, b.y0 - 10], [b.cx + s * 28, b.y0 + 26]]); fillLine(g, mulc(c, 1.18), 3); }
  P(g, [[b.x0 - 20, b.y1 - 42], [b.x1 + 20, b.y1 - 42], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]); fillLine(g, o.pants ?? "#3b3f52", 3);
  line(g, [[b.x0 - 20, b.y1 - 58], [b.x1 + 20, b.y1 - 64]], 5, "#3a2f2a");
  P(g, sup(b.cx - 26, b.y1 - 56, 30, 18, 3, 3)); fillLine(g, "#c8432a", 3.5); line(g, [[b.cx - 50, b.y1 - 64], [b.cx - 2, b.y1 - 64]], 2, "#f2c14e");
};
// a cropped open jacket over a white tee, high-waist jeans (the teen daughter)
OUTFIT.cropJacket = (g, b, o) => {
  g.fillStyle = o.shirt ?? "#fbfaf5"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  line(g, qc([b.cx - 24, b.y0 - 4], [b.cx, b.y0 + 18], [b.cx + 24, b.y0 - 4]), 3);
  const c = o.top ?? "#e5508a";
  for (const s of [-1, 1]) {
    P(g, [[b.cx + s * 22, b.y0 - 16], [b.cx + s * 92, b.y0 - 16], [b.cx + s * 92, b.y0 + 118], [b.cx + s * 30, b.y0 + 118]]); fillLine(g, c, 3.5);
    P(g, [[b.cx + s * 22, b.y0 - 14], [b.cx + s * 44, b.y0 - 14], [b.cx + s * 36, b.y0 + 40]]); fillLine(g, mulc(c, 0.8), 2.5);   // lapel
    g.fillStyle = mulc(c, 0.75); g.fillRect(Math.min(b.cx + s * 30, b.cx + s * 92), b.y0 + 104, 62, 14);                        // ribbed hem
  }
  ell(g, b.cx + 4, b.y0 + 70, 12, 12, "#f2b733", 2.5);   // a little star print on the tee
  P(g, [[b.x0 - 20, b.y1 - 58], [b.x1 + 20, b.y1 - 58], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]]); fillLine(g, o.pants ?? "#4a6fa8", 3);
  for (const x of [b.cx - 30, b.cx + 30]) line(g, [[x, b.y1 - 54], [x + 2, b.y1 + 16]], 1.8, "rgba(255,255,255,0.35)");
};

// ---- hair: a high ponytail ----
HAIR_BEHIND.ponytail = (g, cx, cy, o) => {
  const c = o.hair ?? "#1e1714";
  const tail = [[cx + 40, cy - 120], ...qc([cx + 40, cy - 120], [cx + 150, cy - 110], [cx + 136, cy + 20]), ...qc([cx + 136, cy + 20], [cx + 128, cy + 90], [cx + 104, cy + 110]),
    ...qc([cx + 104, cy + 110], [cx + 112, cy + 20], [cx + 70, cy - 70])];
  softShade(g, tail, cx + 110, cy - 20, 90, c, mulc(c, 0.7)); P(g, tail); fillLine(g, null, 7, FC);
};
HATS.ponytail = (g, cx, cy, o) => {
  const c = o.hair ?? "#1e1714";
  const pts = [...qc([cx - 100, cy - 12], [cx - 110, cy - 124], [cx, cy - 122]), ...qc([cx, cy - 122], [cx + 110, cy - 124], [cx + 100, cy - 12]),
    ...qc([cx + 100, cy - 12], [cx + 90, cy - 80], [cx + 10, cy - 84]), ...qc([cx + 10, cy - 84], [cx - 60, cy - 80], [cx - 100, cy - 12])];
  softShade(g, pts, cx, cy - 84, 100, c, mulc(c, 0.7)); inkRing(g, pts, 8, 0.3, Math.PI * 0.5, FC);
  line(g, qc([cx - 30, cy - 112], [cx + 10, cy - 104], [cx + 48, cy - 92]), 3.5, mulc(c, 1.7));
  ell(g, cx + 52, cy - 118, 15, 11, o.tie ?? "#f2b733", 3.5);   // scrunchie
};

// ---- props ----
PROPS.marker = (g, x, y) => { line(g, [[x, y + 6], [x + 10, y - 58]], 16); line(g, [[x, y + 6], [x + 10, y - 58]], 11, "#2a2d36"); line(g, [[x + 7, y - 40], [x + 11, y - 60]], 11, "#e2453c"); };
const priceCard = (g, x, y, txt, col) => { P(g, [[x - 40, y - 64], [x + 40, y - 64], [x + 40, y - 6], [x - 40, y - 6]]); fillLine(g, "#d9b98a", 3.5, FC);
  g.save(); g.font = "bold 34px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = col; g.fillText(txt, x, y - 22); g.restore(); };
PROPS.card99 = (g, x, y) => priceCard(g, x, y, "P99", "#c8432a");
PROPS.card100 = (g, x, y) => priceCard(g, x, y, "P100", "#2a2d36");
PROPS.phoneBox = (g, x, y) => { P(g, [[x - 30, y - 56], [x + 30, y - 56], [x + 30, y + 14], [x - 30, y + 14]]); fillLine(g, "#fbfaf5", 3.5, FC);
  P(g, sup(x, y - 22, 14, 26, 4, 4)); fillLine(g, "#2a2d36", 2.5, FC); P(g, sup(x, y - 23, 10, 20, 4, 4)); fillLine(g, "#7cc4ff", 0); };
PROPS.pouch = (g, x, y) => { P(g, sup(x, y - 16, 24, 20, 3, 3)); fillLine(g, "#e5508a", 3.5, FC); line(g, [[x - 18, y - 30], [x + 18, y - 30]], 2.5, "#f2c14e"); ell(g, x, y - 12, 6, 6, "#f2c14e", 1.5); };
PROPS.cash = (g, x, y) => { for (const [dx, a] of [[-12, -0.28], [0, 0], [12, 0.28]]) { g.save(); g.translate(x + dx, y - 6); g.rotate(a);
  P(g, [[-15, -54], [15, -54], [15, 6], [-15, 6]]); fillLine(g, "#7fa6d8", 3, FC); ell(g, 0, -24, 7, 9, "#5a86c0", 0); g.restore(); } };
PROPS.piso = (g, x, y) => { ell(g, x, y - 16, 15, 15, "#e0b84e", 3.5); ell(g, x, y - 16, 9, 9, null, 2); };
PROPS.shirt = (g, x, y) => { P(g, [[x - 34, y - 60], [x - 12, y - 66], [x, y - 56], [x + 12, y - 66], [x + 34, y - 60], [x + 46, y - 36], [x + 30, y - 30], [x + 28, y + 16], [x - 28, y + 16], [x - 30, y - 30], [x - 46, y - 36]]);
  fillLine(g, "#f08a2a", 3.5, FC); };

// ---- the original white skin, the face colour changes with the feeling (owner 2026-12-05: "can you change the skin
// color, like the original white colored, with emotions changing like red when angry and purple with disgust or
// something. do this for the next 2") ----
// No cast entry sets `skin`, so every head is rick.js's white. The feeling colour is multiplied into the head
// fill BEFORE the eyes and mouth are drawn (eye whites stay white). It follows the face (expr), or opts.emo names a
// colour; opts.emoK (0..1) eases it in so a big close-up never jumps colour in one frame.
const EMO_COL = {
  red:    ['#e8433a', 'up'],     // anger: rises from the chin to the forehead
  purple: ['#9a58c8', 'up'],     // disgust
  pale:   ['#9fc6ef', 'down'],   // fear: the colour drains from the top
  pink:   ['#f39ab0', 'mid'],    // embarrassment
  green:  ['#8cc46a', 'up'],     // sick
  blue:   ['#a9c3ea', 'down'],   // sadness
};
const EMO_OF = { fury: ['red', 1], rage2: ['red', 1], hot: ['red', 0.8], angry: ['red', 0.7], yell: ['red', 0.45],
  disgust: ['purple', 1], scared: ['pale', 0.9], panic: ['pale', 0.6], embarrassed: ['pink', 0.75], cry2: ['blue', 0.5], sick: ['green', 1] };
const plusHead0 = PLUS.head;
PLUS.head = (g, hp, hcx, hcy, o, opts) => {
  plusHead0(g, hp, hcx, hcy, o, opts);
  const e = opts.emo ? [opts.emo, 1] : EMO_OF[opts.expr];
  const k = (e ? e[1] : 0) * (opts.emoK ?? 1);
  if (!e || k <= 0.01 || !EMO_COL[e[0]]) return;
  const [col, dir] = EMO_COL[e[0]], n = parseInt(col.slice(1), 16), rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  g.save(); P(g, hp); g.clip(); g.globalCompositeOperation = 'multiply';
  const gr = g.createLinearGradient(0, hcy - 110, 0, hcy + 100);
  const st = dir === 'up' ? [0.72, 1] : dir === 'down' ? [1, 0.55] : [0.8, 0.8];
  gr.addColorStop(0, `rgba(${rgb},${st[0] * k})`); gr.addColorStop(1, `rgba(${rgb},${st[1] * k})`);
  g.fillStyle = gr; g.fillRect(hcx - 130, hcy - 130, 260, 260); g.restore();
};
// the faces drop their old overlay tints (the head colour carries the feeling now) and a disgust face is added
Object.assign(FACES, {
  hot:     { ...FACES.hot, fx: ['sweat'] },
  fury:    { ...FACES.fury, fx: ['steam', 'vein'] },
  scared:  { ...FACES.scared, fx: ['sweats'] },
  disgust: { eyes: ['lidlow', 'lid'], brows: [[10, -2, 0], [-6, -12, 5]], mouth: 'wobble' },
  sick:    { eyes: ['sad', 'sad'], brows: [[-8, 4, 2], [-8, 4, 2]], mouth: 'wobble', fx: ['sweat'] },
});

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
