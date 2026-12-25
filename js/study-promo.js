/* ==========================================================================
   Daily Dose — Study Space on the homepage (js/study-promo.js)

   1. The Dashboard button in the menu bar shows how much is waiting today
      (revisions due + mistakes to retest) as a small count.
   2. #studyPromo: an interactive 3D preview of the student's dashboard.
      It tilts toward the pointer, lifts the part each feature explains and
      walks through the features by itself while it is on screen.

   It reads the progress the study tools save in this browser (the same
   dd-edu-* keys as dashboard.html) and changes nothing, except the exam
   choice when a signed-in student opens the dashboard from here.
   With no progress on this device, or a PIN-protected profile whose PIN was
   not entered in this tab, it shows clearly labelled sample numbers.
   ========================================================================== */
(() => {
  const K = {
    track: "dd-edu-track-mode-v2",
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    target: "dd-edu-target-date-v1",
    studied: "dd-edu-syllabus-v1",
    mine: "dd-edu-syllabus-mine-v1",
    review: "dd-edu-review-v1",
    revised: "dd-edu-revised-v1",
    mistakes: "dd-edu-mistakes-v1",
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked"
  };
  const TRACKS = { upsc: "UPSC", tnpsc: "TNPSC", entrance: "JEE · NEET · CUET" };
  const EXAM = { upsc: "UPSC", tnpsc: "TNPSC", entrance: "your entrance exam" };
  const COLORS = {
    indigo: ["#8b7cf6", "#4338ca"], sky: ["#38bdf8", "#0369a1"], emerald: ["#34d399", "#047857"], amber: ["#fbbf24", "#c2410c"],
    rose: ["#fb7185", "#be123c"], pink: ["#f472b6", "#be185d"], violet: ["#c084fc", "#7e22ce"], teal: ["#2dd4bf", "#0f766e"]
  };
  const SPOT_MS = 3200;

  /* ---------- reading the saved progress ---------- */
  const read = (k, fallback, store = localStorage) => {
    try {
      const v = JSON.parse(store.getItem(k));
      return v ?? fallback;
    } catch (_) {
      return fallback;
    }
  };
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return keyOf(d);
  };
  const daysUntil = (key) => Math.round((new Date(`${key}T00:00:00`) - new Date(`${dayKey()}T00:00:00`)) / 86400000);
  const pointsOf = (day) => (typeof day === "number" ? day : Object.values(day || {}).reduce((a, b) => a + (Number(b) || 0), 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const reduced = () =>
    document.documentElement.dataset.reduceMotion === "true" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  /* Same question ids as js/revise.js, so removed questions are not counted */
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  let qids = null;
  const questionIds = () => {
    if (!qids) qids = new Set((window.DD_EDU_DATA?.QUIZ_BANK || []).map((q) => `q${hash(`${q.track}|${q.q}`)}`));
    return qids;
  };

  const profileState = () => {
    const id = localStorage.getItem(K.active);
    const list = read(K.profiles, []);
    const p = Array.isArray(list) ? list.find((x) => x && x.id === id) || null : null;
    const locked = Boolean(p && p.pinHash && sessionStorage.getItem(K.unlocked) !== p.id);
    return { p, locked };
  };

  const syllabusOf = (t) => {
    const groups = window.DD_SYLLABUS?.[t]?.groups || [];
    const mine = read(K.mine, {})?.[t] || [];
    const ids = [];
    groups.forEach((g) => g.topics.forEach((_, i) => ids.push(`${t}-${g.id}-${i + 1}`)));
    (Array.isArray(mine) ? mine : []).forEach((m) => m && m.id && ids.push(m.id));
    const studied = read(K.studied, {}) || {};
    const done = ids.filter((id) => studied[id]).length;
    return { done, total: ids.length };
  };

  const dueOf = (t) => {
    const all = read(K.review, {}) || {};
    const revised = new Set(read(K.revised, []) || []);
    const now = dayKey();
    return Object.entries(all).filter(([id, e]) =>
      e && !e.done && e.due && e.due <= now && (e.tracks || []).includes(t) && (!id.startsWith("ca:") || revised.has(id.slice(3)))
    ).length;
  };

  const mistakesOf = (t) => {
    const all = read(K.mistakes, {}) || {};
    const ok = questionIds();
    return Object.entries(all).filter(([id, e]) => e && e.track === t && !e.fixed && (!ok.size || ok.has(id))).length;
  };

  const examOf = (t) => {
    const date = (read(K.target, {}) || {})[t];
    if (!date) return null;
    const n = daysUntil(date);
    return n >= 0 ? n : null;
  };

  const streakNow = () => {
    const s = read(K.streak, null);
    return s && (s.last === dayKey() || s.last === dayKey(-1)) ? Number(s.count) || 0 : 0;
  };

  const weekOf = () => {
    const log = read(K.log, {}) || {};
    const out = [];
    for (let i = -6; i <= 0; i++) {
      const key = dayKey(i);
      out.push({
        pts: pointsOf(log[key]),
        label: new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { weekday: "narrow" }),
        today: i === 0
      });
    }
    return out;
  };

  const hasProgress = () => {
    const log = read(K.log, {}) || {};
    if (Object.values(log).some((d) => pointsOf(d) > 0)) return true;
    if (streakNow() > 0) return true;
    return [K.studied, K.review, K.mistakes].some((k) => Object.keys(read(k, {}) || {}).length > 0);
  };

  const savedTrack = (p) => {
    const t = localStorage.getItem(K.track);
    if (TRACKS[t]) return t;
    return p && TRACKS[p.track] ? p.track : "upsc";
  };

  /* Sample numbers for a device with no progress yet: always labelled "Sample" */
  const SAMPLE = {
    upsc: { share: 0.39, due: 3, mistakes: 2, exam: 142 },
    tnpsc: { share: 0.34, due: 2, mistakes: 3, exam: 96 },
    entrance: { share: 0.45, due: 4, mistakes: 1, exam: 71 }
  };
  const SAMPLE_WEEK = [2, 4, 6, 3, 5, 6, 4];

  const snapshot = (t) => {
    const { p, locked } = profileState();
    const live = !locked && Boolean(p || hasProgress());
    const goal = [3, 6, 10].includes(Number(p?.goal)) ? Number(p.goal) : 6;
    const syl = syllabusOf(t);
    if (!live) {
      const s = SAMPLE[t];
      const week = weekOf().map((d, i) => ({ ...d, pts: SAMPLE_WEEK[i] }));
      return {
        mode: locked ? "locked" : "sample", p, track: t, goal: 6, today: 4, streak: 5, week,
        syl: { total: syl.total, done: Math.round(syl.total * s.share) }, due: s.due, mistakes: s.mistakes, exam: s.exam
      };
    }
    const week = weekOf();
    return {
      mode: "live", p, track: t, goal, today: week[6].pts, streak: streakNow(), week,
      syl, due: dueOf(t), mistakes: mistakesOf(t), exam: examOf(t)
    };
  };

  /* ---------- 1. Dashboard button in the menu bar ---------- */
  function updateNavButton() {
    const btn = document.getElementById("dashboardNavBtn");
    if (!btn) return;
    let badge = btn.querySelector(".nav-dash__badge");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "nav-dash__badge";
      badge.setAttribute("aria-hidden", "true");
      btn.appendChild(badge);
    }
    const { p, locked } = profileState();
    const base = "Open your Study Space dashboard";
    if (locked || !(p || hasProgress())) {
      badge.hidden = true;
      btn.setAttribute("aria-label", base);
      return;
    }
    const t = savedTrack(p);
    const due = dueOf(t);
    const mis = mistakesOf(t);
    const n = due + mis;
    badge.hidden = n === 0;
    badge.textContent = n > 99 ? "99+" : String(n);
    const parts = [];
    if (due) parts.push(plural(due, "revision due", "revisions due"));
    if (mis) parts.push(plural(mis, "mistake to retest", "mistakes to retest"));
    btn.setAttribute("aria-label", parts.length ? `${base}: ${parts.join(", ")}` : base);
    btn.title = parts.length ? `Study Space · ${parts.join(" · ")}` : "Study Space · your exam dashboard";
  }

  /* ---------- 2. The interactive preview ---------- */
  const FEATURES = [
    { id: "goal", icon: "target", name: "Daily goal & streak", href: "dashboard.html", about: "Points for every revision, test and focus session" },
    { id: "syllabus", icon: "syllabus", name: "Syllabus tracker", href: "dashboard.html#syllabus", about: "Tick each topic of the official syllabus" },
    { id: "revise", icon: "revision", name: "Spaced revision", href: "dashboard.html#revision", about: "Topics return after 1, 3, 7, 21 and 60 days" },
    { id: "mistakes", icon: "mistake", name: "Mistake notebook", href: "dashboard.html#revision", about: "Every wrong answer saved for a retest" },
    { id: "exam", icon: "exams", name: "Exam countdown", href: "dashboard.html", about: "The days left to your exam, always in view" },
    { id: "week", icon: "overview", name: "Weekly progress", href: "dashboard.html", about: "See every study day of the week at a glance" }
  ];

  /* The emoji is only shown if js/icons-3d.js has not loaded */
  const EMOJI = { overview: "📊", target: "🎯", syllabus: "📋", revision: "🔁", mistake: "❌", exams: "📅", focus: "🧘", flame: "🔥", quiz: "⏱", ai: "✨", check: "✅" };
  const i3d = (name, size, cls = "") => `<span class="i3d${cls}" data-i3d="${name}" style="--s:${size}px">${EMOJI[name] || ""}</span>`;
  const RING_C = 2 * Math.PI * 42;

  function build(host) {
    host.innerHTML = `
      <div class="sp-shell">
        <div class="sp-copy">
          <p class="sp-eyebrow">${i3d("overview", 22)}<span>Study Space · free for exam aspirants</span></p>
          <h2 class="sp-title" id="studyPromoTitle">Your whole exam prep, in one <em>live dashboard</em></h2>
          <p class="sp-lead" data-sp="lead"></p>
          <div class="sp-tracks" role="group" aria-label="Preview the dashboard for">
            ${Object.entries(TRACKS).map(([k, v]) => `<button type="button" class="sp-track" data-track="${k}" aria-pressed="false">${esc(v)}</button>`).join("")}
          </div>
          <ul class="sp-feats">
            ${FEATURES.map((f) => `
              <li><a class="sp-feat" href="${f.href}" data-spot="${f.id}">
                ${i3d(f.icon, 34)}
                <span class="sp-feat__text"><strong>${esc(f.name)}</strong><span data-sp="feat-${f.id}">${esc(f.about)}</span></span>
                <span class="sp-feat__timer" aria-hidden="true"></span>
              </a></li>`).join("")}
          </ul>
          <div class="sp-ctas">
            <a class="sp-btn sp-btn--primary" href="dashboard.html" data-sp="cta">Open my dashboard <span aria-hidden="true">→</span></a>
            <a class="sp-btn sp-btn--ghost" href="dashboard.html?tour=1">${i3d("focus", 18, " i3d--glyph")} Take the 1-minute tour</a>
          </div>
          <p class="sp-note" data-sp="note"></p>
        </div>

        <div class="sp-stage" aria-hidden="true">
          <div class="sp-glow"></div>
          <div class="sp-floor"></div>
          <div class="sp-board" data-spot="">
            <span class="sp-glare"></span>
            <div class="sp-chrome"><i></i><i></i><i></i><span>Study Space</span><em class="sp-mode" data-sp="mode"></em></div>
            <div class="sp-body">
              <nav class="sp-rail">
                ${["overview", "syllabus", "revision", "quiz", "ai"].map((n, i) => `<span class="sp-rail__i${i === 0 ? " is-on" : ""}">${i3d(n, 18)}</span>`).join("")}
              </nav>
              <div class="sp-main">
                <div class="sp-hello">
                  <span class="sp-avatar" data-sp="avatar"></span>
                  <span class="sp-hello__text"><strong data-sp="hello"></strong><span data-sp="sub"></span></span>
                  <a class="sp-streak sp-w" data-w="goal" href="dashboard.html" tabindex="-1">${i3d("flame", 18, " i3d--glyph")}<b data-sp="streak">0</b><span>day streak</span></a>
                </div>
                <div class="sp-grid">
                  <a class="sp-card sp-card--ring sp-w" data-w="goal" href="dashboard.html" tabindex="-1">
                    <span class="sp-card__k">Today's goal</span>
                    <span class="sp-ring">
                      <svg viewBox="0 0 100 100"><circle class="sp-ring__bg" cx="50" cy="50" r="42"/><circle class="sp-ring__fg" cx="50" cy="50" r="42" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="${RING_C.toFixed(1)}"/></svg>
                      <span class="sp-ring__n"><b data-sp="today">0</b><small data-sp="goal">/ 6</small></span>
                    </span>
                    <span class="sp-card__s" data-sp="ringnote">study points</span>
                  </a>
                  <a class="sp-card sp-w" data-w="syllabus" href="dashboard.html#syllabus" tabindex="-1">
                    <span class="sp-card__k">${i3d("syllabus", 16, " i3d--glyph")} Syllabus</span>
                    <span class="sp-card__v"><b data-sp="sylpct">0</b><small>%</small></span>
                    <span class="sp-bar"><i data-sp="sylbar"></i></span>
                    <span class="sp-card__s" data-sp="sylnote"></span>
                  </a>
                  <a class="sp-card sp-w" data-w="revise" href="dashboard.html#revision" tabindex="-1">
                    <span class="sp-card__k">${i3d("revision", 16, " i3d--glyph")} Revise today</span>
                    <span class="sp-card__v"><b data-sp="due">0</b><small data-sp="dueunit">due</small></span>
                    <span class="sp-card__s" data-sp="duenote"></span>
                  </a>
                  <a class="sp-card sp-w" data-w="mistakes" href="dashboard.html#revision" tabindex="-1">
                    <span class="sp-card__k">${i3d("mistake", 16, " i3d--glyph")} Mistakes</span>
                    <span class="sp-card__v"><b data-sp="mis">0</b><small>to retest</small></span>
                    <span class="sp-card__s" data-sp="misnote"></span>
                  </a>
                  <a class="sp-card sp-w" data-w="exam" href="dashboard.html" tabindex="-1">
                    <span class="sp-card__k">${i3d("exams", 16, " i3d--glyph")} Exam in</span>
                    <span class="sp-card__v"><b data-sp="exam">0</b><small data-sp="examunit">days</small></span>
                    <span class="sp-card__s" data-sp="examnote"></span>
                  </a>
                </div>
                <a class="sp-week sp-w" data-w="week" href="dashboard.html" tabindex="-1">
                  <span class="sp-card__k">This week <em data-sp="weektotal"></em></span>
                  <span class="sp-bars" data-sp="bars"></span>
                </a>
              </div>
            </div>
            <span class="sp-chip sp-chip--a">${i3d("focus", 20)}<span><b>+3 points</b> focus session</span></span>
            <span class="sp-chip sp-chip--b">${i3d("check", 20)}<span><b>Topic ticked</b> back in 1 day</span></span>
            <span class="sp-chip sp-chip--c">${i3d("ai", 20)}<span><b>AskAzmuth</b> clears doubts</span></span>
          </div>
        </div>
      </div>`;
  }

  /* Numbers count up to their new value */
  const counters = new WeakMap();
  function countTo(el, to, animate) {
    if (!el) return;
    const from = counters.get(el) ?? 0;
    counters.set(el, to);
    if (!animate || reduced() || from === to) {
      el.textContent = String(to);
      return;
    }
    const t0 = performance.now();
    const dur = 750;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - (1 - k) ** 3;
      el.textContent = String(Math.round(from + (to - from) * e));
      if (k < 1 && counters.get(el) === to) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  }

  function mount(host) {
    build(host.querySelector(".container") || host);
    const $ = (sel) => host.querySelector(sel);
    const sp = (name) => host.querySelector(`[data-sp="${name}"]`);
    const stage = $(".sp-stage");
    const board = $(".sp-board");
    const feats = [...host.querySelectorAll(".sp-feat")];
    let track = savedTrack(profileState().p);
    let seen = false; // the preview has been on screen once: numbers count up from then on
    let data = null;

    function paint(animate) {
      data = snapshot(track);
      const d = data;
      const name = d.p?.name ? String(d.p.name).trim() : "";
      host.dataset.mode = d.mode;
      host.querySelectorAll(".sp-track").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.track === track)));

      /* The words around the preview */
      const lead = sp("lead");
      const note = sp("note");
      const cta = sp("cta");
      const modeTag = sp("mode");
      if (d.mode === "live") {
        const waiting = d.due + d.mistakes;
        lead.textContent = waiting
          ? `${name ? `${name}, you` : "You"} have ${plural(waiting, "thing", "things")} waiting today for ${TRACKS[track]}. Your progress below is live.`
          : `${name ? `${name}, your` : "Your"} ${TRACKS[track]} progress is live below. Pick up where you left off.`;
        note.textContent = d.p?.uid ? "Live from your account" : "Live from this browser · nothing is sent anywhere";
        cta.firstChild.textContent = "Open my dashboard ";
        modeTag.textContent = "● Live";
      } else if (d.mode === "locked") {
        lead.textContent = `${name ? `${name}'s` : "This"} profile is protected with a PIN, so the preview shows sample numbers. Enter the PIN on the dashboard to see real progress.`;
        note.textContent = "Sample numbers · your progress stays private";
        cta.firstChild.textContent = "Unlock my dashboard ";
        modeTag.textContent = "Locked · sample";
      } else {
        lead.textContent = "Track the syllabus, revise at the right time, retest your mistakes and keep a daily streak, for UPSC, TNPSC and JEE · NEET · CUET.";
        note.textContent = "Sample numbers shown · free · no email needed";
        cta.firstChild.textContent = "Start my free Study Space ";
        modeTag.textContent = "Sample";
      }

      /* Greeting and avatar */
      sp("hello").textContent = d.mode === "live" ? (name ? `${greeting()}, ${name}` : "Welcome back") : d.mode === "locked" && name ? `${name}'s Study Space` : "Your Study Space";
      sp("sub").textContent = `${TRACKS[track]} · ${d.exam != null ? `${plural(d.exam, "day", "days")} to go` : "no exam date yet"}`;
      const av = sp("avatar");
      const pair = COLORS[d.p?.color] || COLORS.indigo;
      av.style.setProperty("--a1", pair[0]);
      av.style.setProperty("--a2", pair[1]);
      av.textContent = d.mode !== "sample" && name ? [...name].slice(0, 1).join("").toUpperCase() : "You";
      av.classList.toggle("is-you", !(d.mode !== "sample" && name));

      /* Goal ring */
      const ratio = Math.min(1, d.today / d.goal);
      $(".sp-ring__fg").style.strokeDashoffset = (RING_C * (1 - (seen ? ratio : 0))).toFixed(1);
      countTo(sp("today"), seen ? d.today : 0, animate);
      sp("goal").textContent = `/ ${d.goal}`;
      sp("ringnote").textContent = d.today >= d.goal ? "Goal reached!" : `${plural(d.goal - d.today, "point", "points")} to go`;
      countTo(sp("streak"), seen ? d.streak : 0, animate);

      /* Syllabus */
      const pct = d.syl.total ? Math.round((d.syl.done / d.syl.total) * 100) : 0;
      countTo(sp("sylpct"), seen ? pct : 0, animate);
      sp("sylbar").style.width = `${seen ? pct : 0}%`;
      sp("sylnote").textContent = d.syl.total ? `${d.syl.done} of ${d.syl.total} topics` : "Syllabus list";

      /* Revision, mistakes, exam */
      countTo(sp("due"), seen ? d.due : 0, animate);
      sp("duenote").textContent = d.due ? "Review them now" : "All caught up";
      countTo(sp("mis"), seen ? d.mistakes : 0, animate);
      sp("misnote").textContent = d.mistakes ? "Retest to clear" : "None to retest";
      const examEl = sp("exam");
      if (d.exam != null) {
        countTo(examEl, seen ? d.exam : 0, animate);
        sp("examunit").textContent = d.exam === 1 ? "day" : "days";
        sp("examnote").textContent = EXAM[track];
      } else {
        counters.delete(examEl);
        examEl.textContent = "—";
        sp("examunit").textContent = "";
        sp("examnote").textContent = "Set your exam date";
      }

      /* Week bars */
      const max = Math.max(d.goal, ...d.week.map((w) => w.pts), 1);
      const total = d.week.reduce((a, w) => a + w.pts, 0);
      sp("weektotal").textContent = plural(total, "point", "points");
      const bars = sp("bars");
      if (bars.children.length !== 7) {
        bars.innerHTML = d.week.map((_, i) => `<span class="sp-bars__c" style="--i:${i}"><i></i><small></small></span>`).join("");
      }
      d.week.forEach((w, i) => {
        const c = bars.children[i];
        c.classList.toggle("is-today", w.today);
        c.querySelector("i").style.setProperty("--h", `${seen ? Math.max(4, Math.round((w.pts / max) * 100)) : 4}%`);
        c.querySelector("small").textContent = w.label;
      });

      /* The feature list says the same in words (the preview itself is hidden from screen readers) */
      const say = (id, live, about) => {
        sp(`feat-${id}`).textContent = d.mode === "live" ? live : about;
      };
      FEATURES.forEach((f) => {
        const live = {
          goal: `${d.today} of ${d.goal} points today · ${d.streak}-day streak`,
          syllabus: d.syl.total ? `${d.syl.done} of ${d.syl.total} topics done (${pct}%)` : f.about,
          revise: d.due ? `${plural(d.due, "topic", "topics")} to revise today` : "Nothing to revise today",
          mistakes: d.mistakes ? `${plural(d.mistakes, "question", "questions")} to retest` : "No mistakes to retest",
          exam: d.exam != null ? `${plural(d.exam, "day", "days")} to ${EXAM[track]}` : "Set your exam date on the dashboard",
          week: `${plural(total, "point", "points")} in the last 7 days`
        }[f.id];
        say(f.id, live, f.about);
      });
    }

    /* ---------- spotlight: one feature at a time ---------- */
    let spotIdx = -1;
    let spotTimer = 0;
    let holding = false; // pointer over the list or the preview, or keyboard focus inside
    let inView = false;

    const setSpot = (id, auto) => {
      board.dataset.spot = id || "";
      feats.forEach((f) => {
        const on = f.dataset.spot === id;
        f.classList.toggle("is-spot", on);
        f.classList.toggle("is-auto", on && Boolean(auto));
      });
    };
    const nextSpot = () => {
      spotIdx = (spotIdx + 1) % FEATURES.length;
      setSpot(FEATURES[spotIdx].id, true);
    };
    const runSpots = () => {
      clearInterval(spotTimer);
      spotTimer = 0;
      if (!inView || holding || reduced() || document.hidden) return;
      nextSpot();
      spotTimer = setInterval(nextSpot, SPOT_MS);
    };
    host.style.setProperty("--spot-ms", `${SPOT_MS}ms`);

    feats.forEach((f, i) => {
      const hold = () => {
        holding = true;
        clearInterval(spotTimer);
        spotTimer = 0;
        spotIdx = i;
        setSpot(f.dataset.spot, false);
      };
      f.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && hold());
      f.addEventListener("focus", hold);
    });
    const release = () => {
      holding = false;
      runSpots();
    };
    $(".sp-feats").addEventListener("pointerleave", (e) => e.pointerType !== "touch" && !host.contains(document.activeElement) && release());
    host.addEventListener("focusout", (e) => {
      if (!host.contains(e.relatedTarget)) release();
    });

    /* Hovering a part of the preview lifts it and pauses the walk-through */
    host.querySelectorAll(".sp-w").forEach((w) => {
      w.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        holding = true;
        clearInterval(spotTimer);
        spotTimer = 0;
        setSpot(w.dataset.w, false);
      });
    });

    /* ---------- 3D tilt ---------- */
    const pose = { rx: 7, ry: -11, gx: 30, gy: 20 };
    const goal = { ...pose };
    let pointerOn = false;
    let raf = 0;
    let t0 = performance.now();
    const apply = () => {
      board.style.setProperty("--rx", `${pose.rx.toFixed(2)}deg`);
      board.style.setProperty("--ry", `${pose.ry.toFixed(2)}deg`);
      board.style.setProperty("--gx", `${pose.gx.toFixed(1)}%`);
      board.style.setProperty("--gy", `${pose.gy.toFixed(1)}%`);
    };
    const loop = (now) => {
      raf = 0;
      if (!inView || document.hidden) return;
      if (!pointerOn) {
        const t = (now - t0) / 1000;
        goal.rx = 7 + Math.sin(t * 0.55) * 2.2;
        goal.ry = -11 + Math.sin(t * 0.38) * 4.5;
        goal.gx = 30 + Math.sin(t * 0.38) * 14;
        goal.gy = 20 + Math.sin(t * 0.55) * 8;
      }
      const k = pointerOn ? 0.14 : 0.05;
      for (const p of ["rx", "ry", "gx", "gy"]) pose[p] += (goal[p] - pose[p]) * k;
      apply();
      raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (reduced()) {
        Object.assign(pose, { rx: 6, ry: -9, gx: 30, gy: 20 });
        apply();
        return;
      }
      if (!raf && inView && !document.hidden) raf = requestAnimationFrame(loop);
    };
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || reduced()) return;
      const r = stage.getBoundingClientRect();
      const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      pointerOn = true;
      goal.ry = -6 + px * 14;
      goal.rx = 5 - py * 9;
      goal.gx = 50 + px * 40;
      goal.gy = 40 + py * 40;
      wake();
    });
    stage.addEventListener("pointerleave", () => {
      pointerOn = false;
      t0 = performance.now();
      holding = host.matches(":focus-within");
      runSpots();
    });

    /* ---------- exam buttons ---------- */
    host.querySelectorAll(".sp-track").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.track === track) return;
        track = b.dataset.track;
        if (!reduced()) {
          board.classList.remove("is-flip");
          void board.offsetWidth; // restart the flip on quick repeat clicks
          board.classList.add("is-flip");
        }
        paint(true);
      });
    });
    board.addEventListener("animationend", (e) => {
      if (e.animationName === "sp-flip") board.classList.remove("is-flip");
    });

    /* Opening the dashboard from here keeps the exam chosen above, for a signed-in student */
    host.addEventListener("click", (e) => {
      const a = e.target.closest?.("a[href^='dashboard.html']");
      if (!a || data?.mode !== "live") return;
      try {
        if (localStorage.getItem(K.track) !== track) localStorage.setItem(K.track, track);
      } catch (_) {}
    });

    /* ---------- on screen / off screen ---------- */
    const io = new IntersectionObserver((entries) => {
      const vis = entries.some((en) => en.isIntersecting);
      if (vis === inView) return;
      inView = vis;
      if (vis && !seen) {
        seen = true;
        host.classList.add("is-seen");
        paint(true);
      }
      if (vis) {
        wake();
        runSpots();
      } else {
        clearInterval(spotTimer);
        spotTimer = 0;
      }
    }, { threshold: 0.25 });
    io.observe(stage);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearInterval(spotTimer);
        spotTimer = 0;
      } else {
        wake();
        runSpots();
      }
    });

    /* Fresh numbers after studying in another tab, or coming back from the dashboard */
    const refresh = () => {
      track = TRACKS[track] ? track : savedTrack(profileState().p);
      paint(seen);
      updateNavButton();
    };
    window.addEventListener("storage", (e) => {
      if (!e.key || e.key.startsWith("dd-edu-") || e.key.startsWith("dd-profile")) refresh();
    });
    /* Studying on this page, e.g. the Politics desk practice (js/politics-exam.js) */
    window.addEventListener("dd-study-change", refresh);
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) {
        track = savedTrack(profileState().p);
        refresh();
      }
    });
    new MutationObserver(() => {
      if (reduced()) {
        clearInterval(spotTimer);
        spotTimer = 0;
        setSpot("", false);
      }
      wake();
      runSpots();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-reduce-motion"] });

    paint(false);
    apply();
  }

  function boot() {
    updateNavButton();
    const host = document.getElementById("studyPromo");
    if (host) mount(host);
    window.addEventListener("pageshow", (e) => e.persisted && updateNavButton());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
