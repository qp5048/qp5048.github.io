// The stage: one canvas with the lit wall, the big word and the bottle in front of it.
// The word is painted on the wall, so the glass bends it and the shadow falls on it.
import * as THREE from "three";
import { Studio } from "./studio.js";
import { makeBottle } from "./bottle.js";
import { makePace, touch } from "./pace.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outSoft = (t) => 1 - Math.pow(1 - t, 4);

// a word and, for each column of it, which letter that column belongs to
export function makeWord() {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 2048; c.height = 1000;
  const tex = new THREE.CanvasTexture(c), idx = new Uint8Array(512 * 4), map = new THREE.DataTexture(idx, 512, 1); tex.anisotropy = 4;
  return { tex, map, write(text) {
    g.clearRect(0, 0, 2048, 1000); g.fillStyle = "#fff"; g.font = '500px "Libre Caslon Display", Georgia, serif';
    const size = 500 * Math.min(1.7, 2010 / g.measureText(text).width); g.font = `${size}px "Libre Caslon Display", Georgia, serif`;
    const x0 = 1024 - g.measureText(text).width / 2; g.fillText(text, x0, 500 + size * .24);
    for (let i = 0; i < 512; i++) { let n = 0; while (n < text.length - 1 && x0 + g.measureText(text.slice(0, n + 1)).width < i * 4) n++; idx[i * 4] = (255 * n) / Math.max(1, text.length - 1); }
    tex.needsUpdate = map.needsUpdate = true;
  } };
}

export function makeStage(canvas, { calm, onPaint }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const studio = new Studio(renderer), U = studio.wall, L = studio.shared.uL.value;
  const pace = makePace(touch ? Math.min(devicePixelRatio, 2) : Math.min(2, Math.max(1.5, devicePixelRatio)), touch ? 1.25 : 1, () => size());
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 80); cam.position.set(0, 0, 13);
  let now = makeWord(), old = makeWord(); U.words.value = 1;
  studio.metal("guld");

  // dust that hangs in the shafts of light
  const D = touch ? 60 : 110, dpos = new Float32Array(D * 3), dseed = new Float32Array(D * 4); for (let i = 0; i < D; i++) { dpos[i * 3] = Math.random() * 2 - 1; dpos[i * 3 + 1] = Math.random() * 2 - 1; for (let j = 0; j < 4; j++) dseed[i * 4 + j] = Math.random(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3)); dg.setAttribute("seed", new THREE.BufferAttribute(dseed, 4));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: studio.shared.uT, air: { value: studio.rays.texture }, uHi: studio.shared.uHi, px: { value: 1 } },
    vertexShader: `attribute vec4 seed; uniform float uT, px; uniform sampler2D air; varying float a;
      void main(){ vec2 q = position.xy + vec2(sin(uT * .13 * (.4 + seed.x) + seed.y * 40.) * .09 - uT * .006 * seed.z, sin(uT * .1 + seed.z * 30.) * .06 - uT * .009 * (.3 + seed.x)); q = mod(q + 1., 2.) - 1.;
        float glow = textureLod(air, q * .5 + .5, 0.).r; a = glow * (.35 + .65 * sin(uT * (.5 + seed.w) + seed.x * 50.) * .5 + .3) * (.35 + .65 * seed.y); gl_PointSize = px * (1.4 + pow(seed.w, 4.) * 9.); gl_Position = vec4(q, 0., 1.); }`,
    fragmentShader: "uniform vec3 uHi; varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(pow(uHi, vec3(.45)), vec3(1.), .6), a * 1.5 * smoothstep(1., .2, d)); }" }));
  dust.frustumCulled = false; dust.renderOrder = 8; dust.layers.set(2); scene.add(dust);

  let W = 1, H = 1, viewH = 1, viewW = 1, bottle = null, leaving = null, scent = null, metal = "guld", words = "";
  let swap = 1, swapDir = 1, turn = .3, goal = .3, speed = 0, spin = 0, pull = null, pose = { x: .5, y: .5, h: .7, w: 1, word: 1, e: 0 }, seen = true, raf = 0, last = 0, idle = 0, aim = { x: 0, y: 0 }, moved = -9;
  const dye = { a: new THREE.Color(), b: new THREE.Color(), c: new THREE.Color(), hi: new THREE.Color() }, sh = studio.shared;

  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height;
    studio.size(W, H, pace.dpr); cam.aspect = W / H; cam.updateProjectionMatrix();
    viewH = 2 * 13 * Math.tan(THREE.MathUtils.degToRad(12)); viewW = viewH * cam.aspect; dust.material.uniforms.px.value = pace.dpr * Math.min(1.3, H / 800);
    wake();
  }
  const place = (b, t, dir, dt) => { // t: -1 waiting .. 0 on stage .. 1 gone
    const k = Math.min((pose.h * viewH) / b.height, (pose.w * viewW) / b.width), sway = calm ? 0 : Math.sin(idle * .95) * .045, lean = clamp(-speed * .055, -.2, .2) + sway + t * -.34 * dir;
    b.root.scale.setScalar(k * (1 - Math.abs(t) * .2)); b.root.rotation.set(calm ? 0 : Math.sin(idle * .6) * .02, turn + spin + t * 2.8 * dir, lean);
    // it leans around its middle
    const half = (b.height * k) / 2, cx = (pose.x - .5) * viewW + t * dir * viewW * .78, cy = (.5 - pose.y) * viewH + (calm ? 0 : Math.sin(idle * .7) * .02);
    b.root.position.set(cx + Math.sin(lean) * half, cy - Math.cos(lean) * half, 0);
    const vx = b.seen ? (cx - b.cx) / Math.max(dt, .004) : 0, ax = b.seen ? (vx - b.vx) / Math.max(dt, .004) : 0;
    b.cx = cx; b.vx = vx; b.seen = true;
    if (!calm) b.push(dt, clamp(ax * .22 + (speed - (b.sp || 0)) / Math.max(dt, .004) * .16, -26, 26) + Math.sin(idle * 2.3) * 3.4 + Math.sin(idle * 5.1) * 1.3, clamp(speed * 1.5, -7, 7) + Math.cos(idle * 1.7) * 1.6);
    b.sp = speed; b.settle();
  };
  function paint(t) {
    const dt = Math.min(.05, (t - (last || t - 16)) / 1000); last = t; let busy = false;
    if (swap < 1) { swap = Math.min(1, swap + dt / (calm ? .01 : 1.15)); busy = true; }
    const s = outSoft(swap);
    if (!calm) idle += dt; sh.uT.value = idle;
    // the lamp follows the pointer; where there is none it drifts
    if (!calm) { const away = performance.now() / 1000 - moved > 5 || touch, tx = away ? Math.sin(idle * .45) * .75 : aim.x, ty = away ? Math.sin(idle * .31) * .4 : aim.y, f = 1 - Math.exp(-dt * 2.6); L.x += (tx - L.x) * f; L.y += (ty - L.y) * f; }
    const before = turn + spin; turn += (goal + (calm ? 0 : Math.sin(idle * .55) * .13) - turn) * (1 - Math.exp(-dt * 7)); spin *= Math.exp(-dt * 2.4);
    speed += ((turn + spin - before) / Math.max(dt, .004) - speed) * (1 - Math.exp(-dt * 14));
    const f = calm ? 1 : 1 - Math.exp(-dt * 4.5); sh.uA.value.lerp(dye.a, f); sh.uB.value.lerp(dye.b, f); sh.uC.value.lerp(dye.c, f); sh.uHi.value.lerp(dye.hi, f);
    if (bottle) {
      bottle.explode(pose.e); place(bottle, s - 1, -swapDir, dt);
      const k = bottle.root.scale.x, tall = (bottle.height * k) / viewH;
      if (leaving) { if (swap >= 1) { scene.remove(leaving.root); leaving = null; } else place(leaving, s, -swapDir, dt); }
      // the lamp decides where the shadow goes
      studio.lamp.value.set((W < H ? 1.12 : 1.02) + L.x * .07, 1.12 + L.y * .05); U.far.value = .165 * tall; U.spot.value.set(pose.x, 1 - pose.y);
    }
    const wide = W / H > 1, ww = Math.min(wide ? .98 : 1.02, (1.55 * H) / W); // the word never grows taller than the room has space for
    U.rect.value.set(.5, 1 - (wide ? .53 : pose.y - .015), ww / 2, (ww * W * 1000) / 2048 / H / 2); U.rise.value = (1 - pose.word) * 2.2; U.words.value = pose.word > .01 ? 1 : 0;
    U.lod.value = Math.max(0, Math.log2(2048 / (ww * W * pace.dpr)) - .3); U.swap.value = swap; U.dir.value = swapDir;
    studio.render(scene, cam, { soft: .55 + .75 * pose.h }); onPaint?.();
    return busy || (!calm && !pace.weak) || !!pull || performance.now() - woke < 1500 || Math.abs(goal - turn) > .002 || Math.abs(spin) > .002;
  }
  const loop = (t) => { raf = 0; if (!seen || document.hidden) { last = 0; return; } if (idle > 1.5 && pace.rest()) return wake(); if (idle > 1.5 && swap >= 1) pace.tick(t); if (paint(t)) wake(); else if (!raf) last = 0; };
  const wake = () => { if (!raf && open) raf = requestAnimationFrame(loop); }, stir = () => { woke = performance.now(); pace.poke(); wake(); };
  let open = false, woke = 0; // nothing is drawn before the shaders are ready

  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(size).observe(canvas);
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; if (seen && bottle && !calm) bottle.slosh.vx = clamp(bottle.slosh.vx - e.movementX * .006, -2.4, 2.4); aim = { x: clamp((e.clientX / innerWidth) * 2 - 1, -1, 1), y: clamp(1 - (e.clientY / innerHeight) * 2, -1, 1) }; moved = performance.now() / 1000; }, { passive: true });

  // bottles that were shown stay ready for a while: going back to one costs nothing
  const ready = new Map(), take = (s) => {
    let b = ready.get(s.id); if (b) ready.delete(s.id); else b = makeBottle(s, studio); ready.set(s.id, b); b.seen = false;
    for (const [id, old] of ready) { if (ready.size <= (touch ? 4 : 12)) break; if (old !== bottle && old !== leaving && old !== b) { old.dispose(); ready.delete(id); } }
    return b;
  };
  canvas.addEventListener("webglcontextrestored", () => { size(); stir(); });

  return {
    async ready() { await studio.warm(scene, cam); open = true; stir(); },
    show(s, dir = 1, first = false) {
      if (scent === s) return;
      scent = s; for (const k of ["a", "b", "c", "hi"]) dye[k].set(s[k]);
      if (leaving) scene.remove(leaving.root);
      leaving = bottle; bottle = take(s); bottle.engrave(words); scene.add(bottle.root);
      [now, old] = [old, now]; now.write(s.name); U.w1.value = now.tex; U.l1.value = now.map; U.w0.value = old.tex; U.l0.value = old.map;
      swapDir = dir; swap = first ? 1 : 0; goal = turn = .3; spin = 0; // every perfume arrives with its name towards you
      if (first) { studio.dye(s); bottle.slosh.vx = 2.6; }
      stir();
    },
    metal(m) { metal = m; studio.metal(metal); spin = calm ? 0 : 1.1; stir(); },
    engrave(w) { words = w; bottle?.engrave(w); stir(); },
    pose(p) { if (Object.keys(p).some((k) => p[k] !== pose[k])) { pose = p; stir(); } },
    face() { goal = .12; stir(); },
    grab(x) { pull = { x, goal }; }, drag(x) { if (pull) { goal = pull.goal + (x - pull.x) / 130; stir(); } }, drop() { pull = null; },
    nudge(d) { goal += d; stir(); },
    // where a part is on the page, for the lines to its name
    where(part) { if (!bottle) return null; const box = new THREE.Box3().setFromObject(bottle.parts[part]), v = box.getCenter(new THREE.Vector3()); v.x = box.max.x; v.project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; },
    size,
  };
}
