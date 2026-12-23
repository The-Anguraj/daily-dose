/* ==========================================================================
   Daily Dose — UI polish helpers (js/ui-polish.js)
   Chip rows that scroll sideways get a soft fade on the side that has more
   chips, so readers can tell the row continues (styles in css/ui-polish.css).
   ========================================================================== */
(() => {
  const RAILS = ".ep-tabs, .pulse-filters";

  const update = (el) => {
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    const atStart = max <= 2 || x <= 2;
    const atEnd = max <= 2 || x >= max - 2;
    el.dataset.fade = !atStart && !atEnd ? "both" : !atStart ? "start" : !atEnd ? "end" : "none";
  };

  const bind = (el) => {
    if (el.dataset.fadeBound) return update(el);
    el.dataset.fadeBound = "1";
    el.classList.add("dd-rail-fade");
    el.addEventListener("scroll", () => update(el), { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(() => update(el)).observe(el);
    if ("MutationObserver" in window) new MutationObserver(() => update(el)).observe(el, { childList: true, subtree: true });
    update(el);
  };

  const scan = () => document.querySelectorAll(RAILS).forEach(bind);

  scan();
  window.addEventListener("load", scan);
  setTimeout(scan, 1500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scan);
})();
