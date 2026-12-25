// =========================================================
// Hearthnet — the teletext service, shared by every page
//   • the header clock and the page-number field
//   • type three digits anywhere to fetch a page, like a remote
//   • mosaic pictures and mosaic titles drawn on canvas
//   • safe localStorage for the demos
// =========================================================

const motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
if (motionOK) document.documentElement.classList.add("motion");

const Hearth = (window.Hearth = {});

// ---------- Safe localStorage (private mode can throw) ----------
Hearth.store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

// ---------- The eight colours ----------
const PALETTE = ["#000000", "#ff0000", "#00ff00", "#ffff00", "#0000ff", "#ff00ff", "#00ffff", "#ffffff"];
const COLOUR = { k: 0, r: 1, g: 2, y: 3, b: 4, m: 5, c: 6, w: 7 };
Hearth.PALETTE = PALETTE;
Hearth.COLOUR = COLOUR;

// ---------- Page numbers: where every page lives ----------
const PAGES = {
  100: "index.html",
  200: "build.html", 201: "build.html#p201", 202: "build.html#p202", 203: "build.html#p203",
  204: "build.html#p204", 205: "build.html#p205", 206: "build.html#p206",
  300: "work.html", 301: "work.html#p301", 302: "work.html#p302", 303: "work.html#p303", 304: "work.html#p304",
  400: "studio.html", 401: "studio.html#p401", 402: "studio.html#p402", 403: "studio.html#p403",
  500: "prices.html", 501: "prices.html#p501", 502: "prices.html#p502",
  600: "guestbook.html", 601: "guestbook.html#p601",
};
Hearth.PAGES = PAGES;

function pageFile(href) {
  const url = new URL(href, location.href);
  const file = url.pathname.split("/").pop() || "index.html";
  return { file, hash: url.hash };
}
function numberFor(href) {
  const { file, hash } = pageFile(href);
  const key = file + hash;
  for (const [n, path] of Object.entries(PAGES)) if (path === key) return Number(n);
  for (const [n, path] of Object.entries(PAGES)) if (path === file) return Number(n);
  return null;
}

const here = pageFile(location.href).file;
const hdr = document.querySelector(".hdr");
const numInput = document.getElementById("page-no");
const msg = document.querySelector(".hdr__msg");
const homeNo = Number(document.body.dataset.page || 100);
let shownNo = homeNo;

function showNumber(n) { if (numInput && document.activeElement !== numInput) numInput.value = String(n); shownNo = n; }

// Fetch a page: the header counter runs through the pages "on air" while it
// searches, the way a TV did, then the page arrives row by row.
let searching = false;
Hearth.go = function go(n, { push = true, href = null } = {}) {
  n = Number(n);
  const path = PAGES[n] && (href || PAGES[n]);
  if (msg) msg.textContent = "";
  if (!path) {
    if (msg) msg.textContent = `P${n} is not in service. Pages 100 to 600 are on air.`;
    if (numInput) numInput.value = String(shownNo);
    return;
  }
  const { file, hash } = pageFile(path);
  if (file === here && !href) {
    if (numInput) numInput.value = String(n);
    shownNo = n;
    const target = hash ? document.querySelector(hash) : document.getElementById("main");
    if (hash && push) history.pushState(null, "", hash);
    if (!hash && push && location.hash) history.pushState(null, "", location.pathname);
    (target || document.body).scrollIntoView({ behavior: motionOK ? "smooth" : "auto", block: "start" });
    if (target) { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); }
    return;
  }
  if (!motionOK || searching) { location.href = path; return; }
  searching = true;
  hdr?.classList.add("is-searching");
  const from = shownNo;
  const frames = 9;
  let i = 0;
  const tick = () => {
    i++;
    // count up through the pages on air, landing on the one asked for
    const t = i / frames;
    const v = i >= frames ? n : Math.round(from + (n - from) * t + (Math.random() * 6 - 3));
    if (numInput) numInput.value = String(Math.max(100, Math.min(899, v)));
    if (i < frames) setTimeout(tick, 45);
    else location.href = path;
  };
  tick();
};

// The page-number field in the header
if (numInput) {
  numInput.value = String(homeNo);
  numInput.addEventListener("focus", () => numInput.select());
  numInput.addEventListener("input", () => {
    numInput.value = numInput.value.replace(/\D/g, "").slice(0, 3);
    if (numInput.value.length === 3) Hearth.go(numInput.value);
  });
  numInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && numInput.value.length) { e.preventDefault(); Hearth.go(numInput.value); }
    if (e.key === "Escape") { numInput.value = String(shownNo); numInput.blur(); }
  });
  numInput.addEventListener("blur", () => { if (numInput.value.length < 3) numInput.value = String(shownNo); });
}

// Type digits anywhere (outside a form field) to fetch a page
let typed = "";
let typedTimer = 0;
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
  if (!/^\d$/.test(e.key)) return;
  typed = (typed + e.key).slice(-3);
  if (numInput) numInput.value = typed.padEnd(3, "-");
  clearTimeout(typedTimer);
  if (typed.length === 3) { const n = typed; typed = ""; Hearth.go(n); return; }
  typedTimer = setTimeout(() => { typed = ""; if (numInput) numInput.value = String(shownNo); }, 2500);
});

// Links between pages fetch through the same counter
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.target === "_blank" || a.hasAttribute("download")) return;
  const href = a.getAttribute("href");
  if (/^(https?:|mailto:|tel:)/.test(href) || href.startsWith("../")) return;
  const n = numberFor(a.href);
  if (n === null) return;
  e.preventDefault();
  // keep a query string (the quote sent to the guestbook)
  Hearth.go(n, { href: a.search ? a.href : null });
});

// The subpage you are reading shows in the header
const subs = [...document.querySelectorAll("[data-sub]")];
if (subs.length) {
  const seen = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => seen.set(en.target, en.isIntersecting ? en.intersectionRect.height : 0));
    let best = null, bestH = 0;
    seen.forEach((h, el) => { if (h > bestH) { best = el; bestH = h; } });
    showNumber(best ? Number(best.dataset.sub) : homeNo);
  }, { threshold: [0, .25, .5, .75, 1] });
  subs.forEach((s) => io.observe(s));
}

// ---------- Header clock ----------
const dateEl = document.querySelector(".hdr__date");
const clockEl = document.querySelector(".hdr__clock");
const fmtDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "2-digit", month: "short" });
function clock() {
  const now = new Date();
  if (dateEl) dateEl.textContent = fmtDate.format(now).replace(",", "");
  if (clockEl) clockEl.textContent = now.toLocaleTimeString("en-GB", { hour12: false });
}
clock();
setInterval(clock, 1000);

// ---------- Mosaic pictures ----------
// Each picture is a grid of palette digits, one per mosaic block; a text
// cell holds 2 x 3 blocks. The canvas keeps the cell shape of the text
// around it (1ch wide, one row tall) and is redrawn crisp at device pixels.
const CELL_W = 0.6;   // em, the Bedstead advance
const CELL_H = 1.35;  // em, one row (matches --row)

// The GIF89a interlace order: every 8th row, then the 4ths between, the 2nds, the rest.
const PASSES = [[0, 8], [4, 8], [2, 4], [1, 2]];

// `received` (0..1) draws a picture still coming down the line: the rows that
// have arrived so far, each stretched down over the rows still missing.
function paint(canvas, art, { bg = null } = {}, received = 1) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const W = Math.round(rect.width * dpr);
  const H = Math.round(rect.height * dpr);
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  if (bg !== null) { ctx.fillStyle = PALETTE[bg]; ctx.fillRect(0, 0, W, H); }
  const { w, h, d } = art;
  const xs = Array.from({ length: w + 1 }, (_, i) => Math.round((i * W) / w));
  const ys = Array.from({ length: h + 1 }, (_, j) => Math.round((j * H) / h));
  let source = null;
  if (received < 1) {
    const have = new Uint8Array(h);
    const p = received * PASSES.length, pass = Math.floor(p);
    PASSES.forEach(([start, step], q) => {
      if (q > pass) return;
      for (let y = start; y < h; y += step) if (q < pass || y < (p - pass) * h) have[y] = 1;
    });
    source = new Int16Array(h).fill(-1);
    for (let y = 0, last = -1; y < h; y++) { if (have[y]) last = y; source[y] = last; }
  }
  for (let y = 0; y < h; y++) {
    const sy = source ? source[y] : y;
    if (sy < 0) continue;
    for (let x = 0; x < w; x++) {
      const v = d.charCodeAt(sy * w + x) - 48;
      if (v === 0 && bg === null) continue;
      ctx.fillStyle = PALETTE[v];
      ctx.fillRect(xs[x], ys[y], xs[x + 1] - xs[x], ys[y + 1] - ys[y]);
    }
  }
}

const painted = new Set();
function mount(canvas, art, opts) {
  canvas.style.aspectRatio = `${(art.w / 2) * CELL_W} / ${(art.h / 3) * CELL_H}`;
  canvas._art = art;
  canvas._opts = opts;
  painted.add(canvas);
  paint(canvas, art, opts);
}
Hearth.mount = mount;

const ro = new ResizeObserver((entries) => entries.forEach((en) => {
  const c = en.target;
  if (c._art && !c._loading) paint(c, c._art, c._opts);
}));

function mountArt(root = document) {
  root.querySelectorAll("canvas[data-art]").forEach((c) => {
    const art = window.HEARTH_ART?.[c.dataset.art];
    if (!art) return;
    mount(c, art, { bg: c.dataset.bg ? COLOUR[c.dataset.bg] : null });
    ro.observe(c);
  });
}
Hearth.mountArt = mountArt;

// ---------- Mosaic titles ----------
// The title's own letters are drawn in Bedstead at 10px, where one font
// pixel is one canvas pixel, then every lit pixel becomes a mosaic block:
// the big blocky captions Text-TV used for its page names.
function textToArt(text, colour, { scale = 1, pad = 1, bg = 0 } = {}) {
  // Draw big, then sample the centre of each font pixel: a Bedstead cell is
  // 6 font pixels wide and 10 tall, whatever size the browser draws it at.
  const F = 60;
  const off = document.createElement("canvas");
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.font = `${F}px Bedstead`;
  const adv = ctx.measureText("M").width || F * 0.6;
  const px = adv / 6;
  off.width = Math.ceil(adv * text.length);
  off.height = Math.ceil(px * 10);
  ctx.font = `${F}px Bedstead`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 0, px * 8);
  const src = ctx.getImageData(0, 0, off.width, off.height).data;
  const cols = text.length * 6;
  const lit = (x, y) => {
    const sx = Math.min(off.width - 1, Math.floor((x + 0.5) * px));
    const sy = Math.min(off.height - 1, Math.floor((y + 0.5) * px));
    return src[(sy * off.width + sx) * 4 + 3] > 127;
  };
  const rowUsed = (y) => { for (let x = 0; x < cols; x++) if (lit(x, y)) return true; return false; };
  let rows = 10;
  while (rows > 1 && !rowUsed(rows - 1)) rows--;
  let top = 0;
  while (top < rows - 1 && !rowUsed(top)) top++;
  const w = Math.ceil(((cols + pad * 2) * scale) / 2) * 2;
  const h = Math.ceil(((rows - top + pad * 2) * scale) / 3) * 3; // whole text rows
  const out = new Array(w * h).fill(bg);
  for (let y = top; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!lit(x, y)) continue;
      for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
        const X = (x + pad) * scale + sx, Y = (y - top + pad) * scale + sy;
        if (Y < h && X < w) out[Y * w + X] = colour;
      }
    }
  }
  return { w, h, d: out.join("") };
}

function mountTitles() {
  document.querySelectorAll("[data-mosaic-title]").forEach((el) => {
    const text = el.dataset.mosaicTitle;
    const colour = COLOUR[el.dataset.colour || "y"];
    const bg = COLOUR[el.dataset.bg || "k"];
    const scale = Number(el.dataset.scale || 1);
    let c = el.querySelector("canvas");
    if (!c) {
      c = document.createElement("canvas");
      c.className = "mosaic";
      c.setAttribute("aria-hidden", "true");
      el.append(c);
    }
    const art = textToArt(text, colour, { scale, bg });
    mount(c, art, { bg });
    ro.observe(c);
  });
}

function ready() {
  mountArt();
  mountTitles();
  if (motionOK && "IntersectionObserver" in window) slowLine();
}
if (document.fonts && document.fonts.load) {
  document.fonts.load("60px Bedstead").then(ready, ready);
} else {
  ready();
}

// ---------- The slow line ----------
// Scrolled into view for the first time, the page arrives the way it did
// over a 1998 modem: one block at a time and in order, text a row at a time,
// mosaic pictures interlaced like a GIF (chunky first, sharper every pass)
// after the words around them. A status row above the coloured keys counts
// the transfer and the pointer wears its hourglass until the last block is in.
// Blocks only wait while they are clipped: they stay in the layout and in the
// accessibility tree, and reduced motion gets the whole page at once.
const LAYOUT = "main, .split, .stack, section, [data-sub], .foot, .foot__grid, .case, .case__body, .tariffs, ul.index, ul.ticks, ol.steps";
function blocksOf(root, out = []) {
  for (const el of root.children) {
    if (el.matches(".sr-only, script, template")) continue;
    if (el.matches(LAYOUT)) blocksOf(el, out);
    else out.push(el);
  }
  return out;
}

function slowLine() {
  const roots = [document.getElementById("main"), document.querySelector(".foot")].filter(Boolean);
  const waiting = roots.flatMap((r) => blocksOf(r)).filter((el) => el.getBoundingClientRect().top > innerHeight);
  if (!waiting.length) return;
  waiting.forEach((el) => el.classList.add("is-pending"));

  const rowPx = () => parseFloat(getComputedStyle(document.body).lineHeight) || 21;

  // a thumb flicks through three screens at once: on phones the line runs ahead of the scroll and
  // every block comes down by itself, with no queue, so the page never stands black
  const phone = window.matchMedia("(max-width: 40rem)").matches;
  if (phone) {
    const near = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { near.unobserve(en.target); arrive(en.target, 0, true); }
    }, { rootMargin: "100% 0px 120% 0px" });
    waiting.forEach((el) => near.observe(el));
    return;
  }

  const status = document.createElement("p");
  status.className = "line-status";
  status.setAttribute("aria-hidden", "true");
  status.innerHTML = `<span>Loading</span><span class="line-status__bar">${"<i></i>".repeat(10)}</span><span class="line-status__n"></span>`;
  document.body.append(status);
  const cells = [...status.querySelectorAll("i")];
  const count = status.querySelector(".line-status__n");

  const queue = [];
  let running = false, got = 0, offTimer = 0;
  // the count is what is on screen: blocks already in plus those still on their way
  const show = () => {
    const total = Math.max(1, got + queue.filter((el) => visible.has(el)).length);
    const n = Math.round((got / total) * cells.length);
    cells.forEach((c, i) => c.classList.toggle("on", i < n));
    count.textContent = `${got}/${total}`;
  };

  function interlace(canvas, ms) {
    return new Promise((done) => {
      canvas._loading = true;
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        paint(canvas, canvas._art, canvas._opts, t);
        if (t < 1) requestAnimationFrame(frame);
        else { canvas._loading = false; done(); }
      };
      paint(canvas, canvas._art, canvas._opts, 0);
      requestAnimationFrame(frame);
    });
  }
  async function arrive(el, waiting, fast = false) {
    // catch up when a long run of blocks is waiting, the way a page sped up once the big pictures were in
    const pace = waiting > 4 ? 0.3 : waiting > 1 ? 0.6 : 1;
    const pictures = (el.matches("canvas") ? [el] : [...el.querySelectorAll("canvas")]).filter((c) => c._art);
    const words = el.matches("canvas") ? null : el;
    if (pictures.length) pictures.forEach((c) => { c._loading = true; paint(c, c._art, c._opts, 0); });
    el.classList.remove("is-pending");
    if (words) {
      const rows = Math.max(1, Math.round(el.offsetHeight / rowPx()));
      const ms = fast ? Math.min(320, Math.max(120, rows * 24)) : Math.min(600, Math.max(120, rows * 38)) * pace;
      await el.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: ms, easing: `steps(${rows}, end)` }).finished.catch(() => {});
    }
    // pictures come in behind the words and do not hold up the next block
    pictures.forEach((c) => interlace(c, fast ? 600 : 900));
  }
  async function run() {
    if (running) return;
    running = true;
    clearTimeout(offTimer);
    document.documentElement.classList.add("is-fetching");
    status.classList.add("is-on");
    // only what is on screen comes down the line, top first; blocks a fast scroll or a page jump
    // flew past wait for their next visit instead of holding up the ones in view
    for (;;) {
      const ready = queue.filter((el) => visible.has(el));
      if (!ready.length) break;
      ready.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      const el = ready[0];
      queue.splice(queue.indexOf(el), 1);
      io.unobserve(el);
      visible.delete(el);
      await arrive(el, ready.length - 1);
      got++;
      show();
    }
    queue.length = 0;
    running = false;
    document.documentElement.classList.remove("is-fetching");
    count.textContent = "Done";
    offTimer = setTimeout(() => { status.classList.remove("is-on"); got = 0; }, 900);
  }

  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) { visible.delete(en.target); continue; }
      visible.add(en.target);
      if (!queue.includes(en.target)) queue.push(en.target);
    }
    show();
    run();
  }, { rootMargin: "0px 0px -6% 0px" });
  waiting.forEach((el) => io.observe(el));
}

// ---------- Small helpers shared by the page scripts ----------
Hearth.timeAgo = function timeAgo(t) {
  const s = Math.round((Date.now() - t) / 1000);
  const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [name, secs] of units) {
    const n = Math.floor(s / secs);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
};
Hearth.motionOK = motionOK;

// iPhones only show the pressed look (:active) when someone listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
