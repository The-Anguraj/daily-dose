/* ==========================================================================
   Daily Dose — Study Space (js/study-space.js)
   Runs dashboard.html: the sidebar, the views, the progress board and the
   buttons at the top. Every view has its own address (dashboard.html#planner),
   so Back, refresh, bookmarks and "open in new tab" all work.
   The tools themselves are in education-hub.js, dashboard.js and study-vault.js.
   ========================================================================== */

(() => {
  const DATA = window.DD_EDU_DATA;
  const S = window.DD_STUDY;
  const HUB = window.DD_EDU_HUB;
  const VAULT = window.DD_STUDY_VAULT;
  const el = (id) => document.getElementById(id);

  const sidebar = el("cuSidebar");
  const menuBtn = el("cuMobileMenuBtn");
  const search = el("cuSideSearch");

  HUB.mount(el("eduDashboardStandaloneHost"));
  const drawOverview = window.DD_DASHBOARD.mount(el("studyOverviewHost"), { getTrack: HUB.track, startTest });

  /* ---- Views ------------------------------------------------------------- */
  const labels = new Map([...sidebar.querySelectorAll("[data-cu-tab]")].map((a) => [a.dataset.cuTab, a.dataset.cuLabel]));
  const currentView = () => {
    const id = location.hash.slice(1);
    return labels.has(id) ? id : "dashboard";
  };

  /* Brings an item that is out of sight to the middle of its own bar, without moving the page */
  function reveal(bar, item) {
    if (!bar || !item) return;
    const b = bar.getBoundingClientRect();
    const i = item.getBoundingClientRect();
    if (i.left >= b.left && i.right <= b.right && i.top >= b.top && i.bottom <= b.bottom) return;
    bar.scrollBy({
      left: i.left + i.width / 2 - b.left - b.width / 2,
      top: i.top + i.height / 2 - b.top - b.height / 2,
      behavior: "instant"
    });
  }
  const revealActive = () =>
    document.querySelectorAll("[data-cu-tab][aria-current]").forEach((a) => reveal(a.closest(".cu-viewbar, .cu-side-scroll"), a));
  /* Everything moves a little when the web font arrives, and a lot when a phone is turned */
  document.fonts.ready.then(revealActive);
  window.addEventListener("resize", revealActive);

  /* Syllabus Tracker and Revision & Mistakes: js/revise.js */
  const REVISE_VIEWS = new Set(["syllabus", "revision"]);

  function showView() {
    const view = currentView();
    const own = REVISE_VIEWS.has(view) && Boolean(window.DD_REVISE);
    const inHub = view !== "dashboard" && view !== "mynotes" && !own;
    el("studyOverview").hidden = view !== "dashboard";
    el("myNotesViewWrap").hidden = view !== "mynotes";
    el("reviseViewWrap").hidden = !own;
    el("eduDashboardStandaloneHost").hidden = !inHub;

    if (own) window.DD_REVISE.mount(el("reviseViewHost"), view);
    else window.DD_REVISE?.leave();
    if (view === "mynotes") VAULT.mountNotesStudio(el("myNotesHost"));
    if (inHub) HUB.openTab(view);
    if (view === "docs") VAULT.enhanceDocsVault(document.querySelector('[data-edu-panel="docs"]'));

    document.querySelectorAll("[data-cu-tab]").forEach((a) => {
      const on = a.dataset.cuTab === view;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    revealActive();
    el("cuCrumbView").textContent = labels.get(view);
    document.title = `${labels.get(view)} — Daily Dose Study Space`;
    refresh();
  }

  function openView() {
    showView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", openView);

  function goTo(view) {
    /* Already there: the address stays the same, so the browser would not report a change */
    if (currentView() === view) openView();
    else location.hash = view;
  }

  function startTest(options) {
    if (HUB.startTimed(options)) goTo("quiz");
  }

  /* ---- Board: what to do next, what is under way today, what is finished ---- */
  const card = (view, title, note) =>
    `<a class="cu-task-card" href="#${view}"><span>${S.esc(title)}</span><small>${S.esc(note)}</small></a>`;

  const column = (kind, name, cards, whenEmpty) => `
    <section class="cu-col">
      <div class="cu-col__head"><span class="cu-status-chip cu-status-chip--${kind}">${name}</span><span>${cards.length}</span></div>
      ${cards.slice(0, 2).join("") || `<p class="cu-col__note">${whenEmpty}</p>`}
      ${cards.length > 2 ? `<p class="cu-col__note">+${cards.length - 2} more</p>` : ""}
    </section>`;

  function drawBoard(track) {
    const { KEYS } = S;
    const briefs = S.affairsFor(track);
    const revised = S.readSet(KEYS.revised);
    const weekly = DATA.WEEKLY_TESTS[track];
    const results = S.readJSON(KEYS.weekly, {});
    const nextTest = weekly.find((w) => !results[w.id]);
    const tasks = DATA.PLANNER_TEMPLATES[track];
    const ticks = S.readPlannerDone();
    const planDone = tasks.filter((_, i) => ticks.has(`${track}-${i}`)).length;
    const docsTotal = DATA.EXAM_DOCUMENTS.length;
    const docsDone = S.readSet(KEYS.docs).size;

    const plan = card("planner", "Today's study plan", `${planDone} of ${tasks.length} tasks done`);
    const docs = card("docs", "Application documents", `${docsDone} of ${docsTotal} ready`);
    const planFinished = planDone === tasks.length;
    const docsFinished = docsDone >= docsTotal;

    const todo = briefs
      .filter((c) => !revised.has(c.id))
      .map((c) => card("affairs", c.title, `${c.gs} · ${c.tnpscUnit}`));

    const doing = [
      nextTest && card("quiz", `${nextTest.title} (${nextTest.minutes}m)`, `${nextTest.week} · ${nextTest.focus}`),
      !planFinished && plan,
      docsDone && !docsFinished && docs
    ].filter(Boolean);

    /* Latest revision first */
    const finished = [
      planFinished && plan,
      ...[...revised].reverse()
        .map((id) => briefs.find((c) => c.id === id))
        .filter(Boolean)
        .map((c) => card("affairs", `✓ ${c.title}`, c.gs)),
      ...weekly
        .filter((w) => results[w.id])
        .map((w) => card("quiz", `✓ ${w.title}`, `${w.week} · ${results[w.id].acc}%`)),
      docsFinished && docs
    ].filter(Boolean);

    el("cuKanbanStrip").innerHTML =
      column("todo", "TO DO", todo, "All briefs revised! 🎉") +
      column("prog", "IN PROGRESS", doing, "Nothing left for today. Well done!") +
      column("done", "COMPLETE", finished, "Nothing finished yet. Mark a brief as revised to start.");
  }

  /* Everything that shows progress: the sidebar, context bar and, when it is open, the overview */
  function refresh() {
    const track = HUB.track();
    sidebar.querySelectorAll("[data-cu-track]").forEach((b) => {
      const on = b.dataset.cuTrack === track;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
      if (on) el("cuCrumbTrack").textContent = b.dataset.cuLabel;
    });
    document.querySelectorAll("[data-ctx-track]").forEach((b) => {
      const on = b.dataset.ctxTrack === track;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    const streak = S.getStreakData().count;
    el("cuSideStreak").textContent = `${streak} day${streak === 1 ? "" : "s"}`;
    window.DD_REVISE?.updateBadge();

    const briefs = S.affairsFor(track);
    const revised = S.readSet(S.KEYS.revised);
    const briefsDone = briefs.filter((c) => revised.has(c.id)).length;
    const tasks = DATA.PLANNER_TEMPLATES[track];
    const ticks = S.readPlannerDone();
    const planDone = tasks.filter((_, i) => ticks.has(`${track}-${i}`)).length;
    const total = briefs.length + tasks.length;
    const pct = total ? Math.round(((briefsDone + planDone) / total) * 100) : 0;
    if (el("cuCtxPlan")) el("cuCtxPlan").textContent = `Plan: ${planDone}/${tasks.length}`;
    if (el("cuCtxBriefs")) el("cuCtxBriefs").textContent = `Briefs: ${briefsDone}/${briefs.length}`;
    /* the chip holds a 3D flame icon, so only its number is rewritten */
    if (el("cuCtxStreakN")) el("cuCtxStreakN").textContent = `${streak}d`;
    else if (el("cuCtxStreak")) el("cuCtxStreak").textContent = `🔥 ${streak}d`;
    if (el("cuCtxMeterFill")) el("cuCtxMeterFill").style.width = `${pct}%`;

    if (el("studyOverview").hidden) return;
    drawBoard(track);
    drawOverview();
  }
  document.querySelectorAll("[data-ctx-track]").forEach((b) => {
    b.addEventListener("click", () => HUB.setTrack(b.dataset.ctxTrack));
  });
  window.addEventListener("dd-study-change", refresh);

  /* ---- Sidebar: a drawer behind the ☰ button on phones and tablets ---- */
  function toggleMenu(open) {
    if (open === sidebar.classList.contains("is-open")) return;
    sidebar.classList.toggle("is-open", open);
    el("cuBackdrop").classList.toggle("is-open", open);
    el("cuMain").inert = open;
    menuBtn.setAttribute("aria-expanded", String(open));
    (open ? sidebar.querySelector("[aria-current]") : menuBtn).focus({ preventScroll: true });
  }

  menuBtn.addEventListener("click", () => toggleMenu(true));
  el("cuBackdrop").addEventListener("click", () => toggleMenu(false));
  matchMedia("(min-width: 961px)").addEventListener("change", () => toggleMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
  });

  sidebar.addEventListener("click", (e) => {
    const item = e.target.closest(".cu-nav-item");
    if (!item) return;
    if (item.dataset.cuTrack) HUB.setTrack(item.dataset.cuTrack);
    search.value = "";
    filterTools();
    toggleMenu(false);
  });

  /* ---- Tool search ---- */
  function filterTools() {
    const words = search.value.trim().toLowerCase();
    let found = 0;
    sidebar.querySelectorAll("nav.cu-group").forEach((group) => {
      let shown = 0;
      group.querySelectorAll(".cu-nav-item").forEach((item) => {
        /* The label stays English when the page is translated, so both languages can be searched */
        item.hidden = !`${item.textContent} ${item.dataset.cuLabel || ""}`.toLowerCase().includes(words);
        if (!item.hidden) shown++;
      });
      group.hidden = !shown;
      found += shown;
    });
    el("cuSideEmpty").hidden = found > 0;
  }
  search.addEventListener("input", filterTools);
  search.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !search.value.trim()) return;
    e.preventDefault(); /* otherwise the same key press would also push the ☰ button, which gets the focus back */
    sidebar.querySelector("nav.cu-group:not([hidden]) .cu-nav-item:not([hidden])")?.click();
  });

  /* ---- Buttons at the top ---- */
  el("cuQuickSprintBtn").addEventListener("click", () => startTest({ minutes: 5 }));

  el("cuFocusToggleBtn").addEventListener("click", () => {
    HUB.setFocusMode(true);
    el("cuFocusExitBtn").focus();
  });
  el("cuFocusExitBtn").addEventListener("click", () => {
    HUB.setFocusMode(false);
    el("cuFocusToggleBtn").focus();
  });

  el("cuThemeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("dd-theme", next); } catch (_) {}
  });
  /* Back button from the news pages: the browser may bring this page back exactly as it was left */
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) document.documentElement.dataset.theme = localStorage.getItem("dd-theme") || document.documentElement.dataset.theme;
  });

  /* "#main-content" would count as an unknown view and open the overview */
  el("cuSkipLink").addEventListener("click", (e) => {
    e.preventDefault();
    el("main-content").focus();
  });

  /* Stories in the AI chat open in the news reader, in a new tab so the study page stays as it is */
  window.DD_OPEN_ARTICLE = (article) =>
    window.open(`index.html#article/${encodeURIComponent(article.id)}`, "_blank", "noopener");

  /* A running test, focus timer or half-written answer would be lost: let the browser ask first */
  window.addEventListener("beforeunload", (e) => {
    if (!HUB.busy()) return;
    e.preventDefault();
    e.returnValue = true;
  });

  showView();
})();
