/* ==========================================================================
   Daily Dose — Site Settings Hub (js/settings.js)
   6 live, localStorage-persisted settings sections:
   1. Profile       — Name, email, avatar color, home city, edition, bio
   2. Subscription  — Plan comparison, monthly/annual toggle, demo switch
   3. Voice & Audio — Real system TTS voice picker, rate, pitch, volume,
                      voice-recognition language, live Test Voice preview
   4. Appearance    — Light/Dark theme, accent color swatches, font size,
                      reading font family, reduce motion
   5. Feed & Alerts — Breaking ticker, floating Gemini pill, density, topics
   6. Data & Privacy— Storage counts, export JSON backup, clear/reset actions
   ========================================================================== */

(() => {
  const STORAGE_KEY = "dd-site-settings-v1";

  const DEFAULTS = {
    profile: {
      name: "Daily Dose Reader",
      email: "reader@dailydose.news",
      city: "Chennai",
      edition: "India (en-IN)",
      role: "News Enthusiast",
      avatarColor: "#1d4ed8"
    },
    subscription: {
      plan: "free", // "free" | "pro" | "all-access"
      cycle: "monthly", // "monthly" | "annual"
      digestEmail: true,
      breakingAlerts: true
    },
    voice: {
      voiceName: "",
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      lang: "en-IN",
      autoRead: false
    },
    appearance: {
      accent: "#1d4ed8",
      fontSize: "md", // "sm" | "md" | "lg" | "xl"
      readingFont: "sans", // "sans" | "serif"
      reduceMotion: false
    },
    feed: {
      showTicker: true,
      showGeminiFab: true,
      compactMode: false,
      autoRefreshNews: true,
      topics: ["Politics", "Entertainment", "Science", "Business", "Artificial Intelligence", "Climate"]
    }
  };

  const PLANS = [
    {
      id: "free",
      name: "Free Reader",
      monthly: 0,
      annual: 0,
      tag: "Starter",
      perks: [
        "Unlimited front-page & 9 desk stories",
        "Smart Live Chatbot (Wikipedia + Weather + Google News)",
        "Audio briefing & bookmark reading list"
      ]
    },
    {
      id: "pro",
      name: "Daily Dose Pro",
      monthly: 149,
      annual: 119,
      tag: "Most Popular",
      perks: [
        "Ad-free broadsheet & clean E-Paper PDF mode",
        "Morning & evening curated AI news digests",
        "Priority custom voice presets & unlimited saved lists"
      ]
    },
    {
      id: "all-access",
      name: "All-Access Newsroom",
      monthly: 299,
      annual: 239,
      tag: "Full Suite",
      perks: [
        "Everything in Pro + full edition archive",
        "Climate Observatory deep historical reports",
        "Up to 4 family reader profiles"
      ]
    }
  ];

  const ACCENTS = [
    { label: "Editorial Blue", value: "#1d4ed8" },
    { label: "Crimson Press", value: "#dc2626" },
    { label: "Emerald Climate", value: "#059669" },
    { label: "Royal Indigo", value: "#6d28d9" },
    { label: "Amber Gold", value: "#d97706" }
  ];

  const AVATAR_COLORS = ["#1d4ed8", "#7c3aed", "#dc2626", "#059669", "#0ea5e9", "#d97706"];

  const ALL_TOPICS = [
    "Politics",
    "Education",
    "Entertainment",
    "Science",
    "Business",
    "Sports",
    "World News",
    "Climate",
    "Artificial Intelligence"
  ];

  const mergeDeep = (base, extra) => {
    const out = { ...base };
    for (const k of Object.keys(base)) {
      if (extra && typeof extra[k] === "object" && !Array.isArray(extra[k]) && base[k] && typeof base[k] === "object") {
        out[k] = mergeDeep(base[k], extra[k]);
      } else if (extra && extra[k] !== undefined) {
        out[k] = extra[k];
      }
    }
    return out;
  };

  const loadSettings = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return mergeDeep(DEFAULTS, saved);
    } catch (_) {
      return structuredClone(DEFAULTS);
    }
  };

  let settings = loadSettings();

  const saveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  };

  const el = (id) => document.getElementById(id);

  const initials = (name = "DD") =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "DD";

  const notify = (msg) => {
    const toast = el("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(window.__ddToastTimer);
    window.__ddToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  /* Apply live visual/behavior settings immediately to DOM */
  let lastProfileCity = null;
  function applyAll() {
    const root = document.documentElement;
    const { appearance, feed, profile, subscription } = settings;

    /* Accent color */
    root.style.setProperty("--user-accent", appearance.accent);
    /* --text-accent comes from tokens.css so it can follow light/dark mode */
    root.style.removeProperty("--text-accent");
    if (appearance.accent && appearance.accent !== DEFAULTS.appearance.accent) root.dataset.accent = "custom";
    else delete root.dataset.accent;

    /* Font scale */
    const scaleMap = { sm: "0.94", md: "1", lg: "1.08", xl: "1.16" };
    root.style.setProperty("--user-font-scale", scaleMap[appearance.fontSize] || "1");
    root.dataset.fontScale = appearance.fontSize;
    root.dataset.readingFont = appearance.readingFont;
    root.dataset.reduceMotion = String(Boolean(appearance.reduceMotion));
    root.dataset.compactMode = String(Boolean(feed.compactMode));

    /* Breaking news ticker visibility */
    const subbar = document.querySelector(".subbar");
    if (subbar) subbar.hidden = !feed.showTicker;

    /* Floating Ask Gemini pill */
    const fab = el("geminiFabBtn");
    if (fab) fab.hidden = !feed.showGeminiFab;

    /* Sync home city with weather widget only when the profile city really changes,
       so a city picked in the weather widget survives reloads and other settings edits */
    const citySel = el("weatherCitySelect");
    let pickedCity = null;
    try { pickedCity = localStorage.getItem("dd-city"); } catch (_) {}
    const cityChanged = lastProfileCity === null ? !pickedCity : lastProfileCity !== profile.city;
    lastProfileCity = profile.city;
    if (cityChanged && citySel && [...citySel.options].some((o) => o.value === profile.city)) {
      if (citySel.value !== profile.city) {
        citySel.value = profile.city;
        citySel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    const subCity = el("subbarCityLabel");
    if (cityChanged && subCity && profile.city) subCity.textContent = profile.city;

    /* Update nav Settings button badge / avatar initial */
    const badge = el("navPlanBadge");
    if (badge) {
      if (subscription.plan === "free") {
        badge.hidden = true;
      } else {
        badge.hidden = false;
        badge.textContent = subscription.plan === "pro" ? "PRO" : "ALL";
      }
    }
  }

  /* Global TTS helper honoring Voice & Audio settings */
  function speak(text) {
    if (!("speechSynthesis" in window)) {
      notify("Speech synthesis not supported in this browser");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text || "").replace(/\*\*|\*/g, ""));
    const voices = window.speechSynthesis.getVoices();
    if (settings.voice.voiceName) {
      const match = voices.find((v) => v.name === settings.voice.voiceName);
      if (match) utter.voice = match;
    }
    utter.lang = settings.voice.lang || "en-IN";
    utter.rate = Number(settings.voice.rate) || 1;
    utter.pitch = Number(settings.voice.pitch) || 1;
    utter.volume = settings.voice.volume !== undefined ? Number(settings.voice.volume) : 1;
    window.speechSynthesis.speak(utter);
  }

  function countJSONArray(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v.length : 0;
    } catch (_) {
      return 0;
    }
  }

  /* Render voice dropdown with real browser voices */
  function populateVoices() {
    const sel = el("setVoiceSelect");
    if (!sel || !("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      sel.innerHTML = `<option value="">System Default Voice</option>`;
      return;
    }
    const sorted = [...voices].sort((a, b) => {
      const aEn = a.lang.startsWith("en") ? 0 : 1;
      const bEn = b.lang.startsWith("en") ? 0 : 1;
      return aEn - bEn || a.name.localeCompare(b.name);
    });
    sel.innerHTML =
      `<option value="">System Default Voice</option>` +
      sorted
        .map(
          (v) =>
            `<option value="${v.name.replace(/"/g, "&quot;")}"${
              settings.voice.voiceName === v.name ? " selected" : ""
            }>${v.name} (${v.lang})</option>`
        )
        .join("");
  }

  function renderPlanCards() {
    const wrap = el("setPlansGrid");
    if (!wrap) return;
    const annual = settings.subscription.cycle === "annual";
    wrap.innerHTML = PLANS.map((p) => {
      const price = annual ? p.annual : p.monthly;
      const active = settings.subscription.plan === p.id;
      return `
        <div class="set-plan-card${active ? " is-active" : ""}">
          <div class="set-plan-card__head">
            <span class="set-plan-card__name">${p.name}</span>
            <span class="set-plan-card__tag">${active ? "Current" : p.tag}</span>
          </div>
          <div class="set-plan-card__price">
            <strong>₹${price}</strong><span>${price === 0 ? "forever" : "/mo" + (annual ? " billed yearly" : "")}</span>
          </div>
          <ul class="set-plan-card__perks">
            ${p.perks.map((k) => `<li>✓ ${k}</li>`).join("")}
          </ul>
          <button type="button" class="set-plan-card__btn" data-select-plan="${p.id}"${active ? " disabled" : ""}>
            ${active ? "Active Plan" : price === 0 ? "Switch to Free" : `Switch to ${p.name.replace("Daily Dose ", "")}`}
          </button>
        </div>
      `;
    }).join("");

    const cur = PLANS.find((p) => p.id === settings.subscription.plan) || PLANS[0];
    if (el("setCurrentPlanName")) el("setCurrentPlanName").textContent = cur.name;
    if (el("setCurrentPlanMeta")) {
      el("setCurrentPlanMeta").textContent =
        cur.id === "free"
          ? "Free tier · Upgrade anytime in preview mode"
          : `${annual ? "Annual" : "Monthly"} billing preview · Local demo only (no card charged)`;
    }
  }

  function renderTopics() {
    const wrap = el("setTopicsGrid");
    if (!wrap) return;
    wrap.innerHTML = ALL_TOPICS.map((t) => {
      const on = settings.feed.topics.includes(t);
      return `<button type="button" class="set-topic-pill${on ? " is-on" : ""}" data-topic="${t}" aria-pressed="${on}">${on ? "✓ " : ""}${t}</button>`;
    }).join("");
  }

  function renderStorageStats() {
    if (el("statBookmarks")) el("statBookmarks").textContent = String(countJSONArray("dd-bookmarks"));
    if (el("statWatchLater")) el("statWatchLater").textContent = String(countJSONArray("dd-watch-later"));
    if (el("statChatMsgs")) el("statChatMsgs").textContent = String(countJSONArray("dd-gemini-history-v2"));
  }

  function syncFormValues() {
    /* Profile */
    if (el("setAvatarPreview")) {
      el("setAvatarPreview").textContent = initials(settings.profile.name);
      el("setAvatarPreview").style.background = settings.profile.avatarColor;
    }
    if (el("setMiniAvatar")) {
      el("setMiniAvatar").textContent = initials(settings.profile.name);
      el("setMiniAvatar").style.background = settings.profile.avatarColor;
    }
    if (el("setMiniName")) el("setMiniName").textContent = settings.profile.name;
    if (el("setMiniPlan")) {
      const curP = PLANS.find((p) => p.id === settings.subscription.plan) || PLANS[0];
      el("setMiniPlan").textContent = curP.name;
    }
    if (el("setProfileName")) el("setProfileName").value = settings.profile.name;
    if (el("setProfileEmail")) el("setProfileEmail").value = settings.profile.email;
    if (el("setProfileCity")) el("setProfileCity").value = settings.profile.city;
    if (el("setProfileEdition")) el("setProfileEdition").value = settings.profile.edition;
    if (el("setProfileRole")) el("setProfileRole").value = settings.profile.role;

    const avWrap = el("setAvatarColors");
    if (avWrap) {
      avWrap.innerHTML = AVATAR_COLORS.map(
        (c) =>
          `<button type="button" class="set-swatch${settings.profile.avatarColor === c ? " is-active" : ""}" data-avatar-color="${c}" style="background:${c}" aria-label="Avatar color ${c}"></button>`
      ).join("");
    }

    /* Subscription */
    if (el("setCycleMonthly")) el("setCycleMonthly").classList.toggle("is-active", settings.subscription.cycle === "monthly");
    if (el("setCycleAnnual")) el("setCycleAnnual").classList.toggle("is-active", settings.subscription.cycle === "annual");
    if (el("setDigestEmail")) el("setDigestEmail").checked = settings.subscription.digestEmail;
    if (el("setBreakingAlerts")) el("setBreakingAlerts").checked = settings.subscription.breakingAlerts;
    renderPlanCards();

    /* Voice & Audio */
    populateVoices();
    if (el("setVoiceRate")) el("setVoiceRate").value = String(settings.voice.rate);
    if (el("setVoiceRateVal")) el("setVoiceRateVal").textContent = `${Number(settings.voice.rate).toFixed(1)}×`;
    if (el("setVoicePitch")) el("setVoicePitch").value = String(settings.voice.pitch);
    if (el("setVoicePitchVal")) el("setVoicePitchVal").textContent = Number(settings.voice.pitch).toFixed(1);
    if (el("setVoiceVolume")) el("setVoiceVolume").value = String(settings.voice.volume);
    if (el("setVoiceVolumeVal")) el("setVoiceVolumeVal").textContent = `${Math.round(Number(settings.voice.volume) * 100)}%`;
    if (el("setVoiceLang")) el("setVoiceLang").value = settings.voice.lang;
    if (el("setVoiceAutoRead")) el("setVoiceAutoRead").checked = settings.voice.autoRead;

    /* Appearance */
    const isDark = document.documentElement.dataset.theme === "dark";
    if (el("setThemeLight")) el("setThemeLight").classList.toggle("is-active", !isDark);
    if (el("setThemeDark")) el("setThemeDark").classList.toggle("is-active", isDark);
    if (el("setFontSize")) el("setFontSize").value = settings.appearance.fontSize;
    if (el("setReadingFont")) el("setReadingFont").value = settings.appearance.readingFont;
    if (el("setReduceMotion")) el("setReduceMotion").checked = settings.appearance.reduceMotion;

    const previewEl = el("setTypePreviewText");
    if (previewEl) {
      const sizeMap = { sm: "0.86rem", md: "0.95rem", lg: "1.06rem", xl: "1.16rem" };
      previewEl.style.fontSize = sizeMap[settings.appearance.fontSize] || "0.95rem";
      previewEl.style.fontFamily =
        settings.appearance.readingFont === "serif" ? "var(--font-serif)" : "var(--font-sans)";
    }

    const acWrap = el("setAccentSwatches");
    if (acWrap) {
      acWrap.innerHTML = ACCENTS.map(
        (a) =>
          `<button type="button" class="set-swatch${settings.appearance.accent === a.value ? " is-active" : ""}" data-accent="${a.value}" style="background:${a.value}" title="${a.label}" aria-label="${a.label}"></button>`
      ).join("");
    }

    /* Feed */
    if (el("setShowTicker")) el("setShowTicker").checked = settings.feed.showTicker;
    if (el("setShowGeminiFab")) el("setShowGeminiFab").checked = settings.feed.showGeminiFab;
    if (el("setCompactMode")) el("setCompactMode").checked = settings.feed.compactMode;
    if (el("setAutoRefreshNews")) el("setAutoRefreshNews").checked = settings.feed.autoRefreshNews;
    renderTopics();

    /* Privacy stats */
    renderStorageStats();
  }

  function switchTab(tabId) {
    const TAB_LABELS = {
      profile: "Profile & Edition",
      subscription: "Subscription & Billing",
      voice: "Voice & Audio",
      appearance: "Appearance & Reading",
      feed: "Feed & Notifications",
      privacy: "Data & Privacy"
    };
    document.querySelectorAll("[data-set-tab]").forEach((btn) => {
      const on = btn.dataset.setTab === tabId;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
    document.querySelectorAll("[data-set-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.setPanel !== tabId;
    });
    if (el("setBreadcrumbLabel")) el("setBreadcrumbLabel").textContent = TAB_LABELS[tabId] || "Preferences";
    if (tabId === "privacy") renderStorageStats();
    if (tabId === "voice") populateVoices();
  }

  function open(tab = "profile") {
    const dlg = el("settingsDialog");
    if (!dlg) return;
    syncFormValues();
    switchTab(tab);
    if (!dlg.open) dlg.showModal();
  }

  function close() {
    el("settingsDialog")?.close();
  }

  function exportAllData() {
    const bundle = {
      exportedAt: new Date().toISOString(),
      settings,
      bookmarks: JSON.parse(localStorage.getItem("dd-bookmarks") || "[]"),
      watchLater: JSON.parse(localStorage.getItem("dd-watch-later") || "[]"),
      chatHistory: JSON.parse(localStorage.getItem("dd-gemini-history-v2") || "[]")
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daily-dose-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    notify("Exported settings & saved data");
  }

  function init() {
    const dlg = el("settingsDialog");
    if (!dlg) return;

    applyAll();

    if ("speechSynthesis" in window) {
      populateVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", populateVoices);
    }

    el("settingsOpenBtn")?.addEventListener("click", () => open("profile"));
    el("footerSettingsLink")?.addEventListener("click", (e) => {
      e.preventDefault();
      open("profile");
    });
    el("settingsCloseBtn")?.addEventListener("click", close);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) close();
    });

    /* Tab switching */
    dlg.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-set-tab]");
      if (tabBtn) {
        switchTab(tabBtn.dataset.setTab);
        return;
      }

      const avBtn = e.target.closest("[data-avatar-color]");
      if (avBtn) {
        settings.profile.avatarColor = avBtn.dataset.avatarColor;
        saveSettings();
        syncFormValues();
        return;
      }

      const planBtn = e.target.closest("[data-select-plan]");
      if (planBtn) {
        settings.subscription.plan = planBtn.dataset.selectPlan;
        saveSettings();
        applyAll();
        renderPlanCards();
        notify(`Switched to ${PLANS.find((p) => p.id === settings.subscription.plan)?.name} (preview mode)`);
        return;
      }

      const acBtn = e.target.closest("[data-accent]");
      if (acBtn) {
        settings.appearance.accent = acBtn.dataset.accent;
        saveSettings();
        applyAll();
        syncFormValues();
        notify("Accent color updated");
        return;
      }

      const topicBtn = e.target.closest("[data-topic]");
      if (topicBtn) {
        const t = topicBtn.dataset.topic;
        const set = new Set(settings.feed.topics);
        if (set.has(t)) set.delete(t);
        else set.add(t);
        settings.feed.topics = [...set];
        saveSettings();
        renderTopics();
      }
    });

    /* Profile save */
    el("setSaveProfileBtn")?.addEventListener("click", () => {
      settings.profile.name = el("setProfileName").value.trim() || DEFAULTS.profile.name;
      settings.profile.email = el("setProfileEmail").value.trim() || DEFAULTS.profile.email;
      settings.profile.city = el("setProfileCity").value;
      settings.profile.edition = el("setProfileEdition").value;
      settings.profile.role = el("setProfileRole").value.trim();
      saveSettings();
      applyAll();
      syncFormValues();
      notify("Profile saved");
    });

    /* Subscription billing cycle & email toggles */
    el("setCycleMonthly")?.addEventListener("click", () => {
      settings.subscription.cycle = "monthly";
      saveSettings();
      syncFormValues();
    });
    el("setCycleAnnual")?.addEventListener("click", () => {
      settings.subscription.cycle = "annual";
      saveSettings();
      syncFormValues();
    });
    el("setDigestEmail")?.addEventListener("change", (e) => {
      settings.subscription.digestEmail = e.target.checked;
      saveSettings();
    });
    el("setBreakingAlerts")?.addEventListener("change", (e) => {
      settings.subscription.breakingAlerts = e.target.checked;
      saveSettings();
    });

    /* Voice & Audio controls */
    el("setVoiceSelect")?.addEventListener("change", (e) => {
      settings.voice.voiceName = e.target.value;
      saveSettings();
    });
    el("setVoiceRate")?.addEventListener("input", (e) => {
      settings.voice.rate = Number(e.target.value);
      el("setVoiceRateVal").textContent = `${settings.voice.rate.toFixed(1)}×`;
      saveSettings();
    });
    el("setVoicePitch")?.addEventListener("input", (e) => {
      settings.voice.pitch = Number(e.target.value);
      el("setVoicePitchVal").textContent = settings.voice.pitch.toFixed(1);
      saveSettings();
    });
    el("setVoiceVolume")?.addEventListener("input", (e) => {
      settings.voice.volume = Number(e.target.value);
      el("setVoiceVolumeVal").textContent = `${Math.round(settings.voice.volume * 100)}%`;
      saveSettings();
    });
    el("setVoiceLang")?.addEventListener("change", (e) => {
      settings.voice.lang = e.target.value;
      saveSettings();
      notify(`Voice language set to ${e.target.value}`);
    });
    el("setVoiceAutoRead")?.addEventListener("change", (e) => {
      settings.voice.autoRead = e.target.checked;
      saveSettings();
    });
    el("setTestVoiceBtn")?.addEventListener("click", () => {
      const viz = el("setVoiceViz");
      const st = el("setVoiceState");
      viz?.classList.add("is-speaking");
      if (st) st.textContent = "Speaking…";
      speak(`Welcome to Daily Dose. This is a live voice preview for ${settings.profile.name}, reporting from ${settings.profile.city}.`);
      clearTimeout(window.__ddVoiceVizTimer);
      const poll = setInterval(() => {
        if (!window.speechSynthesis?.speaking) {
          clearInterval(poll);
          viz?.classList.remove("is-speaking");
          if (st) st.textContent = "Ready";
        }
      }, 250);
    });
    el("setStopVoiceBtn")?.addEventListener("click", () => {
      window.speechSynthesis?.cancel();
      el("setVoiceViz")?.classList.remove("is-speaking");
      if (el("setVoiceState")) el("setVoiceState").textContent = "Stopped";
    });

    /* Live Settings Search Filter */
    el("setSearchInput")?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      let firstHit = null;
      document.querySelectorAll("[data-set-tab]").forEach((btn) => {
        const hay = `${btn.textContent} ${btn.dataset.keywords || ""}`.toLowerCase();
        const match = !q || hay.includes(q);
        btn.hidden = !match;
        if (match && !firstHit) firstHit = btn.dataset.setTab;
      });
      if (q && firstHit) switchTab(firstHit);
    });

    /* Live update preview card when font controls change */
    el("setFontSize")?.addEventListener("change", () => syncFormValues());
    el("setReadingFont")?.addEventListener("change", () => syncFormValues());
    el("setProfileName")?.addEventListener("input", (e) => {
      const val = e.target.value.trim() || DEFAULTS.profile.name;
      if (el("setAvatarPreview")) el("setAvatarPreview").textContent = initials(val);
      if (el("setMiniAvatar")) el("setMiniAvatar").textContent = initials(val);
      if (el("setMiniName")) el("setMiniName").textContent = val;
    });

    /* Appearance controls */
    const setThemeMode = (mode) => {
      document.documentElement.dataset.theme = mode;
      try {
        localStorage.setItem("dd-theme", mode);
      } catch (_) {}
      el("themeToggleBtn")?.setAttribute("aria-checked", String(mode === "dark"));
      syncFormValues();
    };
    el("setThemeLight")?.addEventListener("click", () => setThemeMode("light"));
    el("setThemeDark")?.addEventListener("click", () => setThemeMode("dark"));
    el("setFontSize")?.addEventListener("change", (e) => {
      settings.appearance.fontSize = e.target.value;
      saveSettings();
      applyAll();
    });
    el("setReadingFont")?.addEventListener("change", (e) => {
      settings.appearance.readingFont = e.target.value;
      saveSettings();
      applyAll();
    });
    el("setReduceMotion")?.addEventListener("change", (e) => {
      settings.appearance.reduceMotion = e.target.checked;
      saveSettings();
      applyAll();
    });

    /* Feed toggles */
    el("setShowTicker")?.addEventListener("change", (e) => {
      settings.feed.showTicker = e.target.checked;
      saveSettings();
      applyAll();
    });
    el("setShowGeminiFab")?.addEventListener("change", (e) => {
      settings.feed.showGeminiFab = e.target.checked;
      saveSettings();
      applyAll();
    });
    el("setCompactMode")?.addEventListener("change", (e) => {
      settings.feed.compactMode = e.target.checked;
      saveSettings();
      applyAll();
    });
    el("setAutoRefreshNews")?.addEventListener("change", (e) => {
      settings.feed.autoRefreshNews = e.target.checked;
      saveSettings();
    });

    /* Data & Privacy */
    el("setExportDataBtn")?.addEventListener("click", exportAllData);
    el("setClearChatBtn")?.addEventListener("click", () => {
      localStorage.removeItem("dd-gemini-history-v2");
      renderStorageStats();
      notify("Chat history cleared (refresh to sync drawer)");
    });
    el("setClearSavedBtn")?.addEventListener("click", () => {
      localStorage.removeItem("dd-bookmarks");
      localStorage.removeItem("dd-watch-later");
      renderStorageStats();
      notify("Bookmarks & Watch Later cleared");
    });
    el("setResetAllBtn")?.addEventListener("click", () => {
      settings = structuredClone(DEFAULTS);
      saveSettings();
      applyAll();
      syncFormValues();
      notify("All settings reset to default");
    });

    /* Shortcut Ctrl + , */
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ",") {
        e.preventDefault();
        if (dlg.open) close();
        else open("profile");
      }
    });

    window.DD_SETTINGS = {
      open,
      close,
      get: () => settings,
      speak,
      setVoiceLang: (langCode) => {
        if (!langCode) return;
        settings.voice.lang = langCode;
        saveSettings();
        const sel = el("setVoiceLang");
        if (sel) {
          if (!Array.from(sel.options).some((o) => o.value === langCode)) {
            const opt = document.createElement("option");
            opt.value = langCode;
            opt.textContent = langCode;
            sel.appendChild(opt);
          }
          sel.value = langCode;
        }
      }
    };
  }

  init();
})();
