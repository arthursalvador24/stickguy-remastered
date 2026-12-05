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
