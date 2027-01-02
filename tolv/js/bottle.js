// Twelve bottles, drawn in code. Each one is a stack of rings (or a flat outline
// with depth); the liquid is the same form set in from the glass and cut at its level.
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { facets } from "./studio.js";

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
  return facets(toCreasedNormals(g, crease), Math.max(.2, crease));
}

// ---- forms standing up: rows of [height, half width, half depth, twist]
const standing = (section, rows, crease = .3, square = section.square || 2) => {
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
    hollow: (wall, floor) => {
      const lo = low + floor, hi = top - wall * .45, seen = [at(lo), ...rows.filter((r) => r[0] > lo + .03 && r[0] < hi - .03), at(hi)];
      return loft(seen.map(([y, w, d, t]) => ring([y, Math.max(.06, w - wall), Math.max(.06, d - wall), t])), crease);
    },
    // half width, half depth and squareness of the hollow where the liquid ends
    lens: (wall, y) => { const [, w, d] = at(y); return [w - wall, d - wall, square]; },
  };
};
const round = (n) => { const u = ngon(n, .5); return (w, d) => u.map(([x, z]) => [x * w, z * d]); };
const box = (c, k) => Object.assign((w, d) => slab(w, d, Math.min(c, w * .6, d * .6), k), { square: 9 });

// ---- flat forms: an outline seen from the front, with depth and a cut edge
const flat = (outline, depth, cut, crease = .3) => {
  const ys = outline.map((p) => p[1]), top = Math.max(...ys), low = Math.min(...ys), mid = (top + low) / 2;
  const build = (pts, d, c) => {
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const lay = (z, k) => pts.map(([x, y]) => [x * k, my + (y - my) * k, z]);
    return loft([lay(-d, 1 - c), lay(-d + c * .8, 1), lay(d - c * .8, 1), lay(d, 1 - c)], crease);
  };
  const shrink = (wall, floor) => { const k = 1 - wall / Math.max(...outline.map((p) => p[0])); return outline.map(([x, y]) => [x * k, mid + (y - mid) * k + floor * .25]); };
  return {
    top, glass: () => build(outline, depth, cut),
    hollow: (wall, floor) => build(shrink(wall, floor), depth - wall * .8, cut * .7),
    lens: (wall, y) => { const pts = shrink(wall, .1); let w = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) w = Math.max(w, Math.abs(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]))); }); return [w, depth - wall * .8, 9]; },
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

export function labelTexture(draw) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
  const g = c.getContext("2d"); g.scale(4 / 3, 4 / 3); draw(g, c); t.redraw = (f) => { f(g, c); t.needsUpdate = true; };
  return t;
}
const writeLabel = (name, words) => (g, c) => {
  g.clearRect(0, 0, c.width, c.height); g.textAlign = "center"; g.fillStyle = "#fff";
  g.font = '150px "Libre Caslon Display", Georgia, serif';
  const w = g.measureText(name).width, k = Math.min(1, 740 / w);
  g.font = `${150 * k}px "Libre Caslon Display", Georgia, serif`; g.fillText(name, 384, words ? 165 : 190);
  g.font = '500 40px Onest, sans-serif'; if (!words) g.fillText("Eau de parfum", 384, 300);
  if (words) { g.font = '84px "Libre Caslon Display", Georgia, serif'; g.fillText(words, 384, 306); }
};
const LABEL = { blasippa: [1.5, .98], tjara: [1.75, .76], saltvind: [1.24, 1.2], granskog: [1.3, .46], glogg: [1.75, .8], ljung: [1.3, .62], nysno: [1.5, 1.1], syren: [1.7, 1.12], midsommar: [1.7, 1.05], smultron: [1.55, 1.2], hjortron: [1.55, 1.0], barnsten: [1.55, 1.05] };

const WALL = .23, FLOOR = .3, LEVEL = .76;
export function makeBottle(s, studio) {
  const form = BODY[s.id](), root = new THREE.Group(), y0 = form.top, M = studio.materials(s);
  const put = (geo, mat, layer, parent = root, order = 0) => { const m = new THREE.Mesh(geo, mat); m.layers.set(layer); m.renderOrder = order; parent.add(m); return m; };
  const rows = (r, n = 48, c = .35) => loft(r.map(([y, w]) => round(n)(w, w).map(([x, z]) => [x, y, z])), c);
  const darkSolid = M.shadow(1, 0), darkGlass = M.shadow(.42, 0), darkLiquid = M.shadow(.5, 1);

  // inside
  const glassGeo = form.glass(), hollow = form.hollow(WALL, FLOOR), y1 = y0 * LEVEL, [lw0, ld0, sq] = form.lens(WALL, y1);
  M.liquid.lens.value.set(lw0, ld0, sq); M.liquid.span.value.set(FLOOR * .8, y1);
  const neckGeo = rows([[y0 - .05, .27], [y0 + .13, .27], [y0 + .15, .3], [y0 + .2, .3], [y0 + .22, .26]]);
  put(glassGeo, M.far, 1, root, 0); const wet = put(hollow, M.liquidMat, 1, root, 1);
  put(rows([[FLOOR + .1, .03], [y0 + .2, .03]], 12, 1), M.tube, 1, root, 2);
  // outside
  const body = put(glassGeo, M.glass, 2, root, 2); put(neckGeo, M.glass, 2, root, 2);
  const collar = new THREE.Group(), pump = new THREE.Group(), cap = new THREE.Group(); root.add(collar, pump, cap);
  const solid = (geo, group, o) => { put(geo, M.gold(o), 2, group, 1); put(geo, darkSolid, 3, group); return geo; };
  solid(rows([[0, .37], [.02, .41], [.07, .41], [.085, .388], [.2, .388], [.215, .41], [.25, .41], [.27, .37]], 64), collar, { knurl: true, shut: 1 });
  solid(rows([[0, .2], [.02, .23], [.13, .23], [.15, .13], [.22, .13], [.24, .2], [.5, .2], [.53, .17]], 48), pump);
  const hole = put(new THREE.CylinderGeometry(.045, .045, .02, 20), new THREE.MeshBasicMaterial({ color: "#050304" }), 2, pump, 1); hole.rotation.x = Math.PI / 2; hole.position.set(0, .38, .195);
  const capGeo = solid(CAP[s.id](), cap);
  put(glassGeo, darkGlass, 3); put(hollow, darkLiquid, 3);
  collar.position.y = y0 + .03; pump.position.y = y0 + .2; cap.position.y = y0 + .29;

  let words = "";
  const tex = labelTexture(writeLabel(s.name, words)), [lw, ly] = LABEL[s.id];
  glassGeo.computeBoundingBox(); capGeo.computeBoundingBox();
  const plate = put(new THREE.PlaneGeometry(lw, lw / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tex: { value: tex } }, vertexShader: "varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 p; uniform sampler2D tex; void main(){ float a = texture2D(tex, p).a; gl_FragColor = vec4(mix(vec3(1., .96, .9), vec3(1., .86, .66), p.x * .5 + p.y * .4), a * .97); }" }), 2, root, 5);
  plate.position.set(0, ly, glassGeo.boundingBox.max.z + .008);

  const height = y0 + .29 + capGeo.boundingBox.max.y, rest = { collar: collar.position.y, pump: pump.position.y, cap: cap.position.y }, mid = new THREE.Vector3();
  const slosh = { x: 0, vx: 0, z: 0, vz: 0, e: 0 };
  return {
    root, height, top: y0, parts: { cap, pump, collar, body }, slosh,
    // e: 0 whole .. 1 taken apart, lift: the cap alone
    explode(e, lift = 0) { collar.position.y = rest.collar + e * .42; pump.position.y = rest.pump + e * .98; cap.position.y = rest.cap + e * 1.62 + lift * .5; },
    // the liquid is heavy: it answers every push late, swings past level and comes to rest
    push(dt, ax, az) {
      for (let left = Math.min(dt, .05); left > 0; left -= .008) { const h = Math.min(.008, left);
        slosh.vx += (-62 * slosh.x - 2.1 * slosh.vx - ax) * h; slosh.x += slosh.vx * h; slosh.vz += (-62 * slosh.z - 2.1 * slosh.vz - az) * h; slosh.z += slosh.vz * h; }
      slosh.x = Math.max(-.5, Math.min(.5, slosh.x)); slosh.z = Math.max(-.3, Math.min(.3, slosh.z));
      slosh.e += ((Math.abs(slosh.vx) + Math.abs(slosh.vz)) * .011 - slosh.e) * (1 - Math.exp(-dt * 3));
    },
    settle() { // call after the bottle has been placed
      root.updateMatrixWorld(); M.uK.value = root.scale.x; M.liquid.mid.value.copy(mid.set(0, y1, 0).applyMatrix4(root.matrixWorld)); M.liquid.up.value.set(-slosh.x, 1, -slosh.z).normalize(); M.liquid.rip.value = .005 + Math.min(.03, slosh.e);
    },
    engrave(w) { if (w !== words) { words = w; tex.redraw(writeLabel(s.name, words)); } },
    dispose() { root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); tex.dispose(); },
  };
}
