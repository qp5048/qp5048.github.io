// The stage: one canvas with the coloured room, the big word and the bottle in front of it.
// The word stands in the scene, so the glass really bends it.
import * as THREE from "three";
import { makeBottle, studio, dressMetal } from "./bottle.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const outSoft = (t) => 1 - Math.pow(1 - t, 4);

export function makeStage(canvas, { calm, onPaint }) {
  const phone = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  let dpr = phone ? Math.min(devicePixelRatio, 1.75) : Math.min(2, Math.max(1.5, devicePixelRatio)) // never below 1.5 on a desk: the facets need it;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 80);
  cam.position.set(0, 0, 13);
  scene.environment = studio(renderer);

  // the room
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, glow: { value: new THREE.Vector2(.5, .55) }, ratio: { value: 1 } },
    vertexShader: "varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: `varying vec2 p; uniform vec3 a, b; uniform vec2 glow; uniform float ratio;
      float grain(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float d = distance(p * vec2(ratio, 1.), glow * vec2(ratio, 1.));
        vec3 c = mix(a, b, smoothstep(.1, 1.15, d * .75 + (1. - p.y) * .42));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (grain(gl_FragCoord.xy) - .5) / 128.;
      }` }));
  wall.renderOrder = -10; wall.frustumCulled = false; scene.add(wall);

  // the words: two sheets, one leaving while the other arrives
  const word = () => {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1000;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1000 / 2048), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0, toneMapped: false }));
    // opaque to the renderer, so that the glass pass sees it; blended by hand over the wall
    m.material.blending = THREE.CustomBlending; m.material.blendSrc = THREE.SrcAlphaFactor; m.material.blendDst = THREE.OneMinusSrcAlphaFactor;
    m.material.depthWrite = false; m.renderOrder = -5; m.position.z = -2.2; m.visible = false; scene.add(m);
    return { m, write(text, ink) {
      const g = c.getContext("2d"); g.clearRect(0, 0, 2048, 1000); g.textAlign = "center"; g.fillStyle = ink;
      g.font = '500px "Libre Caslon Display", Georgia, serif';
      const k = Math.min(1.68, 2010 / g.measureText(text).width);
      g.font = `${500 * k}px "Libre Caslon Display", Georgia, serif`; g.fillText(text, 1024, 500 + 500 * k * .24); tex.needsUpdate = true;
    } };
  };
  let now = word(), old = word();

  // the mist
  const N = 340, seeds = new Float32Array(N * 4), pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 4; i++) seeds[i] = Math.random();
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); mg.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));
  const mist = new THREE.Points(mg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 2 }, tint: { value: new THREE.Color() }, px: { value: 1 } },
    vertexShader: `attribute vec4 seed; uniform float t, px; varying float a;
      void main(){ float k = clamp(t * 1.5 - seed.w * .5, 0., 1.), go = 1. - pow(1. - k, 3.);
        float s = (seed.x - .5) * .95, v = (seed.y - .5) * .8;
        vec3 p = vec3(-cos(s) * cos(v) * go * (1.2 + seed.z * 3.2), sin(v) * go * (1. + seed.z * 2.6) - k * k * .5, sin(s) * go * 2. + .2);
        a = smoothstep(0., .08, k) * pow(1. - k, 1.6) * .11;
        vec4 m = modelViewMatrix * vec4(p, 1.); gl_PointSize = px * (8. + go * (30. + seed.z * 70.)) / -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform vec3 tint; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(tint, a * smoothstep(.5, .0, d)); 
      #include <colorspace_fragment>
    }` }));
  mist.visible = false; mist.frustumCulled = false; mist.renderOrder = 9; scene.add(mist);

  const holder = new THREE.Group(); scene.add(holder);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { c: { value: new THREE.Color() } },
    vertexShader: "varying vec2 p; void main(){ p = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 p; uniform vec3 c; void main(){ float d = length(p) * 2.; gl_FragColor = vec4(c, .42 * pow(max(0., 1. - d), 1.8));\n#include <colorspace_fragment>\n}" }));
  shade.renderOrder = -4; holder.add(shade); // the bottle's soft shadow on the wall

  let W = 1, H = 1, viewH = 1, viewW = 1, bottle = null, leaving = null, scent = null, metal = "guld", words = "";
  let swap = 1, swapDir = 1, turn = -.35, goal = -.35, spin = 0, pull = null, spray = 9, pose = { x: .5, y: .5, h: .7, word: 1, e: 0 }, seen = true, raf = 0, last = 0, idle = 0, slow = 0, frames = 0;
  const ca = new THREE.Color(), cb = new THREE.Color();

  function size() {
    const r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    viewH = 2 * 13 * Math.tan(THREE.MathUtils.degToRad(12)); viewW = viewH * cam.aspect;
    wall.material.uniforms.ratio.value = cam.aspect; mist.material.uniforms.px.value = H * dpr * .09;
    wake();
  }
  const place = (b, t, dir) => { // t: -1 waiting .. 0 on stage .. 1 gone
    const k = (pose.h * viewH) / b.height;
    b.root.scale.setScalar(k * (1 - Math.abs(t) * .25));
    b.root.position.set((pose.x - .5) * viewW + t * dir * viewW * .75, (.5 - pose.y) * viewH - (b.height * k) / 2, 0);
    b.root.rotation.set(0, turn + spin + t * 2.6 * dir, t * -.25 * dir);
  };
  function paint(t) {
    const dt = Math.min(.05, (t - (last || t - 16)) / 1000); last = t;
    let busy = false;
    if (swap < 1) { swap = Math.min(1, swap + dt / (calm ? .01 : .95)); busy = true; }
    const s = outSoft(swap);
    if (!pull && !calm) idle += dt;
    const sway = calm ? 0 : Math.sin(idle * .55) * .16;
    turn += (goal + sway - turn) * (1 - Math.exp(-dt * 7));
    spin *= Math.exp(-dt * 2.4);
    wall.material.uniforms.a.value.lerp(ca, calm ? 1 : 1 - Math.exp(-dt * 5)); wall.material.uniforms.b.value.lerp(cb, calm ? 1 : 1 - Math.exp(-dt * 5));
    wall.material.uniforms.glow.value.set(pose.x, 1 - pose.y + .06);
    if (bottle) {
      let lift = 0;
      if (spray < 1.9) { spray += dt; busy = true;
        lift = smooth(clamp(spray / .35)) * (1 - smooth(clamp((spray - 1.35) / .5)));
        mist.visible = spray > .3 && spray < 1.6; mist.material.uniforms.t.value = (spray - .3) / 1.3;
      } else mist.visible = false;
      bottle.explode(pose.e, lift); place(bottle, s - 1, -swapDir);
      const k = bottle.root.scale.x; mist.position.set(bottle.root.position.x - .2 * k, bottle.root.position.y + (bottle.top + .58) * k, .3); mist.scale.setScalar(k);
      shade.position.set(bottle.root.position.x + .5, bottle.root.position.y + bottle.height * k * .42, -2); shade.scale.set(bottle.height * k * 1.25, bottle.height * k * 1.35, 1);
      if (leaving) { if (swap >= 1) { scene.remove(leaving.root); leaving.dispose(); leaving = null; } else place(leaving, s, -swapDir); }
    }
    const wide = W / H > 1 ? .97 : 1.0, ww = (Math.min(viewW * wide, viewH * 1.5) * 15.2) / 13;
    const wy = (.5 - (W / H > 1 ? .53 : pose.y - .02)) * viewH;
    for (const [w, y] of [[now, 1 - s], [old, -s]]) { w.m.scale.setScalar(ww); w.m.position.y = wy - y * viewH * 1.1 + (1 - pose.word) * viewH * 1.3; }
    now.m.visible = pose.word > .01; old.m.visible = swap < 1 && pose.word > .01;
    renderer.render(scene, cam); onPaint?.();
    // a slow device gets fewer pixels, not fewer frames
    slow += dt; // the average of 45 frames decides, single late ones do not
    if (++frames >= 45) { if (slow / frames > .0205 && dpr > 1) { dpr = Math.max(1, dpr * .82); size(); } slow = frames = 0; }
    return busy || !calm || Math.abs(goal - turn) > .002 || Math.abs(spin) > .002;
  }
  const loop = (t) => { raf = 0; if (!seen || document.hidden) { last = 0; return; } if (paint(t)) wake(); else if (!raf) last = 0; };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(size).observe(canvas);

  return {
    show(s, dir = 1, first = false) {
      if (scent === s) return;
      scent = s; ca.set(s.a); cb.set(s.b); shade.material.uniforms.c.value.set(s.b).multiplyScalar(.35); mist.material.uniforms.tint.value.set(s.hi).lerp(new THREE.Color("#fff"), .7);
      if (leaving) { scene.remove(leaving.root); leaving.dispose(); }
      leaving = bottle; bottle = makeBottle(s, { metal }); bottle.engrave(words); scene.add(bottle.root);
      [now, old] = [old, now]; now.write(s.name, s.ink);
      swapDir = dir; swap = first ? 1 : 0; spray = 9; mist.visible = false;
      if (first) { wall.material.uniforms.a.value.copy(ca); wall.material.uniforms.b.value.copy(cb); }
      wake();
    },
    metal(m) { metal = m; if (bottle) { dressMetal(bottle.gold, m); spin = calm ? 0 : 1.1; } wake(); },
    engrave(w) { words = w; bottle?.engrave(w); wake(); },
    spray() { if (spray > 1.9) spray = 0; wake(); },
    pose(p) { pose = p; wake(); },
    face() { goal = -.12; wake(); },
    grab(x) { pull = { x, goal }; }, drag(x) { if (pull) { goal = pull.goal + (x - pull.x) / 130; turn += (goal - turn) * .5; wake(); } }, drop() { pull = null; },
    nudge(d) { goal += d; wake(); },
    // where a part is on the page, for the lines to its name
    where(part) { if (!bottle) return null; const o = bottle.parts[part], v = new THREE.Vector3(); o.geometry ? o.geometry.boundingBox || o.geometry.computeBoundingBox() : 0;
      const box = new THREE.Box3().setFromObject(o); box.getCenter(v); v.x = box.max.x; const y = v.clone().project(cam); return [(y.x * .5 + .5) * W, (.5 - y.y * .5) * H]; },
    size,
  };
}
