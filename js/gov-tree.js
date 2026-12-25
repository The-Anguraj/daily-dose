/* ==========================================================================
   Daily Dose — "How India is governed" interactive tree (js/gov-tree.js)
   Page: how-india-is-governed.html. Content: js/gov-tree-data.js.
   Practice questions: entries in DD_EDU_DATA.QUIZ_BANK that have a 'tree'
   field (the node the question is about).

   Saved in this browser, per study profile like the other dd-edu-* keys:
     dd-edu-govtree-v1  { v: 1,
                          status: { nodeId: "study" | "learning" | "revised" },
                          quiz:   { questionId: { d: day, ok } },
                          trace:  { done: day, best } }
   Wrong answers also go to dd-edu-mistakes-v1, the dashboard's Mistake
   notebook, and finished sets add study points (gtest, gtrace).
   A PIN-locked profile can use everything here, but nothing is saved.
   ========================================================================== */
(() => {
  const T = window.DD_GOV_TREE;
  const treeEl = document.querySelector("[data-gt-tree]");
  if (!T || !treeEl) return;
  const BANK = window.DD_EDU_DATA && Array.isArray(window.DD_EDU_DATA.QUIZ_BANK) ? window.DD_EDU_DATA.QUIZ_BANK : [];

  const KEY = {
    store: "dd-edu-govtree-v1",
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    mistakes: "dd-edu-mistakes-v1",
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked",
    theme: "dd-theme"
  };
  /* Correct answers in a row that clear a mistake (same as js/revise.js) */
  const FIX_AFTER = 2;
  const BRANCHES = ["union", "state", "district", "local"];
  const VARIES_LINE = "Structure and title may vary by state.";
  const PRE_SYL = "Prelims, General Studies Paper I: Indian Polity and Governance";
  const STATUS = {
    study: { label: "To study", icon: "○" },
    learning: { label: "Learning", icon: "◐" },
    revised: { label: "Revised", icon: "✓" }
  };
  const KIND_BADGE = { framework: "Framework", const: "Constitutional", elected: "Elected", appointed: "Appointed", citizens: "Citizens", group: "Group of offices" };
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Small helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const readJSON = (k, fallback) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || "null");
      return v && typeof v === "object" ? v : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  };
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const host = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch (_) { return url; }
  };
  const shortTitle = (n) => n.title.split(" / ")[0].replace(/ \(.*\)$/, "").replace(/ to the Government of India$/, "").replace(/ of India$/, "");

  /* ---------- The tree as data ---------- */
  const NODES = T.NODES;
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const kidsOf = new Map();
  NODES.forEach((n) => {
    if (!n.parent) return;
    if (!kidsOf.has(n.parent)) kidsOf.set(n.parent, []);
    kidsOf.get(n.parent).push(n);
  });
  const kids = (id) => kidsOf.get(id) || [];
  const ROOT = NODES.find((n) => !n.parent);
  const ORDER = [];
  const DEPTH = new Map();
  (function walk(n, d) {
    ORDER.push(n);
    DEPTH.set(n.id, d);
    kids(n.id).forEach((k) => walk(k, d + 1));
  })(ROOT, 0);
  const ancestors = (n) => {
    const out = [];
    let c = n;
    while (c && c.parent) {
      c = byId.get(c.parent);
      if (c) out.unshift(c);
    }
    return out;
  };
  const ladderParent = (n) => {
    const p = n.parent && byId.get(n.parent);
    return p && p.ladder ? p : null;
  };
  const variesBadge = (n) => (n.level === "union" ? "Varies by ministry" : "Varies by state");
  const variesBody = (n) => {
    if (!n.varies) return "";
    if (n.level === "union") return n.varies;
    const rest = n.varies.startsWith(VARIES_LINE) ? n.varies.slice(VARIES_LINE.length).trim() : n.varies;
    return rest;
  };
  const variesLead = (n) => (n.level === "union" ? "Varies by ministry." : VARIES_LINE);
  const srcOf = (id) => T.SOURCES[id];
  const citeText = (n) => {
    const list = (n.src || []).filter(([id]) => srcOf(id));
    if (!list.length) return "";
    const [id, detail] = list[0];
    return `${srcOf(id).short}${detail ? ` · ${detail}` : ""}${list.length > 1 ? ` · +${list.length - 1} more` : ""}`;
  };

  /* ---------- Study profile, saving and points (as on the Politics desk) ---------- */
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
  const blankStore = () => ({ v: 1, status: {}, quiz: {}, trace: {} });
  const loadStore = () => {
    const s = readJSON(KEY.store, null);
    if (!s || s.v !== 1) return blankStore();
    return { v: 1, status: obj(s.status), quiz: obj(s.quiz), trace: obj(s.trace) };
  };
  let store = loadStore();
  const announce = () => window.dispatchEvent(new Event("dd-study-change"));
  const persist = () => {
    if (locked()) return false;
    save(KEY.store, store);
    announce();
    return true;
  };
  const logPoints = (action) => {
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const saved = log[k];
    const today = typeof saved === "number" ? { earlier: saved } : saved && typeof saved === "object" ? saved : {};
    today[action] = 1;
    log[k] = today;
    save(KEY.log, log);
  };
  const bumpStreak = () => {
    const s = readJSON(KEY.streak, null);
    const alive = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s : { count: 0, last: "" };
    if (alive.last === dayKey()) return;
    save(KEY.streak, { ...alive, count: (alive.count || 0) + 1, last: dayKey() });
  };
  const earn = (action) => {
    if (locked()) return;
    bumpStreak();
    logPoints(action);
    announce();
  };
  /* Question ids match js/revise.js, so the Mistake notebook finds these questions */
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
      result = open ? "again" : "new";
    } else if (e && !e.fixed) {
      e.right = (e.right || 0) + 1;
      e.last = now;
      if (e.right >= FIX_AFTER) {
        e.fixed = now;
        earn(`fix-${id}`);
        result = "fixed";
      } else result = "right";
    }
    save(KEY.mistakes, all);
    return result;
  }

  const saveNote = () => {
    if (locked()) {
      return `<strong>Not saved:</strong> this study profile is locked with a PIN. <a href="dashboard.html">Unlock it on the dashboard</a> to save your progress.`;
    }
    const p = activeProfile();
    return p && p.name
      ? `Saved in this browser for <strong>${esc(p.name)}</strong>.`
      : `Saved in this browser. <a href="login.html">Create a study profile</a> to keep your progress separate on a shared device.`;
  };

  /* ---------- What the tree is showing ---------- */
  const ui = { q: "", level: "all", exam: "all", status: "all" };
  const wide = () => matchMedia("(min-width: 760px)").matches;
  const userOpen = new Set(wide() ? ["checks", ...BRANCHES] : []);
  let openNow = userOpen;
  const filtering = () => Boolean(ui.q.trim()) || ui.exam !== "all" || ui.status !== "all";

  const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const HAY = new Map(
    NODES.map((n) => [
      n.id,
      norm([n.title, n.aka, n.short, n.what, (n.does || []).join(" "), n.chosen, n.answers, n.works, n.example, n.varies, n.note, n.upsc && n.upsc.pre, n.upsc && n.upsc.mains].join(" "))
    ])
  );
  const words = () => norm(ui.q).split(/\s+/).filter(Boolean);
  const matches = (n) => {
    const w = words();
    if (w.length) {
      const h = HAY.get(n.id);
      if (!w.every((x) => h.includes(x))) return false;
    }
    if (ui.exam === "pre" && !(n.upsc && n.upsc.pre)) return false;
    if (ui.exam === "mains" && !(n.upsc && n.upsc.mains)) return false;
    if (ui.status !== "all" && (store.status[n.id] || "none") !== ui.status) return false;
    return true;
  };
  const inLevel = (n) => ui.level === "all" || n.level === ui.level;

  function compute() {
    const hit = new Set();
    const vis = new Set();
    const f = filtering();
    NODES.forEach((n) => {
      if (!inLevel(n)) return;
      if (f && !matches(n)) return;
      hit.add(n.id);
      vis.add(n.id);
      ancestors(n).forEach((a) => vis.add(a.id));
    });
    return { hit, vis, filtering: f };
  }

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mark = (text) => {
    const w = ui.q.trim().split(/\s+/).filter((x) => x.length > 1).map(escRe);
    if (!w.length) return esc(text);
    const re = new RegExp(`(${w.join("|")})`, "gi");
    return String(text)
      .split(re)
      .map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part)))
      .join("");
  };

  /* ---------- Tree markup ---------- */
  function toggleLabel(n, count, open) {
    const noun = n.ladder ? (count === 1 ? "level" : "levels") : count === 1 ? "part" : "parts";
    return `${open ? "Hide" : "Show"} ${count} ${noun}`;
  }

  function cardHtml(n, o) {
    const K = T.KINDS[n.kind] || T.KINDS.group;
    const st = store.status[n.id];
    const sr = [K.label, n.varies ? variesBadge(n) : "", st ? `My status: ${STATUS[st].label}` : ""].filter(Boolean).join(". ");
    const name = `<button type="button" class="gt-open" id="gt-n-${n.id}" data-gt-open="${n.id}" aria-haspopup="dialog" aria-describedby="gt-d-${n.id}">
        <span class="gt-ico gt-ico--${n.kind}" aria-hidden="true">${K.icon}</span>
        <span class="gt-name">${o.num ? `<span class="gt-num" aria-hidden="true">${o.num}</span>` : ""}<span class="gt-name__t">${mark(n.title)}</span></span>
        <span class="gt-sr">. ${esc(sr)}</span>
      </button>`;
    let lens = "";
    if (ui.exam === "pre" && n.upsc && n.upsc.pre) lens = `<p class="gt-lens"><strong>Prelims:</strong> ${esc(n.upsc.pre)}</p>`;
    if (ui.exam === "mains" && n.upsc && n.upsc.mains) lens = `<p class="gt-lens"><strong>Mains:</strong> ${esc(n.upsc.mains)}</p>`;
    const cite = citeText(n);
    return `<div class="gt-card gt-card--${n.kind}${o.head ? " gt-card--head" : ""}">
        ${o.head ? `<h3 class="gt-card__h">${name}</h3>` : name}
        <p class="gt-badges" aria-hidden="true"><span class="gt-badge gt-badge--${n.kind}">${esc(KIND_BADGE[n.kind] || K.label)}</span>${n.varies ? `<span class="gt-badge gt-badge--varies">${variesBadge(n)}</span>` : ""}${st ? `<span class="gt-badge gt-badge--st gt-badge--${st}">${STATUS[st].icon} ${STATUS[st].label}</span>` : ""}</p>
        <p class="gt-short" id="gt-d-${n.id}">${esc(n.short)}</p>
        ${lens}
        ${cite ? `<p class="gt-cite"><span class="gt-cite__k">Source:</span> ${esc(cite)}</p>` : ""}
        ${o.count ? `<button type="button" class="gt-toggle" data-gt-toggle="${n.id}" data-count="${o.count}" aria-expanded="${o.open}" aria-controls="gt-k-${n.id}"><span class="gt-toggle__ico" aria-hidden="true"></span><span class="gt-toggle__t">${toggleLabel(n, o.count, o.open)}</span><span class="gt-sr"> in ${esc(n.title)}</span></button>` : ""}
      </div>`;
  }

  function itemHtml(n, view, o = {}) {
    const ks = kids(n.id).filter((k) => view.vis.has(k.id));
    const open = ks.length > 0 && openNow.has(n.id);
    const context = view.filtering && !view.hit.has(n.id);
    const all = kids(n.id);
    return `<li class="gt-item${context ? " is-context" : ""}" data-id="${n.id}">
        ${cardHtml(n, { head: o.head, num: o.num, count: ks.length, open })}
        ${
          ks.length
            ? `<div class="gt-kids${n.ladder ? " gt-kids--ladder" : ""}" id="gt-k-${n.id}"${open ? "" : " hidden"}>
                ${n.ladder && n.note ? `<p class="gt-kids__note">${esc(n.note)}</p>` : ""}
                <${n.ladder ? "ol" : "ul"} class="gt-list" role="list">${ks.map((k) => itemHtml(k, view, { num: n.ladder ? all.indexOf(k) + 1 : 0 })).join("")}</${n.ladder ? "ol" : "ul"}>
              </div>`
            : ""
        }
      </li>`;
  }

  const countEl = document.querySelector("[data-gt-count]");

  function renderTree() {
    const active = document.activeElement;
    const keep = active && treeEl.contains(active) ? active.dataset.gtOpen || active.dataset.gtToggle || "" : "";
    const keepToggle = Boolean(active && active.dataset && active.dataset.gtToggle);
    const view = compute();

    if (!view.hit.size) {
      treeEl.innerHTML = `<div class="gt-empty"><p>No roles match these filters.</p><button type="button" class="gt-btn gt-btn--primary" data-gt-clear>Clear search and filters</button></div>`;
    } else {
      const core =
        ui.level === "all"
          ? `<div class="gt-core">
              <div class="gt-core__root">
                <ul class="gt-list gt-list--root" role="list">
                  <li class="gt-item gt-item--root${view.filtering && !view.hit.has(ROOT.id) ? " is-context" : ""}" data-id="${ROOT.id}">${cardHtml(ROOT, { head: true, count: 0, open: false })}</li>
                </ul>
                <span class="gt-trunk" aria-hidden="true"></span>
              </div>
              ${view.vis.has("checks") ? `<div class="gt-core__checks"><ul class="gt-list" role="list">${itemHtml(byId.get("checks"), view)}</ul></div>` : ""}
            </div>`
          : "";
      const shown = BRANCHES.filter((b) => inLevel(byId.get(b)) && view.vis.has(b));
      const branches = shown
        .map(
          (b) => `<div class="gt-branch gt-branch--${b}">
              <p class="gt-branch__tag"><span class="gt-branch__n" aria-hidden="true">${BRANCHES.indexOf(b) + 1}</span> ${esc(T.LEVELS[b].short)} level</p>
              ${b === "district" ? `<p class="gt-branch__note"><strong>A coordination and service-delivery layer, not one chain of command.</strong> Officers also answer through their own departments, and the police follow their own chain of command.</p>` : ""}
              <ul class="gt-list gt-list--branch" role="list">${itemHtml(byId.get(b), view, { head: true })}</ul>
            </div>`
        )
        .join("");
      treeEl.innerHTML = `${core}<div class="gt-branches" data-n="${shown.length}">${branches}</div>`;
      treeEl.dataset.n = core ? String(shown.length) : "0";
    }

    const total = NODES.length;
    if (view.filtering || ui.level !== "all") {
      const q = ui.q.trim();
      countEl.textContent = `Showing ${plural(view.hit.size, "role or body", "roles and bodies")} of ${total}${q ? ` matching “${q}”` : ""}.`;
    } else {
      countEl.textContent = `${total} roles and bodies in four branches under the Constitution.`;
    }

    if (keep) {
      const el = keepToggle ? treeEl.querySelector(`[data-gt-toggle="${keep}"]`) : document.getElementById(`gt-n-${keep}`);
      if (el) el.focus({ preventScroll: true });
    }
    document.dispatchEvent(new CustomEvent("gt-render"));
  }

  function setOpen(id, open) {
    const btn = treeEl.querySelector(`[data-gt-toggle="${id}"]`);
    const box = document.getElementById(`gt-k-${id}`);
    if (!btn || !box) return;
    if (open) openNow.add(id);
    else openNow.delete(id);
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".gt-toggle__t").textContent = toggleLabel(byId.get(id), Number(btn.dataset.count) || 0, open);
  }

  /* Filters on: open every branch that leads to a match. Filters off: back to the reader's own choice. */
  function applyFilters() {
    if (filtering()) {
      const view = compute();
      openNow = new Set(NODES.filter((n) => view.vis.has(n.id) && kids(n.id).some((k) => view.vis.has(k.id))).map((n) => n.id));
    } else {
      openNow = userOpen;
    }
    renderTree();
  }

  function clearFilters() {
    ui.q = "";
    ui.level = "all";
    ui.exam = "all";
    ui.status = "all";
    searchEl.value = "";
    statusSel.value = "all";
    paintChips();
    openNow = userOpen;
  }

  /* Show one node in the tree, opening the branches above it */
  function reveal(id) {
    const n = byId.get(id);
    if (!n) return null;
    const view = compute();
    if (!view.hit.has(id) || (n.level === "core" && ui.level !== "all")) clearFilters();
    ancestors(n).forEach((a) => openNow.add(a.id));
    renderTree();
    const b = document.getElementById(`gt-n-${id}`);
    if (!b) return null;
    b.scrollIntoView({ block: "center", behavior: reduceMotion() ? "auto" : "smooth" });
    const card = b.closest(".gt-card");
    if (card) {
      card.classList.remove("is-flash");
      void card.offsetWidth;
      card.classList.add("is-flash");
    }
    return b;
  }

  /* ---------- Toolbar ---------- */
  const searchEl = document.getElementById("gtSearch");
  const statusSel = document.getElementById("gtStatus");
  const levelBox = document.querySelector("[data-gt-level]");
  const examBox = document.querySelector("[data-gt-exam]");
  const LEVEL_CHIPS = [["all", "All"], ...BRANCHES.map((b) => [b, T.LEVELS[b].short])];
  const EXAM_CHIPS = [["all", "All"], ["pre", "Prelims"], ["mains", "Mains"]];

  const moreBtn = document.querySelector("[data-gt-more]");
  const toolsEl = document.querySelector(".gt-tools");
  function paintMore() {
    if (!moreBtn) return;
    const n = (ui.level !== "all") + (ui.exam !== "all") + (ui.status !== "all");
    moreBtn.textContent = n ? `Filters (${n} on)` : "Filters";
  }
  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      const open = moreBtn.getAttribute("aria-expanded") !== "true";
      moreBtn.setAttribute("aria-expanded", String(open));
      toolsEl.dataset.more = open ? "1" : "";
    });
  }

  function paintChips() {
    paintMore();
    levelBox.innerHTML = LEVEL_CHIPS.map(([k, l]) => `<button type="button" class="gt-chip" data-lv="${k}" aria-pressed="${ui.level === k}">${esc(l)}</button>`).join("");
    examBox.innerHTML = EXAM_CHIPS.map(([k, l]) => `<button type="button" class="gt-chip" data-ex="${k}" aria-pressed="${ui.exam === k}">${esc(l)}</button>`).join("");
  }

  let searchTimer = 0;
  searchEl.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      ui.q = searchEl.value;
      applyFilters();
    }, 150);
  });
  statusSel.addEventListener("change", () => {
    ui.status = statusSel.value;
    paintMore();
    applyFilters();
  });
  levelBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lv]");
    if (!b) return;
    ui.level = b.dataset.lv;
    paintChips();
    levelBox.querySelector(`[data-lv="${ui.level}"]`).focus();
    applyFilters();
  });
  examBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ex]");
    if (!b) return;
    ui.exam = b.dataset.ex;
    paintChips();
    examBox.querySelector(`[data-ex="${ui.exam}"]`).focus();
    applyFilters();
  });

  /* Arrow keys move between roles; right and left open and close branches */
  treeEl.addEventListener("keydown", (e) => {
    const t = e.target.closest("[data-gt-open], [data-gt-toggle]");
    if (!t || e.altKey || e.ctrlKey || e.metaKey) return;
    const id = t.dataset.gtOpen || t.dataset.gtToggle;
    const opens = [...treeEl.querySelectorAll("[data-gt-open]")].filter((b) => b.offsetParent !== null);
    const i = opens.findIndex((b) => b.dataset.gtOpen === id);
    const go = (b) => {
      if (!b) return;
      e.preventDefault();
      b.focus();
    };
    const toggle = treeEl.querySelector(`[data-gt-toggle="${id}"]`);
    const isOpen = toggle && toggle.getAttribute("aria-expanded") === "true";
    switch (e.key) {
      case "ArrowDown":
        go(opens[i + 1]);
        break;
      case "ArrowUp":
        go(opens[i - 1]);
        break;
      case "Home":
        go(opens[0]);
        break;
      case "End":
        go(opens[opens.length - 1]);
        break;
      case "ArrowRight":
        if (!toggle) break;
        e.preventDefault();
        if (!isOpen) setOpen(id, true);
        else go(document.querySelector(`#gt-k-${id} [data-gt-open]`));
        break;
      case "ArrowLeft": {
        e.preventDefault();
        if (isOpen) {
          setOpen(id, false);
          document.getElementById(`gt-n-${id}`).focus();
          break;
        }
        const p = byId.get(id).parent;
        const pb = p && document.getElementById(`gt-n-${p}`);
        if (pb && pb.offsetParent !== null) pb.focus();
        break;
      }
      default:
    }
  });

  /* ---------- Details sheet ---------- */
  const sheet = document.getElementById("gtSheet");
  let sheetId = null;
  let opener = null;
  let afterClose = null;

  const sec = (h, body, cls = "") => (body ? `<section class="gt-sheet__sec${cls ? ` ${cls}` : ""}"><h3>${h}</h3>${body}</section>` : "");
  const para = (t) => (t ? `<p>${esc(t)}</p>` : "");
  const list = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
  const nodeChip = (id, label) => {
    const n = byId.get(id);
    if (!n) return "";
    const K = T.KINDS[n.kind] || T.KINDS.group;
    return `<button type="button" class="gt-nodechip" data-gt-node="${n.id}" aria-haspopup="dialog"><span class="gt-ico gt-ico--${n.kind}" aria-hidden="true">${K.icon}</span>${esc(label || n.title)}</button>`;
  };
  const sourceLinks = (n) =>
    (n.src || [])
      .filter(([id]) => srcOf(id))
      .map(([id, detail]) => {
        const s = srcOf(id);
        return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="gt-sr"> (opens in a new tab)</span></a>${detail ? `<span class="gt-src__d">${esc(detail)}</span>` : ""}</li>`;
      })
      .join("");

  function upscHtml(n) {
    const u = n.upsc || {};
    const rows = [
      u.pre ? `<dt>Prelims fact</dt><dd>${esc(u.pre)}</dd>` : "",
      u.mains ? `<dt>Mains angle</dt><dd>${esc(u.mains)}</dd>` : "",
      `<dt>Syllabus topic</dt><dd>${esc(PRE_SYL)}${u.syl && T.SYL[u.syl] ? `<br />Mains: ${esc(T.SYL[u.syl])}` : ""}</dd>`
    ].join("");
    return `<dl class="gt-upsc">${rows}</dl>`;
  }

  function sheetHtml(n) {
    const K = T.KINDS[n.kind] || T.KINDS.group;
    const path = ancestors(n);
    const lp = ladderParent(n);
    const pair = T.COMPARE.find((c) => c.a === n.id || c.b === n.id);
    const partner = pair ? byId.get(pair.a === n.id ? pair.b : pair.a) : null;
    const i = ORDER.indexOf(n);
    const prev = ORDER[i - 1];
    const next = ORDER[i + 1];
    const st = store.status[n.id] || "";
    const ks = kids(n.id);
    const vb = variesBody(n);
    const level = T.LEVELS[n.level];
    const radios = [...Object.entries(STATUS), ["", { label: "Not marked", icon: "–" }]]
      .map(([k, s]) => `<label class="gt-radio"><input type="radio" name="gtSt" value="${k}"${st === k ? " checked" : ""} /><span><span aria-hidden="true">${s.icon}</span> ${s.label}</span></label>`)
      .join("");
    return `<div class="gt-sheet__in">
      <header class="gt-sheet__head">
        ${path.length ? `<nav class="gt-sheet__path" aria-label="Where this sits">${path.map((a) => `<button type="button" class="gt-link" data-gt-go="${a.id}">${esc(shortTitle(a))}</button>`).join(`<span aria-hidden="true">›</span>`)}</nav>` : ""}
        <h2 id="gtSheetTitle" tabindex="-1"><span class="gt-ico gt-ico--${n.kind}" aria-hidden="true">${K.icon}</span> ${esc(n.title)}</h2>
        <p class="gt-badges"><span class="gt-badge gt-badge--${n.kind}">${esc(K.label)}</span><span class="gt-badge gt-badge--level">${esc(level ? level.label : "")}</span>${n.varies ? `<span class="gt-badge gt-badge--varies">${variesBadge(n)}</span>` : ""}</p>
        <button type="button" class="gt-sheet__close" data-gt-close aria-label="Close details"><span aria-hidden="true">✕</span></button>
      </header>
      <div class="gt-sheet__body">
        ${sec("What this is", para(n.what))}
        ${sec("Main responsibilities", list(n.does))}
        ${sec("How it is selected or appointed", para(n.chosen))}
        ${sec("Who it is accountable to", para(n.answers))}
        ${sec("Reports to or works with", para(n.works))}
        ${sec("A simple example", para(n.example))}
        ${n.varies ? sec("What varies", `<p><strong>${variesLead(n)}</strong>${vb ? ` ${esc(vb)}` : ""}</p>`, "gt-sheet__varies") : ""}
        ${lp && lp.note ? `<p class="gt-callout" role="note"><strong>One of the typical levels in ${esc(lp.title)}.</strong> ${esc(lp.note)}</p>` : ""}
        ${n.note ? `<p class="gt-callout" role="note">${esc(n.note)}</p>` : ""}
        ${sec("UPSC connection", upscHtml(n))}
        ${sec("Sources", `<ul class="gt-src">${sourceLinks(n)}</ul>`)}
        ${ks.length ? sec(n.ladder ? "Typical levels inside" : "Parts of this", `<p class="gt-chiprow">${ks.map((k) => `<button type="button" class="gt-nodechip" data-gt-go="${k.id}"><span class="gt-ico gt-ico--${k.kind}" aria-hidden="true">${(T.KINDS[k.kind] || T.KINDS.group).icon}</span>${esc(k.title)}</button>`).join("")}</p>`) : ""}
        <fieldset class="gt-status">
          <legend>My status for this role</legend>
          <div class="gt-status__opts">${radios}</div>
          <p class="gt-status__msg" aria-live="polite"></p>
        </fieldset>
        <p class="gt-sheet__acts">
          ${partner ? `<button type="button" class="gt-btn" data-gt-cmp-a="${n.id}" data-gt-cmp-b="${partner.id}">Compare with ${esc(shortTitle(partner))}</button>` : `<button type="button" class="gt-btn" data-gt-cmp-a="${n.id}" data-gt-cmp-b="">Compare with another role</button>`}
          <button type="button" class="gt-btn" data-gt-reveal="${n.id}">Show in the tree</button>
        </p>
      </div>
      <footer class="gt-sheet__foot">
        ${prev ? `<button type="button" class="gt-btn gt-btn--ghost" data-gt-go="${prev.id}"><span aria-hidden="true">←</span> <span class="gt-sr">Previous: </span><span class="gt-foot__t">${esc(shortTitle(prev))}</span></button>` : "<span></span>"}
        ${next ? `<button type="button" class="gt-btn gt-btn--ghost" data-gt-go="${next.id}"><span class="gt-sr">Next: </span><span class="gt-foot__t">${esc(shortTitle(next))}</span> <span aria-hidden="true">→</span></button>` : "<span></span>"}
      </footer>
    </div>`;
  }

  function openSheet(id, from) {
    const n = byId.get(id);
    if (!n) return;
    if (!sheet.open) opener = from || document.activeElement;
    sheetId = id;
    sheet.innerHTML = sheetHtml(n);
    if (!sheet.open) {
      if (typeof sheet.showModal === "function") sheet.showModal();
      else sheet.setAttribute("open", "");
      document.documentElement.classList.add("gt-noscroll");
    }
    const body = sheet.querySelector(".gt-sheet__body");
    if (body) body.scrollTop = 0;
    const h = document.getElementById("gtSheetTitle");
    if (h) h.focus();
  }

  function closeSheet(then) {
    afterClose = then || null;
    if (typeof sheet.close === "function" && sheet.open) sheet.close();
    else {
      sheet.removeAttribute("open");
      onSheetClosed();
    }
  }

  function onSheetClosed() {
    document.documentElement.classList.remove("gt-noscroll");
    const then = afterClose;
    afterClose = null;
    const lastId = sheetId;
    sheetId = null;
    if (then) {
      then();
      return;
    }
    if (opener && opener.isConnected && opener.offsetParent !== null) {
      opener.focus();
      return;
    }
    const byOpen = opener && opener.dataset && opener.dataset.gtOpen;
    const again = byOpen && document.getElementById(`gt-n-${byOpen}`);
    if (again && again.offsetParent !== null) again.focus();
    else if (lastId) {
      const b = document.getElementById(`gt-n-${lastId}`);
      if (b && b.offsetParent !== null) b.focus();
    }
  }
  sheet.addEventListener("close", onSheetClosed);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) closeSheet();
  });
  sheet.addEventListener("change", (e) => {
    const r = e.target.closest('input[name="gtSt"]');
    if (!r || !sheetId) return;
    if (r.value) store.status[sheetId] = r.value;
    else delete store.status[sheetId];
    const saved = persist();
    const msg = sheet.querySelector(".gt-status__msg");
    if (msg) {
      msg.innerHTML = saved ? (r.value ? `Saved: ${STATUS[r.value].label}.` : "Status cleared.") : `Not saved: this study profile is locked with a PIN.`;
    }
    refreshCard(sheetId);
    renderProgress();
    document.dispatchEvent(new CustomEvent("gt-render"));
  });

  /* Update one card's status badge without redrawing the tree */
  function refreshCard(id) {
    const b = document.getElementById(`gt-n-${id}`);
    const card = b && b.closest(".gt-card");
    if (!card) return;
    const n = byId.get(id);
    const K = T.KINDS[n.kind] || T.KINDS.group;
    const st = store.status[id];
    const badges = card.querySelector(".gt-badges");
    const old = badges.querySelector(".gt-badge--st");
    if (old) old.remove();
    if (st) badges.insertAdjacentHTML("beforeend", `<span class="gt-badge gt-badge--st gt-badge--${st}">${STATUS[st].icon} ${STATUS[st].label}</span>`);
    const sr = b.querySelector(".gt-sr");
    if (sr) sr.textContent = `. ${[K.label, n.varies ? variesBadge(n) : "", st ? `My status: ${STATUS[st].label}` : ""].filter(Boolean).join(". ")}`;
  }

  /* ---------- Progress ---------- */
  const TREE_QS = BANK.filter((q) => q.tree && byId.has(q.tree));
  const progressEl = document.querySelector("[data-gt-progress]");

  function renderProgress() {
    if (!progressEl) return;
    const c = { study: 0, learning: 0, revised: 0 };
    Object.entries(store.status).forEach(([id, s]) => {
      if (byId.has(id) && c[s] !== undefined) c[s]++;
    });
    const total = NODES.length;
    const right = TREE_QS.filter((q) => store.quiz[qidOf(q)] && store.quiz[qidOf(q)].ok).length;
    const pct = (n) => `${((n / total) * 100).toFixed(2)}%`;
    progressEl.innerHTML = `
      <p class="gt-prog__big"><strong>${c.revised}</strong> of ${total} roles revised</p>
      <div class="gt-meter" role="img" aria-label="${c.revised} revised, ${c.learning} learning, ${c.study} to study, out of ${total} roles">
        <span class="gt-meter__seg gt-meter__seg--revised" style="width:${pct(c.revised)}"></span><span class="gt-meter__seg gt-meter__seg--learning" style="width:${pct(c.learning)}"></span><span class="gt-meter__seg gt-meter__seg--study" style="width:${pct(c.study)}"></span>
      </div>
      <ul class="gt-prog__list">
        <li><span class="gt-badge gt-badge--st gt-badge--revised">${STATUS.revised.icon} Revised</span> ${c.revised}</li>
        <li><span class="gt-badge gt-badge--st gt-badge--learning">${STATUS.learning.icon} Learning</span> ${c.learning}</li>
        <li><span class="gt-badge gt-badge--st gt-badge--study">${STATUS.study.icon} To study</span> ${c.study}</li>
      </ul>
      <p class="gt-prog__line">Test yourself: ${right} of ${TREE_QS.length} questions answered right${store.trace.done ? " · Sample scheme traced" : ""}</p>
      <p class="gt-save-note">${saveNote()}</p>`;
  }

  /* ---------- How a decision reaches people ---------- */
  function renderFlow() {
    const box = document.querySelector("[data-gt-flow]");
    const ex = document.querySelector("[data-gt-flow-example]");
    if (!box) return;
    if (ex) ex.textContent = T.FLOW.example;
    box.innerHTML = `
      <ol class="gt-steps">${T.FLOW.steps
        .map(
          (s, i) => `<li class="gt-step">
            <span class="gt-step__n" aria-hidden="true">${i + 1}</span>
            <div class="gt-step__body">
              <h3 class="gt-step__h"><span class="gt-sr">Step ${i + 1}: </span>${esc(s.title)}</h3>
              <p>${esc(s.text)}</p>
              ${s.nodes.length ? `<p class="gt-step__who"><span class="gt-step__k">Who:</span> ${s.nodes.map((id) => nodeChip(id)).join(" ")}</p>` : ""}
            </div>
          </li>`
        )
        .join("")}</ol>
      <aside class="gt-panel gt-routes" aria-labelledby="gtRoutesH">
        <h3 id="gtRoutesH">Not every decision takes this route</h3>
        <ul>${T.FLOW.routes.map((r) => `<li><strong>${esc(r.title)}.</strong> ${esc(r.text)} <span class="gt-routes__who">${nodeChip(r.node)}</span></li>`).join("")}</ul>
        <p class="gt-routes__note" role="note"><strong>${esc(T.FLOW.note)}</strong></p>
        <p><a class="gt-btn gt-btn--primary" href="#trace">Trace a sample scheme step by step</a></p>
      </aside>`;
  }

  /* ---------- Trace a scheme ---------- */
  const traceEl = document.querySelector("[data-gt-trace]");
  const tr = { i: 0, wrong: new Set(), solved: false, first: 0, done: false };
  const LETTERS = "ABCDEFG";

  function traceStepHtml() {
    const S = T.TRACE.steps;
    const s = S[tr.i];
    return `
      <p class="gt-trace__title">${esc(T.TRACE.title)}</p>
      <p class="gt-trace__caveat">${esc(T.TRACE.caveat)}</p>
      <ol class="gt-stages">${S.map(
        (x, j) => `<li class="${j < tr.i ? "is-done" : j === tr.i ? "is-now" : ""}"${j === tr.i ? ' aria-current="step"' : ""}><span class="gt-stages__dot" aria-hidden="true">${j < tr.i ? "✓" : j + 1}</span><span class="gt-stages__t">${esc(x.stage)}</span>${j < tr.i ? '<span class="gt-sr"> (done)</span>' : ""}</li>`
      ).join("")}</ol>
      <div class="gt-q">
        <p class="gt-q__meta">Step ${tr.i + 1} of ${S.length} · ${esc(s.stage)}</p>
        <h3 class="gt-q__stem" id="gtTrStem" tabindex="-1">${esc(s.q)}</h3>
        <div class="gt-opts" role="group" aria-labelledby="gtTrStem">${s.opts
          .map((o, k) => `<button type="button" class="gt-opt" data-gt-tr="${k}"><span class="gt-opt__k" aria-hidden="true">${LETTERS[k]}</span><span class="gt-opt__t">${esc(o)}</span><span class="gt-opt__mark"></span></button>`)
          .join("")}</div>
        <div class="gt-fb" aria-live="polite"></div>
      </div>`;
  }

  function paintTraceAnswers() {
    const s = T.TRACE.steps[tr.i];
    traceEl.querySelectorAll("[data-gt-tr]").forEach((b) => {
      const k = Number(b.dataset.gtTr);
      const right = tr.solved && k === s.ans;
      const wrong = tr.wrong.has(k);
      b.classList.toggle("is-right", right);
      b.classList.toggle("is-wrong", wrong);
      b.classList.toggle("is-dim", tr.solved && !right);
      if (right || wrong || tr.solved) b.setAttribute("aria-disabled", "true");
      b.querySelector(".gt-opt__mark").textContent = right ? "✓ Right" : wrong ? "✗ Not this" : "";
    });
    const fb = traceEl.querySelector(".gt-fb");
    const last = tr.i === T.TRACE.steps.length - 1;
    if (tr.solved) {
      fb.innerHTML = `<p class="gt-fb__ok"><strong>✓ Right.</strong> ${esc(s.exp)}</p>
        <p class="gt-fb__acts"><span class="gt-fb__k">Read about:</span> ${nodeChip(s.node)} <button type="button" class="gt-btn gt-btn--primary" data-gt-tr-next>${last ? "Finish the trace" : "Next step"} <span aria-hidden="true">→</span></button></p>`;
    } else if (tr.wrong.size) {
      fb.innerHTML = `<p class="gt-fb__bad"><strong>✗ Not quite.</strong> Try another answer.</p>`;
    } else fb.innerHTML = "";
  }

  function renderTrace(focus) {
    if (!traceEl) return;
    const S = T.TRACE.steps;
    if (tr.done) {
      traceEl.innerHTML = `<div class="gt-done" tabindex="-1">
          <h3>The scheme reached the citizen</h3>
          <p>You traced it from the first idea to delivery and audit: <strong>${tr.first} of ${S.length}</strong> steps right on the first try.</p>
          <ol class="gt-recap">${S.map((s) => `<li><strong>${esc(s.stage)}:</strong> ${esc(s.opts[s.ans])} <span class="gt-recap__chip">${nodeChip(s.node)}</span></li>`).join("")}</ol>
          <p class="gt-trace__caveat">${esc(T.TRACE.caveat)} ${esc(T.FLOW.note)}</p>
          <p class="gt-save-note">${saveNote()}</p>
          <p class="gt-done__acts"><button type="button" class="gt-btn gt-btn--primary" data-gt-tr-restart>Trace it again</button> <a class="gt-btn" href="#test">Test yourself</a></p>
        </div>`;
      if (focus) traceEl.querySelector(".gt-done").focus();
      return;
    }
    traceEl.innerHTML = traceStepHtml();
    paintTraceAnswers();
    if (focus) document.getElementById("gtTrStem").focus();
  }

  function pickTrace(k) {
    const s = T.TRACE.steps[tr.i];
    if (tr.solved || tr.wrong.has(k)) return;
    if (k === s.ans) {
      tr.solved = true;
      if (!tr.wrong.size) tr.first++;
    } else tr.wrong.add(k);
    paintTraceAnswers();
    if (tr.solved) {
      const nx = traceEl.querySelector("[data-gt-tr-next]");
      if (nx) nx.focus();
    }
  }

  function nextTrace() {
    if (tr.i < T.TRACE.steps.length - 1) {
      tr.i++;
      tr.wrong = new Set();
      tr.solved = false;
      renderTrace(true);
      return;
    }
    tr.done = true;
    store.trace = { done: dayKey(), best: Math.max(Number(store.trace.best) || 0, tr.first) };
    persist();
    earn("gtrace");
    renderTrace(true);
    renderProgress();
  }

  /* ---------- Compare ---------- */
  const cmpEl = document.querySelector("[data-gt-compare]");
  const cmp = { a: T.COMPARE[0].a, b: T.COMPARE[0].b };
  const presetFor = (a, b) => T.COMPARE.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));

  function options(selected) {
    const groups = ["core", ...BRANCHES].map((lv) => {
      const items = ORDER.filter((n) => n.level === lv);
      return `<optgroup label="${esc(T.LEVELS[lv].label)}">${items.map((n) => `<option value="${n.id}"${n.id === selected ? " selected" : ""}>${esc(n.title)}</option>`).join("")}</optgroup>`;
    });
    return groups.join("");
  }

  function cmpCell(n, row) {
    switch (row) {
      case "kind": {
        const K = T.KINDS[n.kind] || T.KINDS.group;
        return `<span class="gt-badge gt-badge--${n.kind}"><span aria-hidden="true">${K.icon}</span> ${esc(K.label)}</span>`;
      }
      case "level":
        return esc(T.LEVELS[n.level].label);
      case "does":
        return list(n.does);
      case "varies":
        return n.varies ? `<strong>${variesLead(n)}</strong>${variesBody(n) ? ` ${esc(variesBody(n))}` : ""}` : "Same across India";
      case "pre":
        return n.upsc && n.upsc.pre ? esc(n.upsc.pre) : "<span class='gt-none'>None listed</span>";
      case "mains":
        return n.upsc && n.upsc.mains ? esc(n.upsc.mains) : "<span class='gt-none'>None listed</span>";
      case "src":
        return `<ul class="gt-src">${sourceLinks(n)}</ul>`;
      default:
        return n[row] ? esc(n[row]) : "<span class='gt-none'>Not applicable</span>";
    }
  }

  function renderCompare(focusSel) {
    if (!cmpEl) return;
    const A = byId.get(cmp.a);
    const B = byId.get(cmp.b);
    const preset = presetFor(cmp.a, cmp.b);
    const rows = [
      ["kind", "Kind"],
      ["level", "Level"],
      ["what", "What it is"],
      ["does", "Main responsibilities"],
      ["chosen", "How it is selected or appointed"],
      ["answers", "Who it is accountable to"],
      ["works", "Reports to or works with"],
      ["example", "A simple example"],
      ["varies", "What varies"],
      ["pre", "Prelims fact"],
      ["mains", "Mains angle"],
      ["src", "Sources"]
    ];
    const same = cmp.a === cmp.b;
    cmpEl.innerHTML = `
      <div class="gt-presets" role="group" aria-label="Pairs students often mix up">${T.COMPARE.map(
        (c, i) => `<button type="button" class="gt-chip" data-gt-pair="${i}" aria-pressed="${Boolean(preset && preset === c)}">${esc(shortTitle(byId.get(c.a)))} <span aria-hidden="true">vs</span><span class="gt-sr">versus</span> ${esc(shortTitle(byId.get(c.b)))}</button>`
      ).join("")}</div>
      <div class="gt-pickers">
        <div class="gt-field"><label for="gtCmpA">First role</label><select id="gtCmpA" class="gt-select">${options(cmp.a)}</select></div>
        <button type="button" class="gt-btn gt-btn--ghost gt-swap" data-gt-swap><span aria-hidden="true">⇄</span> Swap</button>
        <div class="gt-field"><label for="gtCmpB">Second role</label><select id="gtCmpB" class="gt-select">${options(cmp.b)}</select></div>
      </div>
      ${same ? `<p class="gt-keydiff">Choose two different roles to compare.</p>` : preset ? `<p class="gt-keydiff"><strong>Key difference:</strong> ${esc(preset.key)}</p>` : ""}
      <div class="gt-cmp-wrap">
        <table class="gt-cmp" role="table">
          <caption class="gt-sr">${esc(A.title)} compared with ${esc(B.title)}</caption>
          <thead role="rowgroup"><tr role="row"><td role="cell"></td><th scope="col" role="columnheader">${nodeChip(A.id)}</th><th scope="col" role="columnheader">${nodeChip(B.id)}</th></tr></thead>
          <tbody role="rowgroup">${rows
            .map(([k, label]) => `<tr role="row"><th scope="row" role="rowheader">${label}</th><td role="cell" data-label="${esc(shortTitle(A))}">${cmpCell(A, k)}</td><td role="cell" data-label="${esc(shortTitle(B))}">${cmpCell(B, k)}</td></tr>`)
            .join("")}</tbody>
        </table>
      </div>`;
    if (focusSel) {
      const el = cmpEl.querySelector(focusSel);
      if (el) el.focus();
    }
  }

  if (cmpEl) {
    cmpEl.addEventListener("change", (e) => {
      if (e.target.id === "gtCmpA") cmp.a = e.target.value;
      else if (e.target.id === "gtCmpB") cmp.b = e.target.value;
      else return;
      renderCompare(`#${e.target.id}`);
    });
  }

  function compareWith(a, b) {
    cmp.a = a;
    if (b) cmp.b = b;
    else if (cmp.b === a) cmp.b = cmp.a === T.COMPARE[0].a ? T.COMPARE[0].b : T.COMPARE[0].a;
    renderCompare();
    document.getElementById("compare").scrollIntoView({ block: "start", behavior: reduceMotion() ? "auto" : "smooth" });
    const sel = cmpEl.querySelector("#gtCmpB");
    if (sel) sel.focus({ preventScroll: true });
  }

  /* ---------- Test yourself ---------- */
  const quizEl = document.querySelector("[data-gt-quiz]");
  const SETS = [
    ["all", "All topics"],
    ["union", "Union and independent checks"],
    ["state", "State"],
    ["district", "District"],
    ["local", "Local"]
  ];
  const setOf = (q) => {
    const l = byId.get(q.tree).level;
    return l === "core" ? "union" : l;
  };
  const forSet = (k) => TREE_QS.filter((q) => k === "all" || setOf(q) === k);
  let qz = null;

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function quizStartHtml() {
    return `<p class="gt-quiz__intro">${plural(TREE_QS.length, "question", "questions")} on who does what and who answers to whom. Choose a set:</p>
      <div class="gt-sets">${SETS.map(([k, label]) => {
        const qs = forSet(k);
        if (!qs.length) return "";
        const right = qs.filter((q) => store.quiz[qidOf(q)] && store.quiz[qidOf(q)].ok).length;
        return `<button type="button" class="gt-set" data-gt-set="${k}"><span class="gt-set__t">${esc(label)}</span><span class="gt-set__m">${plural(qs.length, "question", "questions")} · ${right} right so far</span></button>`;
      }).join("")}</div>
      <p class="gt-save-note">${saveNote()}</p>`;
  }

  function renderQuiz(focus) {
    if (!quizEl) return;
    if (!TREE_QS.length) {
      quizEl.innerHTML = `<p>The practice questions could not be loaded. Reload the page to try again.</p>`;
      return;
    }
    if (!qz) {
      quizEl.innerHTML = quizStartHtml();
      if (focus) {
        const b = quizEl.querySelector(focus);
        if (b) b.focus();
      }
      return;
    }
    if (qz.i >= qz.list.length) {
      const n = qz.list.length;
      const label = SETS.find(([k]) => k === qz.set)[1];
      quizEl.innerHTML = `<div class="gt-done" tabindex="-1">
          <h3>You scored ${qz.right} of ${n}</h3>
          <p>${qz.right === n ? "Every answer right. Well done." : qz.right >= n / 2 ? "A good score. Read the roles you missed, then try again." : "Read the roles you missed in the tree, then try again."}</p>
          ${qz.newMistakes ? `<p>${plural(qz.newMistakes, "question was", "questions were")} added to your Mistake notebook. <a href="dashboard.html#revision">Retest them on your dashboard</a>.</p>` : ""}
          ${qz.fixed ? `<p>${plural(qz.fixed, "old mistake", "old mistakes")} cleared from your notebook.</p>` : ""}
          <p class="gt-save-note">${saveNote()}</p>
          <p class="gt-done__acts"><button type="button" class="gt-btn gt-btn--primary" data-gt-set="${qz.set}">Try “${esc(label)}” again</button> <button type="button" class="gt-btn" data-gt-quit>Choose another set</button></p>
        </div>`;
      if (focus) quizEl.querySelector(".gt-done").focus();
      return;
    }
    const q = qz.list[qz.i];
    const label = SETS.find(([k]) => k === qz.set)[1];
    quizEl.innerHTML = `<div class="gt-q">
        <p class="gt-q__meta">Question ${qz.i + 1} of ${qz.list.length} · ${esc(label)}</p>
        <div class="gt-q__bar" aria-hidden="true"><span style="width:${((qz.i / qz.list.length) * 100).toFixed(1)}%"></span></div>
        <h3 class="gt-q__stem" id="gtQStem" tabindex="-1">${esc(q.q)}</h3>
        <div class="gt-opts" role="group" aria-labelledby="gtQStem">${q.opts
          .map((o, k) => `<button type="button" class="gt-opt" data-gt-q="${k}"><span class="gt-opt__k" aria-hidden="true">${LETTERS[k]}</span><span class="gt-opt__t">${esc(o)}</span><span class="gt-opt__mark"></span></button>`)
          .join("")}</div>
        <div class="gt-fb" aria-live="polite"></div>
        <p class="gt-q__quit"><button type="button" class="gt-link" data-gt-quit>Stop and choose another set</button></p>
      </div>`;
    if (focus) document.getElementById("gtQStem").focus();
  }

  function startQuiz(set) {
    qz = { set, list: shuffle(forSet(set)), i: 0, picked: null, right: 0, newMistakes: 0, fixed: 0 };
    renderQuiz(true);
  }

  function pickQuiz(k) {
    if (!qz || qz.picked !== null) return;
    const q = qz.list[qz.i];
    const ok = k === q.ans;
    qz.picked = k;
    if (ok) qz.right++;
    store.quiz[qidOf(q)] = { d: dayKey(), ok };
    persist();
    const result = recordMistake(q, ok);
    if (result === "new") qz.newMistakes++;
    if (result === "fixed") qz.fixed++;
    quizEl.querySelectorAll("[data-gt-q]").forEach((b) => {
      const j = Number(b.dataset.gtQ);
      const isRight = j === q.ans;
      const isMine = j === k;
      b.setAttribute("aria-disabled", "true");
      b.classList.toggle("is-right", isRight);
      b.classList.toggle("is-wrong", isMine && !ok);
      b.classList.toggle("is-dim", !isRight && !isMine);
      b.querySelector(".gt-opt__mark").textContent = isRight ? (isMine ? "✓ Your answer, correct" : "✓ Correct answer") : isMine ? "✗ Your answer" : "";
    });
    const last = qz.i === qz.list.length - 1;
    const saved = !ok && (result === "new" || result === "again");
    quizEl.querySelector(".gt-fb").innerHTML = `<p class="${ok ? "gt-fb__ok" : "gt-fb__bad"}"><strong>${ok ? "✓ Correct." : "✗ Not quite."}</strong> ${esc(q.exp)}</p>
      ${saved ? `<p class="gt-fb__saved">Saved to your Mistake notebook for a retest later.</p>` : ""}
      <p class="gt-fb__acts"><span class="gt-fb__k">Read about:</span> ${nodeChip(q.tree)} <button type="button" class="gt-btn gt-btn--primary" data-gt-q-next>${last ? "See my score" : "Next question"} <span aria-hidden="true">→</span></button></p>`;
    renderProgress();
    const nx = quizEl.querySelector("[data-gt-q-next]");
    if (nx) nx.focus();
  }

  function nextQuiz() {
    if (!qz) return;
    qz.i++;
    qz.picked = null;
    if (qz.i >= qz.list.length) {
      earn("gtest");
      renderProgress();
    }
    renderQuiz(true);
  }

  /* ---------- Sources, abbreviations, legend ---------- */
  function renderStatic() {
    const legend = document.querySelector("[data-gt-legend]");
    if (legend) {
      legend.innerHTML = Object.entries(T.KINDS)
        .map(([k, K]) => `<li><span class="gt-ico gt-ico--${k}" aria-hidden="true">${K.icon}</span> ${esc(K.label)}</li>`)
        .join("");
    }
    const src = document.querySelector("[data-gt-sources]");
    if (src) {
      src.innerHTML = Object.values(T.SOURCES)
        .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="gt-sr"> (opens in a new tab)</span></a> <span class="gt-url">${esc(host(s.url))}</span></li>`)
        .join("");
    }
    const gl = document.querySelector("[data-gt-glossary]");
    if (gl) gl.innerHTML = T.GLOSSARY.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("");
    document.querySelectorAll("[data-gt-checked]").forEach((el) => {
      el.textContent = T.CHECKED;
    });
  }

  /* ---------- Print-friendly view ---------- */
  const printSec = document.getElementById("gtPrint");
  const printBody = document.querySelector("[data-gt-print-body]");
  let printBuilt = false;

  function printNodeHtml(n) {
    const K = T.KINDS[n.kind] || T.KINDS.group;
    const path = ancestors(n).map((a) => shortTitle(a)).join(" › ");
    const lp = ladderParent(n);
    const u = n.upsc || {};
    const srcs = (n.src || [])
      .filter(([id]) => srcOf(id))
      .map(([id, d]) => `${esc(srcOf(id).label)}${d ? ` (${esc(d)})` : ""}: ${esc(srcOf(id).url)}`)
      .join("; ");
    return `<article class="gt-pnode" style="--d:${Math.min(DEPTH.get(n.id) || 0, 4)}">
        <h3>${esc(n.title)} <span class="gt-pnode__k">(${esc(K.label)}${n.varies ? ` · ${variesBadge(n)}` : ""})</span></h3>
        ${path ? `<p class="gt-pnode__path">${esc(path)}</p>` : ""}
        ${para(n.what)}
        ${list(n.does)}
        <p><strong>How it is selected or appointed:</strong> ${esc(n.chosen)}</p>
        <p><strong>Who it is accountable to:</strong> ${esc(n.answers)}</p>
        ${n.works ? `<p><strong>Reports to or works with:</strong> ${esc(n.works)}</p>` : ""}
        ${n.example ? `<p><strong>Example:</strong> ${esc(n.example)}</p>` : ""}
        ${n.varies ? `<p><strong>${variesLead(n)}</strong>${variesBody(n) ? ` ${esc(variesBody(n))}` : ""}</p>` : ""}
        ${lp && lp.note ? `<p><em>${esc(lp.note)}</em></p>` : ""}
        ${n.note ? `<p><em>${esc(n.note)}</em></p>` : ""}
        ${u.pre ? `<p><strong>Prelims fact:</strong> ${esc(u.pre)}</p>` : ""}
        ${u.mains ? `<p><strong>Mains angle:</strong> ${esc(u.mains)}</p>` : ""}
        ${u.syl && T.SYL[u.syl] ? `<p><strong>Syllabus:</strong> ${esc(T.SYL[u.syl])}</p>` : ""}
        ${srcs ? `<p class="gt-pnode__src"><strong>Sources:</strong> ${srcs}</p>` : ""}
      </article>`;
  }

  function buildPrint() {
    if (printBuilt || !printBody) return;
    printBuilt = true;
    printBody.innerHTML = `
      <p class="gt-disclaimer"><strong>Educational overview, not legal advice.</strong> Titles, powers and procedures come from the Constitution, central and state laws and official rules. Where something depends on a state, a department or a scheme, it is marked. Last checked: ${esc(T.CHECKED)}.</p>
      <p class="gt-print__legend"><strong>Kinds:</strong> ${Object.values(T.KINDS).map((K) => `${K.icon} ${esc(K.label)}`).join(" · ")}. Indentation shows where an office sits in the system, not who gives orders to whom.</p>
      ${ORDER.map(printNodeHtml).join("")}
      <h3 class="gt-print__h">How a government decision reaches people</h3>
      <p>${esc(T.FLOW.example)}</p>
      <ol>${T.FLOW.steps.map((s) => `<li><strong>${esc(s.title)}:</strong> ${esc(s.text)}</li>`).join("")}</ol>
      <p><strong>${esc(T.FLOW.note)}</strong></p>
      <ul>${T.FLOW.routes.map((r) => `<li><strong>${esc(r.title)}:</strong> ${esc(r.text)}</li>`).join("")}</ul>`;
  }

  function printMode(on) {
    if (on) buildPrint();
    printSec.hidden = !on;
    document.documentElement.classList.toggle("gt-printing", on);
    if (on) {
      const h = document.getElementById("gtPrintH");
      h.setAttribute("tabindex", "-1");
      printSec.scrollIntoView({ block: "start" });
      h.focus({ preventScroll: true });
    } else {
      const b = document.querySelector("[data-gt-print]");
      if (b) b.focus();
    }
  }
  window.addEventListener("beforeprint", buildPrint);

  /* ---------- Theme ---------- */
  const themeBtn = document.getElementById("gtTheme");
  const paintTheme = () => {
    if (!themeBtn) return;
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.innerHTML = `<span aria-hidden="true">${dark ? "☾" : "☀"}</span> Dark mode`;
  };
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") !== "dark";
      const mode = dark ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", mode);
      try { localStorage.setItem(KEY.theme, mode); } catch (_) {}
      paintTheme();
    });
  }

  /* ---------- One click handler for the page ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest(
      "[data-gt-open],[data-gt-toggle],[data-gt-node],[data-gt-go],[data-gt-close],[data-gt-reveal],[data-gt-cmp-a],[data-gt-clear],[data-gt-expand],[data-gt-print],[data-gt-print-now],[data-gt-print-exit],[data-gt-tr],[data-gt-tr-next],[data-gt-tr-restart],[data-gt-pair],[data-gt-swap],[data-gt-set],[data-gt-q],[data-gt-q-next],[data-gt-quit]"
    );
    if (!t) return;
    const d = t.dataset;
    if (d.gtOpen) openSheet(d.gtOpen, t);
    else if (d.gtToggle) setOpen(d.gtToggle, t.getAttribute("aria-expanded") !== "true");
    else if (d.gtNode) openSheet(d.gtNode, t);
    else if (d.gtGo) openSheet(d.gtGo);
    else if ("gtClose" in d) closeSheet();
    else if (d.gtReveal) {
      const id = d.gtReveal;
      closeSheet(() => {
        if (curView() === "3d" && window.DD_G3 && window.DD_G3.active()) {
          window.DD_G3.reveal(id);
          return;
        }
        const b = reveal(id);
        if (b) b.focus({ preventScroll: true });
      });
    } else if ("gtCmpA" in d) {
      const a = d.gtCmpA;
      const b = d.gtCmpB;
      closeSheet(() => compareWith(a, b));
    } else if ("gtClear" in d) {
      clearFilters();
      renderTree();
      searchEl.focus();
    } else if (d.gtExpand) {
      if (d.gtExpand === "all") {
        const view = compute();
        const all = NODES.filter((n) => kids(n.id).some((k) => view.vis.has(k.id))).map((n) => n.id);
        all.forEach((id) => openNow.add(id));
      } else openNow.clear();
      renderTree();
    } else if ("gtPrint" in d) printMode(true);
    else if ("gtPrintNow" in d) window.print();
    else if ("gtPrintExit" in d) printMode(false);
    else if (d.gtTr !== undefined && d.gtTr !== "") pickTrace(Number(d.gtTr));
    else if ("gtTrNext" in d) nextTrace();
    else if ("gtTrRestart" in d) {
      Object.assign(tr, { i: 0, wrong: new Set(), solved: false, first: 0, done: false });
      renderTrace(true);
    } else if (d.gtPair !== undefined) {
      const c = T.COMPARE[Number(d.gtPair)];
      cmp.a = c.a;
      cmp.b = c.b;
      renderCompare(`[data-gt-pair="${d.gtPair}"]`);
    } else if ("gtSwap" in d) {
      [cmp.a, cmp.b] = [cmp.b, cmp.a];
      renderCompare("[data-gt-swap]");
    } else if (d.gtSet) startQuiz(d.gtSet);
    else if (d.gtQ !== undefined && d.gtQ !== "") pickQuiz(Number(d.gtQ));
    else if ("gtQNext" in d) nextQuiz();
    else if ("gtQuit" in d) {
      const set = qz && qz.set;
      qz = null;
      renderQuiz(set ? `[data-gt-set="${set}"]` : ".gt-set");
    }
  });

  /* Another tab, or a profile switch, changed the saved progress */
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY.store && e.key !== KEY.active && e.key !== null) return;
    store = loadStore();
    renderTree();
    renderProgress();
  });

  /* ---------- 3D model or list (the model is drawn by js/gov-tree-3d.js) ---------- */
  const VIEW_KEY = "dd-govtree-view";
  const viewBtns = [...document.querySelectorAll("[data-gt-viewbtn]")];
  const curView = () => (document.documentElement.getAttribute("data-gt-view") === "3d" ? "3d" : "list");
  function paintView() {
    viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gtViewbtn === curView())));
  }
  function setView(v, remember = true) {
    const next = v === "3d" && !window.DD_G3_FAILED ? "3d" : "list";
    document.documentElement.setAttribute("data-gt-view", next);
    if (remember) {
      try { localStorage.setItem(VIEW_KEY, next); } catch (_) {}
    }
    paintView();
    if (next === "list") renderTree();
    document.dispatchEvent(new CustomEvent("gt-view", { detail: next }));
  }
  viewBtns.forEach((b) =>
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-disabled") === "true") return;
      setView(b.dataset.gtViewbtn);
    })
  );
  if (!document.documentElement.getAttribute("data-gt-view")) document.documentElement.setAttribute("data-gt-view", "list");
  paintView();

  window.DD_GOV_TREE_UI = {
    T,
    byId,
    kids,
    ORDER,
    DEPTH,
    ancestors,
    shortTitle,
    esc,
    STATUS,
    variesBadge,
    compute,
    ui,
    store: () => store,
    openSheet,
    setView,
    view: curView
  };

  /* ---------- Start ---------- */
  paintTheme();
  paintChips();
  renderStatic();
  renderTree();
  renderProgress();
  renderFlow();
  renderTrace(false);
  renderCompare();
  renderQuiz(false);

  /* A link such as how-india-is-governed.html#role=dm opens that role */
  const deep = location.hash.match(/^#role=([\w-]+)$/);
  if (deep && byId.has(deep[1])) {
    const b = reveal(deep[1]);
    openSheet(deep[1], b);
  }
})();
