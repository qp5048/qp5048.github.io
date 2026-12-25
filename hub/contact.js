// The name in the header turns into "Contacts" every three seconds.
// It holds still on "Contacts" under the pointer or keyboard focus.
(() => {
  const name = document.querySelector(".cover-name");
  const panel = document.querySelector(".contact");
  const turn = (on) => name.classList.toggle("is-contacts", on);
  const held = () => name.matches(":hover, :focus-visible");
  let timer = 0;

  function run() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!document.hidden && !panel.open) turn(held() || !name.classList.contains("is-contacts"));
    }, 3000);
  }
  for (const type of ["pointerenter", "focus"]) name.addEventListener(type, () => { if (held()) turn(true); });
  for (const type of ["pointerleave", "blur"]) name.addEventListener(type, run); // a full three seconds before the next turn

  name.addEventListener("click", () => panel.showModal());
  panel.querySelector(".contact__close").addEventListener("click", () => panel.close());
  // a press outside the panel lands on the dialog itself, beyond its box
  panel.addEventListener("click", (e) => {
    const b = panel.getBoundingClientRect();
    if (e.target === panel && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) panel.close();
  });
  run();
})();

// iPhones only show the pressed look (:active) when someone listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
