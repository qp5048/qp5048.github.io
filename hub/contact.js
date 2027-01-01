// "Kontakta mig" opens the panel with the email and Telegram.
(() => {
  const panel = document.querySelector(".contact");
  for (const button of document.querySelectorAll(".contact-btn")) {
    button.addEventListener("click", (e) => { e.preventDefault(); panel.showModal(); });
  }
  panel.querySelector(".contact__close").addEventListener("click", () => panel.close());
  // a press outside the panel lands on the dialog itself, beyond its box
  panel.addEventListener("click", (e) => {
    const b = panel.getBoundingClientRect();
    if (e.target === panel && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) panel.close();
  });
})();

// iPhones only show the pressed look (:active) when someone listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
