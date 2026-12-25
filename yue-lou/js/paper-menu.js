// =========================================================
// The menu arrives as a ball of paper and is pulled open: seven
// photographed poses of one real sheet, played like stop motion.
// The last pose fills the screen, then it is smoothed flat and the
// menu is printed on it.
//
// It plays by itself once the ball is on screen; a tap plays it too.
// =========================================================

// when each pose appears, in milliseconds from the start (the rhythm of the film)
const POSES = [0, 130, 360, 600, 700, 830, 1000];
const HOLD = 300; // the open sheet stays creased for a moment before it is smoothed

export function setupPaperMenu({ menu, reduceMotion, onOpen = () => {} }) {
  const layer = menu.querySelector("[data-paper]");
  const button = menu.querySelector("[data-open-menu]");
  const sheet = menu.querySelector("[data-sheet]");
  // phones hold the sheet upright: the same photos, turned
  const upright = matchMedia("(orientation: portrait)").matches;
  const file = (name) => `assets/paper/${name}${upright ? "-s" : ""}.webp`;
  const size = upright ? [720, 1280] : [1920, 1080];

  // the printed menu lies on the same sheet: its creases start where the last pose has them
  function fitCreases() {
    const scale = Math.max(layer.clientWidth / size[0], layer.clientHeight / size[1]);
    if (scale) sheet.style.backgroundSize = `${Math.ceil(size[0] * scale)}px auto`;
  }
  sheet.style.backgroundImage = `url("${file("sheet")}")`;

  let state = "waiting"; // waiting | playing | open
  function finish() {
    state = "open";
    menu.classList.add("is-open");
    onOpen();
  }
  if (reduceMotion) {
    layer.hidden = true;
    finish();
    return;
  }

  const poses = POSES.map((_, i) => {
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    img.className = "paper__pose";
    layer.prepend(img);
    return img;
  });
  poses[0].classList.add("is-on");
  let ready = null;
  function load() {
    ready ??= Promise.all(poses.map((img, i) => { img.src = file(`paper-${i}`); return img.decode().catch(() => {}); }));
    return ready;
  }

  async function play() {
    if (state !== "waiting") return;
    state = "playing";
    menu.classList.add("is-opening");
    fitCreases();
    // a slow line must not keep the menu shut
    await Promise.race([load(), new Promise((r) => setTimeout(r, 1500))]);
    const start = performance.now();
    let shown = 0;
    (function step(now) {
      const t = now - start;
      let i = shown;
      while (i + 1 < POSES.length && t >= POSES[i + 1]) i++;
      if (i !== shown) {
        poses[shown].classList.remove("is-on");
        poses[i].classList.add("is-on");
        shown = i;
      }
      if (t < POSES.at(-1) + HOLD) return requestAnimationFrame(step);
      finish();
      layer.addEventListener("transitionend", () => { layer.hidden = true; }, { once: true });
      setTimeout(() => { layer.hidden = true; }, 900);
    })(start);
  }

  button.addEventListener("click", play);
  layer.addEventListener("click", play);

  // the photos load a screen or two ahead
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: "150% 0px" });
  near.observe(menu);
  // and the ball opens when it stands well on screen
  const seen = () => {
    if (state !== "waiting") return removeEventListener("scroll", seen);
    const top = menu.getBoundingClientRect().top;
    if (top < innerHeight * 0.26) play();
  };
  addEventListener("scroll", seen, { passive: true });
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; if (state === "open") sheet.style.backgroundSize = `${Math.ceil(size[0] * Math.max(innerWidth / size[0], innerHeight / size[1]))}px auto`; } });
  seen();
}
