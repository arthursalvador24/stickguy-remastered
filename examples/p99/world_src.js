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
