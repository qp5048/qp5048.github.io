// The scent map: every perfume has a place between fresh and warm, light and strong.
// The land is drawn in one shader: layers of paper that throw shadows on each other, dyed by
// the perfumes that stand on them, with the colours drifting into one another. A drop of
// perfume is carried over it and stretches threads to the perfumes it is closest to.
import { SCENTS } from "./data.js";
import { makePace, touch } from "./pace.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const VERT = "#version 300 es\nin vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }";
const FRAG = `#version 300 es
precision highp float; out vec4 O;
uniform sampler2D uH, uC; uniform vec2 uRes, uD, uV, uS[4], uPick; uniform float uPx, uT, uR, uN; uniform vec3 uA, uB, uDark, uHi; uniform vec4 uE[4]; uniform vec3 uK[4];
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float land(vec2 p){ return texture(uH, p / uRes).r; }
const vec2 SUN = vec2(.62, -.78);
vec3 ground(vec2 p, vec2 flow){
  vec2 w = p + (flow - .5) * 9.; float h = land(w), lv = h * uN, id = floor(lv), px = 1. / uPx;
  // the colours run into each other like wet ink
  vec2 run = vec2(noise(p / 210. + vec2(uT * .11, -uT * .07)), noise(p / 190. + vec2(7.3 - uT * .09, uT * .1))) - .5;
  vec4 dye = texture(uC, (p + run * 130.) / uRes), dye2 = texture(uC, (p - run.yx * 90.) / uRes);
  vec2 u = p / uRes; vec2 l = (u - vec2(1.02, -.1)) * vec2(uRes.x / uRes.y, 1.); float far = length(l), pool = exp(-far * far * 1.1), a = atan(-l.x, l.y);
  float shaft = smoothstep(.35, .85, .6 * noise(vec2(a * 9., uT * .07)) + .4 * noise(vec2(a * 23., 4. - uT * .1))) * exp(-far * .95);
  vec3 c = mix(mix(uB, uDark * .8, smoothstep(.1, 1.5, far)), uA, pool * .5);
  vec3 tint = mix(dye.rgb, dye2.rgb, .35 + .3 * sin(uT * .5 + p.x / 170. + p.y / 230.)); c = mix(c, tint, max(dye.a, dye2.a) * .92);
  // every layer a little closer to the lamp; the one above throws its shadow down
  c *= (.3 + .6 * (id + 1.) / uN + .1 * fract(lv)) * mix(.7, 1.12, smoothstep(1.7, .2, far));
  float sh = 0.; for (int i = 1; i < 6; i++) { float f = float(i); sh += step(id + .999, floor(land(w + SUN * (f * f * .7 + 1.2)) * uN)) * (1. - f / 6.5); }
  c *= 1. - min(.64, sh * .3);
  float g = max(length(vec2(land(w + vec2(1.5, 0.)) - h, land(w + vec2(0., 1.5)) - h)) / 1.5 * uN, 1e-4), d = min(fract(lv), 1. - fract(lv)) / g, top = fract(lv) / g;
  float main = 1. - step(.5, mod(floor(lv + .5), 3.)), thin = 1. - smoothstep(.45 * px, 1.5 * px, d), there = smoothstep(.0005, .006, g / uN) * step(.5, lv);
  // light travels outwards along the lines
  float wave = pow(.5 + .5 * sin(h * 15. - uT * 1.5 + flow.x * 7.), 5.);
  c += (tint * .7 + .22) * (1. - smoothstep(0., 5., top)) * .17 * there * (1. - min(1., sh));
  c = mix(c, tint * .35 + .68, thin * there * (main * (.34 + .5 * wave) + .07 + .1 * wave));
  c += tint * tint * wave * .17 * dye.a + (uA * .6 + tint * .3 + .05) * shaft * .42;
  return c;
}
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
// the drop, the small drops that follow it, and its threads; who = how much each thread colours this spot
float drop(vec2 p, out vec4 who){
  who = vec4(0.); vec2 q = p - uD; float v = min(length(uV) / 900., 1.); vec2 dir = length(uV) > 1. ? normalize(uV) : vec2(1., 0.);
  vec2 e = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x))); e.x += v * 10. * step(e.x, 0.); e *= vec2(1. / (1. + v * .55), 1. + v * .3);
  float a = atan(q.y, q.x), d = length(e) - uR * (1. + .07 * sin(a * 3. + uT * 2.1) + .045 * sin(a * 5. - uT * 2.9));
  for (int i = 0; i < 4; i++) d = smin(d, length(p - uS[i]) - uR * (.46 - float(i) * .085), 15.);
  for (int i = 0; i < 4; i++) { if (uE[i].z < .02) continue;
    vec2 b = mix(uD, uE[i].xy, uE[i].z) - uD; float L = max(length(b), 1.), h = clamp(dot(q, b) / (L * L), 0., 1.); vec2 n = vec2(-b.y, b.x) / L;
    vec2 m = b * h + n * sin(h * 3.1416) * uE[i].w * (9. + L * .05) * sin(uT * .9 + float(i) * 2.);
    float waist = mix(8.5, max(1.5, 6.4 - L / 62.), sin(h * 3.1416)), bead = 3.1 * pow(.5 + .5 * sin(h * L / 19. + uT * (3.2 + float(i) * .4) + float(i) * 2.), 4.) * sin(h * 3.1416);
    float t = length(q - m) - (waist + bead) * min(1., uE[i].z * 1.5); who[i] = smoothstep(0., .8, h) * exp(-max(t, 0.) / 9.); d = smin(d, t, 17.); }
  return d;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx, flow = vec2(noise(p / 120. + uT * .05), noise(p / 120. + 9. - uT * .06));
  vec4 who, no; float sd = drop(p, who), px = 1. / uPx; vec3 c;
  if (sd < px) {
    vec2 o = vec2(1.2, 0.); vec2 gr = vec2(drop(p + o.xy, no), drop(p + o.yx, no)) - sd; gr /= max(length(gr), 1e-4);
    float B = 15., t = clamp(-sd / B, 0., 1.), z = sqrt(max(1. - (1. - t) * (1. - t), 0.)); vec3 n = normalize(vec3(gr * (1. - t) / max(z, .12), 1.));
    vec3 k = uHi; float sum = 1.; for (int i = 0; i < 4; i++) { k += uK[i] * who[i] * 3.5; sum += who[i] * 3.5; } k /= sum;
    vec3 thru = ground(p - n.xy * 15., flow); float fres = pow(1. - n.z, 1.6);
    vec3 m = mix(thru * (k * .9 + .35), k, .5) * (.72 + .5 * smoothstep(-.7, .9, dot(n.xy, -SUN)));             // light gathers on the far side
    m += k * .5 * smoothstep(.35, 1., dot(n.xy, -SUN)) * (1. - t) + fres * (k * .55 + .18);
    vec3 H = normalize(vec3(SUN * .8, 1.) + vec3(0., 0., 1.)); float s = max(dot(n, H), 0.);
    m += vec3(1., .98, .95) * (smoothstep(.972, .99, s) * .95 + pow(s, 18.) * .28); m += vec3(.8, .9, 1.) * smoothstep(.93, .97, dot(n, normalize(vec3(-.62, .5, .72)))) * .3;
    c = m; if (sd > -px) c = mix(c, ground(p, flow) * .6, smoothstep(-px, px, sd));
  } else {
    c = ground(p, flow);
    float s1 = drop(p - vec2(-11., 14.), no); c *= 1. - .5 * smoothstep(20., -10., s1); vec3 k = uHi; for (int i = 0; i < 4; i++) k = mix(k, uK[i], no[i]);
    c += k * .3 * smoothstep(6., -16., s1) + k * .17 * exp(-max(sd, 0.) / 26.);   // and coloured light falls through it
  }
  float r = length(p - uPick); c += uHi * .2 * exp(-r * r / 5200.) * (.8 + .2 * sin(uT * 2.));
  float top = smoothstep(0., 120., p.y), end = smoothstep(0., 120., uRes.y - p.y); c = mix(uDark, c, top * end);
  O = vec4(c + (hash(gl_FragCoord.xy) - .5) / 110., 1.);
}`;

// layered noise for the ragged coast
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v; };

function painter(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.info("The map is off:", gl.getProgramInfoLog(P), gl.getShaderInfoLog(gl.getAttachedShaders(P)[1])); return null; }
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const q = gl.getAttribLocation(P, "q"); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  const at = {}, loc = (n) => (at[n] ??= gl.getUniformLocation(P, n));
  const tex = [0, 1].map((i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; });
  gl.uniform1i(loc("uH"), 0); gl.uniform1i(loc("uC"), 1);
  return {
    // where the perfumes stand decides the land and its colours
    land(W, H, spots, size) {
      const cell = Math.max(2.5, Math.sqrt((W * H) / (W < 700 ? 82000 : 170000))), nx = Math.round(W / cell), ny = Math.round(H / cell), h = new Float32Array(nx * ny), c = new Uint8Array(nx * ny * 4), dye = SCENTS.map((s) => rgb(s.lo).map((v, i) => v * .62 + rgb(s.hi)[i] * .38));
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = ((i + .5) / nx) * W, y = ((j + .5) / ny) * H, rag = vn(x / 62, y / 62) * .6 + vn(x / 27 + 9, y / 27) * .28 + vn(x / 12, y / 12 + 5) * .12 - .5, k = j * nx + i; let hill = 1, wide = 1, sum = 0, r = 0, g = 0, b = 0;
        spots.forEach(([sx, sy], n) => { const d2 = ((x - sx) ** 2 + (y - sy - size * .06) ** 2) / (size * size); hill *= 1 - .8 * Math.exp(-d2 * 3.1); wide *= 1 - .86 * Math.exp(-d2 * .86); const w = Math.exp(-d2 * 2.4) + 1e-5 / (.02 + d2 * d2); sum += w; r += dye[n][0] * w; g += dye[n][1] * w; b += dye[n][2] * w; });
        h[k] = Math.max(0, (1 - hill) * .5 + (1 - wide) * .5 + rag * .2 * (.22 + .78 * hill) - .05); c[k * 4] = (r / sum) * 255; c[k * 4 + 1] = (g / sum) * 255; c[k * 4 + 2] = (b / sum) * 255; c[k * 4 + 3] = Math.min(1, (1 - wide) * 1.12) ** 1.35 * 255;
      }
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, nx, ny, 0, gl.RED, gl.FLOAT, h); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    },
    draw(W, H, dpr, u) {
      const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h);
      for (const [k, v] of Object.entries(u)) { const l = loc(k); if (typeof v === "number") gl.uniform1f(l, v); else if (v.n === 4) gl.uniform4fv(l, v.v); else if (v.n === 3) gl.uniform3fv(l, v.v); else gl.uniform2fv(l, v.v ?? v); }
      gl.uniform2f(loc("uRes"), W, H); gl.uniform1f(loc("uPx"), dpr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export function makeMap(section, onPick) {
  const root = section.querySelector("[data-map]"), canvas = section.querySelector("[data-sea]"), drop = root.querySelector("[data-drop]"), spots = [...root.querySelectorAll("[data-spot]")]; let gl = null;
  const marks = { x: root.querySelector("[data-mark-x]"), y: root.querySelector("[data-mark-y]"), v: root.querySelector("[data-line-v]"), h: root.querySelector("[data-line-h]") };
  let W = 1, H = 1, ox = 0, oy = 0, SW = 1, SH = 1, pad = { l: .08, r: .06, t: .13, b: .13 }, at = { x: .46, y: .56 }, near = null, held = false, seen = false, raf = 0, last = 0, time = 0;
  const pace = makePace(Math.min(1.5, Math.max(1, devicePixelRatio)), touch ? 1 : .8, () => {});
  const px = (x) => (pad.l + x * (1 - pad.l - pad.r)) * W, py = (y) => (1 - pad.b - y * (1 - pad.t - pad.b)) * H;
  const pts = () => SCENTS.map((s) => ({ s, X: px(s.x), Y: py(s.y) }));
  // the body of the drop hangs behind the finger on a spring, the small drops behind the body
  const body = { x: 0, y: 0, vx: 0, vy: 0 }, tail = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })), hold = SCENTS.map(() => 0);
  const dyeOf = (s) => [rgb(s.a), rgb(s.b), rgb(s.c), rgb(s.hi)], dye = dyeOf(SCENTS[4]); let to = SCENTS[4];

  const nearest = () => { const X = px(at.x), Y = py(at.y); return pts().map((q) => ({ ...q, d: Math.hypot(q.X - X, q.Y - Y) })).sort((a, b) => a.d - b.d); };
  function place() {
    const X = px(at.x), Y = py(at.y), by = nearest(); drop.style.transform = `translate(${X}px, ${Y}px)`;
    marks.x.style.transform = `translateX(${X}px)`; marks.y.style.transform = `translateY(${Y}px)`; marks.v.style.transform = `translate(${X}px, ${Y}px) scaleY(${(H - Y) / 100})`; marks.h.style.transform = `translateY(${Y}px) scaleX(${X / 100})`;
    // a bottle makes room when the drop comes close, so the drop is never lost behind it
    spots.forEach((el) => { const q = by.find((o) => o.s.id === el.dataset.spot), room = W < 600 ? 62 : 96, dx = q.X - X, dy = q.Y - 12 - Y, d = Math.hypot(dx, dy) || 1, go = Math.max(0, room - d); el.style.translate = go ? `${((dx / d) * go).toFixed(1)}px ${((d < 2 ? -1 : dy / d) * go).toFixed(1)}px` : ""; el.classList.toggle("is-near", q === by[0]); }); drop.setAttribute("aria-valuetext", `Närmast ${by[0].s.name}`);
    const key = by.slice(0, 3).map((q) => q.s.id).join(); if (key !== near) { near = key; to = by[0].s; onPick(by.slice(0, 3).map((q) => q.s), at); } stir();
  }
  const spring = (o, x, y, k, c, dt) => { for (let l = dt; l > 0; l -= .008) { const h = Math.min(.008, l); o.vx += ((x - o.x) * k - o.vx * c) * h; o.vy += ((y - o.y) * k - o.vy * c) * h; o.x += o.vx * h; o.y += o.vy * h; } };
  function paint(t) {
    const dt = Math.min(.05, (t - (last || t - 16)) / 1000), still = calm.matches; last = t; if (!still) time += dt;
    const X = px(at.x), Y = py(at.y), by = nearest();
    if (still) { body.x = X; body.y = Y; body.vx = body.vy = 0; } else spring(body, X, Y, 210, 17, dt);
    tail.forEach((o, i) => { const a = time * (.5 + i * .13) + i * 1.9, r = 30 + i * 7 + 5 * Math.sin(time * .8 + i), x = body.x + Math.cos(a) * r, y = body.y + Math.sin(a) * r; if (still) { o.x = x; o.y = y; } else spring(o, x, y, 74 - i * 14, 9.5 - i, dt); });
    SCENTS.forEach((s, i) => { const n = by.findIndex((q) => q.s === s), want = n < 3 && by[n].d < Math.max(W, H) * .42 ? 1 : 0; hold[i] += (want - hold[i]) * (still ? 1 : 1 - Math.exp(-dt * (want ? 5 : 9))); });
    const f = still ? 1 : 1 - Math.exp(-dt * 4); dyeOf(to).forEach((c, i) => c.forEach((v, j) => { dye[i][j] += (v - dye[i][j]) * f; }));
    if (gl) {
      const arms = SCENTS.map((s, i) => ({ s, i, w: hold[i] })).sort((a, b) => b.w - a.w).slice(0, 4).sort((a, b) => a.i - b.i), pick = SCENTS.indexOf(to);
      gl.draw(SW, SH, pace.dpr, { uT: time, uR: W < 600 ? 20 : 29, uN: 15, uD: [body.x + ox, body.y + oy], uV: [body.vx, body.vy], uS: { n: 2, v: tail.flatMap((o) => [o.x + ox, o.y + oy]) }, uPick: [px(to.x) + ox, py(to.y) + oy],
        uE: { n: 4, v: arms.flatMap((q) => [px(q.s.x) + ox, py(q.s.y) + oy + 14, q.w, q.i % 2 ? 1 : -1]) }, uK: { n: 3, v: arms.flatMap((q) => rgb(q.s.hi)) }, uA: { n: 3, v: dye[0] }, uB: { n: 3, v: dye[1] }, uDark: { n: 3, v: dye[2] }, uHi: { n: 3, v: dye[3] } });
    }
    return !still && !(pace.weak && performance.now() - woke > 2500);
  }
  const loop = (t) => { raf = 0; if (!seen || document.hidden) { last = 0; return; } if (gl && !calm.matches) { if (pace.rest()) return wake(); pace.tick(t); } if (paint(t) && gl) wake(); };
  let woke = 0; const stir = () => { woke = performance.now(); pace.poke(); wake(); };
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }
  function size() {
    const r = root.getBoundingClientRect(), s = section.getBoundingClientRect(), c = canvas.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; ox = r.left - c.left; oy = r.top - c.top; SW = c.width; SH = c.height;
    pad = W < 600 ? { l: .12, r: .1, t: .11, b: .15 } : { l: .09, r: .07, t: .13, b: .15 };
    spots.forEach((el) => { const q = SCENTS.find((a) => a.id === el.dataset.spot); el.style.left = px(q.x) + "px"; el.style.top = py(q.y) + "px"; });
    shape();
    body.x = px(at.x); body.y = py(at.y); tail.forEach((o) => { o.x = body.x; o.y = body.y; }); place();
  }
  function shape() { gl?.land(SW, SH, pts().map((q) => [q.X + ox, q.Y + oy]), Math.sqrt(W * H) * .2); }
  // the land is made when the visitor is a screen away from it, not while the page loads
  new IntersectionObserver(([e], me) => { if (!e.isIntersecting) return; me.disconnect(); gl = painter(canvas); if (!gl) section.classList.add("no-sea"); shape(); wake(); }, { rootMargin: "120% 0px" }).observe(section);
  // a phone may take the graphics card away from a page in the background and give it back later
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gl = null; });
  canvas.addEventListener("webglcontextrestored", () => { gl = painter(canvas); shape(); stir(); });
  let glide = 0;
  function go(x, y, soft = true) {
    cancelAnimationFrame(glide); x = Math.min(1.03, Math.max(-.03, x)); y = Math.min(1.03, Math.max(-.03, y));
    if (!soft || calm.matches) { at = { x, y }; return place(); }
    const from = at, t0 = performance.now();
    (function step(t) { const k = Math.min(1, Math.max(0, (t - t0) / 620)), e = 1 - Math.pow(1 - k, 3); at = { x: from.x + (x - from.x) * e, y: from.y + (y - from.y) * e }; place(); if (k < 1) glide = requestAnimationFrame(step); })(t0);
  }
  const unit = (e) => { const r = root.getBoundingClientRect(); return [((e.clientX - r.left) / W - pad.l) / (1 - pad.l - pad.r), (1 - pad.b - (e.clientY - r.top) / H) / (1 - pad.t - pad.b)]; };
  drop.addEventListener("pointerdown", (e) => { held = true; drop.dataset.by = "hand"; drop.setPointerCapture(e.pointerId); e.preventDefault(); drop.focus({ preventScroll: true }); });
  drop.addEventListener("pointermove", (e) => held && go(...unit(e), false));
  for (const t of ["pointerup", "pointercancel"]) drop.addEventListener(t, () => { held = false; });
  root.addEventListener("click", (e) => { const s = e.target.closest("[data-spot]"); if (s) { const q = SCENTS.find((a) => a.id === s.dataset.spot); go(q.x, q.y); } else if (!e.target.closest("[data-drop]")) go(...unit(e)); });
  drop.addEventListener("keydown", (e) => { delete drop.dataset.by; const d = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[e.key]; if (d) { e.preventDefault(); go(at.x + d[0], at.y + d[1], false); } });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) stir(); }).observe(canvas); document.addEventListener("visibilitychange", wake);
  new ResizeObserver(size).observe(root); size();
  return { go };
}
