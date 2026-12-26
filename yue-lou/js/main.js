// =========================================================
// Yue Lou — main script
//   1. Smooth scrolling (Lenis) + GSAP ScrollTrigger
//   2. Preloader and the hero 3D scene
//   3. Hero intro, the bowl turns with the scroll
//   4. Menu and order basket (separate modules)
//   5. Gallery, story parallax, open-now status
//   6. Table booking and dialogs
// =========================================================

import { GALLERY, HOURS, CREDITS, photo } from "./data.js";
import { setupCart } from "./cart.js";
import { setupMenu } from "./menu.js";
import { setupPaperMenu } from "./paper-menu.js";
import { printMarkup, sevenSegment, dateStamp } from "./stamp.js";
import { makeTurnable } from "./turn.js";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const hasGSAP = Boolean(gsap && ScrollTrigger);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

// Always start at the top so the hero animation begins from frame one
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

if (hasGSAP) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // phone address bars resize the window
  root.classList.add("js-anim");
}

// Hero state. The real objects come from bowl3d.js; these are stand-ins
// in case the 3D module fails to load.
let bowlState = { rotY: 0, tilt: 0, scale: 1, x: 0, y: 0, opacity: 1 };
let introState = { rotY: 0, scale: 1, lift: 0 };
let handState = { rotY: 0 }; // how far a finger or the mouse has turned it
let heroScene = null;

// ---------------------------------------------------------
// 1. SMOOTH SCROLLING
// ---------------------------------------------------------
// Mouse wheel is smoothed by Lenis; touch keeps the phone's native scrolling.
let lenis = null;
if (window.Lenis && !reduceMotion) {
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.stop(); // while the preloader is up
  if (hasGSAP) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

function scrollToTarget(selector) {
  const target = selector === "#top" ? 0 : document.querySelector(selector);
  if (target === null) return;
  const offset = selector === "#top" ? 0 : -parseInt(getComputedStyle(root).getPropertyValue("--top-h"), 10) + 10;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 });
  } else {
    const y = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  }
}
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-scroll-to]");
  if (!link) return;
  e.preventDefault();
  // let a closing drawer give scrolling back first
  setTimeout(() => scrollToTarget(link.dataset.scrollTo), link.closest(".drawer") ? 60 : 0);
});

// Header gets a solid background once you scroll
const siteTop = document.getElementById("site-top");
const onScroll = () => siteTop.classList.toggle("is-scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------------------------------------------------------
// 2. PRELOADER + HERO 3D
// ---------------------------------------------------------
const preloader = document.getElementById("preloader");
const bar = document.getElementById("preloader-bar");
const setProgress = (p) => { bar.style.width = `${Math.round(p * 100)}%`; };

// Split the hero title into letters for the intro
document.querySelectorAll(".hero__line").forEach((line) => {
  line.innerHTML = [...line.textContent].map((ch) => `<span class="char">${ch}</span>`).join("");
});

async function boot() {
  const started = performance.now();
  setProgress(0.1);

  // The 3D module is loaded dynamically: if the CDN is down,
  // the site still opens with a picture instead of 3D.
  try {
    const hero = await import("./bowl3d.js");
    bowlState = hero.bowlState;
    introState = hero.introState;
    handState = hero.handState;
    // on a slow line the page opens with a picture of the bowl and the live one takes over when it arrives
    const still = document.getElementById("bowl-fallback");
    const making = hero.createBowlScene({
      canvas: document.getElementById("bowl-canvas"),
      fallbackEl: document.getElementById("bowl-fallback"),
      onProgress: (p) => setProgress(0.1 + p * 0.8),
    });
    heroScene = await Promise.race([making, new Promise((r) => setTimeout(r, 4500, null))]);
    if (!heroScene) {
      still.hidden = false;
      making.then((scene) => { heroScene = scene; if (scene.mode === "webgl") { still.hidden = true; makeBowlTurnable(); } });
    }
  } catch (err) {
    console.warn("3D could not load, showing an image instead.", err);
    document.getElementById("bowl-canvas").hidden = true;
    document.getElementById("bowl-fallback").hidden = false;
  }

  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 3000))]);
  setProgress(1);
  await new Promise((r) => setTimeout(r, Math.max(0, 700 - (performance.now() - started))));

  preloader.classList.add("is-hidden");
  root.classList.remove("is-loading");
  lenis?.start();

  // ScrollTriggers are created in page order, so pins push later sections correctly
  const cartUI = setupCart({ lenis });
  setupHeroScroll();
  setupMenu({ gsap: hasGSAP ? gsap : null, ScrollTrigger, reduceMotion, openCart: cartUI.open, openDialog });
  setupPaperMenu({
    menu: document.getElementById("menu"),
    reduceMotion,
    onOpen: () => { if (hasGSAP) ScrollTrigger.refresh(); },
  });
  setupGallery();
  setupAbout();
  setupFooterPrint();
  setupFooterBowl();
  setupCredits();
  playIntro();
  if (hasGSAP) ScrollTrigger.refresh();
}


// ---------------------------------------------------------
// 3. HERO: intro + scroll animation
// ---------------------------------------------------------
function playIntro() {
  if (!hasGSAP || reduceMotion) {
    Object.assign(introState, { rotY: 0, scale: 1, lift: 0 });
    return;
  }
  gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".hero__line .char", { yPercent: 110, opacity: 0, duration: 1.2, stagger: 0.045 }, 0)
    .to(introState, { rotY: 0, scale: 1, lift: 0, duration: 2, ease: "power3.out" }, 0)
    .from([".hero__slogan", ".hero__actions", ".hero__facts", ".hero__kanji"], { opacity: 0, y: 20, duration: 1, stagger: 0.12 }, 0.5)
    .from(".site-header", { opacity: 0, y: -20, duration: 0.8 }, 0.3);
}

function makeBowlTurnable() {
  if (heroScene?.mode !== "webgl") return;
  const heroEl = document.getElementById("hero");
  heroEl.classList.add("is-turnable");
  makeTurnable(document.getElementById("bowl-canvas"), (a) => { handState.rotY += a; handState.held = true; }, { onFirst: () => heroEl.classList.add("is-turned") });
}

// The page never waits for the bowl: it turns while the first screen scrolls away
function setupHeroScroll() {
  const heroEl = document.getElementById("hero");
  const canvas = document.getElementById("bowl-canvas");
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && canvas.parentElement !== heroEl) heroEl.prepend(canvas);
    heroScene?.setActive(e.isIntersecting);
  }).observe(heroEl);
  makeBowlTurnable();
  // phones: the bar at the thumb comes up once the first screen's own buttons have gone
  const thumb = document.getElementById("thumb-bar");
  new IntersectionObserver(([e]) => thumb.classList.toggle("is-up", !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: "-92px 0px 0px" })
    .observe(document.querySelector(".hero__actions"));
  if (!hasGSAP || reduceMotion) return;
  // on phones the bowl leaves long before the words do: it gets a whole turn while it is still in sight
  const phone = window.innerWidth <= 760;
  gsap.to(bowlState, {
    rotY: phone ? "+=6.3" : "+=2.6", tilt: 0.22, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: () => (phone ? "+=" + window.innerHeight * 0.4 : "bottom top"), scrub: phone ? 0.4 : 1 },
  });
}

// ---------------------------------------------------------
// 5. GALLERY: pinned horizontal scroll on desktop, swipe strip on phones
// ---------------------------------------------------------
function setupGallery() {
  const track = document.getElementById("gallery-track");
  const tilts = [-2.4, 1.6, -1.1, 2.2, -1.8, 1.2];
  track.innerHTML = GALLERY.map((g, i) => `
    <div class="shot">
      ${printMarkup({ src: photo(g.img, 900), srcset: `${photo(g.img, 600)} 600w, ${photo(g.img, 900)} 900w`, sizes: "(max-width: 760px) 78vw, 32vw", alt: g.caption, id: g.img, tilt: tilts[i % tilts.length] })}
      <p class="shot__caption">${g.caption}</p>
    </div>`).join("");

  if (!hasGSAP || reduceMotion) return;

  ScrollTrigger.matchMedia({
    "(min-width: 761px)": () => {
      // the title rides along with the photos, so the strip never slides over it
      const strip = track.parentElement;
      const distance = () => strip.scrollWidth - window.innerWidth;
      const tween = gsap.to(strip, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: "#gallery",
          start: "top top",
          end: () => "+=" + distance(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      // photos drift inside their frames while the strip moves
      track.querySelectorAll(".shot img").forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: img.closest(".shot"), containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
    },
  });
}

// a snapshot of the street pinned beside the invitation to come by
// Phones: the same live bowl stands above "Come by tonight" and turns with the page.
// One scene and one canvas: it moves between the two places, which are never on screen together.
function setupFooterBowl() {
  const slot = document.getElementById("footer-bowl"), canvas = document.getElementById("bowl-canvas");
  if (window.innerWidth > 760) return;
  let last = window.scrollY;
  new IntersectionObserver(([e]) => {
    if (heroScene?.mode !== "webgl") return;
    if (e.isIntersecting) { slot.append(canvas); heroScene.setActive(true); }
    else if (canvas.parentElement === slot) heroScene.setActive(false);
  }, { rootMargin: "80px 0px" }).observe(slot);
  window.addEventListener("scroll", () => {
    if (!reduceMotion && canvas.parentElement === slot) handState.rotY += (window.scrollY - last) * 0.011;
    last = window.scrollY;
  }, { passive: true });
}

function setupFooterPrint() {
  const holder = document.querySelector("[data-footer-print]");
  if (!holder) return;
  const g = GALLERY[0];
  holder.innerHTML = printMarkup({ src: photo(g.img, 700), srcset: `${photo(g.img, 500)} 500w, ${photo(g.img, 700)} 700w`, sizes: "30vw", alt: g.caption, id: "footer-" + g.img, tilt: 2.4 });
}

// who took the photos: Commons licences ask for the author, the licence and what was changed
function setupCredits() {
  document.getElementById("photo-credits").innerHTML = CREDITS.map(([what, by, licence, licenceUrl, page]) =>
    `<a href="${page}" target="_blank" rel="noopener">${what}</a>: ${by}, <a href="${licenceUrl}" target="_blank" rel="noopener">${licence}</a>`
  ).join("; ") + ". Wikimedia Commons, resized, some cropped. All other photos: Unsplash.";
}

function setupAbout() {
  // the date the camera burnt into the story photo
  document.querySelectorAll("[data-stamp]").forEach((el) => { el.innerHTML = sevenSegment(dateStamp(el.dataset.stamp)); });
  if (!hasGSAP || reduceMotion) return;
  gsap.fromTo("#about-img", { yPercent: -10 }, {
    yPercent: 0,
    ease: "none",
    scrollTrigger: { trigger: ".about__media", start: "top bottom", end: "bottom top", scrub: true },
  });
}

// ---------------------------------------------------------
// Open now / closed, in Paris time
// ---------------------------------------------------------
function parisNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, hour: Number(get("hour")) + Number(get("minute")) / 60 };
}

const fmtHour = (h) => `${String(Math.floor(h) % 24).padStart(2, "0")}:00`;
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function updateStatus() {
  const { day, hour } = parisNow();
  const today = HOURS[day];
  const yesterday = HOURS[(day + 6) % 7];
  let open = false;
  let text;

  if (yesterday.close > 24 && hour < yesterday.close - 24) {
    open = true;
    text = `Open now · until ${fmtHour(yesterday.close)}`;
  } else if (today.open !== null && hour >= today.open && hour < today.close) {
    open = true;
    text = `Open now · until ${fmtHour(today.close)}`;
  } else if (today.open !== null && hour < today.open) {
    text = `Closed · opens today at ${fmtHour(today.open)}`;
  } else {
    // find the next opening day
    for (let i = 1; i <= 7; i++) {
      const next = HOURS[(day + i) % 7];
      if (next.open !== null) {
        text = `Closed · opens ${i === 1 ? "tomorrow" : DAY_NAMES[(day + i) % 7]} at ${fmtHour(next.open)}`;
        break;
      }
    }
  }

  document.querySelectorAll("[data-open-status]").forEach((el) => {
    el.textContent = text;
    el.classList.toggle("is-open", open);
    el.classList.toggle("is-closed", !open);
    el.hidden = false;
  });
  document.querySelectorAll("#hours-list [data-days]").forEach((el) => {
    el.classList.toggle("is-today", el.dataset.days.split(",").map(Number).includes(day));
  });
}
updateStatus();
setInterval(updateStatus, 60000);

// ---------------------------------------------------------
// 6. DIALOGS: booking and "about this project"
// ---------------------------------------------------------
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("close", () => lenis?.start());
  // click on the dimmed backdrop closes the dialog
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.querySelectorAll("[data-close-dialog]").forEach((b) => b.addEventListener("click", () => dialog.close()));
});
function openDialog(dialog) {
  dialog.showModal();
  lenis?.stop();
}

const projectDialog = document.getElementById("project");
document.querySelectorAll("[data-open-project]").forEach((b) => b.addEventListener("click", () => openDialog(projectDialog)));

// ---------- Booking (demo, nothing is sent) ----------
const booking = document.getElementById("booking");
const form = document.getElementById("booking-form");
const dateInput = document.getElementById("booking-date");
const slotsEl = document.getElementById("booking-slots");
const errorEl = document.getElementById("booking-error");
const doneEl = document.getElementById("booking-done");

const localISO = (d) => {
  const copy = new Date(d);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 10);
};

// Time slots follow the opening hours of the chosen day
function renderSlots() {
  const date = new Date(`${dateInput.value}T12:00`);
  const hours = HOURS[date.getDay()];
  if (!dateInput.value || hours.open === null) {
    slotsEl.innerHTML = `<p class="booking__demo">We're closed on ${dateInput.value ? DAY_NAMES[date.getDay()] + "s" : "that day"}. Pick another date.</p>`;
    return;
  }
  const isToday = dateInput.value === localISO(new Date());
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const slots = [];
  for (let h = hours.open; h <= Math.min(hours.close, 24) - 1.5; h += 0.5) slots.push(h);
  // a couple of slots are "taken" so the grid looks real (seeded by the date)
  const seed = date.getDate();
  slotsEl.innerHTML = slots.map((h, i) => {
    const label = `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
    const taken = (i * 7 + seed) % 5 === 0 || (isToday && h <= nowH + 0.5);
    return `<label class="slot"><input type="radio" name="time" value="${label}" ${taken ? "disabled" : ""}><span>${label}</span></label>`;
  }).join("");
  const firstFree = slotsEl.querySelector("input:not(:disabled)");
  if (firstFree) firstFree.checked = true;
}

function openBooking() {
  form.reset();
  form.classList.remove("is-done");
  doneEl.hidden = true;
  errorEl.hidden = true;
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  dateInput.min = localISO(new Date());
  // default: the first day, from today, that still has a free table
  const d = new Date();
  for (let i = 0; i < 7; i++) {
    dateInput.value = localISO(d);
    renderSlots();
    if (slotsEl.querySelector("input:checked")) break;
    d.setDate(d.getDate() + 1);
  }
  openDialog(booking);
}
document.querySelectorAll("[data-open-booking]").forEach((b) => b.addEventListener("click", openBooking));
dateInput.addEventListener("change", renderSlots);

form.addEventListener("submit", (e) => {
  e.preventDefault(); // nothing is actually sent
  const data = new FormData(form);
  const name = data.get("name").trim();
  const phone = data.get("phone").trim();
  const problems = [];
  form.querySelector('[name="name"]').setAttribute("aria-invalid", String(!name));
  form.querySelector('[name="phone"]').setAttribute("aria-invalid", String(phone.replace(/\D/g, "").length < 6));
  if (!name) problems.push("your name");
  if (phone.replace(/\D/g, "").length < 6) problems.push("a phone number");
  if (!data.get("time")) problems.push("a time");
  if (problems.length) {
    errorEl.textContent = `Please add ${problems.join(" and ")}.`;
    errorEl.hidden = false;
    return;
  }
  errorEl.hidden = true;
  const guests = Number(data.get("guests"));
  const dateText = new Date(`${data.get("date")}T12:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("booking-summary").textContent =
    `${name}, a table for ${guests} on ${dateText} at ${data.get("time")}.`;
  form.classList.add("is-done");
  doneEl.hidden = false;
});

// ---------------------------------------------------------
boot();

// iPhones only show the pressed look (:active) when someone listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
