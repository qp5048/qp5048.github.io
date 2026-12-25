// Turn something with a finger or a mouse. A sideways drag turns it, an
// up-and-down swipe still scrolls the page (touch-action: pan-y), and a
// quick release keeps it turning for a moment.
export function makeTurnable(el, onTurn, { speed = 0.011, onFirst = () => {} } = {}) {
  let id = null, x = 0, last = 0, v = 0, raf = 0, used = false;
  el.style.touchAction = "pan-y";
  el.addEventListener("pointerdown", (e) => {
    if (e.button || id !== null) return;
    id = e.pointerId; x = e.clientX; last = e.timeStamp; v = 0;
    cancelAnimationFrame(raf);
    el.setPointerCapture(id);
    el.classList.add("is-turning");
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x, dt = Math.max(1, e.timeStamp - last);
    if (!dx) return;
    x = e.clientX; last = e.timeStamp;
    v = v * 0.4 + ((dx * speed) / dt) * 0.6; // radians per millisecond, evened out
    onTurn(dx * speed);
    if (!used) { used = true; onFirst(); }
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    el.classList.remove("is-turning");
    if (e.timeStamp - last > 90) return; // the finger had stopped
    let then = performance.now();
    raf = requestAnimationFrame(function glide(now) {
      const dt = Math.min(40, now - then); then = now;
      v *= Math.exp(-dt / 320);
      onTurn(v * dt);
      if (Math.abs(v) > 0.00008) raf = requestAnimationFrame(glide);
    });
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
}
