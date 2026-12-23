/* ==========================================================================
   Daily Dose — Editors Pick Topic Tabs (js/editors-pick.js)
   Adds interactive topic-based tabs inside Editors Pick on index.html.
   - Loaded AFTER js/sections.js and BEFORE js/app.js so all section articles
     are registered inside window.DD_DATA.ALL_ARTICLES (making every card
     clickable in the reader modal & bookmarkable with zero edits to app.js).
   - Default "All Picks" preserves the original Featured Analysis & Trending
     Reads layout intact.
   ========================================================================== */

(() => {
  /* Register section stories in ALL_ARTICLES before app.js runs */
  function registerSectionArticles() {
    const data = window.DD_DATA;
    const sections = window.DD_SECTIONS;
    if (!data || !Array.isArray(data.ALL_ARTICLES) || !sections) return;
    const seen = new Set(data.ALL_ARTICLES.map((a) => a && a.id).filter(Boolean));
    Object.values(sections).forEach((sec) => {
      (sec.articles || []).forEach((art) => {
        if (art && art.id && !seen.has(art.id)) {
          data.ALL_ARTICLES.push(art);
          seen.add(art.id);
        }
      });
    });
  }
  registerSectionArticles();

  const TAB_DEFS = [
    { key: "all", label: "All Picks", icon: "✨" },
    { key: "education", label: "Education", icon: "🎓" },
    { key: "politics", label: "Politics", icon: "🏛" },
    { key: "business", label: "Business", icon: "💼" },
    { key: "science", label: "Science", icon: "🚀" },
    { key: "artificial-intelligence", label: "AI & Tech", icon: "🤖" },
    { key: "world-news", label: "World", icon: "🌍" },
    { key: "climate", label: "Climate", icon: "🌤" },
    { key: "sports", label: "Sports", icon: "🏏" },
    { key: "entertainment", label: "Entertainment", icon: "🎬" }
  ];

  const FALLBACK_BY_CAT = {
    Entertainment: "media-box--cinema",
    Technology: "media-box--tech",
    National: "media-box--crimson",
    Politics: "media-box--court",
    Science: "media-box--violet",
    Education: "media-box--pet",
    Automobiles: "media-box--auto",
    Economy: "media-box--money",
    Travel: "media-box--travel",
    Business: "media-box--bank",
    Sports: "media-box--gold",
    Climate: "media-box--travel",
    "World news": "media-box--cyber",
    "Artificial Intelligence": "media-box--tech"
  };

  const GLYPH_BY_CAT = {
    Education: "🎓",
    Politics: "🏛",
    Business: "💼",
    Economy: "📊",
    Science: "🚀",
    "Artificial Intelligence": "🤖",
    Technology: "💻",
    "World news": "🌍",
    Climate: "🌤",
    Sports: "🏏",
    Entertainment: "🎬"
  };

  const STORAGE_KEY = "dd-editors-pick-tab-v1";

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function mediaBlock(item, isLead) {
    const cls = FALLBACK_BY_CAT[item.category] || "media-box--tech";
    const glyph = GLYPH_BY_CAT[item.category] || "📰";
    return `
      <div class="ep-art ${isLead ? "ep-art--lead" : ""} media-box ${cls}">
        <span class="ep-art__glyph" aria-hidden="true">${glyph}</span>
        <span class="ep-art__label">${esc(item.category)}</span>
      </div>`;
  }

  function renderLeadCard(item) {
    return `
      <article class="editors-feature ep-swap" data-article-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Read ${esc(item.title)}">
        ${mediaBlock(item, true)}
        <div class="ep-card-body">
          <span class="badge ${esc(item.badgeClass || "badge--technology")}">${esc(item.category)}</span>
          <h3 class="ep-card-title">${esc(item.title)}</h3>
          ${item.excerpt ? `<p class="ep-card-excerpt">${esc(item.excerpt)}</p>` : ""}
          <div class="ep-card-meta">
            <span>${esc(item.date || "Dec 2026")} · ${esc(item.readTime || "3 min read")}</span>
            ${item.source ? `<span class="ep-source-tag">${esc(item.source)}</span>` : ""}
          </div>
        </div>
      </article>`;
  }

  function renderSmallCard(item) {
    return `
      <article class="vertical-card ep-swap" data-article-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Read ${esc(item.title)}">
        ${mediaBlock(item, false)}
        <div class="ep-card-body">
          <span class="badge ${esc(item.badgeClass || "badge--technology")}">${esc(item.category)}</span>
          <h3 class="ep-card-title">${esc(item.title)}</h3>
          ${item.excerpt ? `<p class="ep-card-excerpt">${esc(item.excerpt)}</p>` : ""}
        </div>
        <div class="ep-card-meta">
          <span>${esc(item.date || "Dec 2026")} · ${esc(item.readTime || "3 min read")}</span>
          ${item.source ? `<span class="ep-source-tag">${esc(item.source)}</span>` : ""}
        </div>
      </article>`;
  }

  function init() {
    const heading = document.getElementById("editors-pick-1");
    const row1 = document.getElementById("editorsRow1");
    const row2 = document.getElementById("editorsRow2");
    const row2Heading = document.getElementById("editors-pick-2");
    const sections = window.DD_SECTIONS;
    if (!heading || !row1 || !row2 || !sections) return;

    let origRow1Html = "";
    let origRow2Html = "";
    const origRow2HeadingHtml = row2Heading ? row2Heading.innerHTML : "";
    const captureOriginals = () => {
      if (!origRow1Html && row1.innerHTML.trim()) origRow1Html = row1.innerHTML;
      if (!origRow2Html && row2.innerHTML.trim()) origRow2Html = row2.innerHTML;
    };
    captureOriginals();
    const defaultCount =
      (window.DD_DATA?.ARTICLES?.editorsPickRow1?.length || 0) +
      (window.DD_DATA?.ARTICLES?.editorsPickRow2?.length || 0);

    const tabs = TAB_DEFS.filter((t) => t.key === "all" || (sections[t.key] && (sections[t.key].articles || []).length > 0));

    const tabBar = document.createElement("div");
    tabBar.className = "ep-tabs";
    tabBar.id = "editorsPickTabs";
    tabBar.setAttribute("role", "tablist");
    tabBar.setAttribute("aria-label", "Filter Editors Pick by topic");

    tabBar.innerHTML = tabs
      .map((t) => {
        const count = t.key === "all" ? defaultCount : sections[t.key].articles.length;
        return `
          <button type="button" class="ep-tab" role="tab" data-ep-tab="${t.key}" aria-selected="false" tabindex="-1">
            <span aria-hidden="true">${t.icon}</span>
            <span>${esc(t.label)}</span>
            <span class="ep-tab__count">${count}</span>
          </button>`;
      })
      .join("");

    const topicBar = document.createElement("div");
    topicBar.className = "ep-topic-bar";
    topicBar.id = "editorsTopicBar";
    topicBar.hidden = true;

    const liveWrap = document.createElement("div");
    liveWrap.className = "ep-live-wrap";
    liveWrap.id = "editorsLiveWrap";
    liveWrap.hidden = true;
    liveWrap.innerHTML = `
      <div class="ep-live-head">
        <span class="ep-live-title" id="editorsLiveTitle">● Live Topic News</span>
        <button type="button" class="deck-btn ep-live-refresh" id="editorsLiveRefreshBtn">↻ Refresh Live News</button>
      </div>
      <div id="editorsLiveMount"></div>`;

    heading.insertAdjacentElement("afterend", tabBar);
    tabBar.insertAdjacentElement("afterend", topicBar);
    row1.insertAdjacentElement("afterend", liveWrap);

    const liveMount = liveWrap.querySelector("#editorsLiveMount");
    const liveTitle = liveWrap.querySelector("#editorsLiveTitle");
    const liveRefreshBtn = liveWrap.querySelector("#editorsLiveRefreshBtn");
    const livePanels = new Map();
    let activeKey = "all";

    function loadLiveForTopic(slug, { force = false } = {}) {
      if (slug === "all") {
        liveWrap.hidden = true;
        return;
      }
      const sec = sections[slug];
      if (!sec) return;
      liveWrap.hidden = false;
      if (liveTitle) liveTitle.textContent = `● Live ${sec.name} News`;

      let panel = livePanels.get(slug);
      const isNew = !panel;
      if (isNew) {
        panel = document.createElement("div");
        panel.className = "gnews-sec-wrap";
        panel.dataset.epLiveSlug = slug;
        livePanels.set(slug, panel);
      }

      if (liveMount && liveMount.firstChild !== panel) {
        liveMount.innerHTML = "";
        liveMount.appendChild(panel);
      }

      if (isNew || force) {
        const trigger = () => {
          if (window.DD_GNEWS?.syncSectionLive) {
            window.DD_GNEWS.syncSectionLive(slug, panel);
          } else {
            panel.innerHTML = `<div class="gnews-loading">Live news feed is still loading… click Refresh in a moment.</div>`;
          }
        };
        if (window.DD_GNEWS?.syncSectionLive) trigger();
        else setTimeout(trigger, 250);
      }
    }

    liveRefreshBtn?.addEventListener("click", () => {
      if (activeKey !== "all") loadLiveForTopic(activeKey, { force: true });
    });

    function selectTab(key, { save = true, scrollIntoView = false } = {}) {
      const valid = tabs.some((t) => t.key === key) ? key : "all";
      activeKey = valid;
      if (save) {
        try { localStorage.setItem(STORAGE_KEY, valid); } catch (_) {}
      }

      tabBar.querySelectorAll("[data-ep-tab]").forEach((btn) => {
        const on = btn.dataset.epTab === valid;
        btn.setAttribute("aria-selected", String(on));
        btn.setAttribute("tabindex", on ? "0" : "-1");
        if (on && scrollIntoView) {
          btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });

      if (valid === "all") {
        topicBar.hidden = true;
        liveWrap.hidden = true;
        if (origRow1Html) row1.innerHTML = origRow1Html;
        if (origRow2Html) row2.innerHTML = origRow2Html;
        if (row2Heading) row2Heading.innerHTML = origRow2HeadingHtml;
        return;
      }

      /* Capture original All Picks markup lazily so we never overwrite with empty string */
      captureOriginals();

      const sec = sections[valid];
      const articles = sec.articles || [];
      const lead = articles.slice(0, 2);
      const rest = articles.slice(2);

      const deskLink =
        valid === "climate"
          ? `<a class="ep-topic-bar__cta" href="climate.html" target="_blank" rel="noopener noreferrer">Open Live Climate Observatory ↗</a>`
          : valid === "education"
            ? `<a class="ep-topic-bar__cta" href="#section/education">Open Student &amp; Exam Hub →</a>`
            : `<a class="ep-topic-bar__cta" href="#section/${esc(valid)}">Explore full ${esc(sec.name)} desk →</a>`;

      topicBar.hidden = false;
      topicBar.innerHTML = `
        <span class="ep-topic-bar__info">
          <strong>${esc(sec.name)} Picks:</strong>${esc(sec.tagline || "")}
        </span>
        ${deskLink}`;

      row1.innerHTML = lead.map(renderLeadCard).join("");
      row2.innerHTML = rest.map(renderSmallCard).join("");
      if (row2Heading) {
        row2Heading.innerHTML = `More in ${esc(sec.name)} <span class="section__heading-meta">${rest.length} Stories + Live Feed</span>`;
      }
      loadLiveForTopic(valid);
    }

    tabBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ep-tab]");
      if (btn) selectTab(btn.dataset.epTab, { scrollIntoView: true });
    });

    tabBar.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      const list = [...tabBar.querySelectorAll("[data-ep-tab]")];
      const idx = list.indexOf(document.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      let nextIdx = idx;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % list.length;
      if (e.key === "ArrowLeft") nextIdx = (idx - 1 + list.length) % list.length;
      if (e.key === "Home") nextIdx = 0;
      if (e.key === "End") nextIdx = list.length - 1;
      const next = list[nextIdx];
      next.focus();
      selectTab(next.dataset.epTab, { scrollIntoView: true });
    });

    /* Support Enter/Space keyboard open on topic cards */
    [row1, row2].forEach((row) => {
      row.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest("[data-article-id]");
        if (!card) return;
        e.preventDefault();
        card.click();
      });
    });

    /* Preserve default All Picks on load unless a valid non-all tab was saved */
    let initial = "all";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && tabs.some((t) => t.key === saved)) initial = saved;
    } catch (_) {}
    if (initial === "all") {
      tabBar.querySelectorAll("[data-ep-tab]").forEach((btn) => {
        const on = btn.dataset.epTab === "all";
        btn.setAttribute("aria-selected", String(on));
        btn.setAttribute("tabindex", on ? "0" : "-1");
      });
    } else {
      selectTab(initial, { save: false });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
