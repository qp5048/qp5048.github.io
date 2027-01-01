// The bowl, the teapot and the watch on the hub are the sites' own 3D models, rendered
// all the way round: 48 views in one sheet. No WebGL, so they show on every phone.
// A sharp still stands in at rest; the sheet plays while the thing turns.
//   el.turnTo(degrees)  follow the finger (hub/stack.js calls it while cards open)
//   el.spin()           once round, slowing down
(() => {
  const VIEWS = 48, COLS = 8, SIDE = 380;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const all = [...document.querySelectorAll(".turn3d")].map((el) => {
    const still = el.querySelector("img"), canvas = el.querySelector("canvas"), g = canvas.getContext("2d");
    let sheet = null, held = 0, goal = 0, extra = null, shown = 0, raf = 0, last = 0;
    function show(view) {
      if (view === shown) return;
      shown = view;
      canvas.hidden = !view;
      still.style.visibility = view ? "hidden" : "";
      if (!view) return;
      g.clearRect(0, 0, SIDE, SIDE);
      g.drawImage(sheet, (view % COLS) * SIDE, Math.floor(view / COLS) * SIDE, SIDE, SIDE, 0, 0, SIDE, SIDE);
    }
    function tick(now) {
      raf = 0;
      const k = 1 - Math.pow(0.78, Math.min(64, now - (last || now - 16.7)) / 16.7);
      last = now;
      held += (goal - held) * k;
      if (Math.abs(goal - held) < 0.5) held = goal;
      let add = 0;
      if (extra) {
        const x = Math.min(1, (now - extra) / 1900);
        add = -360 * Math.pow(1 - x, 3);
        if (x === 1) extra = null;
      }
      show(((Math.round(((held + add) / 360) * VIEWS) % VIEWS) + VIEWS) % VIEWS);
      if (extra || held !== goal) wake(); else last = 0;
    }
    const wake = () => { if (!raf && sheet && !calm.matches) raf = requestAnimationFrame(tick); };
    el.turnTo = (deg) => { if (deg !== goal) { goal = deg; if (!sheet) held = deg; wake(); } };
    el.spin = () => { if (sheet && !extra && held === goal && goal % 360 === 0) { extra = performance.now(); wake(); } };
    const load = () => {
      const im = new Image();
      im.src = el.dataset.sheet;
      return im.decode().then(() => { sheet = im; }).catch(() => {});
    };
    el.closest(".door").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") el.spin(); });
    return { el, load };
  });
  if (calm.matches) return;

  // after the page itself has loaded: fetch the sheets, then turn each thing once as a greeting.
  // They weigh over a megabyte, so a phone fetches them only once somebody touches the page.
  const touched = () => new Promise((go) => { for (const type of ["touchstart", "scroll"]) addEventListener(type, go, { once: true, passive: true }); });
  const start = async () => {
    if (matchMedia("(hover: none)").matches) await touched();
    for (const t of all) { await t.load(); t.el.spin(); }
    // now and then one of them turns by itself while nobody touches the page
    let n = 0, quiet = performance.now();
    for (const type of ["scroll", "pointerdown", "pointermove"]) addEventListener(type, () => { quiet = performance.now(); }, { passive: true });
    setInterval(() => {
      if (document.hidden || performance.now() - quiet < 2500) return;
      const seen = all.filter((t) => { const r = t.el.getBoundingClientRect(); return r.width > 60 && r.top < innerHeight * .92 && r.bottom > 40 && r.left < innerWidth; });
      if (seen.length) seen[n++ % seen.length].el.spin();
    }, 3600);
  };
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
