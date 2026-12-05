# Moving dissolve (`in: 'xf'`): the drop-in for a project's main.js

His most common scene change is a 6-14 frame cross-dissolve where the outgoing shot keeps moving while the new one
fades in (docs/07 §2.3 #8; drama and horror use longer ones: `PACE.xf` 8 / 12 / 14 frames). `flight.js` computes it;
the project's renderer has to draw two views and mix them. Tested 2026-12-05 on a scratch copy of huwag-hamunin
Part 1 (shot "where", day stands into the night barracks): both shots keep their own light, world and cast.

## 1. story.js: export the camera's `dofOf` and per-shot lookups
```js
export const shotAt = FL.shotAt, camAt = FL.camAt, dofAt = FL.dofAt, dofOf = FL.dofOf;
// per-shot versions: during a dissolve the outgoing shot's world and cast are drawn while the new one fades in
export const actorsFor = (S, f, T) => { /* the body of your actorsAt, with S instead of shotAt(f) */ };
export const worldFor = (S, f) => (S.world ? S.world(f) : {});
export const fxFor = (S, f) => (S.fx ? S.fx(f) : {});
export const actorsAt = (f, T) => actorsFor(shotAt(f), f, T);
export const worldAt = (f) => worldFor(shotAt(f), f);
export const fxAt = (f) => fxFor(shotAt(f), f);
```
`worldState(Wd, f)` must SET the world from `Wd` (visibility, positions), never add to it, because a dissolve frame
calls it twice.

## 2. main.js: import them and replace `window.renderFrame`
Add `dofOf, actorsFor, worldFor, fxFor` to the import from './story.js', then replace the whole
`window.renderFrame = (f) => { ... return true; };` block with the code below. Frames without a dissolve take exactly
the old path. It needs the engine's own `rtColor, rtNd, rtInk, inkScene, inkU, dofScene, dofU, fs, fsCam, rx, applyLight,
placeSun, drawActors, fxState, swapForNd, sky, stars` (all in the kit's main_template.js).
```js
// ---- moving dissolve (stickguy-remastered skill, scripts/xfade.md): draws one view per shot, mixes them while C.xf runs ----
const rtXA = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), rtXB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const xfU = { a: { value: rtXA.texture }, b: { value: rtXB.texture }, t: { value: 0 } };
const xfScene = fs(new THREE.ShaderMaterial({ uniforms: xfU, depthTest: false, depthWrite: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 vUv;
    void main(){ gl_FragColor = linearToOutputTexel(vec4(mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, t), 1.)); }` }));
xfScene.children[0].material.toneMapped = false;

// one finished view (world, cast, FX, ink, depth of field) of shot S through camera state C into `target` (null = screen)
const drawView = (f, S, C, D, target) => {
  const L = lightFor(S, f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const Wd = worldFor(S, f); worldState(Wd, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsFor(S, f, T)], camera);
  fxState(f, fxFor(S, f));
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  const sv = stars.visible; stars.visible = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  stars.visible = sv; scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.px.value = 2.5; inkU.flash.value = C.flash || 0; inkU.dark.value = C.dark || 0; inkU.vig.value = L.vig ?? 0.22;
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
```

## 3. Use it
A shot with `in: 'xf'` dissolves from the last composition of the shot before. Rules from the reference videos:
- Both sides moving the same way (the outgoing view keeps its last speed automatically; aim the incoming comp's drift
  the same way).
- Use it for a change of place or time inside one story beat; `dip` (through black) for a time jump; a camera move
  (fly) when the two places can be joined in one world.
- His drama ("Every Memory Has a Price") changes almost every scene with soft dissolves; comedy uses them about
  once every 6-10 s.
- A dissolve frame renders two views, so it costs about twice the time.
