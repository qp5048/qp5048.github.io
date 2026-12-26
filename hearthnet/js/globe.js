// =========================================================
// Hearthnet 100 — the spinning globe every 1997 homepage had,
// in teletext mosaic. The page turns it as you scroll, a finger
// or the mouse can push it, and Hold stops it.
// =========================================================

(() => {
  const canvas = document.getElementById("globe");
  const hold = document.getElementById("globe-hold");
  const land = window.HEARTH_LAND;
  if (!canvas || !land) return;

  // 36 x 16 text cells: a mosaic block is 0.3em by 0.45em, so this grid is a square
  const W = 72, H = 48, TILT = 0.42, HOME = { lat: 58.6, lon: 16.2 };
  const SEA = 4, LAND = 2, MARK = 3;
  const bit = (x, y) => (parseInt(land.d[(y * land.w + x) >> 2], 16) >> (3 - (x & 3))) & 1;

  // where on the sphere each block looks, worked out once: latitude row and longitude from the middle
  const spots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = ((x + 0.5) / W) * 2 - 1, py = 1 - ((y + 0.5) / H) * 2, r = px * px + py * py;
    if (r > 0.985) { spots.push(null); continue; }
    const pz = Math.sqrt(1 - r);
    const Y = py * Math.cos(TILT) + pz * Math.sin(TILT), Z = pz * Math.cos(TILT) - py * Math.sin(TILT);
    spots.push({ row: Math.min(land.h - 1, Math.floor((0.5 - Math.asin(Y) / Math.PI) * land.h)), lon: (Math.atan2(px, Z) * 180) / Math.PI });
  }

  function draw(turn) {
    const px = new Uint8Array(W * H);
    spots.forEach((s, i) => {
      if (!s) return;
      const lon = (((s.lon + turn + 180) % 360) + 360) % 360;
      px[i] = bit(Math.min(land.w - 1, Math.floor((lon / 360) * land.w)), s.row) ? LAND : SEA;
    });
    // a teletext cell holds two colours: on the rim, black and whichever of the two there is more of
    for (let cy = 0; cy < H; cy += 3) for (let cx = 0; cx < W; cx += 2) {
      const cell = [0, 1, 2].flatMap((j) => [(cy + j) * W + cx, (cy + j) * W + cx + 1]);
      if (!cell.some((i) => !px[i])) continue;
      const green = cell.filter((i) => px[i] === LAND).length, blue = cell.filter((i) => px[i] === SEA).length;
      for (const i of cell) if (px[i]) px[i] = green > blue ? LAND : SEA;
    }
    // the studio: one yellow cell, while its side of the world faces us
    const la = (HOME.lat * Math.PI) / 180, lo = ((HOME.lon - turn) * Math.PI) / 180;
    const X = Math.cos(la) * Math.sin(lo), Y = Math.sin(la), Z = Math.cos(la) * Math.cos(lo);
    if (Z * Math.cos(TILT) + Y * Math.sin(TILT) > 0.12) {
      const sy = Y * Math.cos(TILT) - Z * Math.sin(TILT);
      const cx = Math.floor((((X + 1) / 2) * W) / 2) * 2, cy = Math.floor((((1 - sy) / 2) * H) / 3) * 3;
      for (let j = 0; j < 3; j++) px[(cy + j) * W + cx] = px[(cy + j) * W + cx + 1] = MARK;
    }
    Hearth.mount(canvas, { w: W, h: H, d: px.join("") }, { bg: null });
  }

  let turn = HOME.lon, shown = null, held = false, seen = false, lastY = scrollY, grip = null;
  const show = () => {
    const step = Math.round(turn / 2) * 2;
    if (step === shown || canvas._loading) return;
    shown = step;
    draw(step);
  };
  function setHold(on) {
    held = on;
    hold.setAttribute("aria-pressed", String(on));
    hold.textContent = on ? "Held" : "Hold";
    hold.setAttribute("aria-label", `${hold.textContent}: the globe`);
  }
  setHold(!Hearth.motionOK);
  hold.addEventListener("click", () => setHold(!held));

  new IntersectionObserver(([en]) => { seen = en.isIntersecting; }).observe(canvas);
  addEventListener("scroll", () => {
    if (!held && !grip) turn -= Math.max(-120, Math.min(120, scrollY - lastY)) * 0.3;
    lastY = scrollY;
    if (seen) show();
  }, { passive: true });
  canvas.addEventListener("pointerdown", (e) => { grip = { x: e.clientX, turn }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (grip) { turn = grip.turn - ((e.clientX - grip.x) / canvas.clientWidth) * 150; show(); } });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { grip = null; });
  // ten frames a second, like the GIF
  setInterval(() => { if (seen && !held && !grip && !document.hidden) { turn -= 2; show(); } }, 100);
  addEventListener("resize", () => { shown = null; show(); });
  show();
})();
