/* Daily Dose — "Share Daily Dose" tiles on the homepage.
   Each tile opens that network's own share page with the site link, so it
   works without any Daily Dose social accounts. Instagram has no web share
   page: phones get the system share sheet, computers copy the link. */
(() => {
  "use strict";
  const URL_ = "https://the-anguraj.github.io/daily-dose/";
  const TEXT = "Daily Dose: today's news plus a free study space for UPSC, TNPSC and JEE · NEET · CUET aspirants";
  const IMG = "https://the-anguraj.github.io/daily-dose/assets/images/daily-dose-og.jpg";
  const e = encodeURIComponent;
  const LINKS = {
    wa: `https://wa.me/?text=${e(TEXT + " " + URL_)}`,
    fb: `https://www.facebook.com/sharer/sharer.php?u=${e(URL_)}`,
    x: `https://twitter.com/intent/tweet?text=${e(TEXT)}&url=${e(URL_)}`,
    in: `https://www.linkedin.com/sharing/share-offsite/?url=${e(URL_)}`,
    pi: `https://pinterest.com/pin/create/button/?url=${e(URL_)}&media=${e(IMG)}&description=${e(TEXT)}`
  };
  const NAMES = { wa: "WhatsApp", fb: "Facebook", x: "X", in: "LinkedIn", ig: "Instagram", pi: "Pinterest" };

  const toast = (msg) => {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("is-visible"), 2600);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
      ta.remove();
      return ok;
    }
  };

  const burst = (tile, x, y) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = tile.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "social-tile__ripple";
    dot.style.left = `${(x || r.left + 24) - r.left}px`;
    dot.style.top = `${(y || r.top + r.height / 2) - r.top}px`;
    tile.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove(), { once: true });
  };

  const mark = (tile) => {
    tile.classList.add("is-done");
    clearTimeout(tile._t);
    tile._t = setTimeout(() => tile.classList.remove("is-done"), 2200);
  };

  const init = () => {
    const tiles = document.querySelectorAll(".share-box [data-share]");
    tiles.forEach((tile) => {
      const key = tile.dataset.share;
      if (LINKS[key]) tile.href = LINKS[key];
    });

    document.addEventListener("click", async (ev) => {
      const tile = ev.target.closest(".share-box [data-share]");
      if (!tile) return;
      const key = tile.dataset.share;
      burst(tile, ev.clientX, ev.clientY);

      if (key === "ig") {
        ev.preventDefault();
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        if (coarse && navigator.share) {
          try {
            await navigator.share({ title: "Daily Dose", text: TEXT, url: URL_ });
            mark(tile);
          } catch (_) { /* closed the share sheet */ }
          return;
        }
        const ok = await copy(URL_);
        if (ok) {
          mark(tile);
          toast("Link copied. Paste it in your Instagram story, post or bio.");
        } else {
          toast("Couldn't copy automatically. The link is " + URL_);
        }
        return;
      }

      /* Real link: the browser opens the share page in a new tab. */
      mark(tile);
      toast(`Opening ${NAMES[key] || "share"} in a new tab…`);
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
