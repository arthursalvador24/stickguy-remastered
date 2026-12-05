import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { TOTAL, shotAt, camAt, dofAt, dofOf, lightFor, actorsAt, actorsFor, worldAt, worldFor, fxAt, fxFor } from './story.js';
import { pop, burst } from './fx.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
// soft painted ramp (the Version Six kit's LOOK_RAMP idea): cool core shadow -> clean light, linear filtered, no hard band
const grad = (() => {
  const d = new Uint8Array([96, 98, 122, 255, 160, 160, 178, 255, 226, 224, 228, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 4, 1);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const M = {
  grass: texM(P.grass(6), 60, 60, '#8db368'),
  dirt: texM(P.dirt(7), 8, 8, '#c8b69b'),
  conc: texM(P.stone(4, 34, 8, 76), 1, 1, '#d2cec6'),
  tile: texM(P.stone(11, 38, 14, 82, 128, 128), 1, 1, '#ece3d3'),
  tileBank: texM(P.marble(10), 1, 1, '#f2ece0'),
  plank: texM(P.planks(1), 1, 1, '#b68558'),
  wallCream: texM(P.plaster(8, 38), 1, 1, '#f5ecdc'),
  wallHouse: texM(P.plaster(18, 32), 1, 1, '#f2dfc8'),
  wallOffice: texM(P.plaster(22, 210), 1, 1, '#cad6e3'),
  wallBank: texM(P.plaster(24, 175), 1, 1, '#d9ebe7'),
  wallBed: texM(P.plaster(26, 155), 1, 1, '#d8e3da'),
  roof: texM(P.roof(9), 2, 2, '#9e4736'),
  wood: toon({ color: '#784e2e' }),
  woodL: toon({ color: '#a87b4f' }),
  woodD: toon({ color: '#4d321f' }),
  trim: toon({ color: '#4f3828' }),
  iron: toon({ color: '#39404a' }),
  silver: toon({ color: '#aeb6bf' }),
  trunk: toon({ color: '#6b4d35' }),
  leaf: toon({ color: '#4d873e' }),
  leafBright: toon({ color: '#6ba34a' }),
  windowDay: toon({ color: '#a9cde8' }),
  windowNight: toon({ color: '#2b477d' }),
  red: toon({ color: '#c93a32' }),
  gold: toon({ color: '#f2c14e' }),
  blue: toon({ color: '#4379b8' }),
  teal: toon({ color: '#2f7f82' }),
  cream: toon({ color: '#fbf6e8' }),
  yellow: toon({ color: '#f7de68' }),
  fabricBlue: toon({ color: '#4c739e' }),
  fabricPeach: toon({ color: '#e6a08c' }),
  cakePink: toon({ color: '#f4b6c2' }),
  glass: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#cfe8f7', transparent: true, opacity: 0.35, depthWrite: false }),
};
for (const k of ['conc', 'tile', 'tileBank', 'plank', 'wallCream', 'wallHouse', 'wallOffice', 'wallBank', 'wallBed', 'roof']) {
  M[k].map.wrapS = M[k].map.wrapT = THREE.RepeatWrapping;
}

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.recv ?? true;
  parent.add(m);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
  }
  return g;
};
const signTex = (lines, { w = 1024, h = 256, bg = '#2b4f6e', fg = '#faf5e8', border = '#e5c158', font = 'Arial Black, Impact, sans-serif', size = 108 } = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = Math.max(8, h * 0.055);
  g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = Array.isArray(lines) ? lines : [lines];
  L.forEach((t, i) => {
    const s = i === 0 ? size : size * 0.64;
    g.font = `${s}px ${font}`;
    const m = g.measureText(t).width;
    const k = Math.min(1, (w * 0.88) / Math.max(1, m));
    g.save();
    g.translate(w / 2, h * (L.length === 1 ? 0.52 : 0.34 + i * 0.35));
    g.scale(k, 1); g.fillText(t, 0, 0);
    g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
const sign = (lines, wM, hM, opts, parent, x, y, z, ry = 0) => {
  const mat = toon({ map: signTex(lines, opts) });
  const m = new THREE.Mesh(box(wM, hM, 0.07), [M.trim, M.trim, M.trim, M.trim, mat, M.trim]);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
};
const plants = [];
const potPlant = (x, y, z, parent, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.24, 0.17, 0.36, 10), M.roof, 0, 0.18, 0, g);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    const lf = add(new THREE.ConeGeometry(0.14, 0.55, 6), i % 2 ? M.leaf : M.leafBright, Math.cos(a) * 0.14, 0.48, Math.sin(a) * 0.14, g);
    lf.rotation.z = -Math.cos(a) * 0.55; lf.rotation.x = Math.sin(a) * 0.55;
  }
  plants.push(g);
  return g;
};
const chair = (x, y, z, ry, parent, mat = M.wood) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  add(box(0.46, 0.06, 0.46), mat, 0, 0.48, 0, g);
  add(box(0.46, 0.52, 0.06), mat, 0, 0.76, -0.20, g);
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) add(box(0.05, 0.48, 0.05), M.woodD, sx, 0.24, sz, g);
  return g;
};

// ---------- sky + stars ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);
const stars = (() => {
  const n = 450, a = new Float32Array(n * 3), r = P.rng(7);
  for (let i = 0; i < n; i++) {
    const th = r() * 6.283, ph = 0.12 + r() * 1.15;
    a[i * 3] = Math.cos(th) * Math.cos(ph) * 1050;
    a[i * 3 + 1] = Math.sin(ph) * 1050;
    a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 1050;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e6efff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  scene.add(p); return p;
})();

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 400);

// ---------- world helpers (from bangka-ep1) ----------
const world = new THREE.Group(); scene.add(world);
const cv = (w, h, fn) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const rep = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const corrTex = rep(cv(256, 256, (g, w, h) => {
  for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#a3adb4' : '#c7cfd4'; g.fillRect(x, 0, 16, h); }
  g.fillStyle = 'rgba(150,80,45,.28)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i * 53) % w, (i * 97) % h, 8 + (i * 7) % 20, 0, 7); g.fill(); }
}));
const waterTex = rep(cv(512, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const r = P.rng(41); g.strokeStyle = 'rgba(205,228,255,1)'; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, l = 20 + r() * 60; g.lineWidth = 3 + r() * 4;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  g.fillStyle = 'rgba(70,110,170,.25)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 40, 8 + r() * 8, 0, 0, 7); g.fill(); }
}), 26, 26);
const rainWinTex = rep(cv(256, 256, (g, w, h) => {
  g.fillStyle = '#2b477d'; g.fillRect(0, 0, w, h);
  const r = P.rng(5); g.strokeStyle = 'rgba(170,205,255,.85)'; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 22 + r() * 20); g.stroke(); }
  g.fillStyle = 'rgba(255,220,150,.9)'; for (let i = 0; i < 5; i++) g.fillRect(r() * w, r() * h, 10, 14);
}), 1, 1);
const cityTex = rep(cv(512, 256, (g, w, h) => {
  g.fillStyle = '#1d3266'; g.fillRect(0, 0, w, h);
  const r = P.rng(12);
  for (let i = 0; i < 14; i++) { const bx = i * 38 + r() * 10, bw = 30 + r() * 16, bh = 60 + r() * 150;
    g.fillStyle = '#26407c'; g.fillRect(bx, h - bh, bw, bh);
    g.fillStyle = '#ffd98a'; for (let y = h - bh + 8; y < h - 6; y += 14) for (let x = bx + 4; x < bx + bw - 6; x += 9) if (r() > 0.55) g.fillRect(x, y, 5, 7); }
}));
const courtTex = rep(cv(1024, 704, (g, w, h) => {
  g.fillStyle = '#5f8fb5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9734a'; g.fillRect(60, 60, w - 120, h - 120);
  g.strokeStyle = '#f5f1e6'; g.lineWidth = 7; g.strokeRect(60, 60, w - 120, h - 120);
  g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w / 2, h - 60); g.stroke();
  g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke();
  for (const s of [0, 1]) { const x = s ? w - 60 : 60; g.strokeRect(s ? x - 190 : x, h / 2 - 90, 190, 180);
    g.beginPath(); g.arc(x, h / 2, 270, s ? Math.PI / 2 : -Math.PI / 2, s ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); }
  g.fillStyle = 'rgba(40,60,90,.18)'; const r = P.rng(3); for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 60, 10 + r() * 20, r() * 3, 0, 7); g.fill(); }
}));
const tm = (c) => toon({ color: c });
Object.assign(M, {
  water: toon({ map: waterTex, color: '#3f7cc0' }),
  corr: toon({ map: corrTex }),
  corrRed: toon({ map: corrTex, color: '#d27b63' }),
  corrBlue: toon({ map: corrTex, color: '#8fb3d9' }),
  wallGreen: texM(P.plaster(31, 120), 1, 1, '#cfe3c4'), wallPink: texM(P.plaster(32, 10), 1, 1, '#f0cfc4'),
  wallYellow: texM(P.plaster(33, 48), 1, 1, '#f3e2a8'), wallBlueH: texM(P.plaster(34, 205), 1, 1, '#c6d8ec'),
  wallSala: texM(P.plaster(35, 30), 1, 1, '#f3e1cc'), wallVenue: texM(P.plaster(36, 40), 1, 1, '#fbefd9'),
  wallLorna: texM(P.plaster(37, 290), 1, 1, '#e8d6ea'), wallRoom: texM(P.plaster(38, 175), 1, 1, '#d5e4dc'),
  court: toon({ map: courtTex }), rainWin: toon({ map: rainWinTex }), city: toon({ map: cityTex }),
  tank: tm('#2f6fd0'), orange: tm('#ff7a1a'), rubber: tm('#4b5158'), bamboo: tm('#d8b56a'), banca: tm('#ece5d2'),
  bancaTrim: tm('#2f8f9a'), green: tm('#4ea854'), pink: tm('#f08fa8'), purple: tm('#8a4fa3'), white: tm('#fbfaf5'),
  dark: tm('#2a2d36'), cash: tm('#7fbf7a'), paper: tm('#fbf8ef'), brown: tm('#8a5a3c'), card: tm('#c79a62'),
  matR: tm('#d9534f'), matB: tm('#4a7fc1'), matY: tm('#e8c35a'), matG: tm('#5aa06a'), matP: tm('#b07ac9'),
  winLit: toon({ color: '#ffd98a', emissive: '#a8701a' }), steel: tm('#7b8794'), sofa: tm('#6d8fb3'), curtain: tm('#6a3f86'),
  coral: tm('#ee8a6f'), mustard: tm('#d9a227'), gallon: tm('#6fb7e8'), noodle: tm('#f4f0e6'),
});
for (const k of ['wallGreen', 'wallPink', 'wallYellow', 'wallBlueH', 'wallSala', 'wallVenue', 'wallLorna', 'wallRoom']) M[k].map.wrapS = M[k].map.wrapT = THREE.RepeatWrapping;

const roofPitch = (g, w, d, y, mat, a = 0.42) => {
  const L = d / 2 / Math.cos(a) + 0.35;
  for (const sd of [-1, 1]) { const m = add(box(w + 0.5, 0.1, L), mat, 0, y + Math.tan(a) * d / 4, sd * d / 4, g); m.rotation.x = sd * a; }
  for (const sd of [-1, 1]) {   // gable triangles
    const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, Math.tan(a) * d / 2); sh.lineTo(-d / 2, 0);
    const m = add(new THREE.ShapeGeometry(sh), M.wallCream, sd * (w / 2), y, 0, g); m.rotation.y = Math.PI / 2; m.material = M.wallCream;
  }
};
const winRow = (g, w, d, ys, lit = -1) => {
  const n = Math.max(1, Math.floor(w / 2.1));
  ys.forEach((wy, j) => { for (let i = 0; i < n; i++) {
    const wx = -w / 2 + (i + 0.5) * w / n;
    add(box(0.9, 1.0, 0.08), lit === i + j * n ? M.winLit : M.windowNight, wx, wy, d / 2 + 0.03, g);
    add(box(1.08, 0.1, 0.16), M.trim, wx, wy - 0.56, d / 2 + 0.06, g);
    for (const s of [-1, 1]) add(box(0.06, 1.0, 0.1), M.iron, wx + s * 0.15, wy, d / 2 + 0.07, g);
  } });
};
const house = (parent, x, z, w, d, h, wall, o = {}) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; parent.add(g);
  add(tbox(w, h, d, 3), wall, 0, h / 2, 0, g);
  winRow(g, w, d, h > 4 ? [1.5, 4.3] : [1.5], o.lit ?? -1);
  if (o.flat) { add(box(w + 0.3, 0.2, d + 0.3), M.conc, 0, h + 0.1, 0, g); for (const s of [-1, 1]) add(box(w + 0.3, 0.45, 0.12), M.conc, 0, h + 0.42, s * (d / 2 + 0.09), g); }
  else roofPitch(g, w, d, h, o.roof || M.corr);
  return g;
};
const tree = (parent, x, z, s = 1, y0 = 0) => {
  const g = new THREE.Group(); g.position.set(x, y0, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.18, 0.26, 3.4, 8), M.trunk, 0, 1.7, 0, g);
  for (const [dx, dy, dz, r] of [[0, 3.7, 0, 1.4], [0.9, 3.2, 0.3, 1.0], [-0.8, 3.3, -0.2, 1.05], [0.2, 4.4, -0.4, 0.9]]) add(new THREE.IcosahedronGeometry(r, 0), M.leaf, dx, dy, dz, g);
  plants.push(g); return g;
};
const coco = (parent, x, z, lean = 0.15) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; g.userData.lean = lean; parent.add(g);
  add(new THREE.CylinderGeometry(0.13, 0.2, 7, 8), M.trunk, 0, 3.5, 0, g);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, fr = add(box(0.35, 0.05, 2.4), i % 2 ? M.leaf : M.leafBright, Math.cos(a) * 0.9, 7.0, Math.sin(a) * 0.9, g);
    fr.rotation.y = -a + Math.PI / 2; fr.rotation.x = 0.45; }
  plants.push(g); return g;
};

// ---------- shared world helpers (the sachet premium-light blocks, 2026-12-05): glow sprites, faded light shafts,
// bulbs that glow, fluorescent tubes, hanging strips that sway, swinging things, price cards. Each set below uses them.
const PAL = ['#e5508a', '#2fa39a', '#f2b733', '#7a4fc0', '#e2453c', '#3f7fd0', '#5db04a', '#f08a2a', '#8a5a3c', '#1f2a44'];
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,.55)'); gr.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glows = [];
const glow = (parent, x, y, z, s = 1, col = '#ffd9a0') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.userData.ndSkip = true; m.renderOrder = 5; parent.add(m); glows.push(m); return m; };
const shaftTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const v = (y / 127) ** 1.6, e = Math.min(1, Math.min(x, 63 - x) / 16); g.fillStyle = `rgba(255,255,255,${(v * e).toFixed(3)})`; g.fillRect(x, 127 - y, 1, 1); }
  const t = new THREE.CanvasTexture(c); return t; })();
const shaft = (parent, pts, col = '#ffe7b0', op = 0.22) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(p[0], p[1]));
  const geo = new THREE.ShapeGeometry(sh); geo.computeBoundingBox(); { const bb = geo.boundingBox, uv = geo.attributes.uv, ps = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1), (ps.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1)); uv.needsUpdate = true; }
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, alphaMap: shaftTex, transparent: true, opacity: op * 1.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.userData.ndSkip = true; m.renderOrder = 4; parent.add(m); return m; };
const bulbMat = toon({ color: '#fff6d8', emissive: '#ffcf70', emissiveIntensity: 1.2 });
const bulb = (parent, x, y, z, wire = 0.5, shade = M.teal) => { add(new THREE.CylinderGeometry(0.008, 0.008, wire, 4), M.dark, x, y + wire / 2 + 0.08, z, parent, { cast: false });
  if (shade) add(new THREE.ConeGeometry(0.16, 0.12, 14, 1, true), shade, x, y + 0.1, z, parent);
  const b = add(new THREE.SphereGeometry(0.06, 10, 8), bulbMat, x, y + 0.02, z, parent, { cast: false });
  glow(parent, x, y, z, 1.1); return b; };
const tubeMat = toon({ color: '#f4fbff', emissive: '#cfe8ff', emissiveIntensity: 0.9 });
const tube = (parent, x, y, z, len = 1.2, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  add(box(len + 0.08, 0.05, 0.1), M.silver, 0, 0.04, 0, g, { cast: false }); const t = add(new THREE.CylinderGeometry(0.025, 0.025, len, 8), tubeMat, 0, 0, 0, g, { cast: false }); t.rotation.z = Math.PI / 2;
  for (const dx of [-len / 3, 0, len / 3]) glow(g, dx, -0.02, 0, 0.6, '#dff0ff'); return g; };
Object.assign(M, {
  wallMint: texM(P.plaster(41, 150), 1, 1, '#bfe6cf'), wallPeach: texM(P.plaster(42, 25), 1, 1, '#f6cdb0'), wallLilac: texM(P.plaster(43, 270), 1, 1, '#d8ccef'),
  wallSky: texM(P.plaster(44, 200), 1, 1, '#cfe2f2'), wallSun: texM(P.plaster(45, 45), 1, 1, '#f6e2a6'),
  shelfW: tm('#9a6a40'), cap: tm('#f6f1e6'), sackT: tm('#d9c08a'), rubber: tm('#2a2d33'), chrome: toon({ color: '#dfe6ee', emissive: '#3a4450', emissiveIntensity: 0.25 }),
  black: tm('#24262c'), coin: toon({ color: '#ffc62e', emissive: '#a86c00', emissiveIntensity: 0.42 }), card: tm('#d9b98a'), tin: tm('#c7cfd4'),
});
for (const k of ['wallMint', 'wallPeach', 'wallLilac', 'wallSky', 'wallSun']) M[k].map.wrapS = M[k].map.wrapT = THREE.RepeatWrapping;
const tileTex = (a, b, n = 8) => rep(cv(256, 256, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); g.fillStyle = a; const s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 5, j * s + 5, s * 0.3, 3); }), 3, 3);
// hanging strips (tassels, bunting, clothes on a line): sway with Wd.wind in worldState
const strips = [];
const strip = (parent, x, y, z, n, mats, ry = 0, w = 0.11, h = 0.135) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  for (let i = 0; i < n; i++) add(box(w, h, 0.01), mats[i % mats.length], 0, -h * 0.6 - i * (h + 0.007), 0, g, { cast: false });
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), M.dark, 0, -0.02, 0, g, { cast: false }); strips.push(g); g.userData.ph = strips.length * 1.7; return g; };
// bunting: a string of little triangle flags between two points
const bunting = (parent, a, b, n = 12, sag = 0.3) => { const g = new THREE.Group(); parent.add(g);
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.11, 0, 0, 0.11, 0, 0, 0, -0.24, 0], 3)); tri.computeVertexNormals();
  for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, z = a[2] + (b[2] - a[2]) * t;
    if (i < n) { const f = add(tri, toon({ color: PAL[i % PAL.length], side: THREE.DoubleSide }), x, y, z, g, { cast: false }); f.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2; strips.push(f); f.userData.ph = i * 0.9 + a[0]; } }
  return g; };
// a cardboard price card on a stick or pinned: text on both faces; swap with card.userData.set(text)
const cardTex = (txt, fg = '#c8432a', bg = '#d9b98a') => cv(256, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a40'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = fg; g.font = 'bold 92px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(txt).width, k = Math.min(1, (w * 0.86) / m);
  g.save(); g.translate(w / 2, h / 2 + 4); g.scale(k, 1); g.fillText(txt, 0, 0); g.restore(); });

// ---------- p99 world (2026-12-05) ----------
// A x = 0: a tiangge street running along x (road z 1.6..7.6). Mercy's ukay-ukay stall faces +z at x 0, z -1.2: a blue-white
//   striped tarp, two clothes racks, a table of folded piles, balikbayan boxes, cardboard price cards P100 that flip to
//   P99 (their back faces), string lights and one bulb for the night. Neighbour stalls: SAPATOS (P499) at x -5, GAMIT SA
//   BAHAY (P1,999) at x +5. The reading stage (dusk) happens in the street: two giant cards rise at z 3.2 and a big
//   cartoon eye stands at z 6.4 looking at them.
// B x = 60: the mall: shiny tiles, shop fronts with 9s, SALE banners, an escalator, the phone kiosk with the P9,999 card.
Object.assign(M, {
  asphP: toon({ color: '#8f8b93' }), tarpS: toon({ map: rep(cv(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fbfaf5' : '#2f6fd0'; g.fillRect(i * 32, 0, 32, h); } }), 6, 1), side: THREE.DoubleSide }),
  shirtMats: PAL.slice(0, 9).map((c) => tm(c)), hanger: tm('#c7cfd4'), boxB: tm('#b9895a'), tape: tm('#d9c08a'),
  eyeW: toon({ color: '#fbfaf5' }), iris: tm('#3f7fd0'), mallT: toon({ map: (() => { const t = tileTex('#eef3f6', '#c9d3dc', 6); t.repeat.set(8, 6); return t; })() }),
  kiosk: tm('#fbfaf5'), kioskF: tm('#e5508a'), screenB: tm('#1f2a44'), weight: tm('#2a2d36'), stairs: tm('#aeb6bf'),
});
// ---- a price card on a stick: front P100, back P99 (a flip of PI shows the new price) ----
const priceCards = [];
const flipCard = (parent, x, y, z, a = 'P100', b = 'P99', s = 1, list = priceCards) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 5), M.woodD, 0, -0.2, 0, g, { cast: false });
  const card = add(box(0.3, 0.19, 0.012), [M.card, M.card, M.card, M.card, toon({ map: cardTex(a) }), toon({ map: cardTex(b, '#c8432a', '#f6e2a6') })], 0, 0, 0, g);
  list.push(card); return card; };
// ---- a shirt on a hanger (sways with the wind) ----
const shirt = (parent, x, y, z, mat, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const hg = add(new THREE.TorusGeometry(0.05, 0.006, 4, 10, Math.PI), M.hanger, 0, 0.02, 0, g, { cast: false }); add(box(0.32, 0.012, 0.012), M.hanger, 0, -0.03, 0, g, { cast: false });
  add(box(0.34, 0.44, 0.03), mat, 0, -0.28, 0, g); for (const s of [-1, 1]) { const sl = add(box(0.12, 0.16, 0.03), mat, s * 0.2, -0.1, 0, g); sl.rotation.z = s * 0.5; }
  strips.push(g); g.userData.ph = x * 3 + z; return g; };
const pile = (parent, x, y, z, n, k) => { for (let i = 0; i < n; i++) { const m = add(box(0.32, 0.055, 0.25), M.shirtMats[(k + i * 3) % 9], x + Math.sin(i * 1.7 + k) * 0.02, y + 0.03 + i * 0.056, z, parent); m.rotation.y = Math.sin(i * 2.3 + k) * 0.08; } };
// ---- a market stall frame with a tarp roof and a header sign ----
const stallFrame = (parent, x, z, w, d, tarp, label, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) add(new THREE.CylinderGeometry(0.04, 0.04, sz > 0 ? 2.45 : 2.8, 6), M.iron, sx, sz > 0 ? 1.22 : 1.4, sz, g);
  const r = add(new THREE.PlaneGeometry(w + 0.5, d + 0.6), tarp, 0, 2.62, 0, g, { cast: true }); r.rotation.x = -Math.PI / 2 + 0.22;
  for (let i = 0; i < Math.round(w * 2.2); i++) add(box(0.22, 0.14, 0.01), tarp, -w / 2 - 0.1 + i * 0.45 + 0.11, 2.42, d / 2 + 0.32, g, { cast: false });
  if (label) sign(label, Math.min(w - 0.2, 3.2), 0.46, { bg: col, fg: '#fff8ea', border: '#241726', size: 120 }, g, 0, 2.1, d / 2 + 0.02);
  return g; };
const SA = new THREE.Group(); world.add(SA);
{ const gr = add(new THREE.PlaneGeometry(200, 120), M.conc, 0, -0.02, 0, SA, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const rd = add(new THREE.PlaneGeometry(200, 6), M.asphP, 0, -0.005, 4.6, SA, { cast: false }); rd.rotation.x = -Math.PI / 2;
  for (let i = -24; i < 24; i++) { const ln = add(new THREE.PlaneGeometry(1.4, 0.12), M.white, i * 3.6, 0.0, 4.6, SA, { cast: false }); ln.rotation.x = -Math.PI / 2; }
  add(box(200, 0.14, 0.3), M.conc, 0, 0.07, 1.5, SA); add(box(200, 0.14, 0.3), M.conc, 0, 0.07, 7.7, SA); }
// Mercy's ukay-ukay (x 0): two racks of shirts, the table of piles, boxes, the price cards
const mercy = stallFrame(SA, 0, -1.2, 3.6, 2.4, M.tarpS, null, null);
sign(['UKAY-UKAY', 'NI MERCY'], 2.6, 0.72, { bg: '#f2b733', fg: '#c8432a', border: '#c8432a', size: 128, font: 'Comic Sans MS, Arial Black, sans-serif' }, mercy, 0, 3.0, 1.38);
for (const [rx, rz] of [[-1.15, -0.6], [1.15, -0.6]]) { add(box(1.2, 0.03, 0.03), M.chrome, rx, 1.75, rz, mercy); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.018, 0.018, 1.75, 6), M.chrome, rx + s * 0.6, 0.875, rz, mercy);
  for (let i = 0; i < 7; i++) shirt(mercy, rx - 0.5 + i * 0.165, 1.76, rz, M.shirtMats[(i * 2 + (rx > 0 ? 3 : 0)) % 9], Math.PI / 2 - 0.2); }
add(box(2.4, 0.06, 0.95), M.woodL, 0, 0.78, 0.55, mercy); for (const sx of [-1.1, 1.1]) for (const sz of [0.15, 0.95]) add(box(0.06, 0.76, 0.06), M.woodD, sx, 0.38, sz, mercy);
{ let k = 0; for (const px of [-0.9, -0.45, 0, 0.45, 0.9]) for (const pz of [0.35, 0.78]) pile(mercy, px, 0.81, pz, 3 + ((k * 7) % 4), k++); }
for (const px of [-0.95, -0.2, 0.55]) flipCard(mercy, px, 1.33, 1.0); for (const px of [-1.15, 1.15]) flipCard(mercy, px + 0.35, 2.02, -0.42, 'P100', 'P99', 1.25);
for (const [bx, bz, s] of [[-1.55, 0.9, 1], [1.6, 0.95, 0.9], [1.55, 0.5, 0.8]]) { const b = add(box(0.55 * s, 0.5 * s, 0.5 * s), M.boxB, bx, 0.25 * s, bz, mercy); add(box(0.56 * s, 0.06, 0.08), M.tape, bx, 0.5 * s - 0.01, bz, mercy); }
// string lights along the tarp's front edge, the one bulb, the night lights
const fairyMat = toon({ color: '#fff2c8', emissive: '#ffcf70', emissiveIntensity: 0.4 }); const fairyGlows = [];
for (let i = 0; i <= 18; i++) { const t = i / 18, x = -1.9 + t * 3.8, y = 2.32 - Math.sin(t * Math.PI * 3) ** 2 * 0.12; add(new THREE.SphereGeometry(0.025, 6, 5), fairyMat, x, y, 1.45, mercy, { cast: false }); fairyGlows.push(glow(mercy, x, y, 1.5, 0.35, '#ffe0a0')); }
const stallBulb = new THREE.Group(); mercy.add(stallBulb); bulb(stallBulb, 0, 2.05, 0.3, 0.3, null);
const nightLights = []; { const a = new THREE.PointLight('#ffcf8a', 0, 7, 1.4); a.position.set(0, 1.95, 0.4); mercy.add(a); nightLights.push([a, 9]); }
// neighbours: sandals (P499) and housewares (P1,999); more stalls down the street; shops behind
const sap = stallFrame(SA, -4.6, -1.2, 3.2, 2.2, tm('#e2453c'), 'SAPATOS', '#c8432a');
add(box(2.6, 0.7, 0.7), M.woodL, 0, 0.35, 0.4, sap); for (let i = 0; i < 10; i++) { const sx = -1.1 + (i % 5) * 0.55, sz = i < 5 ? 0.2 : 0.6; for (const d of [-0.06, 0.06]) add(box(0.09, 0.025, 0.24), tm(PAL[(i + 3) % 9]), sx + d, 0.72, sz, sap); }
const nine = []; flipCard(sap, 0.9, 1.25, 0.75, 'P499', 'P499', 1.6, nine);
const gam = stallFrame(SA, 4.6, -1.2, 3.2, 2.2, tm('#2fa39a'), 'GAMIT SA BAHAY', '#2f8f9a');
add(box(2.6, 0.7, 0.7), M.woodL, 0, 0.35, 0.4, gam);
{ const rc = new THREE.Group(); rc.position.set(-0.6, 0.7, 0.4); gam.add(rc); add(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 18), M.white, 0, 0.14, 0, rc); add(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.white, 0, 0.28, 0, rc).scale.y = 0.4; add(box(0.12, 0.05, 0.02), M.red, 0, 0.12, 0.2, rc);
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.12, 0.1, 0.1, 14), tm(PAL[i + 4]), 0.35 + i * 0.32, 0.05, 0.3, rc); }
flipCard(gam, 0.4, 1.3, 0.75, 'P1,999', 'P1,999', 1.6, nine);
for (const [x, c, l, lc] of [[-9.4, tm('#2f6fd0'), 'BAGS', '#2f6fd0'], [9.4, tm('#f2b733'), 'LARUAN', '#d98a1a'], [-14, tm('#7a4fc0'), 'CELLPHONE CASE', '#7a4fc0'], [14, tm('#c8432a'), 'KAKANIN', '#c8432a']]) {
  const s = stallFrame(SA, x, -1.2, 3.4, 2.2, c, l, lc); add(box(2.8, 0.7, 0.7), M.woodL, 0, 0.35, 0.4, s); for (let i = 0; i < 5; i++) add(box(0.3, 0.2, 0.3), tm(PAL[(i * 3 + Math.abs(x)) % 9 | 0]), -1.1 + i * 0.55, 0.8, 0.4, s); }
for (const [x, w, c] of [[-10, 6, M.wallGreen], [-3.5, 6, M.wallPink], [3.5, 6, M.wallYellow], [10, 6, M.wallBlueH]]) house(SA, x, -5.6, w, 4.4, 5.0, c, { flat: true });
for (const [x, w, c] of [[-8, 6, M.wallSun], [-1, 6, M.wallMint], [6, 7, M.wallPeach], [13, 5, M.wallLilac]]) house(SA, x, 11.2, w, 4.4, 4.2, c, {});
for (const x of [-7.2, 7.2]) { add(new THREE.CylinderGeometry(0.1, 0.12, 7.5, 8), M.wood, x, 3.75, 1.3, SA); add(box(1.4, 0.08, 0.08), M.wood, x, 7.0, 1.3, SA); }
for (const dy of [6.8, 7.1]) { const w = add(new THREE.CylinderGeometry(0.01, 0.01, 14.4, 4), M.dark, 0, dy, 1.3, SA, { cast: false }); w.rotation.z = Math.PI / 2; }
bunting(SA, [-7.2, 5.6, 1.3], [7.2, 5.6, 1.3], 26, 0.6);
tree(SA, -17, -2.5, 1.0); tree(SA, 18, -3, 0.9); coco(SA, -19, 10, 0.12); coco(SA, 20, 9.5, -0.1);
// the reading stage (dusk): two giant price cards that rise out of the street, a weight, a DESIDIDO stamp, the big eye
const giantTex = (txt, lit, litCol) => { const c = document.createElement('canvas'); c.width = 768; c.height = 480; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = (k) => { const g = c.getContext('2d'); g.fillStyle = '#d9b98a'; g.fillRect(0, 0, 768, 480); g.strokeStyle = '#8a6a40'; g.lineWidth = 18; g.strokeRect(9, 9, 750, 462);
    g.font = 'bold 300px Arial Black, Arial'; g.textBaseline = 'middle'; const ws = [...txt].map((ch) => g.measureText(ch).width), W = ws.reduce((a, b) => a + b, 0); let x = 384 - W / 2;
    [...txt].forEach((ch, i) => { if (i === lit && k > 0) { g.save(); g.shadowColor = litCol; g.shadowBlur = 40 * k; g.fillStyle = litCol; g.fillText(ch, x, 260); g.restore(); } else { g.fillStyle = '#c8432a'; g.fillText(ch, x, 260); } x += ws[i]; });
    t.needsUpdate = true; };
  draw(0); return { t, draw, k: -1 }; };
const giants = [['P99', 1, '#ffd23b'], ['P100', 1, '#ff3b2f']].map(([txt, lit, col], i) => { const G = new THREE.Group(); G.position.set(i ? 0.88 : -0.88, 0, 2.4); SA.add(G);
  const tx = giantTex(txt, lit, col); const card = add(box(1.6, 1.0, 0.08), [M.card, M.card, M.card, M.card, toon({ map: tx.t }), M.card], 0, 1.6, 0, G);
  for (const s of [-0.5, 0.5]) add(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), M.woodD, s, 0.55, -0.02, G); return { G, tx, card }; });
const weight = new THREE.Group(); SA.add(weight); add(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 16), M.weight, 0, 0.21, 0, weight); add(new THREE.TorusGeometry(0.13, 0.04, 8, 16, Math.PI), M.weight, 0, 0.42, 0, weight);
sign('MAHAL', 0.5, 0.16, { bg: '#2a2d36', fg: '#ff5a4a', border: '#2a2d36', size: 120 }, weight, 0, 0.2, 0.3);
const stampTex = cv(512, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#c8432a'; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#c8432a'; g.font = 'bold 104px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DESIDIDO', w / 2, h / 2 + 6); });
const stamp = add(new THREE.PlaneGeometry(1.0, 0.375), new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, depthWrite: false }), -0.8, 1.55, 2.5, SA, { cast: false }); stamp.rotation.z = 0.18; stamp.userData.ndSkip = true;
const eye = new THREE.Group(); eye.position.set(0, 3.4, 1.6); eye.rotation.y = Math.PI; SA.add(eye);   // floats above and behind the cards, facing the camera
const eyeBall = new THREE.Group(); eye.add(eyeBall); add(new THREE.SphereGeometry(0.55, 28, 20), M.eyeW, 0, 0, 0, eyeBall);
{ const ir = add(new THREE.SphereGeometry(0.3, 20, 14, 0, Math.PI * 2, 0, 0.62), M.iris, 0, 0, 0, eyeBall); ir.rotation.x = -Math.PI / 2; ir.scale.setScalar(1.86);
  const pu = add(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, 0.3), M.dark, 0, 0, 0, eyeBall); pu.rotation.x = -Math.PI / 2; pu.scale.setScalar(3.75); }
const lidTop = add(new THREE.SphereGeometry(0.57, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.cream, 0, 0, 0, eye); lidTop.rotation.x = 0.75;   // the lid tilts away from the iris (the eye group is turned to face +z)

// === SET B: the mall (x = 60) ===
const SB = new THREE.Group(); SB.position.set(60, 0, 0); world.add(SB);
{ const fl = add(new THREE.PlaneGeometry(24, 18), M.mallT, 0, 0, 0, SB, { cast: false }); fl.rotation.x = -Math.PI / 2; }
add(tbox(24, 4.4, 0.25, 2), M.wallCream, 0, 2.2, -4.6, SB); add(box(24, 0.3, 18), M.white, 0, 4.5, 0, SB, { cast: false });
for (let x = -9; x <= 9; x += 6) { add(box(0.5, 4.4, 0.5), M.white, x, 2.2, -3.6, SB); }
for (let x = -10; x <= 10; x += 4) for (let z = -3; z <= 5; z += 4) { add(box(1.6, 0.04, 0.6), toon({ color: '#ffffff', emissive: '#eef6ff', emissiveIntensity: 0.9 }), x, 4.33, z, SB, { cast: false }); }
const mallNines = [];   // the shop price cards with a 9 (they glow in a wave at the end)
const shopFront = (x, label, col, txt2) => { const g = new THREE.Group(); g.position.set(x, 0, -4.45); SB.add(g);
  add(box(5.2, 2.9, 0.05), toon({ color: '#dff0fb', emissive: '#bcd8ee', emissiveIntensity: 0.25 }), 0, 1.45, 0.02, g, { cast: false });
  for (const s of [-2.6, 2.6]) add(box(0.12, 3.0, 0.14), M.steel, s, 1.5, 0.06, g); add(box(5.3, 0.12, 0.14), M.steel, 0, 2.95, 0.06, g);
  sign(label, 4.2, 0.6, { bg: col, fg: '#fbfaf5', border: '#fbfaf5', size: 120 }, g, 0, 3.45, 0.1);
  if (txt2) mallNines.push(sign(txt2, 1.3, 0.5, { bg: '#fbfaf5', fg: '#c8432a', border: '#c8432a', size: 120 }, g, 1.2, 1.7, 0.08));
  for (let i = 0; i < 4; i++) add(box(0.5, 0.7, 0.4), tm(PAL[(i * 2 + Math.abs(x)) % 9 | 0]), -1.8 + i * 0.65, 0.35, -0.3, g); return g; };
shopFront(-7.5, 'SHOES', '#c8432a', 'P499'); shopFront(-1.8, 'SALE 50% OFF', '#e5508a', 'P199'); shopFront(4.0, 'HOME & KITCHEN', '#2f8f9a', 'P1,999');   // plain words, no shop names
// the escalator on the right
{ const es = new THREE.Group(); es.position.set(9.5, 0, -1.5); SB.add(es); const st = add(box(1.2, 0.3, 6.2), M.stairs, 0, 2.1, 0, es); st.rotation.x = 0.62;
  for (const s of [-0.65, 0.65]) { const gl = add(box(0.06, 0.9, 6.2), M.glass, s, 2.6, 0, es, { cast: false }); gl.rotation.x = 0.62; const rl = add(box(0.1, 0.08, 6.3), M.dark, s, 3.05, -0.1, es); rl.rotation.x = 0.62; } }
// SALE banners
for (const [x, z] of [[-5, 1.5], [3, 2.5], [-9, -1], [7, -0.5]]) { const b = sign(['SALE', '!!!'], 0.8, 1.4, { bg: '#c8432a', fg: '#fbfaf5', border: '#f2c14e', size: 150 }, SB, x, 3.4, z); strips.push(b); b.userData.ph = x; }
// the phone kiosk at the centre: counter, glass top, display phones, the CELL ZONE header, the P9,999 card
const kiosk = new THREE.Group(); SB.add(kiosk);
add(box(2.6, 0.95, 1.0), M.kiosk, 0, 0.475, 0, kiosk); add(box(2.64, 0.2, 1.04), M.kioskF, 0, 0.85, 0, kiosk); add(box(2.6, 0.04, 1.0), M.glass, 0, 0.97, 0, kiosk, { cast: false });
for (const s of [-1.25, 1.25]) add(box(0.06, 2.4, 0.06), M.steel, s, 1.2, -0.45, kiosk); sign('CELLPHONES', 2.6, 0.42, { bg: '#e5508a', fg: '#fbfaf5', border: '#fbfaf5', size: 120 }, kiosk, 0, 2.35, -0.45);
const phoneScr = (i) => cv(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ['#3f7fd0', '#e5508a', '#2fa39a', '#f08a2a', '#7a4fc0'][i]); gr.addColorStop(1, '#1f2a44'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('12:00', w / 2, 70); for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(16 + (k % 4) * 28, 150 + Math.floor(k / 4) * 32, 20, 20); } });
for (let i = 0; i < 5; i++) { const ph = new THREE.Group(); ph.position.set(-0.9 + i * 0.45, 1.0, -0.15); ph.rotation.x = -0.25; kiosk.add(ph); add(box(0.13, 0.26, 0.015), M.screenB, 0, 0.14, 0, ph);
  add(new THREE.PlaneGeometry(0.115, 0.235), new THREE.MeshBasicMaterial({ map: phoneScr(i) }), 0, 0.14, 0.009, ph, { cast: false }); add(box(0.06, 0.04, 0.06), M.steel, 0, 0.0, 0, ph); }
const bigTex = cv(640, 420, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 110); g.fillStyle = '#fbfaf5'; g.font = 'bold 84px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('SALE!', w / 2, 86);
  g.fillStyle = '#241726'; g.font = 'bold 150px Arial Black, Arial'; g.fillText('P9,999', w / 2, 290); g.fillStyle = '#8a8f96'; g.font = 'bold 44px Arial'; g.fillText('dati: P12,999', w / 2, 380); g.strokeStyle = '#8a8f96'; g.lineWidth = 5; g.beginPath(); g.moveTo(190, 366); g.lineTo(450, 366); g.stroke(); });
const bigCard = new THREE.Group(); bigCard.position.set(-1.25, 0, 0.75); bigCard.rotation.y = 0.12; SB.add(bigCard);
add(box(1.0, 0.66, 0.03), [M.white, M.white, M.white, M.white, toon({ map: bigTex }), M.white], 0, 1.55, 0, bigCard); add(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6), M.steel, 0, 0.62, -0.03, bigCard); add(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 14), M.steel, 0, 0.015, 0, bigCard);
for (const [x, z] of [[-6, 4], [6.5, 3.5]]) potPlant(x, 0, z, SB, 1.5);

// ---------- added for the full story (2026-12-05) ----------
// the hook: a one-peso coin that spins between the two cards
const coinTex = cv(256, 256, (g, w, h) => { g.fillStyle = '#e0b84e'; g.beginPath(); g.arc(w / 2, h / 2, 126, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a57c22'; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, h / 2, 104, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#6e5112'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 128px Arial Black, Arial'; g.fillText('1', w / 2, h / 2 - 16);
  g.font = 'bold 42px Arial Black, Arial'; g.fillText('PISO', w / 2, h / 2 + 70); });
const bigCoin = new THREE.Group(); bigCoin.position.set(0, 1.55, 2.55); SA.add(bigCoin);
{ const face = toon({ map: coinTex }); const bt = coinTex.clone(); bt.center.set(0.5, 0.5); bt.rotation = Math.PI; bt.needsUpdate = true; const back = toon({ map: bt });
  const c = add(new THREE.CylinderGeometry(0.24, 0.24, 0.045, 36), [M.coin, face, back], 0, 0, 0, bigCoin); c.rotation.set(Math.PI / 2, Math.PI / 2, 0); }   // the face text upright; the back cap turned 180 so it reads upright mid-spin
// the reading stage: an arrow that grows left to right under the cards, the NINETIES tag, the LEFT-DIGIT EFFECT label
const arrow = new THREE.Group(); arrow.position.set(-1.65, 0.95, 2.78); SA.add(arrow);
const arrowShaft = add(box(1, 0.09, 0.03), tm('#f2b733'), 0.5, 0, 0, arrow, { cast: false });
const arrowHead = add(new THREE.ConeGeometry(0.13, 0.24, 3), tm('#f2b733'), 1, 0, 0, arrow, { cast: false }); arrowHead.rotation.z = -Math.PI / 2;
const tag90 = sign(['NINETIES', 'PA LANG!'], 0.95, 0.44, { bg: '#2f9a4a', fg: '#fbf8ef', border: '#241726', size: 120 }, SA, -0.88, 2.45, 2.5);
const ldLabel = sign('LEFT-DIGIT EFFECT', 2.6, 0.36, { w: 1800, h: 256, bg: '#1f2a44', fg: '#f2c14e', border: '#f2c14e', size: 130 }, SA, 0, 0.6, 2.8);
// the three store tests: a board each, a grey bar (price without a 9) and a red bar (with a 9) that grow
const testBoards = [];
for (let k = 0; k < 3; k++) { const G = new THREE.Group(); G.position.set(-1.15 + k * 1.15, 0, 2.9); SA.add(G);   // shown at 0.72 scale (world_state)
  add(box(1.5, 1.25, 0.05), M.white, 0, 1.55, 0, G); for (const s of [-0.6, 0.6]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), M.woodD, s, 0.47, -0.03, G);
  sign(`PAGSUBOK ${k + 1}`, 1.3, 0.24, { w: 1400, h: 256, bg: '#2f6fd0', fg: '#fbfaf5', border: '#241726', size: 130 }, G, 0, 2.03, 0.03);
  const a = add(box(0.36, 1, 0.04), tm('#9aa1ab'), -0.3, 1.12, 0.05, G, { cast: false }), b = add(box(0.36, 1, 0.04), tm('#c8432a'), 0.3, 1.12, 0.05, G, { cast: false });
  sign('WALANG 9', 0.56, 0.12, { bg: '#fbfaf5', fg: '#4a4f5a', border: '#fbfaf5', size: 120 }, G, -0.3, 1.04, 0.04);
  sign('MAY 9', 0.56, 0.12, { bg: '#fbfaf5', fg: '#c8432a', border: '#fbfaf5', size: 120 }, G, 0.3, 1.04, 0.04);
  testBoards.push({ G, a, b, ha: [0.4, 0.36, 0.42][k], hb: [0.66, 0.62, 0.7][k] }); }
// Kaye's savings: a glass jar on the box by the stall, the coins rise in it; a month calendar on the front post
const jar = new THREE.Group(); jar.position.set(1.6, 0.47, -0.25); SA.add(jar);
add(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 20, 1, true), M.glass, 0, 0.13, 0, jar, { cast: false });
add(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 20), tm('#e5508a'), 0, 0.27, 0, jar);
const jarCoins = add(new THREE.CylinderGeometry(0.09, 0.09, 1, 20), M.coin, 0, 0, 0, jar, { cast: false });
const MONTHS = ['ENERO', 'PEBRERO', 'MARSO', 'ABRIL', 'MAYO'];
const monTex = { c: document.createElement('canvas'), key: -1 }; monTex.c.width = 256; monTex.c.height = 320; monTex.t = new THREE.CanvasTexture(monTex.c); monTex.t.colorSpace = THREE.SRGBColorSpace;
const setMonth = (n) => { if (n === monTex.key) return; monTex.key = n; const g = monTex.c.getContext('2d'), w = 256, h = 320;
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 84); g.fillStyle = '#fbf8ef'; g.textAlign = 'center';
  g.font = `bold ${MONTHS[n].length > 6 ? 40 : 48}px Arial Black, Arial`; g.fillText(MONTHS[n], w / 2, 60);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const d = r * 7 + c - (n * 3) % 7; g.fillStyle = d >= 0 && d < 30 ? '#d8d2c2' : '#fbf8ef'; g.fillRect(14 + c * 33, 100 + r * 42, 28, 34); }
  g.fillStyle = '#241726'; for (const x of [70, 186]) g.fillRect(x - 6, 0, 12, 22); monTex.t.needsUpdate = true; };
setMonth(0);
const monCal = add(box(0.3, 0.38, 0.015), [M.card, M.card, M.card, M.card, toon({ map: monTex.t }), M.card], 1.8, 1.3, 0.06, SA, { cast: false });
// the mall: Kaye's cash on the counter
const cash = new THREE.Group(); cash.position.set(0.25, 0.99, 0.28); kiosk.add(cash);
for (let i = 0; i < 6; i++) { const b = add(box(0.26, 0.012, 0.12), tm('#7fa6d8'), Math.sin(i * 2.1) * 0.02, i * 0.012, Math.cos(i * 1.7) * 0.015, cash, { cast: false }); b.rotation.y = Math.sin(i * 1.3) * 0.15; }

// ---------- clouds (painted billboards far away) ----------
const clouds = [];
{
  const r = P.rng(90);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400;
    const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 550 + r() * 250;
    m.position.set(Math.cos(a) * d, 110 + r() * 140, Math.sin(a) * d);
    m.scale.setScalar(140 + r() * 120);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// ---------- 3D effects: rain, ripples, puffs, drips, glints (all 3D, no 2D stickers) ----------
const fxG = new THREE.Group(); scene.add(fxG);
const fxM = {
  rain: new THREE.MeshBasicMaterial({ color: '#b4d2ff', transparent: true, opacity: 0.6 }),
  ripple: new THREE.MeshBasicMaterial({ color: '#dce9ff', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
  puff: toon({ color: '#dfe6ee' }),
  steam: toon({ color: '#f6f6f2' }),
  drop: toon({ color: '#9fc7ff' }),
  glint: new THREE.MeshBasicMaterial({ color: '#fff6c8' }),
};
const pool = (geo, n, ink = true) => {
  const a = [];
  for (let i = 0; i < n; i++) { const m = add(geo, fxM.puff, 0, 0, 0, fxG, { cast: false, recv: false }); m.visible = false; if (!ink) m.userData.ndSkip = true; a.push(m); }
  let k = 0;
  return {
    reset: () => { for (const m of a) m.visible = false; k = 0; },
    take: (mat) => { if (k >= a.length) return null; const m = a[k++]; m.visible = true; m.material = mat; m.rotation.set(0, 0, 0); m.scale.setScalar(1); return m; },
  };
};
const Prain = pool(box(0.016, 0.42, 0.016), 340, false);
const Pring = pool(new THREE.RingGeometry(0.1, 0.14, 20), 60, false);
const Ppuff = pool(new THREE.IcosahedronGeometry(0.12, 1), 60, true);
const Pdrop = pool(new THREE.SphereGeometry(0.03, 6, 5), 40, true);
const Pglint = pool(box(0.02, 0.22, 0.02), 8, false);

function fxState(f, E) {
  Prain.reset(); Pring.reset(); Ppuff.reset(); Pdrop.reset(); Pglint.reset();
  if (E.rain) {
    const { c, y0 = 0, r = 6, n = 260, wind = 0.25, h = 7 } = E.rain;
    for (let i = 0; i < n; i++) {
      const m = Prain.take(fxM.rain); if (!m) break;
      const rx_ = ((i * 1.37) % 1) * 2 * r - r + Math.sin(i * 7.1) * 0.3, rz_ = ((i * 0.6180339) % 1) * 2 * r - r;
      const yy = h - ((f * 0.34 + i * 0.731) % h);
      m.position.set(c[0] + rx_ + wind * (h - yy) * 0.3, y0 + yy, c[1] + rz_); m.rotation.z = -wind * 0.3;
      if (m.position.distanceToSquared(camera.position) < 1.96) m.visible = false;
    }
  }
  if (E.ripples) {
    const { c, y, r = 5, n = 40 } = E.ripples;
    for (let i = 0; i < n; i++) {
      const per = 16, ph = (f + i * 7) % per, cyc = Math.floor((f + i * 7) / per);
      const m = Pring.take(fxM.ripple); if (!m) break;
      const a = (i * 2.399 + cyc * 1.7) % 6.283, d = r * Math.sqrt(((i * 0.618 + cyc * 0.37) % 1));
      m.position.set(c[0] + Math.cos(a) * d, y + 0.06, c[1] + Math.sin(a) * d); m.rotation.x = -Math.PI / 2;
      m.scale.setScalar(0.6 + ph / per * 2.6);
    }
  }
  for (const p of E.puffs || []) { const m = Ppuff.take(p.mat === 'steam' ? fxM.steam : fxM.puff); if (!m) break; m.position.set(...p.pos); m.scale.setScalar(p.size); }
  for (const p of E.drops || []) { const m = Pdrop.take(fxM.drop); if (!m) break; m.position.set(...p); }
  for (const g of E.glints || []) {
    for (const rz of [0, Math.PI / 2]) { const m = Pglint.take(fxM.glint); if (!m) break; m.position.set(g[0], g[1], g[2]); m.scale.setScalar(g[3]); m.rotation.z = rz + f * 0.05; }
  }
}


// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.4 },
  fogCol: { value: new THREE.Color() }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, dark: { value: 0 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, dark; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    // premium light (Version Six kit): shade never goes muddy - deep shadows lift toward a cool plum, ink is a dark plum
    float l0 = dot(c, vec3(.299,.587,.114));
    c = mix(c, c*.8 + vec3(.11,.10,.17), (1. - smoothstep(.04, .42, l0)) * .55);
    c = mix(c, vec3(.075,.05,.075), e * .9);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), max(flash, 0.));
    c = mix(c, vec3(0.), dark);
    gl_FragColor = vec4(c,1.);
  }`,
}));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.));
  }`,
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  stars.visible = !!L.stars;
  clouds.forEach((c) => c.material.color.set(L.cloud || '#ffffff'));
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

// ---------- per-frame world ----------
const camYaw = new THREE.Vector3();
// ---------- per-frame world (p99) ----------
// Wd: wind, night (0..1: fairy lights, bulb, stall light), flip (0..1: Mercy's cards turn from P100 to P99 in a wave
// left to right; 1 = all P99), giants (0..1: the giant cards rise out of the street), lit [l99, l100] (0..1 glow on the
// left digit), weight (0..1 drop onto P100), stamp (0..1 slam), eye (-1..1 the iris looks left..right), eyeOn (0/1),
// nines (0..1 the P499 / P1,999 cards pop), flies [[x0, y0, z0, x1, y1, z1, t, arc]] coins in the air.
const cl01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const flyers = []; { for (let i = 0; i < 16; i++) { const c = add(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 14), M.coin, 0, -9, 0, world, { cast: false });
  const s = add(box(0.3, 0.36, 0.02), M.shirtMats[i % 9], 0, -9, 0, world, { cast: false }); c.visible = s.visible = false; flyers.push([c, s]); } }
const sp = (v) => Math.max(0.001, v);
function worldState(Wd, f, cam) {
  const wind = Wd.wind ?? 1, night = Wd.night ?? 0;
  strips.forEach((s) => { s.rotation.z = Math.sin(f * 0.05 + s.userData.ph) * 0.06 * wind; s.rotation.x = Math.sin(f * 0.037 + s.userData.ph * 1.3) * 0.05 * wind; });
  plants.forEach((p, i) => { p.rotation.z = (p.userData.lean || 0) + Math.sin(f * 0.06 + i * 1.3) * 0.03 * wind; });
  glows.forEach((g, i) => { g.quaternion.copy(cam.quaternion); g.scale.setScalar(1 + 0.04 * Math.sin(f * 0.13 + i)); });
  // night: the string lights and the bulb come on
  fairyMat.emissiveIntensity = 0.4 + night * 1.6; fairyGlows.forEach((g, i) => { g.visible = night > 0.2; g.material.opacity = night * (0.7 + 0.3 * Math.sin(f * 0.2 + i)); });
  stallBulb.visible = night > 0.2; nightLights.forEach(([l, k]) => { l.intensity = night * k; });
  // the price cards turn from P100 to P99 in a wave (a flip of PI shows the back face)
  const fl = Wd.flip ?? 0; priceCards.forEach((c, i) => { const u = cl01(fl * 1.6 - i * 0.12); c.rotation.y = Math.PI * (u < 1 ? u * u * (3 - 2 * u) : 1); });
  const np = Wd.nines ?? 1; nine.forEach((c, i) => { if (Array.isArray(np)) { c.parent.scale.setScalar(sp(np[i] ?? 1) * 1.6); return; }   // an array = one pop value per card
    const v = cl01(np * 1.4 - i * 0.4); c.parent.scale.setScalar(sp(v < 1 ? Math.sin(v * Math.PI / 2) * (1 + 0.3 * Math.sin(v * Math.PI)) : 1) * 1.6); });
  // the reading stage
  const gr = Wd.giants ?? 0; giants.forEach((G, i) => { const v = cl01(gr * 1.3 - i * 0.3); G.G.visible = v > 0.001; G.G.position.y = -3.0 * (1 - (v < 1 ? 1 - (1 - v) ** 3 : 1));
    const lit = (Wd.lit || [0, 0])[i]; const k = Math.round(lit * 12) / 12; if (k !== G.tx.k) { G.tx.k = k; G.tx.draw(k); } });
  const wt = Wd.weight ?? 0; weight.visible = wt > 0; weight.position.set(0.88, lerp(6, 2.1, cl01(wt) ** 2), 2.4);
  giants[1].card.rotation.z = wt >= 1 ? Math.sin(Math.min(1, (Wd.wt1 ?? 0)) * 6) * 0.02 : 0;
  const st = Wd.stamp ?? 0; stamp.visible = st > 0; stamp.scale.setScalar(sp(st > 0 ? lerp(2.2, 1, cl01(st)) : 0)); stamp.material.opacity = cl01(st * 2);
  eye.visible = !!Wd.eyeOn; eyeBall.rotation.y = (Wd.eye ?? 0) * 0.55; eyeBall.rotation.x = -0.3;   // the iris looks down at the cards and scans left to right
  // coins in the air
  // added for the full story: coin (pop scale) + coinSpin, arrow (0..1 grows left to right), tag90, label, boards [3 pops],
  // bars [3 x 0..1], jar (0..1 coin level), month (0..4), big (the P9,999 card's pop) + bigSpin, mall9 (0..1 glow wave), cash
  const co = Wd.coin ?? 0; bigCoin.visible = co > 0.001; bigCoin.scale.setScalar(sp(co)); bigCoin.rotation.y = Wd.coinSpin ?? 0;
  const ar = cl01(Wd.arrow ?? 0); arrow.visible = ar > 0.001; arrowShaft.scale.x = sp(3.2 * ar); arrowShaft.position.x = 1.6 * ar; arrowHead.position.x = 3.2 * ar + 0.1;
  const t9 = Wd.tag90 ?? 0; tag90.visible = t9 > 0.001; tag90.scale.setScalar(sp(t9));
  const lb = Wd.label ?? 0; ldLabel.visible = lb > 0.001; ldLabel.scale.setScalar(sp(lb));
  testBoards.forEach((T, k) => { const v = (Wd.boards || [0, 0, 0])[k] ?? 0; T.G.visible = v > 0.001; T.G.scale.setScalar(sp(v) * 0.72);
    const b = cl01((Wd.bars || [0, 0, 0])[k] ?? 0), ea = 1 - (1 - b) ** 3; T.a.scale.y = sp(T.ha * ea); T.a.position.y = 1.12 + T.ha * ea / 2;
    const eb = 1 - (1 - cl01(b * 1.25 - 0.25)) ** 3; T.b.scale.y = sp(T.hb * eb); T.b.position.y = 1.12 + T.hb * eb / 2; });
  const jl = cl01(Wd.jar ?? 0); jarCoins.visible = jl > 0.01; jarCoins.scale.y = sp(jl * 0.22); jarCoins.position.y = 0.01 + jl * 0.11;
  setMonth(Math.max(0, Math.min(4, Math.floor(Wd.month ?? 0))));
  const bg = Wd.big ?? 1; bigCard.scale.setScalar(sp(bg)); bigCard.rotation.y = 0.12 + (Wd.bigSpin ?? 0);
  const m9 = Wd.mall9 ?? 0; mallNines.forEach((s, i) => { const u = cl01(m9 * 1.6 - i * 0.25); s.scale.setScalar(1 + 0.3 * Math.sin(u * Math.PI)); });
  cash.visible = !!Wd.cash;
  // things in the air: kind 0 coin, 1 shirt
  flyers.forEach((p) => p.forEach((m) => { m.visible = false; }));
  (Wd.flies || []).forEach((F, i) => { const pair = flyers[i]; if (!pair || F[6] <= 0 || F[6] >= 1) return; const t = F[6], c = pair[F[8] ?? 0] || pair[0];
    c.visible = true; c.position.set(lerp(F[0], F[3], t), lerp(F[1], F[4], t) + Math.sin(t * Math.PI) * (F[7] ?? 0.4), lerp(F[2], F[5], t)); c.rotation.set(t * 11 + i, 0, t * 7); });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.depthWrite = (a.alpha ?? 1) > 0.95;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    c.mesh.userData.ndSkip = (a.alpha ?? 1) < 0.95;
    if (a.blob !== false) {
      c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.02, a.z);
      c.blob.scale.set(0.95 * s, 0.6 * s, 1); c.blob.material.opacity = a.alpha ?? 1;
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

// ---- moving dissolve (stickguy-remastered skill, scripts/xfade.md): draws one view per shot, mixes them while C.xf runs ----
const rtXA = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), rtXB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const xfU = { a: { value: rtXA.texture }, b: { value: rtXB.texture }, t: { value: 0 } };
const xfScene = fs(new THREE.ShaderMaterial({ uniforms: xfU, depthTest: false, depthWrite: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 vUv;
    void main(){ gl_FragColor = linearToOutputTexel(vec4(mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, t), 1.)); }` }));
xfScene.children[0].material.toneMapped = false;

const drawView = (f, S, C, D, target) => {
  const L = lightFor(S, f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const Wd = worldFor(S, f); worldState(Wd, f, camera);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsFor(S, f, T)], camera);
  fxState(f, fxFor(S, f));
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  clouds.forEach((c) => c.quaternion.copy(camera.quaternion));
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  const sv = stars.visible; stars.visible = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  stars.visible = sv; scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.px.value = 1.9; inkU.flash.value = C.flash || 0; inkU.dark.value = C.dark || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(target); renderer.render(dofScene, fsCam);
};

window.renderFrame = (f) => {
  const C = camAt(f);
  if (C.xf) {
    drawView(f, C.xf.from.shot, C.xf.from, dofOf(C.xf.from), rtXA);
    drawView(f, shotAt(f), C, dofOf(C), rtXB);
    xfU.t.value = C.xf.t; renderer.setRenderTarget(null); renderer.render(xfScene, fsCam);
  } else drawView(f, shotAt(f), C, dofAt(f), null);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
