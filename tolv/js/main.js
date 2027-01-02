import { SCENTS, FAMILIES, METALS, SIZES, ENGRAVING, SAMPLE_SET, SAMPLES, byId, price, kr } from "./data.js";
import { bag, openBag, say } from "./bag.js";
import { makeMap } from "./map.js";

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
const img = (src, w, h, lazy = true) => `<img src="img/${src}.webp" alt="" width="${w}" height="${h}" ${lazy ? `loading="lazy" ` : ""}decoding="async">`;
const thumb = (s, w = 48, lazy) => img((w < 50 ? "xs/" : "s/") + s.id, w, Math.round(w * 4 / 3), lazy), lit = (s, sizes) => img(s.id, 720, 760).replace(" alt", ` srcset="img/m/${s.id}.webp 540w, img/${s.id}.webp 720w" sizes="${sizes}" alt`), cut = (s) => img("cut/" + s.id, 300, 400);
const colours = (s) => `--ca:${s.a};--cb:${s.b};--cc:${s.c};--hi:${s.hi};--lo:${s.lo}`;
const first = (t) => t.split(", ")[0].toLowerCase();
const notes = (s) => `${s.top.split(", ")[0]}, ${s.heart.split(", ")[1]} och ${first(s.base)}`;

let scent = byId("syren"), stage = null, mine = { ml: 50, metal: "guld", words: "" };

function paintPage(s) {
  for (const k of ["a", "b", "c", "hi"]) root.style.setProperty("--" + k, s[k]);
  $('meta[name="theme-color"]').content = s.b;
}
function choose(s, dir) {
  if (s === scent) return paintPage(s);
  dir ??= SCENTS.indexOf(s) > SCENTS.indexOf(scent) ? 1 : -1;
  scent = s; paintPage(s); tell();
  stage?.show(s, dir);
  const r = $(`[data-picker] [value="${s.id}"]`); r.checked = true;
  const strip = $("[data-picker]"), b = r.parentElement; strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? "instant" : "smooth" });
}
function tell() {
  const t = { month: scent.month, name: scent.name, notes: notes(scent), price: kr(price(scent, 50)) };
  for (const el of $$("[data-f]")) el.textContent = t[el.dataset.f];
  $("[data-word]").textContent = scent.name; if (!stage) $("[data-still]").src = `img/cut/${scent.id}.webp`;
  sum();
}
function sum() {
  $("[data-make-price]").textContent = kr(price(scent, mine.ml) + (mine.words ? ENGRAVING : 0));
  $("[data-make-what]").textContent = `${mine.ml} ml, ${METALS[mine.metal][0].toLowerCase()}${mine.words ? ", graverad" : ""}`;
}

// ---- the menu on phones
const menu = $("[data-menu]"), nav = $(".top__nav"), fold = (on) => { nav.classList.toggle("is-open", on); menu.setAttribute("aria-expanded", on); };
menu.onclick = () => fold(!nav.classList.contains("is-open"));
addEventListener("click", (e) => { if (!e.target.closest("[data-menu]")) fold(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { fold(false); menu.focus(); } });

// ---- the picker
$("[data-picker]").innerHTML = SCENTS.map((s) => `<label style="${colours(s)}" title="${s.name}"><input type="radio" name="scent" value="${s.id}" ${s === scent ? "checked" : ""}>${thumb(s, 48, false)}<span class="sr">${s.name}, ${s.month}</span></label>`).join("");
$("[data-picker]").addEventListener("change", (e) => choose(byId(e.target.value)));
$("[data-hero-add]").onclick = () => bag.add({ id: scent.id, ml: 50, metal: mine.metal });
$("[data-hero-more]").onclick = () => product(scent);

// ---- turning the bottle, and swiping between bottles on the word
const turn = $("[data-turn]"); let deg = 0;
turn.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") turn.setPointerCapture(e.pointerId); stage?.grab(e.clientX); });
turn.addEventListener("pointermove", (e) => stage?.drag(e.clientX));
for (const t of ["pointerup", "pointercancel"]) turn.addEventListener(t, () => stage?.drop());
turn.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); deg = ((deg + d * 20 + 540) % 360) - 180; turn.setAttribute("aria-valuenow", deg); stage?.nudge(d * .35); } });

// ---- size, metal, engraving
const radio = (name, v, label, on) => `<label><input type="radio" name="${name}" value="${v}" ${on ? "checked" : ""}><span>${label}</span></label>`;
$("[data-sizes]").innerHTML = SIZES.map((m) => radio("ml", m, `${m} ml`, m === 50)).join("");
$("[data-metals]").innerHTML = Object.entries(METALS).map(([k, [n, c]]) => radio("metal", k, `<i style="--m:${c}"></i>${n}`, k === "guld")).join("");
const dots = $("[data-hero-metals]"); dots.innerHTML = Object.entries(METALS).map(([k, [n, c]]) => `<button type="button" data-metal="${k}" aria-pressed="${k === "guld"}" aria-label="${n}" title="${n}" style="--m:${c}"></button>`).join("");
dots.onclick = (e) => { const k = e.target.dataset.metal; if (k) $(`[name=metal][value=${k}]`).click(); };
const make = $("[data-make]");
make.addEventListener("input", () => {
  const f = new FormData(make), m = f.get("metal"), w = f.get("words").trim();
  if (m !== mine.metal) { stage?.metal(m); for (const b of $$("[data-metal]")) b.setAttribute("aria-pressed", b.dataset.metal === m); }
  if (w !== mine.words) { stage?.engrave(w); stage?.face(); }
  mine = { ml: +f.get("ml"), metal: m, words: w }; sum();
});
make.addEventListener("submit", (e) => { e.preventDefault(); bag.add({ id: scent.id, ...mine }); });

// ---- the shelf
let family = "alla";
$("[data-filters]").innerHTML = [["alla", "Alla"], ...Object.entries(FAMILIES)].map(([k, n]) => `<button type="button" data-family="${k}" aria-pressed="${k === "alla"}">${n}</button>`).join("");
const order = { year: () => 0, cheap: (a, b) => a.p50 - b.p50, strong: (a, b) => b.y - a.y, long: (a, b) => b.hours - a.hours };
const cards = $("[data-cards]");
function shelf() {
  const list = SCENTS.filter((s) => family === "alla" || s.family === family).sort(order[$("[data-sort]").value]);
  cards.innerHTML = list.map((s) => `<li class="card" style="${colours(s)}">
    <button class="card__open" type="button" data-more="${s.id}" aria-label="${s.name}, läs mer">${lit(s, "(max-width: 819px) 46vw, (max-width: 1150px) 32vw, 24vw")}</button>
    <h3>${s.name}</h3><p class="card__month">${s.month}</p><p class="card__notes">${notes(s)}</p>
    <div class="card__buy"><p>${kr(s.p50)}<small>50 ml</small></p><button class="btn" type="button" data-add="${s.id}" aria-label="Lägg ${s.name} i väskan">Köp</button></div></li>`).join("");
}
$("[data-filters]").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; family = b.dataset.family; for (const x of $$("[data-family]")) x.setAttribute("aria-pressed", x === b); shelf(); });
$("[data-sort]").onchange = shelf; shelf();
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]"), more = e.target.closest("[data-more]");
  if (add) bag.add({ id: add.dataset.add, ml: +(add.dataset.ml || 50), metal: "guld" });
  if (more) product(byId(more.dataset.more));
});

// ---- one perfume, up close
const sheet = $("[data-product]");
function product(s) {
  sheet.style.cssText = colours(s);
  sheet.innerHTML = `<button class="x" type="button" data-close aria-label="Stäng"></button>
    <div class="product__pic">${lit(s, "(max-width: 819px) 100vw, 480px")}</div>
    <form class="product__text"><p>${s.month}, ${FAMILIES[s.family].toLowerCase()}</p><h2 id="product-title">${s.name}</h2><p class="product__line">${s.line}</p>
      <dl><div><dt>Först</dt><dd>${s.top}</dd></div><div><dt>Efter en halvtimme</dt><dd>${s.heart}</dd></div><div><dt>Sitter kvar</dt><dd>${s.base}</dd></div><div><dt>Håller</dt><dd>Ungefär ${s.hours} timmar på huden</dd></div></dl>
      <fieldset><legend>Storlek</legend><div class="opts">${SIZES.map((m) => radio("pml", m, `${m} ml`, m === 50)).join("")}</div></fieldset>
      <div class="make__sum product__buy"><p><b data-p>${kr(s.p50)}</b></p><button class="btn" type="submit">Lägg i väskan</button></div>
      <button class="link" type="button" data-see>Se flakongen i 3D och gravera den</button></form>`;
  const f = $("form", sheet);
  f.oninput = () => { $("[data-p]", sheet).textContent = kr(price(s, +f.pml.value)); };
  f.onsubmit = (e) => { e.preventDefault(); sheet.close(); bag.add({ id: s.id, ml: +f.pml.value, metal: "guld" }); };
  $("[data-see]", sheet).onclick = () => { sheet.close(); choose(s); $("#din").scrollIntoView({ behavior: calm ? "instant" : "smooth" }); };
  sheet.showModal(); sheet.scrollTop = 0;
}
for (const d of $$("dialog")) d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
$("[data-open-bag]").onclick = openBag;

// ---- the map
$("[data-spots]").innerHTML = SCENTS.map((s) => `<button class="spot" type="button" data-spot="${s.id}" tabindex="-1" style="--size:${(.72 + s.hours * .045).toFixed(2)};--lo:${s.lo}">${thumb(s, 90)}<span>${s.name}</span></button>`).join("");
let mapTouched = false;
// how the perfume differs from the place where the drop lies
const compare = (s, at) => { const dx = s.x - at.x, dy = s.y - at.y, w = [Math.abs(dx) > .07 && (dx > 0 ? "varmare" : "friskare"), Math.abs(dy) > .07 && (dy > 0 ? "kraftigare" : "lättare")].filter(Boolean); return w.length ? `Lite ${w.join(" och ")} än din punkt.` : "Precis där du lade droppen."; };
const map = makeMap($("#doftkarta"), ([s, ...more], at) => {
  if (mapTouched) choose(s);
  const c = $("[data-map-card]"); c.style.cssText = colours(s);
  c.innerHTML = `${cut(s)}<h3>${s.name}</h3><p>${s.line}</p><p class="map__diff">${compare(s, at)} Sitter ${s.hours} timmar.</p><p class="map__price"><b>${kr(s.p50)}</b> för 50 ml</p>
    <div class="row"><button class="btn" type="button" data-add="${s.id}">Lägg i väskan</button><button class="btn btn--line" type="button" data-more="${s.id}">Läs mer</button></div>
    <div class="map__also"><p>Också nära droppen</p>${more.map((q) => `<button type="button" data-more="${q.id}" style="${colours(q)}">${thumb(q, 30)}${q.name}</button>`).join("")}</div>`;
});
for (const t of ["pointerdown", "keydown"]) $("#doftkarta").addEventListener(t, (e) => { if (e.target.closest("[data-map], [data-presets]")) mapTouched = true; }, true);
$("[data-presets]").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { mapTouched = true; map.go(...b.dataset.go.split(",").map(Number)); } });

// ---- four samples
let set = ["nysno", "syren", "hjortron"];
$("[data-try-pick]").innerHTML = SCENTS.map((s) => `<button type="button" data-try="${s.id}" style="${colours(s)}"><i></i>${s.name}</button>`).join("");
let fresh = -1; // the tube that was just filled
function tray() {
  for (const b of $$("[data-try]")) b.setAttribute("aria-pressed", set.includes(b.dataset.try));
  $("[data-tubes]").innerHTML = Array.from({ length: SAMPLES }, (_, i) => { const s = byId(set[i]); return s ? `<li style="${colours(s)};--h:${s.hi}"><span class="tube is-full${i === fresh ? " is-new" : ""}"></span>${s.name}</li>` : `<li><span class="tube"></span>Tomt</li>`; }).join("");
  const left = SAMPLES - set.length;
  $("[data-try-note]").textContent = left ? `Välj ${left === 1 ? "en doft" : left + " dofter"} till` : `${kr(SAMPLE_SET)}, dras av med koden i paketet`;
  $("[data-try-add]").disabled = left > 0;
}
$("[data-try-pick]").addEventListener("click", (e) => {
  const id = e.target.closest("[data-try]")?.dataset.try; if (!id) return;
  fresh = -1; if (set.includes(id)) set = set.filter((x) => x !== id); else if (set.length < SAMPLES) fresh = set.push(id) - 1; else return say("Setet är fullt. Ta bort en doft först.");
  tray();
});
$("[data-try-add]").onclick = () => bag.add({ set: [...set] });
tray(); tell();

// ---- the 3D stage follows the page
const hero = $(".hero"), parts = $(".parts"), din = $(".make"), list = $$(".parts__list li"), lines = $(".parts__lines"), room = $(".stage__room");
const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (t) => t * t * (3 - 2 * t);
const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));
// where the bottle may stand on each of the three screens: the room the words leave free
let A, B, C;
function measure() {
  // the room is as high as the screen without the browser's bars, so nothing jumps when they slide away
  const h = room.clientHeight, w = room.clientWidth, tall = w < 820 && w < h, box = (top, bottom, most) => { const free = Math.max(h * .2, bottom - top); return { h: Math.min(most, free / h), y: (top + bottom) / 2 / h }; };
  const panel = $(".make__panel"), at = (el) => el.getBoundingClientRect().top - hero.getBoundingClientRect().top;
  if (tall) {
    const title = $(".hero h1"), a = box(at(title) + title.offsetHeight - 6, at($(".picks")) - 6, .5), c = box(70, h - panel.offsetHeight - 4, .44);
    A = { x: .5, y: a.y, h: a.h, w: .84, word: 1, e: 0 }; B = { x: .27, y: .63, h: .37, w: .46, word: 0, e: 0 }; C = { x: .5, y: c.y, h: c.h, w: .78, word: 0, e: 0 };
  } else {
    const left = panel.getBoundingClientRect().left / w, low = h < 560;
    A = { x: .5, y: .53, h: .74, w: .6, word: 1, e: 0 }; B = { x: .4, y: .665, h: .44, w: .32, word: 0, e: 0 }; C = { x: Math.max(.16, Math.min(.3, left * .54)), y: low ? .58 : .53, h: low ? .72 : .7, w: Math.min(.46, left * .82), word: 0, e: 0 };
  }
  follow();
}
function follow() {
  if (!stage) return; const h = room.clientHeight;
  const r = parts.getBoundingClientRect(), run = r.height - h, p = -r.top / run;
  const toB = ease(clamp(1 - r.top / h)), toC = ease(clamp(1 - din.getBoundingClientRect().top / h));
  const pose = blend(blend(A, B, toB), C, toC);
  pose.e = ease(clamp(p / .34)) * (1 - ease(clamp((p - .78) / .22)));
  stage.pose(pose);
  parts.classList.toggle("is-open", pose.e > .55);
}
let lastLines = "";
function lead() { // names stand level with their part
  if (!parts.classList.contains("is-open")) return;
  const view = $(".parts__view").getBoundingClientRect(), top = room.getBoundingClientRect().top; let d = "";
  let free = 0; // on a low screen the names push each other down instead of overlapping
  list.forEach((li) => { const at = stage.where(li.dataset.part); if (!at) return; const x = li.offsetLeft, own = at[1] + top - view.top, y = Math.max(own, free); free = y + li.offsetHeight + 7; li.style.top = y + "px"; if (x - at[0] > 14) d += `M${(at[0] + 6).toFixed(0)} ${own.toFixed(0)}L${x - 10} ${y.toFixed(0)}`; });
  if (d !== lastLines) lines.innerHTML = `<path d="${lastLines = d}"/>`;
}
async function start() {
  const canvas = $(".stage canvas");
  try {
    if (navigator.connection?.saveData) throw new Error("the visitor saves data");
    const { makeStage } = await import("./stage.js");
    await Promise.race([Promise.all([document.fonts.load('40px "Libre Caslon Display"', "Syrenåäö"), document.fonts.load("500 30px Onest", "Tolv")]), new Promise((r) => setTimeout(r, 2500))]);
    let n = 0;
    stage = makeStage(canvas, { calm, onPaint: () => { if (++n === (calm ? 1 : 2)) root.classList.add("is-live"); lead(); } });
    stage.show(scent, 1, true); stage.size(); measure(); await stage.ready();
    addEventListener("scroll", follow, { passive: true }); addEventListener("resize", measure); document.fonts.ready.then(measure);
  } catch (err) { root.classList.add("no-stage"); console.info("3D is off:", err.message); }
}
if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
