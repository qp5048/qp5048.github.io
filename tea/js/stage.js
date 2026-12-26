// Three.js plumbing shared by the 3D cut-outs: loading, a paper edge
// around each model, on-demand rendering and small tweens.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();

// Loads a model, centres it on the floor and scales its largest side to `size`.
// `drop(mesh)` removes parts before measuring (the cup file holds two cups).
export async function loadModel(name, size = 1, drop = null) {
  // a dropped request gets one more try, and a failed one is not remembered
  const url = `assets/models/${name}.glb`;
  if (!cache.has(name)) cache.set(name, loader.loadAsync(url).catch(() => wait(800).then(() => loader.loadAsync(url))).catch((e) => { cache.delete(name); throw e; }));
  const gltf = await cache.get(name);
  const inner = gltf.scene.clone(true);
  const gone = [];
  inner.traverse((n) => { if (n.isMesh) { n.material = n.material.clone(); if (drop && drop(n)) gone.push(n); } });
  gone.forEach((n) => n.removeFromParent());
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const dims = box.getSize(new THREE.Vector3());
  const k = size / Math.max(dims.x, dims.y, dims.z);
  inner.scale.setScalar(k);
  inner.position.set(-(box.min.x + dims.x / 2) * k, -box.min.y * k, -(box.min.z + dims.z / 2) * k);
  const root = new THREE.Group();
  root.add(inner);
  root.userData.size = dims.clone().multiplyScalar(k);
  root.userData.scale = k;
  root.userData.offset = inner.position.clone();
  return root;
}

// Converts a point from the model's original coordinates to root space.
export function modelPoint(root, x, y, z) {
  return new THREE.Vector3(x, y, z).multiplyScalar(root.userData.scale).add(root.userData.offset);
}

// The cut-out edge: an inverted hull pushed out along view-space normals,
// so the model reads as a photo clipped from paper with a scissor border.
const edgeMaterials = new Map();
function edgeMaterial(width, colour) {
  const key = width + colour;
  if (!edgeMaterials.has(key)) {
    const m = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uEdge = { value: width };
      shader.vertexShader = 'uniform float uEdge;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        `vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
         mvPosition.xyz += normalize( normalMatrix * normal ) * uEdge;
         gl_Position = projectionMatrix * mvPosition;`
      );
    };
    edgeMaterials.set(key, m);
  }
  return edgeMaterials.get(key);
}

export function addPaperEdge(root, width = 0.014, colour = '#f4ead6', skip = () => false) {
  const meshes = [];
  root.traverse((n) => { if (n.isMesh && !n.userData.isEdge && !skip(n)) meshes.push(n); });
  for (const mesh of meshes) {
    const edge = new THREE.Mesh(mesh.geometry, edgeMaterial(width, colour));
    edge.userData.isEdge = true;
    edge.renderOrder = -1;
    mesh.add(edge);
  }
}

// A renderer that only draws when something changed and sleeps off-screen.
// fit: [width, height] of the scene around the target that must stay in frame at any aspect.
export function createStage(host, { fov = 30, camera = [0, 0.6, 3.2], target = [0, 0.4, 0], exposure = 1.05, label = '', fit = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  if (label) canvas.setAttribute('aria-label', label);
  host.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;

  const scene = new THREE.Scene();
  const daylight = () => { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; };
  daylight();
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xfff1dc, 1.8);
  key.position.set(-2.5, 4, 3);
  scene.add(key, new THREE.HemisphereLight(0xfff4e4, 0x6b4a2c, 0.6));

  const cam = new THREE.PerspectiveCamera(fov, 1, 0.01, 100);
  cam.position.set(...camera);
  const look = new THREE.Vector3(...target);
  cam.lookAt(look);

  let dirty = true, visible = true, raf = 0, draw = null, orbit = 0;
  const from = new THREE.Vector3(...camera).sub(look); // where the camera stands, seen from the target
  let dist = from.length();
  function stand() {
    cam.position.copy(from).normalize().multiplyScalar(dist).applyAxisAngle(THREE.Object3D.DEFAULT_UP, orbit).add(look);
    cam.lookAt(look);
  }
  const tickers = new Set();
  const resizers = new Set();

  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    for (const fn of resizers) fn(w, h, renderer.getPixelRatio());
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    if (fit) {
      const v = THREE.MathUtils.degToRad(fov) / 2;
      const hz = Math.atan(Math.tan(v) * cam.aspect);
      dist = 1.04 * Math.max(fit[1] / 2 / Math.tan(v), fit[0] / 2 / Math.tan(hz));
      stand();
    }
    dirty = true;
    kick();
  }
  function frame(t) {
    raf = 0;
    for (const fn of tickers) fn(t);
    if (dirty && visible) { if (draw) draw(renderer, scene, cam); else renderer.render(scene, cam); dirty = false; }
    if (tickers.size) kick();
  }
  // animations keep their clock off-screen; only drawing sleeps
  function kick() { if (!raf && (visible || tickers.size)) raf = requestAnimationFrame(frame); }

  // phones take the graphics memory back when they like: a still picture stands in, then the room is lit again
  canvas.addEventListener('webglcontextlost', () => host.classList.add('is-lost'));
  canvas.addEventListener('webglcontextrestored', () => { host.classList.remove('is-lost'); daylight(); dirty = true; kick(); });

  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { dirty = true; kick(); } }, { rootMargin: '120px' }).observe(host);
  resize();

  return {
    renderer, scene, camera: cam, canvas, look,
    render() { dirty = true; kick(); },
    // walk around the table: the angle is kept within +-limit
    orbit(da, limit = Infinity) { orbit = Math.min(limit, Math.max(-limit, orbit + da)); stand(); dirty = true; kick(); },
    // fn(t) runs every frame while registered; return value ignored
    tick(fn) { tickers.add(fn); kick(); return () => tickers.delete(fn); },
    aim(x, y, z) { look.set(x, y, z); cam.lookAt(look); dirty = true; kick(); },
    // replaces the plain scene render (multi-pass effects); returns an undo
    onDraw(fn) { draw = fn; dirty = true; kick(); return () => { if (draw === fn) draw = null; }; },
    // fn(width, height, pixelRatio) now and on every resize, in CSS pixels
    onResize(fn) { resizers.add(fn); fn(host.clientWidth || 1, host.clientHeight || 1, renderer.getPixelRatio()); return () => resizers.delete(fn); },
  };
}

// Promise-based tween. Reduced motion jumps straight to the end.
export function tween(stage, ms, fn, ease = easeOut) {
  return new Promise((resolve) => {
    if (reduced || ms <= 0) { fn(1); stage.render(); resolve(); return; }
    const start = performance.now();
    const stop = stage.tick((now) => {
      const p = Math.min(1, (now - start) / ms);
      fn(ease(p));
      stage.render();
      if (p >= 1) { stop(); resolve(); }
    });
  });
}
export const easeOut = (p) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const linear = (p) => p;
export const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

// Drag to turn something around its vertical axis. A sideways drag turns it, an
// up-and-down swipe still scrolls the page, and a quick release keeps it going.
export function dragToTurn(stage, onTurn, speed = 0.011) {
  const el = stage.canvas;
  let id = null, x = 0, last = 0, v = 0, stopSpin = null;
  const turn = (a) => { onTurn(a); stage.render(); };
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => {
    if (e.button || id !== null) return;
    id = e.pointerId; x = e.clientX; last = e.timeStamp; v = 0;
    el.setPointerCapture(id);
    stopSpin?.(); stopSpin = null;
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x, dt = Math.max(1, e.timeStamp - last);
    if (!dx) return;
    x = e.clientX; last = e.timeStamp;
    v = v * 0.4 + ((dx * speed) / dt) * 0.6; // radians per millisecond, evened out
    turn(dx * speed);
    el.parentElement.classList.add('is-turned');
  });
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (reduced || e.timeStamp - last > 90) return; // the finger had stopped
    let then = performance.now();
    stopSpin = stage.tick((now) => {
      const dt = Math.min(40, Math.max(0, now - then)); then = now;
      v *= Math.exp(-dt / 320);
      turn(v * dt);
      if (Math.abs(v) < 0.00008) { stopSpin?.(); stopSpin = null; }
    });
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

// The page turns the thing as it crosses the screen: `span` radians from the bottom edge to the top.
// Between swipes it keeps drifting a little until someone takes hold of it.
export function turnWithPage(stage, onTurn, { span = 3, drift = 0.22 } = {}) {
  if (reduced) return;
  const host = stage.canvas.parentElement;
  let at = null, last = 0, held = false;
  stage.canvas.addEventListener('pointerdown', () => { held = true; });
  const where = () => { const r = host.getBoundingClientRect(); return 1 - (r.top + r.height) / (innerHeight + r.height); };
  stage.tick((now) => {
    const p = where(), dt = Math.min(64, now - (last || now)); last = now;
    if (p < -0.1 || p > 1.1) { at = p; return; }
    if (at === null) at = p;
    const step = (p - at) * (1 - Math.pow(0.82, dt / 16.7)); at += step;
    const by = step * span + (held ? 0 : (drift * dt) / 1000);
    if (Math.abs(by) > 1e-5) { onTurn(by, p); stage.render(); }
  });
}

// Paper label drawn on a canvas, reused as a texture.
export function canvasTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
