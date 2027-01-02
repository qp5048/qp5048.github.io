// Twelve bottles, drawn in code. Each one is a stack of rings (or a flat outline
// with depth); the liquid is the same form set in from the glass and cut at its level.
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
const ngon = (n, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n + turn / n) * TAU; return [Math.sin(a), Math.cos(a)]; });
// a rectangle with cut (k = 1) or rounded corners, half-sizes w and d
function slab(w, d, c, k = 1) {
  const out = [];
  [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]].forEach(([sx, sz, q]) => {
    for (let i = 0; i <= k; i++) {
      const a = (q + i / k) * Math.PI / 2;
      out.push([sx * (w - c) + Math.sin(a) * c, sz * (d - c) + Math.cos(a) * c]);
    }
  });
  return out;
}

function loft(rings, crease) {
  const v = [], n = rings[0].length;
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = rings[r][i], b = rings[r][j], c = rings[r + 1][j], d = rings[r + 1][i];
    tri(a, b, c); tri(a, c, d);
  }
  for (const [ring, up] of [[rings[0], false], [rings.at(-1), true]]) {
    const m = [0, 1, 2].map((k) => ring.reduce((s, p) => s + p[k], 0) / n);
    for (let i = 0; i < n; i++) up ? tri(m, ring[i], ring[(i + 1) % n]) : tri(m, ring[(i + 1) % n], ring[i]);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  return toCreasedNormals(g, crease);
}

// ---- forms standing up: rows of [height, half width, half depth, twist]
const standing = (section, rows, crease = .3) => {
  const ring = ([y, w, d, t = 0]) => section(w, d).map(([x, z]) => [x * Math.cos(t) + z * Math.sin(t), y, z * Math.cos(t) - x * Math.sin(t)]);
  const at = (y) => {
    for (let i = 1; i < rows.length; i++) if (y <= rows[i][0]) {
      const p = rows[i - 1], q = rows[i], k = (y - p[0]) / (q[0] - p[0] || 1);
      return [0, 1, 2, 3].map((j) => (p[j] || 0) + ((q[j] || 0) - (p[j] || 0)) * k);
    }
    return rows.at(-1);
  };
  const top = rows.at(-1)[0], low = rows[0][0];
  return {
    top, glass: () => loft(rows.map(ring), crease),
    liquid: (wall, floor, level) => {
      const lo = low + floor, hi = low + (top - low) * level, seen = [at(lo), ...rows.filter((r) => r[0] > lo + .01 && r[0] < hi - .01), at(hi)];
      return loft(seen.map(([y, w, d, t]) => ring([y, Math.max(.04, w - wall), Math.max(.04, d - wall), t])), crease);
    },
  };
};
const round = (n) => { const u = ngon(n, .5); return (w, d) => u.map(([x, z]) => [x * w, z * d]); };
const box = (c, k) => (w, d) => slab(w, d, Math.min(c, w * .6, d * .6), k);

// ---- flat forms: an outline seen from the front, with depth and a cut edge
const flat = (outline, depth, cut, crease = .3) => {
  const ys = outline.map((p) => p[1]), top = Math.max(...ys), low = Math.min(...ys), mid = (top + low) / 2;
  const build = (pts, d, c) => {
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const lay = (z, k) => pts.map(([x, y]) => [x * k, my + (y - my) * k, z]);
    return loft([lay(-d, 1 - c), lay(-d + c * .8, 1), lay(d - c * .8, 1), lay(d, 1 - c)], crease);
  };
  return {
    top, glass: () => build(outline, depth, cut),
    liquid: (wall, floor, level) => {
      const w = Math.max(...outline.map((p) => p[0])), k = 1 - wall / w, y1 = low + (top - low) * level;
      const inner = outline.map(([x, y]) => [x * k, mid + (y - mid) * k + floor * .25]), cutAt = [];
      inner.forEach((p, i) => { // cut the outline where the liquid ends
        const q = inner[(i + 1) % inner.length];
        if (p[1] <= y1) cutAt.push(p);
        if ((p[1] <= y1) !== (q[1] <= y1)) { const t = (y1 - p[1]) / (q[1] - p[1]); cutAt.push([p[0] + (q[0] - p[0]) * t, y1]); }
      });
      return build(cutAt, depth - wall * .8, cut * .7);
    },
  };
};
const outline = (pts) => pts.concat(pts.filter((p) => p[0] > .001).reverse().map(([x, y]) => [-x, y])); // right half, bottom to top
const disc = (r, n, cy) => ngon(n, .5).map(([x, y]) => [x * r, cy - y * r]);

const curve = (pts, n) => { // smooth rows through a few points
  const c = new THREE.CatmullRomCurve3(pts.map(([y, w]) => new THREE.Vector3(w, y, 0)), false, "centripetal");
  return c.getPoints(n).map((p) => [p.y, p.x, p.x]);
};

const BODY = {
  nysno: () => standing(box(.16, 1), [[0, .8, .5], [.1, .9, .6], [2.1, .9, .6], [2.22, .78, .48]]),
  tjara: () => standing(box(.3, 8), [[0, 1.05, .46], [.07, 1.15, .56], [1.42, 1.15, .56], [1.58, 1.08, .5], [1.66, .9, .36]], .5),
  saltvind: () => standing(round(56), [[0, .62, .62], [.03, .7, .7], [.1, .74, .74], [2.3, .74, .74], [2.37, .7, .7], [2.4, .62, .62]], .5),
  blasippa: () => flat(outline([[.62, 0], [1.2, 1.02], [.62, 2.04]]), .48, .15),
  syren: () => standing(round(8), [[0, .62, .5], [.16, .76, .62], [.98, 1.24, .86], [1.3, 1.24, .86], [1.98, .66, .54], [2.06, .42, .4]]),
  midsommar: () => flat(disc(1.14, 64, 1.1), .44, .13, .42),
  smultron: () => standing(round(9), [[0, .3, .28, 0], [.34, .66, .56, .35], [1.0, 1.06, .86, 0], [1.5, 1.08, .88, .35], [1.86, .74, .62, 0], [1.96, .44, .4, 0]]),
  hjortron: () => standing(round(10), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = .42 + i / 7 * 2.36, y = 1.06 - Math.cos(t) * 1.12, r = Math.sin(t) * 1.12; return [y, r, r * .92, (i % 2) * TAU / 20]; }).map((r, i, all) => [r[0] - all[0][0], ...r.slice(1)]), .1),
  ljung: () => standing(round(48), [[0, .98, .8], [.05, 1.1, .92], ...curve([[.14, 1.12], [.7, .9], [1.3, .58], [1.9, .48], [2.15, .46]], 22).map(([y, w]) => [y, w, w * .84])], .5),
  barnsten: () => standing(round(7), [[0, .72, .6, .1], [.3, 1.02, .78, .25], [1.0, 1.14, .7, .05], [1.55, .9, .78, .34], [1.95, .62, .5, .15], [2.02, .42, .4, .15]], .05),
  granskog: () => standing(box(.1, 1), [[0, 1.0, .78], [.1, 1.1, .88], [.74, .84, .67], [.84, .95, .76], [1.4, .66, .54], [1.5, .74, .6], [2.16, .4, .36]]),
  glogg: () => standing(round(56), [[0, .6, .56], ...curve([[.05, .74], [.5, 1.08], [.95, 1.05], [1.45, .62], [1.95, .42], [2.2, .42]], 26).map(([y, w]) => [y, w, w * .94])], .5),
};

// ---- caps stand on y = 0
const twist = ([x, z], t) => [x * Math.cos(t) + z * Math.sin(t), z * Math.cos(t) - x * Math.sin(t)];
const gem = (n, rows, c = .1) => () => loft(rows.map(([y, w, d = w, t = 0]) => round(n)(w, d).map((p) => { const [x, z] = twist(p, t); return [x, y, z]; })), c);
const block = (c, k, rows, cr = .3) => () => loft(rows.map(([y, w, d]) => box(c, k)(w, d).map(([x, z]) => [x, y, z])), cr);
const H = Math.PI / 8;
const CAP = {
  nysno: block(.06, 1, [[0, .44, .44], [.05, .5, .5], [.85, .5, .5], [.92, .43, .43]]),
  tjara: gem(40, [[0, .4], [.04, .46], ...Array.from({ length: 9 }, (_, i) => [[.1 + i * .07, .46], [.135 + i * .07, .42]]).flat(), [.76, .46], [.8, .42]], .2),
  saltvind: gem(40, Array.from({ length: 15 }, (_, i) => { const t = .45 + i / 14 * (Math.PI - .47); return [.44 - Math.cos(t) * .48, Math.sin(t) * .48 + .003]; }), .5),
  blasippa: gem(6, [[0, .3], [.14, .52], [.34, .52], [1.02, .08]]),
  syren: gem(8, [[0, .4, .4, 0], [.16, .56, .5, H], [.5, .5, .46, 0], [.98, .24, .24, H], [1.1, .1, .1, 0]]),
  midsommar: gem(12, [[0, .3, .3], [.1, .5, .5, TAU / 24], [.3, .6, .6], [.5, .5, .5, TAU / 24], [.62, .26, .26]]),
  smultron: gem(5, [[0, .34, .34], [.18, .7, .62, TAU / 10], [.3, .62, .56, TAU / 10], [.62, .16, .16]]),
  hjortron: gem(6, [[0, .3, .3], [.2, .56, .5, TAU / 12], [.42, .46, .42], [.6, .2, .2, TAU / 12]]),
  ljung: gem(40, [[0, .34], [.05, .4], [.8, .28], [.86, .3], [1.0, .36], [1.14, .3], [1.2, .14]], .5),
  barnsten: gem(6, [[0, .36, .34, .2], [.22, .58, .46, .5], [.5, .5, .5, .1], [.74, .26, .22, .4]], .05),
  granskog: gem(4, [[0, .44, .4, TAU / 8], [.08, .5, .46, TAU / 8], [.95, .05, .05, TAU / 8]]),
  glogg: gem(40, [[0, .24], [.1, .25], [.22, .5], [.34, .56], [.46, .5], [.62, .22], [.9, .15], [1.05, .2], [1.16, .12]], .6),
};

const METAL = { guld: ["#ffd27c", .16], silver: ["#e6ebf2", .15], koppar: ["#ffb08c", .18], svart: ["#2a2830", .22] };
export function dressMetal(mat, name) { const [c, r] = METAL[name]; mat.color.set(c); mat.roughness = r; }

const liquidShader = {
  vertexShader: `varying vec3 vN, vV; varying float vY;
    void main(){ vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.); vV = normalize(-m.xyz); vY = position.y; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `uniform vec3 hi, lo; uniform float top, lift; varying vec3 vN, vV; varying float vY;
    void main(){
      vec3 n = normalize(vN); float face = max(dot(n, vV), 0.), h = clamp(vY / top, 0., 1.);
      float through = pow(face, 1.4) * mix(1., .55, h);               // light from behind, strongest low in the middle
      float side = smoothstep(-.5, .9, dot(n, normalize(vec3(-.55, .35, .5))));
      vec3 c = mix(lo * .34, lo, smoothstep(.0, .55, through + side * .3));
      c = mix(c, hi, smoothstep(.5, 1.3, through * .72 + side * .42));
      c += hi * pow(1. - face, 3.) * .28 + hi * smoothstep(.965, 1., h) * .25;
      gl_FragColor = vec4(c * lift, 1.);
      #include <colorspace_fragment>
    }`,
};

export function labelTexture(draw) {
  const c = document.createElement("canvas"); c.width = 768; c.height = 384;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  draw(c.getContext("2d"), c); t.redraw = (f) => { f(c.getContext("2d"), c); t.needsUpdate = true; };
  return t;
}
const writeLabel = (name, words, ink) => (g, c) => {
  g.clearRect(0, 0, c.width, c.height); g.textAlign = "center"; g.fillStyle = ink;
  g.font = '150px "Libre Caslon Display", Georgia, serif';
  const w = g.measureText(name).width, k = Math.min(1, 740 / w);
  g.font = `${150 * k}px "Libre Caslon Display", Georgia, serif`; g.fillText(name, 384, words ? 165 : 190);
  g.font = '500 40px Onest, sans-serif'; if (!words) g.fillText("Eau de parfum", 384, 300);
  if (words) { g.font = '84px "Libre Caslon Display", Georgia, serif'; g.fillText(words, 384, 306); }
};
const LABEL = { blasippa: [1.5, .98], tjara: [1.75, .76], saltvind: [1.24, 1.2], granskog: [1.3, .46], glogg: [1.75, .8], ljung: [1.3, .62], nysno: [1.5, 1.1], syren: [1.7, 1.12], midsommar: [1.7, 1.05], smultron: [1.55, 1.2], hjortron: [1.55, 1.0], barnsten: [1.55, 1.05] };

export function makeBottle(s, { metal = "guld" } = {}) {
  const form = BODY[s.id](), root = new THREE.Group(), y0 = form.top;
  const gold = new THREE.MeshStandardMaterial({ metalness: 1, envMapIntensity: 1.45 }); dressMetal(gold, metal);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#fff", roughness: .015, metalness: 0, transmission: 1, thickness: .9, ior: 1.42, envMapIntensity: .8,
    attenuationColor: new THREE.Color(s.hi), attenuationDistance: 5, specularIntensity: 1,
  });
  const body = new THREE.Mesh(form.glass(), glass);
  const liq = new THREE.Mesh(form.liquid(.2, .24, .8), new THREE.ShaderMaterial({ ...liquidShader, uniforms: { hi: { value: new THREE.Color(s.hi) }, lo: { value: new THREE.Color(s.lo) }, top: { value: y0 * .8 }, lift: { value: 1 } } }));
  liq.renderOrder = 1;
  // the dip tube shows through the liquid, so it is drawn over it
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, y0 - .36, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(s.hi).lerp(new THREE.Color("#fff"), .25), depthTest: false }));
  tube.position.y = (y0 + .36) / 2; tube.renderOrder = 2;
  const neck = new THREE.Mesh(loft([[y0 - .06, .27], [y0 + .16, .27], [y0 + .18, .24]].map(([y, r]) => round(32)(r, r).map(([x, z]) => [x, y, z])), .5), glass);

  const collar = new THREE.Group(), ring = [[0, .36], [.03, .4]];
  for (let i = 0; i < 4; i++) ring.push([.05 + i * .045, .4], [.072 + i * .045, .375]);
  ring.push([.23, .4], [.26, .36]);
  collar.add(new THREE.Mesh(loft(ring.map(([y, r]) => round(48)(r, r).map(([x, z]) => [x, y, z])), .35), gold));
  const pump = new THREE.Group();
  pump.add(new THREE.Mesh(loft([[0, .2], [.02, .22], [.16, .22], [.18, .15], [.24, .15], [.25, .2], [.5, .2], [.53, .17]].map(([y, r]) => round(40)(r, r).map(([x, z]) => [x, y, z])), .5), gold));
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .02, 16), new THREE.MeshBasicMaterial({ color: "#1a1208" }));
  hole.rotation.x = Math.PI / 2; hole.position.set(0, .38, .2); pump.add(hole);
  const cap = new THREE.Mesh(CAP[s.id](), gold);
  collar.position.y = y0 + .02; pump.position.y = y0 + .2; cap.position.y = y0 + .27;
  for (const m of [collar.children[0], pump.children[0], hole, cap]) m.renderOrder = 3;

  let words = "";
  const ink = s.ink[1] === "f" ? "#fffaf0" : s.ink; // dark letters on the pale liquids
  const tex = labelTexture(writeLabel(s.name, words, ink)), [lw, ly] = LABEL[s.id];
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  body.geometry.computeBoundingBox(); plate.position.set(0, ly, body.geometry.boundingBox.max.z + .012); plate.renderOrder = 5;

  root.add(liq, tube, body, neck, collar, pump, cap, plate);
  cap.geometry.computeBoundingBox();
  const height = y0 + .27 + cap.geometry.boundingBox.max.y;
  const rest = { collar: collar.position.y, pump: pump.position.y, cap: cap.position.y };
  return {
    root, height, top: y0, parts: { cap, pump, collar, body }, gold,
    // e: 0 whole .. 1 taken apart, lift: the cap alone
    explode(e, lift = 0) { collar.position.y = rest.collar + e * .42; pump.position.y = rest.pump + e * .98; cap.position.y = rest.cap + e * 1.62 + lift * .72; },
    engrave(w) { if (w !== words) { words = w; tex.redraw(writeLabel(s.name, words, ink)); } },
    dispose() { root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); tex.dispose(); },
  };
}

// a studio: two tall softboxes, one overhead, a dark room around them
export function studio(renderer) {
  const sc = new THREE.Scene(), put = (w, h, x, y, z, p, c = "#fff") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  sc.background = new THREE.Color("#948b92");
  put(3, 11, -7, 1, 3, 9); put(1.4, 10, 7.5, 1, 1.5, 8); put(9, 4, 0, 8, 1, 5); put(1.2, 8, 3.6, 2, 7.5, 2.4); put(7, 3, 0, -6, 4, .7, "#ffd9a8"); put(8, 5, 0, 2, -8, 1.6); put(1.6, 7, -2.8, 0, 8, 1.1);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(sc, .012).texture; pm.dispose(); return env;
}
