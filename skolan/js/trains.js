// =========================================================
// A train on each of the three lines. The page is the driver:
// as a line moves up the screen its train goes on to the next
// stop, brakes, and opens its doors.
// =========================================================

const calm = matchMedia("(prefers-reduced-motion: reduce)");

const door = (x) => `
  <rect x="${x}" y="6" width="9" height="16" fill="#ffd58f"/>
  <g class="train__leaf train__leaf--l"><rect x="${x}" y="6" width="4.4" height="16" fill="#2a5390"/><rect x="${x + 1}" y="8" width="2.4" height="7" fill="#d5e4f0"/></g>
  <g class="train__leaf train__leaf--r"><rect x="${x + 4.6}" y="6" width="4.4" height="16" fill="#2a5390"/><rect x="${x + 5.6}" y="8" width="2.4" height="7" fill="#d5e4f0"/></g>`;
const pane = (x, w) => `<rect x="${x}" y="8" width="${w}" height="7" rx="1" fill="#d5e4f0"/>`;
const wheels = (x) => `<circle cx="${x}" cy="27" r="2.6" fill="#1b2023"/><circle cx="${x + 7}" cy="27" r="2.6" fill="#1b2023"/>`;
const TRAIN = `
<svg class="train" viewBox="0 0 124 30" width="124" height="30" aria-hidden="true" focusable="false">
  ${wheels(9)}${wheels(46)}${wheels(71)}${wheels(108)}
  <rect x="58" y="7" width="8" height="16" fill="#1b2023"/>
  <path d="M7 3h51.500v22.500H3.500a2.500 2.500 0 0 1-2.500-2.600C1.300 14 2.500 8 4.300 4.600A3 3 0 0 1 7 3z" fill="#163563"/>
  <path d="M117 3H65.500v22.500h55a2.500 2.500 0 0 0 2.500-2.600c-.3-8.900-1.500-14.900-3.300-18.300A3 3 0 0 0 117 3z" fill="#163563"/>
  <path d="M1.100 20.500h57.400v2.600H1z M65.500 20.500h57.400l.1 2.600H65.500z" style="fill:var(--c)"/>
  <path d="M5.600 7h4v8H3.600c.4-3.400 1-6 2-8z M118.400 7h-4v8h6c-.4-3.400-1-6-2-8z" fill="#d5e4f0"/>
  ${door(14)}${pane(26, 9)}${door(38)}${pane(50, 6)}
  ${pane(68, 6)}${door(77)}${pane(89, 9)}${door(101)}
</svg>`;

export function runTrains(maps) {
  const lines = [...maps].map((map) => {
    map.insertAdjacentHTML("beforeend", TRAIN);
    return { map, train: map.querySelector(".train"), stops: [...map.querySelectorAll(".line-row__stop")], at: -1, x: 0, timer: 0 };
  });

  // the train stops with its middle at the station, but never hangs over the end of the line
  function place(line) {
    const stop = line.stops[line.at];
    const middle = stop.offsetLeft + stop.offsetWidth / 2, w = line.train.clientWidth || line.train.getBoundingClientRect().width;
    return Math.round(Math.max(0, Math.min(line.map.clientWidth - w, middle - w / 2)));
  }

  function ride(line, to) {
    if (to === line.at) return;
    const first = line.at < 0;
    line.at = to;
    const x = place(line);
    const time = first || calm.matches ? 0 : 0.55 + Math.sqrt(Math.abs(x - line.x)) * 0.055;
    line.x = x;
    line.train.classList.remove("is-open");
    line.stops.forEach((s) => s.classList.remove("is-here"));
    line.train.style.setProperty("--ride", `${time.toFixed(2)}s`);
    line.train.style.transform = `translateX(${x}px)`;
    clearTimeout(line.timer);
    line.timer = setTimeout(() => {
      line.train.classList.add("is-open");
      line.stops[to].classList.add("is-here");
    }, time * 1000 + 120);
  }

  let queued = false;
  function look() {
    queued = false;
    for (const line of lines) {
      const r = line.map.getBoundingClientRect();
      // first stop while the line is low on the screen, last stop before it leaves at the top
      const p = 1 - (r.top + r.height / 2 - innerHeight * 0.22) / (innerHeight * 0.6);
      const last = line.stops.length - 1;
      ride(line, Math.max(0, Math.min(last, Math.floor(p * (last + 1)))));
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(look); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => {
    for (const line of lines) {
      if (line.at < 0) continue;
      line.x = place(line);
      line.train.style.setProperty("--ride", "0s");
      line.train.style.transform = `translateX(${line.x}px)`;
    }
    queue();
  });
  look();
}
