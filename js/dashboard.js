/* ==========================================================================
   Daily Dose — My Study Dashboard (js/dashboard.js)
   The overview in dashboard.html: today's goal, exam countdown, the next
   step, progress cards, charts, a study-consistency heatmap, milestones and
   shortcuts. Reads the progress that the study tools save in this browser and
   never changes it; its only own setting is the exam date the student picks.
   ========================================================================== */

(() => {
  /* Study points a day, chosen in the student's profile (default 6: a revision 1 + a test 2 + a focus session 3) */
  const goalPoints = () => window.DD_PROFILE?.dailyGoal?.() || 6;
  /* Account profiles (js/cloud.js) save to the student's account, others stay in this browser */
  const savedWhere = () => (window.DD_CLOUD?.enabled && window.DD_PROFILE?.active()?.uid ? "saved to your account" : "saved in this browser");
  const TARGET_KEY = "dd-edu-target-date-v1"; // { upsc: "2027-05-24", ... } chosen by the student
  const HEAT_WEEKS = 20;
  const EXAM_NAME = { upsc: "your UPSC exam", tnpsc: "your TNPSC exam", entrance: "your entrance exam" };

  /* A different line each day, in rotation */
  const QUOTES = [
    "If you want to shine like a sun, first burn like a sun.",
    "You have to dream before your dreams can come true.",
    "Man needs his difficulties because they are necessary to enjoy success.",
    "Great dreams of great dreamers are always transcended.",
    "Total commitment is the common denominator among all successful men and women.",
    "Through difficulties and problems God gives us the opportunity to grow."
  ];

  const ACTION_NAMES = { rev: ["revision", "revisions"], plan: ["plan task", "plan tasks"], test: ["test", "tests"], focus: ["focus session", "focus sessions"], doc: ["document", "documents"], syl: ["syllabus topic", "syllabus topics"], review: ["spaced review", "spaced reviews"], fix: ["mistake fixed", "mistakes fixed"], news: ["news practice set", "news practice sets"], newsrev: ["news story added to revision", "news stories added to revision"], gtest: ["government tree test", "government tree tests"], gtrace: ["sample scheme traced", "sample schemes traced"], gtour: ["3D government tour", "3D government tours"], gfind: ["“Find it” round", "“Find it” rounds"] };

  /* 3D icons: js/icons-3d.js turns these placeholders into interactive 3D icons.
     The emoji inside is only shown if that script has not loaded. */
  const EMOJI = { target: "🎯", affairs: "📰", brain: "🧠", flame: "🔥", planner: "🗂", bolt: "⚡", tools: "⏳", trophy: "🏆", check: "✅", doc: "📄", pdf: "📕", focus: "🧘", pen: "✍️", pyq: "📚", quiz: "⏱" };
  const ico = (name, size, extra = "") =>
    `<span class="i3d${extra}" data-i3d="${name}"${size ? ` style="--s:${size}px"` : ""}>${EMOJI[name] || ""}</span>`;
  const gly = (name) => ico(name, 0, " i3d--glyph");

  const reducedMotion = () =>
    document.documentElement.dataset.reduceMotion === "true" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  /* getTrack: the exam chosen in the sidebar. startTest: opens a test with its countdown running.
     Gives back a function that draws the overview with the latest progress. */
  function mount(container, { getTrack, startTest }) {
    const DATA = window.DD_EDU_DATA;
    const S = window.DD_STUDY;

    const { esc, KEYS } = S;

    const root = document.createElement("section");
    root.id = "studyDashboard";
    root.className = "edu-hub";
    root.setAttribute("aria-labelledby", "dashPageTitle");
    root.innerHTML = `
      <div class="edu-hub__banner dash-hero" id="dashHero"></div>
      <div class="edu-dash" id="dashBody"></div>`;
    container.replaceChildren(root);

    let editingTarget = false;
    let drawnTrack = null;

    /* ---------- Small helpers ---------- */

    /* A <data> element, not a span: card styles for small labels target spans */
    const num = (n) => `<data class="dash-count" value="${n}">${n}</data>`;
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    const localDay = (key) => new Date(`${key}T00:00:00`);
    const fmtDay = (key, opts) => localDay(key).toLocaleDateString("en-IN", opts);

    const readTargets = () => S.readJSON(TARGET_KEY, {}) || {};
    const saveTarget = (track, value) => {
      const all = readTargets();
      if (value) all[track] = value;
      else delete all[track];
      try { localStorage.setItem(TARGET_KEY, JSON.stringify(all)); } catch (_) {}
    };

    /* Days from today (local) to a YYYY-MM-DD date */
    const daysUntil = (key) => {
      const today = localDay(S.dayKey());
      return Math.round((localDay(key) - today) / 86400000);
    };

    /* What a day in the study log was made of, e.g. "2 revisions · 1 test" */
    const describeDay = (entry) => {
      if (!entry) return "";
      if (typeof entry === "number") return "";
      const counts = {};
      Object.keys(entry).forEach((k) => {
        const kind = k.split("-")[0];
        if (ACTION_NAMES[kind]) counts[kind] = (counts[kind] || 0) + 1;
      });
      return Object.entries(counts).map(([k, n]) => plural(n, ...ACTION_NAMES[k])).join(" · ");
    };

    /* Per-paper progress. UPSC and TNPSC count revised briefs; Entrance uses the
       student's own test answers in that subject. */
    const masteryFor = (track, affairs, revised, trackHist) => {
      if (track === "entrance") {
        return ["Physics", "Chemistry", "Biology", "Maths"].map((name) => {
          let correct = 0, total = 0;
          trackHist.forEach((h) => {
            const [c, t] = h.subjects?.[name] || [0, 0];
            correct += c;
            total += t;
          });
          return {
            name,
            pct: total ? Math.round((correct / total) * 100) : 0,
            meta: total ? `${correct}/${total} test answers correct` : "Not tested yet"
          };
        });
      }
      const papers = track === "tnpsc"
        ? ["Unit I", "Unit III", "Unit V", "Unit VI", "Unit VIII", "Unit IX"]
        : ["GS-I", "GS-II", "GS-III", "GS-IV"];
      return papers.map((name) => {
        /* Whole-name match: "Unit I" must not also pick up Units III, VIII and IX */
        const match = affairs.filter((c) => (track === "tnpsc" ? c.tnpscUnit.split(" · ")[0] : c.gs) === name);
        const done = match.filter((c) => revised.has(c.id)).length;
        return { name, pct: match.length ? Math.round((done / match.length) * 100) : 0, meta: `${done}/${match.length} briefs revised` };
      });
    };

    const kpiCard = (i, accent, label, icon, value, sub, pct) => `
      <div class="dash-kpi-card" data-i3d-host style="--kpi-accent:linear-gradient(90deg,${accent});--i:${i}">
        <div class="dash-kpi-top"><span class="dash-kpi-label">${label}</span>${ico(icon, 34)}</div>
        <div class="dash-kpi-val">${value}</div>
        <div class="dash-kpi-sub">${sub}</div>
        <div class="dash-mini-bar"><span style="width:${pct}%"></span></div>
      </div>`;

    const pillarRow = (label, pct, color) => `
      <div class="dash-pillar">
        <div class="dash-pillar__row"><span>${label}</span><span>${pct}%</span></div>
        <div class="dash-pillar__bar"><span style="width:${pct}%;background:${color}"></span></div>
      </div>`;

    /* ---------- Hero: greeting, quote, today's goal, exam countdown ---------- */

    function heroHtml({ track, info, todayPts, todayEntry }) {
      const DAILY_GOAL = goalPoints();
      const student = window.DD_PROFILE?.active?.();
      const now = new Date();
      const h = now.getHours();
      const greeting = h < 5 ? "Late-night study" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 22 ? "Good evening" : "Late-night study";
      const dateStr = now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      const dayIndex = Math.floor(localDay(S.dayKey()).getTime() / 86400000);
      const quote = QUOTES[((dayIndex % QUOTES.length) + QUOTES.length) % QUOTES.length];

      const goalPct = Math.min(1, todayPts / DAILY_GOAL);
      const goalCirc = 2 * Math.PI * 26;
      const left = DAILY_GOAL - todayPts;
      const goalMsg = todayPts === 0
        ? "Revise one brief to get going"
        : left > 0
          ? `${plural(left, "more point", "more points")} to reach it`
          : "Goal reached. Great work!";
      const made = describeDay(todayEntry);

      const target = readTargets()[track];
      let countdown;
      if (editingTarget) {
        countdown = `
          <form class="dash-target dash-target--form" data-target-form>
            <label class="dash-target__label">Your exam date
              <input type="date" name="date" min="${S.dayKey()}" value="${esc(target || "")}" required />
            </label>
            <div class="dash-target__btns">
              <button type="submit" class="edu-btn-sm edu-btn-sm--ai">Save</button>
              <button type="button" class="edu-btn-sm" data-target-cancel>Cancel</button>
              ${target ? `<button type="button" class="edu-btn-sm" data-target-clear>Remove</button>` : ""}
            </div>
          </form>`;
      } else if (target && daysUntil(target) >= 0) {
        const d = daysUntil(target);
        countdown = `
          <div class="dash-target" data-i3d-host>
            <div class="dash-target__num">${d === 0 ? "Today" : `${num(d)}<small>${d === 1 ? "day" : "days"}</small>`}</div>
            <div class="dash-target__text">
              <strong>${d === 0 ? "Exam day. All the best!" : `to ${EXAM_NAME[track]}`}</strong>
              <span>${fmtDay(target, { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
            <button type="button" class="dash-target__edit" data-target-edit aria-label="Change your exam date" title="Change your exam date">✎</button>
          </div>`;
      } else {
        countdown = `
          <button type="button" class="dash-target dash-target--set" data-target-edit>
            ${ico("target", 40)}
            <span class="dash-target__text">
              <strong>${target ? "Set your next exam date" : "Set your exam date"}</strong>
              <span>${target ? "The last one has passed" : "See the days left, right here"}</span>
            </span>
          </button>`;
      }

      return `
        <div class="dash-hero__main">
          <span class="edu-hub__kicker">● ${greeting}${student ? `, ${esc(student.name)}` : ""} · ${esc(dateStr)}</span>
          <h1 id="dashPageTitle">My Study Dashboard</h1>
          <p id="dashTrackSub">${esc(info.label)} · ${savedWhere()}</p>
          <blockquote class="dash-hero__quote">“${esc(quote)}” <cite>— Dr. A.P.J. Abdul Kalam</cite></blockquote>
        </div>
        <div class="dash-hero__side">
          <div class="dash-goal">
            <div class="dash-goal__ring" role="img" aria-label="Today's goal: ${todayPts} of ${DAILY_GOAL} study points">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" class="dash-goal__track" stroke-width="7" />
                ${todayPts ? `<circle cx="32" cy="32" r="26" fill="none" class="dash-goal__fill${goalPct >= 1 ? " is-done" : ""}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(goalPct * goalCirc).toFixed(1)} ${goalCirc.toFixed(1)}" style="--circ:${goalCirc.toFixed(1)}" />` : ""}
              </svg>
              <div class="dash-goal__center"><strong>${num(todayPts)}</strong><span>/${DAILY_GOAL}</span></div>
            </div>
            <div class="dash-goal__text">
              <strong>Today's goal</strong>
              <span>${goalMsg}</span>
              ${made ? `<small>${esc(made)}</small>` : ""}
            </div>
          </div>
          ${countdown}
          <div class="dash-hero__acts">
            <button type="button" class="edu-btn-sm" data-tour-start>▶ Take the tour</button>
            <button type="button" class="edu-btn-sm dash-hero__export" id="dashExportBtn">⤓ Export progress</button>
          </div>
        </div>`;
    }

    /* ---------- "Start here" for new students, then a single next step ---------- */

    function focusHtml(ctx) {
      const { log, revised, plannerDone, hist, trackHist, sessions, revPct, planPct, avgAcc, focusPct, nextBrief, nextTask } = ctx;
      const everLogged = (prefix) =>
        Object.values(log).some((d) => d && typeof d === "object" && Object.keys(d).some((k) => k.startsWith(prefix)));

      const steps = [
        { done: revised.size > 0 || everLogged("rev-"), icon: "affairs", title: "Revise a current-affairs brief", why: "Builds your current-affairs score", href: "#affairs", cta: "Open briefs" },
        { done: plannerDone.size > 0 || everLogged("plan-"), icon: "planner", title: "Tick a task in today's plan", why: "A small daily habit keeps the streak alive", href: "#planner", cta: "Open planner" },
        { done: hist.length > 0, icon: "bolt", title: "Take a 5-minute test", why: "Unlocks your accuracy score", start: 5, cta: "Start test" },
        { done: sessions > 0, icon: "tools", title: "Finish a 25-minute focus session", why: "Counts 3 points toward today's goal", href: "#tools", cta: "Open timer" }
      ];
      const doneCount = steps.filter((s) => s.done).length;

      if (doneCount < steps.length) {
        const firstOpen = steps.findIndex((s) => !s.done);
        return `
          <section class="dash-panel dash-start" aria-labelledby="dashStartTitle">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title" id="dashStartTitle">Start here</h2>
                <p class="dash-panel__sub">Four first steps that bring this dashboard to life · ${doneCount} of ${steps.length} done</p>
              </div>
              <div class="dash-start__meter" aria-hidden="true"><span style="width:${(doneCount / steps.length) * 100}%"></span></div>
            </div>
            <ol class="dash-start__steps">
              ${steps
                .map((s, i) => {
                  const action = s.done
                    ? `<span class="dash-start__done">✓ Done</span>`
                    : s.start
                      ? `<button type="button" class="edu-btn-sm${i === firstOpen ? " edu-btn-sm--ai" : ""}" data-start-timed="${s.start}">${s.cta} →</button>`
                      : `<a class="edu-btn-sm${i === firstOpen ? " edu-btn-sm--ai" : ""}" href="${s.href}">${s.cta} →</a>`;
                  return `<li class="dash-step${s.done ? " is-done" : ""}${i === firstOpen ? " is-next" : ""}" data-i3d-host style="--i:${i}">
                    ${ico(s.done ? "check" : s.icon, 36)}
                    <div class="dash-step__body"><strong>${s.title}</strong><small>${s.why}</small></div>
                    ${action}
                  </li>`;
                })
                .join("")}
            </ol>
          </section>`;
      }

      /* Everything set up: suggest the one thing that lifts readiness the most */
      const pillars = [
        { key: "rev", pct: revPct },
        { key: "plan", pct: planPct },
        { key: "acc", pct: avgAcc },
        { key: "focus", pct: focusPct }
      ];
      const weakest = pillars.reduce((a, b) => (b.pct < a.pct ? b : a));
      let tip;
      if (weakest.pct >= 100) {
        tip = { icon: "trophy", title: "Everything is done for today", why: "Revisit past-year questions to stay sharp.", href: "#pyq", cta: "Open PYQs" };
      } else if (weakest.key === "rev" && nextBrief) {
        tip = { icon: "affairs", title: `Revise next: ${nextBrief.title}`, why: `Current affairs is your lowest area at ${revPct}%.`, href: "#affairs", cta: "Read" };
      } else if (weakest.key === "plan" && nextTask) {
        tip = { icon: "planner", title: `Next on today's plan: ${nextTask}`, why: `Today's plan is ${planPct}% done.`, href: "#planner", cta: "Planner" };
      } else if (weakest.key === "acc") {
        tip = trackHist.length
          ? { icon: "target", title: "Take a 10-minute micro test", why: `Your average accuracy in this track is ${avgAcc}%. Short tests lift it fastest.`, start: 10, cta: "Start test" }
          : { icon: "target", title: "Take your first test in this track", why: "Your accuracy here is still empty.", start: 5, cta: "Start 5m test" };
      } else {
        tip = { icon: "tools", title: "Start a 25-minute focus session", why: `${plural(sessions, "session", "sessions")} logged so far; 8 gives a full focus score.`, href: "#tools", cta: "Open timer" };
      }
      const action = tip.start
        ? `<button type="button" class="edu-btn-sm edu-btn-sm--ai" data-start-timed="${tip.start}">${tip.cta} →</button>`
        : `<a class="edu-btn-sm edu-btn-sm--ai" href="${tip.href}">${tip.cta} →</a>`;
      return `
        <section class="dash-next" data-i3d-host aria-label="Your next step">
          ${ico(tip.icon, 44)}
          <div class="dash-next__body">
            <span class="dash-next__kicker">Your next step</span>
            <strong>${esc(tip.title)}</strong>
            <small>${esc(tip.why)}</small>
          </div>
          ${action}
        </section>`;
    }

    /* ---------- Study-consistency heatmap (one square per day) ---------- */

    function heatmapHtml(log) {
      const today = localDay(S.dayKey());
      const dow = (today.getDay() + 6) % 7; // Monday = 0
      const start = new Date(today);
      start.setDate(today.getDate() - dow - (HEAT_WEEKS - 1) * 7);
      const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const level = (p) => (p <= 0 ? 0 : p <= 2 ? 1 : p <= 4 ? 2 : p <= 7 ? 3 : 4);

      /* One grid: month names on row 1, day names in column 1, a square per day */
      let grid = ["Mon", "", "Wed", "", "Fri", "", ""]
        .map((name, d) => (name ? `<span class="dash-heat__d" style="grid-row:${d + 2}">${name}</span>` : ""))
        .join("");
      let activeDays = 0;
      let totalPts = 0;
      let prevMonth = -1;
      for (let w = 0; w < HEAT_WEEKS; w++) {
        const monday = new Date(start);
        monday.setDate(start.getDate() + w * 7);
        if (monday.getMonth() !== prevMonth) {
          /* Skip a label squeezed into the first column when its month barely shows */
          if (!(w === 0 && monday.getDate() > 24)) {
            grid += `<span class="dash-heat__m" style="grid-column:${w + 2}">${monday.toLocaleDateString("en-IN", { month: "short" })}</span>`;
          }
          prevMonth = monday.getMonth();
        }
        for (let d = 0; d < 7; d++) {
          const day = new Date(monday);
          day.setDate(monday.getDate() + d);
          if (day > today) break;
          const key = keyOf(day);
          const pts = S.activityPoints(log[key]);
          if (pts > 0) { activeDays++; totalPts += pts; }
          const made = describeDay(log[key]);
          const label = `${day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · ${pts ? plural(pts, "point", "points") : "no study logged"}${made ? ` (${made})` : ""}`;
          grid += `<span class="dash-heat__cell${key === S.dayKey() ? " is-today" : ""}" data-l="${level(pts)}" data-tip="${esc(label)}" style="grid-column:${w + 2};grid-row:${d + 2};--w:${w}"></span>`;
        }
      }

      /* Longest run of study days anywhere in the log */
      const activeKeys = Object.keys(log).filter((k) => S.activityPoints(log[k]) > 0).sort();
      let best = 0, run = 0, prev = null;
      activeKeys.forEach((k) => {
        const t = localDay(k).getTime();
        run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
        best = Math.max(best, run);
        prev = t;
      });
      const streak = S.getStreakData().count;

      const rows = activeKeys
        .slice(-30)
        .reverse()
        .map((k) => `<tr><td>${fmtDay(k, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td><td>${S.activityPoints(log[k])}</td><td>${esc(describeDay(log[k]) || "—")}</td></tr>`)
        .join("");

      return `
        <div class="dash-panel dash-heat-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Study Consistency</h2>
              <p class="dash-panel__sub">Last ${HEAT_WEEKS} weeks · each square is a day, darker means more study points</p>
            </div>
          </div>
          <div class="dash-heat-stats">
            <div><strong>${num(activeDays)}</strong><span>active ${activeDays === 1 ? "day" : "days"}</span></div>
            <div><strong>${num(streak)}</strong><span>current streak</span></div>
            <div><strong>${num(best)}</strong><span>best streak</span></div>
            <div><strong>${num(totalPts)}</strong><span>points earned</span></div>
          </div>
          <div class="dash-heat-wrap">
            <div class="dash-heat" style="--weeks:${HEAT_WEEKS}" role="img" aria-label="Study activity over the last ${HEAT_WEEKS} weeks: ${plural(activeDays, "active day", "active days")}, best streak ${plural(best, "day", "days")}. The table below lists each day.">${grid}</div>
            <div class="dash-heat__tip" aria-hidden="true" hidden></div>
          </div>
          <div class="dash-heat-foot">
            <div class="dash-heat-legend" aria-hidden="true">
              <span>Less</span><i data-l="0"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><span>More</span>
            </div>
            <details class="dash-heat-table">
              <summary>Show as table</summary>
              ${rows
                ? `<div class="dash-table-wrap"><table class="dash-table"><thead><tr><th>Day</th><th>Points</th><th>What you did</th></tr></thead><tbody>${rows}</tbody></table></div>`
                : `<p class="dash-panel__sub">No study days logged yet.</p>`}
            </details>
          </div>
        </div>`;
    }

    /* ---------- Milestones ---------- */

    function milestonesHtml(ctx) {
      const { hist, streak, sessions, revDone, affairs, planDone, tasks, docsReady, docs } = ctx;
      const bestEver = hist.length ? Math.max(...hist.map((h) => h.acc)) : 0;
      const list = [
        { icon: "bolt", name: "First test", goal: 1, have: Math.min(1, hist.length), note: "Take any timed test" },
        { icon: "target", name: "Sharp shooter", goal: 80, have: Math.min(80, bestEver), note: "Score 80% in a test", unit: "%" },
        { icon: "flame", name: "3-day streak", goal: 3, have: Math.min(3, streak), note: "Study 3 days in a row" },
        { icon: "trophy", name: "Week warrior", goal: 7, have: Math.min(7, streak), note: "Study 7 days in a row" },
        { icon: "focus", name: "Deep focus", goal: 5, have: Math.min(5, sessions), note: "Finish 5 focus sessions" },
        { icon: "affairs", name: "Affairs pro", goal: affairs.length, have: revDone, note: "Revise every brief in this track" },
        { icon: "check", name: "Perfect day", goal: tasks.length, have: planDone, note: "Finish all of today's plan" },
        { icon: "doc", name: "Paperwork ready", goal: docs.length, have: Math.min(docs.length, docsReady.size), note: "Get every document ready" }
      ];
      const unlocked = list.filter((m) => m.have >= m.goal).length;
      return `
        <div class="dash-panel dash-badges-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Milestones</h2>
              <p class="dash-panel__sub">Unlock badges as you study</p>
            </div>
            <span class="gs-pill gs-pill--gs2">${unlocked} of ${list.length} unlocked</span>
          </div>
          <ul class="dash-badges">
            ${list
              .map((m, i) => {
                const on = m.have >= m.goal;
                const pct = Math.round((m.have / Math.max(1, m.goal)) * 100);
                return `<li class="dash-badge${on ? " is-on" : ""}" data-i3d-host style="--i:${i}" title="${esc(m.note)}">
                  ${ico(m.icon, 44, " i3d--round")}
                  <strong>${m.name}</strong>
                  <small>${on ? "Unlocked" : `${m.have}${m.unit || ""} / ${m.goal}${m.unit || ""}`}</small>
                  ${on ? "" : `<span class="dash-badge__bar" aria-hidden="true"><span style="width:${pct}%"></span></span>`}
                  <span class="visually-hidden">${on ? "Unlocked." : "Locked."} ${esc(m.note)}.</span>
                </li>`;
              })
              .join("")}
          </ul>
        </div>`;
    }

    /* ---------- Entrance animation: numbers count up, bars and rings grow ---------- */

    function countUp(scope) {
      const els = [...scope.querySelectorAll(".dash-count")].filter((e) => Number(e.value) > 0);
      if (!els.length) return;
      const t0 = performance.now();
      const DUR = 900;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / DUR);
        const k = 1 - Math.pow(1 - p, 3);
        els.forEach((e) => { e.textContent = String(Math.round(Number(e.value) * k)); });
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    /* ---------- Draw ---------- */

    const render = () => {
      const track = getTrack();
      const info = S.TRACK_INFO[track];

      const revised = S.readSet(KEYS.revised);
      const trackedCount = S.readSet(KEYS.exams).size;
      const affairs = S.affairsFor(track);
      const revDone = affairs.filter((c) => revised.has(c.id)).length;
      const revPct = Math.round((revDone / Math.max(1, affairs.length)) * 100);

      const tasks = DATA.PLANNER_TEMPLATES[track] || DATA.PLANNER_TEMPLATES.upsc;
      const plannerDone = S.readPlannerDone();
      const planDone = tasks.filter((_, i) => plannerDone.has(`${track}-${i}`)).length;
      const planPct = Math.round((planDone / Math.max(1, tasks.length)) * 100);

      const hist = S.readJSON(KEYS.tests, []);
      const trackHist = hist.filter((h) => h.track === track);
      const bestAcc = trackHist.length ? Math.max(...trackHist.map((h) => h.acc)) : 0;
      const avgAcc = trackHist.length ? Math.round(trackHist.reduce((s, h) => s + h.acc, 0) / trackHist.length) : 0;

      const { sessions, minutes } = S.readFocus();
      const focusPct = Math.min(100, Math.round((sessions / 8) * 100));
      const streak = S.getStreakData().count;

      const readiness = Math.round(revPct * 0.35 + planPct * 0.25 + avgAcc * 0.25 + focusPct * 0.15);
      const ringCirc = 2 * Math.PI * 56;

      const log = S.readJSON(KEYS.log, {}) || {};
      const todayEntry = log[S.dayKey()];
      const todayPts = S.activityPoints(todayEntry);
      const days = [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        const key = S.dayKey(offset);
        return { key, isToday: offset === 0, label: d.toLocaleDateString("en-IN", { weekday: "short" }), pts: S.activityPoints(log[key]) };
      });
      const maxPts = Math.max(4, ...days.map((d) => d.pts));

      const nextBrief = affairs.find((c) => !revised.has(c.id));
      const nextTask = tasks.find((_, i) => !plannerDone.has(`${track}-${i}`));

      const weekly = DATA.WEEKLY_TESTS[track] || DATA.WEEKLY_TESTS.upsc;
      const weeklyDone = S.readJSON(KEYS.weekly, {});
      const nextWeekly = weekly.find((w) => !weeklyDone[w.id]);
      const docs = DATA.EXAM_DOCUMENTS;
      const docsReady = S.readSet(KEYS.docs);

      /* Animate on the first draw and when the exam track changes, not on every saved tick */
      const animate = !reducedMotion() && track !== drawnTrack;
      drawnTrack = track;
      const body = root.querySelector("#dashBody");
      const hero = root.querySelector("#dashHero");
      body.classList.toggle("is-entering", animate);
      hero.classList.toggle("is-entering", animate);

      hero.innerHTML = heroHtml({ track, info, todayPts, todayEntry });

      body.innerHTML = `
        ${focusHtml({ log, revised, plannerDone, hist, trackHist, sessions, revPct, planPct, avgAcc, focusPct, nextBrief, nextTask })}

        ${window.DD_REVISE ? window.DD_REVISE.overviewHtml(track) : ""}

        <div class="edu-dash-kpis">
          ${kpiCard(0, "#0ea5e9,#6366f1", "Exam Readiness", "target", `${num(readiness)}%`, esc(info.label), readiness)}
          ${kpiCard(1, "#10b981,#38bdf8", "Current Affairs", "affairs", `${num(revDone)}/${affairs.length}`, `${revPct}% revised in this track`, revPct)}
          ${kpiCard(2, "#8b5cf6,#ec4899", "Test Accuracy", "brain", trackHist.length ? `${num(bestAcc)}%` : "—", trackHist.length ? `Best across ${plural(trackHist.length, "attempt", "attempts")}` : "Submit your first test", bestAcc)}
          ${kpiCard(3, "#f59e0b,#ef4444", "Streak &amp; Focus", "flame", `${num(streak)}d · ${num(minutes)}m`, `${plural(sessions, "Pomodoro session", "Pomodoro sessions")} logged`, focusPct)}
        </div>

        <div class="edu-dash-charts">
          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">7-Day Study Activity</h2>
                <p class="dash-panel__sub">Points per day: revision, planner task or syllabus topic 1, test 2, focus session 3</p>
              </div>
            </div>
            <div class="dash-bars">
              ${days
                .map((d, i) => `<div class="dash-bar-col${d.isToday ? " is-today" : ""}" style="--i:${i}" title="${d.key}: ${plural(d.pts, "point", "points")}">
                  <span class="dash-bar-val">${d.pts || ""}</span>
                  <div class="dash-bar-track"><div class="dash-bar-fill" style="height:${d.pts ? Math.max(12, Math.round((d.pts / maxPts) * 100)) : 4}%"></div></div>
                  <span class="dash-bar-day">${d.label}</span>
                </div>`)
                .join("")}
            </div>
          </div>

          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">Syllabus Readiness Ring</h2>
                <p class="dash-panel__sub">Weighted composite across 4 study pillars</p>
              </div>
            </div>
            <div class="dash-donut-wrap">
              <div class="dash-donut">
                <svg viewBox="0 0 140 140" role="img" aria-label="Readiness ${readiness}%">
                  <defs>
                    <linearGradient id="ddEduGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stop-color="#0ea5e9" />
                      <stop offset="100%" stop-color="#8b5cf6" />
                    </linearGradient>
                  </defs>
                  <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="14" />
                  ${readiness ? `<circle class="dash-ring-fill" cx="70" cy="70" r="56" fill="none" stroke="url(#ddEduGrad)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.round((readiness / 100) * ringCirc)} ${ringCirc}" style="--circ:${ringCirc.toFixed(1)}" />` : ""}
                </svg>
                <div class="dash-donut-center">
                  <strong>${num(readiness)}%</strong>
                  <span>Ready</span>
                </div>
              </div>
              <div class="dash-pillars">
                ${pillarRow("Current Affairs (35%)", revPct, "#10b981")}
                ${pillarRow("Today's Plan (25%)", planPct, "#0ea5e9")}
                ${pillarRow("Test Avg Accuracy (25%)", avgAcc, "#8b5cf6")}
                ${pillarRow("Focus Sessions (15%)", focusPct, "#f59e0b")}
              </div>
            </div>
          </div>
        </div>

        <div class="edu-dash-charts dash-habits">
          ${heatmapHtml(log)}
          ${milestonesHtml({ hist, streak, sessions, revDone, affairs, planDone, tasks, docsReady, docs })}
        </div>

        <div class="dash-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Paper &amp; Subject Mastery</h2>
              <p class="dash-panel__sub">Live breakdown for ${esc(info.label)}</p>
            </div>
            <span class="gs-pill gs-pill--gs2">${plural(trackedCount, "Exam", "Exams")} Tracked</span>
          </div>
          <div class="dash-subjects">
            ${masteryFor(track, affairs, revised, trackHist)
              .map((m) => `<div class="dash-subj-tile">
                <div style="display:flex;justify-content:space-between;align-items:center"><strong>${esc(m.name)}</strong><span>${m.pct}%</span></div>
                <div class="dash-mini-bar"><span style="width:${m.pct}%"></span></div>
                <span>${esc(m.meta)}</span>
              </div>`)
              .join("")}
          </div>
        </div>

        <div class="edu-dash-lower">
          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">Today's Study Queue</h2>
                <p class="dash-panel__sub">Pick up right where you left off</p>
              </div>
            </div>
            <div class="dash-queue-list">
              <div class="dash-queue-item">
                <div>
                  <strong>${nextBrief ? esc(nextBrief.title) : "All Current Affairs revised!"}</strong>
                  <small>${nextBrief ? `${esc(nextBrief.gs)} · ${esc(nextBrief.tnpscUnit)}` : "Great work — revisit PYQs or take a mock test"}</small>
                </div>
                <a class="edu-btn-sm edu-btn-sm--ai" href="#affairs">${nextBrief ? "Read →" : "Review"}</a>
              </div>
              <div class="dash-queue-item">
                <div>
                  <strong>${nextTask ? esc(nextTask) : "Daily study plan completed!"}</strong>
                  <small>${planDone}/${tasks.length} tasks done today</small>
                </div>
                <a class="edu-btn-sm" href="#planner">Planner →</a>
              </div>
            </div>
            <div class="dash-actions-grid">
              <a class="edu-btn-sm edu-btn-sm--ai" href="#quiz">${gly("brain")} Timed Test</a>
              <a class="edu-btn-sm" href="#docs">${gly("doc")} Upload Docs (${docsReady.size}/${docs.length})</a>
              <a class="edu-btn-sm" href="#mains">${gly("pen")} Daily Mains</a>
              <a class="edu-btn-sm" href="#pyq">${gly("pyq")} PYQs</a>
              <button type="button" class="edu-btn-sm edu-btn-sm--pdf" id="dashPdfBtn">${gly("pdf")} Daily PDF</button>
              <a class="edu-btn-sm" href="#tools">${gly("tools")} Focus Timer</a>
            </div>
          </div>

          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">Recent Test Attempts</h2>
                <p class="dash-panel__sub">${savedWhere() === "saved to your account" ? "Saved to your account" : "Saved locally in this browser"} across UPSC, TNPSC &amp; Entrance</p>
              </div>
              <a class="edu-btn-sm" href="#quiz">Take Test →</a>
            </div>
            ${hist.length
              ? `<div class="dash-table-wrap"><table class="dash-table">
                  <thead><tr><th>Date</th><th>Track</th><th>Level</th><th>Score</th><th>Accuracy</th><th>Avg/Q</th><th>Status</th></tr></thead>
                  <tbody>
                    ${hist
                      .slice(0, 6)
                      .map((h) => `<tr>
                        <td>${esc(h.date)}</td>
                        <td>${esc(h.track.toUpperCase())}</td>
                        <td>${esc(h.level)}</td>
                        <td>${h.correct}/${h.total}</td>
                        <td><strong>${h.acc}%</strong></td>
                        <td>${h.avgSec}s</td>
                        <td><span class="dash-status ${h.acc >= 60 ? "dash-status--ok" : "dash-status--warn"}">${h.acc >= 60 ? "Strong" : "Revise"}</span></td>
                      </tr>`)
                      .join("")}
                  </tbody>
                </table></div>`
              : `<div class="dash-empty">No test attempts recorded yet.<br><a class="edu-btn-sm edu-btn-sm--ai" style="margin-top:0.55rem" href="#quiz">Take Your First Test →</a></div>`}
          </div>
        </div>

        <div class="dash-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Weekly Test Calendar &amp; Timed Practice</h2>
              <p class="dash-panel__sub">Launch any weekly test directly with its countdown timer armed</p>
            </div>
            <div class="dash-actions-grid">
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-start-timed="5">${gly("bolt")} 5m Sprint</button>
              <button type="button" class="edu-btn-sm" data-start-timed="10">${gly("quiz")} 10m Micro</button>
              <button type="button" class="edu-btn-sm" data-start-timed="30">${gly("target")} 30m Sectional</button>
            </div>
          </div>
          <div class="weekly-grid">
            ${weekly
              .map((w) => {
                const done = weeklyDone[w.id];
                return `<article class="weekly-card${done ? " is-done" : ""}">
                  <div class="weekly-card__top">
                    <span class="weekly-card__week">${esc(w.week)} · ${w.minutes}m</span>
                    <span class="dash-status ${done ? "dash-status--ok" : "dash-status--warn"}">${done ? `✓ ${done.acc}%` : w === nextWeekly ? "Next up" : "Ready"}</span>
                  </div>
                  <h3 class="weekly-card__title">${esc(w.title)}</h3>
                  <div class="weekly-card__meta">${esc(w.focus)}</div>
                  <button type="button" class="edu-btn-sm${done ? " is-done" : " edu-btn-sm--ai"}" style="margin-top:auto;align-self:flex-start" data-start-timed="${w.minutes}" data-level="${esc(w.level)}" data-weekly="${esc(w.id)}">${done ? "↻ Retake Timed" : "▶ Start Timed Test"}</button>
                </article>`;
              })
              .join("")}
          </div>
        </div>

        <div class="dash-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Application Documents Readiness (${docsReady.size}/${docs.length})</h2>
              <p class="dash-panel__sub">Track required files to upload during UPSC, TNPSC, JEE, NEET &amp; CUET applications</p>
            </div>
            <a class="edu-btn-sm edu-btn-sm--ai" href="#docs">Open Full Checklist →</a>
          </div>
          <div class="dash-mini-bar" style="height:9px"><span style="width:${Math.round((docsReady.size / docs.length) * 100)}%"></span></div>
          <div class="dash-subjects">
            ${docs
              .slice(0, 6)
              .map((d) => `<div class="dash-subj-tile">
                <strong>${docsReady.has(d.id) ? "✓" : "○"} ${esc(d.name)}</strong>
                <span>${esc(d.format)} · ${esc(d.req)}</span>
              </div>`)
              .join("")}
          </div>
        </div>`;

      if (animate) {
        countUp(root);
        clearTimeout(render.settle);
        render.settle = setTimeout(() => {
          body.classList.remove("is-entering");
          hero.classList.remove("is-entering");
        }, 1600);
      }
    };

    const exportProgress = () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        track: getTrack(),
        streak: S.getStreakData(),
        revised: [...S.readSet(KEYS.revised)],
        trackedExams: [...S.readSet(KEYS.exams)],
        plannerDone: [...S.readPlannerDone()],
        focus: S.readFocus(),
        testHistory: S.readJSON(KEYS.tests, []),
        weeklyTests: S.readJSON(KEYS.weekly, {}),
        documentsReady: [...S.readSet(KEYS.docs)],
        dailyLog: S.readJSON(KEYS.log, {}),
        examDates: readTargets()
      };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
      a.download = `daily-dose-study-progress-${S.dayKey()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1200);
    };

    /* Redraws only the hero (the exam-date form lives there) and puts focus back in it */
    const redrawHero = (focusSel) => {
      const track = getTrack();
      const log = S.readJSON(KEYS.log, {}) || {};
      const hero = root.querySelector("#dashHero");
      hero.classList.remove("is-entering");
      hero.innerHTML = heroHtml({ track, info: S.TRACK_INFO[track], todayPts: S.activityPoints(log[S.dayKey()]), todayEntry: log[S.dayKey()] });
      hero.querySelector(focusSel)?.focus();
    };

    root.addEventListener("click", (e) => {
      const test = e.target.closest("[data-start-timed]");
      if (test) {
        startTest({ minutes: Number(test.dataset.startTimed), level: test.dataset.level, weeklyId: test.dataset.weekly });
      } else if (e.target.closest("#dashExportBtn")) {
        exportProgress();
      } else if (e.target.closest("#dashPdfBtn")) {
        S.openPdfCompilation("daily", getTrack(), S.readBiMode(), S.affairsFor(getTrack()));
      } else if (e.target.closest("[data-target-edit]")) {
        editingTarget = true;
        redrawHero('input[type="date"]');
      } else if (e.target.closest("[data-target-cancel]")) {
        editingTarget = false;
        redrawHero("[data-target-edit]");
      } else if (e.target.closest("[data-target-clear]")) {
        saveTarget(getTrack(), "");
        editingTarget = false;
        redrawHero("[data-target-edit]");
      }
    });

    root.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-target-form]");
      if (!form) return;
      e.preventDefault();
      const value = form.elements.date.value;
      if (!value || daysUntil(value) < 0) return;
      saveTarget(getTrack(), value);
      editingTarget = false;
      redrawHero("[data-target-edit]");
    });

    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && editingTarget && e.target.closest("[data-target-form]")) {
        editingTarget = false;
        redrawHero("[data-target-edit]");
      }
    });

    /* Heatmap tooltip: hover with a mouse, tap on a phone (tap anywhere else to close) */
    const showTip = (cell) => {
      const wrap = cell.closest(".dash-heat-wrap");
      const tip = wrap?.querySelector(".dash-heat__tip");
      if (!tip) return;
      tip.textContent = cell.dataset.tip;
      tip.hidden = false;
      const w = wrap.getBoundingClientRect();
      const c = cell.getBoundingClientRect();
      const x = Math.min(Math.max(c.left + c.width / 2 - w.left, tip.offsetWidth / 2), w.width - tip.offsetWidth / 2);
      tip.style.left = `${x}px`;
      tip.style.top = `${c.top - w.top}px`;
    };
    const hideTip = () => root.querySelectorAll(".dash-heat__tip").forEach((t) => { t.hidden = true; });
    root.addEventListener("pointerover", (e) => {
      const cell = e.target.closest(".dash-heat__cell");
      if (cell) showTip(cell);
    });
    root.addEventListener("pointerout", (e) => {
      if (e.pointerType !== "mouse") return;
      if (e.target.closest(".dash-heat__cell") && !e.relatedTarget?.closest?.(".dash-heat__cell")) hideTip();
    });
    document.addEventListener("pointerdown", (e) => {
      if (!e.target.closest?.(".dash-heat__cell")) hideTip();
    });

    return render;
  }

  window.DD_DASHBOARD = { mount };
})();
