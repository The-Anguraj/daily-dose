/* ==========================================================================
   Daily Dose — My Study Dashboard (js/dashboard.js)
   The overview in dashboard.html: progress cards, charts and shortcuts.
   Reads the progress that the study tools save in this browser; never
   changes it.
   ========================================================================== */

(() => {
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
      <div class="edu-hub__banner">
        <div>
          <span class="edu-hub__kicker">● Your Progress</span>
          <h1 id="dashPageTitle">My Study Dashboard</h1>
          <p id="dashTrackSub"></p>
        </div>
        <button type="button" class="edu-btn-sm" id="dashExportBtn">⤓ Export Progress</button>
      </div>
      <div class="edu-dash" id="dashBody"></div>`;
    container.replaceChildren(root);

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

    const kpiCard = (accent, label, icon, value, sub, pct) => `
      <div class="dash-kpi-card" style="--kpi-accent:linear-gradient(90deg,${accent})">
        <div class="dash-kpi-top"><span class="dash-kpi-label">${label}</span><span class="dash-kpi-ico" aria-hidden="true">${icon}</span></div>
        <div class="dash-kpi-val">${value}</div>
        <div class="dash-kpi-sub">${sub}</div>
        <div class="dash-mini-bar"><span style="width:${pct}%"></span></div>
      </div>`;

    const pillarRow = (label, pct, color) => `
      <div class="dash-pillar">
        <div class="dash-pillar__row"><span>${label}</span><span>${pct}%</span></div>
        <div class="dash-pillar__bar"><span style="width:${pct}%;background:${color}"></span></div>
      </div>`;

    const render = () => {
      const track = getTrack();
      const info = S.TRACK_INFO[track];
      root.querySelector("#dashTrackSub").textContent = `${info.label} · saved in this browser`;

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

      const log = S.readJSON(KEYS.log, {});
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

      root.querySelector("#dashBody").innerHTML = `
        <div class="edu-dash-kpis">
          ${kpiCard("#0ea5e9,#6366f1", "Exam Readiness", "🎯", `${readiness}%`, esc(info.label), readiness)}
          ${kpiCard("#10b981,#38bdf8", "Current Affairs", "📰", `${revDone}/${affairs.length}`, `${revPct}% revised in this track`, revPct)}
          ${kpiCard("#8b5cf6,#ec4899", "Test Accuracy", "🧠", trackHist.length ? `${bestAcc}%` : "—", trackHist.length ? `Best across ${trackHist.length} attempt${trackHist.length === 1 ? "" : "s"}` : "Submit your first test", bestAcc)}
          ${kpiCard("#f59e0b,#ef4444", "Streak &amp; Focus", "🔥", `${streak}d · ${minutes}m`, `${sessions} Pomodoro session${sessions === 1 ? "" : "s"} logged`, focusPct)}
        </div>

        <div class="edu-dash-charts">
          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">7-Day Study Activity</h2>
                <p class="dash-panel__sub">Points per day: revision or planner task 1, test 2, focus session 3</p>
              </div>
            </div>
            <div class="dash-bars">
              ${days
                .map((d) => `<div class="dash-bar-col${d.isToday ? " is-today" : ""}" title="${d.key}: ${d.pts} point${d.pts === 1 ? "" : "s"}">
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
                  ${readiness ? `<circle cx="70" cy="70" r="56" fill="none" stroke="url(#ddEduGrad)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.round((readiness / 100) * ringCirc)} ${ringCirc}" />` : ""}
                </svg>
                <div class="dash-donut-center">
                  <strong>${readiness}%</strong>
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

        <div class="dash-panel">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title">Paper &amp; Subject Mastery</h2>
              <p class="dash-panel__sub">Live breakdown for ${esc(info.label)}</p>
            </div>
            <span class="gs-pill gs-pill--gs2">${trackedCount} Exam${trackedCount === 1 ? "" : "s"} Tracked</span>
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
              <a class="edu-btn-sm edu-btn-sm--ai" href="#quiz">🧠 Timed Test</a>
              <a class="edu-btn-sm" href="#docs">📄 Upload Docs (${docsReady.size}/${docs.length})</a>
              <a class="edu-btn-sm" href="#mains">✍️ Daily Mains</a>
              <a class="edu-btn-sm" href="#pyq">📚 PYQs</a>
              <button type="button" class="edu-btn-sm edu-btn-sm--pdf" id="dashPdfBtn">⤓ Daily PDF</button>
              <a class="edu-btn-sm" href="#tools">⏱ Focus Timer</a>
            </div>
          </div>

          <div class="dash-panel">
            <div class="dash-panel__head">
              <div>
                <h2 class="dash-panel__title">Recent Test Attempts</h2>
                <p class="dash-panel__sub">Saved locally in this browser across UPSC, TNPSC &amp; Entrance</p>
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
              <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-start-timed="5">⚡ 5m Sprint</button>
              <button type="button" class="edu-btn-sm" data-start-timed="10">⏱ 10m Micro</button>
              <button type="button" class="edu-btn-sm" data-start-timed="30">🎯 30m Sectional</button>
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
        dailyLog: S.readJSON(KEYS.log, {})
      };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
      a.download = `daily-dose-study-progress-${S.dayKey()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1200);
    };

    root.addEventListener("click", (e) => {
      const test = e.target.closest("[data-start-timed]");
      if (test) {
        startTest({ minutes: Number(test.dataset.startTimed), level: test.dataset.level, weeklyId: test.dataset.weekly });
      } else if (e.target.closest("#dashExportBtn")) {
        exportProgress();
      } else if (e.target.closest("#dashPdfBtn")) {
        S.openPdfCompilation("daily", getTrack(), S.readBiMode(), S.affairsFor(getTrack()));
      }
    });

    return render;
  }

  window.DD_DASHBOARD = { mount };
})();
