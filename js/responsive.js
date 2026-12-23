/* Daily Dose — keeps the main menu usable on every screen (js/responsive.js)
   Shows the full menu when all its words fit and the ☰ button when they do not. Before giving up it
   tries smaller steps: full → snug → tight → compact (buttons show only their icons).
   It measures the real text, so longer words in other languages are covered too. */
(function () {
  "use strict";

  const nav = document.querySelector(".primary-nav");
  const links = document.getElementById("navLinksList");
  const button = document.getElementById("mobileMenuBtn");
  if (!nav || !links || !button) return;

  const phone = window.matchMedia("(max-width: 768px)");
  const isOpen = () => links.classList.contains("is-open");
  const closeMenu = () => links.classList.remove("is-open");

  function fitMenu() {
    let fit = "menu";
    if (!phone.matches) {
      for (const step of ["full", "snug", "tight", "compact"]) {
        nav.dataset.fit = step;
        if (links.scrollWidth <= links.clientWidth + 1) {
          fit = step;
          break;
        }
      }
    }
    nav.dataset.fit = fit;
    if (fit !== "menu") closeMenu();
  }

  let queued = 0;
  const refit = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(fitMenu);
  };

  fitMenu();
  new ResizeObserver(refit).observe(nav.parentElement);
  new MutationObserver(refit).observe(links, { childList: true, characterData: true, subtree: true });
  document.fonts?.ready.then(refit);

  /* The ☰ button always reports whether the menu is open, however it was closed */
  new MutationObserver(() => button.setAttribute("aria-expanded", String(isOpen())))
    .observe(links, { attributes: true, attributeFilter: ["class"] });

  /* Capture phase, because the language button stops its clicks from travelling up */
  document.addEventListener("click", (e) => {
    if (!isOpen() || button.contains(e.target)) return;
    if (!links.contains(e.target) || e.target.closest("a")) closeMenu();
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isOpen()) return;
    closeMenu();
    button.focus();
  });
})();
