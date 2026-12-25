/* ==========================================================================
   Daily Dose — How India is governed, in 3D (js/gov-3d.js)
   Page: how-india-is-governed-3d.html (opens in its own tab from the guide,
   how-india-is-governed.html). Content: js/gov-tree-data.js (the offices),
   js/gov-3d-data.js (relationships, tour, questions), js/gov-3d-icons.js.

   The model:
     - the Constitution is the gold pillar every level stands on, topped by a
       book; the courts, the CAG and the Election Commission ring around it,
     - Union, State, District and Local are glass floors, top to bottom,
     - every office is a shape for its kind (◆ constitutional ● elected
       ■ appointed ▲ citizens ▢ group) with an icon badge for what it does,
     - the voters stand at the base,
     - arrows show who elects, appoints or answers to whom.
   Ways to use it: explore and select, a guided tour, three relationship
   views, "How a scheme reaches people", and "Find it" questions.
   Study status is shared with the guide (dd-edu-govtree-v1).
   three.js (MIT, vendor/three/LICENSE), Lucide icons (ISC, vendor/lucide/LICENSE).
   ========================================================================== */
const V = "20261229a";
const T = window.DD_GOV_TREE;
const X = window.DD_GOV_3D;
const ICONS = window.DD_GOV_3D_ICONS || {};
const root = document.querySelector("[data-g3d]");

if (T && X && root) start();

function start() {
  const docEl = document.documentElement;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = () => matchMedia("(pointer: coarse)").matches;
  const $ = (s) => document.querySelector(s);
  const stage = $("[data-stage]");
  const canvasHost = $("[data-canvas]");
  const labelsEl = $("[data-labels]");
  const arcsEl = $("[data-arcs]");
  const floorsEl = $("[data-floors]");
  const camEl = $("[data-cams]");
  const capEl = $("[data-caption]");
  const hintEl = $("[data-hint]");
  const msgEl = $("[data-msg]");
  const panelEl = $("[data-panel]");
  const sideEl = $("[data-side]");
  const levelEl = $("[data-level]");
  const modesEl = $("[data-modes]");
  const helpEl = $("#g3dHelp");
  const helpBtn = $("[data-act='help']");
  const themeBtn = $("[data-act='theme']");
  const searchEl = $("#g3dQ");
  const resultsEl = $("#g3dResults");
  const liveEl = $("#g3dLive");

  /* ---------- Small helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const rad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const backOut = (k) => {
    const c = 1.70158;
    return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
  };
  const say = (text) => {
    if (!liveEl) return;
    liveEl.textContent = "";
    setTimeout(() => {
      liveEl.textContent = text;
    }, 40);
  };

  /* ---------- The offices as a tree ---------- */
  const NODES = [...T.NODES, X.VOTERS];
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const kidsMap = new Map();
  T.NODES.forEach((n) => {
    if (!n.parent) return;
    if (!kidsMap.has(n.parent)) kidsMap.set(n.parent, []);
    kidsMap.get(n.parent).push(n);
  });
  const kids = (id) => kidsMap.get(id) || [];
  const ORDER = [];
  const DEPTH = new Map();
  (function walk(n, d) {
    ORDER.push(n);
    DEPTH.set(n.id, d);
    kids(n.id).forEach((k) => walk(k, d + 1));
  })(byId.get("constitution"), 0);
  ORDER.push(X.VOTERS);
  DEPTH.set("voters", 0);
  const ancestors = (n) => {
    const out = [];
    let p = n.parent && byId.get(n.parent);
    while (p) {
      out.unshift(p);
      p = p.parent && byId.get(p.parent);
    }
    return out;
  };
  const SHORT = {
    constitution: "Constitution of India",
    checks: "Independent checks",
    courts: "Supreme Court & High Courts",
    cag: "Auditor General (CAG)",
    eci: "Election Commission",
    "union-com": "PM & Council of Ministers",
    "mos-ic": "MoS (Independent Charge)",
    mos: "Ministers of State",
    "union-ministries": "Ministries & departments",
    "u-secretary": "Secretary",
    "u-as": "Addl. / Special Secretary",
    "u-director": "Director / Deputy Secretary",
    "u-so": "Section officers & staff",
    "u-offices": "Attached & field offices",
    "state-legislature": "State Legislature",
    assembly: "Legislative Assembly",
    council: "Legislative Council",
    "state-com": "CM & Council of Ministers",
    "state-cabinet": "State Cabinet Ministers",
    "state-mos": "State Ministers of State",
    "state-admin": "State departments",
    "s-secretary": "Principal / Addl. Chief Secretary",
    "s-hod": "Commissioner / Director",
    "s-regional": "Regional & district offices",
    "s-field": "Field officers & staff",
    district: "District administration",
    dm: "District Magistrate / Collector",
    "district-officers": "District department officers",
    sp: "SP / Commissioner of Police",
    subdivision: "Sub-division, taluk & block",
    sdm: "Sub-Divisional Magistrate",
    tehsildar: "Tahsildar",
    bdo: "Block Development Officer",
    frontline: "Frontline public servants",
    rural: "Rural: Panchayats",
    "gram-panchayat": "Gram Panchayat",
    sarpanch: "Sarpanch / Pradhan",
    "block-panchayat": "Panchayat Samiti",
    "zilla-parishad": "Zilla Parishad",
    urban: "Urban: Municipalities",
    "municipal-bodies": "Municipal bodies",
    mayor: "Mayor / Chairperson",
    councillors: "Ward councillors",
    "municipal-commissioner": "Municipal Commissioner",
    "municipal-staff": "Municipal staff",
    "local-commissions": "State Election & Finance Commissions",
    voters: "Voters (you)"
  };
  const name3 = (n) => SHORT[n.id] || n.title.split(" / ")[0].replace(/ \(.*\)$/, "").replace(/ of India$/, "");
  const KIND = (n) => T.KINDS[n.kind] || T.KINDS.group;
  const iconSvg = (id, cls = "g3d-ic") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[X.ICON_OF[id]] || ICONS["file-text"] || ""}"/></svg>`;
  const LEVEL_LABEL = (n) => (n.id === "voters" ? "The people" : (T.LEVELS[n.level] || {}).label || "");
  const VARIES_LINE = "Structure and title may vary by state.";
  const variesBadge = (n) => (n.level === "union" ? "Varies by ministry" : "Varies by state");
  const variesLead = (n) => (n.level === "union" ? "Varies by ministry." : VARIES_LINE);
  const variesBody = (n) => {
    if (!n.varies) return "";
    if (n.level === "union") return n.varies;
    return n.varies.startsWith(VARIES_LINE) ? n.varies.slice(VARIES_LINE.length).trim() : n.varies;
  };
  const LINKS = X.LINKS.filter((l) => byId.has(l.from) && byId.has(l.to));
  const linkById = new Map(LINKS.map((l) => [l.id, l]));
  const linksOf = (id) => LINKS.filter((l) => l.from === id || l.to === id);

  /* ---------- Study status, shared with the guide ---------- */
  const KEY = { store: "dd-edu-govtree-v1", log: "dd-edu-daily-log-v1", streak: "dd-edu-streak-v2", profiles: "dd-profiles-v1", active: "dd-profile-active-v1", unlocked: "dd-profile-unlocked", theme: "dd-theme" };
  const STATUS = { study: { label: "To study", icon: "○" }, learning: { label: "Learning", icon: "◐" }, revised: { label: "Revised", icon: "✓" } };
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const readJSON = (k, fallback) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || "null");
      return v && typeof v === "object" ? v : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (_) {}
  };
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const activeProfile = () => {
    try {
      const id = localStorage.getItem(KEY.active);
      const list = JSON.parse(localStorage.getItem(KEY.profiles) || "[]");
      return Array.isArray(list) ? list.find((x) => x && x.id === id) || null : null;
    } catch (_) {
      return null;
    }
  };
  const locked = () => {
    const p = activeProfile();
    try {
      return Boolean(p && p.pinHash && sessionStorage.getItem(KEY.unlocked) !== p.id);
    } catch (_) {
      return false;
    }
  };
  const loadStore = () => {
    const s = readJSON(KEY.store, null);
    if (!s || s.v !== 1) return { v: 1, status: {}, quiz: {}, trace: {} };
    return { v: 1, status: obj(s.status), quiz: obj(s.quiz), trace: obj(s.trace) };
  };
  const statusOf = (id) => loadStore().status[id] || "";
  function setStatus(id, st) {
    if (locked()) return false;
    const s = loadStore();
    if (st) s.status[id] = st;
    else delete s.status[id];
    save(KEY.store, s);
    window.dispatchEvent(new Event("dd-study-change"));
    return true;
  }
  function earn(action) {
    if (locked()) return;
    const st = readJSON(KEY.streak, null);
    const alive = st && (st.last === dayKey() || st.last === dayKey(-1)) ? st : { count: 0, last: "" };
    if (alive.last !== dayKey()) save(KEY.streak, { ...alive, count: (alive.count || 0) + 1, last: dayKey() });
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const today = typeof log[k] === "number" ? { earlier: log[k] } : obj(log[k]);
    today[action] = 1;
    log[k] = today;
    save(KEY.log, log);
    window.dispatchEvent(new Event("dd-study-change"));
  }
  const saveNote = () => {
    if (locked()) return `<strong>Not saved:</strong> this study profile is locked with a PIN. <a href="dashboard.html">Unlock it on the dashboard</a> to save.`;
    const p = activeProfile();
    return p && p.name ? `Saved in this browser for <strong>${esc(p.name)}</strong>, and shown in the guide too.` : `Saved in this browser, and shown in the guide too.`;
  };

  /* ---------- Where everything sits ---------- */
  const TIERS = {
    union: { y: 7.5, n: 1, name: "Union", tag: "National laws, budget and policy" },
    state: { y: 2.5, n: 2, name: "State", tag: "State laws, police and public services" },
    district: { y: -2.5, n: 3, name: "District", tag: "Coordinates and delivers on the ground" },
    local: { y: -7.5, n: 4, name: "Local", tag: "Panchayats and municipalities" }
  };
  const BR = ["union", "state", "district", "local"];
  const CROWN_Y = 13.3;
  const CHECK_Y = 11.6;
  const CHECK_R = 2.6;
  const R1 = 4.6;
  const R2 = 8.4;
  const FLOOR_R = 9.6;
  const GAP = 0.72;
  const ARC = [-118, 118];
  const CHECK_ANG = { courts: -55, cag: 0, eci: 55 };
  const VOTERS_Y = TIERS.local.y - 3.2;
  const GROUND_Y = VOTERS_Y - 0.55;
  const polar = (a, r, y) => ({ x: r * Math.sin(rad(a)), y, z: r * Math.cos(rad(a)) });

  const REC = new Map();
  const put = (id, o) => REC.set(id, { id, n: byId.get(id), ...o });
  put("constitution", { p: { x: 0, y: CROWN_Y, z: 0 }, a: 0, tier: "core", role: "crown", scale: 1 });
  put("checks", { p: polar(0, CHECK_R, CHECK_Y), a: 0, tier: "core", role: "checks", scale: 1 });
  kids("checks").forEach((n, i) => {
    const a = CHECK_ANG[n.id] ?? -55 + i * 55;
    put(n.id, { p: polar(a, CHECK_R, CHECK_Y), a, tier: "core", role: "check", scale: 0.9 });
  });
  BR.forEach((b) => {
    const y = TIERS[b].y;
    put(b, { p: polar(0, FLOOR_R + 0.08, y - 0.12), a: 0, tier: b, role: "floor", scale: 1 });
    const l1 = kids(b);
    const w = l1.map((n) => (n.ladder ? 1.6 : Math.max(1, kids(n.id).length * 0.9)));
    const per = (ARC[1] - ARC[0]) / w.reduce((s, x) => s + x, 0);
    let a0 = ARC[0];
    l1.forEach((n, i) => {
      const span = w[i] * per;
      const c = a0 + span / 2;
      put(n.id, { p: polar(c, R1, y + 0.62), a: c, tier: b, role: "l1", scale: 1 });
      const ks = kids(n.id);
      if (n.ladder) {
        ks.forEach((k, j) => put(k.id, { p: polar(c, R2, y + 0.55 + (ks.length - 1 - j) * GAP), a: c, tier: b, role: "rung", scale: 0.66, rank: j + 1 }));
      } else {
        const step = span / Math.max(1, ks.length);
        ks.forEach((k, j) => {
          const a = a0 + step * (j + 0.5);
          put(k.id, { p: polar(a, R2, y + 0.5), a, tier: b, role: "l2", scale: 0.8 });
        });
      }
      a0 += span;
    });
  });
  put("voters", { p: { x: 0, y: VOTERS_Y, z: 0 }, a: 0, tier: "people", role: "voters", scale: 1 });

  /* ---------- What the reader is doing ---------- */
  const S = {
    mode: "explore",
    lens: null,
    selected: null,
    hovered: null,
    focused: null,
    hoverLink: null,
    focusLink: null,
    focus: "whole",
    q: "",
    hits: null,
    interacted: false,
    built: false,
    ready: false
  };
  const isLens = () => S.mode === "elects" || S.mode === "appoints" || S.mode === "answers";

  /* ---------- Page chrome that works without WebGL ---------- */
  function setTheme(t) {
    docEl.setAttribute("data-theme", t);
    try {
      localStorage.setItem(KEY.theme, t);
    } catch (_) {}
    paintThemeBtn();
  }
  function paintThemeBtn() {
    if (!themeBtn) return;
    const dark = docEl.getAttribute("data-theme") === "dark";
    themeBtn.querySelector("[data-theme-label]").textContent = dark ? "Light" : "Dark";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => setTheme(docEl.getAttribute("data-theme") === "dark" ? "light" : "dark"));
    paintThemeBtn();
  }
  function setHelp(open) {
    if (!helpEl || !helpBtn) return;
    helpEl.hidden = !open;
    helpBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      const h = helpEl.querySelector("h2");
      if (h) h.focus();
    }
  }
  if (helpBtn) helpBtn.addEventListener("click", () => setHelp(helpEl.hidden));
  if (helpEl) {
    helpEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-help-close]")) {
        setHelp(false);
        helpBtn.focus();
      }
    });
    helpEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setHelp(false);
        helpBtn.focus();
      }
    });
    /* The legend is built from the data, so it always matches the model */
    const legend = helpEl.querySelector("[data-legend]");
    if (legend) {
      legend.innerHTML = `
        <li><span class="g3d-key g3d-key--gold" aria-hidden="true"></span><span><strong>Gold pillar and book:</strong> the Constitution. Every level works under it.</span></li>
        <li><span class="g3d-key g3d-key--floor" aria-hidden="true"></span><span><strong>Glass floors,</strong> top to bottom: 1 Union, 2 State, 3 District, 4 Local.</span></li>
        <li><span class="g3d-key g3d-key--dash" aria-hidden="true"></span><span><strong>Dashed floor and lines (District):</strong> offices that work alongside and coordinate, not one chain of command.</span></li>
        ${Object.entries(T.KINDS)
          .filter(([k]) => k !== "framework")
          .map(([k, K]) => `<li><span class="g3d-kind g3d-kind--${k}" aria-hidden="true">${K.icon}</span><span><strong>${esc(K.label)}</strong></span></li>`)
          .join("")}
        <li><span class="g3d-key g3d-key--badge" aria-hidden="true">${iconSvg("sp")}</span><span><strong>Icon badge:</strong> what the office does, such as a shield for the police.</span></li>
        <li><span class="g3d-key g3d-key--arc g3d-key--elects" aria-hidden="true"></span><span><strong>Green arrows:</strong> who elects whom.</span></li>
        <li><span class="g3d-key g3d-key--arc g3d-key--appoints" aria-hidden="true"></span><span><strong>Blue arrows:</strong> who appoints whom.</span></li>
        <li><span class="g3d-key g3d-key--arc g3d-key--answers" aria-hidden="true"></span><span><strong>Rose arrows:</strong> who answers to whom.</span></li>
        <li><span class="g3d-key g3d-key--ring" aria-hidden="true"></span><span><strong>Coloured ring under an office:</strong> your study status (To study, Learning, Revised).</span></li>`;
    }
    const checked = helpEl.querySelector("[data-checked]");
    if (checked) checked.textContent = T.CHECKED || "";
  }

  /* ---------- Search ---------- */
  const norm = (s) => String(s || "").toLowerCase();
  function searchHits(qs) {
    const words = norm(qs).split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    const out = [];
    ORDER.forEach((n) => {
      const hay = norm(`${n.title} ${SHORT[n.id] || ""} ${n.aka || ""} ${n.short || ""}`);
      const deep = norm(`${n.what || ""} ${(n.does || []).join(" ")}`);
      if (words.every((w) => hay.includes(w))) out.push({ n, s: 2 });
      else if (words.every((w) => hay.includes(w) || deep.includes(w))) out.push({ n, s: 1 });
    });
    return out.sort((a, b) => b.s - a.s);
  }
  let resultIdx = -1;
  function renderResults() {
    const res = searchHits(S.q);
    S.hits = res ? new Set(res.map((r) => r.n.id)) : null;
    if (!resultsEl) return;
    if (!res) {
      resultsEl.hidden = true;
      searchEl.setAttribute("aria-expanded", "false");
      resultsEl.innerHTML = "";
      return;
    }
    const top = res.slice(0, 8);
    resultIdx = -1;
    resultsEl.innerHTML = top.length
      ? top.map((r, i) => `<li role="option" id="g3dOpt${i}" class="g3d-opt" data-id="${r.n.id}" aria-selected="false">${iconSvg(r.n.id)}<span><strong>${esc(name3(r.n))}</strong><span class="g3d-opt__s">${esc(LEVEL_LABEL(r.n))}</span></span></li>`).join("")
      : `<li class="g3d-opt g3d-opt--none" role="option" aria-disabled="true">No office matches “${esc(S.q)}”</li>`;
    resultsEl.hidden = false;
    searchEl.setAttribute("aria-expanded", "true");
    say(top.length ? `${res.length} ${res.length === 1 ? "office matches" : "offices match"}. Use the arrow keys to choose.` : "No office matches.");
  }
  function moveResult(d) {
    const opts = [...resultsEl.querySelectorAll(".g3d-opt[data-id]")];
    if (!opts.length) return;
    resultIdx = (resultIdx + d + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute("aria-selected", String(i === resultIdx)));
    searchEl.setAttribute("aria-activedescendant", opts[resultIdx].id);
  }
  function chooseResult(id) {
    resultsEl.hidden = true;
    searchEl.setAttribute("aria-expanded", "false");
    searchEl.removeAttribute("aria-activedescendant");
    if (api) api.pick(id);
  }
  if (searchEl) {
    let qTimer = 0;
    searchEl.addEventListener("input", () => {
      S.q = searchEl.value.trim();
      renderResults();
      clearTimeout(qTimer);
      qTimer = setTimeout(() => api && api.onSearch(), 120);
    });
    searchEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (resultsEl.hidden) renderResults();
        moveResult(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveResult(-1);
      } else if (e.key === "Enter") {
        const opts = [...resultsEl.querySelectorAll(".g3d-opt[data-id]")];
        const o = opts[resultIdx] || opts[0];
        if (o) {
          e.preventDefault();
          chooseResult(o.dataset.id);
        }
      } else if (e.key === "Escape") {
        if (!resultsEl.hidden) {
          e.stopPropagation();
          resultsEl.hidden = true;
          searchEl.setAttribute("aria-expanded", "false");
        } else if (searchEl.value) {
          e.stopPropagation();
          searchEl.value = "";
          S.q = "";
          renderResults();
          if (api) api.onSearch();
        }
      }
    });
    resultsEl.addEventListener("mousedown", (e) => e.preventDefault());
    resultsEl.addEventListener("click", (e) => {
      const o = e.target.closest(".g3d-opt[data-id]");
      if (o) chooseResult(o.dataset.id);
    });
    searchEl.addEventListener("blur", () => {
      setTimeout(() => {
        if (document.activeElement !== searchEl) {
          resultsEl.hidden = true;
          searchEl.setAttribute("aria-expanded", "false");
        }
      }, 150);
    });
  }

  /* ---------- Loading three.js ---------- */
  let api = null;
  function fail(why) {
    window.DD_G3D_FAILED = true;
    docEl.classList.add("g3d-nogl");
    if (msgEl) {
      msgEl.hidden = false;
      msgEl.innerHTML = `<div class="g3d-msg__card"><h2>${why === "webgl" ? "This browser cannot show the 3D model" : "The 3D model could not load"}</h2><p>${
        why === "webgl" ? "It needs WebGL 2, which is turned off or not available here." : "Check your connection and reload the page."
      } Everything in the model is also in the guide, as a list you can expand.</p><p><a class="g3d-btn g3d-btn--primary" href="how-india-is-governed.html#tree">Open the guide</a></p><p class="g3d-msg__note"><strong>Educational overview, not legal advice.</strong> Structure and title may vary by state.</p></div>`;
    }
  }
  /* Checking for the WebGL 2 API is free; the renderer below reports if a context can't be made */
  if (typeof WebGL2RenderingContext === "undefined") {
    fail("webgl");
    return;
  }
  const loadStep = (text) => {
    const p = msgEl && msgEl.querySelector("[data-load-step]");
    if (p) p.textContent = text;
  };
  /* Wait for the page to be drawn before the heavy 3D work starts */
  const painted = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  import(new URL(`../vendor/three/three-gov.min.js?v=${V}`, import.meta.url).href)
    .then(async (THREE) => {
      await painted();
      loadStep("Building the model…");
      await painted();
      api = await build(THREE);
      if (!api) return;
      S.built = true;
      if (msgEl) msgEl.hidden = true;
      docEl.classList.add("g3d-ready");
    })
    .catch((err) => {
      console.error(err);
      fail("load");
    });

  /* ======================================================================
     The scene
     ====================================================================== */
  async function build(THREE) {
    const { Vector3, Vector2, Color } = THREE;
    const UP = new Vector3(0, 1, 0);
    const v3 = (p) => new Vector3(p.x, p.y, p.z);
    const small = coarse() || Math.min(window.innerWidth, window.innerHeight) < 700;
    const forceHQ = /[?&]hq=1\b/.test(location.search);
    const Q = { pr: Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2), low: false };

    /* Make the canvas and its WebGL 2 context here and hand both to three.js:
       a browser that can't make one gets the fallback card, without errors in the console */
    const glCanvas = document.createElement("canvas");
    let gl = null;
    try {
      gl = glCanvas.getContext("webgl2", { alpha: false, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
    } catch (err) {
      gl = null;
    }
    if (!gl) {
      fail("webgl");
      return null;
    }
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, context: gl, antialias: true, powerPreference: "high-performance", stencil: false });
    } catch (err) {
      fail("webgl");
      return null;
    }
    /* Checking each shader for errors makes the browser wait for it; the shaders here are fixed and tested */
    renderer.debug.checkShaderErrors = false;
    renderer.setPixelRatio(Q.pr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    const canvas = renderer.domElement;
    canvas.className = "g3d-gl";
    canvas.setAttribute("aria-hidden", "true");
    canvasHost.appendChild(canvas);

    const scene = new THREE.Scene();
    const world = new THREE.Group();
    scene.add(world);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4;
    controls.maxDistance = 110;
    controls.minPolarAngle = rad(6);
    controls.maxPolarAngle = rad(104);
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.9;
    canvas.style.touchAction = "none";
    window.addEventListener("scroll", () => {
      if (window.scrollY || window.scrollX) window.scrollTo(0, 0);
    });
    stage.addEventListener("scroll", () => {
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
    });

    /* Reflections from a soft studio room */
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pmrem.dispose();


    /* ---------- Colours ---------- */
    const PAL = {
      dark: {
        bg0: "#13214a", bg1: "#050811", fog: 0x060a16,
        const: 0xa78bfa, elected: 0x34d399, appointed: 0x60a5fa, citizens: 0xfbbf24, group: 0x9fb2cc,
        badge: { const: "#6d28d9", elected: "#047857", appointed: "#1d4ed8", citizens: "#b45309", group: "#475569" },
        gold: 0xe7b54a, pages: 0xfff2d6, floor: 0x15203a, floorOp: 0.46, rim: [0.55, 0.78, 1.5], link: 0x56658a, accent: 0x7aa2ff,
        sel: [0.7, 0.9, 2.4], elects: [0.25, 1.35, 0.85], appoints: [0.45, 0.8, 1.7], answers: [1.6, 0.45, 0.62], orb: [2.6, 1.6, 0.35],
        ring: "rgba(160,190,255,0.20)", ringSoft: "rgba(160,190,255,0.08)", pool: "rgba(90,130,255,0.22)",
        hemiSky: 0xa8bcff, hemiGround: 0x0a0f1d, hemi: 0.6, key: 2.3, back: 1.4, backColor: 0x6d8dff, exposure: 1.0,
        shadow: 0.55, env: 0.75, revised: 0x4ade80, learning: 0xfbbf24, study: 0x7aa2ff
      },
      light: {
        bg0: "#ffffff", bg1: "#d5dfee", fog: 0xe3eaf5,
        const: 0x7c3aed, elected: 0x059669, appointed: 0x2563eb, citizens: 0xd97706, group: 0x64748b,
        badge: { const: "#6d28d9", elected: "#047857", appointed: "#1d4ed8", citizens: "#b45309", group: "#475569" },
        gold: 0xc8961e, pages: 0xfffaf0, floor: 0xd6e0ef, floorOp: 0.5, rim: [0.32, 0.46, 0.95], link: 0x94a3b8, accent: 0x1d4ed8,
        sel: [0.2, 0.4, 1.5], elects: [0.02, 0.6, 0.4], appoints: [0.12, 0.3, 1.1], answers: [0.95, 0.1, 0.28], orb: [0.95, 0.32, 0.0],
        ring: "rgba(30,41,59,0.28)", ringSoft: "rgba(30,41,59,0.1)", pool: "rgba(37,99,235,0.12)",
        hemiSky: 0xffffff, hemiGround: 0x9aa8bd, hemi: 0.75, key: 1.55, back: 0.45, backColor: 0xdbe6ff, exposure: 1.0,
        shadow: 0.26, env: 0.55, revised: 0x16a34a, learning: 0xd97706, study: 0x2563eb
      }
    };
    const dark = () => docEl.getAttribute("data-theme") === "dark";
    const pal = () => (dark() ? PAL.dark : PAL.light);
    const hdr = (m, rgb) => m.color.setRGB(rgb[0], rgb[1], rgb[2]);

    /* ---------- Lights ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcccccc, 1);
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(11, 28, 15);
    const back = new THREE.DirectionalLight(0xffffff, 1);
    back.position.set(-12, 9, -16);
    scene.add(hemi, key, back);

    /* ---------- Textures drawn on canvases ---------- */
    const canvasTex = (w, h, draw) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const bgTex = () =>
      canvasTex(16, 512, (g, w, h) => {
        const P = pal();
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, P.bg1);
        gr.addColorStop(0.42, P.bg0);
        gr.addColorStop(1, P.bg1);
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      });
    const glowTex = canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.3, "rgba(255,255,255,0.45)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    const blobTex = canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(0,0,0,1)");
      r.addColorStop(0.4, "rgba(0,0,0,0.6)");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    const floorTex = (dashed) =>
      canvasTex(1024, 1024, (g) => {
        const P = pal();
        const c = 512;
        const k = 512 / FLOOR_R;
        const fill = g.createRadialGradient(c, c, 0, c, c, c);
        fill.addColorStop(0, P.ringSoft);
        fill.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = fill;
        g.fillRect(0, 0, 1024, 1024);
        g.strokeStyle = P.ring;
        g.lineWidth = 3;
        [R1, R2].forEach((r, i) => {
          g.setLineDash(i ? [10, 14] : [4, 10]);
          g.beginPath();
          g.arc(c, c, r * k, 0, Math.PI * 2);
          g.stroke();
        });
        g.setLineDash(dashed ? [22, 16] : []);
        g.lineWidth = 6;
        g.beginPath();
        g.arc(c, c, (FLOOR_R - 0.35) * k, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
        g.lineWidth = 2;
        g.strokeStyle = P.ringSoft;
        for (let a = 0; a < 360; a += 10) {
          const s = rad(a);
          g.beginPath();
          g.moveTo(c + Math.sin(s) * (FLOOR_R - 0.75) * k, c + Math.cos(s) * (FLOOR_R - 0.75) * k);
          g.lineTo(c + Math.sin(s) * (FLOOR_R - 0.5) * k, c + Math.cos(s) * (FLOOR_R - 0.5) * k);
          g.stroke();
        }
      });
    const poolTex = () =>
      canvasTex(512, 512, (g) => {
        const r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
        r.addColorStop(0, pal().pool);
        r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 512, 512);
      });
    const badgeCache = new Map();
    function badgeTex(id, kind) {
      const k = `${id}|${dark() ? "d" : "l"}`;
      if (badgeCache.has(k)) return badgeCache.get(k);
      const t = canvasTex(128, 128, (g) => {
        const P = pal();
        g.beginPath();
        g.arc(64, 64, 56, 0, Math.PI * 2);
        g.fillStyle = P.badge[kind] || P.badge.group;
        g.fill();
        g.lineWidth = 7;
        g.strokeStyle = "rgba(255,255,255,0.92)";
        g.stroke();
        const d = ICONS[X.ICON_OF[id]] || ICONS["file-text"];
        if (d) {
          g.save();
          g.translate(64 - 33, 64 - 33);
          g.scale(2.75, 2.75);
          g.strokeStyle = "#ffffff";
          g.lineWidth = 2.1;
          g.lineCap = "round";
          g.lineJoin = "round";
          g.stroke(new Path2D(d));
          g.restore();
        }
      });
      badgeCache.set(k, t);
      return t;
    }

    /* ---------- Materials ---------- */
    const KINDS = ["const", "elected", "appointed", "citizens", "group"];
    const M = {};
    KINDS.forEach((k) => {
      const glass = k === "group";
      const phys = (o) => new THREE.MeshStandardMaterial({ roughness: glass ? 0.06 : 0.24, metalness: 0.04, transparent: glass, opacity: glass ? 0.36 : 1, depthWrite: !glass, ...o });
      M[k] = {
        base: phys({}),
        hi: phys({ emissiveIntensity: 0.55, opacity: glass ? 0.55 : 1 }),
        dim: phys({ transparent: true, opacity: 0.16, depthWrite: false }),
        ghost: phys({ transparent: true, opacity: 0.06, depthWrite: false }),
        edge: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.9 }),
        edgeDim: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.12 })
      };
    });
    const MAT = {
      gold: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.24, emissiveIntensity: 0.06 }),
      goldHi: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.2, emissiveIntensity: 1.1 }),
      pages: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
      floor: new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.18, metalness: 0, depthWrite: false, side: THREE.DoubleSide }),
      floorDim: new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.18, depthWrite: false, side: THREE.DoubleSide }),
      floorGhost: new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.18, depthWrite: false, side: THREE.DoubleSide }),
      top: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
      topDash: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
      topGhost: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.15 }),
      blob: new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, depthWrite: false }),
      rim: new THREE.MeshBasicMaterial({}),
      rimHi: new THREE.MeshBasicMaterial({}),
      rimGhost: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.15 }),
      link: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.2 }),
      linkHi: new THREE.MeshBasicMaterial({}),
      linkDim: new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.18, depthWrite: false }),
      linkGhost: new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.05, depthWrite: false }),
      ring: new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.3, emissiveIntensity: 0.25 }),
      ringHi: new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.3, emissiveIntensity: 1.2 }),
      pulse: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      sel: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
      /* Drawn after the glass floors (see the crowd), so the floor above doesn't tint them */
      people: new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true }),
      peopleHi: new THREE.MeshStandardMaterial({ roughness: 0.3, emissiveIntensity: 0.6, transparent: true }),
      peopleDim: new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.2, depthWrite: false }),
      pool: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
      glow: new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      orb: new THREE.MeshBasicMaterial({}),
      orbGlow: new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      trail: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 }),
      arc: {},
      arcDim: {},
      dot: {},
      st: { revised: new THREE.MeshBasicMaterial({}), learning: new THREE.MeshBasicMaterial({}), study: new THREE.MeshBasicMaterial({}) }
    };
    ["elects", "appoints", "answers"].forEach((t) => {
      MAT.arc[t] = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
      MAT.arcDim[t] = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false });
      MAT.dot[t] = new THREE.MeshBasicMaterial({});
    });

    let floorTop = null;
    let floorTopDash = null;
    function applyTheme() {
      const P = pal();
      scene.background && scene.background.dispose && scene.background.dispose();
      scene.background = bgTex();
      scene.fog = new THREE.Fog(P.fog, 120, 260);
      renderer.toneMappingExposure = P.exposure;
      hemi.color.set(P.hemiSky);
      hemi.groundColor.set(P.hemiGround);
      hemi.intensity = P.hemi;
      key.intensity = P.key;
      back.intensity = P.back;
      back.color.set(P.backColor);
      KINDS.forEach((k) => {
        const c = new Color(P[k]);
        ["base", "hi", "dim", "ghost"].forEach((s) => {
          M[k][s].color.copy(c);
          M[k][s].envMapIntensity = P.env;
        });
        M[k].hi.emissive.copy(c);
        M[k].edge.color.copy(c);
        M[k].edgeDim.color.copy(c);
      });
      MAT.gold.color.set(P.gold);
      MAT.gold.emissive.set(P.gold);
      MAT.goldHi.color.set(P.gold);
      MAT.goldHi.emissive.set(P.gold);
      MAT.pages.color.set(P.pages);
      [MAT.floor, MAT.floorDim, MAT.floorGhost].forEach((m) => {
        m.color.set(P.floor);
        m.envMapIntensity = dark() ? 0.22 : 0.7;
      });
      MAT.floor.opacity = P.floorOp;
      MAT.floorDim.opacity = P.floorOp * 0.45;
      MAT.floorGhost.opacity = P.floorOp * 0.12;
      if (floorTop) floorTop.dispose();
      if (floorTopDash) floorTopDash.dispose();
      floorTop = floorTex(false);
      floorTopDash = floorTex(true);
      MAT.top.map = floorTop;
      MAT.topGhost.map = floorTop;
      MAT.topDash.map = floorTopDash;
      [MAT.top, MAT.topGhost, MAT.topDash].forEach((m) => (m.needsUpdate = true));
      MAT.blob.opacity = P.shadow;
      hdr(MAT.rim, P.rim);
      hdr(MAT.rimGhost, P.rim);
      hdr(MAT.rimHi, P.sel);
      MAT.link.color.set(P.link);
      MAT.linkDim.color.set(P.link);
      MAT.linkGhost.color.set(P.link);
      hdr(MAT.linkHi, P.sel);
      MAT.ring.color.set(P.const);
      MAT.ring.emissive.set(P.const);
      MAT.ringHi.color.set(P.const);
      MAT.ringHi.emissive.set(P.const);
      MAT.pulse.color.set(P.gold).multiplyScalar(dark() ? 2.4 : 1.3);
      hdr(MAT.sel, P.sel);
      [MAT.people, MAT.peopleHi, MAT.peopleDim].forEach((m) => m.color.set(P.citizens));
      MAT.peopleHi.emissive.set(P.citizens);
      /* A little light of their own keeps the voters warm in the dark theme */
      MAT.people.emissive.set(P.citizens);
      MAT.people.emissiveIntensity = dark() ? 0.35 : 0.1;
      if (MAT.pool.map) MAT.pool.map.dispose();
      MAT.pool.map = poolTex();
      MAT.pool.needsUpdate = true;
      MAT.glow.color.set(P.gold).multiplyScalar(dark() ? 1.2 : 0.7);
      hdr(MAT.orb, P.orb);
      MAT.orbGlow.color.setRGB(P.orb[0] * 0.6, P.orb[1] * 0.6, P.orb[2] * 0.6);
      hdr(MAT.trail, P.orb);
      ["elects", "appoints", "answers"].forEach((t) => {
        hdr(MAT.arc[t], P[t]);
        hdr(MAT.arcDim[t], P[t]);
        MAT.dot[t].color.setRGB(P[t][0] * 2.2, P[t][1] * 2.2, P[t][2] * 2.2);
      });
      Object.keys(MAT.st).forEach((k) => MAT.st[k].color.set(P[k]).multiplyScalar(dark() ? 1.6 : 1));
      REC.forEach((r) => {
        if (r.badge) {
          r.badge.material.map = badgeTex(r.id, r.kind);
          r.badge.material.needsUpdate = true;
        }
      });
      TWINS.forEach((c, m) => c.copy(m));
      paint();
      dirty();
    }

    /* ---------- Geometry ---------- */
    const GEO = {
      const: new THREE.OctahedronGeometry(0.46, 0),
      elected: new THREE.SphereGeometry(0.37, 40, 24),
      appointed: new THREE.RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.1),
      citizens: new THREE.ConeGeometry(0.42, 0.76, 32),
      group: new THREE.RoundedBoxGeometry(0.82, 0.82, 0.82, 4, 0.12),
      rod: new THREE.CylinderGeometry(1, 1, 1, 12, 1, true),
      halo: new THREE.TorusGeometry(0.62, 0.045, 10, 56),
      sel: new THREE.TorusGeometry(0.86, 0.05, 10, 72),
      blob: new THREE.CircleGeometry(1, 40)
    };
    const BLOBS = [];
    function blob(parent, x, z, r, tier, id) {
      const b = new THREE.Mesh(GEO.blob, MAT.blob);
      b.rotation.x = -Math.PI / 2;
      b.position.set(x, 0.02, z);
      b.scale.setScalar(r);
      b.renderOrder = -1;
      parent.add(b);
      BLOBS.push({ b, tier, id });
      return b;
    }
    const EDGES = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.84, 0.84, 0.84));

    const pick = [];
    const LINES = [];
    const SPINE = [];
    const FLOORS = new Map();

    function rodMesh(a, b, r, mat) {
      const dir = new Vector3().subVectors(b, a);
      const len = dir.length();
      const m = new THREE.Mesh(GEO.rod, mat);
      m.scale.set(r, len, r);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(UP, dir.normalize());
      m.userData.r = r;
      return m;
    }
    /* Many copies of one shape drawn in a single call: dashed lines, the dashed rim, the crowd */
    const dummy = new THREE.Group();
    /* An instanced object needs its own copy of a material: sharing one with ordinary meshes makes
       three.js rebuild the shader settings every time it switches between them */
    const TWINS = new Map();
    const twin = (m) => {
      let c = TWINS.get(m);
      if (!c) {
        c = m.clone();
        TWINS.set(m, c);
      }
      return c;
    };
    const matFor = (mesh, m) => (mesh.isInstancedMesh ? twin(m) : m);
    function setDash(im, r) {
      im.userData.segs.forEach(([p, q], i) => {
        const dir = new Vector3().subVectors(q, p);
        const len = dir.length();
        dummy.position.copy(p).addScaledVector(dir, 0.5);
        dummy.quaternion.setFromUnitVectors(UP, dir.normalize());
        dummy.scale.set(r, len, r);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
    }
    function dashMesh(a, b, r) {
      const n = Math.max(2, Math.round(a.distanceTo(b) / 0.34));
      const im = new THREE.InstancedMesh(GEO.rod, twin(MAT.link), n);
      im.userData.r = r;
      im.userData.segs = [];
      for (let i = 0; i < n; i++) {
        const t0 = i / n;
        im.userData.segs.push([a.clone().lerp(b, t0), a.clone().lerp(b, t0 + 0.58 / n)]);
      }
      setDash(im, r);
      return im;
    }
    /* A structure line; a and b are in the parent group's space */
    function line(parent, to, a, b, { dashed = false, r = 0.026 } = {}) {
      const meshes = [];
      if (!dashed) meshes.push(rodMesh(a, b, r, MAT.link));
      else meshes.push(dashMesh(a, b, r));
      meshes.forEach((m) => parent.add(m));
      LINES.push({ to, meshes, state: "base" });
    }

    /* ---------- The Constitution: a gold book on a gold pillar ---------- */
    const crown = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.RoundedBoxGeometry(2.1, 0.36, 1.5, 4, 0.08), MAT.gold);
    const pagesM = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 1.36), MAT.pages);
    pagesM.position.y = 0.24;
    const cover2 = new THREE.Mesh(new THREE.RoundedBoxGeometry(2.1, 0.12, 1.5, 3, 0.05), MAT.gold);
    cover2.position.y = 0.36;
    [cover, pagesM, cover2].forEach((m) => {
      m.userData.id = "constitution";

      crown.add(m);
      pick.push(m);
    });
    const crownGlow = new THREE.Sprite(MAT.glow);
    crownGlow.scale.set(6, 6, 1);
    crownGlow.position.y = 0.1;
    crown.add(crownGlow);
    crown.position.set(0, CROWN_Y, 0);
    crown.rotation.y = -0.38;
    world.add(crown);

    /* The pillar, one piece per level so the path to an office can light up */
    const pillar = new THREE.Group();
    pillar.position.y = TIERS.local.y;
    world.add(pillar);
    const hubY = [CROWN_Y - 0.1, ...BR.map((b) => TIERS[b].y)];
    for (let i = 0; i < BR.length; i++) {
      const m = rodMesh(new Vector3(0, hubY[i] - TIERS.local.y, 0), new Vector3(0, hubY[i + 1] - TIERS.local.y, 0), 0.17, MAT.gold);

      pillar.add(m);
      SPINE.push(m);
    }
    /* Rings of light that run down the pillar: the Constitution reaches every level */
    const PULSES = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 40), MAT.pulse);
      m.rotation.x = Math.PI / 2;
      world.add(m);
      return m;
    });

    /* Independent checks: a ring around the pillar */
    const core = new THREE.Group();
    core.position.y = CHECK_Y;
    world.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(CHECK_R, 0.055, 14, 180), MAT.ring);
    ring.rotation.x = Math.PI / 2;
    ring.userData.id = "checks";
    core.add(ring);
    pick.push(ring);
    [45, 135, 225, 315].forEach((a) => {
      const p = polar(a, CHECK_R, 0);
      line(core, "checks", new Vector3(0, 0, 0), v3(p), { r: 0.018 });
    });

    /* Floors grow out of the pillar, each in its own group */
    const TG = new Map();
    BR.forEach((b) => {
      const y = TIERS[b].y;
      const g = new THREE.Group();
      g.position.y = y;
      world.add(g);
      TG.set(b, g);
      const dashed = b === "district";
      const slab = new THREE.Mesh(new THREE.CylinderGeometry(FLOOR_R, FLOOR_R, 0.16, 128), MAT.floor);
      slab.position.y = -0.08;
      slab.renderOrder = -3;
      slab.userData.id = b;
      const top = new THREE.Mesh(new THREE.CircleGeometry(FLOOR_R, 128), dashed ? MAT.topDash : MAT.top);
      top.rotation.x = -Math.PI / 2;
      top.position.y = 0.006;
      top.renderOrder = -2;
      /* The glowing rim: solid, or dashed for the district's coordination layer */
      const rim = new THREE.Group();
      if (!dashed) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(FLOOR_R, 0.045, 8, 240), MAT.rim);
        t.rotation.x = Math.PI / 2;
        rim.add(t);
      } else {
        const n = 64;
        const seg = new THREE.TorusGeometry(FLOOR_R, 0.045, 8, 6, ((Math.PI * 2) / n) * 0.55);
        const im = new THREE.InstancedMesh(seg, twin(MAT.rim), n);
        for (let i = 0; i < n; i++) {
          dummy.position.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.rotation.set(Math.PI / 2, 0, ((Math.PI * 2) / n) * i);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        }
        im.computeBoundingSphere();
        rim.add(im);
      }
      const hub = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 12, 48), MAT.gold);
      hub.rotation.x = Math.PI / 2;
      hub.position.y = 0.05;
      g.add(slab, top, rim, hub);
      pick.push(slab);
      FLOORS.set(b, { slab, top, rim, hub, dashed });
    });

    /* Offices: a shape for the kind, and an icon badge above it */
    const local = (r) => {
      const p = v3(r.p);
      if (r.tier === "core") p.y -= CHECK_Y;
      else if (TIERS[r.tier]) p.y -= TIERS[r.tier].y;
      return p;
    };
    const groupOf = (r) => (r.tier === "core" ? core : TG.get(r.tier));
    function office(r) {
      const n = r.n;
      const kind = KINDS.includes(n.kind) ? n.kind : "group";
      const mesh = new THREE.Mesh(GEO[kind], M[kind].base);
      mesh.position.copy(local(r));
      mesh.scale.setScalar(r.scale);
      mesh.rotation.y = rad(r.a) + (kind === "const" ? Math.PI / 4 : 0);
      mesh.userData.id = r.id;

      if (kind === "group") {
        const e = new THREE.LineSegments(EDGES, M.group.edge);
        mesh.add(e);
        r.edges = e;
      }
      groupOf(r).add(mesh);
      pick.push(mesh);
      r.mesh = mesh;
      if (r.role === "l1" || r.role === "l2") blob(groupOf(r), mesh.position.x, mesh.position.z, 0.66 * r.scale, r.tier, r.id);
      r.kind = kind;
      const bs = r.role === "rung" ? 0.42 : r.role === "l2" ? 0.5 : 0.6;
      const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(r.id, kind), transparent: true, depthWrite: false }));
      badge.scale.set(bs, bs, 1);
      badge.position.copy(mesh.position);
      badge.position.y += 0.46 * r.scale + bs * 0.62;
      if (r.role === "rung") {
        /* Ladder badges sit beside the tower so the steps stay clear */
        const out = new Vector3(Math.sin(rad(r.a)), 0, Math.cos(rad(r.a)));
        badge.position.copy(mesh.position).addScaledVector(out, 0.62);
      }
      badge.userData.id = r.id;
      groupOf(r).add(badge);
      pick.push(badge);
      r.badge = badge;
      r.badgeBase = bs;
      r.top = r.role === "rung" ? 0.32 : 0.46 * r.scale + bs * 1.15;
    }
    REC.forEach((r) => {
      if (["l1", "l2", "rung", "check"].includes(r.role)) office(r);
    });

    /* Lines between offices */
    BR.forEach((b) => {
      const dashed = b === "district";
      const g = TG.get(b);
      kids(b).forEach((n) => {
        const r = REC.get(n.id);
        line(g, n.id, new Vector3(0, 0.06, 0), local(r), { dashed });
        const ks = kids(n.id);
        if (!ks.length) return;
        if (n.ladder) {
          const base = v3(polar(r.a, R2, 0.06));
          blob(g, base.x, base.z, 0.62, b, null);
          line(g, n.id, local(r), base, { dashed, r: 0.022 });
          line(g, n.id, base, local(REC.get(ks[0].id)), { dashed, r: 0.03 });
        } else {
          ks.forEach((k) => line(g, k.id, local(r), local(REC.get(k.id)), { dashed, r: 0.02 }));
        }
      });
    });

    /* The voters at the base, on a soft pool of light */
    const people = new THREE.Group();
    people.position.y = VOTERS_Y;
    world.add(people);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(26, 64), MAT.pool);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = GROUND_Y - VOTERS_Y;
    pool.renderOrder = -4;
    people.add(pool);
    const crowdBlob = blob(people, 0, 0, 2.9, "people", "voters");
    crowdBlob.position.y = GROUND_Y - VOTERS_Y + 0.01;
    const bodyGeo = new THREE.ConeGeometry(0.2, 0.56, 20);
    const headGeo = new THREE.SphereGeometry(0.135, 20, 14);
    const SPOTS = [];
    [
      [1.05, 9],
      [1.9, 14]
    ].forEach(([rr, count], ring_) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring_ * 0.2;
        SPOTS.push([Math.sin(a) * rr, Math.cos(a) * rr]);
      }
    });
    const yb = GROUND_Y - VOTERS_Y + 0.28;
    const bodies = new THREE.InstancedMesh(bodyGeo, MAT.people, SPOTS.length);
    const heads = new THREE.InstancedMesh(headGeo, MAT.people, SPOTS.length);
    SPOTS.forEach(([x, z], i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(x, yb, z);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, yb + 0.4, z);
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
    });
    const PEOPLE_MESH = [bodies, heads];
    PEOPLE_MESH.forEach((m) => {
      m.renderOrder = 6;
      m.computeBoundingSphere();
      m.userData.id = "voters";
      people.add(m);
      pick.push(m);
    });
    REC.get("voters").top = 0.4;
    const VOTERS_AT = new Vector3(0, GROUND_Y + 1.0, 0);

    /* Study-status rings and the selection ring */
    const halos = new Map();
    const selRing = new THREE.Mesh(GEO.sel, MAT.sel);
    selRing.rotation.x = Math.PI / 2;
    selRing.visible = false;
    world.add(selRing);

    /* The scheme's travelling light */
    const orb = new THREE.Group();
    orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 18), MAT.orb));
    const orbGlow = new THREE.Sprite(MAT.orbGlow);
    orbGlow.scale.set(2.4, 2.4, 1);
    orb.add(orbGlow);
    orb.visible = false;
    world.add(orb);

    /* ---------- Relationship arrows ---------- */
    const ARCS = new Map();
    const arcsGroup = new THREE.Group();
    world.add(arcsGroup);
    const anchorOf = (id) => {
      if (id === "voters") return VOTERS_AT.clone();
      const r = REC.get(id);
      return v3(r.p);
    };
    const angleOf = (id, fallback) => (id === "voters" ? fallback : REC.get(id).a);
    function arcCurve(L) {
      return routeCurve(anchorOf(L.from), anchorOf(L.to), L.from, L.to);
    }
    function routeCurve(A, B, fromId, toId) {
      const ra = REC.get(fromId);
      const rb = REC.get(toId);
      const L = { from: fromId, to: toId };
      const sameFloor = ra.tier === rb.tier && Math.abs(A.y - B.y) < 2.2 && ra.tier !== "people";
      if (sameFloor) {
        const mid = A.clone().lerp(B, 0.5);
        const out = new Vector3(mid.x, 0, mid.z);
        if (out.length() < 0.6) out.set(Math.sin(rad(ra.a)), 0, Math.cos(rad(ra.a)));
        out.normalize();
        mid.addScaledVector(out, 0.7).add(new Vector3(0, 1.0 + A.distanceTo(B) * 0.16, 0));
        return new THREE.QuadraticBezierCurve3(A, mid, B);
      }
      /* Between levels: out past the floors' edge, around and up, then in */
      const aA = angleOf(L.from, angleOf(L.to, 0));
      const aB = angleOf(L.to, aA);
      let dA = aB - aA;
      while (dA > 180) dA -= 360;
      while (dA < -180) dA += 360;
      const RO = FLOOR_R + 1.7;
      const pts = [A];
      const yA = A.y + (B.y > A.y ? 0.4 : -0.1);
      const yB = B.y + 0.7;
      const steps = Math.max(2, Math.ceil(Math.abs(dA) / 40) + 1);
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const p = polar(aA + dA * k, RO, yA + (yB - yA) * ease(k));
        pts.push(new Vector3(p.x, p.y, p.z));
      }
      pts.push(B);
      return new THREE.CatmullRomCurve3(pts, false, "centripetal");
    }
    function buildArc(L) {
      if (ARCS.has(L.id)) return ARCS.get(L.id);
      const curve = arcCurve(L);
      const len = curve.getLength();
      const ra = REC.get(L.from);
      const rb = REC.get(L.to);
      const u0 = clamp((L.from === "voters" ? 0.2 : 0.42 * (ra.scale || 1)) / len, 0, 0.2);
      const u1 = 1 - clamp((L.to === "voters" ? 0.55 : 0.55 * (rb.scale || 1) + 0.18) / len, 0, 0.25);
      const N = 64;
      const pts = [];
      for (let i = 0; i <= N; i++) pts.push(curve.getPointAt(u0 + ((u1 - u0) * i) / N));
      const path = new THREE.CatmullRomCurve3(pts);
      const g = new THREE.Group();
      const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 96, 0.055, 8, false), MAT.arc[L.type]);
      tube.userData.link = L.id;
      const end = path.getPointAt(1);
      const tan = path.getTangentAt(1);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.48, 20), MAT.arc[L.type]);
      head.position.copy(end);
      head.quaternion.setFromUnitVectors(UP, tan);
      head.userData.link = L.id;
      /* Pick a fatter invisible tube, so the arrow is easy to point at */
      const hit = new THREE.Mesh(new THREE.TubeGeometry(path, 32, 0.22, 6, false), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.link = L.id;
      g.add(tube, head, hit);
      g.visible = false;
      arcsGroup.add(g);
      const count = clamp(Math.round(path.getLength() / 3.2), 2, 8);
      const A = { L, path, len: path.getLength(), group: g, tube, head, hit, count, offset: Math.random(), state: "" };
      ARCS.set(L.id, A);
      return A;
    }
    /* Moving dots: one instanced mesh per kind of relationship */
    const DOTS = {};
    const dotGeo = new THREE.SphereGeometry(0.085, 12, 8);
    ["elects", "appoints", "answers"].forEach((t) => {
      const max = LINKS.filter((l) => l.type === t).length * 8;
      const im = new THREE.InstancedMesh(dotGeo, MAT.dot[t], max);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.count = 0;
      im.frustumCulled = false;
      world.add(im);
      DOTS[t] = im;
    });
    const tmpM = new THREE.Matrix4();
    const tmpV = new Vector3();
    function stepDots(now) {
      const on = [...ARCS.values()].filter((A) => A.group.visible);
      const byType = { elects: 0, appoints: 0, answers: 0 };
      on.forEach((A) => {
        const im = DOTS[A.L.type];
        const speed = 2.4;
        for (let i = 0; i < A.count; i++) {
          const u = reduce() ? (i + 0.5) / A.count : (((now / 1000) * speed) / A.len + A.offset + i / A.count) % 1;
          A.path.getPointAt(u, tmpV);
          const s = A.state === "dim" ? 0.0001 : 1;
          tmpM.makeScale(s, s, s).setPosition(tmpV);
          im.setMatrixAt(byType[A.L.type]++, tmpM);
        }
      });
      Object.entries(DOTS).forEach(([t, im]) => {
        im.count = byType[t];
        im.instanceMatrix.needsUpdate = true;
      });
      return on.length > 0 && !reduce() && ambientOn();
    }

    /* ---------- Labels: one per office, in tree order (a keyboard tree) ---------- */
    ORDER.forEach((n) => {
      const r = REC.get(n.id);
      if (!r) return;
      const el = document.createElement("div");
      el.className = `g3d-lb g3d-lb--${r.role} g3d-k--${n.kind}`;
      el.setAttribute("role", "treeitem");
      el.tabIndex = n.id === "constitution" ? 0 : -1;
      el.dataset.id = n.id;
      const sib = n.id === "voters" || !n.parent ? [byId.get("constitution"), X.VOTERS] : kids(n.parent);
      el.setAttribute("aria-level", String((DEPTH.get(n.id) || 0) + 1));
      el.setAttribute("aria-setsize", String(sib.length));
      el.setAttribute("aria-posinset", String(sib.indexOf(n) + 1));
      if (kids(n.id).length) el.setAttribute("aria-expanded", "true");
      el.setAttribute("aria-selected", "false");
      const sr = `<span class="g3d-sr" data-sr></span>`;
      if (r.role === "floor") {
        el.innerHTML = `<span class="g3d-lb__n" aria-hidden="true">${TIERS[n.id].n}</span><span class="g3d-lb__t" aria-hidden="true"><span class="g3d-lb__m">${esc(TIERS[n.id].name)}</span></span><span class="g3d-lb__st" aria-hidden="true"></span>${sr}`;
      } else {
        el.innerHTML = `<span class="g3d-lb__i" aria-hidden="true">${iconSvg(n.id)}</span><span class="g3d-lb__t" aria-hidden="true">${r.rank ? `<span class="g3d-lb__r">${r.rank}</span>` : ""}${esc(name3(n))}${
          r.role === "crown" ? `<span class="g3d-lb__s">Every level works under it</span>` : ""
        }</span><span class="g3d-lb__st" aria-hidden="true"></span>${sr}`;
      }
      labelsEl.appendChild(el);
      r.el = el;
      r.anchor = n.id === "voters" ? new Vector3(0, GROUND_Y - 0.1, 0) : v3(r.p);
      if (r.role === "crown") r.anchor.y += 1.05;
      else if (r.role === "checks") r.anchor.y -= 0.62;
      else if (r.role !== "floor" && r.role !== "voters") r.anchor.y += r.top + 0.04;
      r.align = r.role === "floor" ? "center" : r.role === "checks" || r.role === "voters" ? "below" : r.role === "rung" ? "side" : "above";
      r.shown = false;
      r.w = 120;
      r.h = 26;
    });
    const labelOf = (id) => (REC.get(id) ? REC.get(id).el : null);
    /* Arrow labels: decorative (the caption lists every relationship as text) */
    const ARCLB = new Map();
    function arcLabel(A) {
      if (ARCLB.has(A.L.id)) return ARCLB.get(A.L.id);
      const el = document.createElement("div");
      el.className = `g3d-al g3d-al--${A.L.type}`;
      el.setAttribute("aria-hidden", "true");
      const verb = A.L.type === "elects" ? (A.L.from === "voters" ? "elect" : "elects") : X.LENSES[A.L.type].verb;
      el.innerHTML = `${esc(verb)}${A.L.cite ? `<span>${esc(A.L.cite.replace("Articles", "Arts.").replace("Article", "Art."))}</span>` : ""}`;
      arcsEl.appendChild(el);
      const rec = { id: `L:${A.L.id}`, link: A.L.id, el, anchor: A.path.getPointAt(0.5), align: "center", w: 80, h: 22, shown: false, isArc: true };
      ARCLB.set(A.L.id, rec);
      requestAnimationFrame(() => {
        rec.w = el.offsetWidth || rec.w;
        rec.h = el.offsetHeight || rec.h;
      });
      return rec;
    }

    function paintFloorTags() {
      if (!levelEl) return;
      const k = S.focus;
      if (k === "whole") {
        levelEl.hidden = true;
        return;
      }
      const n = byId.get(k === "core" ? "constitution" : k);
      levelEl.innerHTML =
        k === "core"
          ? `<span class="g3d-level__n g3d-level__n--gold">◆</span><span><strong>The Constitution and the independent checks</strong><span>Courts, the CAG and the Election Commission check every level</span></span>`
          : `<span class="g3d-level__n">${TIERS[k].n}</span><span><strong>${esc(n.title)}</strong><span>${esc(TIERS[k].tag)}</span></span>`;
      levelEl.hidden = false;
    }
    function measure() {
      REC.forEach((r) => {
        if (!r.el) return;
        r.w = r.el.offsetWidth || r.w;
        r.h = r.el.offsetHeight || r.h;
      });
      ARCLB.forEach((r) => {
        r.w = r.el.offsetWidth || r.w;
        r.h = r.el.offsetHeight || r.h;
      });
      dirty();
    }
    let measureTimer = 0;
    const measureSoon = () => {
      clearTimeout(measureTimer);
      measureTimer = setTimeout(measure, 40);
    };

    /* ---------- What each office looks like right now ---------- */
    let pathSet = new Set();
    let HL = new Set();
    let lensNodes = new Set();
    const isGhost = (id) => {
      const r = REC.get(id);
      if (!r || S.focus === "whole") return false;
      if (r.tier === "people") return true;
      return S.focus === "core" ? r.tier !== "core" : r.tier !== S.focus && r.role !== "crown";
    };
    const isDim = (id) => {
      if (S.hits) return !S.hits.has(id);
      if (S.mode === "tour" || S.mode === "story") return !HL.has(id) && !pathSet.has(id);
      if (isLens()) return !lensNodes.has(id);
      return false;
    };
    const stateOf = (id) => (id === S.selected || id === S.hovered || id === S.focused || HL.has(id) ? "hi" : isGhost(id) ? "ghost" : isDim(id) ? "dim" : "base");

    function shownLinks() {
      const out = new Set();
      if (isLens() && S.focusLink) out.add(S.focusLink);
      else if (isLens()) LINKS.forEach((l) => l.type === S.mode && out.add(l.id));
      else if (S.mode === "tour" && tour.on) (X.TOUR[tour.i].links || []).forEach((id) => out.add(id));
      else if (S.mode === "find" && find.reveal && find.reveal.link) out.add(find.reveal.link);
      else if (S.mode === "explore" && S.selected) linksOf(S.selected).forEach((l) => out.add(l.id));
      if (S.focusLink) out.add(S.focusLink);
      return out;
    }
    function refreshSets() {
      const links = shownLinks();
      lensNodes = new Set();
      if (isLens()) LINKS.forEach((l) => l.type === S.mode && (lensNodes.add(l.from), lensNodes.add(l.to)));
      HL = new Set();
      if (S.mode === "tour" && tour.on) X.TOUR[tour.i].ids.forEach((id) => HL.add(id));
      if (S.mode === "story" && story.on) STEPS[story.i].nodes.forEach((id) => HL.add(id));
      if (S.mode === "story" && story.on && stepAt(story.i).people) HL.add("voters");
      if (S.mode === "find" && find.reveal) HL.add(find.reveal.id);
      links.forEach((id) => {
        const l = linkById.get(id);
        if (!l) return;
        if (S.mode === "explore" || S.mode === "tour" || S.mode === "find" || id === S.focusLink || id === S.hoverLink) {
          HL.add(l.from);
          HL.add(l.to);
        }
      });
      return links;
    }

    function paint() {
      const links = refreshSets();
      REC.forEach((r) => {
        const st = stateOf(r.id);
        if (r.mesh) {
          r.mesh.material = M[r.kind][st];
          if (r.edges) {
            r.edges.material = st === "dim" || st === "ghost" ? M.group.edgeDim : M.group.edge;
            r.edges.visible = st !== "ghost";
          }
        }
        if (r.badge) r.badge.material.opacity = st === "ghost" ? 0.06 : st === "dim" ? 0.22 : 1;
        const h = halos.get(r.id);
        if (h) h.visible = st !== "ghost" && st !== "dim";
        if (r.el) {
          r.el.classList.toggle("is-sel", r.id === S.selected);
          r.el.classList.toggle("is-dim", st === "dim");
          r.el.classList.toggle("is-hl", st === "hi" && r.id !== S.selected);
          r.el.setAttribute("aria-selected", String(r.id === S.selected));
        }
      });
      BLOBS.forEach(({ b, tier, id }) => {
        const st = id ? stateOf(id) : isGhost(tier) ? "ghost" : "base";
        b.visible = st !== "ghost";
        b.material = MAT.blob;
      });
      const vst = stateOf("voters");
      PEOPLE_MESH.forEach((m) => (m.material = vst === "hi" ? MAT.peopleHi : vst === "dim" || vst === "ghost" ? MAT.peopleDim : MAT.people));
      LINES.forEach((Ln) => {
        const st = pathSet.has(Ln.to) ? "hi" : isGhost(Ln.to) ? "ghost" : isDim(Ln.to) ? "dim" : "base";
        if (st === Ln.state) return;
        Ln.state = st;
        const mat = st === "hi" ? MAT.linkHi : st === "ghost" ? MAT.linkGhost : st === "dim" ? MAT.linkDim : MAT.link;
        Ln.meshes.forEach((m) => {
          m.material = matFor(m, mat);
          const rr = m.userData.r * (st === "hi" ? 1.8 : 1);
          if (m.isInstancedMesh) setDash(m, rr);
          else {
            m.scale.x = rr;
            m.scale.z = rr;
          }
        });
      });
      const pathTier = BR.reduce((acc, b, i) => (pathSet.has(b) ? i : acc), -1);
      SPINE.forEach((m, i) => (m.material = i <= pathTier ? MAT.goldHi : MAT.gold));
      const crownHi = stateOf("constitution") === "hi";
      [cover, cover2].forEach((m) => (m.material = crownHi ? MAT.goldHi : MAT.gold));
      ring.material = pathSet.has("checks") || stateOf("checks") === "hi" ? MAT.ringHi : MAT.ring;
      FLOORS.forEach((F, b) => {
        const hi = pathSet.has(b) || stateOf(b) === "hi";
        const gh = !hi && isGhost(b);
        F.slab.material = gh ? MAT.floorGhost : isDim(b) && !hi ? MAT.floorDim : MAT.floor;
        F.top.material = gh ? MAT.topGhost : F.dashed ? MAT.topDash : MAT.top;
        F.rim.children.forEach((m) => (m.material = matFor(m, hi ? MAT.rimHi : gh ? MAT.rimGhost : MAT.rim)));
        F.hub.material = hi ? MAT.goldHi : MAT.gold;
      });
      ring.visible = S.focus === "whole" || S.focus === "core" || S.focus === "union";
      /* Arrows */
      links.forEach((id) => buildArc(linkById.get(id)));
      ARCS.forEach((A, id) => {
        const on = links.has(id);
        A.group.visible = on;
        const focusOn = S.focusLink || S.hoverLink;
        A.state = focusOn && focusOn !== id ? "dim" : "on";
        const mat = A.state === "dim" ? MAT.arcDim[A.L.type] : MAT.arc[A.L.type];
        A.tube.material = mat;
        A.head.material = mat;
        const lb = ARCLB.get(id);
        if (lb && !on) lb.el.classList.remove("is-on");
        if (on) arcLabel(A);
      });
      dirty();
    }

    function paintStatus() {
      const store = loadStore();
      REC.forEach((r) => {
        const st = store.status[r.id] || "";
        if (r.el) {
          const g = r.el.querySelector(".g3d-lb__st");
          if (g) {
            g.textContent = st ? STATUS[st].icon : "";
            g.className = `g3d-lb__st${st ? ` g3d-lb__st--${st}` : ""}`;
          }
          const sr = r.el.querySelector("[data-sr]");
          if (sr) sr.textContent = `${r.n.title}. ${KIND(r.n).label}${r.n.varies ? `. ${variesBadge(r.n)}` : ""}${st ? `. My status: ${STATUS[st].label}` : ""}`;
        }
        let h = halos.get(r.id);
        if (!r.mesh) return;
        if (st) {
          if (!h) {
            h = new THREE.Mesh(GEO.halo, MAT.st[st]);
            h.rotation.x = Math.PI / 2;
            h.position.copy(r.mesh.position);
            h.position.y -= 0.42 * r.scale;
            h.scale.setScalar(r.scale);
            groupOf(r).add(h);
            halos.set(r.id, h);
          }
          h.material = MAT.st[st];
        } else if (h) {
          h.parent.remove(h);
          halos.delete(r.id);
        }
      });
      dirty();
    }

    /* ---------- Camera ---------- */
    const sph = new THREE.Spherical();
    function camPos(target, dist, elev, az) {
      sph.set(dist, rad(90 - elev), rad(az));
      return new Vector3().setFromSpherical(sph).add(target);
    }
    const size = { w: 1, h: 1 };
    const narrow = () => camera.aspect < 0.9;
    let PAD = { l: 8, r: 8, t: 8, b: 8 };
    let OBST = [];
    function measurePads() {
      const s = stage.getBoundingClientRect();
      if (!s.width) return;
      PAD = { l: 10, r: 10, t: 10, b: 10 };
      OBST = [];
      const W = s.width;
      const H = s.height;
      const visible = (el) => el && !el.hidden && el.offsetParent && getComputedStyle(el).visibility !== "hidden";
      const hug = (el, asPad = true) => {
        if (!visible(el)) return;
        const b = el.getBoundingClientRect();
        if (!b.width || b.bottom < s.top || b.top > s.bottom || b.right < s.left || b.left > s.right) return;
        const r = { x: b.left - s.left - 4, y: b.top - s.top - 4, w: b.width + 8, h: b.height + 8 };
        OBST.push(r);
        if (!asPad) return;
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        if (r.w > W * 0.6) {
          if (cy < H / 2) PAD.t = Math.max(PAD.t, r.y + r.h + 4);
          else PAD.b = Math.max(PAD.b, H - r.y + 4);
        } else if (r.h > H * 0.2) {
          if (cx < W / 2) PAD.l = Math.max(PAD.l, r.x + r.w + 4);
          else PAD.r = Math.max(PAD.r, W - r.x + 4);
        }
      };
      hug(floorsEl);
      if (sideEl && getComputedStyle(sideEl).position !== "static") hug(sideEl);
      hug(camEl, false);
      hug(hintEl, false);
      hug(levelEl, false);
      camera.setViewOffset(size.w, size.h, -(PAD.l - PAD.r) / 2, -(PAD.t - PAD.b) / 2, size.w, size.h);
    }
    const P = (x, y, z, m = {}) => ({ v: new Vector3(x, y, z), t: m.t || 0, b: m.b || 0, s: m.s || 0 });
    const rimPts = (y, n = 16) =>
      Array.from({ length: n }, (_, i) => {
        const p = polar((i / n) * 360, FLOOR_R, y);
        return P(p.x, p.y, p.z, { s: 8 });
      });
    const plaquePt = (b, az) => {
      const p = polar(az - 90, FLOOR_R + 0.1, TIERS[b].y);
      return P(p.x, p.y, p.z, { t: 22, b: 22, s: 62 });
    };
    const tierPts = (b, az) => {
      const pts = [...rimPts(TIERS[b].y), plaquePt(b, az)];
      REC.forEach((r) => {
        if (r.tier === b && r.role !== "floor") pts.push(P(r.anchor.x, r.anchor.y, r.anchor.z, { t: r.role === "rung" ? 14 : 34, s: r.role === "rung" ? 0 : 40 }));
      });
      return pts;
    };
    const crownPt = () => P(0, CROWN_Y + 1.3, 0, { t: 52, s: 120 });
    const VIEWS = {
      whole: {
        y: 1.2,
        el: 13,
        pts: (az) => [crownPt(), ...BR.flatMap((b) => [...rimPts(TIERS[b].y, 12), plaquePt(b, az)]), P(0, GROUND_Y - 0.1, 0, { b: 52, s: 80 }), ...rimPts(GROUND_Y + 0.2, 8).map((p) => ({ ...p, v: p.v.multiplyScalar(0.2).setY(GROUND_Y) }))]
      },
      core: {
        y: CHECK_Y + 0.4,
        el: 20,
        pts: () => [
          crownPt(),
          ...Array.from({ length: 12 }, (_, i) => {
            const p = polar(i * 30, CHECK_R, CHECK_Y);
            return P(p.x, p.y, p.z, { t: 46, b: 40, s: 125 });
          })
        ]
      },
      union: { y: TIERS.union.y + 1.3, el: 26, pts: (az) => tierPts("union", az) },
      state: { y: TIERS.state.y + 0.8, el: 32, pts: (az) => tierPts("state", az) },
      district: { y: TIERS.district.y + 0.6, el: 34, pts: (az) => tierPts("district", az) },
      local: { y: TIERS.local.y + 0.6, el: 34, pts: (az) => tierPts("local", az) }
    };
    const pv = new Vector3();
    function fits(target, d, el, az, pts) {
      camera.position.copy(camPos(target, d, el, az));
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const L = PAD.l + 4;
      const R = size.w - PAD.r - 4;
      const Tp = PAD.t + 4;
      const B = size.h - PAD.b - 4;
      const bb = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      for (const p of pts) {
        pv.copy(p.v).project(camera);
        if (pv.z > 1) return { ok: false, bb };
        const x = ((pv.x + 1) / 2) * size.w;
        const y = ((1 - pv.y) / 2) * size.h;
        bb.x0 = Math.min(bb.x0, x - p.s);
        bb.x1 = Math.max(bb.x1, x + p.s);
        bb.y0 = Math.min(bb.y0, y - p.t);
        bb.y1 = Math.max(bb.y1, y + p.b);
      }
      return { ok: !(bb.x0 < L || bb.x1 > R || bb.y0 < Tp || bb.y1 > B), bb };
    }
    function fitView(pts, target, el, az) {
      const savedPos = camera.position.clone();
      const savedQ = camera.quaternion.clone();
      let d = 30;
      for (let pass = 0; pass < 3; pass++) {
        let lo = 3;
        let hi = 220;
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          if (fits(target, mid, el, az, pts).ok) hi = mid;
          else lo = mid;
        }
        d = hi;
        const { bb } = fits(target, d, el, az, pts);
        const midY = (bb.y0 + bb.y1) / 2;
        const wantY = (PAD.t + size.h - PAD.b) / 2;
        const midX = (bb.x0 + bb.x1) / 2;
        const wantX = (PAD.l + size.w - PAD.r) / 2;
        const pxPerUnit = size.h / (2 * d * Math.tan(rad(camera.fov / 2)));
        target.y += (wantY - midY) / pxPerUnit;
        /* Centre sideways too, so a name tag on one side does not shrink the view */
        const right = new Vector3(Math.cos(rad(az)), 0, -Math.sin(rad(az)));
        target.addScaledVector(right, (midX - wantX) / pxPerUnit);
      }
      camera.position.copy(savedPos);
      camera.quaternion.copy(savedQ);
      camera.updateMatrixWorld();
      return { target, pos: camPos(target, d, el, az) };
    }
    function viewFor(key, az = 0) {
      const v = VIEWS[key] || VIEWS.whole;
      let pts = v.pts(az);
      if (narrow() && key !== "whole" && key !== "core") pts = pts.filter((p) => Math.abs(p.v.x) < 6.4 || p.b);
      return fitView(pts, new Vector3(0, v.y, 0), v.el, az);
    }
    const curAz = () => {
      const o = camera.position.clone().sub(controls.target);
      return (Math.atan2(o.x, o.z) * 180) / Math.PI;
    };

    let flight = null;
    function flyTo(target, pos, ms = 1000) {
      if (reduce() || ms <= 0) {
        flight = null;
        controls.target.copy(target);
        camera.position.copy(pos);
        controls.update();
        dirty();
        return;
      }
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to = new THREE.Spherical().setFromVector3(pos.clone().sub(target));
      let dTheta = to.theta - from.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      flight = { t0: performance.now(), ms, ft: controls.target.clone(), tt: target.clone(), from, to, dTheta };
      dirty();
    }
    function stepFlight(now) {
      if (!flight) return false;
      const k = clamp((now - flight.t0) / flight.ms, 0, 1);
      const e = ease(k);
      const t = flight.ft.clone().lerp(flight.tt, e);
      const s = new THREE.Spherical(
        flight.from.radius + (flight.to.radius - flight.from.radius) * e,
        flight.from.phi + (flight.to.phi - flight.from.phi) * e,
        flight.from.theta + flight.dTheta * e
      );
      controls.target.copy(t);
      camera.position.copy(new Vector3().setFromSpherical(s).add(t));
      if (k >= 1) flight = null;
      return true;
    }
    function focusTier(key, ms = 1100) {
      S.focus = VIEWS[key] ? key : "whole";
      setChips();
      const v = viewFor(S.focus);
      flyTo(v.target, v.pos, ms);
      paint();
    }
    function zoomTo(id, dist) {
      const r = REC.get(id);
      if (!r) return;
      if (r.role === "floor") {
        focusTier(id);
        return;
      }
      if (id === "voters") {
        const t = new Vector3(0, GROUND_Y + 0.6, 0);
        flyTo(t, camPos(t, dist || 14, 20, curAz()));
        return;
      }
      const t = r.anchor.clone();
      t.y -= 0.4;
      const az = r.tier === "core" || r.role === "crown" ? curAz() : r.a;
      flyTo(t, camPos(t, dist || (narrow() ? 15 : 12), r.role === "crown" ? 18 : 24, az));
    }
    function frameFocus(id) {
      const r = REC.get(id);
      if (!r) return;
      if (r.role === "floor") {
        focusTier(id);
        return;
      }
      const ls = linksOf(id);
      if (!ls.length) {
        zoomTo(id, narrow() ? 19 : 16);
        return;
      }
      const ids = [id, ...ls.map((l) => (l.from === id ? l.to : l.from))];
      const pts = [];
      const c = new Vector3();
      ids.forEach((x) => {
        const A = anchorOf(x);
        c.add(A);
        pts.push(P(A.x, A.y, A.z, { t: 44, b: 18, s: 125 }));
      });
      c.multiplyScalar(1 / ids.length);
      ls.forEach((l) => {
        const Ar = buildArc(l);
        [0.3, 0.5, 0.7].forEach((u) => {
          const p = Ar.path.getPointAt(u);
          pts.push(P(p.x, p.y, p.z, { t: 14, b: 14, s: 30 }));
        });
      });
      const az = r.tier === "core" || r.role === "crown" || id === "voters" ? curAz() : r.a * 0.6;
      const v = fitView(pts, new Vector3(c.x * 0.4, c.y, c.z * 0.4), 20, az);
      flyTo(v.target, v.pos, 1150);
    }
    function framePair(a, b) {
      const A = anchorOf(a);
      const B = anchorOf(b);
      const pts = [P(A.x, A.y, A.z, { t: 40, b: 20, s: 110 }), P(B.x, B.y, B.z, { t: 40, b: 20, s: 110 })];
      const Lk = LINKS.find((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a));
      if (Lk) {
        const Ar = buildArc(Lk);
        [0.25, 0.5, 0.75].forEach((u) => {
          const p = Ar.path.getPointAt(u);
          pts.push(P(p.x, p.y, p.z, { t: 16, b: 16, s: 40 }));
        });
      }
      const c = A.clone().lerp(B, 0.5);
      const az = Math.abs(c.x) + Math.abs(c.z) > 1 ? (Math.atan2(c.x, c.z) * 180) / Math.PI : curAz();
      const v = fitView(pts, new Vector3(c.x * 0.5, c.y, c.z * 0.5), 18, az);
      flyTo(v.target, v.pos, 1100);
    }
    function inComfort(id) {
      const r = REC.get(id);
      if (!r || !r.anchor) return true;
      pv.copy(r.anchor).project(camera);
      const x = ((pv.x + 1) / 2) * size.w;
      const y = ((1 - pv.y) / 2) * size.h;
      const d = camera.position.distanceTo(r.anchor);
      return pv.z < 1 && x > PAD.l + 40 && x < size.w - PAD.r - 40 && y > PAD.t + 40 && y < size.h - PAD.b - 40 && d < 70;
    }

    /* Turn slowly until the reader takes over */
    let spin = { on: false };
    const startSpin = () => {
      if (reduce() || S.interacted) return;
      spin = { on: true, last: performance.now() };
      dirty();
    };
    function stopSpin() {
      S.interacted = true;
      spin.on = false;
      if (hintEl) hintEl.classList.add("is-done");
    }
    function stepSpin(now) {
      if (!spin.on || flight || intro.on) return false;
      if (!ambientOn()) {
        spin.on = false;
        return false;
      }
      const dt = Math.min(64, now - spin.last);
      spin.last = now;
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(UP, dt * 0.00009);
      camera.position.copy(controls.target).add(off);
      return true;
    }

    /* ---------- Selecting ---------- */
    let selPulse = 0;
    function select(id, { fly = "ifNeeded", open = true } = {}) {
      const r = REC.get(id);
      if (!r) return;
      if (S.focus !== "whole" && isGhost(id)) {
        S.focus = r.tier === "people" ? "whole" : r.tier;
        setChips();
        if (fly === "ifNeeded") fly = "tier";
      }
      S.selected = id;
      const n = byId.get(id);
      pathSet = new Set([...ancestors(n).map((a) => a.id), id]);
      roving(id);
      if (r.mesh) {
        selRing.visible = true;
        r.mesh.getWorldPosition(selRing.position);
        selRing.position.y -= 0.42 * r.scale;
        selRing.scale.setScalar(r.scale);
        selPulse = performance.now();
      } else if (id === "voters") {
        selRing.visible = true;
        selRing.position.set(0, GROUND_Y + 0.05, 0);
        selRing.scale.setScalar(3);
        selPulse = performance.now();
      } else selRing.visible = false;
      paint();
      if (open) openPanel(id);
      if (fly === "node") frameFocus(id);
      else if (fly === "tier") frameFocus(id);
      else if (fly === "ifNeeded" && !inComfort(id)) frameFocus(id);
    }
    function clearSelection() {
      S.selected = null;
      pathSet = new Set();
      selRing.visible = false;
      paint();
    }
    function stepPulse(now) {
      if (!selRing.visible) return false;
      const k = (now - selPulse) / 1400;
      const base = S.selected === "voters" ? 3 : (REC.get(S.selected) || {}).scale || 1;
      if (k >= 1 || reduce()) {
        selRing.scale.setScalar(base);
        return false;
      }
      selRing.scale.setScalar(base * (1 + 0.35 * Math.sin(k * Math.PI)));
      return true;
    }
    function roving(id) {
      REC.forEach((r) => {
        if (r.el) r.el.tabIndex = r.id === id ? 0 : -1;
      });
    }

    /* ---------- The details panel ---------- */
    const sec = (h, body, cls = "") => (body ? `<section class="g3d-sec${cls ? ` ${cls}` : ""}"><h3>${h}</h3>${body}</section>` : "");
    const para = (t) => (t ? `<p>${esc(t)}</p>` : "");
    const list = (arr) => (arr && arr.length ? `<ul class="g3d-list">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
    const PRE_SYL = "Prelims, General Studies Paper I: Indian Polity and Governance";
    function upscHtml(n) {
      const u = n.upsc || {};
      return `<dl class="g3d-upsc">${u.pre ? `<dt>Prelims fact</dt><dd>${esc(u.pre)}</dd>` : ""}${u.mains ? `<dt>Mains angle</dt><dd>${esc(u.mains)}</dd>` : ""}<dt>Syllabus topic</dt><dd>${esc(PRE_SYL)}${
        u.syl && T.SYL[u.syl] ? `<br />Mains: ${esc(T.SYL[u.syl])}` : ""
      }</dd></dl>`;
    }
    function sourcesHtml(n) {
      const items = (n.src || [])
        .filter(([id]) => T.SOURCES[id])
        .map(([id, detail]) => {
          const s = T.SOURCES[id];
          return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="g3d-sr"> (opens in a new tab)</span></a>${detail ? `<span class="g3d-src__d">${esc(detail)}</span>` : ""}</li>`;
        })
        .join("");
      return items ? `<ul class="g3d-src">${items}</ul>` : "";
    }
    function connHtml(id) {
      const ls = linksOf(id);
      if (!ls.length) return "";
      const groups = [
        ["Chosen by", ls.filter((l) => l.to === id && l.type !== "answers")],
        ["Chooses or appoints", ls.filter((l) => l.from === id && l.type !== "answers")],
        ["Answers to", ls.filter((l) => l.from === id && l.type === "answers")],
        ["Answerable to it", ls.filter((l) => l.to === id && l.type === "answers")]
      ].filter(([, a]) => a.length);
      return `<p class="g3d-conn__note">Shown as arrows in the model.</p>${groups
        .map(
          ([h, a]) =>
            `<h4>${h}</h4><ul class="g3d-conn">${a
              .map((l) => {
                const o = byId.get(l.from === id ? l.to : l.from);
                return `<li><button type="button" class="g3d-conn__b" data-link="${l.id}"><span class="g3d-conn__k g3d-conn__k--${l.type}" aria-hidden="true"></span><span class="g3d-conn__x"><strong>${esc(name3(o))}</strong><span>${esc(l.text)}${l.cite ? ` (${esc(l.cite)})` : ""}</span></span></button></li>`;
              })
              .join("")}</ul>`
        )
        .join("")}`;
    }
    function introHtml() {
      return `<div class="g3d-pin">
        <p class="g3d-pin__k">Start here</p>
        <h2 class="g3d-pin__h" id="g3dPanelH" tabindex="-1">How India is governed, in 3D</h2>
        <p>Every shape is an office or body. <strong>Select one</strong> to see what it does, how it is chosen, who it answers to, and the arrows that connect it.</p>
        <div class="g3d-pin__acts">
          <button type="button" class="g3d-btn g3d-btn--primary" data-mode-go="tour">${iconSvg("constitution")} Take the guided tour</button>
          <button type="button" class="g3d-btn" data-mode-go="elects"><span class="g3d-dot g3d-dot--elects" aria-hidden="true"></span>Who elects whom</button>
          <button type="button" class="g3d-btn" data-mode-go="story"><span class="g3d-dot g3d-dot--orb" aria-hidden="true"></span>How a scheme reaches people</button>
          <button type="button" class="g3d-btn" data-mode-go="find">${iconSvg("cag")} Find it: test yourself</button>
        </div>
        <p class="g3d-note" role="note"><strong>Educational overview, not legal advice.</strong> ${esc(VARIES_LINE)} Facts checked on ${esc(T.CHECKED || "")}.</p>
      </div>`;
    }
    function panelHtml(n) {
      const K = KIND(n);
      const path = ancestors(n);
      const i = ORDER.indexOf(n);
      const prev = ORDER[i - 1];
      const next = ORDER[i + 1];
      const st = statusOf(n.id);
      const ks = kids(n.id);
      const vb = variesBody(n);
      const radios = [...Object.entries(STATUS), ["", { label: "Not marked", icon: "–" }]]
        .map(([k, s]) => `<label class="g3d-radio"><input type="radio" name="g3dSt" value="${k}"${st === k ? " checked" : ""} /><span><span aria-hidden="true">${s.icon}</span> ${s.label}</span></label>`)
        .join("");
      return `<header class="g3d-pan__head">
          ${path.length ? `<nav class="g3d-pan__path" aria-label="Where this sits">${path.map((a) => `<button type="button" class="g3d-link" data-sel="${a.id}">${esc(name3(a))}</button>`).join(`<span aria-hidden="true">›</span>`)}</nav>` : ""}
          <div class="g3d-pan__title"><span class="g3d-pan__badge g3d-pan__badge--${n.kind}" aria-hidden="true">${iconSvg(n.id)}</span><h2 id="g3dPanelH" tabindex="-1">${esc(n.title)}</h2></div>
          <p class="g3d-badges"><span class="g3d-badge g3d-badge--${n.kind}"><span aria-hidden="true">${K.icon}</span> ${esc(K.label)}</span><span class="g3d-badge">${esc(LEVEL_LABEL(n))}</span>${n.varies ? `<span class="g3d-badge g3d-badge--varies">${variesBadge(n)}</span>` : ""}</p>
          <button type="button" class="g3d-pan__close" data-close-panel aria-label="Close details"><span aria-hidden="true">✕</span></button>
        </header>
        <div class="g3d-pan__body">
          ${n.short ? `<p class="g3d-pan__short">${esc(n.short)}</p>` : ""}
          ${sec("What this is", para(n.what))}
          ${sec("Main responsibilities", list(n.does))}
          ${sec("How it is selected or appointed", para(n.chosen))}
          ${sec("Who it is accountable to", para(n.answers))}
          ${sec("Reports to or works with", para(n.works))}
          ${sec("Connections", connHtml(n.id), "g3d-sec--conn")}
          ${sec("A simple example", para(n.example))}
          ${n.varies ? sec("What varies", `<p><strong>${variesLead(n)}</strong>${vb ? ` ${esc(vb)}` : ""}</p>`, "g3d-sec--varies") : ""}
          ${n.note ? `<p class="g3d-callout" role="note">${esc(n.note)}</p>` : ""}
          ${sec("UPSC connection", upscHtml(n))}
          ${sec("Sources", sourcesHtml(n))}
          ${ks.length ? sec(n.ladder ? "Typical levels inside" : "Parts of this", `<p class="g3d-chips">${ks.map((k) => `<button type="button" class="g3d-chip" data-sel="${k.id}">${iconSvg(k.id)}${esc(name3(k))}</button>`).join("")}</p>`) : ""}
          <fieldset class="g3d-status">
            <legend>My status for this role</legend>
            <div class="g3d-status__opts">${radios}</div>
            <p class="g3d-status__msg" aria-live="polite">${saveNote()}</p>
          </fieldset>
          <p class="g3d-pan__acts">
            <button type="button" class="g3d-btn" data-zoom="${n.id}">Zoom to it</button>
            ${n.id !== "voters" ? `<a class="g3d-btn" href="how-india-is-governed.html#role=${esc(n.id)}" target="_blank" rel="noopener">Read in the guide <span aria-hidden="true">↗</span><span class="g3d-sr"> (opens in a new tab)</span></a>` : ""}
          </p>
        </div>
        <footer class="g3d-pan__foot">
          ${prev ? `<button type="button" class="g3d-btn g3d-btn--ghost" data-sel="${prev.id}"><span aria-hidden="true">←</span><span class="g3d-sr">Previous: </span><span class="g3d-foot__t">${esc(name3(prev))}</span></button>` : "<span></span>"}
          ${next ? `<button type="button" class="g3d-btn g3d-btn--ghost" data-sel="${next.id}"><span class="g3d-sr">Next: </span><span class="g3d-foot__t">${esc(name3(next))}</span><span aria-hidden="true">→</span></button>` : "<span></span>"}
        </footer>`;
    }
    let panelFrom = null;
    function openPanel(id) {
      if (!panelEl) return;
      const n = byId.get(id);
      const had = panelEl.contains(document.activeElement);
      panelEl.innerHTML = panelHtml(n);
      panelEl.hidden = false;
      docEl.classList.add("g3d-has-panel");
      panelEl.scrollTop = 0;
      if (had) panelEl.querySelector("#g3dPanelH").focus({ preventScroll: true });
      measureSoon();
      setTimeout(measurePads, 60);
    }
    function closePanel(restore = true) {
      if (!panelEl) return;
      const id = S.selected;
      clearSelection();
      showIntro();
      if (restore) {
        const el = labelOf(id);
        if (el && el.classList.contains("is-on")) el.focus({ preventScroll: true });
        else if (panelFrom) panelFrom.focus();
      }
    }
    function showIntro() {
      if (!panelEl) return;
      panelEl.innerHTML = introHtml();
      docEl.classList.remove("g3d-has-panel");
      panelEl.hidden = false;
      setTimeout(measurePads, 60);
    }
    if (panelEl) {
      panelEl.addEventListener("change", (e) => {
        const t = e.target;
        if (t.name !== "g3dSt" || !S.selected) return;
        const ok = setStatus(S.selected, t.value);
        const msg = panelEl.querySelector(".g3d-status__msg");
        if (msg) msg.innerHTML = ok ? (t.value ? `Marked <strong>${STATUS[t.value].label}</strong>. ${saveNote()}` : `Mark removed. ${saveNote()}`) : saveNote();
        paintStatus();
      });
    }

    /* ---------- Label placement (no overlaps) ---------- */
    const tmp = new Vector3();
    const camDir = new Vector3();
    function priority(r) {
      const id = r.id;
      if (id === S.selected || id === S.hovered || id === S.focused) return 0;
      if (S.mode === "story" || S.mode === "tour") return HL.has(id) ? 0 : r.role === "floor" || r.role === "crown" ? 3 : 9;
      if (S.focus !== "whole" && isGhost(id)) return 9;
      if (S.hits) return S.hits.has(id) ? (r.role === "floor" || r.role === "crown" ? 2 : 1) : r.role === "floor" ? 3 : 9;
      if (HL.has(id)) return 1;
      if (isLens()) return lensNodes.has(id) ? 1 : r.role === "floor" || r.role === "crown" ? 3 : 9;
      if (r.role === "crown" || r.role === "floor" || r.role === "voters") return 1;
      if (r.role === "checks") return S.focus === "whole" || S.focus === "core" ? 2 : 9;
      if (S.focus !== "whole") {
        if (S.focus === "core") return r.tier === "core" ? 3 : 9;
        if (r.tier !== S.focus) return 9;
        return r.role === "l1" ? 3 : 4;
      }
      if (r.role === "l1" || r.role === "check") return 3;
      return r.dist < 18 ? 4 : 9;
    }
    function arcPriority(rec) {
      const A = ARCS.get(rec.link);
      if (!A || !A.group.visible) return 9;
      if (rec.link === S.hoverLink || rec.link === S.focusLink) return 0;
      if (S.focusLink || S.hoverLink) return 9;
      return isLens() ? 5 : 2;
    }
    function placeLabels() {
      const W = size.w;
      const H = size.h;
      camera.getWorldDirection(camDir);
      const azNow = curAz();
      BR.forEach((b) => {
        const r = REC.get(b);
        const p = polar(azNow - 90, FLOOR_R + 0.1, TIERS[b].y - 0.05);
        r.anchor.set(p.x, p.y, p.z);
      });
      const cand = [];
      const consider = (r, pr) => {
        tmp.copy(r.anchor).project(camera);
        r.dist = camera.position.distanceTo(r.anchor);
        r.sx = ((tmp.x + 1) / 2) * W;
        r.sy = ((1 - tmp.y) / 2) * H;
        r.off = tmp.z > 1 || tmp.z < -1 || r.sx < -30 || r.sx > W + 30 || r.sy < -30 || r.sy > H + 30;
        r.pr = r.off ? 9 : pr(r);
        if (r.pr < 9) cand.push(r);
      };
      if (!intro.on) {
        REC.forEach((r) => r.el && consider(r, priority));
        ARCLB.forEach((r) => consider(r, arcPriority));
      }
      cand.sort((a, b) => a.pr - b.pr || (b.shown ? 1 : 0) - (a.shown ? 1 : 0) || a.dist - b.dist);
      const placed = OBST.slice();
      if (story.on) {
        tmp.copy(orb.position).project(camera);
        placed.push({ x: ((tmp.x + 1) / 2) * W - 36, y: ((1 - tmp.y) / 2) * H - 36, w: 72, h: 72 });
      }
      const on = new Set();
      for (const r of cand) {
        let x;
        let y;
        let align = r.align;
        if (align === "side") {
          tmp.set(0, r.anchor.y, 0).project(camera);
          const spineX = ((tmp.x + 1) / 2) * W;
          const out = r.sx >= spineX ? "right" : "left";
          const fitsOut = out === "right" ? r.sx + 16 + r.w < W - PAD.r : r.sx - 16 - r.w > PAD.l;
          align = fitsOut ? out : out === "right" ? "left" : "right";
        }
        const at = (al) =>
          al === "below"
            ? [r.sx - r.w / 2, r.sy + 6]
            : al === "left"
              ? [r.sx - r.w - 16, r.sy - r.h / 2]
              : al === "right"
                ? [r.sx + 16, r.sy - r.h / 2]
                : al === "center"
                  ? [r.sx - r.w / 2, r.sy - r.h / 2]
                  : [r.sx - r.w / 2, r.sy - r.h - 6];
        const pad = 3;
        const clash = (px, py) => placed.some((p) => px < p.x + p.w + pad && px + r.w + pad > p.x && py < p.y + p.h + pad && py + r.h + pad > p.y);
        const inside = (px, py) => px >= 2 && py >= 2 && px + r.w <= W - 2 && py + r.h <= H - 2;
        const tries =
          r.align === "side" ? [align, align === "left" ? "right" : "left", "above", "below"] : r.align === "above" ? ["above", "below", "right", "left"] : r.align === "below" ? ["below", "right", "left", "above"] : [align];
        let found = false;
        for (const al of tries) {
          [x, y] = at(al);
          if (al === "above" || al === "below" || al === "center") {
            const cx = clamp(x, 4, W - r.w - 4);
            if (Math.abs(cx - x) < r.w * 0.5) x = cx;
          }
          if (r.pr === 0) {
            x = clamp(x, 4, W - r.w - 4);
            y = clamp(y, 4, H - r.h - 4);
            found = true;
            break;
          }
          if (inside(x, y) && !clash(x, y)) {
            found = true;
            break;
          }
        }
        if (!found) continue;
        placed.push({ x, y, w: r.w, h: r.h });
        on.add(r.id);
        r.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        if (!r.isArc) {
          const far = r.tier !== "core" && r.role !== "floor" && r.role !== "voters" && tmp.copy(r.anchor).setY(0).dot(camDir.clone().setY(0).normalize()) > 1.2;
          r.el.classList.toggle("is-far", far && r.pr > 0);
        }
      }
      const show = (r) => {
        const s = on.has(r.id);
        if (s !== r.shown) {
          r.shown = s;
          r.el.classList.toggle("is-on", s);
        }
      };
      REC.forEach((r) => r.el && show(r));
      ARCLB.forEach(show);
    }

    /* ---------- The opening: the pillar rises and the floors unfold from it ---------- */
    const intro = { on: !reduce(), t0: 0, ms: 1800 };
    const tierOrder = ["local", "district", "state", "union"];
    function stepIntro(now) {
      if (!intro.on) return false;
      if (!intro.t0) intro.t0 = now;
      const t = (now - intro.t0) / 1000;
      const k = (a, d) => clamp((t - a) / d, 0, 1);
      pillar.scale.y = Math.max(0.001, easeOut(k(0, 0.8)));
      tierOrder.forEach((b, i) => {
        const g = TG.get(b);
        const e = backOut(k(0.1 + i * 0.16, 0.55));
        const s = Math.max(0.001, e);
        g.scale.set(s, Math.max(0.001, Math.min(1, k(0.1 + i * 0.16, 0.3))), s);
      });
      const kc = k(0.8, 0.45);
      crown.position.y = CROWN_Y + (1 - easeOut(kc)) * 3.2;
      crown.scale.setScalar(Math.max(0.001, easeOut(kc)));
      core.scale.setScalar(Math.max(0.001, backOut(k(1.05, 0.45))));
      people.scale.setScalar(Math.max(0.001, backOut(k(1.2, 0.5))));
      if (t * 1000 >= intro.ms) {
        endIntro();
        return false;
      }
      return true;
    }
    function endIntro() {
      intro.on = false;
      pillar.scale.y = 1;
      TG.forEach((g) => g.scale.set(1, 1, 1));
      crown.position.y = CROWN_Y;
      crown.scale.setScalar(1);
      core.scale.setScalar(1);
      people.scale.setScalar(1);
      labelsEl.classList.add("is-ready");
      S.ready = true;
      dirty();
    }

    /* Gentle life: the book floats, light runs down the pillar */
    let lastInput = performance.now();
    const ambientOn = () => !reduce() && performance.now() - lastInput < 45000;
    function stepAmbient(now) {
      if (!ambientOn() || intro.on) return false;
      const t = now / 1000;
      crown.position.y = CROWN_Y + Math.sin(t * 1.3) * 0.08;
      crown.rotation.y = -0.38 + Math.sin(t * 0.35) * 0.12;
      const top = CROWN_Y - 0.2;
      const bottom = TIERS.local.y;
      PULSES.forEach((m, i) => {
        const u = (t * 0.16 + i / 3) % 1;
        m.position.y = top - (top - bottom) * u;
        const s = 1 + Math.sin(u * Math.PI) * 0.25;
        m.scale.set(s, s, s);
        m.visible = true;
      });
      return true;
    }

    /* ---------- Size, quality and the render loop ---------- */
    function resize() {
      const w = Math.max(1, canvasHost.clientWidth);
      const h = Math.max(1, canvasHost.clientHeight);
      if (w === size.w && h === size.h) return;
      const first = size.w === 1;
      size.w = w;
      size.h = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      measurePads();
      camera.updateProjectionMatrix();
      if (!first && !flight && !story.on && !tour.on && !S.interacted) focusTier(S.focus, 0);
      measureSoon();
      dirty();
    }
    let isDirty = true;
    let warmed = false;
    function dirty() {
      isDirty = true;
      wake();
    }
    let raf = 0;
    const running = () => !document.hidden;
    function wake() {
      if (!raf && running()) raf = requestAnimationFrame(loop);
    }
    const frames = [];
    let lastFrame = 0;
    function watchQuality(now) {
      if (forceHQ || Q.low || intro.on || frames.length >= 90) return;
      if (lastFrame) frames.push(now - lastFrame);
      lastFrame = now;
      if (frames.length === 90) {
        const sorted = frames.slice().sort((a, b) => a - b);
        const med = sorted[45];
        if (med > 30) {
          /* A slow device: draw at a lower resolution */
          Q.low = true;
          Q.pr = 1;
          renderer.setPixelRatio(1);
          size.w = 0;
          resize();
        }
      }
    }
    function loop(now) {
      raf = 0;
      if (!running() || !warmed) return;
      let moving = false;
      moving = stepIntro(now) || moving;
      moving = stepFlight(now) || moving;
      moving = stepSpin(now) || moving;
      moving = stepPulse(now) || moving;
      moving = stepStory(now) || moving;
      moving = stepTour(now) || moving;
      moving = stepAmbient(now) || moving;
      moving = stepDots(now) || moving;
      moving = stepBursts(now) || moving;
      const changed = controls.update();
      if (S.needPick) {
        S.needPick = false;
        hoverPick();
      }
      if (moving || changed || isDirty) {
        isDirty = false;
        renderer.render(scene, camera);
        placeLabels();
        if (moving || changed) watchQuality(now);
      }
      /* Book the next frame only once: a change during this frame may already have booked it,
         and a second booking would draw the whole model twice (and then again, every frame) */
      if ((moving || changed || flight) && !raf) raf = requestAnimationFrame(loop);
    }
    controls.addEventListener("change", dirty);
    controls.addEventListener("start", () => {
      flight = null;
      stopSpin();
      if (intro.on) endIntro();
    });
    new ResizeObserver(() => {
      resize();
      measurePads();
    }).observe(canvasHost);
    document.addEventListener("visibilitychange", dirty);
    new MutationObserver(() => {
      applyTheme();
      measureSoon();
    }).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });
    ["pointerdown", "keydown", "wheel"].forEach((t) =>
      window.addEventListener(
        t,
        () => {
          lastInput = performance.now();
          dirty();
        },
        { passive: true, capture: true }
      )
    );

    /* ---------- Pointer on the model ---------- */
    const ray = new THREE.Raycaster();
    const ndc = new Vector2();
    let down = null;
    const setNdc = (e) => {
      const b = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    };
    function pickAt() {
      ray.setFromCamera(ndc, camera);
      const targets = pick.slice();
      ARCS.forEach((A) => A.group.visible && targets.push(A.hit));
      const hits = ray.intersectObjects(targets, false);
      for (const h of hits) {
        if (h.object.userData.link) return { link: h.object.userData.link };
        const id = h.object.userData.id;
        if (!id) continue;
        if (isGhost(id)) continue;
        return { id };
      }
      return null;
    }
    let hoverFrom = null;
    function setHover(id, from) {
      if (from === "gl" && hoverFrom === "label") return;
      if (id === S.hovered) return;
      S.hovered = id;
      hoverFrom = id ? from : null;
      canvas.style.cursor = id || S.hoverLink ? "pointer" : "grab";
      paint();
    }
    function setHoverLink(id) {
      if (id === S.hoverLink) return;
      S.hoverLink = id;
      canvas.style.cursor = id || S.hovered ? "pointer" : "grab";
      paint();
    }
    function hoverPick() {
      const h = pickAt();
      setHoverLink(h && h.link ? h.link : null);
      setHover(h && h.id ? h.id : null, "gl");
    }
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      setNdc(e);
      S.needPick = true;
      dirty();
    });
    canvas.addEventListener("pointerleave", () => {
      setHover(null, "gl");
      setHoverLink(null);
    });
    canvas.addEventListener("pointerdown", (e) => {
      down = { x: e.clientX, y: e.clientY };
      stopSpin();
      if (intro.on) endIntro();
    });
    canvas.addEventListener("pointerup", (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      setNdc(e);
      const h = pickAt();
      if (!h) return;
      if (h.link) {
        focusLink(h.link);
        return;
      }
      activate(h.id);
    });
    canvas.addEventListener("pointercancel", () => {
      down = null;
    });
    canvas.addEventListener("dblclick", (e) => {
      setNdc(e);
      const h = pickAt();
      if (h && h.id) zoomTo(h.id);
    });

    /* What a click on an office does depends on the mode */
    function activate(id, from) {
      panelFrom = from || null;
      if (S.mode === "find" && find.on && !find.reveal) {
        answer(id);
        return;
      }
      if (S.mode === "story" || S.mode === "tour") {
        if (story.on) storyPause();
        if (tour.on) tourPause();
      }
      select(id);
    }

    /* ---------- Labels: mouse, touch and keyboard ---------- */
    labelsEl.addEventListener("pointerover", (e) => {
      const el = e.target.closest(".g3d-lb");
      if (el && e.pointerType !== "touch") setHover(el.dataset.id, "label");
    });
    labelsEl.addEventListener("pointerout", (e) => {
      const el = e.target.closest(".g3d-lb");
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      if (hoverFrom === "label") {
        hoverFrom = null;
        setHover(null, "label");
      }
    });
    let labelClick = false;
    labelsEl.addEventListener("pointerdown", () => {
      labelClick = true;
      stopSpin();
      if (intro.on) endIntro();
    });
    labelsEl.addEventListener("click", (e) => {
      const el = e.target.closest(".g3d-lb");
      labelClick = false;
      if (!el) return;
      activate(el.dataset.id, el);
    });
    labelsEl.addEventListener("focusin", (e) => {
      const el = e.target.closest(".g3d-lb");
      if (!el) return;
      S.focused = el.dataset.id;
      stopSpin();
      if (intro.on) endIntro();
      if (!labelClick && S.mode !== "find" && S.selected !== el.dataset.id) select(el.dataset.id, { open: !narrowPanel() });
      else paint();
    });
    labelsEl.addEventListener("focusout", (e) => {
      const el = e.target.closest(".g3d-lb");
      if (!el) return;
      if (S.focused === el.dataset.id) S.focused = null;
      paint();
    });
    const narrowPanel = () => sideEl && getComputedStyle(sideEl).position !== "static";
    labelsEl.addEventListener("keydown", (e) => {
      const el = e.target.closest(".g3d-lb");
      if (!el || e.altKey || e.ctrlKey || e.metaKey) return;
      const id = el.dataset.id;
      const n = byId.get(id);
      const i = ORDER.indexOf(n);
      let to = null;
      switch (e.key) {
        case "ArrowDown":
          to = ORDER[i + 1];
          break;
        case "ArrowUp":
          to = ORDER[i - 1];
          break;
        case "ArrowRight":
          to = kids(id)[0];
          break;
        case "ArrowLeft":
          to = n.parent ? byId.get(n.parent) : null;
          break;
        case "Home":
          to = ORDER[0];
          break;
        case "End":
          to = ORDER[ORDER.length - 1];
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          if (S.mode === "find" && find.on && !find.reveal) answer(id);
          else {
            panelFrom = el;
            select(id, { fly: "none" });
            const h = panelEl && panelEl.querySelector("#g3dPanelH");
            if (h) h.focus({ preventScroll: true });
          }
          return;
        case "+":
        case "=":
          e.preventDefault();
          zoomBy(0.8);
          return;
        case "-":
          e.preventDefault();
          zoomBy(1.25);
          return;
        default:
          return;
      }
      e.preventDefault();
      if (!to) return;
      if (S.mode === "find") {
        S.focused = to.id;
        roving(to.id);
        paint();
      } else select(to.id, { open: !narrowPanel() });
      const t = labelOf(to.id);
      if (t) t.focus({ preventScroll: true });
    });

    /* ---------- Buttons ---------- */
    function orbitBy(deg) {
      stopSpin();
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(UP, rad(deg));
      flyTo(controls.target.clone(), controls.target.clone().add(off), 500);
    }
    function zoomBy(f) {
      stopSpin();
      const off = camera.position.clone().sub(controls.target);
      const d = clamp(off.length() * f, controls.minDistance, controls.maxDistance);
      flyTo(controls.target.clone(), controls.target.clone().add(off.setLength(d)), 380);
    }
    function setChips() {
      paintFloorTags();
      if (!floorsEl) return;
      let on = null;
      floorsEl.querySelectorAll("[data-focus]").forEach((b) => {
        const is = b.dataset.focus === S.focus;
        b.setAttribute("aria-pressed", String(is));
        if (is) on = b;
      });
      const row = on && on.parentElement;
      if (row && row.scrollWidth > row.clientWidth + 1) {
        const a = on.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        row.scrollTo({ left: Math.max(0, row.scrollLeft + (a.left - r.left) - (row.clientWidth - a.width) / 2), behavior: reduce() ? "auto" : "smooth" });
      }
    }
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-focus],[data-cam],[data-sel],[data-zoom],[data-link],[data-mode-go],[data-close-panel],[data-cap]");
      if (!t) return;
      const d = t.dataset;
      stopSpin();
      if (intro.on) endIntro();
      if (d.focus) focusTier(d.focus);
      else if (d.cam) {
        if (d.cam === "left") orbitBy(-25);
        else if (d.cam === "right") orbitBy(25);
        else if (d.cam === "in") zoomBy(0.78);
        else if (d.cam === "out") zoomBy(1.28);
        else if (d.cam === "reset") focusTier("whole");
      } else if (d.sel) {
        if (story.on) storyPause();
        if (tour.on) tourPause();
        select(d.sel, { fly: "ifNeeded" });
      } else if (d.zoom) zoomTo(d.zoom);
      else if (d.link) focusLink(d.link);
      else if (d.modeGo) setMode(d.modeGo);
      else if ("closePanel" in d) closePanel();
      else if (d.cap) capAction(d.cap, t);
    });

    /* ---------- Modes ---------- */
    function paintModes() {
      if (!modesEl) return;
      modesEl.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === S.mode)));
    }
    if (modesEl) {
      modesEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-mode]");
        if (!b) return;
        setMode(b.dataset.mode === S.mode && S.mode !== "explore" ? "explore" : b.dataset.mode);
      });
    }
    function setMode(m) {
      if (intro.on) endIntro();
      stopSpin();
      if (story.on && m !== "story") storyClose(false);
      if (tour.on && m !== "tour") tourClose(false);
      if (find.on && m !== "find") findClose(false);
      S.mode = m;
      S.focusLink = null;
      S.hoverLink = null;
      paintModes();
      if (m === "explore") {
        hideCaption();
        paint();
      } else if (isLens()) {
        clearSelectionKeepPanel();
        renderLens();
        focusTier("whole");
      } else if (m === "tour") tourStart();
      else if (m === "story") storyStart();
      else if (m === "find") findStart();
      measurePads();
      paint();
    }
    function clearSelectionKeepPanel() {
      S.selected = null;
      pathSet = new Set();
      selRing.visible = false;
      showIntro();
    }

    /* The caption: one panel used by the tour, the scheme, the arrows and the questions */
    function showCaption(html, cls) {
      const ae = document.activeElement;
      const had = capEl.contains(ae) && ae !== capEl;
      const keep = had ? (ae.dataset.cap ? `[data-cap="${ae.dataset.cap}"]` : ae.dataset.link ? `[data-link="${ae.dataset.link}"]` : ae.dataset.sel ? `[data-sel="${ae.dataset.sel}"]` : "") : "";
      capEl.className = `g3d-cap g3d-cap--${cls}`;
      capEl.innerHTML = html;
      capEl.hidden = false;
      docEl.classList.add("g3d-has-cap");
      if (had) {
        const el = (keep && capEl.querySelector(keep)) || capEl.querySelector(".g3d-cap__h");
        if (el) el.focus({ preventScroll: true });
      }
      measurePads();
      measureSoon();
    }
    /* Scroll one line of the caption into view inside the caption only, never the page */
    function revealInCaption(sel) {
      const el = capEl.querySelector(sel);
      if (!el) return;
      /* The caption scrolls on wide screens; on phones its bottom sheet does */
      let box = el.parentElement;
      while (box && box !== document.body) {
        const oy = getComputedStyle(box).overflowY;
        if ((oy === "auto" || oy === "scroll") && box.scrollHeight > box.clientHeight + 2) break;
        box = box.parentElement;
      }
      if (!box || box === document.body) return;
      const c = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.top < c.top + 8) box.scrollTop += r.top - c.top - 8;
      else if (r.bottom > c.bottom - 8) box.scrollTop += r.bottom - c.bottom + 8 + Math.min(40, c.height * 0.15);
    }
    function hideCaption() {
      capEl.hidden = true;
      capEl.innerHTML = "";
      docEl.classList.remove("g3d-has-cap");
      measurePads();
      dirty();
    }
    const capClose = `<button type="button" class="g3d-cap__x" data-cap="close" aria-label="Close"><span aria-hidden="true">✕</span></button>`;
    function capAction(a, t) {
      if (a === "close") {
        setMode("explore");
        const b = modesEl && modesEl.querySelector('[data-mode="explore"]');
        if (b) b.focus();
      } else if (a === "tour-prev") tourGo(tour.i - 1, true);
      else if (a === "tour-next") tourGo(tour.i + 1, true);
      else if (a === "tour-play") {
        if (tour.playing) tourPause();
        else if (tour.i >= X.TOUR.length - 1) tourGo(0, true);
        else {
          tour.playing = true;
          tour.t0 = performance.now();
          paintTour();
        }
      } else if (a === "story-prev") storyGo(story.i - 1, true);
      else if (a === "story-next") storyGo(story.i + 1, true);
      else if (a === "story-play") {
        if (story.playing) storyPause();
        else if (story.i >= STEPS.length - 1) storyStart();
        else {
          story.playing = true;
          story.t0 = performance.now();
          paintStory();
          dirty();
        }
      } else if (a === "find-next") findNext();
      else if (a === "find-hint") findHint();
      else if (a === "find-show") findShow();
      else if (a === "find-again") findStart();
      else if (a === "lens-all") {
        S.focusLink = null;
        renderLens();
        focusTier("whole");
        paint();
      } else if (a.startsWith("go:")) setMode(a.slice(3));
    }

    /* ---------- Relationship views ---------- */
    function renderLens() {
      const L = X.LENSES[S.mode];
      const ls = LINKS.filter((l) => l.type === S.mode);
      const intro_ = {
        elects: "Arrows point from the voters (or the members who vote) to the body they elect.",
        appoints: "Arrows point from the office that appoints to the office it appoints or posts.",
        answers: "Arrows point from an office to the body it answers to. Not every office answers to one boss: some answer to several."
      }[S.mode];
      showCaption(
        `<div class="g3d-cap__head"><span class="g3d-cap__k g3d-cap__k--${S.mode}"><span class="g3d-dot g3d-dot--${S.mode}" aria-hidden="true"></span>Relationships</span><h2 class="g3d-cap__h" tabindex="-1">${esc(L.label)}</h2>${capClose}</div>
        <p class="g3d-cap__p">${intro_} Select an arrow or a line below to see it on its own.</p>
        <ul class="g3d-cap__links">${ls
          .map((l) => `<li><button type="button" class="g3d-lk${S.focusLink === l.id ? " is-on" : ""}" data-link="${l.id}" aria-pressed="${S.focusLink === l.id}"><span class="g3d-lk__ft">${iconSvg(l.from)}${esc(name3(byId.get(l.from)))} <span aria-hidden="true">→</span><span class="g3d-sr"> to </span> ${iconSvg(l.to)}${esc(name3(byId.get(l.to)))}</span><span class="g3d-lk__t">${esc(l.text)}${l.cite ? ` · ${esc(l.cite)}` : ""}</span></button></li>`)
          .join("")}</ul>
        ${S.focusLink ? `<p class="g3d-cap__acts"><button type="button" class="g3d-btn" data-cap="lens-all">Show all ${ls.length} arrows</button></p>` : ""}`,
        `lens g3d-cap--${S.mode}`
      );
      say(`${L.label}: ${ls.length} arrows shown.`);
    }
    function focusLink(id) {
      const l = linkById.get(id);
      if (!l) return;
      stopSpin();
      S.focusLink = id;
      if (isLens()) {
        if (l.type !== S.mode) {
          S.mode = l.type;
          paintModes();
        }
        renderLens();
        revealInCaption(`.g3d-lk[data-link="${id}"]`);
      }
      paint();
      framePair(l.from, l.to);
      say(`${l.text}${l.cite ? `, ${l.cite}` : ""}.`);
    }

    /* ---------- Guided tour ---------- */
    const tour = { on: false, i: 0, playing: false, t0: 0 };
    const tourDwell = (i) => clamp(3200 + X.TOUR[i].text.length * 42, 7000, 15000);
    function tourStart() {
      tour.on = true;
      tour.playing = !reduce();
      clearSelectionKeepPanel();
      tourGo(0, false);
    }
    function tourGo(i, byHand) {
      if (i < 0 || i >= X.TOUR.length) return;
      if (byHand && reduce()) tour.playing = false;
      tour.i = i;
      tour.t0 = performance.now();
      const st = X.TOUR[i];
      paint();
      paintTour();
      const v = viewFor(st.view || "whole");
      S.focus = st.view === "core" || BR.includes(st.view) ? st.view : "whole";
      setChips();
      flyTo(v.target, v.pos, 1400);
      paint();
      say(`Step ${i + 1} of ${X.TOUR.length}. ${st.title}. ${st.text}`);
    }
    function paintTour() {
      const st = X.TOUR[tour.i];
      const n = X.TOUR.length;
      const last = tour.i === n - 1;
      showCaption(
        `<div class="g3d-cap__head"><span class="g3d-cap__k">Guided tour · ${tour.i + 1} of ${n}</span><span class="g3d-steps" aria-hidden="true">${X.TOUR.map((_, j) => `<i class="${j < tour.i ? "is-done" : j === tour.i ? "is-on" : ""}"></i>`).join("")}</span>${capClose}</div>
        <h2 class="g3d-cap__h" tabindex="-1">${esc(st.title)}</h2>
        <p class="g3d-cap__p">${esc(st.text)}</p>
        ${st.ids.length ? `<p class="g3d-chips">${st.ids.map((id) => `<button type="button" class="g3d-chip" data-sel="${id}">${iconSvg(id)}${esc(name3(byId.get(id)))}</button>`).join("")}</p>` : ""}
        <div class="g3d-cap__ctrl">
          <button type="button" class="g3d-btn" data-cap="tour-prev"${tour.i === 0 ? ' aria-disabled="true"' : ""}><span aria-hidden="true">◀</span> Back</button>
          <button type="button" class="g3d-btn g3d-btn--primary" data-cap="tour-play">${tour.playing ? '<span aria-hidden="true">❚❚</span> Pause' : last ? '<span aria-hidden="true">↺</span> Again' : '<span aria-hidden="true">▶</span> Play'}</button>
          <button type="button" class="g3d-btn" data-cap="tour-next"${last ? ' aria-disabled="true"' : ""}>Next <span aria-hidden="true">▶</span></button>
        </div>
        ${last ? `<p class="g3d-cap__acts"><button type="button" class="g3d-btn" data-cap="go:story">${"▶"} How a scheme reaches people</button><button type="button" class="g3d-btn" data-cap="go:find">Find it: test yourself</button></p>` : ""}`,
        "tour"
      );
      if (last && tour.on) earn("gtour");
    }
    function stepTour(now) {
      if (!tour.on || !tour.playing) return false;
      if (now - tour.t0 > tourDwell(tour.i)) {
        if (tour.i < X.TOUR.length - 1) tourGo(tour.i + 1, false);
        else {
          tour.playing = false;
          paintTour();
        }
      }
      return false;
    }
    function tourPause() {
      tour.playing = false;
      paintTour();
    }
    function tourClose(toExplore = true) {
      tour.on = false;
      tour.playing = false;
      if (toExplore) setMode("explore");
    }
    /* The tour advances on a timer even when nothing moves on screen */
    setInterval(() => {
      if (tour.on && tour.playing && !document.hidden) stepTour(performance.now());
    }, 400);

    /* ---------- How a scheme reaches people ---------- */
    const STEPS = T.FLOW.steps;
    const story = { on: false, i: 0, playing: false, phase: "dwell", t0: 0, curve: null, tube: null, tubes: [], travel: 1600 };
    const dwellMs = (i) => clamp(2600 + STEPS[i].text.length * 30, 4200, 9000);
    function stepAt(i) {
      const s = STEPS[i];
      const isPeople = !s.nodes.length || /^citizen/i.test(s.title);
      if (isPeople) return { pos: VOTERS_AT.clone().add(new Vector3(0, 0.6, 0)), ids: s.nodes, a: 0, people: true };
      const r = REC.get(s.nodes[0]);
      const p = v3(r.p);
      p.y += (r.top || 0.5) + 0.75;
      return { pos: p, ids: s.nodes, a: r.a || 0, people: false };
    }
    function paintStory() {
      const s = STEPS[story.i];
      const n = STEPS.length;
      const last = story.i === n - 1;
      showCaption(
        `<div class="g3d-cap__head"><span class="g3d-cap__k">How a scheme reaches people · ${story.i + 1} of ${n}</span><span class="g3d-steps" aria-hidden="true">${STEPS.map((_, j) => `<i class="${j < story.i ? "is-done" : j === story.i ? "is-on" : ""}"></i>`).join("")}</span>${capClose}</div>
        <h2 class="g3d-cap__h" tabindex="-1">${esc(s.title)}</h2>
        <p class="g3d-cap__p">${esc(s.text)}</p>
        ${s.nodes.length ? `<p class="g3d-chips"><span class="g3d-chips__k">Who:</span>${s.nodes.map((id) => `<button type="button" class="g3d-chip" data-sel="${id}">${iconSvg(id)}${esc(name3(byId.get(id)))}</button>`).join("")}</p>` : ""}
        <div class="g3d-cap__ctrl">
          <button type="button" class="g3d-btn" data-cap="story-prev"${story.i === 0 ? ' aria-disabled="true"' : ""}><span aria-hidden="true">◀</span> Back</button>
          <button type="button" class="g3d-btn g3d-btn--primary" data-cap="story-play">${story.playing ? '<span aria-hidden="true">❚❚</span> Pause' : last ? '<span aria-hidden="true">↺</span> Again' : '<span aria-hidden="true">▶</span> Play'}</button>
          <button type="button" class="g3d-btn" data-cap="story-next"${last ? ' aria-disabled="true"' : ""}>Next <span aria-hidden="true">▶</span></button>
        </div>
        <p class="g3d-cap__note">${esc(T.FLOW.note)}</p>`,
        "story"
      );
    }
    function storyClear() {
      story.tubes.forEach((m) => {
        world.remove(m);
        m.geometry.dispose();
      });
      story.tubes = [];
    }
    function storyStart() {
      storyClear();
      clearSelectionKeepPanel();
      story.on = true;
      story.playing = !reduce();
      story.i = 0;
      story.atId = "voters";
      S.focus = "whole";
      setChips();
      const A = stepAt(0);
      orb.position.copy(A.pos);
      orb.visible = true;
      storyGo(0, false);
    }
    function storyGo(i, byHand) {
      if (i < 0 || i >= STEPS.length) return;
      if (byHand && story.playing && reduce()) story.playing = false;
      const from = orb.position.clone();
      const fromId = story.atId || "voters";
      const A = stepAt(i);
      const toId = A.people ? "voters" : A.ids[0];
      story.atId = toId;
      story.i = i;
      paint();
      paintStory();
      measurePads();
      const now = performance.now();
      if (from.distanceTo(A.pos) < 0.05 || reduce()) {
        orb.position.copy(A.pos);
        story.phase = "dwell";
        story.t0 = now;
      } else {
        story.curve = routeCurve(from, A.pos.clone(), fromId, toId);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(story.curve, 64, 0.075, 8, false), MAT.trail);
        tube.geometry.setDrawRange(0, 0);
        world.add(tube);
        story.tubes.push(tube);
        story.tube = tube;
        story.phase = "travel";
        story.t0 = now;
      }
      const tiers = new Set(STEPS[i].nodes.map((id) => REC.get(id).tier));
      const key = A.people || tiers.size !== 1 ? "whole" : [...tiers][0];
      const v = viewFor(VIEWS[key] ? key : "whole");
      flyTo(v.target, v.pos, reduce() ? 0 : story.travel);
      say(`Step ${i + 1} of ${STEPS.length}. ${STEPS[i].title}. ${STEPS[i].text}`);
    }
    function stepStory(now) {
      if (!story.on) return false;
      if (story.phase === "travel") {
        const k = clamp((now - story.t0) / story.travel, 0, 1);
        const e = ease(k);
        orb.position.copy(story.curve.getPointAt(e));
        story.tube.geometry.setDrawRange(0, Math.floor(e * 64) * 8 * 6);
        if (k >= 1) {
          story.phase = "dwell";
          story.t0 = now;
        }
        return true;
      }
      if (story.playing && now - story.t0 > dwellMs(story.i)) {
        if (story.i < STEPS.length - 1) storyGo(story.i + 1, false);
        else {
          story.playing = false;
          paintStory();
          earn("gtrace");
        }
      }
      orbGlow.scale.setScalar(2.4 + 0.3 * Math.sin(now / 300));
      return story.playing || ambientOn();
    }
    function storyPause() {
      story.playing = false;
      paintStory();
    }
    function storyClose(toExplore = true) {
      story.on = false;
      story.playing = false;
      orb.visible = false;
      storyClear();
      if (toExplore) setMode("explore");
    }

    /* ---------- Find it ---------- */
    const find = { on: false, order: [], i: 0, score: 0, tries: 0, reveal: null };
    function shuffle(a) {
      const b = a.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    }
    function findStart() {
      find.on = true;
      find.order = shuffle(X.FIND).slice(0, 8);
      find.i = 0;
      find.score = 0;
      find.tries = 0;
      find.reveal = null;
      clearSelectionKeepPanel();
      focusTier("whole");
      paintFind();
    }
    function paintFind(feedback = "") {
      const n = find.order.length;
      if (find.i >= n) {
        const pct = Math.round((find.score / n) * 100);
        showCaption(
          `<div class="g3d-cap__head"><span class="g3d-cap__k">Find it · done</span>${capClose}</div>
          <h2 class="g3d-cap__h" tabindex="-1">You found ${find.score} of ${n}</h2>
          <p class="g3d-cap__p">${pct >= 80 ? "Excellent: you know where power sits." : pct >= 50 ? "Good. Take the guided tour, then try again." : "Take the guided tour, then try again: it shows each of these."}</p>
          <p class="g3d-cap__acts"><button type="button" class="g3d-btn g3d-btn--primary" data-cap="find-again">Play again</button><button type="button" class="g3d-btn" data-cap="go:tour">Guided tour</button></p>`,
          "find"
        );
        earn("gfind");
        say(`Finished. You found ${find.score} of ${n}.`);
        return;
      }
      const q = find.order[find.i];
      showCaption(
        `<div class="g3d-cap__head"><span class="g3d-cap__k">Find it · ${find.i + 1} of ${n} · Score ${find.score}</span>${capClose}</div>
        <h2 class="g3d-cap__h" tabindex="-1">${esc(q.q)}</h2>
        ${feedback || `<p class="g3d-cap__p">Select the office in the model, or tab to its name and press Enter.</p>`}
        <div class="g3d-cap__ctrl">${
          find.reveal
            ? `<button type="button" class="g3d-btn g3d-btn--primary" data-cap="find-next">${find.i === n - 1 ? "See my score" : "Next question"} <span aria-hidden="true">▶</span></button>`
            : `<button type="button" class="g3d-btn" data-cap="find-hint">Hint</button><button type="button" class="g3d-btn" data-cap="find-show">Show me</button>`
        }</div>`,
        "find"
      );
      if (!feedback) say(`Question ${find.i + 1} of ${n}. ${q.q}`);
    }
    function answer(id) {
      const q = find.order[find.i];
      if (!q || find.reveal) return;
      if (id === q.a) {
        if (!find.tries) find.score++;
        find.reveal = { id, link: q.link };
        select(id, { open: false, fly: "none" });
        burst(id, true);
        paintFind(`<p class="g3d-fb g3d-fb--ok" role="status"><strong>✓ Correct: ${esc(byId.get(id).title)}.</strong> ${esc(q.why)}</p>`);
        say(`Correct. ${q.why}`);
        if (q.link) {
          const l = linkById.get(q.link);
          paint();
          framePair(l.from, l.to);
        } else zoomTo(id);
      } else {
        find.tries++;
        burst(id, false);
        const n = byId.get(id);
        const msg = find.tries >= 2 ? `Not that one either. Try <strong>Hint</strong> or <strong>Show me</strong>.` : `Not quite: that is the ${esc(n ? n.title : "")}. Try again.`;
        paintFind(`<p class="g3d-fb g3d-fb--no" role="status">✕ ${msg}</p>`);
        say(`Not quite${n ? `: that is the ${n.title}` : ""}. Try again.`);
      }
    }
    function findHint() {
      const q = find.order[find.i];
      const r = REC.get(q.a);
      const where = r.tier === "core" ? "in the ring of independent bodies near the top" : r.tier === "people" ? "at the base of the model" : `on the ${T.LEVELS[r.tier].label} floor`;
      find.tries = Math.max(find.tries, 1);
      if (r.tier !== "people") focusTier(r.tier === "core" ? "core" : r.tier);
      paintFind(`<p class="g3d-fb" role="status">Hint: look ${where}.</p>`);
      say(`Hint: look ${where}.`);
    }
    function findShow() {
      const q = find.order[find.i];
      find.tries = 2;
      find.reveal = { id: q.a, link: q.link };
      select(q.a, { open: false, fly: "none" });
      paintFind(`<p class="g3d-fb" role="status"><strong>It is the ${esc(byId.get(q.a).title)}.</strong> ${esc(q.why)}</p>`);
      say(`It is the ${byId.get(q.a).title}. ${q.why}`);
      if (q.link) {
        const l = linkById.get(q.link);
        paint();
        framePair(l.from, l.to);
      } else zoomTo(q.a);
    }
    function findNext() {
      find.i++;
      find.tries = 0;
      find.reveal = null;
      clearSelectionKeepPanel();
      paint();
      if (find.i < find.order.length) focusTier("whole");
      paintFind();
    }
    function findClose(toExplore = true) {
      find.on = false;
      find.reveal = null;
      if (toExplore) setMode("explore");
    }
    /* A short flash of colour on the chosen office */
    const BURSTS = [];
    function burst(id, ok) {
      const r = REC.get(id);
      if (!r || reduce()) return;
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.material.color.setRGB(ok ? 0.3 : 2.2, ok ? 2.2 : 0.35, ok ? 0.8 : 0.4);
      m.rotation.x = Math.PI / 2;
      if (r.mesh) r.mesh.getWorldPosition(m.position);
      else m.position.copy(r.anchor);
      world.add(m);
      BURSTS.push({ m, t0: performance.now() });
      dirty();
    }
    const stepBursts = (now) => {
      for (let i = BURSTS.length - 1; i >= 0; i--) {
        const b = BURSTS[i];
        const k = (now - b.t0) / 800;
        if (k >= 1) {
          world.remove(b.m);
          b.m.geometry.dispose();
          b.m.material.dispose();
          BURSTS.splice(i, 1);
          continue;
        }
        b.m.scale.setScalar(1 + k * 2.2);
        b.m.material.opacity = 1 - k;
      }
      return BURSTS.length > 0;
    };

    /* ---------- Keys that work anywhere in the model ---------- */
    root.addEventListener("keydown", (e) => {
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === "Escape") {
        if (helpEl && !helpEl.hidden) return;
        if (S.mode !== "explore") {
          e.preventDefault();
          capAction("close");
          return;
        }
        if (S.selected) {
          e.preventDefault();
          closePanel();
        }
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      /* Single-key shortcuts only while focus is in the model, so they never surprise */
      if (!stage.contains(e.target)) return;
      const k = e.key.toLowerCase();
      const map = { 0: "whole", c: "core", 1: "union", 2: "state", 3: "district", 4: "local" };
      if (map[k]) {
        e.preventDefault();
        focusTier(map[k]);
      }
    });

    /* Compile all shaders (hidden parts too) off the main thread where the browser allows it */
    async function warmUp() {
      const hidden = [];
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
      });
      try {
        if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
        else renderer.compile(scene, camera);
      } catch (err) {
        console.warn(err);
      }
      hidden.forEach((o) => (o.visible = false));
    }

    /* ---------- Start ---------- */
    applyTheme();
    paintStatus();
    showIntro();
    setChips();
    paintModes();
    if (hintEl) hintEl.textContent = coarse() ? "Drag to turn · Pinch to zoom · Tap a shape" : "Drag to turn · Scroll to zoom · Click a shape";
    resize();
    loadStep("Preparing the 3D shapes…");
    await warmUp();
    warmed = true;
    dirty();
    const whole = viewFor("whole");
    if (!intro.on) {
      flyTo(whole.target, whole.pos, 0);
      endIntro();
    } else {
      controls.target.copy(whole.target);
      camera.position.copy(camPos(whole.target, whole.pos.distanceTo(whole.target) * 1.55, 30, -55));
      controls.update();
      pillar.scale.y = 0.001;
      TG.forEach((g) => g.scale.set(0.001, 0.001, 0.001));
      crown.scale.setScalar(0.001);
      core.scale.setScalar(0.001);
      people.scale.setScalar(0.001);
      flyTo(whole.target, whole.pos, 1800);
      setTimeout(startSpin, 2100);
    }
    measureSoon();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureSoon);

    const api_ = {
      pick: (id) => {
        if (S.mode === "find" && find.on && !find.reveal) {
          answer(id);
          return;
        }
        if (S.mode !== "explore") setMode("explore");
        select(id, { fly: "node" });
        const h = panelEl && panelEl.querySelector("#g3dPanelH");
        if (h) h.focus({ preventScroll: true });
      },
      onSearch: () => {
        /* A search that finds offices on one level turns the model to that level */
        paint();
        const offices = S.hits ? [...S.hits].map((id) => REC.get(id)).filter((r) => r && r.role !== "floor" && r.role !== "crown") : [];
        const tiers = new Set(offices.map((r) => (r.tier === "people" ? "whole" : r.tier)));
        if (S.hits && tiers.size === 1 && S.mode === "explore") {
          S.autoTier = true;
          focusTier([...tiers][0]);
        } else if (S.autoTier && (!S.hits || tiers.size > 1)) {
          S.autoTier = false;
          focusTier("whole");
        }
      },
      setMode
    };
    window.DD_G3D = {
      ready: true,
      mode: () => S.mode,
      selected: () => S.selected,
      quality: () => ({ ...Q }),
      labels: () => [...REC.values()].filter((r) => r.el).map((r) => ({ id: r.id, pr: r.pr, x: Math.round(r.sx), y: Math.round(r.sy), on: r.shown })),
      arcs: () => [...ARCS.values()].filter((A) => A.group.visible).map((A) => A.L.id),
      camera: () => ({ d: camera.position.distanceTo(controls.target), t: controls.target.toArray().map((x) => +x.toFixed(2)), pad: PAD }),
      introDone: () => !intro.on,
      stats: () => ({ frame: renderer.info.render.frame, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs ? renderer.info.programs.length : -1, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, pr: renderer.getPixelRatio() }),
      skipIntro: () => intro.on && endIntro()
    };

    /* Links into the model: #role=dm, #tour, #story, #find, #elects, #appoints, #answers */
    const h = location.hash.slice(1);
    const role = h.match(/^role=([\w-]+)$/);
    const startWith = () => {
      if (role && REC.get(role[1])) select(role[1], { fly: "node" });
      else if (["tour", "story", "find", "elects", "appoints", "answers"].includes(h)) setMode(h);
    };
    if (role || h) setTimeout(startWith, intro.on ? 3100 : 50);
    dirty();
    return api_;
  }
}
