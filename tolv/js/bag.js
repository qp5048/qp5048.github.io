// The bag and a pretend checkout. Nothing leaves the browser.
import { SAMPLE_SET, ENGRAVING, FREE_FROM, SHIPPING, METALS, byId, price, kr } from "./data.js";

const KEY = "tolv-vaska", box = document.querySelector("[data-bag]"), toast = document.querySelector("[data-toast]");
let items = [], ship = "ombud", timer = 0;
try { items = JSON.parse(localStorage.getItem(KEY) || "[]").filter((i) => i.qty > 0 && (i.set ? i.set.every(byId) : byId(i.id) && METALS[i.metal])); } catch { items = []; }

const keyOf = (i) => (i.set ? "set:" + [...i.set].sort() : [i.id, i.ml, i.metal, i.words || ""].join("|"));
const each = (i) => (i.set ? SAMPLE_SET : price(byId(i.id), i.ml) + (i.words ? ENGRAVING : 0));
const goods = () => items.reduce((n, i) => n + each(i) * i.qty, 0);
const freight = () => (ship === "ombud" && goods() >= FREE_FROM ? 0 : SHIPPING[ship][1]);
const safe = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function keep() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private window: the bag lives until the tab closes */ }
  document.querySelector("[data-bag-count]").textContent = items.reduce((n, i) => n + i.qty, 0);
}
export function say(text, action) {
  toast.replaceChildren(text); clearTimeout(timer);
  if (action) { const b = document.createElement("button"); b.type = "button"; b.textContent = action; b.onclick = openBag; toast.append(b); }
  toast.classList.add("is-on"); timer = setTimeout(() => toast.classList.remove("is-on"), 4200);
}
export const bag = {
  add(i) {
    const had = items.find((x) => keyOf(x) === keyOf(i));
    if (had) had.qty = Math.min(9, had.qty + 1); else items.push({ ...i, qty: 1 });
    keep(); say(`${i.set ? "Provsetet" : byId(i.id).name} ligger i väskan`, "Visa väskan");
  },
};
const head = (t) => `<div class="bag__head"><h2 id="bag-title" tabindex="-1">${t}</h2><button class="x" type="button" data-close aria-label="Stäng"></button></div>`;
const total = () => `<dl class="bag__sum"><div><dt>Varor</dt><dd>${kr(goods())}</dd></div><div><dt>Frakt</dt><dd>${freight() ? kr(freight()) : "Gratis"}</dd></div><div class="is-all"><dt>Att betala</dt><dd>${kr(goods() + freight())}</dd></div></dl>`;

function list() {
  if (!items.length) { box.innerHTML = head("Väskan är tom") + `<div class="bag__body"><p>Vet du inte var du ska börja? Lägg fyra prover i väskan och känn efter hemma.</p><a class="btn" href="#prova" data-close>Välj fyra prover</a></div>`; return; }
  const left = FREE_FROM - goods();
  box.innerHTML = head("Din väska") + `<ul class="bag__list">${items.map((i, n) => { const s = i.set ? null : byId(i.id); return `<li>
      <span class="bag__pic" style="--ca:${(s || byId(i.set[0])).a};--cb:${(s || byId(i.set[1])).b}"><img src="img/xs/${s ? s.id : i.set[0]}.webp" alt="" width="60" height="80"></span>
      <div><b>${s ? s.name : "Provset, 4 × 2 ml"}</b><p>${s ? `${i.ml} ml, ${METALS[i.metal][0].toLowerCase()}${i.words ? `, graverad ”${safe(i.words)}”` : ""}` : i.set.map((x) => byId(x).name).join(", ")}</p>
      <div class="step"><button type="button" data-n="${n}" data-d="-1" aria-label="${i.qty > 1 ? "Minska" : "Ta bort"}">−</button><span>${i.qty}</span><button type="button" data-n="${n}" data-d="1" aria-label="Öka" ${i.qty > 8 ? "disabled" : ""}>+</button></div></div>
      <span class="bag__price">${kr(each(i) * i.qty)}</span></li>`; }).join("")}</ul>
    <div class="bag__foot"><p class="bag__free">${left > 0 ? `${kr(left)} kvar till fri frakt` : "Du har fri frakt till ombud"}</p>${total()}<button class="btn" type="button" data-step="pay">Till kassan</button></div>`;
}
function pay() {
  box.innerHTML = head("Kassa") + `<form class="bag__body" novalidate>
    <p class="bag__demo">Det här är en demo. Inget skickas, sparas eller betalas.</p>
    <label class="field">Namn<input name="name" autocomplete="name" autocapitalize="words" enterkeyhint="next" required></label>
    <label class="field">E-post<input name="email" type="email" autocomplete="email" enterkeyhint="next" required></label>
    <div class="two"><label class="field">Postnummer<input name="zip" inputmode="numeric" autocomplete="postal-code" pattern="\\d{3} ?\\d{2}" enterkeyhint="next" required></label><label class="field">Ort<input name="city" autocomplete="address-level2" enterkeyhint="done" required></label></div>
    <fieldset><legend>Leverans</legend>${Object.entries(SHIPPING).map(([k, [n, p]]) => `<label class="pick"><input type="radio" name="ship" value="${k}" ${k === ship ? "checked" : ""}><span>${n}</span><b>${k === "ombud" && goods() >= FREE_FROM ? "Gratis" : kr(p)}</b></label>`).join("")}</fieldset>
    <div data-total>${total()}</div><button class="btn" type="submit">Beställ</button><button class="link" type="button" data-step="list">Tillbaka till väskan</button></form>`;
  const f = box.querySelector("form"), wrong = { name: "Skriv ditt namn", email: "Skriv en e-postadress, till exempel elsa@exempel.se", zip: "Skriv fem siffror, till exempel 602 24", city: "Skriv din ort" };
  const check = (el) => { const bad = !el.checkValidity(), note = el.parentElement.querySelector(".err"); el.setAttribute("aria-invalid", bad); if (bad && !note) el.insertAdjacentHTML("afterend", `<span class="err" id="err-${el.name}">${wrong[el.name]}</span>`), el.setAttribute("aria-describedby", "err-" + el.name); if (!bad) note?.remove(); return !bad; };
  f.addEventListener("change", (e) => { if (e.target.name === "ship") { ship = e.target.value; f.querySelector("[data-total]").innerHTML = total(); } else if (e.target.value) check(e.target); });
  f.addEventListener("submit", (e) => {
    e.preventDefault(); const bad = ["name", "email", "zip", "city"].map((n) => f.elements[n]).filter((el) => !check(el));
    if (bad.length) return bad[0].focus();
    const sum = kr(goods() + freight()), who = safe(f.elements.name.value.trim().split(" ")[0]); items = []; keep();
    box.innerHTML = head(`Tack, ${who}`) + `<div class="bag__body"><p>I en riktig butik hade du nu fått en orderbekräftelse på ${sum}. Här stannar det, för Tolv är en demo: ingen beställning har skickats.</p><button class="btn" type="button" data-close>Tillbaka till butiken</button></div>`;
    box.querySelector("h2").focus();
  });
}
export function openBag() { list(); toast.classList.remove("is-on"); if (!box.open) box.showModal(); }
box.addEventListener("click", (e) => {
  const q = e.target.closest("[data-d]"), s = e.target.closest("[data-step]");
  if (q) { const n = +q.dataset.n, d = q.dataset.d; items[n].qty += +d; const gone = !items[n].qty; if (gone) items.splice(n, 1); keep(); list(); (gone ? box.querySelector("h2") : box.querySelector(`[data-n="${n}"][data-d="${d}"]:not(:disabled)`) || box.querySelector("h2")).focus(); }
  if (s) { s.dataset.step === "pay" ? pay() : list(); box.scrollTop = 0; box.querySelector("h2").focus(); }
});
keep();
