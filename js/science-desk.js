/* ==========================================================================
   Daily Dose — Science tab bar (js/science-desk.js)
   js/app.js calls DD_SCIENCE.decorateSection() when the Science section
   opens. This adds a tab bar under the banner:
     Overview   starry banner with subject orbs, subject cards with
                progress rings, daily Myth or Fact, progress, and the news
     Physics · Chemistry · Biology · Space   loaded on first use from
                js/science-lab.js (labs, cards, practice) and
                js/science-3d.js (three.js models)
   Address: index.html#section/science/physics opens a tab directly.
   Saves to dd-edu-sci-v1 (per profile, like the other study tools) and
   counts activities towards the daily goal and streak.
   ========================================================================== */
(function () {
  "use strict";

  const V = "20261228s";
  const KEY = {
    sci: "dd-edu-sci-v1",
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    mistakes: "dd-edu-mistakes-v1",
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked"
  };
  const TABS = [
    { id: "overview", label: "Overview", icon: "🔭" },
    { id: "physics", label: "Physics", icon: "⚡", sub: "Light, waves, magnets, motion and electricity" },
    { id: "chemistry", label: "Chemistry", icon: "🧪", sub: "Atoms, molecules, reactions and the periodic table" },
    { id: "biology", label: "Biology", icon: "🧬", sub: "Cells, DNA, the human body and genetics" },
    { id: "space", label: "Space", icon: "🚀", sub: "Planets, the Moon, rockets, satellites and India's missions" }
  ];
  /* 3D models and labs on each subject tab (js/science-lab.js PAGES) */
  const COUNTS = { physics: [3, 4], chemistry: [2, 4], biology: [3, 3], space: [4, 4] };
  /* What counts as an activity on each subject tab */
  const ACTS = {
    physics: ["prism", "waves", "magnet", "pendulum", "lens", "circuit", "motion", "quiz"],
    chemistry: ["atom", "molecules", "ph", "balance", "states", "table", "quiz"],
    biology: ["cell", "dna", "body", "foodchain", "mendel", "label", "quiz"],
    space: ["solar", "moon", "orbits", "rocket", "weight", "orbitcalc", "light", "missions", "quiz"]
  };
  const MYTHS = [
    ["Lightning never strikes the same place twice.", false, "Tall buildings and towers are struck many times a year. Lightning takes the easiest path to the ground, and that path is often the same."],
    ["We use only 10% of our brain.", false, "Brain scans show that almost every part of the brain is active over a day; different tasks use different areas."],
    ["Without air, a hammer and a feather fall at the same speed.", true, "In a vacuum there is no air resistance, so everything falls with the same acceleration. Astronauts showed this on the Moon in 1971."],
    ["Pure water is a poor conductor of electricity.", true, "Water conducts because of dissolved salts. Very pure (distilled) water has few ions, so it conducts poorly. Tap water is still dangerous with electricity."],
    ["Diamond and graphite are made of the same element.", true, "Both are pure carbon. In diamond each atom is bonded to four others in a rigid 3D network; graphite is made of sliding layers."],
    ["Antibiotics cure the common cold.", false, "Colds are caused by viruses. Antibiotics work only against bacteria, and using them when they're not needed helps antibiotic resistance spread."],
    ["The Great Wall of China can be seen from the Moon with the naked eye.", false, "It is long but very narrow. From the Moon, even whole continents look small; no single human-made structure can be picked out."],
    ["Sound travels faster in water than in air.", true, "Sound moves at about 1,480 m/s in water but about 343 m/s in air, because particles in water are closer together."],
    ["Bats are blind.", false, "Bats can see. Many also use echolocation, sending out high-pitched sounds and listening for the echoes, to hunt in the dark."],
    ["Summer happens because the Earth is closer to the Sun.", false, "Seasons come from the tilt of Earth's axis. In fact, the Earth is closest to the Sun in early January."],
    ["The oxygen plants give off comes from water.", true, "During photosynthesis, plants split water molecules; the oxygen released comes from the water, not from carbon dioxide."],
    ["Humans and chimpanzees share most of their DNA.", true, "Our DNA is about 98–99% the same as a chimpanzee's. Small differences in genes make a big difference."],
    ["Heavier objects always sink and lighter ones float.", false, "What matters is density compared with water. A huge steel ship floats because its shape makes its average density lower than water's."],
    ["Mercury is the only metal that is liquid at room temperature.", true, "Mercury melts at about −39 °C. Gallium and caesium melt just above room temperature, on a warm day or in your hand."]
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const readJSON = (k, fb) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || "null");
      return v && typeof v === "object" ? v : fb;
    } catch (_) {
      return fb;
    }
  };
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  };
  const dayKey = (off = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + off);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const locked = () => {
    try {
      const id = localStorage.getItem(KEY.active);
      const list = JSON.parse(localStorage.getItem(KEY.profiles) || "[]");
      const p = Array.isArray(list) ? list.find((x) => x && x.id === id) : null;
      return Boolean(p && p.pinHash && sessionStorage.getItem(KEY.unlocked) !== p.id);
    } catch (_) {
      return false;
    }
  };
  const state = () => readJSON(KEY.sci, {});

  let toastEl = null;
  let toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "sci-toast";
      toastEl.setAttribute("role", "status");
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 3000);
  }

  /* Study points and streak, counted like the other study tools */
  function earn(action) {
    if (locked()) return false;
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const saved = log[k];
    const today = typeof saved === "number" ? { earlier: saved } : saved && typeof saved === "object" ? saved : {};
    const fresh = !today[`sci-${action}`];
    today[`sci-${action}`] = 1;
    log[k] = today;
    save(KEY.log, log);
    const s = readJSON(KEY.streak, null);
    const alive = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s : { count: 0, last: "" };
    if (alive.last !== dayKey()) save(KEY.streak, { ...alive, count: (alive.count || 0) + 1, last: dayKey() });
    if (fresh) toast("✓ Counted towards today's study goal");
    return fresh;
  }
  function markDone(subject, act) {
    if (!ACTS[subject]?.includes(act) || locked()) return;
    const st = state();
    st.done = st.done || {};
    st.done[subject] = st.done[subject] || {};
    const first = !st.done[subject][act];
    st.done[subject][act] = dayKey();
    save(KEY.sci, st);
    earn(`${subject}-${act}`);
    if (first) paintProgress();
  }

  /* Same question ids as the dashboard's Mistake notebook */
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  function recordMistake(q, correct) {
    if (locked()) return "";
    const id = `q${hash(`${q.track}|${q.q}`)}`;
    const now = dayKey();
    const all = readJSON(KEY.mistakes, {});
    const e = all[id];
    let result = "";
    if (!correct) {
      const open = e && !e.fixed;
      all[id] = { track: q.track, wrong: (e?.wrong || 0) + 1, right: 0, added: open ? e.added : now, last: now };
      result = "saved";
    } else if (e && !e.fixed) {
      e.right = (e.right || 0) + 1;
      e.last = now;
      if (e.right >= 2) {
        e.fixed = now;
        result = "fixed";
      }
    }
    save(KEY.mistakes, all);
    return result;
  }

  /* ---------- Loading the subject pages ---------- */
  let labP = null;
  function loadLab() {
    if (labP) return labP;
    labP = new Promise((resolve, reject) => {
      if (!document.querySelector('link[href^="css/science-lab.css"]')) {
        const l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = `css/science-lab.css?v=${V}`;
        document.head.append(l);
      }
      const s = document.createElement("script");
      s.src = `js/science-lab.js?v=${V}`;
      s.onload = () => resolve();
      s.onerror = () => { labP = null; reject(new Error("science-lab.js")); };
      document.head.append(s);
    }).then(() => import(new URL(`js/science-3d.js?v=${V}`, location.href).href).catch((err) => {
      console.error(err);
      $$("[data-sci3d]").forEach((m) => { if (!m.dataset.sci3dReady) m.innerHTML = '<p class="sci-muted">The 3D model couldn\'t load. Check your connection and refresh the page.</p>'; });
    }));
    return labP;
  }

  /* ---------- Overview ---------- */
  function overviewHtml() {
    return `
      <section class="sci-over" aria-labelledby="sciOverTitle">
        <div class="sci-hero">
          <canvas class="sci-hero__sky" aria-hidden="true"></canvas>
          <div class="sci-hero__body">
            <p class="sci-hero__kicker">Daily Dose Science Lab</p>
            <h2 class="sci-over__title" id="sciOverTitle">Explore science</h2>
            <p class="sci-hero__sub">Turn it, tap it, try it: 3D models, hands-on labs and exam practice for physics, chemistry, biology and space.</p>
            <div class="sci-orbs" role="group" aria-label="Open a subject">${TABS.slice(1).map((t, i) => `<button type="button" class="sci-orb" data-sci-goto="${t.id}" style="--d:${(i * 0.7).toFixed(1)}s"><span class="sci-orb__ball" aria-hidden="true">${t.icon}</span><span class="sci-orb__name">${t.label}</span></button>`).join("")}</div>
            <p class="sci-hero__stats">${heroStats()}</p>
          </div>
        </div>
        <div class="sci-over__cards">
          ${TABS.slice(1).map((t) => `<button type="button" class="sci-subcard" data-sci-goto="${t.id}">
            <span class="sci-subcard__top"><span class="sci-subcard__icon" aria-hidden="true">${t.icon}</span><span class="sci-ring" data-ring="${t.id}" aria-hidden="true"><b>0</b></span></span>
            <span class="sci-subcard__name">${t.label}</span>
            <span class="sci-subcard__sub">${t.sub}</span>
            <span class="sci-subcard__what">${COUNTS[t.id][0]} 3D models · ${COUNTS[t.id][1]} labs · practice</span>
            <span class="sci-progress" data-progress="${t.id}"></span>
            <span class="sci-subcard__go" aria-hidden="true">Open ${t.label} →</span>
          </button>`).join("")}
        </div>
        <div class="sci-over__row">
          <div class="sci-myth" aria-labelledby="sciMythTitle"></div>
          <div class="sci-points" aria-live="polite"></div>
        </div>
        <p class="sci-over__news">Today's science news</p>
      </section>`;
  }
  function heroStats() {
    const models = Object.values(COUNTS).reduce((a, c) => a + c[0], 0);
    const labs = Object.values(COUNTS).reduce((a, c) => a + c[1], 0);
    const qs = (window.DD_EDU_DATA?.QUIZ_BANK || []).filter((q) => q.lab === "sci").length;
    return `<span><strong>${models}</strong> 3D models</span><span><strong>${labs}</strong> labs</span>${qs ? `<span><strong>${qs}</strong> practice questions</span>` : ""}<span><strong>${TABS.length - 1}</strong> subjects</span>`;
  }

  /* The Overview banner: a sky of linked dots that drifts and moves away from the pointer */
  function heroSky(canvas) {
    const ctx = canvas?.getContext?.("2d");
    if (!ctx) return;
    const cols = ["#fbbf24", "#2dd4bf", "#4ade80", "#a5b4fc", "#f0abfc"];
    let W = 0, H = 0, pts = [], mouse = null, raf = 0, on = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const make = () => {
      const n = Math.round(Math.min(110, Math.max(30, (W * H) / 7000)));
      pts = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: 0.8 + Math.random() * 1.8, c: cols[i % cols.length] }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 96) {
            ctx.globalAlpha = (1 - d / 96) * 0.35;
            ctx.strokeStyle = a.c;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (mouse) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < 140) {
            ctx.globalAlpha = (1 - d / 140) * 0.6;
            ctx.strokeStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      pts.forEach((p) => {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const step = () => {
      raf = requestAnimationFrame(step);
      pts.forEach((p) => {
        if (mouse) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 90 && d > 0.1) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      });
      draw();
    };
    const size = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      make();
      draw();
    };
    const run = (go) => {
      if (calm || go === on) return;
      on = go;
      if (go) raf = requestAnimationFrame(step);
      else cancelAnimationFrame(raf);
    };
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver((en) => run(en.some((e) => e.isIntersecting) && !document.hidden && canvas.offsetParent !== null)).observe(canvas);
    document.addEventListener("visibilitychange", () => run(!document.hidden && canvas.offsetParent !== null));
    const box = canvas.parentElement;
    box.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    box.addEventListener("pointerleave", () => { mouse = null; });
    size();
  }

  /* Subject cards lean towards the pointer */
  function tiltCards(root) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return;
    root.addEventListener("pointermove", (e) => {
      const c = e.target.closest(".sci-subcard");
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height) - 0.5) * -8}deg`);
      c.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 10}deg`);
    });
    root.addEventListener("pointerout", (e) => {
      const c = e.target.closest(".sci-subcard");
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
    });
  }

  function paintProgress() {
    const done = state().done || {};
    $$("[data-progress]").forEach((el) => {
      const id = el.dataset.progress;
      const n = Object.keys(done[id] || {}).filter((a) => ACTS[id].includes(a)).length;
      const of = ACTS[id].length;
      el.innerHTML = `<span class="sci-progress__bar" aria-hidden="true"><i style="width:${Math.round((n / of) * 100)}%"></i></span><span>${n} of ${of} activities tried</span>`;
      const ring = $(`[data-ring="${id}"]`);
      if (ring) { ring.style.setProperty("--p", String(Math.round((n / of) * 100))); ring.querySelector("b").textContent = `${Math.round((n / of) * 100)}%`; }
    });
    const pts = $(".sci-points");
    if (!pts) return;
    if (locked()) {
      pts.innerHTML = '<p>🔒 Your profile is locked with a PIN, so nothing here is saved. <a href="login.html">Unlock it</a> to keep your progress.</p>';
      return;
    }
    const today = readJSON(KEY.log, {})[dayKey()] || {};
    const n = Object.keys(today).filter((k) => k.startsWith("sci-")).length;
    const s = readJSON(KEY.streak, null);
    const streak = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s.count || 0 : 0;
    pts.innerHTML = `<p class="sci-points__big"><strong>${n}</strong> science ${n === 1 ? "activity" : "activities"} today</p><p><strong>${streak}</strong>-day study streak · <a href="dashboard.html">Open your dashboard →</a></p>`;
  }
  function paintMyth() {
    const box = $(".sci-myth");
    if (!box) return;
    const idx = dayNumber() % MYTHS.length;
    const [claim, truth, why] = MYTHS[idx];
    const st = state();
    const pick = st.myth && st.myth.day === dayKey() ? st.myth.pick : null;
    box.innerHTML = `<p class="sci-myth__tag" id="sciMythTitle">Myth or fact? · today</p>
      <p class="sci-myth__claim">“${claim}”</p>
      ${pick === null ? `<div class="sci-row" role="group" aria-label="Your answer"><button type="button" class="sci-btn" data-myth="fact">✓ Fact</button><button type="button" class="sci-btn" data-myth="myth">✗ Myth</button></div>`
        : `<p class="${(pick === "fact") === truth ? "sci-good" : "sci-bad"}">${(pick === "fact") === truth ? "✓ Right!" : "✗ Not quite."} It's a <strong>${truth ? "fact" : "myth"}</strong>.</p><p>${why}</p><p class="sci-muted">A new one tomorrow.</p>`}`;
  }

  /* ---------- Tab bar ---------- */
  let host = null;
  function select(id, opts = {}) {
    if (!host) return;
    const tab = TABS.find((t) => t.id === id) || TABS[0];
    $$(".sci-tab", host).forEach((b) => {
      const on = b.dataset.tab === tab.id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $$(".sci-panel", host).forEach((p) => { p.hidden = p.dataset.panel !== tab.id; });
    const url = `#section/science${tab.id === "overview" ? "" : `/${tab.id}`}`;
    if (location.hash !== url) history.replaceState(null, "", url);
    if (opts.focus) $(`.sci-tab[data-tab="${tab.id}"]`, host)?.focus();
    if (opts.scroll) $(".sci-tabs", host)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    if (tab.id === "overview") { paintProgress(); return; }
    const panel = $(`.sci-panel[data-panel="${tab.id}"]`, host);
    if (panel.dataset.sciMounted) { window.DD_SCI_3D?.refresh?.(); return; }
    panel.innerHTML = '<p class="sci-loading" role="status">Loading the lab…</p>';
    loadLab().then(() => {
      window.DD_SCI_LAB.mount(panel, tab.id);
      window.DD_SCI_3D?.mountAll?.(panel);
    }).catch(() => {
      panel.innerHTML = '<p class="sci-loading">This lab couldn\'t load. Check your connection and <button type="button" class="sci-link" data-sci-retry>try again</button>.</p>';
    });
  }

  function decorateSection(container, section) {
    if (!container || !section || section.slug !== "science") { host = null; return; }
    host = container;
    const hero = container.querySelector(".section-hero");
    const layout = container.querySelector(".section-layout");
    const bar = document.createElement("div");
    bar.className = "sci-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Science subjects");
    bar.innerHTML = TABS.map((t) => `<button type="button" class="sci-tab" role="tab" id="sciTab-${t.id}" data-tab="${t.id}" aria-controls="sciPanel-${t.id}" aria-selected="false" tabindex="-1"><span aria-hidden="true">${t.icon}</span> ${t.label}</button>`).join("");
    const overview = document.createElement("div");
    overview.className = "sci-panel";
    overview.dataset.panel = "overview";
    overview.id = "sciPanel-overview";
    overview.setAttribute("role", "tabpanel");
    overview.setAttribute("aria-labelledby", "sciTab-overview");
    overview.innerHTML = overviewHtml();
    hero?.classList.add("sci-banner");
    if (hero) hero.after(bar); else container.prepend(bar);
    bar.after(overview);
    if (layout) overview.append(layout);
    let last = overview;
    TABS.slice(1).forEach((t) => {
      const p = document.createElement("div");
      p.className = "sci-panel";
      p.dataset.panel = t.id;
      p.id = `sciPanel-${t.id}`;
      p.setAttribute("role", "tabpanel");
      p.setAttribute("aria-labelledby", `sciTab-${t.id}`);
      p.tabIndex = -1;
      p.hidden = true;
      last.after(p);
      last = p;
    });
    /* The section switcher and other tools inside the news stay with the Overview */
    paintMyth();
    paintProgress();
    heroSky($(".sci-hero__sky", overview));
    tiltCards(overview);

    bar.addEventListener("click", (e) => {
      const b = e.target.closest(".sci-tab");
      if (b) select(b.dataset.tab);
    });
    bar.addEventListener("keydown", (e) => {
      const tabs = $$(".sci-tab", bar);
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      select(tabs[n].dataset.tab, { focus: true });
    });
    container.addEventListener("click", (e) => {
      const go = e.target.closest("[data-sci-goto]");
      if (go) { select(go.dataset.sciGoto, { focus: true, scroll: true }); return; }
      if (e.target.closest("[data-sci-retry]")) { select($(".sci-tab[aria-selected=true]", bar)?.dataset.tab); return; }
      const m = e.target.closest("[data-myth]");
      if (m) {
        if (!locked()) {
          const st = state();
          st.myth = { day: dayKey(), pick: m.dataset.myth };
          save(KEY.sci, st);
          earn("myth");
        } else {
          const [, truth, why] = MYTHS[dayNumber() % MYTHS.length];
          $(".sci-myth").insertAdjacentHTML("beforeend", `<p>It's a <strong>${truth ? "fact" : "myth"}</strong>. ${why}</p>`);
          return;
        }
        paintMyth();
        paintProgress();
        $(".sci-myth p:nth-of-type(3)")?.setAttribute("tabindex", "-1");
        $(".sci-myth p:nth-of-type(3)")?.focus();
      }
    });

    const want = (location.hash.match(/^#section\/science\/([a-z]+)/) || [])[1];
    select(TABS.some((t) => t.id === want) ? want : "overview");
  }

  window.DD_SCIENCE = { decorateSection, markDone, earn, recordMistake, locked, select };
})();
