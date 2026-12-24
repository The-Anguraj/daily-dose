/* ==========================================================================
   Daily Dose — Dashboard tour (js/tour.js)
   A short guided tour of the study space. It starts by itself the first time
   a student opens the Overview, and any [data-tour-start] button replays it
   (sidebar footer, Overview header). dashboard.html?tour=1 also starts it.
   Each step lights up one part of the page and explains it in a small card.
   Whether it has been seen is saved under dd-edu-tour-v1, so it is per
   profile and follows a signed-in student to other devices.
   ========================================================================== */

(() => {
  const KEY = "dd-edu-tour-v1";
  const el = (id) => document.getElementById(id);
  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHONE_NOTE = "On a phone, tap ☰ at the top left to find it.";

  const profileStep = () => {
    const p = window.DD_PROFILE?.active?.();
    return p
      ? { title: "Your profile", body: "Everything you do is saved to your profile. Open this menu to edit it, switch profiles or download a backup for another device." }
      : { title: "Sign in to keep your progress", body: "Create a free study profile so your goal, streak and revision plan are kept safe." };
  };

  const STEPS = [
    {
      kind: "welcome",
      icon: "overview",
      title: "Welcome to your Study Space",
      body: "This one-minute tour shows the tools that help you prepare a little every day. You can leave it at any time."
    },
    {
      target: ".cu-track-pills",
      title: "Choose your exam",
      body: "Switch between UPSC, TNPSC and JEE · NEET · CUET. Every page changes to match the exam you pick."
    },
    {
      view: "dashboard",
      target: ".dash-goal",
      title: "Your daily goal",
      body: "Earn points by revising, ticking plan tasks, taking tests and finishing focus sessions. Fill this ring every day to grow your streak."
    },
    {
      view: "dashboard",
      target: ".rv-today",
      title: "What to revise today",
      body: "Topics due for revision, mistakes to retest and how much of the syllabus you've covered, in one row."
    },
    {
      target: '.cu-nav-item[data-cu-tab="syllabus"]',
      fallback: "#cuMobileMenuBtn",
      side: "right",
      title: "Syllabus Tracker",
      body: "The full syllabus for your exam. Tick a topic once you've studied it, and it comes back for revision after 1, 3, 7, 21 and 60 days."
    },
    {
      target: '.cu-nav-item[data-cu-tab="revision"]',
      fallback: "#cuMobileMenuBtn",
      side: "right",
      title: "Revision & Mistakes",
      body: "Revise the topics that are due today, and retest every question you got wrong until you get it right twice."
    },
    {
      target: "#cuQuickSprintBtn",
      title: "5-minute test",
      body: "Short on time? Start a quick test from any page. Wrong answers go straight to your Mistake notebook."
    },
    {
      target: "#geminiNavBtn",
      fallback: "#cuMobileMenuBtn",
      side: "right",
      title: "AskAzmuth",
      body: "Your study helper for doubts and quick explanations. On a computer, press G to open it."
    },
    { target: ".cu-profile", dynamic: profileStep },
    {
      kind: "finish",
      icon: "trophy",
      title: "You're all set!",
      body: "A good first step: open the Syllabus Tracker and tick a topic you've already studied. Replay this tour any time with “Take the tour” on the Overview."
    }
  ];
  const COUNTED = STEPS.length - 2; /* the welcome and finish cards are not numbered */

  let state = null; /* { i, opener, nodes } while the tour is open */

  /* ---------- Helpers ---------- */
  const visible = (node) => {
    if (!node || !node.isConnected) return false;
    const r = node.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    if (r.right <= 0 || r.left >= innerWidth) return false; /* e.g. the sidebar drawer when it is closed */
    const cs = getComputedStyle(node);
    return cs.visibility !== "hidden" && cs.display !== "none";
  };

  const waitFor = (sel, ms = 2000) =>
    new Promise((resolve) => {
      const start = performance.now();
      const look = () => {
        const n = document.querySelector(sel);
        if (n && visible(n)) return resolve(n);
        if (performance.now() - start > ms) return resolve(n || null);
        setTimeout(look, 60);
      };
      look();
    });

  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
  };
  const seen = () => {
    try { return Boolean(localStorage.getItem(KEY)); } catch (_) { return true; }
  };

  /* ---------- Build the layer once per tour ---------- */
  function build() {
    const shield = document.createElement("div");
    shield.className = "tour-shield";
    const spot = document.createElement("div");
    spot.className = "tour-spot";
    spot.setAttribute("aria-hidden", "true");
    const card = document.createElement("div");
    card.className = "tour-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "tourTitle");
    card.setAttribute("aria-describedby", "tourBody");
    document.body.append(shield, spot, card);
    document.body.classList.add("tour-open");
    return { shield, spot, card };
  }

  /* ---------- One step ---------- */
  async function show(i) {
    if (!state) return;
    state.i = i;
    const step = { ...STEPS[i], ...(STEPS[i].dynamic ? STEPS[i].dynamic() : {}) };
    const { card } = state.nodes;

    if (step.view && (location.hash.slice(1) || "dashboard") !== step.view) location.hash = step.view;

    let target = null;
    let note = "";
    if (step.target) {
      target = await waitFor(step.target, step.view ? 2000 : 400);
      if (!state || state.i !== i) return; /* the student moved on while we waited */
      if (!visible(target) && step.fallback) {
        target = document.querySelector(step.fallback);
        note = PHONE_NOTE;
      }
      if (!visible(target)) target = null;
    }
    state.target = target;
    state.side = step.side || "";

    const n = i; /* step 1 is the first numbered card */
    const first = step.kind === "welcome";
    const last = step.kind === "finish";
    const icon = step.icon ? `<span class="tour-card__icon i3d" data-i3d="${step.icon}" style="--s:44px">${step.icon === "trophy" ? "🏆" : "📊"}</span>` : "";
    card.classList.toggle("is-center", !target);
    card.innerHTML = `
      <div class="tour-card__top">
        <span class="tour-card__count">${first ? "Dashboard tour" : last ? "Tour complete" : `Step ${n} of ${COUNTED}`}</span>
        <button type="button" class="tour-x" data-tour="end" aria-label="Close the tour">✕</button>
      </div>
      ${icon}
      <h2 class="tour-card__title" id="tourTitle">${step.title}</h2>
      <p class="tour-card__body" id="tourBody">${step.body}${note ? ` <span class="tour-card__note">${note}</span>` : ""}</p>
      ${first || last ? "" : `<div class="tour-dots" aria-hidden="true">${Array.from({ length: COUNTED }, (_, k) => `<span class="${k + 1 === n ? "is-on" : k + 1 < n ? "is-past" : ""}"></span>`).join("")}</div>`}
      <div class="tour-card__nav">
        ${first
          ? `<button type="button" class="tour-btn tour-btn--text" data-tour="end">Not now</button>
             <button type="button" class="tour-btn tour-btn--primary" data-tour="next">Start the tour</button>`
          : last
            ? `<button type="button" class="tour-btn" data-tour="back">Back</button>
               <button type="button" class="tour-btn" data-tour="end">Finish</button>
               <a class="tour-btn tour-btn--primary" href="#syllabus" data-tour="end">Open Syllabus Tracker</a>`
            : `<button type="button" class="tour-btn tour-btn--text" data-tour="end">Skip tour</button>
               <button type="button" class="tour-btn" data-tour="back">Back</button>
               <button type="button" class="tour-btn tour-btn--primary" data-tour="next">Next</button>`}
      </div>`;

    if (target) {
      const r = target.getBoundingClientRect();
      const top = document.querySelector(".cu-topbar")?.getBoundingClientRect().bottom || 0;
      if (r.top < top + 8 || r.bottom > innerHeight - 8) {
        target.scrollIntoView({ block: "center", behavior: reducedMotion() ? "instant" : "smooth" });
      }
    }
    place();
    card.querySelector(".tour-btn--primary")?.focus({ preventScroll: true });
  }

  /* ---------- Position the light and the card ---------- */
  function place() {
    if (!state) return;
    const { spot, card } = state.nodes;
    const t = state.target;
    const M = 12; /* distance from the screen edge */
    const G = 14; /* gap between the light and the card */
    const vw = innerWidth;
    const vh = innerHeight;
    if (!t || !t.isConnected) {
      spot.style.cssText = `left:${vw / 2}px;top:${vh / 2}px;width:0;height:0;`;
      card.style.left = `${Math.max(M, (vw - card.offsetWidth) / 2)}px`;
      card.style.top = `${Math.max(M, (vh - card.offsetHeight) / 2)}px`;
      return;
    }
    const P = 6;
    const r = t.getBoundingClientRect();
    const box = { left: r.left - P, top: r.top - P, right: r.right + P, bottom: r.bottom + P };
    spot.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.right - box.left}px;height:${box.bottom - box.top}px;`;

    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const clampX = (x) => Math.min(Math.max(M, x), vw - cw - M);
    const clampY = (y) => Math.min(Math.max(M, y), vh - ch - M);
    const midX = (box.left + box.right) / 2 - cw / 2;
    const midY = (box.top + box.bottom) / 2 - ch / 2;
    const options = {
      below: box.bottom + G + ch <= vh - M && { x: clampX(midX), y: box.bottom + G },
      above: box.top - G - ch >= M && { x: clampX(midX), y: box.top - G - ch },
      right: box.right + G + cw <= vw - M && { x: box.right + G, y: clampY(midY) },
      left: box.left - G - cw >= M && { x: box.left - G - cw, y: clampY(midY) }
    };
    const order = state.side === "right" ? ["right", "below", "above", "left"] : ["below", "above", "right", "left"];
    const pick = order.map((k) => options[k]).find(Boolean) || { x: clampX(midX), y: vh - ch - M };
    card.style.left = `${pick.x}px`;
    card.style.top = `${pick.y}px`;
  }

  let frame = 0;
  const follow = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };

  /* ---------- Open and close ---------- */
  function start({ auto = false } = {}) {
    if (state) return;
    /* On a phone the sidebar is a drawer: close it first */
    if (el("cuSidebar")?.classList.contains("is-open")) el("cuBackdrop")?.click();
    if (document.body.classList.contains("edu-focus-mode")) return;
    state = { i: 0, opener: auto ? null : document.activeElement, nodes: build(), target: null, side: "" };
    const { card, shield } = state.nodes;
    card.addEventListener("click", onClick);
    card.addEventListener("keydown", onKey);
    shield.addEventListener("click", () => card.querySelector(".tour-btn--primary")?.focus());
    addEventListener("resize", follow);
    addEventListener("scroll", follow, true);
    requestAnimationFrame(() => document.body.classList.add("tour-on"));
    show(0);
  }

  function end() {
    if (!state) return;
    save({ seen: new Date().toISOString().slice(0, 10), step: state.i });
    const { nodes, opener } = state;
    state = null;
    removeEventListener("resize", follow);
    removeEventListener("scroll", follow, true);
    document.body.classList.remove("tour-on", "tour-open");
    Object.values(nodes).forEach((n) => n.remove());
    if (opener && opener.isConnected && visible(opener)) opener.focus({ preventScroll: true });
  }

  function onClick(e) {
    const btn = e.target.closest("[data-tour]");
    if (!btn || !state) return;
    const act = btn.dataset.tour;
    if (act === "next") show(Math.min(state.i + 1, STEPS.length - 1));
    else if (act === "back") show(Math.max(state.i - 1, 0));
    else if (act === "end") {
      const go = btn.matches("a[href^='#']") ? btn.getAttribute("href").slice(1) : "";
      if (go) e.preventDefault();
      end();
      if (go) location.hash = go;
    }
  }

  function onKey(e) {
    if (!state) return;
    /* Site shortcuts (such as G for AskAzmuth) wait until the tour is closed */
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      end();
    } else if (e.key === "ArrowRight" && state.i < STEPS.length - 1 && !e.target.matches("a")) {
      e.preventDefault();
      show(state.i + 1);
    } else if (e.key === "ArrowLeft" && state.i > 0) {
      e.preventDefault();
      show(state.i - 1);
    } else if (e.key === "Tab") {
      /* Keep the keyboard inside the card while the tour is open */
      const items = [...state.nodes.card.querySelectorAll("button, a[href]")];
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
    }
  }

  /* Focus that wanders outside the card (a click on the page) comes back */
  document.addEventListener("focusin", (e) => {
    if (state && !state.nodes.card.contains(e.target)) state.nodes.card.querySelector(".tour-btn--primary")?.focus({ preventScroll: true });
  });

  /* Any button with data-tour-start replays the tour */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tour-start]");
    if (!b) return;
    e.preventDefault();
    start();
  });

  /* First visit to the Overview, or dashboard.html?tour=1 */
  function maybeAutoStart() {
    const asked = new URLSearchParams(location.search).get("tour") === "1";
    const onOverview = (location.hash.slice(1) || "dashboard") === "dashboard";
    if (asked || (onOverview && !seen())) setTimeout(() => {
      if (document.visibilityState === "visible") start({ auto: true });
    }, 1200);
  }
  if (document.readyState === "complete") maybeAutoStart();
  else addEventListener("load", maybeAutoStart, { once: true });

  window.DD_TOUR = { start, end };
})();
