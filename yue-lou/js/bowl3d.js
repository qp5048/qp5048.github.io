// =========================================================
// Hero 3D scene: the bowl beside the first words, turning as you scroll.
//
//   1. The model at BOWL_CONFIG.modelPath ("A bowl of noodle soup"
//      by cathole_1, CC BY 4.0, compressed with gltf-transform).
//   2. Without WebGL, or if the model fails: an image (or a frame sequence).
//
// main.js animates `bowlState` with GSAP; this file reads it every frame.
// =========================================================

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { createStage, createSteam, createContactShadow, DEVICE } from "./stage3d.js";

// ---------- SETTINGS ----------
export const BOWL_CONFIG = {
  modelPath: "assets/noodle-bowl.glb",
  modelSize: 2.6,        // the model is scaled to this diameter
  modelRotationY: 0,     // radians, if the model faces the wrong way
  modelOffsetY: 0,
  steamStart: 0.9,       // where steam starts, as a fraction of model height

  // Optional HDRI environment (.hdr). null = built-in studio environment.
  hdriPath: null,


  // No-WebGL fallback: rotation frames assets/frames/bowl_000.webp … bowl_119.webp
  frames: {
    enabled: false,
    count: 120,
    path: (i) => `assets/frames/bowl_${String(i).padStart(3, "0")}.webp`,
  },
};

// ---------- State animated by GSAP (main.js) ----------
// at 2.9 the chopsticks point away from the text
export const bowlState = { rotY: 2.9, tilt: 0, scale: 1, x: 0, y: 0, opacity: 1 };
// Separate state for the intro after the preloader
export const introState = { rotY: -0.9, scale: 0.82, lift: -0.25 };
// What a finger or the mouse added
export const handState = { rotY: 0 };

/**
 * @returns {Promise<{mode:string, setActive:(on:boolean)=>void}>}
 */
export async function createBowlScene({ canvas, fallbackEl, onProgress = () => {} }) {
  let stage;
  try {
    stage = createStage(canvas);
  } catch (err) {
    console.warn("WebGL is not available, using the image fallback.", err);
    canvas.hidden = true;
    return createFallback(fallbackEl);
  }
  const { renderer, scene, camera, pmrem } = stage;

  if (BOWL_CONFIG.hdriPath) {
    new RGBELoader().load(BOWL_CONFIG.hdriPath, (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = pmrem.fromEquirectangular(hdr).texture;
      hdr.dispose();
    });
  }

  // root  – position and scale (does not rotate, so steam rises straight)
  // pivot – spin and tilt, pivoting around the middle of the bowl
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  const holder = new THREE.Group();
  pivot.position.y = 0.45;
  holder.position.y = -0.45;
  pivot.add(holder);
  root.add(pivot, createContactShadow());
  scene.add(root);

  let steamBaseY = 0.85;
  let centreOnBowl = null;
  try {
    const model = await loadModel(BOWL_CONFIG.modelPath, onProgress);
    steamBaseY = fitModel(model) * BOWL_CONFIG.steamStart;
    holder.add(model);
    const foot = footCentre(model);
    centreOnBowl = (on) => holder.position.set(on ? -foot.x : 0, -0.45, on ? -foot.z : 0);
  } catch (err) {
    console.warn(`Could not load ${BOWL_CONFIG.modelPath}, using the image fallback.`, err);
    renderer.dispose();
    canvas.hidden = true;
    onProgress(1);
    return createFallback(fallbackEl);
  }
  onProgress(1);

  const steam = createSteam(DEVICE.isMobile ? 9 : 16, steamBaseY);
  root.add(steam.group);

  // ---- Camera framing: big, but always fits the screen ----
  const target = new THREE.Vector3(0, 0.6, 0);
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // the bowl turns around its own foot; on narrow screens the chopsticks run off the edge
    centreOnBowl?.(true);
    const distForWidth = 2.15 / (2 * tanHalf * aspect * 0.98);
    const stacked = window.innerWidth <= 760; // phones: the bowl has its own strip above the words
    const distForHeight = 1.9 / (2 * tanHalf * (stacked ? 0.95 : 0.6));
    const dist = Math.max(distForWidth, distForHeight);
    // wide screens: the words stand on the left, the bowl sits right of centre
    target.x = stacked ? 0 : -0.2 * 2 * tanHalf * dist * aspect;
    const dir = new THREE.Vector3(0, 0.5, 1).normalize();
    camera.position.copy(dir.multiplyScalar(dist)).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  // ---- Mouse parallax (desktop only): the bowl leans towards the cursor ----
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!DEVICE.isMobile) {
    window.addEventListener("pointermove", (e) => {
      parallax.tx = (e.clientX / window.innerWidth) * 2 - 1;
      parallax.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  // ---- Render loop ----
  // Phones: the bowl keeps turning slowly, so it reads as a thing and not as a photo.
  // Wide screens only sway, or the chopsticks would swing across the words.
  const SPIN = DEVICE.isMobile && innerWidth <= 760 && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.42 : 0;
  let spun = 0;
  const lost = (on) => { fallbackEl.hidden = !on; canvas.style.visibility = on ? "hidden" : ""; };
  canvas.addEventListener("webglcontextlost", () => lost(true));
  canvas.addEventListener("webglcontextrestored", () => lost(false));
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    parallax.x += (parallax.tx - parallax.x) * 0.05;
    parallax.y += (parallax.ty - parallax.y) * 0.05;

    if (!handState.held) spun += SPIN * dt;
    pivot.rotation.y = bowlState.rotY + introState.rotY + handState.rotY + spun + parallax.x * 0.25 + Math.sin(t * 0.7) * (SPIN ? 0 : 0.14);
    pivot.rotation.x = bowlState.tilt + parallax.y * 0.08;
    root.scale.setScalar(bowlState.scale * introState.scale);
    root.position.set(bowlState.x, bowlState.y + introState.lift + Math.sin(t * 1.1) * 0.02, 0);

    steam.update(dt, bowlState.opacity);
    canvas.style.opacity = bowlState.opacity;
    if (bowlState.opacity > 0.01) renderer.render(scene, camera);
  }

  // Only render while the hero is on screen
  let active = false;
  function setActive(on) {
    if (on === active) return;
    active = on;
    if (on) clock.getDelta();
    renderer.setAnimationLoop(on ? frame : null);
  }
  setActive(true);
  return { mode: "webgl", setActive };
}

// ---------- GLB loading ----------
function loadModel(path, onProgress) {
  if (!path) return Promise.reject(new Error("no model path"));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const load = () => new Promise((resolve, reject) => {
    loader.load(path, (gltf) => resolve(gltf.scene),
      (e) => { if (e.total) onProgress(Math.min(e.loaded / e.total, 0.99)); },
      reject);
  });
  // a dropped request gets one more try
  return load().catch(() => new Promise((r) => setTimeout(r, 800)).then(load));
}

// Scale to BOWL_CONFIG.modelSize, stand it on y = 0, enable shadows. Returns height.
function fitModel(model) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = BOWL_CONFIG.modelSize / Math.max(size.x, size.z);
  model.scale.setScalar(scale);
  box.setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y += -box.min.y + BOWL_CONFIG.modelOffsetY;
  model.rotation.y = BOWL_CONFIG.modelRotationY;
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return size.y * scale;
}

// Where the bowl itself stands: the middle of the lowest fifth of the model.
// The chopsticks reach far to one side, so the middle of the whole model is not it.
function footCentre(model) {
  model.updateWorldMatrix(true, true);
  const toParent = new THREE.Matrix4().copy(model.parent.matrixWorld).invert();
  const v = new THREE.Vector3(), box = new THREE.Box3(), low = new THREE.Box3();
  const each = (fn) => model.traverse((o) => {
    const pos = o.isMesh && o.geometry.attributes.position;
    if (!pos) return;
    const step = Math.max(1, Math.floor(pos.count / 4000));
    for (let i = 0; i < pos.count; i += step) fn(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(toParent));
  });
  each((q) => box.expandByPoint(q));
  const limit = box.min.y + (box.max.y - box.min.y) * 0.2;
  each((q) => { if (q.y < limit) low.expandByPoint(q); });
  return low.isEmpty() ? new THREE.Vector3() : low.getCenter(new THREE.Vector3());
}

// ---------- Fallback without WebGL ----------
function createFallback(fallbackEl) {
  fallbackEl.hidden = false;
  const img = fallbackEl.querySelector("img");
  let draw = null;

  if (BOWL_CONFIG.frames.enabled) {
    const { count, path } = BOWL_CONFIG.frames;
    const c = document.createElement("canvas");
    c.width = c.height = 800;
    const ctx = c.getContext("2d");
    const frames = Array.from({ length: count }, (_, i) => { const im = new Image(); im.src = path(i); return im; });
    img.replaceWith(c);
    draw = () => {
      const turn = (((bowlState.rotY / (Math.PI * 2)) % 1) + 1) % 1;
      const im = frames[Math.round(turn * (count - 1))];
      if (im.complete && im.naturalWidth) {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(im, 0, 0, c.width, c.height);
      }
    };
  }

  const target = fallbackEl.firstElementChild;
  let active = false;
  function loop() {
    if (!active) return;
    const unit = fallbackEl.clientHeight / 7;
    const rot = draw ? 0 : bowlState.rotY; // a top-down photo can simply spin
    target.style.transform =
      `translate(${bowlState.x * unit}px, ${-bowlState.y * unit}px) scale(${bowlState.scale * introState.scale}) rotate(${rot}rad)`;
    fallbackEl.style.opacity = bowlState.opacity;
    if (draw) draw();
    requestAnimationFrame(loop);
  }
  function setActive(on) {
    if (on === active) return;
    active = on;
    if (on) requestAnimationFrame(loop);
  }
  setActive(true);
  return Promise.resolve({ mode: draw ? "frames" : "image", setActive });
}
