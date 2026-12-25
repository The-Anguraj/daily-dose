/* ==========================================================================
   Daily Dose — Dual-Track Education Hub v2 (js/education-hub.js)
   Exam-Track Switcher (UPSC · TNPSC · 11th/12th Entrance) ·
   Distraction-Free Focus Mode · Bilingual (EN / தமிழ் / Side-by-Side) ·
   Daily Streak · PDF Compilation Export · Timed Tests + Analytics ·
   Exam Documents Checklist ·
   PYQ Archive · Mains Answer Writing & Mind Map · Quick Notes (NCERT &
   Samacheer Kalvi) · Study Planner · Doubt Forum + AI Tutor ·
   Exams Calendar · Expos & Events (.ics) · Pomodoro + Official Portals
   Runs inside the study space: see dashboard.html and js/study-space.js
   ========================================================================== */

(() => {
  const TRACK_MODE_KEY = "dd-edu-track-mode-v2";
  const BI_MODE_KEY = "dd-edu-bi-mode-v2";
  const REV_KEY = "dd-edu-revised-v1";
  const TRACK_EX_KEY = "dd-edu-tracked-exams-v1";
  const SAVED_EV_KEY = "dd-edu-saved-events-v1";
  const POMO_KEY = "dd-edu-pomo-sessions-v1";
  const STREAK_KEY = "dd-edu-streak-v2";
  const PLANNER_KEY = "dd-edu-planner-v2";
  const DOUBTS_KEY = "dd-edu-doubts-v2";
  const TEST_HIST_KEY = "dd-edu-test-history-v1";
  const DAILY_LOG_KEY = "dd-edu-daily-log-v1";
  const POMO_MIN_KEY = "dd-edu-pomo-minutes-v1";
  const WEEKLY_DONE_KEY = "dd-edu-weekly-done-v1";
  const DOCS_READY_KEY = "dd-edu-docs-ready-v1";

  const TRACK_INFO = {
    upsc: { label: "UPSC Civil Services", sub: "GS1–GS4 syllabus tags, Mains answer writing, Prelims PYQs & PDF digests." },
    tnpsc: { label: "TNPSC Group 1, 2, 2A & 4", sub: "Side-by-side தமிழ் & English notes, Unit VIII/IX heritage & Samacheer Kalvi alignment." },
    entrance: { label: "11th & 12th Entrance (JEE · NEET · CUET)", sub: "Tiered tests with analytics, NCERT/Samacheer formula sheets, study planner & AI doubts." }
  };

  const readJSON = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k) || "null") ?? fallback; } catch (_) { return fallback; }
  };
  const readTrack = () => {
    try { const t = localStorage.getItem(TRACK_MODE_KEY); if (TRACK_INFO[t]) return t; } catch (_) {}
    return "upsc";
  };
  const saveTrack = (t) => {
    try { localStorage.setItem(TRACK_MODE_KEY, t); } catch (_) {}
  };
  const readBiMode = () => {
    try { const m = localStorage.getItem(BI_MODE_KEY); if (["en", "ta", "side"].includes(m)) return m; } catch (_) {}
    return "side"; // "en" | "ta" | "side"
  };

  const readSet = (k) => {
    try { return new Set(JSON.parse(localStorage.getItem(k) || "[]")); } catch (_) { return new Set(); }
  };
  const saveSet = (k, s) => {
    try { localStorage.setItem(k, JSON.stringify([...s])); } catch (_) {}
  };
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* Local calendar day (not UTC — otherwise Indian mornings before 5:30 count as yesterday) */
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  /* A streak is only alive if the last study day was today or yesterday */
  function getStreakData() {
    try {
      const s = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
      if (s && (s.last === dayKey() || s.last === dayKey(-1))) return s;
    } catch (_) {}
    return { count: 0, last: "" };
  }

  function bumpStreak() {
    const s = getStreakData();
    if (s.last === dayKey()) return s.count;
    s.count = (s.count || 0) + 1;
    s.last = dayKey();
    try { localStorage.setItem(STREAK_KEY, JSON.stringify(s)); } catch (_) {}
    return s.count;
  }

  /* Study log for the dashboard chart. One entry per action per day, so repeating or
     undoing something can't inflate it. Older saves hold a plain number for the day. */
  const activityPoints = (day) => (typeof day === "number" ? day : Object.values(day || {}).reduce((a, b) => a + b, 0));
  function updateDailyLog(change) {
    const log = readJSON(DAILY_LOG_KEY, {});
    const saved = log[dayKey()];
    const today = typeof saved === "number" ? { earlier: saved } : saved || {};
    change(today);
    log[dayKey()] = today;
    try { localStorage.setItem(DAILY_LOG_KEY, JSON.stringify(log)); } catch (_) {}
  }
  const logActivity = (action, points) => updateDailyLog((today) => { today[action] = points; });
  const undoActivity = (action) => updateDailyLog((today) => { delete today[action]; });

  function recordTestAttempt(attempt) {
    const hist = [attempt, ...readJSON(TEST_HIST_KEY, [])].slice(0, 12);
    try { localStorage.setItem(TEST_HIST_KEY, JSON.stringify(hist)); } catch (_) {}
  }

  /* The planner is a daily checklist, so ticks only apply to the day they were made */
  function readPlannerDone() {
    const saved = readJSON(PLANNER_KEY, null);
    return new Set(saved?.day === dayKey() ? saved.done : []);
  }

  const readFocus = () => {
    const sessions = Number(readJSON(POMO_KEY, 0)) || 0;
    return { sessions, minutes: Number(readJSON(POMO_MIN_KEY, null) ?? sessions * 25) || 0 };
  };

  function shuffled(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Tells the sidebar, the board and the overview to redraw */
  const announce = () => window.dispatchEvent(new Event("dd-study-change"));

  /* Current-affairs briefs for an exam, or all of them if it has none of its own */
  const affairsFor = (track) => {
    const all = window.DD_EDU_DATA.CURRENT_AFFAIRS;
    const own = all.filter((c) => c.tracks.includes(track));
    return own.length ? own : all;
  };

  /* Focus timer. It counts to a deadline because browsers slow down timers in background tabs. */
  const pomo = {
    total: 25 * 60,
    rem: 25 * 60,
    endAt: 0,
    timer: 0,
    sessions: readFocus().sessions,
    onChange: null
  };

  function pomoStop() {
    clearInterval(pomo.timer);
    pomo.timer = 0;
  }

  function pomoTick() {
    pomo.rem = Math.max(0, Math.ceil((pomo.endAt - Date.now()) / 1000));
    if (pomo.rem === 0) {
      pomoStop();
      /* Breaks don't count as focus sessions */
      if (pomo.total >= 25 * 60) {
        const saved = readFocus();
        const minutes = saved.minutes + pomo.total / 60;
        pomo.sessions = saved.sessions + 1;
        try {
          localStorage.setItem(POMO_KEY, String(pomo.sessions));
          localStorage.setItem(POMO_MIN_KEY, String(minutes));
        } catch (_) {}
        bumpStreak();
        logActivity(`focus-${Date.now()}`, 3);
        announce();
      }
      playDoneChime();
    }
    pomo.onChange?.();
  }

  function pomoStart() {
    if (pomo.timer) return;
    if (pomo.rem === 0) pomo.rem = pomo.total;
    pomo.endAt = Date.now() + pomo.rem * 1000;
    pomo.timer = setInterval(pomoTick, 1000);
  }

  function playDoneChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.52);
    } catch (_) {}
  }

  const hasConfirmedDates = (ev) => Boolean(ev.start && ev.end && ev.end >= dayKey());

  /* Confirmed dates -> the event itself. Otherwise -> a one-day "check the dates"
     reminder on the 1st of the next month it usually opens in. */
  function icsDates(ev) {
    const compact = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    let start, end;
    if (hasConfirmedDates(ev)) {
      start = new Date(`${ev.start}T00:00:00`);
      end = new Date(`${ev.end}T00:00:00`);
    } else {
      const now = new Date();
      const y = now.getFullYear();
      start = ev.months
        .flatMap((m) => [new Date(y, m - 1, 1), new Date(y + 1, m - 1, 1)])
        .filter((d) => d > now)
        .sort((a, b) => a - b)[0];
      end = new Date(start);
    }
    end.setDate(end.getDate() + 1); /* all-day DTEND is exclusive */
    return { start: compact(start), end: compact(end) };
  }

  function downloadICS(ev) {
    const confirmed = hasConfirmedDates(ev);
    const { start, end } = icsDates(ev);
    const icsText = (s) => String(s).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
    const note = confirmed ? "" : `Reminder only: usual window is ${ev.when}. Confirm the exact dates on the official site. `;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Daily Dose//Education Hub//EN",
      "BEGIN:VEVENT",
      `UID:${ev.id}-${start}@daily-dose`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `SUMMARY:${icsText(confirmed ? ev.title : `Check dates: ${ev.title}`)}`,
      `DESCRIPTION:${icsText(`${note}${ev.desc} (${ev.url})`)}`,
      `LOCATION:${icsText(ev.where)}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${ev.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  /* Printable PDF Compilation Generator (Daily / Micro / Monthly) */
  function openPdfCompilation(kind, track, biMode, items, extras = { pyqs: [], notes: [] }) {
    const pts = (list) => (kind === "micro" ? list.slice(0, 1) : list);
    const labelMap = { daily: "Daily Current Affairs Digest", micro: "Micro Revision Capsule", monthly: "Monthly Study Compilation" };
    const title = `${track.toUpperCase()} — ${labelMap[kind] || "Study Digest"}`;
    const dateStr = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <style>
        body { font-family: Inter, system-ui, sans-serif; color: #111827; max-width: 820px; margin: 24px auto; padding: 0 20px; line-height: 1.55; }
        header { border-bottom: 3px solid #1d4ed8; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
        h1 { margin: 0; font-size: 22px; } .sub { font-size: 12px; color: #475569; }
        article { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; margin-bottom: 14px; break-inside: avoid; }
        .tag { display: inline-block; font-size: 11px; font-weight: 700; color: #1d4ed8; background: #eff6ff; padding: 2px 8px; border-radius: 99px; margin-right: 6px; }
        .ta { color: #1e293b; background: #f8fafc; padding: 6px 10px; border-radius: 6px; margin-top: 6px; }
        .meta { font-size: 11px; color: #475569; margin-top: 6px; }
        @media print { .noprint { display: none; } }
      </style></head><body>
      <header><div><h1>Daily Dose — ${esc(title)}</h1><div class="sub">Generated ${esc(dateStr)} · Print or Save as PDF for offline revision</div></div>
      <button class="noprint" onclick="window.print()" style="padding:8px 14px;background:#1d4ed8;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer">Print / Save PDF</button></header>
      ${items
        .map(
          (c) => `<article>
          <div><span class="tag">${esc(c.gs)}</span><span class="tag">${esc(c.tnpscUnit)}</span></div>
          ${biMode !== "ta" ? `<h3 style="margin:6px 0 4px">${esc(c.title)}</h3><ul>${pts(c.points).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          ${biMode !== "en" ? `<div class="ta"><strong>${esc(c.titleTa)}</strong><ul>${pts(c.pointsTa).map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
          <div class="meta">${kind === "micro" ? "" : `<strong>Textbook Context:</strong> ${esc(c.textbook)}<br>`}<strong>${esc(c.angle)}</strong></div>
        </article>`
        )
        .join("")}
      ${extras.notes.length ? `<h2>Quick Notes &amp; Formulas</h2>${extras.notes.map((n) => `<article><span class="tag">${esc(n.subject)}</span><strong>${esc(n.title)}</strong><div class="ta">${esc(n.formula)}</div></article>`).join("")}` : ""}
      ${extras.pyqs.length ? `<h2>Practice Questions</h2>${extras.pyqs.map((p) => `<article><span class="tag">${esc(p.topic)}</span><strong>${esc(p.q)}</strong><div class="meta"><strong>Answer:</strong> ${esc(p.a)}<br>${esc(p.exp)}</div></article>`).join("")}` : ""}
      </body></html>`;
    const win = window.open("", "_blank", "width=920,height=740");
    if (!win) {
      alert("Please allow pop-ups briefly to open the printable PDF compilation.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  function mount(container) {
    const DATA = window.DD_EDU_DATA;

    let activeTrack = readTrack();
    let biMode = readBiMode();
    let gsFilter = "All";
    let testLevel = "all"; // "all" | "topic" | "unit" | "subject" | "mock"
    let noteFilter = "All";
    let evFilter = "All";
    let pyqSearch = "";
    let focusMode = false;

    let docExamFilter = "all";

    /* Progress saved in this browser */
    let revised, tracked, savedEv, docsReady, plannerDone, doubts;
    const readProgress = () => {
      revised = readSet(REV_KEY);
      tracked = readSet(TRACK_EX_KEY);
      savedEv = readSet(SAVED_EV_KEY);
      docsReady = readSet(DOCS_READY_KEY);
      plannerDone = readPlannerDone();
      doubts = [...readJSON(DOUBTS_KEY, DATA.SEED_DOUBTS)];
      pomo.sessions = readFocus().sessions;
    };
    readProgress();

    /* Test engine state */
    let testAnswers = {};
    let testSubmitted = false;
    let testStartMs = Date.now();
    let testEndMs = 0;
    let optOrder = new Map(); /* question -> shuffled option order, kept for the whole attempt */

    /* Countdown for timed tests. Counts to a deadline, because browsers slow down
       timers in background tabs. */
    const timed = { total: 10 * 60, rem: 10 * 60, endAt: 0, running: false, used: false, weeklyId: "" };
    const timedStop = () => {
      if (timed.running) timed.rem = Math.max(0, Math.ceil((timed.endAt - Date.now()) / 1000));
      timed.running = false;
    };
    const timedStart = () => {
      timed.endAt = Date.now() + timed.rem * 1000;
      timed.running = timed.used = true;
    };

    const resetTest = () => {
      timed.running = timed.used = false;
      timed.rem = timed.total;
      timed.weeklyId = "";
      testAnswers = {};
      testSubmitted = false;
      testStartMs = Date.now();
      testEndMs = 0;
      optOrder = new Map();
    };

    /* Another exam, level or test clears the answers, so ask first */
    const testInProgress = () => !testSubmitted && (timed.running || Object.keys(testAnswers).length > 0);
    const mayDropTest = () => !testInProgress() || confirm("You have a test in progress. Leave it and lose your answers?");

    let plannerHours = 4;

    const root = document.createElement("section");
    root.id = "eduHubRoot";
    root.className = "edu-hub";
    root.setAttribute("aria-label", "Dual-Track Education Hub");

    root.innerHTML = `
      <!-- 1. Dual-Track Switcher + Streak + Focus Mode -->
      <div class="edu-track-bar">
        <div class="edu-tracks" role="group" aria-label="Choose exam track">
          <button type="button" class="edu-track-btn" data-track="upsc">🏛 UPSC Civil Services</button>
          <button type="button" class="edu-track-btn" data-track="tnpsc">📜 TNPSC (Gr 1, 2, 2A, 4)</button>
          <button type="button" class="edu-track-btn" data-track="entrance">🎯 11th &amp; 12th Entrance</button>
        </div>
        <div class="edu-track-tools">
          <span class="edu-streak-pill" id="eduStreakPill" title="Daily study streak">🔥 0-Day Streak</span>
          <button type="button" class="edu-focus-btn" id="eduFocusBtn" title="Toggle distraction-free reading mode">🧘 Focus Mode</button>
        </div>
      </div>

      <!-- Hero Banner -->
      <div class="edu-hub__banner">
        <div>
          <span class="edu-hub__kicker">● Dual-Track Learning Platform</span>
          <h2 id="eduTrackHeading">${TRACK_INFO[activeTrack].label}</h2>
          <p id="eduTrackSub">${TRACK_INFO[activeTrack].sub}</p>
        </div>
        <div class="edu-hub__stats">
          <div class="edu-kpi"><strong id="eduKpiRev">0/${DATA.CURRENT_AFFAIRS.length}</strong><span>Revised</span></div>
          <div class="edu-kpi"><strong id="eduKpiTrack">${tracked.size}</strong><span>Exams</span></div>
          <div class="edu-kpi"><strong id="eduKpiStreak">${getStreakData().count}</strong><span>Streak</span></div>
          <div class="edu-kpi"><strong id="eduKpiPomo">${pomo.sessions}</strong><span>Focus Sets</span></div>
        </div>
      </div>

      <!-- Primary Hub Navigation Tabs -->
      <div class="edu-tabs" role="tablist" aria-label="Education hub tools">
        <button class="edu-tab is-active" type="button" data-edu-tab="affairs">📰 Current Affairs</button>
        <button class="edu-tab" type="button" data-edu-tab="quiz">🧠 Tests &amp; Analytics</button>
        <button class="edu-tab" type="button" data-edu-tab="mains">✍️ Mains &amp; Mind Map</button>
        <button class="edu-tab" type="button" data-edu-tab="pyq">📚 PYQ Archive</button>
        <button class="edu-tab" type="button" data-edu-tab="notes">📖 Quick Notes</button>
        <button class="edu-tab" type="button" data-edu-tab="planner">🗓 Study Planner</button>
        <button class="edu-tab" type="button" data-edu-tab="doubts">💬 Doubt Forum</button>
        <button class="edu-tab" type="button" data-edu-tab="exams">📅 Exams Calendar</button>
        <button class="edu-tab" type="button" data-edu-tab="docs">📄 Exam Docs</button>
        <button class="edu-tab" type="button" data-edu-tab="events">🏛 Expos &amp; Events</button>
        <button class="edu-tab" type="button" data-edu-tab="tools">⏱ Timer &amp; Portals</button>
      </div>

      <!-- Current Affairs Panel -->
      <div class="edu-panel" data-edu-panel="affairs">
        <div class="edu-toolbar">
          <div class="edu-chips" id="eduGsChips">
            ${["All", "GS-I", "GS-II", "GS-III", "GS-IV"]
              .map((g, i) => `<button type="button" class="edu-chip${i === 0 ? " is-active" : ""}" data-gs="${g}">${g}</button>`)
              .join("")}
          </div>
          <div class="edu-bi-toggle" role="group" aria-label="Bilingual display mode">
            <button type="button" class="edu-bi-btn" data-bi="en">EN</button>
            <button type="button" class="edu-bi-btn" data-bi="ta">தமிழ்</button>
            <button type="button" class="edu-bi-btn" data-bi="side">Side-by-Side</button>
          </div>
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap">
            <button type="button" class="edu-btn-sm edu-btn-sm--pdf" data-pdf="daily">⤓ Daily PDF</button>
            <button type="button" class="edu-btn-sm edu-btn-sm--pdf" data-pdf="micro">⤓ Micro PDF</button>
            <button type="button" class="edu-btn-sm edu-btn-sm--pdf" data-pdf="monthly">⤓ Monthly PDF</button>
          </div>
        </div>
        <div class="edu-toolbar" style="margin-top:-0.35rem">
          <div class="edu-progress-wrap">
            <span id="eduRevText">Revised ${revised.size} of ${DATA.CURRENT_AFFAIRS.length}</span>
            <div class="edu-progress-bar"><span id="eduRevBar" style="width:${Math.round((revised.size / DATA.CURRENT_AFFAIRS.length) * 100)}%"></span></div>
          </div>
        </div>
        <div class="edu-grid-2" id="eduAffairsGrid"></div>
      </div>

      <!-- Tiered Test Engine + Countdown Timing Test + Analytics Panel -->
      <div class="edu-panel" data-edu-panel="quiz" hidden>
        <div class="quiz-box">
          <div class="quiz-head">
            <div>
              <h3 style="font-size:1.05rem;font-weight:800" id="eduQuizTitle">Weekly &amp; Timed Test Engine</h3>
              <p class="edu-note">Pick a duration &amp; start the countdown — test auto-submits at 00:00 with full analytics.</p>
            </div>
            <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap">
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="eduQuizSubmit">✓ Submit Test</button>
              <button type="button" class="edu-btn-sm" id="eduQuizReset">↻ Reset</button>
            </div>
          </div>

          <div class="timed-bar" id="eduTimedBar">
            <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap">
              <span class="timed-clock" id="eduQuizTimer" role="timer">⏱ 10:00</span>
              <span class="edu-note" id="eduTimedStatus">Ready · Pick time &amp; press Start</span>
            </div>
            <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap">
              ${[5, 10, 20, 30, 60]
                .map((m) => `<button type="button" class="edu-chip${m === 10 ? " is-active" : ""}" data-tpreset="${m}">${m}m</button>`)
                .join("")}
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="eduTimedStartBtn">▶ Start</button>
              <button type="button" class="edu-btn-sm" id="eduTimedPauseBtn">❚❚ Pause</button>
            </div>
            <div class="timed-progress"><span id="eduTimedFill" style="width:100%"></span></div>
          </div>

          <div class="edu-chips" id="eduLevelChips">
            ${[
              ["all", "All Levels"],
              ["topic", "Topic Test"],
              ["unit", "Unit Test"],
              ["subject", "Subject Test"],
              ["mock", "Full Mock"]
            ]
              .map(([k, l], i) => `<button type="button" class="edu-chip${i === 0 ? " is-active" : ""}" data-lvl="${k}">${l}</button>`)
              .join("")}
          </div>
          <div id="eduAnalyticsBox" hidden></div>
          <div id="eduQuizList" style="display:flex;flex-direction:column;gap:0.75rem"></div>
        </div>
      </div>

      <!-- Exam Application Upload Documents Checklist Panel -->
      <div class="edu-panel" data-edu-panel="docs" hidden>
        <div class="edu-panel-card">
          <div class="quiz-head">
            <div>
              <h3 style="font-size:1.05rem;font-weight:800">Exam Application Documents Checklist</h3>
              <p class="edu-note">General documents typically required to upload when filling UPSC, TNPSC, JEE, NEET &amp; CUET applications. Always verify exact KB/pixel limits in the official year notification.</p>
            </div>
            <div class="edu-progress-wrap">
              <span id="eduDocsProgressText">0 / ${DATA.EXAM_DOCUMENTS.length} Ready</span>
              <div class="edu-progress-bar"><span id="eduDocsProgressBar" style="width:0%"></span></div>
            </div>
          </div>
          <div class="edu-chips" id="eduDocsFilterChips">
            ${[
              ["all", "All Exams"],
              ["upsc", "UPSC CSE"],
              ["tnpsc", "TNPSC (Gr 1/2/2A/4)"],
              ["jee", "JEE Main"],
              ["neet", "NEET UG"],
              ["cuet", "CUET UG"]
            ]
              .map(([k, l], i) => `<button type="button" class="edu-chip${i === 0 ? " is-active" : ""}" data-docexam="${k}">${l}</button>`)
              .join("")}
          </div>
          <div class="docs-grid" id="eduDocsGrid"></div>
        </div>
      </div>

      <!-- Mains Answer Writing & Mind Map -->
      <div class="edu-panel" data-edu-panel="mains" hidden>
        <div class="edu-grid-2">
          <div class="edu-panel-card mains-box">
            <span class="gs-pill gs-pill--gs2" id="mainsBadge" style="align-self:flex-start"></span>
            <h3 style="font-size:1rem;font-weight:800;line-height:1.4" id="mainsQuestion"></h3>
            <textarea class="mains-ta" id="mainsAnswerInput" placeholder="Draft your structured answer (Intro → Body → Way Forward)…"></textarea>
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem">
              <span class="edu-note" id="mainsWordCount">0 words (Target: 150–250)</span>
              <div style="display:flex;gap:0.4rem">
                <button type="button" class="edu-btn-sm" id="mainsBlueprintToggle">Show Model Outline</button>
                <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="mainsEvalAiBtn">✦ Evaluate with AI</button>
              </div>
            </div>
            <div class="mains-blueprint" id="mainsBlueprint" hidden></div>
          </div>

          <div class="mindmap-wrap">
            <span class="edu-note" style="font-weight:800;text-transform:uppercase;letter-spacing:0.08em">Visual Revision Mind Map</span>
            <div class="mindmap-center">${esc(DATA.MIND_MAP.center)}</div>
            <div class="mindmap-branches">
              ${DATA.MIND_MAP.branches
                .map(
                  (b) => `<div class="mindmap-node" style="--node-c:${b.color}">
                    <h4>${esc(b.title)}</h4>
                    <ul>${b.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>

      <!-- PYQ Archive -->
      <div class="edu-panel" data-edu-panel="pyq" hidden>
        <div class="edu-toolbar">
          <input type="search" class="edu-search" id="eduPyqSearch" placeholder="Search PYQs (e.g. Polity, Keezhadi, Nephron, Weber)…" />
          <span class="edu-note" id="eduPyqCount"></span>
        </div>
        <div class="edu-grid-2" id="eduPyqGrid"></div>
      </div>

      <!-- Textbook-Aligned Quick Notes & Formula Sheets -->
      <div class="edu-panel" data-edu-panel="notes" hidden>
        <div class="edu-toolbar">
          <div class="edu-chips" id="eduNoteChips">
            ${["All", "NCERT", "Samacheer Kalvi"]
              .map((b, i) => `<button type="button" class="edu-chip${i === 0 ? " is-active" : ""}" data-board="${b}">${b}</button>`)
              .join("")}
          </div>
        </div>
        <div class="edu-grid-2" id="eduNotesGrid"></div>
      </div>

      <!-- Guided Study Planner -->
      <div class="edu-panel" data-edu-panel="planner" hidden>
        <div class="edu-panel-card">
          <div class="quiz-head">
            <div>
              <h3 style="font-size:1.05rem;font-weight:800">Guided Daily Study Planner</h3>
              <p class="edu-note">Select your available study hours to map your daily checklist for <strong id="plannerTrackName"></strong>.</p>
            </div>
            <div class="edu-chips" id="eduHoursChips">
              ${[2, 4, 6, 8]
                .map((h) => `<button type="button" class="edu-chip${h === plannerHours ? " is-active" : ""}" data-hrs="${h}">${h}h / day</button>`)
                .join("")}
            </div>
          </div>
          <div class="edu-progress-wrap">
            <span id="plannerProgText">0% complete</span>
            <div class="edu-progress-bar" style="width:180px"><span id="plannerProgBar" style="width:0%"></span></div>
          </div>
          <div id="eduPlannerList" style="display:flex;flex-direction:column;gap:0.5rem"></div>
        </div>
      </div>

      <!-- Doubt-Clearing Forum + AI Study Helper -->
      <div class="edu-panel" data-edu-panel="doubts" hidden>
        <div class="edu-panel-card">
          <div class="quiz-head">
            <div>
              <h3 style="font-size:1.02rem;font-weight:800">Subject-Wise Doubt Board &amp; AI Study Helper</h3>
              <p class="edu-note">Post doubts locally or tap ✦ Ask AI Tutor for step-by-step hints powered by AskAzmuth.</p>
            </div>
          </div>
          <form class="doubt-form" id="eduDoubtForm">
            <select id="eduDoubtSubject">
              <option>Polity</option><option>History / TN Heritage</option><option>General Tamil</option>
              <option>Economy</option><option>Physics</option><option>Chemistry</option><option>Biology</option><option>Maths</option>
            </select>
            <input type="text" id="eduDoubtInput" required placeholder="Type your doubt or problem statement…" />
            <button type="submit" class="edu-btn-sm">Post Doubt</button>
            <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="eduAskAiTutorBtn">✦ Ask AI Tutor</button>
          </form>
          <div class="edu-grid-2" id="eduDoubtsGrid"></div>
        </div>
      </div>

      <!-- Exams Notification & Calendar Hub -->
      <div class="edu-panel" data-edu-panel="exams" hidden>
        <p class="edu-note">Includes UPSC, TNPSC Group 1, 2, 2A &amp; 4, JEE, NEET, CUET, SSC &amp; NDA. Always verify official dates on the linked portal.</p>
        <div class="edu-grid-3" id="eduExamsGrid"></div>
      </div>

      <!-- Expos, Events & Scholarships -->
      <div class="edu-panel" data-edu-panel="events" hidden>
        <div class="edu-chips" id="eduEvChips">
          ${["All", "Expos", "Scholarships", "Hackathons", "Fairs"]
            .map((t, i) => `<button type="button" class="edu-chip${i === 0 ? " is-active" : ""}" data-evtype="${t}">${t}</button>`)
            .join("")}
        </div>
        <div class="edu-grid-3" id="eduEventsGrid"></div>
      </div>

      <!-- Pomodoro Focus Timer + Official Portals -->
      <div class="edu-panel" data-edu-panel="tools" hidden>
        <div class="study-split">
          <div class="pomo-card">
            <span class="edu-hub__kicker">● Focus Study Timer</span>
            <div class="pomo-clock" id="pomoClock">25:00</div>
            <div class="pomo-bar"><span id="pomoBarFill" style="width:0%"></span></div>
            <div class="pomo-presets">
              <button type="button" class="edu-btn-sm" data-pomo-min="25">25m Focus</button>
              <button type="button" class="edu-btn-sm" data-pomo-min="50">50m Deep</button>
              <button type="button" class="edu-btn-sm" data-pomo-min="5">5m Break</button>
            </div>
            <div class="pomo-controls">
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" id="pomoStartBtn">▶ Start</button>
              <button type="button" class="edu-btn-sm" id="pomoPauseBtn">❚❚ Pause</button>
              <button type="button" class="edu-btn-sm" id="pomoResetBtn">↻ Reset</button>
            </div>
            <span style="font-size:0.74rem;color:rgba(203,213,225,0.8)">Sessions completed: <strong id="pomoSessions">${pomo.sessions}</strong></span>
          </div>
          <div class="portals-card">
            <h3 style="font-size:1rem;font-weight:800">Official Student &amp; Aspirant Portals</h3>
            <p class="edu-note">Direct links to UPSC, TNPSC, NCERT, Samacheer Kalvi, NTA &amp; scholarship portals.</p>
            <div class="portals-grid">
              ${DATA.PORTALS.map((p) => `<a class="portal-tile" href="${p.url}" target="_blank" rel="noopener noreferrer"><strong>${esc(p.name)} ↗</strong><span>${esc(p.sub)}</span></a>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    container.appendChild(root);
    window.DD_LANG?.mountEduBar?.(root);

    const setFocusMode = (on) => {
      focusMode = on;
      document.body.classList.toggle("edu-focus-mode", on);
      const fb = root.querySelector("#eduFocusBtn");
      fb.classList.toggle("is-on", on);
      fb.textContent = on ? "✕ Exit Focus Mode" : "🧘 Focus Mode";
    };
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !focusMode) return;
      /* Let Escape close an open dialog, the AI drawer or the language list first */
      if (document.querySelector("dialog[open], .gemini-drawer.is-open, .lang-popover:not([hidden])")) return;
      setFocusMode(false);
    }, true);

    const updateTimedUI = () => {
      const mm = String(Math.floor(timed.rem / 60)).padStart(2, "0");
      const ss = String(timed.rem % 60).padStart(2, "0");
      const bar = root.querySelector("#eduTimedBar");
      root.querySelector("#eduQuizTimer").textContent = `⏱ ${mm}:${ss}`;
      root.querySelector("#eduTimedFill").style.width = `${Math.round((timed.rem / timed.total) * 100)}%`;
      bar.classList.toggle("is-warn", timed.running && timed.rem <= 60 && timed.rem > 30);
      bar.classList.toggle("is-danger", timed.running && timed.rem <= 30);
      root.querySelectorAll("[data-tpreset]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.tpreset) * 60 === timed.total));
      root.querySelector("#eduTimedStatus").textContent = testSubmitted
        ? "Submitted · See analytics below"
        : timed.running
          ? timed.weeklyId ? "Weekly timed test running…" : "Countdown running — auto-submits at 00:00"
          : timed.used ? "Paused · Press Start to continue" : "Ready · Pick time & press Start";
    };

    /* Live countdown */
    setInterval(() => {
      if (!timed.running) return;
      timed.rem = Math.max(0, Math.ceil((timed.endAt - Date.now()) / 1000));
      if (timed.rem === 0) finishTest();
      else updateTimedUI();
    }, 500);

    const finishTest = () => {
      if (testSubmitted) return;
      timedStop();
      testSubmitted = true;
      testEndMs = Date.now();
      /* A test with nothing answered isn't an attempt */
      if (Object.keys(testAnswers).length) {
        const list = getVisibleQuestions();
        const subjects = {}; /* subject -> [correct, asked] */
        let correct = 0;
        list.forEach((q, i) => {
          const s = (subjects[q.topic.split(" · ")[0]] ??= [0, 0]);
          s[1]++;
          if (testAnswers[i] === q.ans) { s[0]++; correct++; }
        });
        const acc = Math.round((correct / list.length) * 100);
        recordTestAttempt({
          date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          track: activeTrack,
          level: timed.weeklyId ? "WEEKLY" : testLevel.toUpperCase(),
          correct,
          total: list.length,
          acc,
          avgSec: Math.max(1, Math.round(testSeconds() / list.length)),
          subjects
        });
        if (timed.weeklyId) {
          const done = { ...readJSON(WEEKLY_DONE_KEY, {}), [timed.weeklyId]: { acc, correct, total: list.length, date: dayKey() } };
          try { localStorage.setItem(WEEKLY_DONE_KEY, JSON.stringify(done)); } catch (_) {}
        }
        /* Wrong answers go to the Mistake notebook (js/revise.js) */
        window.dispatchEvent(new CustomEvent("dd-test-answers", {
          detail: { track: activeTrack, items: list.map((q, i) => ({ q, picked: testAnswers[i] })) }
        }));
        logActivity(`test-${testEndMs}`, 2);
        bumpStreak();
        playDoneChime();
      }
      syncTopUI();
      updateTimedUI();
      renderQuiz();
      announce();
    };

    /* With the countdown: time it ran, without the pauses. Otherwise: time since the test opened. */
    const testSeconds = () => Math.max(1, timed.used ? timed.total - timed.rem : Math.round((testEndMs - testStartMs) / 1000));

    /* A fresh test with its countdown already running. Returns false if the student keeps the current one. */
    const startTimed = ({ minutes, level = "all", weeklyId = "" }) => {
      if (!mayDropTest()) return false;
      testLevel = level;
      timed.total = minutes * 60;
      resetTest();
      timed.weeklyId = weeklyId;
      timedStart();
      root.querySelectorAll("[data-lvl]").forEach((b) => b.classList.toggle("is-active", b.dataset.lvl === testLevel));
      updateTimedUI();
      renderQuiz();
      return true;
    };

    const openTab = (id) => {
      root.querySelectorAll("[data-edu-tab]").forEach((b) => b.classList.toggle("is-active", b.dataset.eduTab === id));
      root.querySelectorAll("[data-edu-panel]").forEach((p) => (p.hidden = p.dataset.eduPanel !== id));
    };

    /* Every browser tab keeps its own exam; a new one starts with the exam chosen last */
    const setTrack = (track) => {
      if (track === activeTrack || !mayDropTest()) return;
      activeTrack = track;
      saveTrack(track);
      resetTest();
      renderAll();
      announce();
    };

    const setDocReady = (id, ready) => {
      if (docsReady.has(id) === ready) return;
      if (ready) { docsReady.add(id); logActivity(`doc-${id}`, 1); }
      else { docsReady.delete(id); undoActivity(`doc-${id}`); }
      saveSet(DOCS_READY_KEY, docsReady);
      renderDocs();
      announce();
    };

    const syncTopUI = () => {
      root.querySelectorAll("[data-track]").forEach((b) => b.classList.toggle("is-active", b.dataset.track === activeTrack));
      root.querySelectorAll("[data-bi]").forEach((b) => b.classList.toggle("is-active", b.dataset.bi === biMode));
      root.querySelector("#eduTrackHeading").textContent = TRACK_INFO[activeTrack].label;
      root.querySelector("#eduTrackSub").textContent = TRACK_INFO[activeTrack].sub;
      const streak = getStreakData().count;
      root.querySelector("#eduStreakPill").textContent = `🔥 ${streak}-Day Streak`;
      root.querySelector("#eduKpiStreak").textContent = String(streak);
      root.querySelector("#eduKpiRev").textContent = `${revised.size}/${DATA.CURRENT_AFFAIRS.length}`;
      root.querySelector("#eduKpiTrack").textContent = String(tracked.size);
      root.querySelector("#eduKpiPomo").textContent = String(pomo.sessions);
      root.querySelector("#eduRevText").textContent = `Revised ${revised.size} of ${DATA.CURRENT_AFFAIRS.length}`;
      root.querySelector("#eduRevBar").style.width = `${Math.round((revised.size / DATA.CURRENT_AFFAIRS.length) * 100)}%`;
      root.querySelector("#plannerTrackName").textContent = TRACK_INFO[activeTrack].label;
    };

    const getVisibleAffairs = () => affairsFor(activeTrack).filter((c) => gsFilter === "All" || c.gs === gsFilter);

    const renderAffairs = () => {
      const list = getVisibleAffairs();
      const grid = root.querySelector("#eduAffairsGrid");
      if (!list.length) {
        grid.innerHTML = `<p class="edu-note">No ${esc(gsFilter)} stories for ${esc(TRACK_INFO[activeTrack].label)} yet — choose "All" to see everything.</p>`;
        return;
      }
      grid.innerHTML = list
        .map((c) => {
          const done = revised.has(c.id);
          return `
            <article class="ca-card${done ? " is-revised" : ""}">
              <div class="ca-card__head">
                <div class="ca-card__tags">
                  <span class="gs-pill ${c.gsClass}">${esc(c.gs)}</span>
                  <span class="gs-pill gs-pill--tn">${esc(c.tnpscUnit)}</span>
                </div>
                <span style="font-size:0.66rem;color:var(--text-muted);font-weight:700">${esc(c.source)}</span>
              </div>
              <div class="ca-card__bi-grid${biMode === "side" ? " is-side" : ""}">
                ${biMode !== "ta" ? `<div class="ca-lang-pane"><span class="ca-lang-tag">English</span><h3 class="ca-card__title">${esc(c.title)}</h3><ul class="ca-card__points">${c.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
                ${biMode !== "en" ? `<div class="ca-lang-pane"><span class="ca-lang-tag">தமிழ்</span><h3 class="ca-card__title">${esc(c.titleTa)}</h3><ul class="ca-card__points">${c.pointsTa.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
              </div>
              <div class="ca-card__textbook">📘 Static Link: ${esc(c.textbook)}</div>
              <div class="ca-card__angle"><strong>${esc(c.angle)}</strong></div>
              <div class="ca-card__foot">
                <button type="button" class="edu-btn-sm${done ? " is-done" : ""}" data-rev-id="${c.id}">${done ? "✓ Revised" : "○ Mark Revised"}</button>
                <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-ca-ai="${c.id}">✦ AI Notes</button>
              </div>
            </article>`;
        })
        .join("");
    };

    const getVisibleQuestions = () => {
      const byTrack = DATA.QUIZ_BANK.filter((q) => q.track === activeTrack);
      return testLevel === "all" ? byTrack : byTrack.filter((q) => q.level === testLevel);
    };

    const renderQuiz = () => {
      const list = getVisibleQuestions();
      const box = root.querySelector("#eduAnalyticsBox");
      if (testSubmitted && list.length) {
        let correct = 0, wrong = 0, skipped = 0;
        list.forEach((q, i) => {
          const pick = testAnswers[i];
          if (pick === undefined) skipped++;
          else if (pick === q.ans) correct++;
          else wrong++;
        });
        const acc = Math.round((correct / list.length) * 100);
        const avgSec = Math.max(1, Math.round(testSeconds() / list.length));
        box.hidden = false;
        box.innerHTML = `<div class="analytics-card">
          <strong>📊 Post-Test Performance Analytics (${TRACK_INFO[activeTrack].label})</strong>
          <div class="analytics-grid">
            <div class="analytics-stat"><strong style="color:#0284c7">${acc}%</strong><span>Accuracy</span></div>
            <div class="analytics-stat"><strong style="color:var(--edu-good)">${correct}</strong><span>Correct</span></div>
            <div class="analytics-stat"><strong style="color:#ef4444">${wrong}</strong><span>Incorrect</span></div>
            <div class="analytics-stat"><strong style="color:var(--edu-muted)">${skipped}</strong><span>Skipped</span></div>
            <div class="analytics-stat"><strong>${avgSec}s</strong><span>Avg / Question</span></div>
          </div>
          <div class="analytics-bar">
            <span class="analytics-bar__ok" style="width:${(correct / list.length) * 100}%"></span>
            <span class="analytics-bar__bad" style="width:${(wrong / list.length) * 100}%"></span>
            <span class="analytics-bar__skip" style="width:${(skipped / list.length) * 100}%"></span>
          </div>
        </div>`;
      } else {
        box.hidden = true;
      }

      root.querySelector("#eduQuizList").innerHTML = list.length
        ? list
            .map((q, qi) => {
              const picked = testAnswers[qi];
              if (!optOrder.has(q)) optOrder.set(q, shuffled(q.opts.keys()));
              return `<div class="quiz-q">
                <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
                  <span class="gs-pill gs-pill--gs2">${esc(q.topic)}</span>
                  <span class="gs-pill gs-pill--tn">${esc(q.level.toUpperCase())} TEST</span>
                </div>
                ${biMode !== "ta" || !q.qTa ? `<p class="quiz-q__stem">${qi + 1}. ${esc(q.q)}</p>` : `<p class="quiz-q__stem">${qi + 1}. ${esc(q.qTa)}</p>`}
                ${biMode === "side" && q.qTa ? `<p class="quiz-q__ta">${esc(q.qTa)}</p>` : ""}
                <div class="quiz-opts">
                  ${optOrder.get(q)
                    .map((oi, pos) => {
                      let cls = "";
                      if (testSubmitted) {
                        if (oi === q.ans) cls = " is-correct";
                        else if (oi === picked) cls = " is-wrong";
                      } else if (oi === picked) cls = " is-picked";
                      return `<button type="button" class="quiz-opt${cls}" data-qi="${qi}" data-oi="${oi}"${testSubmitted ? " disabled" : ""}>${String.fromCharCode(65 + pos)}. ${esc(q.opts[oi])}</button>`;
                    })
                    .join("")}
                </div>
                ${testSubmitted ? `<div class="quiz-exp"><strong>${picked === q.ans ? "✓ Correct!" : picked === undefined ? "○ Skipped." : "✕ Incorrect."}</strong> ${esc(q.exp)}</div>` : ""}
              </div>`;
            })
            .join("")
        : `<p class="edu-note">No questions in this filter yet — try "All Levels".</p>`;
    };

    const renderMains = () => {
      const m = DATA.MAINS_PROMPT[activeTrack] || DATA.MAINS_PROMPT.upsc;
      root.querySelector("#mainsBadge").textContent = m.badge;
      root.querySelector("#mainsQuestion").textContent = m.question;
      root.querySelector("#mainsBlueprint").innerHTML = `<strong>Model Answer Outline:</strong><ul style="margin:0.35rem 0 0 1.1rem">${m.blueprint.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
    };

    const renderPyq = () => {
      const q = pyqSearch.trim().toLowerCase();
      const filtered = DATA.PYQ_ARCHIVE.filter((p) => {
        if (!q && !p.track.includes(activeTrack)) return false;
        const hay = `${p.paper} ${p.topic} ${p.q} ${p.a} ${p.year}`.toLowerCase();
        return !q || hay.includes(q);
      });
      root.querySelector("#eduPyqCount").textContent = `${filtered.length} PYQs shown`;
      root.querySelector("#eduPyqGrid").innerHTML = filtered
        .map(
          (p) => `<article class="ca-card">
            <div class="ca-card__head"><span class="gs-pill gs-pill--gs3">${esc(p.paper)} · ${esc(p.year)}</span><span class="gs-pill gs-pill--tn">${esc(p.topic)}</span></div>
            <h3 class="ca-card__title">${esc(p.q)}</h3>
            <details style="font-size:0.8rem"><summary style="cursor:pointer;font-weight:800;color:var(--edu-link)">Reveal Verified Answer Key</summary>
              <p style="margin-top:0.4rem"><strong>Answer:</strong> ${esc(p.a)}</p>
              <p class="edu-note" style="margin-top:0.25rem">${esc(p.exp)}</p>
            </details>
          </article>`
        )
        .join("");
    };

    const renderNotes = () => {
      const list = DATA.QUICK_NOTES
        .filter((n) => noteFilter === "All" || n.board === noteFilter)
        .sort((a, b) => (b.track === activeTrack) - (a.track === activeTrack));
      root.querySelector("#eduNotesGrid").innerHTML = list
        .map(
          (n) => `<article class="ca-card">
            <div class="ca-card__head"><span class="gs-pill gs-pill--gs2">${esc(n.board)}</span><span class="gs-pill gs-pill--gs4">${esc(n.subject)}</span></div>
            <h3 class="ca-card__title">${esc(n.title)}</h3>
            <div class="formula-strip">${esc(n.formula)}</div>
          </article>`
        )
        .join("");
    };

    const renderDocs = () => {
      const grid = root.querySelector("#eduDocsGrid");
      if (!grid) return;
      const list = DATA.EXAM_DOCUMENTS.filter((d) => docExamFilter === "all" || d.exams.includes(docExamFilter));
      const readyTotal = docsReady.size;
      const allTotal = DATA.EXAM_DOCUMENTS.length;
      const txt = root.querySelector("#eduDocsProgressText");
      const bar = root.querySelector("#eduDocsProgressBar");
      if (txt) txt.textContent = `${readyTotal} / ${allTotal} Ready (${Math.round((readyTotal / allTotal) * 100)}%)`;
      if (bar) bar.style.width = `${Math.round((readyTotal / allTotal) * 100)}%`;

      grid.innerHTML = list
        .map((d) => {
          const ok = docsReady.has(d.id);
          return `<label class="doc-card${ok ? " is-ready" : ""}">
            <input type="checkbox" data-doc-id="${esc(d.id)}" ${ok ? "checked" : ""} />
            <div class="doc-card__body">
              <span class="doc-card__name">${esc(d.name)}</span>
              <div class="doc-card__tags">
                <span class="gs-pill gs-pill--gs2">${esc(d.format)}</span>
                <span class="gs-pill gs-pill--tn">${esc(d.req)}</span>
              </div>
              <span class="doc-card__tip">${esc(d.tip)}</span>
              <div class="doc-upload-row"><button type="button" class="edu-btn-sm" data-quick-upload="${esc(d.id)}">⤒ Upload to Vault</button></div>
            </div>
          </label>`;
        })
        .join("");
    };

    const renderPlanner = () => {
      const tasks = DATA.PLANNER_TEMPLATES[activeTrack] || DATA.PLANNER_TEMPLATES.upsc;
      const minsEach = Math.round((plannerHours * 60) / tasks.length);
      let doneCnt = 0;
      root.querySelector("#eduPlannerList").innerHTML = tasks
        .map((t, i) => {
          const key = `${activeTrack}-${i}`;
          const done = plannerDone.has(key);
          if (done) doneCnt++;
          return `<label class="planner-item${done ? " is-done" : ""}">
            <input type="checkbox" data-plan-key="${key}" ${done ? "checked" : ""} />
            <span style="flex:1;font-size:0.84rem;font-weight:700">${esc(t)}</span>
            <span class="gs-pill gs-pill--gs2">${minsEach} min</span>
          </label>`;
        })
        .join("");
      const pct = Math.round((doneCnt / tasks.length) * 100);
      root.querySelector("#plannerProgText").textContent = `${doneCnt}/${tasks.length} tasks (${pct}%)`;
      root.querySelector("#plannerProgBar").style.width = `${pct}%`;
    };

    const renderDoubts = () => {
      root.querySelector("#eduDoubtsGrid").innerHTML = doubts
        .map(
          (d) => `<article class="ca-card">
            <div class="ca-card__head"><span class="gs-pill gs-pill--gs4">${esc(d.subject)}</span><span class="edu-note">${esc(d.time)}</span></div>
            <h3 class="ca-card__title">${esc(d.q)}</h3>
            <p style="font-size:0.8rem;color:var(--text-secondary)">${esc(d.a || "Awaiting community / AI reply — click Ask AI Tutor for instant hints.")}</p>
            <div class="ca-card__foot">
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-doubt-ai="${esc(d.q)}">✦ Get Step-by-Step Hint</button>
            </div>
          </article>`
        )
        .join("");
    };

    const renderExams = () => {
      const sorted = [...DATA.EXAMS].sort((a, b) => (b.tracks.includes(activeTrack) ? 1 : 0) - (a.tracks.includes(activeTrack) ? 1 : 0));
      root.querySelector("#eduExamsGrid").innerHTML = sorted
        .map((ex) => {
          const on = tracked.has(ex.id);
          return `<article class="exam-card${on ? " is-tracked" : ""}">
            <div class="exam-card__top">
              <div><h3 class="exam-card__name">${esc(ex.name)}</h3><span style="font-size:0.7rem;color:var(--text-muted);font-weight:700">By ${esc(ex.body)}</span></div>
              <span class="exam-card__cycle">${esc(ex.cycle)}</span>
            </div>
            <p class="exam-card__meta"><strong>Eligibility:</strong> ${esc(ex.eligibility)}<br><strong>Pattern:</strong> ${esc(ex.pattern)}</p>
            <div class="exam-card__foot">
              <button type="button" class="edu-btn-sm${on ? " is-done" : ""}" data-track-id="${ex.id}">${on ? "★ Tracked" : "☆ Watch Exam"}</button>
              <a class="exam-card__link" href="${ex.url}" target="_blank" rel="noopener noreferrer">Official Portal ↗</a>
            </div>
          </article>`;
        })
        .join("");
    };

    const renderEvents = () => {
      const list = evFilter === "All" ? DATA.EVENTS : DATA.EVENTS.filter((ev) => ev.type === evFilter);
      root.querySelector("#eduEventsGrid").innerHTML = list
        .map((ev) => {
          const saved = savedEv.has(ev.id);
          return `<article class="event-card">
            <span class="event-card__tag">${esc(ev.type)}</span>
            <h3 class="exam-card__name">${esc(ev.title)}</h3>
            <p class="exam-card__meta"><strong>When:</strong> ${esc(ev.when)}<br><strong>Where:</strong> ${esc(ev.where)}<br>${esc(ev.desc)}</p>
            <div class="exam-card__foot">
              <div style="display:flex;gap:0.35rem">
                <button type="button" class="edu-btn-sm${saved ? " is-done" : ""}" data-ev-save="${ev.id}">${saved ? "★ Saved" : "☆ Save"}</button>
                <button type="button" class="edu-btn-sm" data-ev-ics="${ev.id}" title="${hasConfirmedDates(ev) ? "Add these dates to your calendar" : "Add a reminder to check the dates"}">${hasConfirmedDates(ev) ? "＋ Calendar" : "＋ Reminder"}</button>
              </div>
              <a class="exam-card__link" href="${ev.url}" target="_blank" rel="noopener noreferrer">Website ↗</a>
            </div>
          </article>`;
        })
        .join("");
    };

    const fmtPomo = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    const updatePomoUI = () => {
      root.querySelector("#pomoClock").textContent = fmtPomo(pomo.rem);
      root.querySelector("#pomoBarFill").style.width = `${Math.round(((pomo.total - pomo.rem) / pomo.total) * 100)}%`;
      root.querySelector("#pomoSessions").textContent = String(pomo.sessions);
    };
    pomo.onChange = () => {
      updatePomoUI();
      if (pomo.rem === 0) syncTopUI();
    };

    const renderAll = () => {
      renderDocs();
      updateTimedUI();
      syncTopUI();
      renderAffairs();
      renderQuiz();
      renderMains();
      renderPyq();
      renderNotes();
      renderPlanner();
      renderDoubts();
      renderExams();
      renderEvents();
      updatePomoUI();
    };

    /* ---- Study tutor -------------------------------------------------------
       With a connected AI (Gemini, ChatGPT or Claude) the full instruction goes to the model. Without one we
       answer from the hub's own study bank + Wikipedia, and say so plainly. */
    const examName = () => TRACK_INFO[activeTrack].label;
    const KEY_TIP = "*For full AI answers, connect Gemini, ChatGPT or Claude with your own key in ⚙ Settings.*";

    const wikiBackground = async (title) => {
      try {
        const w = await window.DD_GEMINI.lookupWikipedia(title);
        if (!w?.extract) return null;
        return { text: w.extract, title: w.title, uri: w.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(w.title)}` };
      } catch (_) {
        return null;
      }
    };
    const wikiSources = (w) => (w ? [{ title: `Wikipedia: ${w.title}`, uri: w.uri }] : []);

    const askNotes = (item) => {
      window.DD_GEMINI?.askTutor?.({
        label: `Study notes: ${item.title}`,
        apiPrompt: `Write concise revision notes for a ${examName()} student on: "${item.title}" (${item.gs}, ${item.tnpscUnit}).\nKnown points:\n- ${item.points.join("\n- ")}\n${item.angle}\nCover: background, key facts and dates, why it matters for the exam, and 2 practice questions with short answers. State clearly if you are unsure of a fact.`,
        offline: async () => {
          const w = await wikiBackground(item.wiki);
          return {
            text: `**${item.title}**\n\n${item.points.map((p) => `- ${p}`).join("\n")}\n- **Read with:** ${item.textbook}\n- **${item.angle}**${w ? `\n\n**Background: ${w.title}**\n${w.text}` : ""}\n\n${KEY_TIP}`,
            sourceLabel: w ? "Study Bank + Wikipedia" : "Study Bank",
            isLiveSource: Boolean(w),
            sources: wikiSources(w)
          };
        }
      });
    };

    const askMainsReview = (answer) => {
      const m = DATA.MAINS_PROMPT[activeTrack];
      const label = answer ? "Check my Mains answer" : "Show me how to structure this Mains answer";
      window.DD_GEMINI?.askTutor?.({
        label,
        apiPrompt: answer
          ? `Act as a ${examName()} examiner. Question: ${m.question}\n\nStudent's answer:\n"""${answer}"""\n\nGive: a fair score out of 10 with a one-line reason, 3 strengths, 3 specific improvements, and a rewritten introduction. Judge only what is written.`
          : `Write a model answer for this ${examName()} question, with an introduction, body and way forward: ${m.question}`,
        offline: async () => {
          const outline = m.blueprint.map((b) => `- ${b}`).join("\n");
          if (!answer) {
            return { text: `**Suggested structure**\n\n${outline}\n\n${KEY_TIP}`, sourceLabel: "Model Outline" };
          }
          const words = answer.split(/\s+/).length;
          const paras = answer.split(/\n+/).filter((p) => p.trim()).length;
          const length = words < 120 ? `${words} words — too short, aim for 150–250` : words > 275 ? `${words} words — trim towards 250` : `${words} words — good length`;
          const checks = m.check.map(([name, re]) => `- ${re.test(answer) ? "✓" : "✗ Not found:"} ${name}`).join("\n");
          return {
            text: `**Quick self-check** (keyword check, not a marked evaluation)\n\n- **Length:** ${length}\n- **Paragraphs:** ${paras}${paras < 3 ? " — separate your intro, body and conclusion" : ""}\n\n**Does it cover the outline?**\n${checks}\n\n**Model outline**\n${outline}\n\n${KEY_TIP}`,
            sourceLabel: "Self-Check"
          };
        }
      });
    };

    /* Best match for a doubt in the hub's own Q&A, PYQs, tests and notes */
    const STOP = new Set("what when where which does this that with from have about explain difference between under into their there following known called would could should your help step steps solve find give study doubt".split(" "));
    const keywords = (s) => new Set((String(s).toLowerCase().match(/[\p{L}\p{M}\d]{3,}/gu) || []).filter((w) => !STOP.has(w) && !["the", "and", "for", "are", "how", "why", "who"].includes(w)));
    const findInStudyBank = (question) => {
      const want = keywords(question);
      const bank = [
        ...doubts.filter((d) => d.a).map((d) => ({ q: d.q, a: d.a })),
        ...DATA.PYQ_ARCHIVE.map((p) => ({ q: p.q, a: `${p.a} ${p.exp}` })),
        ...DATA.QUIZ_BANK.map((x) => ({ q: x.q, a: `${x.opts[x.ans]} — ${x.exp}` })),
        ...DATA.QUICK_NOTES.map((n) => ({ q: n.title, a: n.formula }))
      ];
      let best = null;
      for (const entry of bank) {
        if (entry.q === question) continue;
        const have = keywords(entry.q);
        const hits = [...want].filter((w) => have.has(w)).length;
        const score = hits / Math.max(1, Math.min(want.size, have.size));
        if (hits >= Math.min(2, want.size) && hits > 0 && score >= 0.5 && score > (best?.score || 0)) best = { ...entry, score };
      }
      return best;
    };

    const askDoubt = (question) => {
      window.DD_GEMINI?.askTutor?.({
        label: question,
        apiPrompt: `You are a patient tutor for a ${examName()} student. Explain step by step, in simple language, with one short example, then give one practice question: ${question}`,
        offline: async () => {
          const known = doubts.find((d) => d.q === question)?.a;
          const hit = findInStudyBank(question);
          if (known || hit) {
            const parts = [known, hit && `${known ? "**Related: " : "**"}${hit.q}**\n${hit.a}`, KEY_TIP].filter(Boolean);
            return { text: parts.join("\n\n"), sourceLabel: "Study Bank" };
          }
          const w = await wikiBackground(question);
          if (w) {
            return { text: `**${w.title}**\n\n${w.text}\n\n${KEY_TIP}`, sourceLabel: "Live Wikipedia", isLiveSource: true, sources: wikiSources(w) };
          }
          return {
            text: `I don't have an answer to that in the free study bank.\n\n- Try a shorter topic name, such as **"Nephron"** or **"Fundamental Rights"**.\n- For worked, step-by-step solutions, connect Gemini, ChatGPT or Claude with your own key in **⚙ Settings**.`,
            sourceLabel: "Study Bank"
          };
        }
      });
    };

    /* Events */
    root.addEventListener("click", (e) => {
      const trk = e.target.closest("[data-track]");
      if (trk) {
        setTrack(trk.dataset.track);
        return;
      }

      if (e.target.closest("#eduFocusBtn")) {
        setFocusMode(!focusMode);
        return;
      }

      const tab = e.target.closest("[data-edu-tab]");
      if (tab) {
        openTab(tab.dataset.eduTab);
        return;
      }

      const bi = e.target.closest("[data-bi]");
      if (bi) {
        biMode = bi.dataset.bi;
        try { localStorage.setItem(BI_MODE_KEY, biMode); } catch (_) {}
        syncTopUI();
        renderAffairs();
        renderQuiz();
        return;
      }

      const pdf = e.target.closest("[data-pdf]");
      if (pdf) {
        /* Daily & Micro print what is on screen; Monthly is the full track plus notes and questions */
        const monthly = pdf.dataset.pdf === "monthly";
        const items = monthly ? DATA.CURRENT_AFFAIRS.filter((c) => c.tracks.includes(activeTrack)) : getVisibleAffairs();
        if (!items.length) return;
        openPdfCompilation(pdf.dataset.pdf, activeTrack, biMode, items, monthly
          ? { pyqs: DATA.PYQ_ARCHIVE.filter((p) => p.track === activeTrack), notes: DATA.QUICK_NOTES.filter((n) => n.track === activeTrack) }
          : undefined);
        return;
      }

      const gs = e.target.closest("[data-gs]");
      if (gs) {
        gsFilter = gs.dataset.gs;
        root.querySelectorAll("[data-gs]").forEach((b) => b.classList.toggle("is-active", b === gs));
        renderAffairs();
        return;
      }

      const rev = e.target.closest("[data-rev-id]");
      if (rev) {
        const id = rev.dataset.revId;
        if (revised.has(id)) { revised.delete(id); undoActivity(`rev-${id}`); }
        else { revised.add(id); bumpStreak(); logActivity(`rev-${id}`, 1); }
        saveSet(REV_KEY, revised);
        syncTopUI();
        renderAffairs();
        announce();
        return;
      }

      const ai = e.target.closest("[data-ca-ai]");
      if (ai) {
        const item = DATA.CURRENT_AFFAIRS.find((x) => x.id === ai.dataset.caAi);
        if (item) askNotes(item);
        return;
      }

      const lvl = e.target.closest("[data-lvl]");
      if (lvl) {
        if (lvl.dataset.lvl === testLevel || !mayDropTest()) return;
        testLevel = lvl.dataset.lvl;
        resetTest();
        updateTimedUI();
        root.querySelectorAll("[data-lvl]").forEach((b) => b.classList.toggle("is-active", b === lvl));
        renderQuiz();
        return;
      }

      const opt = e.target.closest("[data-qi]");
      if (opt && !testSubmitted) {
        testAnswers[Number(opt.dataset.qi)] = Number(opt.dataset.oi);
        renderQuiz();
        return;
      }

      if (e.target.closest("#eduQuizSubmit")) { finishTest(); return; }

      if (e.target.closest("#eduQuizReset")) {
        resetTest();
        updateTimedUI();
        renderQuiz();
        return;
      }

      const tp = e.target.closest("[data-tpreset]");
      if (tp) {
        timed.running = timed.used = false;
        timed.total = timed.rem = Number(tp.dataset.tpreset) * 60;
        updateTimedUI();
        return;
      }

      if (e.target.closest("#eduTimedStartBtn")) {
        if (testSubmitted) { resetTest(); renderQuiz(); }
        if (!timed.running) timedStart();
        updateTimedUI();
        return;
      }

      if (e.target.closest("#eduTimedPauseBtn")) {
        timedStop();
        updateTimedUI();
        return;
      }

      const dx = e.target.closest("[data-docexam]");
      if (dx) {
        docExamFilter = dx.dataset.docexam;
        root.querySelectorAll("[data-docexam]").forEach((b) => b.classList.toggle("is-active", b === dx));
        renderDocs();
        return;
      }

      if (e.target.closest("#mainsBlueprintToggle")) {
        const bp = root.querySelector("#mainsBlueprint");
        bp.hidden = !bp.hidden;
        e.target.textContent = bp.hidden ? "Show Model Outline" : "Hide Model Outline";
        return;
      }

      if (e.target.closest("#mainsEvalAiBtn")) {
        askMainsReview(root.querySelector("#mainsAnswerInput").value.trim());
        return;
      }

      const board = e.target.closest("[data-board]");
      if (board) {
        noteFilter = board.dataset.board;
        root.querySelectorAll("[data-board]").forEach((b) => b.classList.toggle("is-active", b === board));
        renderNotes();
        return;
      }

      const hrs = e.target.closest("[data-hrs]");
      if (hrs) {
        plannerHours = Number(hrs.dataset.hrs);
        root.querySelectorAll("[data-hrs]").forEach((b) => b.classList.toggle("is-active", b === hrs));
        renderPlanner();
        return;
      }

      const dai = e.target.closest("[data-doubt-ai]");
      if (dai) {
        askDoubt(dai.dataset.doubtAi);
        return;
      }

      if (e.target.closest("#eduAskAiTutorBtn")) {
        const box = root.querySelector("#eduDoubtInput");
        const q = box.value.trim();
        if (q) askDoubt(q);
        else box.focus();
        return;
      }

      const tr = e.target.closest("[data-track-id]");
      if (tr) {
        const id = tr.dataset.trackId;
        if (tracked.has(id)) tracked.delete(id); else tracked.add(id);
        saveSet(TRACK_EX_KEY, tracked);
        syncTopUI();
        renderExams();
        announce();
        return;
      }

      const evChip = e.target.closest("[data-evtype]");
      if (evChip) {
        evFilter = evChip.dataset.evtype;
        root.querySelectorAll("[data-evtype]").forEach((b) => b.classList.toggle("is-active", b === evChip));
        renderEvents();
        return;
      }

      const evSave = e.target.closest("[data-ev-save]");
      if (evSave) {
        const id = evSave.dataset.evSave;
        if (savedEv.has(id)) savedEv.delete(id); else savedEv.add(id);
        saveSet(SAVED_EV_KEY, savedEv);
        renderEvents();
        return;
      }

      const evIcs = e.target.closest("[data-ev-ics]");
      if (evIcs) {
        const ev = DATA.EVENTS.find((x) => x.id === evIcs.dataset.evIcs);
        if (ev) downloadICS(ev);
        return;
      }

      const preset = e.target.closest("[data-pomo-min]");
      if (preset) {
        pomoStop();
        pomo.total = Number(preset.dataset.pomoMin) * 60;
        pomo.rem = pomo.total;
        updatePomoUI();
        return;
      }

      if (e.target.closest("#pomoStartBtn")) { pomoStart(); updatePomoUI(); return; }
      if (e.target.closest("#pomoPauseBtn")) { pomoStop(); return; }
      if (e.target.closest("#pomoResetBtn")) { pomoStop(); pomo.rem = pomo.total; updatePomoUI(); }
    });

    root.addEventListener("input", (e) => {
      if (e.target.id === "eduPyqSearch") {
        pyqSearch = e.target.value;
        renderPyq();
      } else if (e.target.id === "mainsAnswerInput") {
        const words = e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0;
        root.querySelector("#mainsWordCount").textContent = `${words} words (Target: 150–250)`;
      }
    });

    root.addEventListener("change", (e) => {
      const pk = e.target.dataset?.planKey;
      if (pk) {
        plannerDone = readPlannerDone(); /* a page left open overnight still holds yesterday's ticks */
        if (e.target.checked) { plannerDone.add(pk); bumpStreak(); logActivity(`plan-${pk}`, 1); }
        else { plannerDone.delete(pk); undoActivity(`plan-${pk}`); }
        try { localStorage.setItem(PLANNER_KEY, JSON.stringify({ day: dayKey(), done: [...plannerDone] })); } catch (_) {}
        syncTopUI();
        renderPlanner();
        announce();
      }
      const did = e.target.dataset?.docId;
      if (did) setDocReady(did, e.target.checked);
    });

    root.querySelector("#eduDoubtForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = root.querySelector("#eduDoubtInput");
      const subj = root.querySelector("#eduDoubtSubject").value;
      const q = input.value.trim();
      if (!q) return;
      doubts.unshift({ id: `d-${Date.now()}`, track: activeTrack, subject: subj, q, a: "", time: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) });
      try { localStorage.setItem(DOUBTS_KEY, JSON.stringify(doubts.slice(0, 20))); } catch (_) {}
      input.value = "";
      renderDoubts();
    });

    /* Progress changed in another browser tab, or a new day began while the page was open */
    const reload = () => {
      readProgress();
      syncTopUI();
      renderAffairs();
      renderDocs();
      renderPlanner();
      renderExams();
      renderEvents();
      renderDoubts();
      updatePomoUI();
      announce();
    };
    window.addEventListener("storage", (e) => {
      if (e.key === null || e.key.startsWith("dd-edu-")) reload();
    });
    let day = dayKey();
    document.addEventListener("visibilitychange", () => {
      if (day === dayKey()) return;
      day = dayKey();
      reload();
    });

    renderAll();

    /* For js/study-space.js and the document vault */
    Object.assign(window.DD_EDU_HUB, {
      openTab, startTimed, setTrack, setDocReady, setFocusMode,
      track: () => activeTrack,
      /* Something would be lost if the page closed now */
      busy: () => testInProgress() || Boolean(pomo.timer || root.querySelector("#mainsAnswerInput").value.trim())
    });
  }

  window.DD_EDU_HUB = { mount };

  /* Saved progress and helpers shared with the overview and the board */
  window.DD_STUDY = {
    KEYS: { revised: REV_KEY, exams: TRACK_EX_KEY, tests: TEST_HIST_KEY, log: DAILY_LOG_KEY, weekly: WEEKLY_DONE_KEY, docs: DOCS_READY_KEY },
    TRACK_INFO, esc, dayKey, readJSON, readSet, readBiMode, affairsFor, readPlannerDone,
    readFocus, getStreakData, activityPoints, openPdfCompilation,
    logActivity, undoActivity, bumpStreak
  };
})();
