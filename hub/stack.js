// The hub on an upright phone. All six doors share one screen as a stack of
// cards; scrolling (or a tap on a closed card) opens them one at a time.
// Only transforms and custom properties change while a finger is moving.
(() => {
  const root = document.documentElement;
  const fits = matchMedia("(max-width: 960px) and (orientation: portrait) and (min-height: 520px) and (prefers-reduced-motion: no-preference)");
  const track = document.querySelector(".doors");
  const head = document.querySelector(".cover");
  const doors = [...document.querySelectorAll(".door")].map((el, i) => {
    el.style.setProperty("--i", i);
    return { el, i, title: el.querySelector(".door__title"), body: el.querySelector(".door__body"), pic: el.querySelector(".door__pic"), model: el.querySelector(".turn3d") };
  });
  // a wide touch screen (tablet on its side): the first tap opens a door, the second one enters
  const noHover = matchMedia("(hover: none) and (min-width: 961px)");
  const N = doors.length;
  // how far a picture may outgrow the gap it stands in (the watch file has wide empty margins)
  const BLEED = [1.75, 1, 1, 1.1, 1.6, 1.25];
  const WIDE = [1.2, .86, .86, .86, .86, 1], COVER = [.72, .42, .42, .42, .5, .46];
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // rest on both ends of a step, so a half-finished swipe still shows one clear card
  const ease = (t) => { t = clamp((t - .1) / .8); return t * t * (3 - 2 * t); };

  let on = false, started = false, here = -1, W = 0, H = 0, strip = 46, headH = 170, stop = 1, queued = false;

  function measure() {
    W = track.clientWidth;
    H = innerHeight;
    strip = H < 760 ? 40 : 46;
    // the cover takes the height its words and button need, the closed cards share the rest
    head.style.height = "auto";
    headH = Math.max(head.offsetHeight, Math.round(H - Math.min(150, H * .155) * N));
    head.style.height = "";
    const row = (H - headH) / N;
    root.style.setProperty("--head", headH + "px");
    stop = track.querySelectorAll(".stack__stop")[1].offsetTop || H * .72;

    const open = H - strip * (N - 1);
    for (const d of doors) {
      d.el.style.setProperty("--ph", open + "px");
      const th = d.title.offsetHeight, tw = d.title.offsetWidth;
      const pw = d.pic.offsetWidth, ph = d.pic.offsetHeight;
      d.kStrip = Math.min(1, (strip - 14) / th, (W * .5) / tw);
      d.kCover = Math.min(1, (row * .46) / th, (W * .5) / tw);
      d.tyStrip = (strip - th * d.kStrip) / 2;
      d.tyCover = (row - th * d.kCover - 24) / 2;
      d.tyOpen = 20;
      d.el.style.setProperty("--kind-y", d.tyCover + th * d.kCover + 6 + "px");
      // the picture gets whatever the words leave
      const from = d.tyOpen + th + 14, to = open - 20 - d.body.offsetHeight - 18;
      const room = Math.max(90, to - from);
      d.osOpen = Math.min((room * BLEED[d.i]) / ph, (W * WIDE[d.i]) / pw, 1.5);
      // the chopsticks run off the edge of the card, never to a cut in mid-air
      d.oxOpen = d.i ? W / 2 : Math.max(W / 2, W + 4 - (pw * d.osOpen) / 2);
      d.oyOpen = from + room / 2;
      d.osCover = Math.min((row * (d.i ? 1.5 : 2.2)) / ph, (W * COVER[d.i]) / pw);
      d.oxCover = W + [54, 12, 12, 12, 6, 2][d.i] - (pw * d.osCover) / 2;
      d.oyCover = [-46, 14, 14, 14, -6, -4][d.i] + (ph * d.osCover) / 2;
    }
  }

  // where the top edge of card i is when `state` is on screen (0 = cover)
  function topOf(i, state) {
    if (state === 0) return headH + (i * (H - headH)) / N;
    const k = state - 1;
    return i <= k ? i * strip : H - (N - i) * strip;
  }

  function draw() {
    queued = false;
    if (!on) return;
    const p = clamp(scrollY / stop, 0, N);
    here = Math.round(p) - 1;
    root.classList.toggle("is-past-cover", p > .5);
    const a = Math.min(N - 1, Math.floor(p)), t = ease(p - a);
    for (const d of doors) {
      const s = d.el.style;
      const o = d.i + 1 === a ? 1 - t : d.i + 1 === a + 1 ? t : 0;
      const c = a === 0 ? 1 - t : 0;
      s.transform = `translateY(${mix(topOf(d.i, a), topOf(d.i, a + 1), t).toFixed(2)}px)`;
      // a closed card is cover-sized on the cover and strip-sized everywhere else
      const k0 = mix(d.kStrip, d.kCover, c), y0 = mix(d.tyStrip, d.tyCover, c);
      s.setProperty("--k", mix(k0, 1, o).toFixed(4));
      s.setProperty("--ty", mix(y0, d.tyOpen, o).toFixed(2) + "px");
      s.setProperty("--c", clamp(c * 2 - 1).toFixed(3));
      s.setProperty("--o", o.toFixed(4));
      s.setProperty("--ox", mix(d.oxCover, d.oxOpen, o).toFixed(2) + "px");
      s.setProperty("--oy", mix(d.oyCover, d.oyOpen, o).toFixed(2) + "px");
      s.setProperty("--os", mix(d.osCover, d.osOpen, o).toFixed(4));
      // the bowl, the pot and the watch go once round while their card opens
      d.model?.turnTo(Math.round(o * 360));
    }
  }
  // in the plain column: the door across the middle of the screen, or -1 at the very top
  const nearest = () => (scrollY < 40 ? -1 : doors.findIndex((d) => d.el.getBoundingClientRect().bottom > innerHeight / 2));
  // the plain column on phones: a model faces you in the middle of the screen and turns away towards its edges
  function turnColumn() {
    if (innerWidth > 960) return;
    for (const d of doors) {
      if (!d.model) continue;
      const r = d.model.getBoundingClientRect(), x = clamp((r.top + r.height / 2) / innerHeight - .5, -1, 1);
      d.model.turnTo(Math.round(-Math.sign(x) * Math.max(0, Math.abs(x) - .12) * 420));
    }
  }
  const queue = () => { if (!on) { here = nearest(); root.classList.toggle("is-past-cover", head.getBoundingClientRect().bottom < 0); turnColumn(); } else if (!queued) { queued = true; requestAnimationFrame(draw); } };
  // turning the phone swaps the stack for the column and back: stay on the same door
  function stay(i) {
    if (i < 0) return scrollTo({ top: 0, behavior: "instant" });
    if (on) return scrollTo({ top: (i + 1) * stop, behavior: "instant" });
    const b = doors[i].el.getBoundingClientRect();
    scrollTo({ top: scrollY + b.top + (b.height - innerHeight) / 2, behavior: "instant" });
  }
  // wide screens: how far a name rises to make room for the words under it
  const lift = () => { for (const d of doors) d.el.style.setProperty("--lift", d.body.offsetHeight - 14 + "px"); };
  const refresh = () => { if (on) { measure(); draw(); } else lift(); };

  function apply() {
    const next = fits.matches;
    if (next === on) { started = true; return refresh(); }
    const keep = here;
    on = next;
    root.classList.toggle("is-stack", on);
    if (on) {
      measure();
      if (started) stay(keep);
      started = true;
      return draw();
    }
    root.classList.remove("is-arriving");
    for (const d of doors) { d.el.removeAttribute("style"); d.el.style.setProperty("--i", d.i); }
    lift();
    stay(keep);
  }

  // a tap on a closed card opens it, a tap on the open one enters the site
  const isOpen = (i) => Math.round(scrollY / stop) === i + 1;
  const show = (i) => scrollTo({ top: (i + 1) * stop, behavior: "smooth" });
  for (const d of doors) {
    d.el.addEventListener("click", (e) => {
      if (!on && noHover.matches && e.detail && !d.el.classList.contains("is-open")) {
        e.preventDefault();
        for (const other of doors) other.el.classList.toggle("is-open", other === d);
        return;
      }
      if (!on || !e.detail || isOpen(d.i) || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      show(d.i);
    });
    d.el.addEventListener("focus", () => { if (on && d.el.matches(":focus-visible") && !isOpen(d.i)) show(d.i); });
  }

  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", apply);
  addEventListener("pageshow", refresh);
  fits.addEventListener("change", apply);
  document.fonts?.ready.then(refresh);
    if (fits.matches && scrollY < 4) {
    root.classList.add("is-arriving");
    setTimeout(() => root.classList.remove("is-arriving"), 1500);
  }
  if (noHover.matches) doors[0].el.classList.add("is-open");
  noHover.addEventListener("change", () => { for (const d of doors) d.el.classList.toggle("is-open", noHover.matches && d.i === 0); });
  apply();
})();
