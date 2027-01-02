// How often and how sharply to draw, so that a phone stays cool and the picture stays sharp.
//   - while nobody touches the page a phone draws every second frame; the liquid still moves
//   - a device that cannot keep up gets fewer pixels, step by step; if that does not help
//     (a phone in low-power mode simply runs at 30), the sharpness comes back and stays
export const touch = matchMedia("(pointer: coarse)").matches;

export function makePace(start, floor, set) {
  let dpr = start, sum = 0, n = 0, last = 0, origin = null, done = false, lively = performance.now(), odd = false;
  const change = (v) => { dpr = v; set(v); };
  return {
    weak: false, // even the smallest picture is too slow: then it moves only when asked to
    get dpr() { return dpr; },
    poke() { lively = performance.now(); },
    rest() { return touch && performance.now() - lively > 1300 ? (odd = !odd) : (odd = false); },
    tick(t) {
      const gap = t - last; last = t; if (done || gap <= 0 || gap > 120 || (touch && performance.now() - lively > 1300)) return;
      sum += gap; if (++n < 40) return; const avg = sum / n; sum = n = 0;
      if (avg < 21.5) { if (origin) done = true; return; }
      if (dpr > floor) { origin ??= { dpr, avg }; return change(Math.max(floor, dpr * .82)); }
      done = true; if (origin && avg > origin.avg * .9 && avg < 40) change(origin.dpr); else this.weak = avg > 42;
    },
  };
}
