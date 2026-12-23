/* ==========================================================================
   Daily Dose — 2027 Interactive UI Engine (js/ui-2027.js)
   - Cursor-tracking Specular Spotlight (--mx / --my)
   - Tactile 3D Perspective Micro-Tilt (auto-off on touch / Reduce Motion)
   - Live Personalized Pulse & Instant Category Filter Ribbon
   - Hover Quick-Action "✦ AI" pill on hero & feature cards
   - Magnetic micro-pull on floating pills + gentle top-banner parallax
   - Live edition clock synced to user profile name from DD_SETTINGS
   ========================================================================== */

(() => {
  const isTouch = () => window.matchMedia?.("(pointer: coarse)").matches;
  const reduced = () =>
    document.documentElement.dataset.reduceMotion === "true" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const greetingForHour = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  /* 1. Inject 2027 Interactive Pulse & Filter Ribbon below the navbar */
  function initPulseRibbon() {
    const home = document.getElementById("homeEditionContainer");
    if (!home || document.getElementById("pulseRibbonWrap")) return;

    const profileName = window.DD_SETTINGS?.get?.()?.profile?.name || "Reader";
    const firstName =
      !profileName || profileName === "Daily Dose Reader" ? "Reader" : profileName.split(/\s+/)[0] || "Reader";

    const FILTERS = [
      { key: "All", label: "All Stories" },
      { key: "Entertainment", label: "Entertainment" },
      { key: "Artificial Intelligence", label: "AI & Tech" },
      { key: "Business", label: "Business" },
      { key: "Science", label: "Science" },
      { key: "Sports", label: "Sports" },
      { key: "Climate", label: "Climate" },
      { key: "World", label: "World" }
    ];

    const wrap = document.createElement("div");
    wrap.className = "container pulse-ribbon-wrap";
    wrap.id = "pulseRibbonWrap";
    wrap.innerHTML = `
      <div class="pulse-ribbon" role="region" aria-label="Live edition pulse and quick filter">
        <div class="pulse-greeting">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span id="pulseGreetingText">${greetingForHour()}, ${firstName}</span>
          <span class="pulse-greeting__clock" id="pulseLiveClock">--:--</span>
        </div>

        <div class="pulse-filters" role="group" aria-label="Quick topic filter">
          ${FILTERS.map(
            (f, i) =>
              `<button type="button" class="pulse-pill${i === 0 ? " is-active" : ""}" data-pulse-filter="${f.key}">${f.label}</button>`
          ).join("")}
        </div>

        <div class="pulse-actions">
          <span class="pulse-count" id="pulseMatchCount" hidden></span>
          <button type="button" class="pulse-action-btn pulse-action-btn--ai" id="pulseAiBtn" title="60-second AI briefing">
            ✦ Brief Me
          </button>
        </div>
      </div>
    `;

    home.prepend(wrap);

    /* Live clock updater */
    const updateClock = () => {
      const c = document.getElementById("pulseLiveClock");
      if (c) c.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const g = document.getElementById("pulseGreetingText");
      const rawName = window.DD_SETTINGS?.get?.()?.profile?.name || "Reader";
      const name =
        !rawName || rawName === "Daily Dose Reader" ? "Reader" : rawName.split(/\s+/)[0] || "Reader";
      if (g) g.textContent = `${greetingForHour()}, ${name}`;
    };
    updateClock();
    setInterval(updateClock, 30000);

    /* Quick actions */
    document.getElementById("pulseAiBtn")?.addEventListener("click", () => {
      window.DD_GEMINI?.open?.();
      setTimeout(() => {
        const chip = document.querySelector('[data-gprompt*="60-second"]');
        chip?.click();
      }, 120);
    });

    /* Interactive live card filter (highlights matches & smoothly dims others) */
    const matchCount = document.getElementById("pulseMatchCount");
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pulse-filter]");
      if (!btn) return;
      const filter = btn.dataset.pulseFilter;
      wrap.querySelectorAll(".pulse-pill").forEach((b) => b.classList.toggle("is-active", b === btn));

      const cards = document.querySelectorAll(
        "#homeEditionContainer [data-article-id], #homeEditionContainer .category-card"
      );
      let matched = 0;

      cards.forEach((card) => {
        card.classList.remove("dd-filter-dim", "dd-filter-match");
        if (filter === "All") return;

        const hay = `${card.dataset.category || ""} ${card.dataset.categoryJump || ""} ${card.textContent || ""}`.toLowerCase();
        const hit =
          filter === "Artificial Intelligence"
            ? /(ai|artificial|robot|tech|tesla|nvidia|cyber|agentic|turboquant)/i.test(hay)
            : filter === "World"
              ? /(world|ukraine|spain|global|eu|us|india|diploma|trade|gulf)/i.test(hay)
              : hay.includes(filter.toLowerCase());

        if (hit) {
          card.classList.add("dd-filter-match");
          matched++;
        } else {
          card.classList.add("dd-filter-dim");
        }
      });

      if (matchCount) {
        if (filter === "All") {
          matchCount.hidden = true;
        } else {
          matchCount.hidden = false;
          matchCount.textContent = `${matched} match${matched === 1 ? "" : "es"}`;
        }
      }
    });
  }

  /* 2. Tag interactive cards for spotlight & add Quick AI Summarize pills */
  function decorateCards() {
    const spotSel =
      ".hero-card, .editors-feature, .vertical-card, .dark-card, .dark-small-card, .weather-card, .category-card, .cinema-deck";
    document.querySelectorAll(spotSel).forEach((el) => {
      el.classList.add("spot-card");
    });

    /* Add floating "✦ Summarize" quick-action pill on hero & featured cards */
    document.querySelectorAll(".hero-card--lead, .editors-feature").forEach((card) => {
      if (card.querySelector(".card-quick-bar")) return;
      const bar = document.createElement("div");
      bar.className = "card-quick-bar";
      bar.innerHTML = `<button type="button" class="card-quick-btn" data-quick-ai title="Summarize this story with AI">✦ Summarize</button>`;
      card.appendChild(bar);
    });
  }

  /* 3. Delegated Cursor-Tracking Spotlight & Tactile 3D Micro-Tilt */
  function initPointerFX() {
    let activeCard = null;
    let rafId = 0;
    let lastEvent = null;

    const resetCard = (el) => {
      if (!el) return;
      el.style.transform = "";
    };

    document.addEventListener(
      "pointermove",
      (e) => {
        if (isTouch() || reduced()) return;
        lastEvent = e;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const ev = lastEvent;
          const card = ev?.target?.closest?.(".spot-card");
          if (activeCard && activeCard !== card) resetCard(activeCard);
          activeCard = card || null;
          if (!card) return;

          const r = card.getBoundingClientRect();
          const x = ev.clientX - r.left;
          const y = ev.clientY - r.top;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);

          /* Subtle 3D tilt only on medium/compact visual cards (not giant cinema deck) */
          if (card.matches(".hero-card, .editors-feature, .vertical-card, .dark-card, .category-card")) {
            const rx = ((y / r.height) - 0.5) * -4.2;
            const ry = ((x / r.width) - 0.5) * 4.2;
            card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
          }
        });
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => resetCard(activeCard));

    /* Quick AI Summarize button click handler (stops card click bubbling) */
    document.addEventListener("click", (e) => {
      const qBtn = e.target.closest("[data-quick-ai]");
      if (!qBtn) return;
      e.stopPropagation();
      e.preventDefault();
      const card = qBtn.closest("[data-article-id]");
      const id = card?.dataset.articleId;
      const all = window.DD_DATA?.ALL_ARTICLES || [];
      const article = all.find((a) => a.id === id);
      if (article && window.DD_GEMINI?.summarizeArticle) {
        window.DD_GEMINI.summarizeArticle(article);
      } else {
        window.DD_GEMINI?.open?.();
      }
    });
  }

  /* 4. Magnetic micro-pull on primary floating buttons */
  function initMagneticButtons() {
    if (isTouch()) return;
    document.querySelectorAll(".gemini-fab, .nav-btn--gemini").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        if (reduced()) return;
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 5. Gentle top-banner scroll parallax */
  function initScrollParallax() {
    const bannerImg = document.querySelector(".top-banner__img");
    if (!bannerImg) return;
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (reduced() || ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const y = Math.min(280, window.scrollY);
          bannerImg.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0) scale(${(1 + y * 0.0003).toFixed(4)})`;
        });
      },
      { passive: true }
    );
  }

  /* 6. Tactile click ripple on pill controls */
  function initRipples() {
    document.addEventListener("pointerdown", (e) => {
      if (reduced()) return;
      const target = e.target.closest(".pulse-pill, .pulse-action-btn, .c-btn--primary, .set-btn-primary");
      if (!target) return;
      target.classList.add("dd-ripple");
      const r = target.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement("span");
      dot.className = "dd-ripple-dot";
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      target.appendChild(dot);
      setTimeout(() => dot.remove(), 580);
    });
  }

  function boot() {
    initPulseRibbon();
    decorateCards();
    initPointerFX();
    initMagneticButtons();
    initScrollParallax();
    initRipples();

    /* Re-decorate cards added later by Google News live hydration */
    setTimeout(decorateCards, 900);
    setTimeout(decorateCards, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
