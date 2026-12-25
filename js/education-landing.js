/* ==========================================================================
   Daily Dose — Dedicated Education & Exam Hub (js/education-landing.js)
   Renders the 3rd navigation tab (#section/education) as a study-first hub
   instead of repeating the generic news desk layout from Home.
   Shares localStorage keys with dashboard.html so track, bilingual mode,
   revised briefs, and study streak stay synced everywhere.
   ========================================================================== */

window.DD_EDU_LANDING = (() => {
  const TRACK_KEY = "dd-edu-track-mode-v2";
  /* Student profile (js/profile.js on the sign-in page): show who is signed in, or offer sign-in */
  const profileChip = () => {
    let p = null;
    try {
      const id = localStorage.getItem("dd-profile-active-v1");
      const all = JSON.parse(localStorage.getItem("dd-profiles-v1") || "[]");
      p = (Array.isArray(all) ? all : []).find((x) => x && x.id === id) || null;
    } catch (_) {}
    const back = encodeURIComponent("index.html#section/education");
    return p
      ? `<a class="tool-chip" href="login.html?next=${back}#edit" title="Edit or switch your study profile">👤 ${esc(p.name)}'s profile</a>`
      : `<a class="tool-chip" href="login.html?next=${back}" title="Sign in or create your study profile">👤 Student sign in</a>`;
  };
  const BI_KEY = "dd-edu-bi-mode-v2";
  const REV_KEY = "dd-edu-revised-v1";
  const STREAK_KEY = "dd-edu-streak-v2";
  const DAILY_LOG_KEY = "dd-edu-daily-log-v1";

  const TRACKS = {
    upsc: {
      id: "upsc",
      short: "UPSC",
      label: "UPSC Civil Services",
      desc: "GS-I to GS-IV tagged briefs, NCERT chapter links, Prelims warmup & Mains angles."
    },
    tnpsc: {
      id: "tnpsc",
      short: "TNPSC",
      label: "TNPSC (Gr 1 / 2 / 2A / 4)",
      desc: "Bilingual EN & தமிழ் current affairs, Unit VIII/IX heritage & Samacheer Kalvi links."
    },
    entrance: {
      id: "entrance",
      short: "JEE · NEET · CUET",
      label: "11th & 12th Entrance",
      desc: "Exam-focused policy updates, daily concept MCQs, formula notes & NTA calendar."
    }
  };

  const SHORTCUTS = [
    { href: "dashboard.html#mynotes", icon: "📝", title: "My Notes Studio", desc: "Write & save exam notes locally" },
    { href: "dashboard.html#planner", icon: "🗂", title: "Study Planner", desc: "Track daily revision checklist" },
    { href: "dashboard.html#quiz", icon: "⏱", title: "Timed Tests", desc: "Weekly & full-length mock runs" },
    { href: "dashboard.html#pyq", icon: "📚", title: "PYQ Archive", desc: "Past year questions & answers" },
    { href: "dashboard.html#mains", icon: "✍️", title: "Mains & Mind Map", desc: "Descriptive practice + key maps" },
    { href: "dashboard.html#docs", icon: "☁️", title: "Document Vault", desc: "Exam upload checklist & tracker" }
  ];

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const getTrack = () => {
    try {
      const t = localStorage.getItem(TRACK_KEY);
      if (TRACKS[t]) return t;
    } catch (_) {}
    return "upsc";
  };

  const setTrack = (t) => {
    if (!TRACKS[t]) return;
    try { localStorage.setItem(TRACK_KEY, t); } catch (_) {}
  };

  const getBi = () => {
    try {
      const m = localStorage.getItem(BI_KEY);
      if (["en", "ta", "side"].includes(m)) return m;
    } catch (_) {}
    return "side";
  };

  const setBi = (m) => {
    try { localStorage.setItem(BI_KEY, m); } catch (_) {}
  };

  const readSet = (k) => {
    try { return new Set(JSON.parse(localStorage.getItem(k) || "[]")); } catch (_) { return new Set(); }
  };

  const saveSet = (k, s) => {
    try { localStorage.setItem(k, JSON.stringify([...s])); } catch (_) {}
  };

  const getStreak = () => {
    try {
      const s = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
      if (s && (s.last === dayKey() || s.last === dayKey(-1))) return s;
    } catch (_) {}
    return { count: 0, last: "" };
  };

  const bumpStreak = () => {
    const s = getStreak();
    if (s.last === dayKey()) return s.count;
    s.count = (s.count || 0) + 1;
    s.last = dayKey();
    try { localStorage.setItem(STREAK_KEY, JSON.stringify(s)); } catch (_) {}
    return s.count;
  };

  const logRevised = (id, on) => {
    try {
      const log = JSON.parse(localStorage.getItem(DAILY_LOG_KEY) || "{}") || {};
      const key = dayKey();
      const today = typeof log[key] === "number" ? { earlier: log[key] } : log[key] || {};
      if (on) today[`brief:${id}`] = 1;
      else delete today[`brief:${id}`];
      log[key] = today;
      localStorage.setItem(DAILY_LOG_KEY, JSON.stringify(log));
    } catch (_) {}
  };

  function mount(container, { onBackHome, onAskBrief, onRefreshNews } = {}) {
    const DATA = window.DD_EDU_DATA;
    if (!container || !DATA) return false;

    const answers = new Map();
    const liveResultsEl = document.createElement("div");
    liveResultsEl.className = "gnews-sec-wrap";
    liveResultsEl.id = "secGnewsResults";

    function render() {
      const track = getTrack();
      const bi = getBi();
      const revised = readSet(REV_KEY);
      const streak = getStreak().count;

      const briefs = (DATA.CURRENT_AFFAIRS || []).filter((c) => !c.tracks || c.tracks.includes(track));
      const exams = (DATA.EXAMS || []).filter((e) => !e.tracks || e.tracks.includes(track));
      const quizzes = (DATA.QUIZ_BANK || []).filter((q) => q.track === track).slice(0, 3);
      const portals = DATA.PORTALS || [];
      const revisedCount = briefs.filter((b) => revised.has(b.id)).length;

      let quizRight = 0;
      let quizAnswered = 0;
      quizzes.forEach((q, idx) => {
        const key = `${track}:${idx}`;
        if (answers.has(key)) {
          quizAnswered++;
          if (answers.get(key) === q.ans) quizRight++;
        }
      });

      const briefsHtml = briefs.map((b) => {
        const done = revised.has(b.id);
        const showEn = bi === "en" || bi === "side";
        const showTa = bi === "ta" || bi === "side";
        return `
          <article class="edu-brief ${done ? "is-revised" : ""}" data-brief-id="${esc(b.id)}">
            <div class="edu-brief__tags">
              <span class="edu-tag">${esc(b.gs)}</span>
              ${b.tnpscUnit ? `<span class="edu-tag edu-tag--tn">${esc(b.tnpscUnit)}</span>` : ""}
              ${b.textbook ? `<span class="edu-tag edu-tag--book">📖 ${esc(b.textbook)}</span>` : ""}
            </div>
            <div class="edu-brief__cols">
              ${showEn ? `
                <div>
                  <h3 class="edu-brief__title">${esc(b.title)}</h3>
                  <ul class="edu-brief__list">${(b.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
                </div>` : ""}
              ${showTa && b.titleTa ? `
                <div>
                  <h3 class="edu-brief__title edu-brief__title--ta">${esc(b.titleTa)}</h3>
                  <ul class="edu-brief__list">${(b.pointsTa || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
                </div>` : ""}
            </div>
            ${b.angle ? `<p class="edu-brief__angle">${esc(b.angle)}</p>` : ""}
            <div class="edu-brief__foot">
              <span>${esc(b.topic || "Current Affairs")}${b.source ? ` · Source: ${esc(b.source)}` : ""}</span>
              <button type="button" class="edu-rev-btn ${done ? "is-done" : ""}" data-rev-toggle="${esc(b.id)}">
                ${done ? "✓ Revised" : "Mark Revised"}
              </button>
            </div>
          </article>`;
      }).join("");

      const quizHtml = quizzes.map((q, idx) => {
        const key = `${track}:${idx}`;
        const picked = answers.has(key) ? answers.get(key) : null;
        return `
          <div class="edu-quiz-card">
            <span class="edu-quiz-card__topic">${esc(q.topic)}</span>
            <p class="edu-quiz-card__q">${esc(bi === "ta" && q.qTa ? q.qTa : q.q)}</p>
            <div class="edu-quiz-card__opts">
              ${q.opts.map((opt, oi) => {
                let cls = "edu-quiz-opt";
                if (picked !== null) {
                  if (oi === q.ans) cls += " is-correct";
                  else if (oi === picked) cls += " is-wrong";
                }
                return `<button type="button" class="${cls}" data-quiz-idx="${idx}" data-opt-idx="${oi}" ${picked !== null ? "disabled" : ""}>${esc(opt)}</button>`;
              }).join("")}
            </div>
            ${picked !== null ? `<p class="edu-quiz-exp">${picked === q.ans ? "✓ Correct — " : "✗ Answer: "}${esc(q.exp)}</p>` : ""}
          </div>`;
      }).join("");

      container.innerHTML = `
        <div class="edu-land">
          <header class="edu-land__hero">
            <div class="edu-land__hero-top">
              <button class="section-back-btn" type="button" id="secBackHomeBtn">← Back to Front Page</button>
              <span class="edu-land__kicker">● Dedicated Student &amp; Exam Hub</span>
            </div>
            <div class="edu-land__hero-body">
              <div>
                <h1 class="edu-land__title">${esc(TRACKS[track].label)} Hub</h1>
                <p class="edu-land__sub">${esc(TRACKS[track].desc)}</p>
              </div>
              <div class="edu-land__stats" aria-label="Your study progress">
                <div class="edu-land__stat"><strong>🔥 ${streak}d</strong><span>Study Streak</span></div>
                <div class="edu-land__stat"><strong>${revisedCount}/${briefs.length}</strong><span>Briefs Revised</span></div>
                <div class="edu-land__stat"><strong>${quizAnswered ? `${quizRight}/${quizAnswered}` : `${quizzes.length} MCQs`}</strong><span>Warmup Quiz</span></div>
              </div>
            </div>
            <div class="edu-land__controls">
              <div class="edu-land__tracks" role="group" aria-label="Choose exam track">
                ${Object.values(TRACKS).map((t) => `
                  <button type="button" class="edu-track-btn ${t.id === track ? "is-active" : ""}" data-land-track="${t.id}" aria-pressed="${t.id === track}">
                    ${esc(t.short)}
                  </button>`).join("")}
              </div>
              <div class="edu-land__bi" role="group" aria-label="Brief language">
                <button type="button" class="edu-bi-btn ${bi === "en" ? "is-active" : ""}" data-land-bi="en">EN</button>
                <button type="button" class="edu-bi-btn ${bi === "ta" ? "is-active" : ""}" data-land-bi="ta">தமிழ்</button>
                <button type="button" class="edu-bi-btn ${bi === "side" ? "is-active" : ""}" data-land-bi="side">Side-by-Side</button>
              </div>
            </div>
            <div class="edu-land__cta-row">
              <a class="tool-chip tool-chip--gemini" id="secOpenDashBtn" href="dashboard.html"><span class="i3d i3d--glyph" data-i3d="overview">📊</span> Open Full Study Space →</a>
              <button class="tool-chip" type="button" id="secGeminiBriefBtn">✦ AskAzmuth Exam Brief</button>
              <a class="deck-btn" href="dashboard.html#quiz">⏱ Start Timed Mock Test</a>
              <button class="tool-chip" type="button" id="kalamIntroReplay" title="Replay the Dr. A.P.J. Abdul Kalam opening">▶ Kalam intro</button>
              ${profileChip()}
            </div>
          </header>

          <section class="edu-land__block" aria-labelledby="eduShortcutsHeading">
            <div class="edu-land__block-head">
              <h2 id="eduShortcutsHeading">Study Space Shortcuts</h2>
              <p>Jump straight into any tool — your progress saves automatically in this browser.</p>
            </div>
            <div class="edu-land__tools">
              ${SHORTCUTS.map((s) => `
                <a class="edu-tool-card" href="${s.href}">
                  <span class="edu-tool-card__icon" aria-hidden="true">${s.icon}</span>
                  <strong>${esc(s.title)}</strong>
                  <small>${esc(s.desc)}</small>
                </a>`).join("")}
            </div>
          </section>

          <div class="edu-land__grid">
            <section class="edu-land__block" aria-labelledby="eduBriefsHeading">
              <div class="edu-land__block-head">
                <h2 id="eduBriefsHeading">Exam-Tagged Current Affairs</h2>
                <p>GS Paper, TNPSC Unit, NCERT &amp; Samacheer Kalvi notes — distinct from general Home headlines.</p>
              </div>
              <div class="edu-briefs">${briefsHtml || `<p class="edu-land__sub">No briefs for this track yet.</p>`}</div>
            </section>

            <aside class="edu-land__side" aria-label="Daily warmup quiz and upcoming exams">
              <div class="edu-panel">
                <div class="edu-panel__head">
                  <h3>Daily Warmup Quiz</h3>
                  <a href="dashboard.html#quiz" style="font-size:0.76rem;font-weight:700;color:var(--accent,#2563eb);text-decoration:none">Full Tests →</a>
                </div>
                ${quizHtml}
                ${quizAnswered === quizzes.length && quizzes.length > 0 ? `<button type="button" class="deck-btn" id="eduQuizResetBtn">↻ Retry Warmup</button>` : ""}
              </div>

              <div class="edu-panel">
                <div class="edu-panel__head">
                  <h3>Upcoming Exams (${esc(TRACKS[track].short)})</h3>
                  <a href="dashboard.html#exams" style="font-size:0.76rem;font-weight:700;color:var(--accent,#2563eb);text-decoration:none">Calendar →</a>
                </div>
                <div class="edu-exam-list">
                  ${exams.map((ex) => `
                    <div class="edu-exam-item">
                      <div class="edu-exam-item__top">
                        <strong>${esc(ex.name)}</strong>
                        <a href="${esc(ex.url)}" target="_blank" rel="noopener noreferrer">Official ↗</a>
                      </div>
                      <small>${esc(ex.cycle)} · ${esc(ex.pattern)}</small>
                    </div>`).join("")}
                </div>
              </div>
            </aside>
          </div>

          <section class="edu-land__block" aria-labelledby="eduPortalsHeading">
            <div class="edu-land__block-head">
              <h2 id="eduPortalsHeading">Official Textbooks &amp; Portals</h2>
              <p>Free NCERT, Samacheer Kalvi, scholarship &amp; government exam links.</p>
            </div>
            <div class="edu-portals">
              ${portals.map((p) => `
                <a class="edu-portal-card" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">
                  <strong>${esc(p.name)} ↗</strong>
                  <small>${esc(p.sub)}</small>
                </a>`).join("")}
            </div>
          </section>

          <section class="edu-land__live-wrap" aria-labelledby="eduLiveNewsHeading">
            <div class="edu-land__live-head">
              <h2 id="eduLiveNewsHeading">Live Education Updates</h2>
              <button class="deck-btn" type="button" id="secGnewsSyncBtn">↻ Refresh Live News</button>
            </div>
            <div id="secGnewsMount"></div>
          </section>
        </div>`;

      const liveMount = container.querySelector("#secGnewsMount");
      if (liveMount) liveMount.replaceWith(liveResultsEl);

      container.querySelector("#secBackHomeBtn")?.addEventListener("click", () => onBackHome?.());
      container.querySelector("#secGeminiBriefBtn")?.addEventListener("click", () => onAskBrief?.(TRACKS[track]));
      container.querySelector("#kalamIntroReplay")?.addEventListener("click", () => window.DD_KALAM_INTRO?.play());
      const secGnewsEl = liveResultsEl;
      container.querySelector("#secGnewsSyncBtn")?.addEventListener("click", () => onRefreshNews?.(secGnewsEl));

      container.querySelectorAll("[data-land-track]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setTrack(btn.dataset.landTrack);
          render();
        });
      });

      container.querySelectorAll("[data-land-bi]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setBi(btn.dataset.landBi);
          render();
        });
      });

      container.querySelectorAll("[data-rev-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.revToggle;
          const set = readSet(REV_KEY);
          const turningOn = !set.has(id);
          if (turningOn) {
            set.add(id);
            bumpStreak();
          } else {
            set.delete(id);
          }
          saveSet(REV_KEY, set);
          logRevised(id, turningOn);
          render();
        });
      });

      container.querySelectorAll("[data-quiz-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qi = Number(btn.dataset.quizIdx);
          const oi = Number(btn.dataset.optIdx);
          answers.set(`${track}:${qi}`, oi);
          bumpStreak();
          render();
        });
      });

      container.querySelector("#eduQuizResetBtn")?.addEventListener("click", () => {
        quizzes.forEach((_, idx) => answers.delete(`${track}:${idx}`));
        render();
      });

      return secGnewsEl;
    }

    const secGnewsEl = render();
    return secGnewsEl;
  }

  return { mount };
})();
