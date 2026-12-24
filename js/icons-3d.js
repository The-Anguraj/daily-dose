/* ==========================================================================
   Daily Dose — interactive 3D icons for the study dashboard (js/icons-3d.js)

   Markup: <span class="i3d" data-i3d="affairs" style="--s:36px">📰</span>
   The emoji inside is only a fallback: this file swaps it for a real 3D icon
   built from stacked layers (a thick tile, an extruded glyph and a shine),
   so tilting it shows true depth. Styles live in css/icons-3d.css.

     .i3d               tile icon (sections, cards, badges)
     .i3d.i3d--glyph    glyph only, for icons inside buttons and chips
     .i3d.i3d--round    coin shape (milestone badges)
     data-i3d="track-upsc" + text "U"   letter tile for exam tracks

   Interaction: the icon tilts toward the pointer while you hover its row,
   button or card, the glyph lifts off the tile and the shine follows the
   pointer. A click or tap spins it once. Icons are re-rendered by a
   MutationObserver, so content that other scripts redraw upgrades itself.
   Respects "reduce motion" (system setting and the site's own setting).
   ========================================================================== */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  /* No stroke-width here: css/icons-3d.css sets it, bolder for small icons */
  const S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  const F = 'fill="currentColor" stroke="none"';

  /* name: [light colour, deep colour, 24x24 glyph] */
  const ICONS = {
    overview: ["#60a5fa", "#4338ca", `<g ${F}><rect x="4" y="12" width="4" height="8.5" rx="1.3"/><rect x="10" y="7.5" width="4" height="13" rx="1.3"/><rect x="16" y="3.5" width="4" height="17" rx="1.3"/></g>`],
    affairs: ["#38bdf8", "#1d4ed8", `<g ${S}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h10A1.5 1.5 0 0 1 17 5.5V18a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h2.5a.5.5 0 0 1 .5.5V18a2 2 0 0 1-2 2"/><path d="M7.5 14.5h6M7.5 17.2h4"/></g><rect ${F} x="7" y="7" width="7" height="4" rx="1"/>`],
    mynotes: ["#fbbf24", "#c2410c", `<g ${S}><path d="M12.5 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/><path d="M8 9.5h3.5M8 13h5M8 16.5h6"/></g><path ${F} d="M17.6 2.9a1.6 1.6 0 0 1 2.3 0l1.2 1.2a1.6 1.6 0 0 1 0 2.3l-6.4 6.4-3.7.9.9-3.7z"/>`],
    planner: ["#34d399", "#047857", `<g ${S}><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="m7.8 9 1.5 1.5L12.3 7.5M14.3 9.4h2.6M7.8 15l1.5 1.5 3-3M14.3 15.4h2.6"/></g>`],
    quiz: ["#a78bfa", "#6d28d9", `<g ${S}><circle cx="12" cy="13.5" r="7"/><path d="M9.8 2.8h4.4M12 2.8v3.7M18.4 6.8l1.4-1.4"/></g><path ${F} d="M12 9.2a.9.9 0 0 1 .9.9v3.4l2.2 1.3a.9.9 0 1 1-.9 1.6l-2.7-1.6a.9.9 0 0 1-.4-.8v-3.9a.9.9 0 0 1 .9-.9z"/>`],
    docs: ["#22d3ee", "#0369a1", `<path ${S} d="M7.5 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18.4 9.3 4.85 4.85 0 0 1 17.5 19z"/><path ${S} d="M12 16.6v-5.2M9.8 13.4l2.2-2.2 2.2 2.2"/>`],
    mains: ["#f472b6", "#be185d", `<g ${S}><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M9.8 10.4 6.6 7.5M14.2 10.4l3.2-2.9M9.8 13.6l-3.2 2.9M14.2 13.6l3.2 2.9"/></g><circle ${F} cx="12" cy="12" r="3.2"/>`],
    pyq: ["#fb923c", "#c2410c", `<g ${S}><rect x="3.5" y="4" width="4.5" height="16.5" rx="1"/><rect x="9.5" y="6.5" width="4.5" height="14" rx="1"/><path d="m15.4 8.2 3.4-.9 3 11.6-3.4.9z"/><path d="M3.5 8.5H8M9.5 10.5H14"/></g>`],
    notes: ["#2dd4bf", "#0f766e", `<g ${S}><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></g>`],
    ai: ["#c084fc", "#db2777", `<g ${F}><path d="M10.5 3c.55 3.9 2.6 5.95 6.5 6.5-3.9.55-5.95 2.6-6.5 6.5-.55-3.9-2.6-5.95-6.5-6.5 3.9-.55 5.95-2.6 6.5-6.5z"/><path d="M18 14c.3 2 1.3 3 3.3 3.3-2 .3-3 1.3-3.3 3.3-.3-2-1.3-3-3.3-3.3 2-.3 3-1.3 3.3-3.3z"/></g>`],
    doubts: ["#a3e635", "#3f6212", `<path ${S} d="M5.5 4.5h12A2.5 2.5 0 0 1 20 7v7a2.5 2.5 0 0 1-2.5 2.5h-6l-4.5 3.5v-3.5H5.5A2.5 2.5 0 0 1 3 14V7a2.5 2.5 0 0 1 2.5-2.5z"/><path ${S} d="M9.6 8.7a2 2 0 1 1 2.7 1.9c-.5.2-.8.6-.8 1.1v.3"/><circle ${F} cx="11.5" cy="13.9" r="1.05"/>`],
    exams: ["#f87171", "#b91c1c", `<g ${S}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></g><g ${F}><circle cx="8" cy="13.6" r="1.15"/><circle cx="12" cy="13.6" r="1.15"/><circle cx="16" cy="13.6" r="1.15"/><circle cx="8" cy="17.2" r="1.15"/><circle cx="12" cy="17.2" r="1.15"/></g>`],
    events: ["#facc15", "#a16207", `<path ${F} d="M12 3.5 21 9H3z"/><path ${S} d="M6.5 11.5v6M10 11.5v6M14 11.5v6M17.5 11.5v6M4.5 20.5h15"/>`],
    tools: ["#818cf8", "#3730a3", `<path ${S} d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4 4.5 5.5 4.5 8.5s-4.5 4.5-4.5 8.5M16.5 3.5c0 4-4.5 5.5-4.5 8.5s4.5 4.5 4.5 8.5"/><path ${F} d="M9.4 18.6c.8-1.5 2.6-2.4 2.6-2.4s1.8.9 2.6 2.4z"/>`],
    focus: ["#c4b5fd", "#7c3aed", `<g ${S}><path d="M12 18.5c-3-1.6-4.4-4.3-4.4-7.4 0-2.1 1-4.1 4.4-6.1 3.4 2 4.4 4 4.4 6.1 0 3.1-1.4 5.8-4.4 7.4z"/><path d="M7.7 9.4c-2.2-.3-4 .1-5.2 1 .5 4.5 4 7.9 9.5 8.1M16.3 9.4c2.2-.3 4 .1 5.2 1-.5 4.5-4 7.9-9.5 8.1"/></g>`],
    bolt: ["#fcd34d", "#d97706", `<path ${F} d="M13.6 2.5 4.8 13.4h6.1l-1.1 8.1 8.9-11.3h-6.2z"/>`],
    flame: ["#fdba74", "#dc2626", `<path ${S} d="M12 21.5c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.4-5.4 3.6-8.4.4 1.8 1.4 2.9 2.6 3.4-.2-3 1.1-5.7 3.6-7.9.3 3.1 1.6 4.6 2.9 6.4 1.1 1.5 1.8 3.1 1.8 5.1 0 4-2.6 7.5-8 7.5z"/><path ${F} d="M12 19.6c-1.7 0-2.8-1-2.8-2.6 0-1.6 1.2-2.6 1.9-4 .8 1.4 3.7 2.1 3.7 4.3 0 1.4-1.1 2.3-2.8 2.3z"/>`],
    target: ["#fb7185", "#be123c", `<g ${S}><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.4"/><path d="m11 13 7.5-7.5M16 3.5l.4 3.3 3.3.4"/></g><circle ${F} cx="11" cy="13" r="1.6"/>`],
    brain: ["#e879f9", "#7e22ce", `<g ${S}><path d="M9.6 4.5A2.8 2.8 0 0 0 6.9 6.6 3 3 0 0 0 4.5 9.5c0 .9.4 1.7 1 2.2a3 3 0 0 0 .6 4.6 3 3 0 0 0 3.5 3.2c1 0 1.8-.5 2.4-1.2V5.7c-.6-.7-1.4-1.2-2.4-1.2z"/><path d="M14.4 4.5a2.8 2.8 0 0 1 2.7 2.1 3 3 0 0 1 2.4 2.9c0 .9-.4 1.7-1 2.2a3 3 0 0 1-.6 4.6 3 3 0 0 1-3.5 3.2c-1 0-1.8-.5-2.4-1.2"/><path d="M8.6 9.6c1 0 1.8.6 2 1.5M15.4 9.6c-1 0-1.8.6-2 1.5M8.2 14.6c1 .1 1.8-.4 2.2-1.2M15.8 14.6c-1 .1-1.8-.4-2.2-1.2"/></g>`],
    trophy: ["#fde047", "#b45309", `<g ${S}><path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6h-3v1.4a3 3 0 0 0 3.1 3M16.5 6h3v1.4a3 3 0 0 1-3.1 3M12 14v3.4M8.5 20.5h7"/></g><path ${F} d="M9.4 20.5c0-1.8 1.2-3.1 2.6-3.1s2.6 1.3 2.6 3.1z"/>`],
    check: ["#4ade80", "#047857", `<g ${S}><circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.7 2.7 5.6-5.6"/></g>`],
    syllabus: ["#5eead4", "#0f766e", `<g ${S}><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M10.5 8.5h6M10.5 12h6M10.5 15.5h4"/><path d="m6.8 8.4.9.9 1.4-1.5M6.8 11.9l.9.9 1.4-1.5"/></g><circle ${F} cx="7.9" cy="15.5" r="1"/>`],
    revision: ["#fdba74", "#c2410c", `<g ${S}><path d="M19.2 12a7.2 7.2 0 0 1-12.6 4.8M4.8 12a7.2 7.2 0 0 1 12.6-4.8"/><path d="M17.9 3.9v3.6h-3.6M6.1 20.1v-3.6h3.6"/></g><circle ${F} cx="12" cy="12" r="1.6"/>`],
    mistake: ["#fda4af", "#be123c", `<g ${S}><path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M8.5 3.5v17"/><path d="m11.5 9.5 4 4M15.5 9.5l-4 4"/></g>`],
    doc: ["#93c5fd", "#1d4ed8", `<g ${S}><path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/></g>`],
    pdf: ["#fca5a5", "#b91c1c", `<g ${S}><path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/></g><rect ${F} x="7.5" y="12" width="9" height="5" rx="1.2"/>`],
    pen: ["#f9a8d4", "#be185d", `<g ${S}><path d="M4 20l1.2-4.6L15.6 5a2.1 2.1 0 0 1 3 3L8.2 18.4z"/><path d="m13.8 6.8 3 3M12.5 20H20"/></g>`],
    lock: ["#86efac", "#15803d", `<g ${S}><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></g><circle ${F} cx="12" cy="15.5" r="1.5"/>`],
    user: ["#93c5fd", "#4338ca", `<g ${S}><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c.9-3.9 3.9-6 7.5-6s6.6 2.1 7.5 6"/></g>`],
    mail: ["#93c5fd", "#1d4ed8", `<g ${S}><rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="m4.5 7 7.5 5.6L19.5 7"/></g>`],
    cloud: ["#7dd3fc", "#0369a1", `<path ${S} d="M7.5 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18.4 9.3 4.85 4.85 0 0 1 17.5 19z"/><path ${S} d="m9.4 14.2 1.9 1.9 3.5-3.6"/>`],
    /* Letter tiles: the text inside the element becomes the face (exam tracks, student avatars) */
    avatar: ["#8b7cf6", "#4338ca", ""],
    "track-upsc": ["#8b7cf6", "#4338ca", ""],
    "track-tnpsc": ["#34d399", "#047857", ""],
    "track-entrance": ["#38bdf8", "#0369a1", ""]
  };

  const reduceMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";

  /* One hidden sprite holds every glyph; icons reference it with <use> */
  const injectSprite = () => {
    if (document.getElementById("i3dSprite")) return;
    const svg = document.createElementNS(NS, "svg");
    svg.id = "i3dSprite";
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = Object.entries(ICONS)
      .filter(([, v]) => v[2])
      .map(([name, v]) => `<symbol id="i3d-${name}" viewBox="0 0 24 24">${v[2]}</symbol>`)
      .join("");
    document.body.prepend(svg);
  };

  const glyph = (name, depth) =>
    `<svg class="i3d__glyph${depth ? " i3d__glyph--depth" : ""}" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><use href="#i3d-${name}"></use></svg>`;

  const escText = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const letter = (text, depth) => `<span class="i3d__glyph i3d__letter${depth ? " i3d__glyph--depth" : ""}" aria-hidden="true">${escText(text)}</span>`;

  let bornUntil = 0;

  const render = (el) => {
    const name = el.dataset.i3d;
    const def = ICONS[name];
    if (!def) return;
    const text = name.startsWith("track-")
      ? (el.textContent.trim() || name.slice(6, 7)).toUpperCase().slice(0, 2)
      : name === "avatar"
        ? [...(el.textContent.trim() || "DD")].slice(0, 2).join("").toUpperCase()
        : "";
    /* --ia/--ib feed --a/--b in the CSS, so states (locked, done) can override them */
    el.style.setProperty("--ia", def[0]);
    el.style.setProperty("--ib", def[1]);
    el.setAttribute("aria-hidden", "true");
    const front = text ? letter(text) : glyph(name);
    const back = text ? letter(text, true) : glyph(name, true);
    const tile = el.classList.contains("i3d--glyph")
      ? ""
      : `<span class="i3d__side"></span><span class="i3d__face"></span>`;
    el.innerHTML = `<span class="i3d__body">${tile}${back}${front}<span class="i3d__shine"></span></span>`;
    el.dataset.i3dReady = name;
    /* First paint only: icons flip in one after another down each list */
    if (performance.now() < bornUntil && !reduceMotion()) {
      const host = el.closest("[data-i3d-host], a, button, li");
      const idx = host && host.parentElement ? [...host.parentElement.children].indexOf(host) : 0;
      el.style.setProperty("--born-delay", `${Math.min(14, Math.max(0, idx)) * 45}ms`);
      el.classList.add("is-born");
      el.addEventListener("animationend", () => el.classList.remove("is-born"), { once: true });
    }
  };

  const upgrade = (root = document) => {
    root.querySelectorAll?.(".i3d[data-i3d]").forEach((el) => {
      if (el.dataset.i3dReady !== el.dataset.i3d) render(el);
    });
  };

  /* Returns markup for templates: DD_I3D.html("flame", { size: 36, cls: "dash-step__ico" }) */
  const html = (name, opts = {}) => {
    const cls = ["i3d", opts.glyph ? "i3d--glyph" : "", opts.round ? "i3d--round" : "", opts.cls || ""].filter(Boolean).join(" ");
    const style = opts.size ? ` style="--s:${opts.size}px"` : "";
    return `<span class="${cls}" data-i3d="${name}"${style}>${opts.text || opts.fallback || ""}</span>`;
  };

  /* ---------- Pointer interaction (one set of delegated listeners) ---------- */

  const HOST = "[data-i3d-host], a, button, label, summary";
  let hot = null;
  let frame = 0;
  let lastEvent = null;

  const iconsIn = (host) => [...host.querySelectorAll(".i3d[data-i3d-ready]")].slice(0, 2);

  const cool = () => {
    if (!hot) return;
    hot.icons.forEach((i) => {
      i.classList.remove("is-hot");
      ["--rx", "--ry", "--sx", "--sy"].forEach((p) => i.style.removeProperty(p));
    });
    hot = null;
  };

  const tilt = () => {
    frame = 0;
    if (!hot || !lastEvent) return;
    const r = hot.host.getBoundingClientRect();
    const px = Math.max(-1, Math.min(1, (lastEvent.clientX - (r.left + r.width / 2)) / Math.max(24, r.width / 2)));
    const py = Math.max(-1, Math.min(1, (lastEvent.clientY - (r.top + r.height / 2)) / Math.max(24, r.height / 2)));
    hot.icons.forEach((i) => {
      i.style.setProperty("--ry", `${(px * 28).toFixed(1)}deg`);
      i.style.setProperty("--rx", `${(-py * 24).toFixed(1)}deg`);
      i.style.setProperty("--sx", `${Math.round(50 + px * 40)}%`);
      i.style.setProperty("--sy", `${Math.round(45 + py * 40)}%`);
      i.classList.add("is-hot");
    });
  };

  const onMove = (e) => {
    if (e.pointerType === "touch" || reduceMotion()) return;
    const host = e.target.closest?.(HOST);
    if (hot && hot.host !== host) cool();
    if (!host) return;
    const icons = iconsIn(host);
    if (!icons.length) return;
    hot = { host, icons };
    lastEvent = e;
    if (!frame) frame = requestAnimationFrame(tilt);
  };

  const spin = (e) => {
    if (reduceMotion()) return;
    const host = e.target.closest?.(HOST);
    if (!host) return;
    iconsIn(host).slice(0, 1).forEach((i) => {
      i.classList.remove("is-spin");
      void i.offsetWidth; // restart the animation on quick repeat clicks
      i.classList.add("is-spin");
      i.addEventListener("animationend", () => i.classList.remove("is-spin"), { once: true });
    });
  };

  const start = () => {
    injectSprite();
    bornUntil = performance.now() + 2500;
    upgrade();
    new MutationObserver((list) => {
      for (const m of list) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          if (n.matches?.(".i3d[data-i3d]")) {
            if (n.dataset.i3dReady !== n.dataset.i3d) render(n);
          } else if (!n.closest?.(".i3d")) upgrade(n);
        });
      }
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", spin, { passive: true });
    document.documentElement.addEventListener("pointerleave", cool);
    window.addEventListener("blur", cool);
  };

  window.DD_I3D = { html, upgrade, names: Object.keys(ICONS) };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
