// The scent map: every perfume has a place between fresh and warm, light and strong.
// A drop is carried over it; threads run from the drop to the nearest perfumes.
import { SCENTS } from "./data.js";

const PAD = { l: .09, r: .09, t: .13, b: .12 };
export function makeMap(root, onPick) {
  const svg = root.querySelector("svg"), lines = svg.querySelector("[data-lines]"), blobs = svg.querySelector("[data-blobs]"), goo = svg.querySelector("[data-goo]"), drop = root.querySelector("[data-drop]");
  const spots = [...root.querySelectorAll("[data-spot]")];
  let W = 1, H = 1, at = { x: .43, y: .62 }, near = null, held = false;
  const px = (x) => (PAD.l + x * (1 - PAD.l - PAD.r)) * W, py = (y) => (1 - PAD.b - y * (1 - PAD.t - PAD.b)) * H;
  const pts = () => SCENTS.map((s) => ({ s, X: px(s.x), Y: py(s.y) }));

  function contours() { // marching squares over a landscape with a hill at every perfume
    const p = pts(), step = Math.max(8, W / 110), nx = Math.ceil(W / step) + 1, ny = Math.ceil(H / step) + 1, r = Math.min(W, H) * .17, f = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let v = 0; for (const q of p) { const dx = i * step - q.X, dy = j * step - q.Y; v += Math.exp(-(dx * dx + dy * dy) / (2 * r * r * .34)); } f[j * nx + i] = v + Math.sin(i * .31) * Math.cos(j * .27) * .025; }
    let out = "";
    for (let l = 0; l < 9; l++) {
      const k = .07 + l * .1; let d = "";
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = f[j * nx + i], b = f[j * nx + i + 1], c = f[(j + 1) * nx + i + 1], e = f[(j + 1) * nx + i], hit = [];
        const cut = (u, v, x1, y1, x2, y2) => { if ((u > k) !== (v > k)) { const t = (k - u) / (v - u); hit.push(((x1 + (x2 - x1) * t) * step).toFixed(1) + " " + ((y1 + (y2 - y1) * t) * step).toFixed(1)); } };
        cut(a, b, i, j, i + 1, j); cut(b, c, i + 1, j, i + 1, j + 1); cut(c, e, i + 1, j + 1, i, j + 1); cut(e, a, i, j + 1, i, j);
        for (let h = 0; h + 1 < hit.length; h += 2) d += `M${hit[h]}L${hit[h + 1]}`;
      }
      out += `<path d="${d}" opacity="${(.2 + l * .05).toFixed(2)}"/>`;
    }
    lines.innerHTML = out;
    blobs.innerHTML = p.map((q) => `<circle cx="${q.X}" cy="${q.Y}" r="${r * 1.5}" fill="url(#blob-${q.s.id})"/>`).join("");
  }
  const thread = (x1, y1, r1, x2, y2, r2) => { // a thread of liquid: thick at both ends, thin between
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = Math.max(1.6, 9 - L / 45), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    const P = (x, y, r) => `${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}`;
    return `M${P(x1, y1, r1)}Q${P(cx, cy, m)} ${P(x2, y2, r2)}L${P(x2, y2, -r2)}Q${P(cx, cy, -m)} ${P(x1, y1, -r1)}Z`;
  };
  function draw() {
    const X = px(at.x), Y = py(at.y), by = pts().map((q) => ({ ...q, d: Math.hypot(q.X - X, q.Y - Y) })).sort((a, b) => a.d - b.d);
    drop.style.transform = `translate(${X}px, ${Y}px)`;
    goo.innerHTML = by.slice(0, 3).map((q, i) => `<path d="${thread(X, Y, 15 - i * 3, q.X, q.Y, 8)}" fill="${q.s.hi}"/><circle cx="${q.X}" cy="${q.Y}" r="${15 - i * 3}" fill="${q.s.hi}"/>`).join("") + `<circle cx="${X}" cy="${Y}" r="21" fill="${by[0].s.hi}"/>`;
    spots.forEach((el) => el.classList.toggle("is-near", el.dataset.spot === by[0].s.id));
    drop.setAttribute("aria-valuetext", `Närmast ${by[0].s.name}`);
    const key = by.slice(0, 3).map((q) => q.s.id).join();
    if (key !== near) { near = key; onPick(by.slice(0, 3).map((q) => q.s)); }
  }
  function size() {
    const r = root.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    spots.forEach((el) => { const s = SCENTS.find((q) => q.id === el.dataset.spot); el.style.left = px(s.x) + "px"; el.style.top = py(s.y) + "px"; });
    contours(); draw();
  }
  let glide = 0;
  function go(x, y, soft = true) {
    cancelAnimationFrame(glide); x = Math.min(1.02, Math.max(-.02, x)); y = Math.min(1.02, Math.max(-.02, y));
    if (!soft || matchMedia("(prefers-reduced-motion: reduce)").matches) { at = { x, y }; return draw(); }
    const from = at, t0 = performance.now();
    (function step(t) { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = 1 - Math.pow(1 - k, 3); at = { x: from.x + (x - from.x) * e, y: from.y + (y - from.y) * e }; draw(); if (k < 1) glide = requestAnimationFrame(step); })(t0);
  }
  const unit = (e) => { const r = root.getBoundingClientRect(); return [((e.clientX - r.left) / W - PAD.l) / (1 - PAD.l - PAD.r), (1 - PAD.b - (e.clientY - r.top) / H) / (1 - PAD.t - PAD.b)]; };
  drop.addEventListener("pointerdown", (e) => { held = true; drop.setPointerCapture(e.pointerId); e.preventDefault(); drop.focus({ preventScroll: true }); });
  drop.addEventListener("pointermove", (e) => held && go(...unit(e), false));
  for (const t of ["pointerup", "pointercancel"]) drop.addEventListener(t, () => { held = false; });
  root.addEventListener("click", (e) => { const s = e.target.closest("[data-spot]"); if (s) { const q = SCENTS.find((a) => a.id === s.dataset.spot); go(q.x, q.y); } else if (!e.target.closest("[data-drop]")) go(...unit(e)); });
  drop.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[e.key]; if (d) { e.preventDefault(); go(at.x + d[0], at.y + d[1], false); } });
  new ResizeObserver(size).observe(root);
  size();
  return { go };
}
