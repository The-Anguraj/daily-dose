/* ==========================================================================
   Daily Dose — "Learn the climate in 3D" on climate.html (js/climate-lab.js)
   Builds the study section: tabs for five three.js models (drawn by
   js/climate-3d.js), exam tags, and a practice quiz that uses the
   lab: "climate" questions in DD_EDU_DATA.QUIZ_BANK.
   Saves, per student profile, like the other study tools:
     dd-edu-daily-log-v1   today's study points
     dd-edu-streak-v2      study streak
     dd-edu-mistakes-v1    wrong answers (same ids as js/revise.js)
     dd-edu-climate-v1     last tab and answered questions
   ========================================================================== */
(function () {
  "use strict";

  const KEY = {
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    mistakes: "dd-edu-mistakes-v1",
    lab: "dd-edu-climate-v1",
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked"
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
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

  /* ---------------- Toast ---------------- */
  let toastTimer = 0;
  function toast(msg) {
    let el = $("#clToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "clToast";
      el.className = "cl-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2600);
  }

  /* ---------------- Points and streak ---------------- */
  function earn(action) {
    if (locked()) return false;
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const saved = log[k];
    const today = typeof saved === "number" ? { earlier: saved } : saved && typeof saved === "object" ? saved : {};
    const fresh = !today[`climate-${action}`];
    today[`climate-${action}`] = 1;
    log[k] = today;
    save(KEY.log, log);
    const s = readJSON(KEY.streak, null);
    const alive = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s : { count: 0, last: "" };
    if (alive.last !== dayKey()) save(KEY.streak, { ...alive, count: (alive.count || 0) + 1, last: dayKey() });
    paintPoints();
    if (fresh) toast("✓ Counted towards today's study goal");
    return fresh;
  }
  function paintPoints() {
    const el = $("#clPoints");
    if (!el) return;
    if (locked()) {
      el.innerHTML = '🔒 Your profile is locked with a PIN, so nothing here is saved. <a href="login.html">Unlock it</a> to keep your progress.';
      return;
    }
    const today = readJSON(KEY.log, {})[dayKey()] || {};
    const n = Object.keys(today).filter((k) => k.startsWith("climate-")).length;
    const s = readJSON(KEY.streak, null);
    const streak = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s.count || 0 : 0;
    el.innerHTML = `<span>📘 <strong>${n}</strong> climate ${n === 1 ? "activity" : "activities"} today</span><span>🔥 <strong>${streak}</strong>-day study streak</span><a href="dashboard.html#revision">Open my mistakes →</a>`;
  }
  const labState = () => readJSON(KEY.lab, {});
  const setLab = (patch) => {
    if (!locked()) save(KEY.lab, { ...labState(), ...patch });
  };

  /* ---------------- Mistakes (same ids as js/revise.js) ---------------- */
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  const qidOf = (q) => `q${hash(`${q.track}|${q.q}`)}`;
  function recordMistake(q, correct) {
    if (locked()) return "";
    const id = qidOf(q);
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

  /* ---------------- Content ---------------- */
  const TABS = [
    {
      id: "earth", icon: "🌍", label: "Live Earth", model: "cl-earth",
      title: "Earth with today's weather",
      intro: "A turning 3D Earth with live weather for eight Indian cities, from coastal Chennai to cold-desert Leh. Pick a city to fly to it and see why its climate is the way it is.",
      tags: ["UPSC GS-1 · Climatic regions of India", "TNPSC Unit I · Climate of India", "School · Weather and climate"]
    },
    {
      id: "monsoon", icon: "🌧️", label: "Monsoon", model: "cl-monsoon",
      title: "How the monsoon arrives, spreads and leaves",
      intro: "Step through the Indian monsoon: summer heating, the ITCZ moving north, onset in Kerala, the Arabian Sea and Bay of Bengal branches, retreat, and Tamil Nadu's north-east monsoon.",
      tags: ["UPSC GS-1 · Indian monsoon", "TNPSC Unit I · Monsoon & rainfall", "Prelims favourite"]
    },
    {
      id: "cyclone", icon: "🌀", label: "Cyclone", model: "cl-cyclone",
      title: "How a tropical cyclone is born",
      intro: "Watch a cyclone grow over a warm Bay of Bengal: rising air, the Coriolis spin, the eye and eyewall, rain bands, and landfall with a storm surge.",
      tags: ["UPSC GS-1 · Tropical cyclones", "UPSC GS-3 · Disaster management", "TNPSC Unit I · Natural hazards"]
    },
    {
      id: "greenhouse", icon: "🔥", label: "Greenhouse effect", model: "cl-greenhouse",
      title: "Turn up the CO₂ and watch Earth warm",
      intro: "Sunlight comes in, the ground gives off heat, and greenhouse gases send part of it back. Move the CO₂ slider from pre-industrial levels to the future and see the effect.",
      tags: ["UPSC GS-3 · Climate change", "TNPSC Unit I · Environment & ecology", "Mains · Paris Agreement, net zero"]
    },
    {
      id: "india", icon: "🗺️", label: "India's climate", model: "cl-india",
      title: "India's climate map in 3D",
      intro: "A raised map of India showing why rain falls where it does: the Himalaya, the Western Ghats and their rain shadow, the Thar desert, the wet north-east and Tamil Nadu's winter rain.",
      tags: ["UPSC GS-1 · Physiography & rainfall", "TNPSC Unit I · Physical geography", "Map-based questions"]
    }
  ];
  const REPORT_TAGS = [
    ["UPSC GS-3 · Climate change", "Paris 1.5°C goal"],
    ["UPSC GS-3 · Disaster management", "TNPSC · Natural hazards"],
    ["UPSC GS-2/3 · International agreements", "COP process"],
    ["UPSC GS-3 · Energy & infrastructure", "Renewables"]
  ];

  /* ---------------- Build ---------------- */
  function build() {
    const reports = $$(".glass-card").find((s) => /Global Climate Indicators/i.test(s.textContent || ""));
    if (!reports || $("#learnClimate")) return null;

    const sec = document.createElement("section");
    sec.className = "glass-card d4 cl-lab";
    sec.id = "learnClimate";
    sec.setAttribute("aria-labelledby", "clTitle");
    sec.innerHTML = `
      <div class="cl-head">
        <div>
          <p class="cl-kicker">For UPSC · TNPSC · school</p>
          <h2 class="cl-title" id="clTitle">Learn the climate in 3D</h2>
          <p class="cl-lead">Five interactive models that explain the weather above. Drag to turn them, tap a part to learn about it, then test yourself.</p>
        </div>
        <p class="cl-points" id="clPoints"></p>
      </div>
      <div class="cl-tabs" role="tablist" aria-label="Climate lessons">
        ${TABS.map((t, i) => `<button type="button" class="cl-tab" role="tab" id="clTab-${t.id}" aria-controls="clPanel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-cl-tab="${t.id}"><span aria-hidden="true">${t.icon}</span>${esc(t.label)}</button>`).join("")}
        <button type="button" class="cl-tab" role="tab" id="clTab-practice" aria-controls="clPanel-practice" aria-selected="false" tabindex="-1" data-cl-tab="practice"><span aria-hidden="true">📝</span>Practice</button>
      </div>
      ${TABS.map((t, i) => `
      <div class="cl-panel" role="tabpanel" id="clPanel-${t.id}" aria-labelledby="clTab-${t.id}" ${i === 0 ? "" : "hidden"}>
        <div class="cl-panel__head">
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.intro)}</p>
          <ul class="cl-tags" aria-label="Exam links">${t.tags.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
        </div>
        <div data-sci3d="${t.model}"><p class="cl-muted">Loading the 3D model…</p></div>
      </div>`).join("")}
      <div class="cl-panel" role="tabpanel" id="clPanel-practice" aria-labelledby="clTab-practice" hidden>
        <div class="cl-panel__head">
          <h3>Practice: climate questions</h3>
          <p>Questions on settled facts from the five lessons. Wrong answers go to your dashboard's Mistake notebook so you can retest them later.</p>
        </div>
        <div class="cl-quiz" id="clQuiz"></div>
      </div>
      <p class="cl-note">Maps are simplified for teaching. Live weather comes from Open-Meteo. For official forecasts and warnings, check IMD (mausam.imd.gov.in).</p>`;
    reports.parentNode.insertBefore(sec, reports);

    /* Exam tags on the report cards */
    $$(".news-grid .news-card", reports).forEach((card, i) => {
      const tags = REPORT_TAGS[i];
      if (!tags || card.querySelector(".cl-tags")) return;
      const ul = document.createElement("ul");
      ul.className = "cl-tags cl-tags--card";
      ul.setAttribute("aria-label", "Exam links");
      ul.innerHTML = tags.map((g) => `<li>${esc(g)}</li>`).join("");
      card.appendChild(ul);
    });
    return sec;
  }

  /* ---------------- Tabs ---------------- */
  const visited = new Set();
  function select(id, focus) {
    const sec = $("#learnClimate");
    if (!sec) return;
    $$(".cl-tab", sec).forEach((b) => {
      const on = b.dataset.clTab === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$(".cl-panel", sec).forEach((p) => { p.hidden = p.id !== `clPanel-${id}`; });
    setLab({ tab: id });
    if (id === "practice") renderQuiz();
    else {
      if (window.DD_CLIMATE_3D) window.DD_CLIMATE_3D.refresh();
      if (!visited.has(id)) {
        visited.add(id);
        if (visited.size > 1) earn(`model-${id}`);
      }
    }
  }
  function wireTabs(sec) {
    sec.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cl-tab]");
      if (b) select(b.dataset.clTab, false);
    });
    $(".cl-tabs", sec).addEventListener("keydown", (e) => {
      const tabs = $$(".cl-tab", sec);
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = -1;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j < 0) return;
      e.preventDefault();
      select(tabs[j].dataset.clTab, true);
    });
  }

  /* ---------------- Practice quiz ---------------- */
  const quiz = { filter: "all", order: [], i: 0, right: 0, done: 0, answered: false };
  const bank = () => ((window.DD_EDU_DATA && window.DD_EDU_DATA.QUIZ_BANK) || []).filter((q) => q.lab === "climate");
  function startQuiz(filter) {
    quiz.filter = filter || quiz.filter;
    const pool = bank().filter((q) => quiz.filter === "all" || q.track === quiz.filter);
    quiz.order = pool.map((q) => q).sort(() => Math.random() - 0.5);
    quiz.i = 0;
    quiz.right = 0;
    quiz.done = 0;
    quiz.answered = false;
  }
  function renderQuiz() {
    const box = $("#clQuiz");
    if (!box) return;
    if (!quiz.order.length) startQuiz();
    const all = bank();
    if (!all.length) {
      box.innerHTML = '<p class="cl-muted">Questions could not load. Refresh the page to try again.</p>';
      return;
    }
    const filters = [["all", "All"], ["upsc", "UPSC"], ["tnpsc", "TNPSC"]]
      .map(([v, l]) => `<button type="button" class="cl-chip" data-cl-filter="${v}" aria-pressed="${quiz.filter === v}">${l}</button>`).join("");
    const head = `<div class="cl-quiz__bar"><div class="cl-chips" role="group" aria-label="Show questions for">${filters}</div><span class="cl-quiz__score" aria-live="polite">${quiz.right} / ${quiz.done} correct</span></div>`;
    if (quiz.i >= quiz.order.length) {
      const pct = quiz.done ? Math.round((quiz.right / quiz.done) * 100) : 0;
      box.innerHTML = `${head}<div class="cl-quiz__done"><p class="cl-quiz__big">${quiz.right} / ${quiz.done}</p><p>${pct >= 80 ? "Excellent! You know your climate basics." : pct >= 50 ? "Good work. Open the lessons again for the ones you missed." : "Keep going. The 3D lessons above explain every answer."}</p><button type="button" class="sci-btn" data-cl-again>Try again</button></div>`;
      return;
    }
    const q = quiz.order[quiz.i];
    box.innerHTML = `${head}
      <div class="cl-q">
        <p class="cl-q__meta">Question ${quiz.i + 1} of ${quiz.order.length} · ${esc(q.track === "upsc" ? "UPSC" : "TNPSC")} · ${esc(q.topic)}</p>
        <p class="cl-q__text">${esc(q.q)}</p>
        <div class="cl-opts">${q.opts.map((o, k) => `<button type="button" class="cl-opt" data-cl-opt="${k}"><span class="cl-opt__key" aria-hidden="true">${"ABCD"[k]}</span>${esc(o)}</button>`).join("")}</div>
        <div class="cl-q__exp" aria-live="polite"></div>
      </div>`;
  }
  function answer(k) {
    if (quiz.answered) return;
    const q = quiz.order[quiz.i];
    if (!q) return;
    quiz.answered = true;
    const ok = k === q.ans;
    quiz.done++;
    if (ok) quiz.right++;
    const box = $("#clQuiz");
    $$(".cl-opt", box).forEach((b) => {
      const n = Number(b.dataset.clOpt);
      b.disabled = true;
      if (n === q.ans) b.classList.add("is-right");
      else if (n === k) b.classList.add("is-wrong");
    });
    const res = recordMistake(q, ok);
    const note = res === "saved" ? " Saved to your Mistake notebook." : res === "fixed" ? " Cleared from your Mistake notebook." : "";
    const last = quiz.i + 1 >= quiz.order.length;
    $(".cl-q__exp", box).innerHTML = `<p class="cl-q__verdict ${ok ? "is-right" : "is-wrong"}">${ok ? "✓ Correct." : "✗ Not quite."}${esc(note)}</p><p>${esc(q.exp)}</p><button type="button" class="sci-btn" data-cl-next>${last ? "See my score" : "Next question →"}</button>`;
    $(".cl-quiz__score", box).textContent = `${quiz.right} / ${quiz.done} correct`;
    const st = labState();
    const seen = new Set(Array.isArray(st.answered) ? st.answered : []);
    seen.add(qidOf(q));
    setLab({ answered: Array.from(seen) });
    if (quiz.done === 3) earn("practice");
    const next = $("[data-cl-next]", box);
    if (next) next.focus();
  }
  function wireQuiz(sec) {
    sec.addEventListener("click", (e) => {
      const f = e.target.closest("[data-cl-filter]");
      if (f) {
        startQuiz(f.dataset.clFilter);
        renderQuiz();
        const again = $(`[data-cl-filter="${quiz.filter}"]`, sec);
        if (again) again.focus();
        return;
      }
      const o = e.target.closest("[data-cl-opt]");
      if (o) return answer(Number(o.dataset.clOpt));
      if (e.target.closest("[data-cl-next]")) {
        quiz.i++;
        quiz.answered = false;
        renderQuiz();
        const first = $("#clQuiz .cl-opt") || $("#clQuiz [data-cl-again]");
        if (first) first.focus();
        return;
      }
      if (e.target.closest("[data-cl-again]")) {
        startQuiz();
        renderQuiz();
      }
    });
  }

  /* ---------------- Start ---------------- */
  function init() {
    const sec = build();
    if (!sec) return;
    wireTabs(sec);
    wireQuiz(sec);
    paintPoints();
    const hashTab = (location.hash.match(/^#learn-(\w+)/) || [])[1];
    const want = hashTab || labState().tab;
    if (want && want !== "earth" && (want === "practice" || TABS.some((t) => t.id === want))) select(want, false);
    else visited.add("earth");
    window.addEventListener("storage", (e) => {
      if (!e.key || e.key === KEY.log || e.key === KEY.streak || e.key === KEY.active) paintPoints();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
