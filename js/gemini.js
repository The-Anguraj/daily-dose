/* ==========================================================================
   Daily Dose — Real Live AI Chatbot (js/gemini.js)
   Works immediately with ZERO API key by combining:
   1. Live Wikipedia REST API (official, free, CORS *) for any factual Q&A
   2. Live Open-Meteo Geocoding + Weather API (free, zero key) for any city
   3. Live Google News India RSS (en-IN) for breaking/topic searches
   4. Full Daily Dose Edition RAG (all articles + 9 verified desks + memory)
   5. Natural conversation, calculator, time/date, voice input & chat export
   6. Optional bring-your-own-key AI: Google Gemini (with Google Search
      Grounding), OpenAI ChatGPT or Anthropic Claude. Each student pastes their
      own key; it stays in this browser and goes only to that company's API.
   ========================================================================== */

(() => {
  const { ALL_ARTICLES, BREAKING_STORIES, CITY_WEATHER, ARTICLES } = window.DD_DATA;

  const STORAGE_KEY = "dd-gemini-config";
  const HISTORY_KEY = "dd-gemini-history-v2";

  const loadJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const saveJSON = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  };

  /* The AI engines a student can connect with their own API key. ChatGPT and Claude
     need an API account with billing (a ChatGPT Plus or Claude Pro subscription
     doesn't include API use). The "Test key" button also lists the models a key
     can use, in case a company renames its models. */
  const ENGINES = {
    gemini: {
      name: "Gemini",
      company: "Google",
      keyUrl: "https://aistudio.google.com/apikey",
      keyLabel: "Get a free key",
      keyHint: "AIza…",
      search: true,
      models: [["gemini-3.5-flash-lite", "fast, recommended"], ["gemini-3.8-flash", "deep analysis"]]
    },
    openai: {
      name: "ChatGPT",
      company: "OpenAI",
      keyUrl: "https://platform.openai.com/api-keys",
      keyLabel: "Get a key",
      keyHint: "sk-…",
      models: [["gpt-6.3-astra", "most capable"], ["gpt-6-luna", "fastest, lowest cost"]]
    },
    claude: {
      name: "Claude",
      company: "Anthropic",
      keyUrl: "https://console.anthropic.com/settings/keys",
      keyLabel: "Get a key",
      keyHint: "sk-ant-…",
      models: [["claude-opus-5-6", "most capable"], ["claude-sonnet-5-6", "fast, balanced"], ["claude-haiku-5-5", "fastest, lowest cost"]]
    }
  };

  const savedConfig = loadJSON(STORAGE_KEY, {}) || {};
  let config = {
    provider: "",
    grounding: true,
    ...savedConfig,
    keys: { ...(savedConfig.keys || {}) },
    models: { ...(savedConfig.models || {}) },
    found: { ...(savedConfig.found || {}) }
  };
  /* Settings saved before ChatGPT and Claude were added held a single Gemini key */
  if (savedConfig.apiKey && !config.keys.gemini) config.keys.gemini = savedConfig.apiKey;
  if (savedConfig.model && !config.models.gemini) config.models.gemini = savedConfig.model;
  delete config.apiKey;
  delete config.model;
  /* Google retired the 2.5 models on 1 Dec 2026 — move saved settings to their replacements */
  const RETIRED_MODELS = { "gemini-2.5-flash": "gemini-3.5-flash-lite", "gemini-2.5-pro": "gemini-3.8-flash" };
  if (config.models.gemini) config.models.gemini = RETIRED_MODELS[config.models.gemini] || config.models.gemini;
  if (config.provider !== "free" && !ENGINES[config.provider]) config.provider = config.keys.gemini ? "gemini" : "free";

  const keyOf = (p) => String(config.keys[p] || "").trim();
  const modelOf = (p) => config.models[p] || ENGINES[p].models[0][0];
  /* A connected engine answers; otherwise Smart Live Mode (free) does */
  const isLive = () => Boolean(ENGINES[config.provider]) && Boolean(keyOf(config.provider));
  const saveConfig = () => saveJSON(STORAGE_KEY, config);

  let activeArticle = null;
  let busy = false;
  let history = loadJSON(HISTORY_KEY, []);
  let lastTopic = "";
  let lastCitations = [];
  let recognition = null;
  let listening = false;

  const el = (id) => document.getElementById(id);

  const nowTime = () => {
    try {
      return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  };

  function escapeHtml(text = "") {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Safe Markdown subset renderer (bold, italic, inline code, bullets) */
  function renderMarkdown(md = "") {
    const lines = String(md).split(/\r?\n/);
    const out = [];
    let inList = false;

    const inlineFmt = (str) =>
      escapeHtml(str)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/(^|\s)\*([^*\n]+)\*/g, "$1<em>$2</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        continue;
      }
      if (/^#{1,6}\s+/.test(line)) {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        out.push(`<p><strong>${inlineFmt(line.replace(/^#{1,6}\s+/, "").replace(/\*\*/g, ""))}</strong></p>`);
        continue;
      }
      if (/^[-*•]\s+/.test(line)) {
        if (!inList) {
          out.push("<ul>");
          inList = true;
        }
        out.push(`<li>${inlineFmt(line.replace(/^[-*•]\s+/, ""))}</li>`);
      } else {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        out.push(`<p>${inlineFmt(line)}</p>`);
      }
    }
    if (inList) out.push("</ul>");
    return out.join("");
  }

  function persistHistory() {
    saveJSON(HISTORY_KEY, history.slice(-30));
  }

  function updateModeUI() {
    const badge = el("geminiModeBadge");
    const text = el("geminiModeText");
    if (badge && text) {
      const live = isLive();
      const p = config.provider;
      badge.classList.toggle("is-live", live);
      text.textContent = live
        ? `${ENGINES[p].name} · ${modelOf(p)}${p === "gemini" && config.grounding ? " · Search Grounded" : ""}`
        : "Smart Live Mode (Free · No Key)";
    }
    const hint = el("geminiDrawer")?.querySelector(".gemini-composer__hint");
    if (hint) {
      hint.textContent = isLive()
        ? `Answering with ${ENGINES[config.provider].name} on your own key · Tap Free above to switch`
        : "Free mode answers from Wikipedia, Open-Meteo & Google News · For full AI, tap Gemini, ChatGPT or Claude above";
    }
    paintEngineBar();
  }

  /* "Answer with" switch at the top of the chat */
  function paintEngineBar() {
    const bar = el("aiEngineBar");
    if (!bar) return;
    const current = isLive() ? config.provider : "free";
    bar.querySelectorAll("[data-ai-engine]").forEach((b) => {
      const p = b.dataset.aiEngine;
      const needsKey = p !== "free" && !keyOf(p);
      b.setAttribute("aria-pressed", String(p === current));
      b.classList.toggle("needs-key", needsKey);
      b.title =
        p === "free"
          ? "Free answers from live Wikipedia, weather, Google News and this edition"
          : needsKey
            ? `Add your own ${ENGINES[p].name} API key to use ${ENGINES[p].name}`
            : `Answer with ${ENGINES[p].name} (${modelOf(p)})`;
    });
  }

  function setContext(article) {
    activeArticle = article || null;
    const bar = el("geminiContextBar");
    const txt = el("geminiContextText");
    if (!bar || !txt) return;
    if (activeArticle) {
      txt.innerHTML = `<strong>Context:</strong> ${escapeHtml(activeArticle.title)}`;
      bar.classList.add("is-active");
    } else {
      bar.classList.remove("is-active");
    }
  }

  function openDrawer(article = null) {
    if (article) setContext(article);
    el("geminiDrawer")?.classList.add("is-open");
    el("geminiDrawer")?.setAttribute("aria-hidden", "false");
    el("geminiBackdrop")?.classList.add("is-open");
    setTimeout(() => el("geminiInput")?.focus(), 180);
  }

  function closeDrawer() {
    el("geminiDrawer")?.classList.remove("is-open");
    el("geminiDrawer")?.setAttribute("aria-hidden", "true");
    el("geminiBackdrop")?.classList.remove("is-open");
    el("geminiSettingsPanel")?.classList.remove("is-open");
    el("geminiSettingsBtn")?.setAttribute("aria-expanded", "false");
  }

  function buildExtrasHtml({ citations = [], sources = [], followups = [] }) {
    const citeHtml = citations.length
      ? `<div class="gemini-citations">${citations
          .map(
            (a) =>
              `<button type="button" class="gemini-cite" data-g-open="${escapeHtml(a.id)}">${escapeHtml(
                a.title
              )}<span>${escapeHtml(a.category || "Daily Dose")} · ${escapeHtml(a.date || "")}</span></button>`
          )
          .join("")}</div>`
      : "";

    const srcHtml = sources.length
      ? `<div class="gemini-sources">${sources
          .map(
            (s) =>
              `<a class="gemini-source-link" href="${escapeHtml(s.uri)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                s.title
              )} ↗</a>`
          )
          .join("")}</div>`
      : "";

    const fupHtml = followups.length
      ? `<div class="gemini-followups">${followups
          .map(
            (f) => `<button type="button" class="gemini-followup-btn" data-g-followup="${escapeHtml(f)}">${escapeHtml(f)}</button>`
          )
          .join("")}</div>`
      : "";

    return citeHtml + srcHtml + fupHtml;
  }

  function appendMessage({
    role,
    text = "",
    html = "",
    sourceLabel = "",
    isLiveSource = false,
    time = nowTime(),
    citations = [],
    sources = [],
    followups = [],
    thumb = "",
    isError = false,
    stream = false
  }) {
    const wrap = el("geminiMessages");
    const msg = document.createElement("div");
    msg.className = `gemini-msg gemini-msg--${role}${isError ? " gemini-msg--error" : ""}`;

    const metaHtml =
      role === "bot" && (sourceLabel || time)
        ? `<div class="gemini-msg__meta">${
            sourceLabel
              ? `<span class="gemini-src-badge${isLiveSource ? " gemini-src-badge--live" : ""}">${escapeHtml(sourceLabel)}</span>`
              : `<span></span>`
          }<span>${escapeHtml(time)}</span></div>`
        : time
          ? `<div class="gemini-msg__meta"><span></span><span>${escapeHtml(time)}</span></div>`
          : "";

    const bodyEl = document.createElement("div");
    bodyEl.className = "gemini-msg__body";

    const extrasWrap = document.createElement("div");
    const actionsHtml =
      role === "bot" && !isError
        ? `<div class="gemini-msg__actions">
            <button type="button" class="gemini-mini-btn" data-g-speak>♪ Listen</button>
            <button type="button" class="gemini-mini-btn" data-g-copy>Copy</button>
           </div>`
        : "";

    msg.innerHTML = metaHtml;
    msg.appendChild(bodyEl);
    msg.appendChild(extrasWrap);
    if (actionsHtml) msg.insertAdjacentHTML("beforeend", actionsHtml);
    msg.dataset.plainText = text;
    wrap.appendChild(msg);

    const finalize = () => {
      if (html) {
        bodyEl.innerHTML = html;
      } else if (role === "user") {
        bodyEl.textContent = text;
      } else if (thumb) {
        bodyEl.innerHTML = `<div class="gemini-wiki-card"><img src="${escapeHtml(thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" /><div>${renderMarkdown(text)}</div></div>`;
      } else {
        bodyEl.innerHTML = renderMarkdown(text);
      }
      extrasWrap.innerHTML = buildExtrasHtml({ citations, sources, followups });
      wrap.scrollTop = wrap.scrollHeight;
    };

    if (stream && role === "bot" && !html && !isError && text.length > 0 && text.length <= 1600) {
      let i = 0;
      const step = Math.max(4, Math.ceil(text.length / 42));
      const timer = setInterval(() => {
        i = Math.min(text.length, i + step);
        bodyEl.innerHTML = renderMarkdown(text.slice(0, i)) + `<span class="gemini-stream-cursor" aria-hidden="true"></span>`;
        wrap.scrollTop = wrap.scrollHeight;
        if (i >= text.length) {
          clearInterval(timer);
          finalize();
        }
      }, 18);
    } else {
      finalize();
    }

    return msg;
  }

  function showTyping(label = "Thinking") {
    const wrap = el("geminiMessages");
    const node = document.createElement("div");
    node.className = "gemini-msg gemini-msg--bot";
    node.id = "geminiTypingIndicator";
    node.innerHTML = `<div class="gemini-typing" aria-label="${escapeHtml(label)}"><span></span><span></span><span></span></div>`;
    wrap.appendChild(node);
    wrap.scrollTop = wrap.scrollHeight;
  }

  function hideTyping() {
    el("geminiTypingIndicator")?.remove();
  }

  /* Safe arithmetic expression evaluator (no eval / Function) */
  function tryMath(prompt) {
    const cleaned = prompt
      .toLowerCase()
      .replace(/^(what\s+is|calculate|calc|solve|compute)\s+/i, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/[?=]/g, "")
      .trim();
    if (!/^[\d\s+\-*/().]+$/.test(cleaned) || !/\d/.test(cleaned) || !/[+\-*/]/.test(cleaned)) {
      return null;
    }
    try {
      const tokens = cleaned.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
      if (!tokens) return null;
      let pos = 0;
      const peek = () => tokens[pos];
      const next = () => tokens[pos++];
      const parseExpr = () => {
        let v = parseTerm();
        while (peek() === "+" || peek() === "-") {
          const op = next();
          const r = parseTerm();
          v = op === "+" ? v + r : v - r;
        }
        return v;
      };
      const parseTerm = () => {
        let v = parseFactor();
        while (peek() === "*" || peek() === "/") {
          const op = next();
          const r = parseFactor();
          v = op === "*" ? v * r : v / r;
        }
        return v;
      };
      const parseFactor = () => {
        if (peek() === "(") {
          next();
          const v = parseExpr();
          next();
          return v;
        }
        if (peek() === "-") {
          next();
          return -parseFactor();
        }
        return parseFloat(next());
      };
      const result = parseExpr();
      if (!Number.isFinite(result) || pos !== tokens.length) return null;
      return { expr: cleaned, result: Number(result.toPrecision(10)) };
    } catch (_) {
      return null;
    }
  }

  /* Live Wikipedia REST API (official, free, zero key, CORS *) */
  async function fetchWikipedia(query) {
    const cleaned = query
      .replace(/^(who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|tell\s+me\s+about|explain|define|about|describe|history\s+of|info\s+on)\s+/i, "")
      .replace(/[?!.]+$/g, "")
      .trim();
    if (!cleaned || cleaned.length < 2) return null;

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(cleaned)}&limit=3&namespace=0&format=json&origin=*`;
    const sr = await fetch(searchUrl);
    if (!sr.ok) return null;
    const [, titles] = await sr.json();
    if (!titles || !titles.length) return null;

    const bestTitle = titles[0];
    const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle)}`;
    const res = await fetch(sumUrl);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.extract || data.type === "disambiguation") {
      if (titles[1]) {
        const res2 = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titles[1])}`);
        if (res2.ok) {
          const d2 = await res2.json();
          if (d2?.extract) return d2;
        }
      }
      return null;
    }
    return data;
  }

  /* Live Open-Meteo Weather API (official, free, zero key) */
  async function fetchLiveWeather(city) {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&format=json`);
    if (!geoRes.ok) return null;
    const geo = await geoRes.json();
    const loc = geo?.results?.[0];
    if (!loc) return null;

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`
    );
    if (!wxRes.ok) return null;
    const wx = await wxRes.json();
    if (!wx?.current) return null;

    const WMO = {
      0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
      45: "Foggy", 48: "Rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
      61: "Light rain", 63: "Moderate rain", 65: "Heavy rain", 71: "Light snow",
      80: "Rain showers", 81: "Heavy showers", 95: "Thunderstorm"
    };
    return {
      name: [loc.name, loc.admin1, loc.country].filter(Boolean).join(", "),
      temp: Math.round(wx.current.temperature_2m),
      feels: Math.round(wx.current.apparent_temperature),
      humidity: wx.current.relative_humidity_2m,
      wind: Math.round(wx.current.wind_speed_10m),
      condition: WMO[wx.current.weather_code] || "Current conditions",
      high: Math.round(wx.daily?.temperature_2m_max?.[0] ?? wx.current.temperature_2m),
      low: Math.round(wx.daily?.temperature_2m_min?.[0] ?? wx.current.temperature_2m)
    };
  }

  /* Live Google News India RSS search via rss2json (same pattern as google-news.js) */
  async function fetchLiveGoogleNews(topicQuery) {
    const q = topicQuery
      .replace(/^(latest|recent|live|today'?s?|breaking)?\s*(news|updates?|headlines?|stories)?\s*(on|about|for|in)?\s*/i, "")
      .trim() || "India";
    const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-IN&gl=IN&ceid=IN:en`;
    const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rss)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const items = (data?.items || []).slice(0, 4);
    if (!items.length) return null;
    return {
      query: q,
      items: items.map((it) => ({
        title: String(it.title || "").replace(/\s+-\s+[^-]+$/, "").trim(),
        source: String(it.title || "").match(/\s+-\s+([^-]+)$/)?.[1]?.trim() || "Google News",
        link: it.link,
        date: it.pubDate ? new Date(it.pubDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Today"
      }))
    };
  }

  function scoreArticle(article, query) {
    const words = query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !["the", "and", "for", "with", "about", "what", "tell", "give", "news", "latest"].includes(w));
    const hay = `${article.title} ${article.category} ${article.excerpt || ""} ${(article.body || []).join(" ")}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (article.title.toLowerCase().includes(w)) score += 4;
      if ((article.category || "").toLowerCase().includes(w)) score += 3;
      if (hay.includes(w)) score += 1;
    }
    return score;
  }

  /* Smart Free Multi-Source Chatbot Engine */
  async function generateSmartResponse(prompt) {
    const q = prompt.toLowerCase().trim();

    /* 1. Greetings & natural small talk */
    if (/^(hi+|hello+|hey+|vanakkam|namaste|good\s+(morning|afternoon|evening)|yo|sup)\b[!.?]*$/i.test(q)) {
      return {
        text: `Hey there! I'm **AskAzmuth**, your Daily Dose AI assistant.\n\nAsk me anything — I can pull:\n- **Live news** from Google News India\n- **Live weather** for any city worldwide\n- **Facts & biographies** from Wikipedia\n- **Briefings & summaries** from this Daily Dose edition`,
        sourceLabel: "AskAzmuth",
        followups: ["60-sec briefing", "Live news on India", "Weather in Chennai", "Who is Sundar Pichai?"]
      };
    }
    if (/(who are you|what can you do|your name|help me)/i.test(q)) {
      return {
        text: `I'm **AskAzmuth** — your interactive Daily Dose newsroom & study companion!\n\n- **Free Smart Live Mode (active now):** Uses live **Wikipedia**, **Open-Meteo Weather**, **Google News India**, and all **9 Daily Dose desks**.\n- **Voice & History:** Tap the mic icon to speak, and your chat saves automatically.\n- **Gemini, ChatGPT or Claude:** Optionally connect one with your own API key in **⚙ Settings** for full AI answers.`,
        sourceLabel: "AskAzmuth",
        followups: ["60-sec briefing", "Latest tech news", "Who is Thalapathy Vijay?", "What time is it?"]
      };
    }
    if (/(thank|thanks|awesome|great|nice|cool|good job)/i.test(q) && q.length < 32) {
      return {
        text: `Happy to help! What would you like to explore next?`,
        sourceLabel: "AskAzmuth",
        followups: ["Breaking Updates", "AI & Tech", "Weather Update"]
      };
    }

    /* 2. Date & Time */
    if (/(what'?s?\s+the\s+time|current\s+time|what\s+time|today'?s?\s+date|what\s+day\s+is\s+it)/i.test(q)) {
      const now = new Date();
      return {
        text: `It's currently **${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}** on **${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}**.`,
        sourceLabel: "Live Clock",
        isLiveSource: true,
        followups: ["60-sec briefing", "Weather in Chennai"]
      };
    }

    /* 3. Safe Calculator */
    const math = tryMath(prompt);
    if (math) {
      return {
        text: `**${math.expr} = ${math.result}**`,
        sourceLabel: "Calculator",
        followups: ["60-sec briefing", "Breaking Updates"]
      };
    }

    /* 4. Follow-up memory ("tell me more", "why", "next") */
    if (/(tell me more|more details|elaborate|go deeper|why does it matter)/i.test(q) && lastCitations.length) {
      const top = lastCitations[0];
      const paras = (top.body || [top.excerpt || ""]).join("\n\n");
      return {
        text: `**Deeper Look — ${top.title}**\n\n${paras}`,
        sourceLabel: "Daily Dose Memory",
        citations: lastCitations.slice(0, 2),
        followups: ["Summarize in 3 bullets", "Latest news on " + (top.category || "India")]
      };
    }

    /* 5. Active article context commands */
    if (activeArticle && /(summar|tl;?dr|takeaway|bullet|explain|simple|eli5|key|fact|about this)/i.test(q)) {
      const paras = activeArticle.body || [activeArticle.excerpt || ""];
      const related = ALL_ARTICLES.filter((a) => a.id !== activeArticle.id && a.category === activeArticle.category).slice(0, 2);
      lastCitations = [activeArticle, ...related];
      if (/(explain|simple|eli5)/i.test(q)) {
        return {
          text: `**Simple Breakdown — ${activeArticle.title}**\n\n- **Big idea:** ${paras[0]}\n- **Context:** ${paras[1] || "Editors are tracking developments closely."}\n- **Section:** ${activeArticle.category} (${activeArticle.date})`,
          sourceLabel: "Article Context",
          citations: related,
          followups: ["Latest news on " + activeArticle.category, "60-sec briefing"]
        };
      }
      return {
        text: `**Key Takeaways (${activeArticle.category})**\n\n${paras.slice(0, 3).map((p) => `- ${p}`).join("\n")}\n- **Byline:** ${activeArticle.author || "Daily Dose Staff"} · ${activeArticle.readTime || "4 min read"}`,
        sourceLabel: "Article Context",
        citations: related,
        followups: ["Explain simply", "Tell me more"]
      };
    }

    /* 6. Live Open-Meteo Weather for ANY city */
    const weatherMatch = q.match(/(?:weather|temperature|temp|forecast|climate|rain)\s+(?:in|for|at|of)\s+([a-zA-Z\s]{2,32})/i);
    if (weatherMatch || /(weather|rain|forecast|temperature|temp)/i.test(q)) {
      const city = weatherMatch
        ? weatherMatch[1].replace(/[?!.,]+$/g, "").trim()
        : Object.keys(CITY_WEATHER).find((c) => q.includes(c.toLowerCase())) ||
          document.getElementById("weatherCitySelect")?.value ||
          "Chennai";
      try {
        const liveWx = await fetchLiveWeather(city);
        if (liveWx) {
          return {
            text: `**Live Weather — ${liveWx.name}**\n\n- **Now:** ${liveWx.temp}°C (feels like ${liveWx.feels}°C) · ${liveWx.condition}\n- **Today:** High ${liveWx.high}°C / Low ${liveWx.low}°C\n- **Humidity:** ${liveWx.humidity}% · **Wind:** ${liveWx.wind} km/h`,
            sourceLabel: "Live Open-Meteo",
            isLiveSource: true,
            sources: [{ title: "Open-Meteo Live Weather", uri: "https://open-meteo.com/" }],
            followups: ["Weather in Mumbai", "Weather in London", "60-sec briefing"]
          };
        }
      } catch (_) {}
      const fallbackCity = Object.keys(CITY_WEATHER).find((c) => q.includes(c.toLowerCase())) || "Chennai";
      const cd = CITY_WEATHER[fallbackCity];
      const today = cd.days[3];
      return {
        text: `**${fallbackCity} Weather (${cd.location})**\n\n- **Current:** ${today.temp}°C — ${today.condition}\n- **Range:** High ${today.high}°C / Low ${today.low}°C · Humidity ${today.humidity}`,
        sourceLabel: "Edition Weather",
        followups: ["60-sec briefing", "Climate news"]
      };
    }

    /* 7. Translation hint */
    if (/(tamil|hindi|spanish|french|translate)/i.test(q)) {
      return {
        text: `Live translation needs an AI model.\n\n- Tap **Gemini**, **ChatGPT** or **Claude** at the top of this chat\n- Paste your own API key (Gemini has a free one)\n- Ask again to translate any story!`,
        sourceLabel: "AI Tip",
        citations: activeArticle ? [activeArticle] : [],
        followups: ["60-sec briefing", "Live news on India"]
      };
    }

    /* 8. 60-Second Daily Briefing */
    if (/(briefing|60-sec|digest|catch me up|overview|morning update)/i.test(q)) {
      const lead = ARTICLES.heroLead;
      const br = BREAKING_STORIES[0];
      const biz = ARTICLES.darkFeatured.cards[1];
      const sci = ARTICLES.heroSmall[2];
      lastCitations = [lead, br, sci, biz];
      return {
        text: `**Daily Dose — 60-Second Briefing**\n\n- **Lead Story:** ${lead.title}\n- **Breaking:** ${br.title}\n- **Science & AI:** ${sci.title}\n- **Business:** ${biz.title}`,
        sourceLabel: "Daily Dose Desk",
        citations: lastCitations,
        followups: ["Live news on India", "Tell me more", "Weather in Chennai"]
      };
    }

    /* 9. Breaking news -> try Live Google News first, fallback to Edition */
    if (/(breaking|latest|urgent|headline|live news|current news|today'?s? news)/i.test(q)) {
      try {
        const liveNews = await fetchLiveGoogleNews(prompt);
        if (liveNews) {
          lastTopic = liveNews.query;
          return {
            text: `**Live Headlines — ${liveNews.query} (Google News India)**\n\n${liveNews.items
              .map((it) => `- **${it.title}** *(${it.source} · ${it.date})*`)
              .join("\n")}`,
            sourceLabel: "Live Google News",
            isLiveSource: true,
            sources: liveNews.items.map((it) => ({ title: it.source, uri: it.link })),
            followups: ["Live news on AI", "Live news on cricket", "60-sec briefing"]
          };
        }
      } catch (_) {}
      lastCitations = BREAKING_STORIES.slice(0, 3);
      return {
        text: `**Latest Breaking Updates (This Edition)**\n\n${BREAKING_STORIES.map((b) => `- **${b.category}:** ${b.title}`).join("\n")}`,
        sourceLabel: "Daily Dose Desk",
        citations: lastCitations,
        followups: ["Business Digest", "AI & Tech", "Weather in Chennai"]
      };
    }

    /* 10. Dedicated section desks */
    const sectionMap = [
      { re: /(politic|parliament|delimitation|bill|gst|election)/i, slug: "politics" },
      { re: /(education|cbse|school|university|college|ugc|campus)/i, slug: "education" },
      { re: /(^|\s)(ai|artificial intelligence|robot|agentic|turboquant|nvidia|gemini)(\s|$)/i, slug: "artificial-intelligence" },
      { re: /(business|economy|trade|inflation|rbi|stock market|rupee|finance)/i, slug: "business" },
      { re: /(sport|cricket|ipl|football|tennis|match)/i, slug: "sports" },
      { re: /(world news|ukraine|kerch|crimea|spain|gaza|gulf)/i, slug: "world-news" },
      { re: /(climate|cop31|wmo|solar|emission|el ni)/i, slug: "climate" },
      { re: /(isro|nasa|gaganyaan|nisar|skyroot|navic|space|science)/i, slug: "science" },
      { re: /(movie|film|cinema|entertainment|bollywood|kollywood|jailer|dune|avengers)/i, slug: "entertainment" }
    ];
    for (const entry of sectionMap) {
      if (entry.re.test(q) && window.DD_SECTIONS?.[entry.slug] && !/^(who is|what is|explain)\b/i.test(q)) {
        const sec = window.DD_SECTIONS[entry.slug];
        lastCitations = sec.articles.slice(0, 3);
        lastTopic = sec.name;
        return {
          text: `**${sec.name} Desk — Verified Stories**\n\n${sec.articles
            .slice(0, 5)
            .map((a) => `- **${a.title}**${a.source ? ` *(${a.source})*` : ""}`)
            .join("\n")}`,
          sourceLabel: `${sec.name} Desk`,
          citations: lastCitations,
          followups: [`Live news on ${sec.name}`, "Tell me more", "60-sec briefing"]
        };
      }
    }

    /* 11. Explicit factual / entity question -> Live Wikipedia FIRST */
    const isFactQuestion = /^(who\s+is|who\s+was|what\s+is|what\s+are|what\s+was|tell\s+me\s+about|explain|define|where\s+is|history\s+of)\b/i.test(q);
    if (isFactQuestion) {
      try {
        const wiki = await fetchWikipedia(prompt);
        if (wiki?.extract) {
          const url = wiki.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.title)}`;
          return {
            text: `**${wiki.title}**${wiki.description ? ` — *${wiki.description}*` : ""}\n\n${wiki.extract}`,
            thumb: wiki.thumbnail?.source || "",
            sourceLabel: "Live Wikipedia",
            isLiveSource: true,
            sources: [{ title: `Wikipedia: ${wiki.title}`, uri: url }],
            followups: [`Live news on ${wiki.title}`, "60-sec briefing"]
          };
        }
      } catch (_) {}
    }

    /* 12. Edition keyword search */
    const ranked = ALL_ARTICLES
      .map((a) => ({ a, s: scoreArticle(a, prompt) }))
      .filter((x) => x.s >= 3)
      .sort((x, y) => y.s - x.s)
      .slice(0, 3)
      .map((x) => x.a);

    if (ranked.length) {
      lastCitations = ranked;
      return {
        text: `Here's what **Daily Dose** covers on **"${prompt}"**:\n\n${ranked
          .map((a) => `- **${a.title}** — ${(a.body || [a.excerpt || ""])[0]}`)
          .join("\n")}`,
        sourceLabel: "Daily Dose Desk",
        citations: ranked,
        followups: [`Live news on ${prompt}`, "Tell me more"]
      };
    }

    /* 13. General open-ended fallback -> Live Wikipedia + Live Google News! */
    try {
      const [wiki, news] = await Promise.all([
        fetchWikipedia(prompt).catch(() => null),
        fetchLiveGoogleNews(prompt).catch(() => null)
      ]);
      if (wiki?.extract) {
        const url = wiki.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.title)}`;
        const srcList = [{ title: `Wikipedia: ${wiki.title}`, uri: url }];
        let extra = "";
        if (news?.items?.length) {
          extra = `\n\n**Related Headlines:**\n${news.items.slice(0, 2).map((it) => `- ${it.title} *(${it.source})*`).join("\n")}`;
          srcList.push(...news.items.slice(0, 2).map((it) => ({ title: it.source, uri: it.link })));
        }
        return {
          text: `**${wiki.title}**\n\n${wiki.extract}${extra}`,
          thumb: wiki.thumbnail?.source || "",
          sourceLabel: "Live Wikipedia",
          isLiveSource: true,
          sources: srcList,
          followups: [`Live news on ${wiki.title}`, "60-sec briefing"]
        };
      }
      if (news?.items?.length) {
        return {
          text: `**Latest Results for "${prompt}" (Google News India)**\n\n${news.items
            .map((it) => `- **${it.title}** *(${it.source} · ${it.date})*`)
            .join("\n")}`,
          sourceLabel: "Live Google News",
          isLiveSource: true,
          sources: news.items.map((it) => ({ title: it.source, uri: it.link })),
          followups: ["60-sec briefing", "Breaking Updates"]
        };
      }
    } catch (_) {}

    return {
      text: `I couldn't reach a live match for **"${prompt}"** right now.\n\n- Try asking **"Who is Sundar Pichai?"**, **"Weather in Delhi"**, **"Latest news on cricket"**, or **"60-sec briefing"**.\n- Or connect **Gemini**, **ChatGPT** or **Claude** with your own key in **⚙ Settings** for full AI answers on anything!`,
      sourceLabel: "AskAzmuth",
      citations: [ARTICLES.heroLead, BREAKING_STORIES[0]],
      followups: ["Who is Sundar Pichai?", "Weather in Chennai", "60-sec briefing"]
    };
  }

  /* ---------- Connected AI engines (bring your own key) ---------- */

  function systemText() {
    const editionSummary = ALL_ARTICLES.slice(0, 14)
      .map((a) => `[${a.category}] ${a.title}`)
      .join("\n");
    const contextBlock = activeArticle
      ? `\n\nActive Article:\nTitle: ${activeArticle.title}\nCategory: ${activeArticle.category}\nBody: ${(activeArticle.body || [activeArticle.excerpt || ""]).join(" ")}`
      : "";
    let today = "";
    try {
      today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (_) {}
    return `You are AskAzmuth, the AI assistant inside the "Daily Dose" newspaper and exam-prep website by Azmuth Company, used by Indian students preparing for UPSC, TNPSC, JEE, NEET and CUET. Be crisp, helpful, conversational, and factual. Use short bullet points when helpful. If you are not sure of a fact, date or number, say so instead of guessing. Today is ${today}. Current edition headlines:\n${editionSummary}${contextBlock}`;
  }

  /* The chat so far as alternating user and assistant turns, ending with the prompt.
     sendPrompt() has already added the prompt's own message to history. */
  function chatTurns(prompt) {
    const past = history
      .slice(0, -1)
      .slice(-8)
      .filter((m) => m && m.text)
      .map((m) => ({ role: m.role === "bot" ? "assistant" : "user", text: String(m.text) }));
    const turns = [];
    [...past, { role: "user", text: prompt }].forEach((turn) => {
      const last = turns[turns.length - 1];
      if (last && last.role === turn.role) {
        /* A question left without an answer (its request failed) is dropped */
        if (turn.role === "user") last.text = turn.text;
        else last.text += `\n\n${turn.text}`;
      } else turns.push({ ...turn });
    });
    while (turns.length && turns[0].role !== "user") turns.shift();
    return turns;
  }

  async function apiError(res) {
    let msg = `HTTP ${res.status}`;
    try {
      const j = await res.json();
      msg = j?.error?.message || j?.message || msg;
    } catch (_) {}
    if (res.status === 401 || res.status === 403) msg += " (the key was not accepted)";
    if (res.status === 429) msg += " (too many requests, or the account is out of credit)";
    return new Error(msg);
  }

  const liveResult = (text, label, sources = []) => ({
    text,
    sources,
    citations: [],
    sourceLabel: label,
    isLiveSource: true,
    followups: ["Tell me more", "60-sec briefing"]
  });

  /* Google Gemini, with optional Google Search Grounding */
  async function callGemini(prompt, maxOutputTokens) {
    const model = modelOf("gemini");
    const body = {
      systemInstruction: { parts: [{ text: systemText() }] },
      contents: chatTurns(prompt).map((turn) => ({ role: turn.role === "assistant" ? "model" : "user", parts: [{ text: turn.text }] })),
      generationConfig: { temperature: 0.5, maxOutputTokens }
    };
    if (config.grounding) body.tools = [{ google_search: {} }];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(keyOf("gemini"))}`;
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) throw await apiError(res);
    const data = await res.json();
    const cand = data?.candidates?.[0];
    const reply = cand?.content?.parts?.map((p) => p.text || "").join("") || "Empty response from Gemini.";
    const sources = (cand?.groundingMetadata?.groundingChunks || [])
      .filter((c) => c.web?.uri)
      .slice(0, 4)
      .map((c) => ({ title: c.web.title || new URL(c.web.uri).hostname, uri: c.web.uri }));
    return liveResult(reply, `Gemini · ${model}`, sources);
  }

  /* OpenAI ChatGPT (Chat Completions API) */
  async function callOpenAI(prompt, maxTokens) {
    const model = modelOf("openai");
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${keyOf("openai")}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemText() }, ...chatTurns(prompt).map((turn) => ({ role: turn.role, content: turn.text }))],
        /* Newer models count their thinking in this limit, so leave room for it */
        max_completion_tokens: Math.max(4000, maxTokens * 3)
      })
    });
    if (!res.ok) throw await apiError(res);
    const data = await res.json();
    const choice = data?.choices?.[0];
    let reply = choice?.message?.content || "";
    if (Array.isArray(reply)) reply = reply.map((part) => part.text || "").join("");
    if (!reply.trim()) {
      throw new Error(choice?.finish_reason === "length" ? "The answer ran out of room before it finished. Try a shorter question." : "Empty answer from ChatGPT.");
    }
    if (choice?.finish_reason === "length") reply += "\n\n*(Answer cut short.)*";
    return liveResult(reply, `ChatGPT · ${model}`);
  }

  /* Anthropic Claude (Messages API). Anthropic asks browser apps to send the
     direct-browser-access header; the key is the student's own. */
  async function callClaude(prompt, maxTokens) {
    const model = modelOf("claude");
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": keyOf("claude"),
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model,
        max_tokens: Math.max(1500, maxTokens),
        system: systemText(),
        messages: chatTurns(prompt).map((turn) => ({ role: turn.role, content: turn.text }))
      })
    });
    if (!res.ok) throw await apiError(res);
    const data = await res.json();
    let reply = (data?.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    if (!reply) throw new Error("Empty answer from Claude.");
    if (data.stop_reason === "max_tokens") reply += "\n\n*(Answer cut short.)*";
    return liveResult(reply, `Claude · ${model}`);
  }

  function callLive(prompt, maxTokens = 800) {
    if (config.provider === "openai") return callOpenAI(prompt, maxTokens);
    if (config.provider === "claude") return callClaude(prompt, maxTokens);
    return callGemini(prompt, maxTokens);
  }

  /* "Test key": lists the models the key can use. Listing models costs nothing. */
  async function listModels(p, key) {
    if (p === "gemini") {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(key)}`);
      if (!res.ok) throw await apiError(res);
      const data = await res.json();
      return (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini/i.test(m.name))
        .map((m) => String(m.name).replace(/^models\//, ""));
    }
    if (p === "openai") {
      const res = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } });
      if (!res.ok) throw await apiError(res);
      const data = await res.json();
      return (data.data || [])
        .map((m) => m.id)
        .filter((id) => /^(gpt|chatgpt|o\d)/i.test(id) && !/(audio|realtime|transcribe|tts|image|embed|search|moderation|whisper|dall|sora|instruct)/i.test(id))
        .sort()
        .reverse();
    }
    const res = await fetch("https://api.anthropic.com/v1/models?limit=100", {
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }
    });
    if (!res.ok) throw await apiError(res);
    const data = await res.json();
    return (data.data || []).map((m) => m.id).filter((id) => /^claude/i.test(id));
  }

  /* tutor (optional): { apiPrompt, offline } — see DD_GEMINI.askTutor */
  async function sendPrompt(promptText, tutor = null) {
    const prompt = String(promptText || "").trim();
    if (!prompt || busy) return;

    busy = true;
    el("geminiSendBtn").disabled = true;
    el("geminiInput").value = "";

    const tUser = nowTime();
    appendMessage({ role: "user", text: prompt, time: tUser });
    history.push({ role: "user", text: prompt, time: tUser });
    persistHistory();
    showTyping();

    const live = isLive();
    try {
      const result = live
        ? await callLive(tutor?.apiPrompt || prompt, tutor ? 2400 : undefined)
        : tutor?.offline
          ? await tutor.offline()
          : await generateSmartResponse(prompt);
      hideTyping();
      const tBot = nowTime();
      appendMessage({ role: "bot", ...result, time: tBot, stream: true });
      history.push({
        role: "bot",
        text: result.text,
        time: tBot,
        sourceLabel: result.sourceLabel || "",
        isLiveSource: Boolean(result.isLiveSource),
        sources: result.sources || [],
        citations: result.citations || [],
        followups: result.followups || [],
        thumb: result.thumb || ""
      });
      persistHistory();
    } catch (err) {
      hideTyping();
      appendMessage({
        role: "bot",
        isError: true,
        sourceLabel: "Connection Error",
        html: `<p><strong>${escapeHtml(live ? ENGINES[config.provider].name : "AskAzmuth")} error:</strong> ${escapeHtml(err.message || "Request failed.")}</p><p>Check your key in <strong>⚙ Settings</strong>, or tap <em>Free</em> at the top of the chat to keep chatting with live Wikipedia, weather &amp; Google News.</p>`
      });
    } finally {
      busy = false;
      el("geminiSendBtn").disabled = false;
      el("geminiInput")?.focus();
    }
  }

  function renderWelcome() {
    el("geminiMessages").innerHTML = "";
    appendMessage({
      role: "bot",
      sourceLabel: "AskAzmuth",
      isLiveSource: true,
      text: `**Welcome to AskAzmuth!**\n\nI work right away with **no API key needed**:\n- **Ask about any person or topic** *(live Wikipedia)*\n- **Check live weather in any city** *(Open-Meteo)*\n- **Get real headlines** *(Google News India)*\n- **Summarize articles** or tap the **mic** to speak\n- Want full AI answers? Tap **Gemini**, **ChatGPT** or **Claude** above and add your own API key.`,
      followups: ["60-sec briefing", "Who is Sundar Pichai?", "Weather in Chennai", "Live news on cricket"]
    });
  }

  function restoreOrWelcome() {
    const wrap = el("geminiMessages");
    if (!wrap) return;
    if (Array.isArray(history) && history.length > 0) {
      wrap.innerHTML = "";
      history.slice(-20).forEach((m) => appendMessage({ ...m, stream: false }));
    } else {
      renderWelcome();
    }
  }

  function initVoiceInput() {
    const micBtn = el("geminiMicBtn");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!micBtn) return;
    if (!SR) {
      micBtn.title = "Voice input not supported in this browser";
      micBtn.style.opacity = "0.4";
      return;
    }
    micBtn.addEventListener("click", () => {
      if (listening && recognition) {
        recognition.stop();
        return;
      }
      recognition = new SR();
      recognition.lang = window.DD_SETTINGS?.get?.()?.voice?.lang || "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      listening = true;
      micBtn.classList.add("is-listening");
      recognition.onresult = (e) => {
        const spoken = e.results?.[0]?.[0]?.transcript || "";
        if (spoken) {
          el("geminiInput").value = spoken;
          sendPrompt(spoken);
        }
      };
      recognition.onerror = () => {
        listening = false;
        micBtn.classList.remove("is-listening");
      };
      recognition.onend = () => {
        listening = false;
        micBtn.classList.remove("is-listening");
      };
      try {
        recognition.start();
      } catch (_) {
        listening = false;
        micBtn.classList.remove("is-listening");
      }
    });
  }

  function exportTranscript() {
    const lines = history.map((m) => `[${m.time || ""}] ${m.role === "user" ? "You" : "AskAzmuth"}: ${m.text}`);
    const blob = new Blob([lines.join("\n\n") || "No messages yet."], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `askazmuth-chat-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function init() {
    if (!el("geminiDrawer")) return;
    updateModeUI();
    restoreOrWelcome();
    initVoiceInput();

    el("geminiFabBtn")?.addEventListener("click", () => openDrawer());
    el("geminiNavBtn")?.addEventListener("click", () => openDrawer());
    el("geminiCloseBtn")?.addEventListener("click", closeDrawer);
    el("geminiBackdrop")?.addEventListener("click", closeDrawer);
    el("geminiExportBtn")?.addEventListener("click", exportTranscript);

    /* "Answer with" switch, under the drawer's header */
    const head = el("geminiDrawer").querySelector(".gemini-drawer__head");
    if (head && !el("aiEngineBar")) {
      const bar = document.createElement("div");
      bar.className = "ai-engine-bar";
      bar.id = "aiEngineBar";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "Who answers your questions");
      bar.innerHTML = `<button type="button" class="ai-engine" data-ai-engine="free"><span class="ai-engine__dot" aria-hidden="true"></span>Free</button>
        ${Object.entries(ENGINES)
          .map(([p, e]) => `<button type="button" class="ai-engine ai-engine--${p}" data-ai-engine="${p}"><span class="ai-engine__dot" aria-hidden="true"></span>${e.name}<span class="ai-engine__add" aria-hidden="true">+</span><span class="ai-engine__need ai-sr">, add your key</span></button>`)
          .join("")}`;
      head.after(bar);
    }
    const settingsBtn = el("geminiSettingsBtn");
    if (settingsBtn) {
      settingsBtn.title = "Connect Gemini, ChatGPT or Claude";
      settingsBtn.setAttribute("aria-label", "AI settings: connect Gemini, ChatGPT or Claude");
      settingsBtn.setAttribute("aria-expanded", "false");
      settingsBtn.setAttribute("aria-controls", "geminiSettingsPanel");
    }

    let paneEngine = ENGINES[config.provider] ? config.provider : "gemini";
    const panel = el("geminiSettingsPanel");
    const noteFor = (p) => {
      const e = ENGINES[p];
      const cost = p === "gemini"
        ? "Google gives free Gemini keys with daily limits."
        : `${e.name} needs an ${e.company} API account with billing set up, and what you use is charged to that account. A ${p === "openai" ? "ChatGPT Plus" : "Claude Pro"} subscription doesn't include API use.`;
      return `${cost} Your key is saved only in this browser and sent only to ${e.company}. Don't save it on a shared computer. Without a key, Smart Live Mode still answers from live Wikipedia, Open-Meteo weather, Google News India and this edition.`;
    };
    const modelOptions = (p) => {
      const list = [...ENGINES[p].models];
      (config.found[p] || []).forEach((id) => {
        if (!list.some(([m]) => m === id)) list.push([id, "available to your key"]);
      });
      const current = modelOf(p);
      if (!list.some(([m]) => m === current)) list.push([current, "saved"]);
      return list.map(([m, d]) => `<option value="${escapeHtml(m)}"${m === current ? " selected" : ""}>${escapeHtml(m)} (${escapeHtml(d)})</option>`).join("");
    };
    const showStatus = (cls, msg) => {
      const s = el("geminiTestStatus");
      if (!s) return;
      s.hidden = false;
      s.className = `gemini-test-status${cls ? ` ${cls}` : ""}`;
      s.textContent = msg;
    };
    function renderSettings() {
      if (!panel) return;
      const p = paneEngine;
      const e = ENGINES[p];
      panel.innerHTML = `
        <div class="gemini-settings__head"><span>Connect an AI model</span></div>
        <div class="ai-tabs" role="group" aria-label="AI model to set up">
          ${Object.entries(ENGINES)
            .map(([k, x]) => `<button type="button" class="ai-tab ai-tab--${k}" data-ai-tab="${k}" aria-pressed="${k === p}">${x.name}${keyOf(k) ? '<span class="ai-tab__ok"><span class="ai-sr">, key saved</span><span aria-hidden="true"> ✓</span></span>' : ""}</button>`)
            .join("")}
        </div>
        <div class="gemini-settings__row"><span>${e.company} ${e.name}</span><a class="gemini-settings__link" href="${e.keyUrl}" target="_blank" rel="noopener noreferrer">${e.keyLabel} ↗</a></div>
        <label>${e.name} API key
          <input class="gemini-settings__input" id="aiKeyInput" type="password" placeholder="${e.keyHint} (stored only in this browser)" autocomplete="off" spellcheck="false" />
        </label>
        <label>Model
          <select class="gemini-settings__select" id="aiModelSelect">${modelOptions(p)}</select>
        </label>
        ${e.search ? `<div class="gemini-settings__row"><label for="geminiSearchToggle" class="ai-inline-label">Google Search Grounding (live news)</label><input type="checkbox" id="geminiSearchToggle"${config.grounding ? " checked" : ""} /></div>` : ""}
        <div class="gemini-settings__actions">
          <button class="ad-card__btn" type="button" data-ai-save style="padding:0.42rem 0.9rem;font-size:0.76rem">Save and use ${e.name}</button>
          <button class="tool-chip" type="button" data-ai-test>Test key</button>
          ${keyOf(p) ? '<button class="tool-chip" type="button" data-ai-remove>Remove key</button>' : ""}
          <button class="tool-chip" type="button" data-ai-free>Use Free Mode</button>
        </div>
        <p class="gemini-test-status" id="geminiTestStatus" role="status" hidden></p>
        <p class="gemini-settings__note">${noteFor(p)}</p>`;
      el("aiKeyInput").value = keyOf(p);
    }
    function openSettings(p, askForKey = false) {
      if (!panel) return;
      paneEngine = p;
      renderSettings();
      panel.classList.add("is-open");
      settingsBtn?.setAttribute("aria-expanded", "true");
      if (askForKey) {
        showStatus("", `Paste your own ${ENGINES[p].name} API key, then choose "Save and use ${ENGINES[p].name}".`);
        el("aiKeyInput")?.focus();
      }
    }
    function closeSettings() {
      panel?.classList.remove("is-open");
      settingsBtn?.setAttribute("aria-expanded", "false");
    }
    function setProvider(p) {
      const before = isLive() ? config.provider : "free";
      config.provider = p;
      saveConfig();
      updateModeUI();
      if (before === p) return;
      appendMessage({
        role: "bot",
        sourceLabel: p === "free" ? "Free Live Mode" : ENGINES[p].name,
        isLiveSource: true,
        text: p === "free"
          ? "Switched to **Smart Live Mode (free)**. I'll answer from live Wikipedia, Open-Meteo weather, Google News India and this edition."
          : `Now answering with **${ENGINES[p].name}** (${modelOf(p)}). Ask anything!`
      });
    }

    el("aiEngineBar")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ai-engine]");
      if (!b) return;
      const p = b.dataset.aiEngine;
      if (p === "free") {
        closeSettings();
        setProvider("free");
      } else if (!keyOf(p)) openSettings(p, true);
      else {
        closeSettings();
        setProvider(p);
      }
    });

    settingsBtn?.addEventListener("click", () => {
      if (panel?.classList.contains("is-open")) closeSettings();
      else openSettings(ENGINES[config.provider] ? config.provider : paneEngine);
    });

    panel?.addEventListener("click", async (e) => {
      const tab = e.target.closest("[data-ai-tab]");
      if (tab) {
        paneEngine = tab.dataset.aiTab;
        renderSettings();
        panel.querySelector(`[data-ai-tab="${paneEngine}"]`)?.focus();
        return;
      }
      const p = paneEngine;
      const name = ENGINES[p].name;
      if (e.target.closest("[data-ai-save]")) {
        const key = el("aiKeyInput").value.trim();
        if (!key) {
          showStatus("is-err", `Paste your ${name} API key first.`);
          el("aiKeyInput").focus();
          return;
        }
        config.keys[p] = key;
        config.models[p] = el("aiModelSelect").value;
        if (p === "gemini" && el("geminiSearchToggle")) config.grounding = el("geminiSearchToggle").checked;
        config.provider = p;
        saveConfig();
        updateModeUI();
        closeSettings();
        appendMessage({
          role: "bot",
          sourceLabel: name,
          isLiveSource: true,
          text: `Connected **${name}** (${modelOf(p)})${p === "gemini" && config.grounding ? " with **Google Search Grounding**" : ""}. Ask anything!`
        });
        el("geminiInput")?.focus();
      } else if (e.target.closest("[data-ai-test]")) {
        const key = el("aiKeyInput").value.trim();
        if (!key) {
          showStatus("is-err", `Paste your ${name} API key first.`);
          return;
        }
        showStatus("", "Testing your key…");
        try {
          const found = await listModels(p, key);
          if (paneEngine !== p) return;
          config.found[p] = found.slice(0, 40);
          saveConfig();
          const picked = el("aiModelSelect").value;
          el("aiModelSelect").innerHTML = modelOptions(p);
          el("aiModelSelect").value = picked;
          showStatus(
            "is-ok",
            found.includes(picked)
              ? `✓ Your key works and can use ${picked}. Choose "Save and use ${name}".`
              : found.length
                ? `✓ Your key works, but ${picked} isn't in your account's list. Pick one of the ${found.length} models now in the Model menu.`
                : `✓ Your key works, but ${ENGINES[p].company} didn't list any chat models for it. Check your ${ENGINES[p].company} account, or save and try a question.`
          );
        } catch (err) {
          showStatus("is-err", `✕ Test failed: ${String(err.message).replace(/\.+$/, "")}. Check your key.`);
        }
      } else if (e.target.closest("[data-ai-remove]")) {
        delete config.keys[p];
        delete config.found[p];
        if (config.provider === p) config.provider = "free";
        saveConfig();
        updateModeUI();
        renderSettings();
        el("aiKeyInput")?.focus();
        showStatus("is-ok", `${name} key removed from this browser.`);
        appendMessage({
          role: "bot",
          sourceLabel: "Free Live Mode",
          isLiveSource: true,
          text: `Your **${name}** key was removed from this browser. Smart Live Mode is answering now, with live Wikipedia, Open-Meteo and Google News.`
        });
      } else if (e.target.closest("[data-ai-free]")) {
        closeSettings();
        setProvider("free");
      }
    });
    updateModeUI();

    el("geminiClearBtn")?.addEventListener("click", () => {
      history = [];
      lastCitations = [];
      lastTopic = "";
      persistHistory();
      renderWelcome();
    });

    el("geminiContextClear")?.addEventListener("click", () => setContext(null));

    el("geminiForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      sendPrompt(el("geminiInput").value);
    });

    el("geminiQuickChips")?.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-gprompt]");
      if (chip) sendPrompt(chip.dataset.gprompt);
    });

    el("geminiMessages")?.addEventListener("click", (e) => {
      const fup = e.target.closest("[data-g-followup]");
      if (fup) {
        sendPrompt(fup.dataset.gFollowup);
        return;
      }
      const openBtn = e.target.closest("[data-g-open]");
      if (openBtn) {
        const article = ALL_ARTICLES.find((a) => a.id === openBtn.dataset.gOpen);
        if (article && window.DD_OPEN_ARTICLE) {
          closeDrawer();
          window.DD_OPEN_ARTICLE(article);
        }
        return;
      }
      const copyBtn = e.target.closest("[data-g-copy]");
      if (copyBtn) {
        const msg = copyBtn.closest(".gemini-msg");
        navigator.clipboard?.writeText(msg?.dataset.plainText || "").catch(() => {});
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
        return;
      }
      const speakBtn = e.target.closest("[data-g-speak]");
      if (speakBtn) {
        const msg = speakBtn.closest(".gemini-msg");
        const plain = (msg?.dataset.plainText || "").replace(/\*\*|\*/g, "");
        if (window.DD_SETTINGS?.speak) {
          window.DD_SETTINGS.speak(plain);
        } else if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(plain));
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el("geminiDrawer")?.classList.contains("is-open")) {
        closeDrawer();
        return;
      }
      const tag = document.activeElement?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
      if (!inInput && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "g") {
        if (el("geminiDrawer")?.classList.contains("is-open")) closeDrawer();
        else openDrawer();
      }
    });

    /* Public API kept 100% compatible with app.js */
    window.DD_GEMINI = {
      open: openDrawer,
      summarizeArticle(article) {
        openDrawer(article);
        sendPrompt(`Summarize this article in crisp key takeaways: "${article.title}"`);
      },
      explainArticle(article) {
        openDrawer(article);
        sendPrompt(`Explain this article simply (ELI5) and why it matters: "${article.title}"`);
      },
      briefSection(section) {
        if (!section) return openDrawer();
        setContext(null);
        openDrawer();
        sendPrompt(`Summarize the latest verified ${section.name} news briefing`);
      },
      /* Study tutor for the Education Hub.
         label     – what the student sees as their message
         apiPrompt – full instruction sent to the connected AI (Gemini, ChatGPT or Claude)
         offline   – async fallback used in free mode; returns { text, sourceLabel, ... } */
      askTutor({ label, apiPrompt, offline }) {
        setContext(null);
        openDrawer();
        sendPrompt(label, { apiPrompt, offline });
      },
      lookupWikipedia: fetchWikipedia
    };
  }

  init();
})();
