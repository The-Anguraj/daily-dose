/* ==========================================================================
   Daily Dose — Cinematic Trending Opening Intro (js/trending-intro.js)
   Automatically detects the #1 trending story (e.g., Avengers: Doomsday) and
   plays an epic full-screen animated premiere takeover (~4.8s) with vortex
   particles, crackling energy arcs & kinetic title slam before landing
   smoothly on the Daily Dose front page.
   ========================================================================== */

(() => {
  const SESSION_KEY = "dd-trending-intro-played-v1";
  const DURATION_MS = 4800;

  let overlay = null;
  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let closeTimer = 0;
  let tickTimer = 0;
  let w = 0;
  let h = 0;
  let particles = [];
  let arcs = [];
  let activeTheme = "doomsday";
  let activeArticle = null;

  const THEME_PALETTES = {
    doomsday: { main: "#10b981", light: "#6ee7b7", core: "#d1fae5", glow: "rgba(16,185,129,0.9)" },
    space: { main: "#38bdf8", light: "#bae6fd", core: "#e0f2fe", glow: "rgba(56,189,248,0.9)" },
    ai: { main: "#a855f7", light: "#f0abfc", core: "#fae8ff", glow: "rgba(168,85,247,0.9)" },
    sports: { main: "#f59e0b", light: "#fde68a", core: "#fef3c7", glow: "rgba(245,158,11,0.9)" },
    breaking: { main: "#ef4444", light: "#fca5a5", core: "#fee2e2", glow: "rgba(239,68,68,0.9)" }
  };

  function pickTrendingIntro() {
    const entArticles = window.DD_SECTIONS?.entertainment?.articles || [];
    const all = [
      ...entArticles,
      ...(window.DD_DATA?.ALL_ARTICLES || [])
    ];

    /* Prioritize blockbuster Doomsday story if present in the edition */
    const doomsday = all.find((a) => /doomsday/i.test(a?.title || ""));
    if (doomsday) {
      return {
        theme: "doomsday",
        kicker: "TRENDING #1 · BOX OFFICE EVENT",
        eyebrow: "AVENGERS",
        bigTitle: "DOOMSDAY",
        headline: doomsday.title,
        stat: "₹43 CR HINDI OPENING · ₹250+ CR ADVANCE BUZZ",
        poster: "assets/images/doomsday-poster.jpg",
        article: doomsday
      };
    }

    /* Smart fallback for any other #1 trending story */
    const lead = window.DD_DATA?.ARTICLES?.heroLead || all[0];
    const t = lead?.title || "Today's Top Story";
    const theme = /(isro|nasa|space|rocket|moon|mars)/i.test(t)
      ? "space"
      : /(ai|gemini|robot|nvidia|tech)/i.test(t)
        ? "ai"
        : /(cricket|ipl|cup|match|sport)/i.test(t)
          ? "sports"
          : "breaking";

    return {
      theme,
      kicker: `TRENDING #1 · ${String(lead?.category || "TOP STORY").toUpperCase()}`,
      eyebrow: "DAILY DOSE PREMIERE",
      bigTitle: theme === "space" ? "LIFTOFF" : theme === "ai" ? "FUTURE AI" : theme === "sports" ? "GAME ON" : "BREAKING",
      headline: t,
      stat: `${lead?.date || "LIVE EDITION"} · ${lead?.readTime || "4 min read"}`,
      article: lead || null
    };
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedVortex() {
    particles = [];
    arcs = [];
    for (let i = 0; i < 120; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 60 + Math.random() * Math.max(w, h) * 0.62,
        speed: (0.4 + Math.random() * 1.1) * (Math.random() > 0.2 ? 1 : -1),
        radialDrift: -18 - Math.random() * 44,
        size: 1.5 + Math.random() * 3.4,
        alpha: 0.28 + Math.random() * 0.72
      });
    }
  }

  function spawnArc(pal) {
    const cx = w / 2;
    const cy = h / 2;
    const a = Math.random() * Math.PI * 2;
    const r0 = 70 + Math.random() * 90;
    const r1 = r0 + 140 + Math.random() * 210;
    const segs = [];
    let x = cx + Math.cos(a) * r0;
    let y = cy + Math.sin(a) * r0;
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      const r = r0 + (r1 - r0) * f;
      const ja = a + (Math.random() - 0.5) * 0.24;
      const nx = cx + Math.cos(ja) * r;
      const ny = cy + Math.sin(ja) * r;
      segs.push([x, y, nx, ny]);
      x = nx;
      y = ny;
    }
    arcs.push({ segs, life: 0.35, maxLife: 0.35, color: pal.light });
  }

  function draw(ts, last = { t: 0 }) {
    if (!overlay || !ctx) return;
    if (!last.t) last.t = ts;
    const dt = Math.min(0.05, Math.max(0.004, (ts - last.t) / 1000));
    last.t = ts;

    const pal = THEME_PALETTES[activeTheme] || THEME_PALETTES.doomsday;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    /* Swirling portal glow */
    const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.max(w, h) * 0.45);
    g.addColorStop(0, "rgba(255,255,255,0.12)");
    g.addColorStop(0.22, pal.glow.replace("0.9", "0.26"));
    g.addColorStop(0.55, pal.glow.replace("0.9", "0.08"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    /* Vortex embers spiraling inward */
    for (const p of particles) {
      p.angle += p.speed * dt;
      p.radius += p.radialDrift * dt;
      if (p.radius < 22) {
        p.radius = Math.max(w, h) * (0.45 + Math.random() * 0.25);
        p.angle = Math.random() * Math.PI * 2;
      }
      const x = cx + Math.cos(p.angle) * p.radius;
      const y = cy + Math.sin(p.angle) * (p.radius * 0.72);
      ctx.fillStyle = p.size > 3.2 ? pal.core : pal.main;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* Crackling Doom energy arcs */
    if (Math.random() < 0.085 && arcs.length < 5) spawnArc(pal);
    for (let i = arcs.length - 1; i >= 0; i--) {
      const arc = arcs[i];
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.strokeStyle = arc.color;
      ctx.shadowColor = pal.main;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2;
      ctx.globalAlpha = a;
      ctx.beginPath();
      for (const [x1, y1, x2, y2] of arc.segs) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.restore();
      arc.life -= dt;
      if (arc.life <= 0) arcs.splice(i, 1);
    }

    rafId = requestAnimationFrame((nt) => draw(nt, last));
  }

  function closeIntro(openStory = false) {
    if (!overlay) return;
    clearTimeout(closeTimer);
    clearInterval(tickTimer);
    const el = overlay;
    overlay = null;
    el.classList.add("is-leaving");
    document.body.style.overflow = "";

    setTimeout(() => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      el.remove();
      window.removeEventListener("resize", resize);
      if (openStory && activeArticle && window.DD_OPEN_ARTICLE) {
        window.DD_OPEN_ARTICLE(activeArticle);
      }
    }, 660);
  }

  function play(forceTheme = null) {
    if (overlay) return;
    const cfg = pickTrendingIntro();
    activeTheme = forceTheme || cfg.theme;
    activeArticle = cfg.article;

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (_) {}

    overlay = document.createElement("div");
    overlay.className = "dd-intro";
    overlay.id = "ddTrendingIntro";
    overlay.dataset.theme = activeTheme;
    overlay.style.setProperty("--intro-dur", `${DURATION_MS / 1000}s`);
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", `Trending spotlight: ${cfg.bigTitle}`);

    const posterSrc = cfg.poster || activeArticle?.image || "";
    const hasPoster = Boolean(posterSrc);

    overlay.innerHTML = `
      ${hasPoster ? `<div class="dd-intro__backdrop-art" style="background-image:url('${posterSrc}')" aria-hidden="true"></div>` : ""}
      <canvas class="dd-intro__canvas" id="ddIntroCanvas" aria-hidden="true"></canvas>
      <div class="dd-intro__ring" aria-hidden="true"></div>
      <div class="dd-intro__ring dd-intro__ring--2" aria-hidden="true"></div>
      <button type="button" class="dd-intro__top-skip" id="ddIntroTopSkip">Skip ›</button>
      <div class="dd-intro__content">
        ${
          hasPoster
            ? `<div class="dd-intro__split">
                <div class="dd-intro__poster-frame">
                  <img src="${posterSrc}" alt="${cfg.bigTitle} official poster" />
                </div>
                <div class="dd-intro__copy">
                  <span class="dd-intro__brand dd-mini-brand"><img src="assets/images/favicon.svg" width="28" height="28" alt="" /><span>Daily Dose</span></span>
                  <span class="dd-intro__kicker"><span class="dot" aria-hidden="true"></span>${cfg.kicker}</span>
                  <span class="dd-intro__eyebrow">${cfg.eyebrow}</span>
                  <h1 class="dd-intro__title">${cfg.bigTitle}</h1>
                  <p class="dd-intro__headline">${cfg.headline}</p>
                  <span class="dd-intro__stat">${cfg.stat}</span>
                  <div class="dd-intro__actions">
                    <button type="button" class="dd-intro__btn-primary" id="ddIntroReadBtn">Read Full Story →</button>
                    <button type="button" class="dd-intro__btn-skip" id="ddIntroSkipBtn">Enter Daily Dose ›</button>
                  </div>
                </div>
              </div>`
            : `<span class="dd-intro__brand dd-mini-brand"><img src="assets/images/favicon.svg" width="28" height="28" alt="" /><span>Daily Dose</span></span>
              <span class="dd-intro__kicker"><span class="dot" aria-hidden="true"></span>${cfg.kicker}</span>
              <span class="dd-intro__eyebrow">${cfg.eyebrow}</span>
              <h1 class="dd-intro__title">${cfg.bigTitle}</h1>
              <p class="dd-intro__headline">${cfg.headline}</p>
              <span class="dd-intro__stat">${cfg.stat}</span>
              <div class="dd-intro__actions">
                <button type="button" class="dd-intro__btn-primary" id="ddIntroReadBtn">Read Full Story →</button>
                <button type="button" class="dd-intro__btn-skip" id="ddIntroSkipBtn">Enter Daily Dose ›</button>
              </div>`
        }
      </div>
      <span class="dd-intro__countdown" id="ddIntroCountdown">Landing in 5s</span>
      <div class="dd-intro__progress"><div class="dd-intro__progress-fill"></div></div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    canvas = overlay.querySelector("#ddIntroCanvas");
    ctx = canvas.getContext("2d");
    resize();
    seedVortex();
    window.addEventListener("resize", resize, { passive: true });
    rafId = requestAnimationFrame((ts) => draw(ts, { t: 0 }));

    let rem = Math.ceil(DURATION_MS / 1000);
    const cdEl = overlay.querySelector("#ddIntroCountdown");
    tickTimer = setInterval(() => {
      rem = Math.max(0, rem - 1);
      if (cdEl) cdEl.textContent = rem > 0 ? `Landing in ${rem}s` : "Opening news…";
    }, 1000);

    overlay.querySelector("#ddIntroTopSkip")?.addEventListener("click", () => closeIntro(false));
    overlay.querySelector("#ddIntroSkipBtn")?.addEventListener("click", () => closeIntro(false));
    overlay.querySelector("#ddIntroReadBtn")?.addEventListener("click", () => closeIntro(true));

    const onKey = (e) => {
      if (e.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        closeIntro(false);
      }
    };
    document.addEventListener("keydown", onKey);

    closeTimer = setTimeout(() => {
      document.removeEventListener("keydown", onKey);
      closeIntro(false);
    }, DURATION_MS);
  }

  /* Add sleek replay button inside the Pulse Ribbon so user can replay anytime */
  function addReplayButton() {
    const actions = document.querySelector(".pulse-actions");
    if (!actions || document.getElementById("pulseIntroBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "pulseIntroBtn";
    btn.className = "pulse-action-btn pulse-action-btn--intro";
    btn.title = "Replay today's Trending Intro animation (Doomsday)";
    btn.textContent = "▶ Intro";
    btn.addEventListener("click", () => play());
    actions.prepend(btn);
  }

  function boot() {
    addReplayButton();
    setTimeout(addReplayButton, 900);

    window.DD_INTRO = {
      play,
      close: () => closeIntro(false)
    };

    /* Auto-play once per browser tab session on opening the site */
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (_) {}
    /* Education has its own opening (js/kalam-intro.js); links to one story or the dashboard open straight away */
    if (!alreadyPlayed && !/^#(section\/education|article\/|dashboard)/.test(location.hash)) {
      play();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
