/* ==========================================================================
   Daily Dose — Syllabus Tracker, Spaced Revision and Mistake Notebook
   (js/revise.js). Two views of dashboard.html, #syllabus and #revision, and
   the "today" strip on the Overview.

   How the three fit together:
   - Ticking a syllabus topic (or marking a current-affairs brief as revised)
     puts it on a revision schedule: it comes back after 1, 3, 7, 21 and 60 days.
   - "Remembered" moves it to the next gap; "Forgot" brings it back tomorrow.
     After the fifth review it counts as mastered.
   - Every wrong answer in a test is saved to the Mistake notebook. Two correct
     answers in a row, in a retest or a later test, clear it.

   Saved like the rest of the study space (per profile, synced to an account):
     dd-edu-syllabus-v1       { topicId: "YYYY-MM-DD" it was ticked }
     dd-edu-syllabus-mine-v1  { track: [{ id, t }] } the student's own topics
     dd-edu-review-v1         { itemId: { kind, tracks, t, stage, due, last, done } }
     dd-edu-mistakes-v1       { questionId: { track, wrong, right, added, last, fixed } }
   ========================================================================== */

(() => {
  const SYL = window.DD_SYLLABUS;
  const DATA = window.DD_EDU_DATA;
  const S = window.DD_STUDY;
  if (!SYL || !DATA || !S) return;
  const { esc } = S;

  const KEY = {
    studied: "dd-edu-syllabus-v1",
    mine: "dd-edu-syllabus-mine-v1",
    review: "dd-edu-review-v1",
    mistakes: "dd-edu-mistakes-v1"
  };
  /* Days to the next review after each successful one */
  const STEPS = [1, 3, 7, 21, 60];
  /* Correct answers in a row that clear a mistake */
  const FIX_AFTER = 2;

  /* ---------- Small helpers ---------- */
  const read = (k, fallback) => {
    const v = S.readJSON(k, fallback);
    return v && typeof v === "object" ? v : fallback;
  };
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  };
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => S.dayKey();
  const shift = (key, n) => {
    const d = new Date(`${key}T00:00:00`);
    d.setDate(d.getDate() + n);
    return keyOf(d);
  };
  const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const fmtDay = (key) => {
    if (key === shift(today(), 1)) return "Tomorrow";
    return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  };
  const track = () => window.DD_EDU_HUB?.track?.() || "upsc";
  const trackLabel = (t) => S.TRACK_INFO?.[t]?.label || t;

  const EMOJI = { syllabus: "📋", revision: "🔁", mistake: "📕", check: "✅" };
  const ico = (name, size) => `<span class="i3d" data-i3d="${name}" style="--s:${size}px">${EMOJI[name] || ""}</span>`;

  /* Points and streak, the same way the other study tools count them */
  const earn = (action) => {
    S.bumpStreak?.();
    S.logActivity?.(action, 1);
  };
  let quiet = false;
  const announce = () => {
    quiet = true;
    window.dispatchEvent(new Event("dd-study-change"));
    quiet = false;
  };

  /* ---------- Syllabus ---------- */
  function groupsFor(t) {
    const info = SYL[t] || SYL.upsc;
    const groups = info.groups.map((g) => ({
      id: g.id,
      name: g.name,
      ta: g.ta,
      topics: g.topics.map((title, i) => ({ id: `${t}-${g.id}-${i + 1}`, title }))
    }));
    const mine = (read(KEY.mine, {})[t] || []).filter((m) => m && m.id && m.t);
    groups.push({ id: "mine", name: "My own topics", custom: true, topics: mine.map((m) => ({ id: m.id, title: m.t, custom: true })) });
    return groups;
  }

  function syllabusStats(t) {
    const studied = read(KEY.studied, {});
    const all = groupsFor(t).flatMap((g) => g.topics);
    const done = all.filter((x) => studied[x.id]).length;
    return { all, done, pct: all.length ? Math.round((done / all.length) * 100) : 0, studied };
  }

  function setStudied(t, topic, on) {
    const studied = read(KEY.studied, {});
    const reviews = read(KEY.review, {});
    const id = `syl:${topic.id}`;
    if (on) {
      studied[topic.id] = today();
      if (!reviews[id]) reviews[id] = { kind: "syl", tracks: [t], t: topic.title, stage: 0, due: shift(today(), STEPS[0]), last: today() };
      earn(`syl-${topic.id}`);
    } else {
      delete studied[topic.id];
      delete reviews[id];
      S.undoActivity?.(`syl-${topic.id}`);
    }
    save(KEY.studied, studied);
    save(KEY.review, reviews);
  }

  function addMine(t, title) {
    const all = read(KEY.mine, {});
    const list = Array.isArray(all[t]) ? all[t] : [];
    list.push({ id: `${t}-my-${Date.now().toString(36)}`, t: title.slice(0, 140) });
    all[t] = list.slice(-200);
    save(KEY.mine, all);
  }

  function removeMine(t, id) {
    const all = read(KEY.mine, {});
    all[t] = (all[t] || []).filter((m) => m.id !== id);
    save(KEY.mine, all);
    const studied = read(KEY.studied, {});
    const reviews = read(KEY.review, {});
    delete studied[id];
    delete reviews[`syl:${id}`];
    save(KEY.studied, studied);
    save(KEY.review, reviews);
  }

  /* ---------- Spaced revision ---------- */

  /* Briefs marked as revised join the schedule; unmarked ones leave it */
  function syncBriefs(reviews) {
    const revised = S.readSet(S.KEYS.revised);
    let changed = false;
    DATA.CURRENT_AFFAIRS.forEach((c) => {
      const id = `ca:${c.id}`;
      if (revised.has(c.id) && !reviews[id]) {
        reviews[id] = { kind: "ca", tracks: c.tracks, t: c.title, stage: 0, due: shift(today(), STEPS[0]), last: today() };
        changed = true;
      }
    });
    Object.keys(reviews).forEach((id) => {
      if (id.startsWith("ca:") && !revised.has(id.slice(3))) {
        delete reviews[id];
        changed = true;
      }
    });
    return changed;
  }

  function reviewState(t) {
    const all = read(KEY.review, {});
    if (syncBriefs(all)) save(KEY.review, all);
    const now = today();
    const week = shift(now, 7);
    const items = Object.entries(all)
      .filter(([, e]) => e && (e.tracks || []).includes(t))
      .map(([id, e]) => ({ id, ...e }));
    const open = items.filter((e) => !e.done && e.due);
    return {
      all,
      due: open.filter((e) => e.due <= now).sort((a, b) => a.due.localeCompare(b.due) || a.stage - b.stage),
      upcoming: open.filter((e) => e.due > now && e.due <= week).sort((a, b) => a.due.localeCompare(b.due)),
      nextDue: open.filter((e) => e.due > now).map((e) => e.due).sort()[0],
      mastered: items.filter((e) => e.done).length,
      active: open.length
    };
  }

  function review(id, remembered) {
    const all = read(KEY.review, {});
    const e = all[id];
    if (!e) return;
    const now = today();
    if (remembered) {
      e.stage = (e.stage || 0) + 1;
      if (e.stage >= STEPS.length) {
        e.done = now;
        e.due = null;
      } else e.due = shift(now, STEPS[e.stage]);
    } else {
      e.stage = 0;
      e.due = shift(now, STEPS[0]);
    }
    e.last = now;
    save(KEY.review, all);
    earn(`review-${id}-${now}`);
  }

  /* ---------- Mistake notebook ---------- */
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  const qidOf = (q) => `q${hash(`${q.track}|${q.q}`)}`;
  const QMAP = new Map(DATA.QUIZ_BANK.map((q) => [qidOf(q), q]));

  function mistakeState(t) {
    const all = read(KEY.mistakes, {});
    const items = Object.entries(all)
      .filter(([id, e]) => e && e.track === t && QMAP.has(id))
      .map(([id, e]) => ({ id, q: QMAP.get(id), ...e }));
    return {
      open: items.filter((e) => !e.fixed).sort((a, b) => b.wrong - a.wrong || String(b.last).localeCompare(String(a.last))),
      fixed: items.filter((e) => e.fixed).length
    };
  }

  /* Returns "new", "again", "right", "fixed" or "" */
  function markAnswer(all, q, correct) {
    const id = qidOf(q);
    const e = all[id];
    const now = today();
    if (!correct) {
      const open = e && !e.fixed;
      all[id] = { track: q.track, wrong: (e?.wrong || 0) + 1, right: 0, added: open ? e.added : now, last: now };
      return open ? "again" : "new";
    }
    if (!e || e.fixed) return "";
    e.right = (e.right || 0) + 1;
    e.last = now;
    if (e.right >= FIX_AFTER) {
      e.fixed = now;
      earn(`fix-${id}`);
      return "fixed";
    }
    return "right";
  }

  /* js/education-hub.js reports every finished test */
  window.addEventListener("dd-test-answers", (ev) => {
    const items = ev.detail?.items || [];
    const all = read(KEY.mistakes, {});
    let added = 0;
    let fixed = 0;
    items.forEach(({ q, picked }) => {
      if (!q || picked === undefined || picked === null) return;
      const r = markAnswer(all, q, picked === q.ans);
      if (r === "new") added++;
      if (r === "fixed") fixed++;
    });
    save(KEY.mistakes, all);
    const parts = [];
    if (added) parts.push(`${plural(added, "wrong answer", "wrong answers")} saved to your Mistake notebook.`);
    if (fixed) parts.push(`${plural(fixed, "mistake", "mistakes")} fixed 🎉`);
    if (parts.length) toast(`${parts.join(" ")}${location.hash === "#revision" ? "" : ' <a href="#revision">Open notebook</a>'}`);
    updateBadge();
  });

  /* ---------- Toast ---------- */
  const toastEl = document.createElement("div");
  toastEl.className = "rv-toast";
  toastEl.setAttribute("role", "status");
  document.body.append(toastEl);
  let toastTimer = 0;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 7000);
  }
  toastEl.addEventListener("click", (e) => {
    if (e.target.closest("a")) toastEl.classList.remove("is-on");
  });

  /* ---------- Sidebar badge: reviews due + mistakes to fix ---------- */
  function updateBadge() {
    const b = document.getElementById("cuReviseBadge");
    if (!b) return;
    const t = track();
    const n = reviewState(t).due.length + mistakeState(t).open.length;
    b.hidden = !n;
    b.textContent = n ? String(n) : "";
    b.title = n ? `${n} to revise or retest` : "";
  }

  /* ---------- Views ---------- */
  let host = null;
  let view = "";
  const ui = { filter: "all", q: "", open: new Set(), practice: null };
  const filtering = () => Boolean(ui.q.trim()) || ui.filter !== "all";
  /* A filtered list opens every group, so only an unfiltered one says which groups the student opened */
  let shownFiltered = false;
  function captureOpen() {
    if (!host || shownFiltered) return;
    host.querySelectorAll("details[data-group]").forEach((d) => {
      if (d.open) ui.open.add(d.dataset.group);
      else ui.open.delete(d.dataset.group);
    });
  }

  function render(focusSel) {
    if (!host) return;
    const active = document.activeElement;
    const fk = host.contains(active) ? active.dataset.fk : "";
    const caret = fk && typeof active.selectionStart === "number" ? active.selectionStart : null;
    if (ui.practice && ui.practice.track !== track()) ui.practice = null;
    captureOpen();
    host.innerHTML = view === "syllabus" ? syllabusHtml() : revisionHtml();
    shownFiltered = view === "syllabus" && filtering();
    const target = (focusSel && host.querySelector(focusSel)) || (fk && host.querySelector(`[data-fk="${CSS.escape(fk)}"]`));
    if (target) {
      target.focus({ preventScroll: true });
      if (caret !== null && target.setSelectionRange) target.setSelectionRange(caret, caret);
    }
  }

  /* ---- Syllabus Tracker ---- */
  function topicStatus(x, reviews, now) {
    const e = reviews[`syl:${x.id}`];
    if (!e) return null;
    if (e.done) return { cls: "done", text: "Mastered" };
    if (e.due <= now) return { cls: "due", text: "Review due" };
    const n = daysBetween(now, e.due);
    return { cls: "soon", text: n === 1 ? "Review tomorrow" : `Review in ${n} days` };
  }

  function groupsHtml(t) {
    const { studied } = syllabusStats(t);
    const reviews = reviewState(t).all;
    const now = today();
    const q = ui.q.trim().toLowerCase();
    const filtered = filtering();
    const bi = S.readBiMode?.() || "side";
    const match = (x) => {
      if (q && !x.title.toLowerCase().includes(q)) return false;
      const done = Boolean(studied[x.id]);
      if (ui.filter === "todo") return !done;
      if (ui.filter === "studied") return done;
      if (ui.filter === "due") return topicStatus(x, reviews, now)?.cls === "due";
      return true;
    };
    const row = (x) => {
      const done = Boolean(studied[x.id]);
      const st = done ? topicStatus(x, reviews, now) : null;
      return `<li class="syl-row${done ? " is-studied" : ""}">
          <label class="syl-check">
            <input type="checkbox" data-topic="${esc(x.id)}" data-fk="t-${esc(x.id)}"${done ? " checked" : ""}>
            <span class="syl-text">${esc(x.title)}</span>
          </label>
          ${st ? `<span class="syl-pill syl-pill--${st.cls}">${st.text}</span>` : ""}
          ${x.custom ? `<button type="button" class="syl-del" data-del="${esc(x.id)}" data-fk="d-${esc(x.id)}" aria-label="Remove topic: ${esc(x.title)}" title="Remove topic">✕</button>` : ""}
        </li>`;
    };
    const html = groupsFor(t)
      .map((g) => {
        const shown = g.topics.filter(match);
        if (filtered && !shown.length) return "";
        const gDone = g.topics.filter((x) => studied[x.id]).length;
        const gPct = g.topics.length ? Math.round((gDone / g.topics.length) * 100) : 0;
        const key = `${t}:${g.id}`;
        const open = filtered || ui.open.has(key);
        const ta = g.ta && bi !== "en" ? `<small lang="ta">${esc(g.ta)}</small>` : "";
        return `<details class="syl-group${g.custom ? " syl-group--mine" : ""}${gDone && gDone === g.topics.length ? " is-complete" : ""}" data-group="${esc(key)}"${open ? " open" : ""}>
          <summary class="syl-group__head">
            <span class="syl-group__name">${esc(g.name)}${ta}</span>
            <span class="syl-group__count">${gDone}/${g.topics.length}<span class="visually-hidden"> studied</span></span>
            <span class="syl-meter" aria-hidden="true"><span style="width:${gPct}%"></span></span>
          </summary>
          ${shown.length ? `<ul class="syl-list">${shown.map(row).join("")}</ul>` : ""}
          ${g.custom ? `${g.topics.length ? "" : `<p class="syl-note">Add topics that aren't in the official list, such as your optional subject or a weak chapter.</p>`}
          <form class="syl-add" data-add>
            <input type="text" maxlength="140" required placeholder="Add your own topic" aria-label="New topic" data-fk="syl-add">
            <button type="submit" class="edu-btn-sm" data-fk="syl-add-btn">Add topic</button>
          </form>` : ""}
        </details>`;
      })
      .join("");
    return html || `<p class="syl-empty">No topics match${q ? ` “${esc(ui.q.trim())}”` : " this filter"}.</p>`;
  }

  function syllabusHtml() {
    const t = track();
    const info = SYL[t] || SYL.upsc;
    const { all, done, pct } = syllabusStats(t);
    const rs = reviewState(t);
    const reviewDue = rs.due.filter((e) => e.kind === "syl").length;
    const mastered = all.filter((x) => rs.all[`syl:${x.id}`]?.done).length;
    const chips = [["all", "All"], ["todo", "Not started"], ["studied", "Studied"], ["due", "Review due"]];
    return `
      <section class="edu-hub rv-app" aria-labelledby="sylTitle">
        <div class="edu-hub__banner">
          <div>
            <span class="edu-hub__kicker">● Syllabus Tracker</span>
            <h2 id="sylTitle">${esc(trackLabel(t))}</h2>
            <p>Tick a topic when you've studied it. It then comes back for revision after 1, 3, 7, 21 and 60 days.</p>
          </div>
          <div class="edu-hub__stats">
            <div class="edu-kpi"><strong>${pct}%</strong><span>Studied</span></div>
            <div class="edu-kpi"><strong>${done}/${all.length}</strong><span>Topics</span></div>
            <div class="edu-kpi"><strong>${reviewDue}</strong><span>Review due</span></div>
            <div class="edu-kpi"><strong>${mastered}</strong><span>Mastered</span></div>
          </div>
        </div>
        <div class="rv-progress" role="progressbar" aria-label="Syllabus studied" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>

        <div class="syl-tools">
          <input type="search" class="syl-search" placeholder="Search topics" aria-label="Search topics" value="${esc(ui.q)}" data-fk="syl-search">
          <div class="syl-filter" role="group" aria-label="Show topics">
            ${chips.map(([k, l]) => `<button type="button" class="syl-chip${ui.filter === k ? " is-on" : ""}" data-filter="${k}" aria-pressed="${ui.filter === k}" data-fk="f-${k}">${l}</button>`).join("")}
          </div>
          ${reviewDue ? `<a class="edu-btn-sm edu-btn-sm--ai syl-go" href="#revision">Revise ${reviewDue} now →</a>` : ""}
        </div>

        <div class="syl-groups" id="sylGroups">${groupsHtml(t)}</div>
        <p class="syl-source">${esc(info.source)} <a href="${esc(info.link)}" target="_blank" rel="noopener">Official site ↗</a></p>
      </section>`;
  }

  /* ---- Revision & Mistakes ---- */
  function qText(q) {
    const bi = S.readBiMode?.() || "side";
    if (bi === "ta" && q.qTa) return `<span lang="ta">${esc(q.qTa)}</span>`;
    if (bi === "side" && q.qTa) return `${esc(q.q)}<small lang="ta">${esc(q.qTa)}</small>`;
    return esc(q.q);
  }

  /* Kinds of revision item: syllabus topics, current-affairs briefs, and news
     stories added from the Politics desk (js/politics-exam.js) */
  const KINDS = { syl: ["syl", "Syllabus"], ca: ["ca", "Current affairs"], news: ["news", "News story"] };
  const storyLink = (e) => (e.kind === "news" && /^index\.html#article\/[\w-]+$/.test(e.href || "") ? e.href : "");

  function dueRow(e, now) {
    const [kindClass, kindLabel] = KINDS[e.kind] || KINDS.syl;
    const late = daysBetween(e.due, now);
    const meta = [
      `Review ${Math.min((e.stage || 0) + 1, STEPS.length)} of ${STEPS.length}`,
      late > 0 ? `${plural(late, "day", "days")} overdue` : e.last ? `last seen ${daysBetween(e.last, now) === 0 ? "today" : `${plural(daysBetween(e.last, now), "day", "days")} ago`}` : ""
    ].filter(Boolean).join(" · ");
    return `<li class="rv-item">
        <span class="rv-kind rv-kind--${kindClass}">${kindLabel}</span>
        <div class="rv-item__body"><strong>${esc(e.t || "Topic")}</strong><small>${meta}</small></div>
        <div class="rv-item__acts">
          ${e.kind === "ca" ? `<a class="edu-btn-sm" href="#affairs">Read brief</a>` : ""}
          ${storyLink(e) ? `<a class="edu-btn-sm" href="${esc(storyLink(e))}">Read story</a>` : ""}
          <button type="button" class="edu-btn-sm" data-review="${esc(e.id)}" data-ok="0" title="Show it again tomorrow">Forgot</button>
          <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-review="${esc(e.id)}" data-ok="1" title="Move it to the next gap">Remembered</button>
        </div>
      </li>`;
  }

  function practiceHtml() {
    const p = ui.practice;
    if (p.i >= p.ids.length) {
      const left = mistakeState(p.track).open.length;
      return `<div class="rv-practice rv-practice--end">
          ${ico("check", 44)}
          <div>
            <strong>Retest finished: ${p.right} of ${p.ids.length} correct</strong>
            <small>${p.fixed ? `${plural(p.fixed, "mistake", "mistakes")} fixed. ` : ""}${left ? `${plural(left, "mistake", "mistakes")} still to fix.` : "Your notebook is clear for this track."}</small>
          </div>
          <button type="button" class="edu-btn-sm edu-btn-sm--ai" data-practice="close" data-fk="p-close">Back to notebook</button>
        </div>`;
    }
    const q = QMAP.get(p.ids[p.i]);
    const answered = p.picked !== null;
    const correct = answered && p.picked === q.ans;
    const letter = (i) => String.fromCharCode(65 + i);
    const opts = q.opts
      .map((o, oi) => {
        let cls = "";
        if (answered && oi === q.ans) cls = " is-right";
        else if (answered && oi === p.picked) cls = " is-wrong";
        return `<button type="button" class="rv-opt${cls}" data-opt="${oi}" data-fk="o-${oi}"${answered ? " disabled" : ""}><span class="rv-opt__key">${letter(oi)}</span><span>${esc(o)}</span></button>`;
      })
      .join("");
    const entry = read(KEY.mistakes, {})[p.ids[p.i]] || {};
    const feedback = !answered
      ? ""
      : correct
        ? `<p class="rv-feedback rv-feedback--right"><strong>Correct!</strong> ${entry.fixed ? "Fixed and cleared from your notebook 🎉" : `${entry.right || 0} of ${FIX_AFTER}: one more correct answer in a later test or retest clears it.`}</p>`
        : `<p class="rv-feedback rv-feedback--wrong"><strong>Not quite.</strong> The answer is ${letter(q.ans)}. It stays in your notebook.</p>`;
    return `<div class="rv-practice">
        <div class="rv-practice__top">
          <span>Question ${p.i + 1} of ${p.ids.length} · ${esc(q.topic)}</span>
          <button type="button" class="rv-link" data-practice="close" data-fk="p-stop">End retest</button>
        </div>
        <div class="rv-practice__meter" aria-hidden="true"><span style="width:${(p.i / p.ids.length) * 100}%"></span></div>
        <p class="rv-q">${qText(q)}</p>
        <div class="rv-opts" role="group" aria-label="Answer options">${opts}</div>
        <div role="status">${feedback}${answered && q.exp ? `<p class="rv-exp">${esc(q.exp)}</p>` : ""}</div>
        ${answered ? `<button type="button" class="edu-btn-sm edu-btn-sm--ai rv-next" data-practice="next" data-fk="p-next">${p.i + 1 < p.ids.length ? "Next question →" : "See result"}</button>` : ""}
      </div>`;
  }

  function revisionHtml() {
    const t = track();
    const now = today();
    const rs = reviewState(t);
    const ms = mistakeState(t);

    let dueBody;
    if (rs.due.length) {
      dueBody = `<ul class="rv-list">${rs.due.slice(0, 40).map((e) => dueRow(e, now)).join("")}</ul>
        ${rs.due.length > 40 ? `<p class="syl-note">+${rs.due.length - 40} more after these.</p>` : ""}`;
    } else if (rs.active || rs.mastered) {
      dueBody = `<div class="rv-empty">${ico("check", 40)}<div><strong>All caught up for today</strong><small>${rs.nextDue ? `Next review: ${fmtDay(rs.nextDue)}.` : "Everything is mastered."} Tick more topics in the Syllabus Tracker to add them.</small></div><a class="edu-btn-sm" href="#syllabus">Open Syllabus Tracker</a></div>`;
    } else {
      dueBody = `<div class="rv-empty">${ico("revision", 40)}<div><strong>Nothing to revise yet</strong><small>Tick the topics you've studied in the Syllabus Tracker, or mark current-affairs briefs as revised. Each one comes back here when it's time.</small></div><a class="edu-btn-sm edu-btn-sm--ai" href="#syllabus">Open Syllabus Tracker</a></div>`;
    }

    /* The next seven days, one line per day */
    const byDay = new Map();
    rs.upcoming.forEach((e) => byDay.set(e.due, [...(byDay.get(e.due) || []), e]));
    const coming = [...byDay.entries()]
      .map(([day, list]) => `<li><span class="rv-day">${fmtDay(day)}</span><span class="rv-day__items">${list.slice(0, 3).map((e) => esc(e.t)).join(" · ")}${list.length > 3 ? ` · +${list.length - 3} more` : ""}</span><span class="rv-day__n">${list.length}</span></li>`)
      .join("");

    let misBody;
    if (ui.practice) misBody = practiceHtml();
    else if (ms.open.length) {
      misBody = `<ul class="rv-list rv-list--mis">${ms.open
        .map((e) => `<li class="rv-mis">
            <div class="rv-item__body"><strong>${esc(e.q.q)}</strong><small>${esc(e.q.topic)} · wrong ${e.wrong}× · ${e.right || 0} of ${FIX_AFTER} correct</small></div>
          </li>`)
        .join("")}</ul>`;
    } else {
      misBody = `<div class="rv-empty">${ico("mistake", 40)}<div><strong>${ms.fixed ? "No mistakes left in this track" : "No mistakes saved yet"}</strong><small>${ms.fixed ? `${plural(ms.fixed, "mistake", "mistakes")} fixed so far. ` : ""}Take a test: every wrong answer lands here automatically.</small></div><a class="edu-btn-sm" href="#quiz">Open tests</a></div>`;
    }

    return `
      <section class="edu-hub rv-app" aria-labelledby="rvTitle">
        <div class="edu-hub__banner">
          <div>
            <span class="edu-hub__kicker">● Revision &amp; Mistakes · ${esc(trackLabel(t))}</span>
            <h2 id="rvTitle">Revise before you forget</h2>
            <p>Topics come back after 1, 3, 7, 21 and 60 days. Wrong test answers wait here until you get them right twice.</p>
          </div>
          <div class="edu-hub__stats">
            <div class="edu-kpi"><strong>${rs.due.length}</strong><span>Due today</span></div>
            <div class="edu-kpi"><strong>${rs.upcoming.length}</strong><span>Next 7 days</span></div>
            <div class="edu-kpi"><strong>${rs.mastered}</strong><span>Mastered</span></div>
            <div class="edu-kpi"><strong>${ms.open.length}</strong><span>To fix</span></div>
          </div>
        </div>

        <section class="dash-panel rv-panel" aria-labelledby="rvDueTitle">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title" id="rvDueTitle" tabindex="-1">Due today</h2>
              <p class="dash-panel__sub">Remembered moves a topic to the next gap. Forgot brings it back tomorrow.</p>
            </div>
          </div>
          ${dueBody}
        </section>

        ${coming ? `<section class="dash-panel rv-panel" aria-labelledby="rvSoonTitle">
          <div class="dash-panel__head"><div><h2 class="dash-panel__title" id="rvSoonTitle">Coming up</h2><p class="dash-panel__sub">Reviews in the next 7 days</p></div></div>
          <ol class="rv-days">${coming}</ol>
        </section>` : ""}

        <section class="dash-panel rv-panel" id="rvMistakes" aria-labelledby="rvMisTitle">
          <div class="dash-panel__head">
            <div>
              <h2 class="dash-panel__title" id="rvMisTitle" tabindex="-1">Mistake notebook</h2>
              <p class="dash-panel__sub">Wrong answers from your tests and news practice in this track${ms.fixed ? ` · ${ms.fixed} fixed so far` : ""}</p>
            </div>
            ${!ui.practice && ms.open.length ? `<button type="button" class="edu-btn-sm edu-btn-sm--ai" data-practice="start" data-fk="p-start">Retest ${plural(ms.open.length, "mistake", "mistakes")}</button>` : ""}
          </div>
          ${misBody}
        </section>
      </section>`;
  }

  /* ---------- Events (attached once to the view host) ---------- */
  function topicById(t, id) {
    return groupsFor(t).flatMap((g) => g.topics).find((x) => x.id === id);
  }

  function wire(el) {
    if (el.dataset.rvWired) return;
    el.dataset.rvWired = "1";

    el.addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-topic]");
      if (!cb) return;
      const t = track();
      const topic = topicById(t, cb.dataset.topic);
      if (!topic) return;
      /* With a filter on, the row may disappear: keep the focus on the list */
      const boxes = [...host.querySelectorAll("input[data-topic]")];
      const at = boxes.indexOf(cb);
      setStudied(t, topic, cb.checked);
      render();
      if (!host.contains(document.activeElement)) {
        const now = [...host.querySelectorAll("input[data-topic]")];
        (now[Math.min(at, now.length - 1)] || host.querySelector(".syl-search"))?.focus({ preventScroll: true });
      }
      announce();
    });

    el.addEventListener("input", (e) => {
      if (!e.target.matches(".syl-search")) return;
      captureOpen();
      ui.q = e.target.value;
      /* Only the list redraws, so typing (and Tamil input) is never interrupted */
      host.querySelector("#sylGroups").innerHTML = groupsHtml(track());
      shownFiltered = filtering();
    });

    el.addEventListener("submit", (e) => {
      const form = e.target.closest("form[data-add]");
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector("input");
      const title = input.value.trim();
      if (!title) return;
      addMine(track(), title);
      ui.open.add(`${track()}:mine`);
      render('[data-fk="syl-add"]');
      announce();
    });

    el.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-filter]");
      if (chip) {
        ui.filter = chip.dataset.filter;
        render();
        return;
      }
      const del = e.target.closest("[data-del]");
      if (del) {
        removeMine(track(), del.dataset.del);
        render('[data-fk="syl-add"]');
        announce();
        return;
      }
      const rev = e.target.closest("[data-review]");
      if (rev) {
        const buttons = [...host.querySelectorAll('[data-review][data-ok="1"]')];
        const at = buttons.findIndex((b) => b.dataset.review === rev.dataset.review);
        review(rev.dataset.review, rev.dataset.ok === "1");
        render();
        const left = [...host.querySelectorAll('[data-review][data-ok="1"]')];
        (left[Math.min(at, left.length - 1)] || host.querySelector("#rvDueTitle"))?.focus({ preventScroll: true });
        announce();
        updateBadge();
        return;
      }
      const opt = e.target.closest("[data-opt]");
      if (opt && ui.practice && ui.practice.picked === null) {
        const p = ui.practice;
        const q = QMAP.get(p.ids[p.i]);
        p.picked = Number(opt.dataset.opt);
        const all = read(KEY.mistakes, {});
        const r = markAnswer(all, q, p.picked === q.ans);
        save(KEY.mistakes, all);
        if (p.picked === q.ans) p.right++;
        if (r === "fixed") p.fixed++;
        render('[data-fk="p-next"]');
        announce();
        updateBadge();
        return;
      }
      const act = e.target.closest("[data-practice]")?.dataset.practice;
      if (act === "start") {
        const ids = mistakeState(track()).open.map((m) => m.id);
        if (!ids.length) return;
        ui.practice = { track: track(), ids, i: 0, picked: null, right: 0, fixed: 0 };
        render('[data-fk="o-0"]');
      } else if (act === "next") {
        ui.practice.i++;
        ui.practice.picked = null;
        render(ui.practice.i < ui.practice.ids.length ? '[data-fk="o-0"]' : '[data-fk="p-close"]');
      } else if (act === "close") {
        ui.practice = null;
        render("#rvMisTitle");
      }
    });
  }

  function mount(el, v) {
    host = el;
    view = v;
    wire(el);
    render();
  }
  function leave() {
    captureOpen();
    host = null;
    view = "";
  }

  /* ---------- Overview strip ---------- */
  function overviewHtml(t) {
    const rs = reviewState(t);
    const ms = mistakeState(t);
    const sy = syllabusStats(t);
    const tile = (href, icon, value, label, sub, hot) => `
      <a class="rv-tile${hot ? " is-hot" : ""}" href="${href}" data-i3d-host>
        ${ico(icon, 40)}
        <span class="rv-tile__body"><strong>${value}</strong><span>${label}</span><small>${sub}</small></span>
      </a>`;
    return `<section class="rv-today" aria-label="Revision for today">
        ${tile("#revision", "revision", rs.due.length, rs.due.length === 1 ? "topic due for revision" : "topics due for revision",
          rs.due.length ? "Revise them before you forget" : rs.nextDue ? `Next review: ${fmtDay(rs.nextDue)}` : "Tick studied topics to start", rs.due.length > 0)}
        ${tile("#revision", "mistake", ms.open.length, ms.open.length === 1 ? "mistake to retest" : "mistakes to retest",
          ms.fixed ? `${ms.fixed} fixed so far` : "Wrong test answers land here", ms.open.length > 0)}
        ${tile("#syllabus", "syllabus", `${sy.pct}%`, "of the syllabus studied", `${sy.done} of ${sy.all.length} topics ticked`, false)}
      </section>`;
  }

  /* ---------- Stay in step with the rest of the study space ---------- */
  window.addEventListener("dd-study-change", () => {
    if (!quiet && host) render();
    updateBadge();
  });
  window.addEventListener("storage", (e) => {
    if (e.key !== null && !Object.values(KEY).includes(e.key)) return;
    if (host) render();
    updateBadge();
  });
  let day = today();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || day === today()) return;
    day = today();
    if (host) render();
    updateBadge();
  });

  window.DD_REVISE = { mount, leave, overviewHtml, updateBadge };
})();
