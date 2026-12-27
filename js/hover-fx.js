/* Daily Dose — cursor spotlight for cards (pairs with css/hover-fx.css).
   One pointermove listener for the whole page; cards are found on the fly,
   so cards added later by section scripts work without extra wiring. */
(() => {
  "use strict";
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fine.matches || calm.matches) return;

  const SPOT = [
    ".sec-card", ".section-lead-card", ".vertical-card", ".gnews-card", ".dark-card",
    ".edu-portal-card", ".edu-tool-card", ".edu-quiz-card",
    ".pe-lens", ".pe-card", ".sci-card", ".tl-card", ".ep-art"
  ].join(",");

  let card = null;
  let frame = 0;
  let px = 0;
  let py = 0;

  const paint = () => {
    frame = 0;
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--hfx-x", `${px - r.left}px`);
    card.style.setProperty("--hfx-y", `${py - r.top}px`);
  };

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const hit = e.target instanceof Element ? e.target.closest(SPOT) : null;
    if (hit !== card) {
      card = hit;
      if (card && !card.classList.contains("hfx-spot")) {
        const pos = getComputedStyle(card).position;
        if (pos === "static") card.style.position = "relative";
        card.classList.add("hfx-spot");
      }
    }
    px = e.clientX;
    py = e.clientY;
    if (card && !frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
})();
