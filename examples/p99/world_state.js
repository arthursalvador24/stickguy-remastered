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
