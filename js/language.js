/* ==========================================================================
   Daily Dose — Multilingual Study & Reading Engine (js/language.js)
   - Visible navbar 🌐 switcher + 2027 glass popover (12 languages)
   - Dedicated "Study Language" quick-tap bar inside Education & UPSC Hub
   - Real full-page translation via Google Translate Element (lazy-loaded)
   - Instant built-in UI dictionary fallback (works offline & during load)
   - Syncs Voice Read-Aloud & Gemini Mic accent automatically (optional)
   - Persists selection across visits & supports RTL (Arabic)
   ========================================================================== */

(() => {
  const LANG_KEY = "dd-site-lang-v1";
  const SYNC_VOICE_KEY = "dd-lang-sync-voice-v1";

  const LANGUAGES = [
    { code: "en", name: "English", native: "English", short: "EN", bcp47: "en-IN", rtl: false },
    { code: "ta", name: "Tamil", native: "தமிழ்", short: "தமிழ்", bcp47: "ta-IN", rtl: false },
    { code: "hi", name: "Hindi", native: "हिन्दी", short: "हिन्दी", bcp47: "hi-IN", rtl: false },
    { code: "te", name: "Telugu", native: "తెలుగు", short: "తెలుగు", bcp47: "te-IN", rtl: false },
    { code: "ml", name: "Malayalam", native: "മലയാളം", short: "മലയാളം", bcp47: "ml-IN", rtl: false },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", short: "ಕನ್ನಡ", bcp47: "kn-IN", rtl: false },
    { code: "bn", name: "Bengali", native: "বাংলা", short: "বাংলা", bcp47: "bn-IN", rtl: false },
    { code: "mr", name: "Marathi", native: "मराठी", short: "मराठी", bcp47: "mr-IN", rtl: false },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", short: "ગુજરાતી", bcp47: "gu-IN", rtl: false },
    { code: "fr", name: "French", native: "Français", short: "FR", bcp47: "fr-FR", rtl: false },
    { code: "es", name: "Spanish", native: "Español", short: "ES", bcp47: "es-ES", rtl: false },
    { code: "ar", name: "Arabic", native: "العربية", short: "AR", bcp47: "ar-SA", rtl: true }
  ];

  const EDU_QUICK_CODES = ["en", "ta", "hi", "te", "kn", "ml"];

  /* Instant local UI dictionary for core Education Hub labels (works even offline) */
  const EDU_UI = {
    en: {
      label: "Study Language",
      hint: "Translates news, UPSC Current Affairs, Exams & MCQs",
      affairs: "📰 Daily Current Affairs",
      exams: "📅 Important Exams",
      quiz: "🧠 Tests & Analytics",
      events: "🏛 Expos & Events",
      tools: "⏱ Study Timer & Portals",
      more: "More ▾"
    },
    ta: {
      label: "படிப்பு மொழி",
      hint: "செய்திகள், UPSC நடப்பு நிகழ்வுகள், தேர்வுகள் & MCQ-களை மொழிபெயர்க்கும்",
      affairs: "📰 தினசரி நடப்பு நிகழ்வுகள்",
      exams: "📅 முக்கிய தேர்வுகள்",
      quiz: "🧠 தேர்வுகள் & பகுப்பாய்வு",
      events: "🏛 கண்காட்சிகள் & நிகழ்வுகள்",
      tools: "⏱ படிப்பு டைமர் & தளங்கள்",
      more: "மேலும் ▾"
    },
    hi: {
      label: "अध्ययन भाषा",
      hint: "समाचार, UPSC करंट अफेयर्स, परीक्षाएँ और MCQ अनुवाद करें",
      affairs: "📰 दैनिक करंट अफेयर्स",
      exams: "📅 महत्वपूर्ण परीक्षाएँ",
      quiz: "🧠 टेस्ट और विश्लेषण",
      events: "🏛 एक्सपो और कार्यक्रम",
      tools: "⏱ स्टडी टाइमर और पोर्टल",
      more: "अन्य ▾"
    },
    te: {
      label: "చదువు భాష",
      hint: "వార్తలు, UPSC కరెంట్ అఫైర్స్, పరీక్షలు & MCQలను అనువదిస్తుంది",
      affairs: "📰 రోజువారీ కరెంట్ అఫైర్స్",
      exams: "📅 ముఖ్య పరీక్షలు",
      quiz: "🧠 పరీక్షలు & విశ్లేషణ",
      events: "🏛 ఎక్స్‌పోలు & ఈవెంట్స్",
      tools: "⏱ స్టడీ టైమర్ & పోర్టల్స్",
      more: "మరిన్ని ▾"
    },
    ml: {
      label: "പഠന ഭാഷ",
      hint: "വാർത്തകളും UPSC കറന്റ് അഫയേഴ്‌സും പരീക്ഷകളും വിവർത്തനം ചെയ്യുന്നു",
      affairs: "📰 ദിന കറന്റ് അഫയേഴ്‌സ്",
      exams: "📅 പ്രധാന പരീക്ഷകൾ",
      quiz: "🧠 ടെസ്റ്റുകൾ & വിശകലനം",
      events: "🏛 എക്സ്പോകളും ഇവന്റുകളും",
      tools: "⏱ സ്റ്റഡി ടൈമർ & പോർട്ടലുകൾ",
      more: "കൂടുതൽ ▾"
    },
    kn: {
      label: "ಅಧ್ಯಯನ ಭಾಷೆ",
      hint: "ಸುದ್ದಿ, UPSC ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನಗಳು, ಪರೀಕ್ಷೆಗಳು ಮತ್ತು MCQ ಅನುವಾದಿಸುತ್ತದೆ",
      affairs: "📰 ದೈನಂದಿನ ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನಗಳು",
      exams: "📅 ಪ್ರಮುಖ ಪರೀಕ್ಷೆಗಳು",
      quiz: "🧠 ಪರೀಕ್ಷೆಗಳು ಮತ್ತು ವಿಶ್ಲೇಷಣೆ",
      events: "🏛 ಎಕ್ಸ್‌ಪೋಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳು",
      tools: "⏱ ಅಧ್ಯಯನ ಟೈಮರ್ ಮತ್ತು ಪೋರ್ಟಲ್‌ಗಳು",
      more: "ಇನ್ನಷ್ಟು ▾"
    },
    bn: {
      label: "পড়ার ভাষা",
      hint: "খবর, UPSC সাম্প্রতিক ঘটনা, পরীক্ষা ও MCQ অনুবাদ করে",
      affairs: "📰 দৈনিক সাম্প্রতিক ঘটনা",
      exams: "📅 গুরুত্বপূর্ণ পরীক্ষা",
      quiz: "🧠 পরীক্ষা ও বিশ্লেষণ",
      events: "🏛 এক্সপো ও ইভেন্ট",
      tools: "⏱ স্টাডি টাইমার ও পোর্টাল",
      more: "আরও ▾"
    },
    mr: {
      label: "अभ्यास भाषा",
      hint: "बातम्या, UPSC चालू घडामोडी, परीक्षा आणि MCQ अनुवादित करते",
      affairs: "📰 दैनिक चालू घडामोडी",
      exams: "📅 महत्त्वाच्या परीक्षा",
      quiz: "🧠 चाचण्या आणि विश्लेषण",
      events: "🏛 एक्स्पो आणि कार्यक्रम",
      tools: "⏱ स्टडी टायमर आणि पोर्टल",
      more: "अधिक ▾"
    },
    gu: {
      label: "અભ્યાસ ભાષા",
      hint: "સમાચાર, UPSC કરંટ અફેર્સ, પરીક્ષાઓ અને MCQ અનુવાદ કરે છે",
      affairs: "📰 દૈનિક કરંટ અફેર્સ",
      exams: "📅 મહત્વપૂર્ણ પરીક્ષાઓ",
      quiz: "🧠 ટેસ્ટ અને વિશ્લેષણ",
      events: "🏛 એક્સ્પો અને ઇવેન્ટ્સ",
      tools: "⏱ સ્ટડી ટાઈમર અને પોર્ટલ",
      more: "વધુ ▾"
    },
    fr: {
      label: "Langue d’étude",
      hint: "Traduit l’actualité, UPSC, examens et QCM",
      affairs: "📰 Actualités du jour",
      exams: "📅 Examens clés",
      quiz: "🧠 Tests et analyses",
      events: "🏛 Expos & Événements",
      tools: "⏱ Minuteur & Portails",
      more: "Plus ▾"
    },
    es: {
      label: "Idioma de estudio",
      hint: "Traduce noticias, UPSC, exámenes y preguntas",
      affairs: "📰 Actualidad diaria",
      exams: "📅 Exámenes clave",
      quiz: "🧠 Pruebas y análisis",
      events: "🏛 Expos y Eventos",
      tools: "⏱ Temporizador y Portales",
      more: "Más ▾"
    },
    ar: {
      label: "لغة الدراسة",
      hint: "يترجم الأخبار والامتحانات والاختبارات",
      affairs: "📰 الأحداث اليومية",
      exams: "📅 الامتحانات المهمة",
      quiz: "🧠 الاختبارات والتحليلات",
      events: "🏛 المعارض والفعاليات",
      tools: "⏱ مؤقت الدراسة والبوابات",
      more: "المزيد ▾"
    }
  };

  let currentLang = "en";
  let syncVoice = true;
  let gtLoaded = false;
  let gtLoading = false;
  let popoverEl = null;
  let toastTimer = 0;

  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
    const savedSync = localStorage.getItem(SYNC_VOICE_KEY);
    if (savedSync === "false") syncVoice = false;
  } catch (_) {}

  const findLang = (code) => LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];

  function showToast(msg) {
    let el = document.getElementById("ddLangToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ddLangToast";
      el.className = "lang-toast notranslate";
      el.setAttribute("translate", "no");
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 3200);
  }

  /* Cookie helpers for Google Translate (GitHub Pages subpath & custom domain safe) */
  function setGoogTransCookie(code) {
    const val = code === "en" ? "" : `/en/${code}`;
    const host = location.hostname;
    const isLocal = !host || host === "localhost" || /^[\d.]+$/.test(host);
    const isGithubPages = /\.github\.io$/i.test(host);
    const dir = location.pathname.replace(/\/[^/]*$/, "");
    const paths = ["/"];
    if (dir && dir !== "/") {
      paths.push(dir, `${dir}/`);
    }

    if (!code || code === "en") {
      paths.forEach((p) => {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p};`;
        if (host && !isLocal) {
          document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=${host};`;
          if (!isGithubPages) {
            const parts = host.split(".");
            if (parts.length >= 2) {
              document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=.${parts.slice(-2).join(".")};`;
            }
          }
        }
      });
    } else {
      document.cookie = `googtrans=${val}; path=/; SameSite=Lax`;
      if (host && !isLocal && !isGithubPages) {
        const parts = host.split(".");
        if (parts.length >= 2) {
          document.cookie = `googtrans=${val}; path=/; domain=.${parts.slice(-2).join(".")}; SameSite=Lax`;
        }
      }
    }
  }

  function applyInstantUi(code) {
    const lang = findLang(code);
    document.documentElement.setAttribute("lang", lang.code);
    document.documentElement.setAttribute("dir", lang.rtl ? "rtl" : "ltr");

    /* Update navbar pill */
    const navBtn = document.getElementById("langOpenBtn");
    const navLbl = document.getElementById("langBtnLabel");
    if (navLbl) navLbl.textContent = lang.short;
    if (navBtn) {
      navBtn.classList.toggle("is-translated", lang.code !== "en");
      navBtn.title = `Study & Site Language: ${lang.native} (${lang.name})`;
    }

    /* Update popover active state */
    if (popoverEl) {
      popoverEl.querySelectorAll("[data-lang-pick]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.langPick === lang.code);
      });
    }

    /* Update Education Hub Study Language Bar + Tab Labels immediately */
    const dict = EDU_UI[lang.code] || EDU_UI.en;
    const eduBar = document.getElementById("eduLangBar");
    if (eduBar) {
      const lbl = eduBar.querySelector("#eduLangBarTitle");
      const hint = eduBar.querySelector("#eduLangBarHint");
      const more = eduBar.querySelector("#eduLangMoreBtn");
      if (lbl) lbl.textContent = dict.label;
      if (hint) hint.textContent = dict.hint;
      if (more) more.textContent = dict.more;
      eduBar.querySelectorAll("[data-edu-lang]").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.eduLang === lang.code);
      });
    }

    const eduHub = document.getElementById("eduHubRoot");
    if (eduHub) {
      const map = {
        affairs: dict.affairs,
        exams: dict.exams,
        quiz: dict.quiz,
        events: dict.events,
        tools: dict.tools
      };
      Object.entries(map).forEach(([tab, text]) => {
        const btn = eduHub.querySelector(`[data-edu-tab="${tab}"]`);
        if (btn) btn.textContent = text;
      });
    }
  }

  function applyGoogleTranslate(code, attempt = 0) {
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      const target = code === "en" ? "" : code;
      if (combo.value !== target) {
        combo.value = target;
      }
      combo.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    if (attempt < 25) {
      setTimeout(() => applyGoogleTranslate(currentLang, attempt + 1), 220);
    } else if (code !== "en") {
      showToast(`Switched UI to ${findLang(code).native} (connect online for full article translation)`);
    }
    return false;
  }

  function ensureGoogleTranslate() {
    if (gtLoaded) {
      applyGoogleTranslate(currentLang);
      return;
    }
    if (!document.getElementById("ddGoogleTranslateMount")) {
      const mount = document.createElement("div");
      mount.id = "ddGoogleTranslateMount";
      mount.setAttribute("aria-hidden", "true");
      document.body.appendChild(mount);
    }
    window.ddGoogleTranslateInit = () => {
      try {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: LANGUAGES.map((l) => l.code).join(","),
              autoDisplay: false
              /* Default layout is required so Google renders <select class="goog-te-combo"> */
            },
            "ddGoogleTranslateMount"
          );
          gtLoaded = true;
          gtLoading = false;
          applyGoogleTranslate(currentLang);
        }
      } catch (_) {
        gtLoading = false;
      }
    };
    if (gtLoading) return;
    gtLoading = true;
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=ddGoogleTranslateInit";
    s.async = true;
    s.onerror = () => {
      gtLoading = false;
      if (currentLang !== "en") {
        showToast(`UI set to ${findLang(currentLang).native} · Offline mode (full translation needs internet)`);
      }
    };
    document.head.appendChild(s);
  }

  function setLanguage(code, opts = {}) {
    const lang = findLang(code);
    const prev = currentLang;
    currentLang = lang.code;
    try {
      localStorage.setItem(LANG_KEY, lang.code);
    } catch (_) {}

    setGoogTransCookie(lang.code);
    applyInstantUi(lang.code);

    /* Sync Voice Read-Aloud & Gemini Mic language */
    if (syncVoice && window.DD_SETTINGS?.setVoiceLang) {
      window.DD_SETTINGS.setVoiceLang(lang.bcp47);
    }

    if (lang.code === "en") {
      if (gtLoaded) applyGoogleTranslate("en");
      if (!opts.silent) {
        showToast("Language reset to English");
        /* Clean reload if Google Translate actively mutated DOM earlier */
        if (prev !== "en" && (gtLoaded || /\btranslated-(ltr|rtl)\b/.test(document.documentElement.className))) {
          setTimeout(() => location.reload(), 160);
        }
      }
    } else {
      ensureGoogleTranslate();
      if (!opts.silent) {
        showToast(`Translating Daily Dose to ${lang.native} (${lang.name})…`);
      }
    }

    if (opts.closePopover !== false) closePopover();
  }

  function buildPopover() {
    if (popoverEl) return popoverEl;
    popoverEl = document.createElement("div");
    popoverEl.id = "langPopover";
    popoverEl.className = "lang-popover notranslate";
    popoverEl.setAttribute("translate", "no");
    popoverEl.setAttribute("role", "dialog");
    popoverEl.setAttribute("aria-label", "Choose site and study language");
    popoverEl.hidden = true;

    popoverEl.innerHTML = `
      <div class="lang-popover__head">
        <div>
          <h3 class="lang-popover__title">
            🌐 Language <span class="lang-popover__badge">Study Mode</span>
          </h3>
          <p class="lang-popover__sub">Read news, UPSC Current Affairs, exams &amp; MCQs in your preferred language.</p>
        </div>
        <button type="button" class="lang-popover__close" id="langPopoverClose" aria-label="Close language picker">×</button>
      </div>

      <div class="lang-popover__search-wrap">
        <input type="search" class="lang-popover__search" id="langSearchInput" placeholder="Search language (e.g. Tamil, Hindi, French)…" aria-label="Filter languages" />
      </div>

      <div class="lang-grid" id="langOptionsGrid">
        ${LANGUAGES.map(
          (l) => `
          <button type="button" class="lang-option${l.code === currentLang ? " is-active" : ""}" data-lang-pick="${l.code}" data-search="${(l.name + " " + l.native + " " + l.code).toLowerCase()}">
            <span class="lang-option__names">
              <span class="lang-option__native">${l.native}</span>
              <span class="lang-option__en">${l.name}</span>
            </span>
            <span class="lang-option__check" aria-hidden="true">✓</span>
          </button>`
        ).join("")}
      </div>

      <div class="lang-popover__foot">
        <label class="lang-sync-row">
          <span>Also sync Voice Read-Aloud &amp; Mic</span>
          <input type="checkbox" id="langSyncVoiceChk" ${syncVoice ? "checked" : ""} />
        </label>
        <div class="lang-foot-actions">
          <span>Powered by Google Translate</span>
          <button type="button" class="lang-reset-btn" id="langResetBtn">Reset English</button>
        </div>
      </div>
    `;

    document.body.appendChild(popoverEl);

    popoverEl.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-lang-pick]");
      if (pick) setLanguage(pick.dataset.langPick);
    });

    popoverEl.querySelector("#langPopoverClose")?.addEventListener("click", closePopover);
    popoverEl.querySelector("#langResetBtn")?.addEventListener("click", () => setLanguage("en"));
    popoverEl.querySelector("#langSyncVoiceChk")?.addEventListener("change", (e) => {
      syncVoice = e.target.checked;
      try {
        localStorage.setItem(SYNC_VOICE_KEY, String(syncVoice));
      } catch (_) {}
      if (syncVoice && window.DD_SETTINGS?.setVoiceLang) {
        window.DD_SETTINGS.setVoiceLang(findLang(currentLang).bcp47);
      }
    });

    popoverEl.querySelector("#langSearchInput")?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      popoverEl.querySelectorAll("[data-lang-pick]").forEach((btn) => {
        btn.hidden = Boolean(q && !btn.dataset.search.includes(q));
      });
    });

    return popoverEl;
  }

  function positionPopover() {
    if (!popoverEl) return;
    const btn = document.getElementById("langOpenBtn");
    if (!btn) return;
    if (window.innerWidth <= 720) {
      /* Phones: the stylesheet places it; clear what a sideways or wider screen left behind */
      popoverEl.removeAttribute("style");
      return;
    }
    const rect = btn.getBoundingClientRect();
    const top = Math.min(window.innerHeight - 280, Math.max(12, rect.bottom + 8));
    /* Line up with the button, but never past the left edge of the screen */
    const room = window.innerWidth - Math.min(400, window.innerWidth - 24) - 12;
    const right = Math.min(room, Math.max(12, window.innerWidth - rect.right));
    const maxH = Math.max(260, Math.min(495, window.innerHeight - top - 16));
    popoverEl.style.top = `${top}px`;
    popoverEl.style.right = `${right}px`;
    popoverEl.style.left = "auto";
    popoverEl.style.maxHeight = `${maxH}px`;
  }

  function openPopover() {
    buildPopover();
    positionPopover();
    /* Start each visit with the full list, not the previous search */
    popoverEl.querySelector("#langSearchInput").value = "";
    popoverEl.querySelectorAll("[data-lang-pick]").forEach((btn) => (btn.hidden = false));
    popoverEl.hidden = false;
    document.getElementById("langOpenBtn")?.setAttribute("aria-expanded", "true");
    /* On touch screens this would pop up the keyboard over the list of languages */
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setTimeout(() => popoverEl.querySelector("#langSearchInput")?.focus(), 40);
  }

  function closePopover() {
    if (!popoverEl) return;
    popoverEl.hidden = true;
    document.getElementById("langOpenBtn")?.setAttribute("aria-expanded", "false");
  }

  function togglePopover() {
    if (!popoverEl || popoverEl.hidden) openPopover();
    else closePopover();
  }

  /* Dedicated Study Language Bar mounted inside Education & UPSC Hub */
  function mountEduBar(eduRoot) {
    if (!eduRoot || eduRoot.querySelector("#eduLangBar")) return;
    const banner = eduRoot.querySelector(".edu-hub__banner");
    if (!banner) return;

    const dict = EDU_UI[currentLang] || EDU_UI.en;
    const bar = document.createElement("div");
    bar.id = "eduLangBar";
    bar.className = "edu-lang-bar notranslate";
    bar.setAttribute("translate", "no");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Choose study language");

    bar.innerHTML = `
      <div class="edu-lang-bar__label">
        <span aria-hidden="true">🌐</span>
        <strong id="eduLangBarTitle">${dict.label}</strong>
        <small id="eduLangBarHint">${dict.hint}</small>
      </div>
      <div class="edu-lang-bar__pills">
        ${EDU_QUICK_CODES.map((code) => {
          const l = findLang(code);
          return `<button type="button" class="edu-lang-chip${currentLang === code ? " is-active" : ""}" data-edu-lang="${code}">${l.native}</button>`;
        }).join("")}
        <button type="button" class="edu-lang-chip edu-lang-chip--more" id="eduLangMoreBtn">${dict.more}</button>
      </div>
    `;

    banner.insertAdjacentElement("afterend", bar);

    bar.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-edu-lang]");
      if (chip) {
        setLanguage(chip.dataset.eduLang, { closePopover: true });
        return;
      }
      if (e.target.closest("#eduLangMoreBtn")) {
        openPopover();
      }
    });

    applyInstantUi(currentLang);
  }

  function init() {
    const btn = document.getElementById("langOpenBtn");
    if (btn) {
      btn.classList.add("notranslate");
      btn.setAttribute("translate", "no");
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePopover();
      });
    }

    /* Protect brand logo & masthead from awkward translation */
    document.querySelector(".masthead__wordmark")?.classList.add("notranslate");

    document.addEventListener("click", (e) => {
      if (!popoverEl || popoverEl.hidden) return;
      if (!e.target.closest("#langPopover") && !e.target.closest("#langOpenBtn") && !e.target.closest("#eduLangMoreBtn")) {
        closePopover();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popoverEl && !popoverEl.hidden) closePopover();
    });

    window.addEventListener("resize", () => {
      if (popoverEl && !popoverEl.hidden) positionPopover();
    });

    window.addEventListener("scroll", () => {
      if (popoverEl && !popoverEl.hidden) positionPopover();
    }, { passive: true });

    applyInstantUi(currentLang);

    /* Restore previously selected non-English study language seamlessly */
    if (currentLang !== "en") {
      setGoogTransCookie(currentLang);
      ensureGoogleTranslate();
    }

    /* If Education Hub already mounted before language.js ran, attach Study Bar */
    const existingEdu = document.getElementById("eduHubRoot");
    if (existingEdu) mountEduBar(existingEdu);
  }

  window.DD_LANG = {
    LANGUAGES,
    get: () => currentLang,
    set: setLanguage,
    open: openPopover,
    close: closePopover,
    mountEduBar
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
