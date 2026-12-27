// ---------------------------------------------------------------
// The newspaper photograph moves: the pot on it turns as the page
// goes by, redrawn in newsprint dots a few times a second, like a
// flip book. The printed picture stays for reduced motion and
// until the frames arrive.
// ---------------------------------------------------------------
const W = 720, H = 540, STEP = 3.5, COLS = Math.round(W / STEP), ROWS = Math.round(H / STEP);
const VIEWS = 48, SIDE = 380, POT = 525;

function press(img, sheet) {
  const paper = document.createElement('canvas');
  paper.width = W; paper.height = H;
  paper.className = img.className;
  if (img.alt) { paper.setAttribute('role', 'img'); paper.setAttribute('aria-label', img.alt); }
  const ink = paper.getContext('2d');
  const small = document.createElement('canvas');
  small.width = COLS; small.height = ROWS;
  const look = small.getContext('2d', { willReadFrequently: true });

  function print(view) {
    look.clearRect(0, 0, COLS, ROWS);
    look.drawImage(sheet, (view % 8) * SIDE, Math.floor(view / 8) * SIDE, SIDE, SIDE, (W - POT) / 2 / STEP, (H - POT) / 2 / STEP + 4, POT / STEP, POT / STEP);
    const px = look.getImageData(0, 0, COLS, ROWS).data;
    ink.clearRect(0, 0, W, H);
    ink.fillStyle = '#2b211b';
    ink.beginPath();
    for (let y = 0; y < ROWS; y++) for (let x = y & 1; x < COLS; x += 2) {
      const i = (y * COLS + x) * 4, a = px[i + 3] / 255;
      const light = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
      const dark = Math.min(1, Math.max(0, (0.93 - light) * 1.25)) * a;
      const r = Math.max(0.45, 3.1 * Math.sqrt(dark));
      const cx = (x + 0.5) * STEP, cy = (y + 0.5) * STEP;
      ink.moveTo(cx + r, cy);
      ink.arc(cx, cy, r, 0, 7);
    }
    ink.fill();
  }

  let shown = -1, last = 0, timer = 0;
  function turn() {
    timer = 0;
    const r = (paper.isConnected ? paper : img).getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    const p = 1 - (r.top + r.height) / (innerHeight + r.height);
    // it faces the reader as printed in the middle of the screen
    const view = ((Math.round((p - 0.5) * 1.25 * VIEWS) % VIEWS) + VIEWS) % VIEWS;
    if (view === shown) return;
    const wait = 80 - (performance.now() - last);
    if (wait > 0) { timer = setTimeout(turn, wait); return; }
    last = performance.now();
    shown = view;
    print(view);
    if (!paper.isConnected) img.replaceWith(paper);
  }
  addEventListener('scroll', () => { if (!timer) timer = setTimeout(turn, 0); }, { passive: true });
  turn();
}

export function livePhotos() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sheet = new Image();
  let loading = null;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      io.unobserve(en.target);
      if (!loading) { sheet.src = '../hub/turn/pot-turn.webp'; loading = sheet.decode(); }
      loading.then(() => press(en.target, sheet)).catch(() => {});
    }
  }, { rootMargin: '600px 0px' });
  document.querySelectorAll('img[src$="halftone.webp"]').forEach((img) => io.observe(img));
}
