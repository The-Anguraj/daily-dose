/* ==========================================================================
   Daily Dose — Live Google News India (en-IN) + Image-Rich Publisher Feeds
   Matches: https://news.google.com/home?hl=en-IN&gl=IN&ceid=IN%3Aen
   Strategy:
   1. Fetches real Google News India RSS (hl=en-IN&gl=IN&ceid=IN:en)
   2. Fetches image-rich companion publisher RSS (NDTV, The Hindu, BBC News)
      because Google News RSS often omits og:image thumbnails in XML.
   3. Renders REAL photographs in every section card + Article Reader Modal,
      caches results in localStorage, refreshes the Breaking News Ticker, and
      auto-loads on the homepage and every dedicated Section Page.
   ========================================================================== */

(() => {
  const CACHE_KEY = "dd-gnews-in-v3";
  const REGION_KEY = "dd-gnews-region";
  const DAY_STAMP_KEY = "dd-live-day-stamp-v1";
  const MAX_AGE_HOURS = 48; // Strictly drop news older than 48 hours
  const LOW_VALUE_RE =
    /\b(bigg boss|horoscope|zodiac|tarot|rashifal|viral video|netizens react|troll|trolled|gossip|dating rumour|rumour|rumor|bikini|oops moment|wardrobe malfunction|weight loss trick|cheap deal|amazon sale|flipkart sale|lottery|dream11|betting|meme)\b/i;

  function isFreshAndValuable(item) {
    if (!item || !item.title || item.title.length < 18) return false;
    if (LOW_VALUE_RE.test(item.title)) return false;
    if (item.pubDate) {
      const dt = new Date(item.pubDate);
      if (!Number.isNaN(dt.getTime())) {
        const ageHours = (Date.now() - dt.getTime()) / 3600000;
        if (ageHours > MAX_AGE_HOURS) return false;
      }
    }
    return true;
  }

  function syncLiveDateHeader() {
    const el = document.getElementById("todayDateLabel");
    if (!el) return;
    const now = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    el.textContent = `Today (${now})`;
  }

  function clearStaleDayCache() {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const prev = localStorage.getItem(DAY_STAMP_KEY);
      if (prev && prev !== today) {
        localStorage.removeItem(CACHE_KEY);
      }
      localStorage.setItem(DAY_STAMP_KEY, today);
    } catch (_) {}
  }

  const REGIONS = {
    IN: { hl: "en-IN", gl: "IN", ceid: "IN:en", label: "India (EN)" },
    US: { hl: "en-US", gl: "US", ceid: "US:en", label: "US (EN)" },
    GB: { hl: "en-GB", gl: "GB", ceid: "GB:en", label: "UK (EN)" }
  };

  /* Direct image-rich publisher RSS feeds paired per section */
  const IMAGE_FEEDS = {
    top: [
      "https://feeds.feedburner.com/NdtvNews-TopStories",
      "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml",
      "https://www.thehindu.com/feeder/default.rss"
    ],
    politics: [
      "https://feeds.feedburner.com/ndtvnews-india-news",
      "https://www.thehindu.com/news/national/feeder/default.rss"
    ],
    business: [
      "https://feeds.bbci.co.uk/news/business/rss.xml",
      "https://www.thehindu.com/business/feeder/default.rss"
    ],
    education: [
      "https://timesofindia.indiatimes.com/rssfeeds/913168846.cms",
      "https://feeds.bbci.co.uk/news/education/rss.xml"
    ],
    entertainment: [
      "https://feeds.feedburner.com/ndtvmovies-latest",
      "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml"
    ],
    science: [
      "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"
    ],
    sports: [
      "https://www.thehindu.com/sport/feeder/default.rss",
      "https://feeds.bbci.co.uk/sport/rss.xml"
    ],
    "world-news": [
      "https://feeds.bbci.co.uk/news/world/rss.xml"
    ],
    climate: [
      "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"
    ],
    "artificial-intelligence": [
      "https://feeds.bbci.co.uk/news/technology/rss.xml",
      "https://feeds.feedburner.com/ndtvgadgets-latest"
    ]
  };

  function buildGoogleNewsUrl(slug = "top", regionCode = "IN") {
    const r = REGIONS[regionCode] || REGIONS.IN;
    const params = `hl=${r.hl}&gl=${r.gl}&ceid=${r.ceid}`;
    const topicMap = {
      business: "BUSINESS",
      entertainment: "ENTERTAINMENT",
      science: "SCIENCE",
      sports: "SPORTS",
      "world-news": "WORLD",
      politics: "NATION",
      technology: "TECHNOLOGY"
    };
    const searchMap = {
      education: "India education university CBSE",
      climate: "climate environment weather India",
      "artificial-intelligence": "artificial intelligence AI India"
    };
    if (topicMap[slug]) {
      return `https://news.google.com/rss/headlines/section/topic/${topicMap[slug]}?${params}`;
    }
    if (searchMap[slug]) {
      return `https://news.google.com/rss/search?q=${encodeURIComponent(searchMap[slug])}&${params}`;
    }
    return `https://news.google.com/rss?${params}`;
  }

  function extractImageFromHtml(html = "") {
    const match = String(html).match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
    return match ? match[1] : null;
  }

  function cleanTitleAndSource(rawTitle = "", explicitSource = "") {
    let title = String(rawTitle).trim();
    let source = String(explicitSource || "").trim();
    if (!source && title.includes(" - ")) {
      const idx = title.lastIndexOf(" - ");
      source = title.slice(idx + 3).trim();
      title = title.slice(0, idx).trim();
    }
    if (/search records found/i.test(source)) source = "NDTV News";
    return { title, source: source || "Google News IN" };
  }

  function formatRelativeDate(pubDateStr) {
    const dt = new Date(pubDateStr);
    if (Number.isNaN(dt.getTime())) return "Live update";
    const diffMin = Math.max(0, Math.round((Date.now() - dt.getTime()) / 60000));
    if (diffMin < 2) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  }

  function stripTags(html = "") {
    const div = document.createElement("div");
    div.innerHTML = html;
    return (div.textContent || div.innerText || "").replace(/\s+/g, " ").trim();
  }

  function artForSlug(slug) {
    const map = {
      business: "economy",
      politics: "court",
      education: "court",
      entertainment: "cinema",
      science: "space",
      sports: "wildlife",
      "world-news": "global",
      climate: "aurora",
      "artificial-intelligence": "robot"
    };
    return map[slug] || "global";
  }

  function normalizeItem(raw, slug, idx, fallbackLabel = "Google News") {
    const { title, source } = cleanTitleAndSource(raw.title, raw.source || fallbackLabel);
    let thumb =
      raw.thumbnail ||
      raw.enclosureLink ||
      extractImageFromHtml(raw.description) ||
      null;
    if (thumb && !/^https?:\/\//i.test(thumb)) thumb = null;

    const desc = stripTags(raw.description || "").replace(source, "").trim();
    const categoryLabel = window.DD_SECTIONS?.[slug]?.name || "India Top Stories";
    const badgeClass = window.DD_SECTIONS?.[slug]?.badgeClass || "badge--technology";

    return {
      id: `gnews-${slug}-${idx}-${title.slice(0, 12).toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      category: categoryLabel,
      badgeClass,
      title,
      excerpt:
        desc.length > 24 && desc !== title
          ? desc
          : `Latest coverage from ${source}. Click to open the full story.`,
      date: formatRelativeDate(raw.pubDate),
      pubDate: raw.pubDate || "",
      author: source,
      source,
      readTime: "Live brief",
      image: thumb,
      art: artForSlug(slug),
      url: raw.link || "",
      isLiveGoogleNews: true,
      body: [
        desc.length > 24 && desc !== title
          ? desc
          : `This live headline was pulled from ${source}.`,
        `Click "Read Original Article ↗" below to view full reporting and photos directly on ${source}.`
      ]
    };
  }

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch (_) { return {}; }
  }
  function writeCache(cache) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (_) {}
  }
  function getRegion() {
    try {
      const saved = localStorage.getItem(REGION_KEY);
      return saved && REGIONS[saved] ? saved : "IN";
    } catch (_) { return "IN"; }
  }
  function setRegion(code) {
    if (REGIONS[code]) try { localStorage.setItem(REGION_KEY, code); } catch (_) {}
  }

  /* Fetch any single RSS URL via rss2json -> fallback allorigins XML */
  async function fetchRssItems(rssUrl, slug, fallbackLabel) {
    /* 1. rss2json.com */
    try {
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.status === "ok" && Array.isArray(json.items) && json.items.length) {
          return json.items.slice(0, 10).map((it, i) =>
            normalizeItem(
              {
                title: it.title,
                link: it.link,
                pubDate: it.pubDate,
                description: it.description,
                thumbnail: it.thumbnail,
                enclosureLink: it.enclosure?.link,
                source: it.author || json.feed?.title
              },
              slug,
              i,
              fallbackLabel
            )
          );
        }
      }
    } catch (_) {}

    /* 2. allorigins raw XML */
    try {
      const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`, { cache: "no-store" });
      if (res.ok) {
        const xml = await res.text();
        const doc = new DOMParser().parseFromString(xml, "text/xml");
        const nodes = [...doc.querySelectorAll("item")].slice(0, 10);
        if (nodes.length) {
          return nodes.map((n, i) => {
            const media =
              n.getElementsByTagName("media:content")[0]?.getAttribute("url") ||
              n.getElementsByTagName("media:thumbnail")[0]?.getAttribute("url") ||
              n.querySelector("enclosure")?.getAttribute("url") ||
              null;
            return normalizeItem(
              {
                title: n.querySelector("title")?.textContent || "",
                link: n.querySelector("link")?.textContent || "",
                pubDate: n.querySelector("pubDate")?.textContent || "",
                description: n.querySelector("description")?.textContent || "",
                source: n.querySelector("source")?.textContent || "",
                thumbnail: media
              },
              slug,
              i,
              fallbackLabel
            );
          });
        }
      }
    } catch (_) {}

    return [];
  }

  /* Combined Google News India + Real-Image Publisher RSS Fetch */
  async function fetchLiveGoogleNews(slug = "top", regionCode = getRegion()) {
    const gUrl = buildGoogleNewsUrl(slug, regionCode);
    const companionUrls = IMAGE_FEEDS[slug] || IMAGE_FEEDS.top;

    /* Run image-rich feeds + Google News RSS in parallel */
    const results = await Promise.all([
      fetchRssItems(gUrl, slug, "Google News IN"),
      ...companionUrls.slice(0, 2).map((u) => fetchRssItems(u, slug, new URL(u).hostname.replace("www.", "")))
    ]);

    const gItems = results[0] || [];
    const pubItems = results.slice(1).flat();
    const withImages = pubItems.filter((it) => Boolean(it.image));
    const gWithImages = gItems.filter((it) => Boolean(it.image));

    /* Deduplicate by lowercase title prefix */
    const seen = new Set();
    const merged = [];
    const pushUnique = (list) => {
      for (const item of list) {
        const key = item.title.toLowerCase().slice(0, 42);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
      }
    };

    /* Prioritize REAL, FRESH (<48h), HIGH-VALUE items with photographs! */
    const fresh = (list) => list.filter(isFreshAndValuable);
    const sortByValue = (list) =>
      [...list].sort((a, b) => scoreImportance(b) - scoreImportance(a));

    pushUnique(sortByValue(fresh(withImages)));
    pushUnique(sortByValue(fresh(gWithImages)));
    pushUnique(sortByValue(fresh(gItems)));
    pushUnique(sortByValue(fresh(pubItems)));
    /* Safety fallback only if every RSS item lacked parseable timestamps */
    if (merged.length < 4) {
      pushUnique(sortByValue(withImages.filter((x) => !LOW_VALUE_RE.test(x.title))));
      pushUnique(sortByValue(gItems.filter((x) => !LOW_VALUE_RE.test(x.title))));
    }

    if (merged.length) {
      const finalItems = merged.slice(0, 8);
      const cache = readCache();
      cache[`${slug}_${regionCode}`] = { ts: Date.now(), items: finalItems };
      writeCache(cache);
      return {
        items: finalItems,
        live: true,
        withPhotoCount: finalItems.filter((x) => Boolean(x.image)).length
      };
    }

    const cached = readCache()[`${slug}_${regionCode}`];
    if (cached?.items?.length) {
      return {
        items: cached.items,
        live: false,
        cached: true,
        withPhotoCount: cached.items.filter((x) => Boolean(x.image)).length
      };
    }

    throw new Error("Could not reach Google News or publisher RSS feeds right now.");
  }

  function registerInGlobalStore(items) {
    if (!window.DD_DATA || !Array.isArray(window.DD_DATA.ALL_ARTICLES)) return;
    const ids = new Set(window.DD_DATA.ALL_ARTICLES.map((a) => a.id));
    for (const it of items) {
      if (!ids.has(it.id)) window.DD_DATA.ALL_ARTICLES.push(it);
    }
  }

  function renderPanelCards(items, targetEl) {
    if (!targetEl) return;
    targetEl.innerHTML = items
      .map((item) => {
        const safeImg = item.image
          ? `<img src="${item.image}" alt="${item.title.replace(/"/g, "&quot;")}" loading="lazy" referrerpolicy="no-referrer" data-gnews-img />`
          : "";
        return `
        <article class="gnews-card" data-article-id="${item.id}" tabindex="0">
          <div class="gnews-card__media media-box media-box--${item.art || "space"}">
            ${safeImg || `<div class="gnews-card__fallback">${item.category}</div>`}
            <span class="gnews-card__pub">${item.author}</span>
          </div>
          <div class="gnews-card__body">
            <h3 class="gnews-card__title">${item.title}</h3>
            <div class="gnews-card__foot">
              <time>${item.date}</time>
              ${item.url ? `<a class="gnews-card__ext" href="${item.url}" target="_blank" rel="noopener noreferrer" data-stop-card>Read ↗</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("");

    targetEl.querySelectorAll("img[data-gnews-img]").forEach((img) => {
      img.addEventListener("error", () => {
        const box = img.parentElement;
        img.remove();
        if (box && !box.querySelector(".gnews-card__fallback")) {
          const fb = document.createElement("div");
          fb.className = "gnews-card__fallback";
          fb.textContent = "Google News";
          box.prepend(fb);
        }
      });
    });

    targetEl.querySelectorAll("[data-stop-card]").forEach((a) => {
      a.addEventListener("click", (e) => e.stopPropagation());
    });
  }

  /* Hydrate every SVG placeholder card on the homepage with a REAL MATCHING story + photo */
  function hydrateSvgSlotsWithPhotos(allItemsByCategory) {
    const pools = {
      Entertainment: (allItemsByCategory.entertainment || []).filter((x) => x.image),
      Science: (allItemsByCategory.science || []).filter((x) => x.image),
      Technology: (allItemsByCategory["artificial-intelligence"] || []).filter((x) => x.image),
      Business: (allItemsByCategory.business || []).filter((x) => x.image),
      Economy: (allItemsByCategory.business || []).filter((x) => x.image),
      Sports: (allItemsByCategory.sports || []).filter((x) => x.image),
      Climate: (allItemsByCategory.climate || []).filter((x) => x.image),
      Politics: (allItemsByCategory.politics || []).filter((x) => x.image),
      National: (allItemsByCategory.top || []).filter((x) => x.image),
      Travel: (allItemsByCategory["world-news"] || []).filter((x) => x.image),
      default: Object.values(allItemsByCategory).flat().filter((x) => x.image)
    };
    const usedUrls = new Set();

    const pickStory = (cat) => {
      const candidates = [...(pools[cat] || []), ...(pools.default || [])];
      const fresh = candidates.find((c) => c.image && !usedUrls.has(c.image));
      if (fresh) {
        usedUrls.add(fresh.image);
        return fresh;
      }
      return candidates[0] || null;
    };

    /* Replace each card that still shows an inline .art-svg with a COHERENT real story + its own matching photo */
    const slots = document.querySelectorAll(
      ".hero-card .media-box svg.art-svg, .editors-feature__media svg.art-svg, .vertical-card__media svg.art-svg, .dark-card__media svg.art-svg, .dark-small-card__media svg.art-svg, .editorial-item__media svg.art-svg, .brief-card__media svg.art-svg"
    );

    const newArticles = [];
    slots.forEach((svg) => {
      const card = svg.closest("[data-article-id]");
      if (!card) return;
      const cat = card.dataset.category || "default";
      const story = pickStory(cat);
      if (!story || !story.image) return;

      /* Swap the SVG for the story's REAL matching photograph */
      const img = document.createElement("img");
      img.src = story.image;
      img.alt = story.title;
      img.loading = "eager";
      img.referrerPolicy = "no-referrer";
      img.dataset.fallbackArt = story.art || "global";
      svg.replaceWith(img);

      /* Sync the card's headline, excerpt, date, and click target so photo & text ALWAYS match 100% */
      const titleEl = card.querySelector(
        ".hero-card__title, .editors-feature__title, .vertical-card__title, .dark-card__title, .dark-small-card__title, .editorial-item__title, .brief-card__title"
      );
      if (titleEl) titleEl.textContent = story.title;

      const excerptEl = card.querySelector(".editors-feature__excerpt, .hero-card__excerpt");
      if (excerptEl && story.excerpt) excerptEl.textContent = story.excerpt;

      const edExcerptEl = card.querySelector(".editorial-item__excerpt");
      if (edExcerptEl && story.excerpt) {
        const cap = story.excerpt.charAt(0).toUpperCase();
        const rest = story.excerpt.slice(1);
        edExcerptEl.innerHTML = `<span class="drop-cap" aria-hidden="true">${cap}</span><span>${rest.replace(/</g, "&lt;")}</span>`;
      }

      const dateEl = card.querySelector("time");
      if (dateEl) dateEl.textContent = `${story.author} · ${story.date}`;

      /* Sync the card's category badge so the label matches the REAL hydrated story */
      const badgeEl = card.querySelector(".badge");
      if (badgeEl && story.category) {
        badgeEl.textContent = story.category;
        if (story.badgeClass) {
          badgeEl.className = badgeEl.className.replace(/badge--[a-z-]+/g, "").trim() + " " + story.badgeClass;
        }
      }

      card.dataset.articleId = story.id;
      newArticles.push(story);
    });

    /* Also hydrate the 4 Gray Category Strip cards with real photos matching each category */
    document.querySelectorAll(".category-card").forEach((catCard) => {
      const svg = catCard.querySelector(".category-card__media svg.art-svg");
      if (!svg) return;
      const catName = catCard.dataset.categoryJump || "Science";
      const poolKey = catName.includes("Artificial") ? "Technology" : catName;
      const story = pickStory(poolKey);
      if (!story || !story.image) return;
      const img = document.createElement("img");
      img.src = story.image;
      img.alt = catName;
      img.loading = "eager";
      img.referrerPolicy = "no-referrer";
      img.dataset.fallbackArt = story.art || "space";
      svg.replaceWith(img);
    });

    if (newArticles.length) registerInGlobalStore(newArticles);
  }

  async function autoHydrateHomepagePhotos() {
    try {
      const cats = ["top", "entertainment", "business", "science", "artificial-intelligence", "world-news", "climate", "sports"];
      const settled = await Promise.all(
        cats.map(async (slug) => {
          try {
            const res = await fetchLiveGoogleNews(slug, getRegion());
            return [slug, res.items];
          } catch (_) {
            return [slug, []];
          }
        })
      );
      const map = Object.fromEntries(settled);
      hydrateSvgSlotsWithPhotos(map);
      /* Keep breaking ticker updated with live top news */
      const topItems = map.top || [];
      if (topItems.length) {
        registerInGlobalStore(topItems);
        const grid = document.getElementById("gnewsGrid");
        const status = document.getElementById("gnewsStatusText");
        if (grid) renderPanelCards(topItems, grid);
        if (status) {
          status.textContent = `Live Google News (${REGIONS[getRegion()].label}) · ${topItems.length} stories · ${topItems.filter((x) => x.image).length} with photos`;
        }
        const tickerTrack = document.getElementById("tickerTrack");
        if (tickerTrack) {
          applyHourlyTop5Ticker(topItems, true);
        }
      }
    } catch (_) {}
  }

  async function syncAndRenderPanel(slug = "top", silentFail = false) {
    const panel = document.getElementById("gnewsLivePanel");
    const grid = document.getElementById("gnewsGrid");
    const status = document.getElementById("gnewsStatusText");
    const regionSel = document.getElementById("gnewsRegionSelect");
    if (!panel || !grid) return;

    const region = regionSel?.value || getRegion();
    if (!silentFail) {
      panel.hidden = false;
      grid.innerHTML = `<div class="gnews-loading">Loading Google News (${REGIONS[region].label}) + publisher photos...</div>`;
    }
    status.textContent = `Fetching live Google News ${REGIONS[region].label} headlines & images...`;

    try {
      const result = await fetchLiveGoogleNews(slug, region);
      registerInGlobalStore(result.items);
      renderPanelCards(result.items, grid);
      panel.hidden = false;
      status.textContent = result.live
        ? `Live Google News (${REGIONS[region].label}) · ${result.items.length} stories · ${result.withPhotoCount} with photos`
        : `Cached Google News (${REGIONS[region].label}) · ${result.items.length} stories`;

      /* Also refresh Breaking News Ticker with Top 5 most important hourly headlines */
      if (result.items.length) {
        applyHourlyTop5Ticker(result.items, false);
      }
    } catch (err) {
      if (silentFail) return;
      status.textContent = "Offline / Blocked — showing verified Google News India edition backup";
      const fallback = (window.DD_SECTION_ARTICLES || window.DD_DATA.ALL_ARTICLES).slice(0, 8);
      renderPanelCards(fallback, grid);
    }
  }

  async function syncSectionLive(slug, containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = `<div class="gnews-loading">Loading live Google News India (${slug}) stories with images...</div>`;
    try {
      const result = await fetchLiveGoogleNews(slug, getRegion());
      registerInGlobalStore(result.items);
      const heading = document.createElement("div");
      heading.className = "gnews-sec-head";
      heading.innerHTML = `<span>● Live Google News India · ${result.items.length} stories (${result.withPhotoCount} photos)</span><span class="gnews-sec-via">${result.live ? "Updated just now" : "Cached"}</span>`;
      const grid = document.createElement("div");
      grid.className = "gnews-grid gnews-grid--compact";
      renderPanelCards(result.items, grid);
      containerEl.innerHTML = "";
      containerEl.appendChild(heading);
      containerEl.appendChild(grid);
      /* Politics: syllabus topics on live stories, crime and viral stories hidden (js/politics-exam.js) */
      window.DD_POL_EXAM?.decorateLive?.(slug, containerEl);
    } catch (err) {
      containerEl.innerHTML = `<div class="gnews-loading">Connect to the internet to pull live Google News photos for this section. Verified stories are displayed above.</div>`;
    }
  }

  /* ========================================================================
     Hourly Top-5 Important Live News Ticker Engine
     - Scores headlines by major-event keywords + recency + deduplication
     - Strictly displays ONLY the Top 5 most important stories
     - Auto-checks every hour (aligned to top of each hour)
     - Marks newly arrived stories with a crisp "NEW" pill & toast alert
     ======================================================================== */
  const TICKER_STORE_KEY = "dd-hourly-ticker-v1";
  const IMPORTANT_RE =
    /\b(breaking|urgent|alert|india|pm|modi|parliament|supreme court|rbi|isro|nasa|election|budget|gdp|war|strike|ceasefire|deal|agreement|crash|cyclone|flood|earthquake|ai|gemini|record|historic|crisis|tariff|sanction|ban|bill)\b/gi;

  function scoreImportance(item) {
    const title = String(item.title || "");
    const kwHits = (title.match(IMPORTANT_RE) || []).length;
    let score = kwHits * 5;
    if (item.image) score += 2;
    /* Recency bonus from pubDate if available */
    if (item.pubDate || item.date) {
      const d = new Date(item.pubDate || item.date);
      if (!Number.isNaN(d.getTime())) {
        const ageHours = Math.max(0, (Date.now() - d.getTime()) / 3600000);
        if (ageHours <= 1) score += 12;
        else if (ageHours <= 3) score += 8;
        else if (ageHours <= 6) score += 5;
        else if (ageHours <= 12) score += 2;
      }
    }
    return score;
  }

  function pickTop5Important(items = []) {
    const seen = new Set();
    const ranked = [...items]
      .filter((it) => it && it.title)
      .map((it) => ({ it, score: scoreImportance(it) }))
      .sort((a, b) => b.score - a.score);

    const out = [];
    for (const entry of ranked) {
      const key = String(entry.it.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .slice(0, 42);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry.it);
      if (out.length === 5) break;
    }
    return out;
  }

  function showTickerUpdateToast(newCount) {
    const toast = document.getElementById("toast");
    if (!toast || newCount <= 0) return;
    toast.textContent = `🔴 Live Top 5 updated — ${newCount} new important stor${newCount === 1 ? "y" : "ies"} playing`;
    toast.classList.add("is-visible");
    clearTimeout(window.__ddToastTimer);
    window.__ddToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3600);
  }

  function applyHourlyTop5Ticker(items, silent = false) {
    const tickerTrack = document.getElementById("tickerTrack");
    if (!tickerTrack || !items?.length) return;

    const top5 = pickTop5Important(items);
    if (!top5.length) return;

    let prev = { titles: [], updatedAt: 0 };
    try {
      prev = JSON.parse(localStorage.getItem(TICKER_STORE_KEY) || "{}") || prev;
    } catch (_) {}
    const prevSet = new Set(Array.isArray(prev.titles) ? prev.titles : []);

    let newCount = 0;
    const tagged = top5.map((it, idx) => {
      const isNew = prevSet.size > 0 && !prevSet.has(it.title);
      if (isNew) newCount++;
      return { ...it, rank: idx + 1, isNew };
    });

    const doubled = [...tagged, ...tagged];
    tickerTrack.innerHTML = doubled
      .map(
        (it) =>
          `<button class="ticker__item" type="button" data-article-id="${it.id}"><span class="ticker__dot" aria-hidden="true"></span><span class="ticker__rank">#${it.rank}</span>${it.isNew ? `<span class="ticker__new-badge">NEW</span>` : ""}${String(it.title).replace(/</g, "&lt;")}</button>`
      )
      .join("");

    /* Persist latest Top 5 and update ● LIVE tooltip with hourly schedule */
    const now = new Date();
    const nextHour = new Date(now);
    nextHour.setHours(now.getHours() + 1, 0, 0, 0);
    const fmtTime = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    try {
      localStorage.setItem(
        TICKER_STORE_KEY,
        JSON.stringify({
          updatedAt: now.toISOString(),
          titles: top5.map((it) => it.title)
        })
      );
    } catch (_) {}

    const liveTag = document.querySelector(".ticker-live-tag");
    if (liveTag) {
      liveTag.title = `Top 5 Important News · Updated ${fmtTime(now)} · Next hourly check ${fmtTime(nextHour)}`;
    }

    if (!silent && newCount > 0) {
      showTickerUpdateToast(newCount);
    } else if (silent && newCount > 0 && prev.titles?.length) {
      showTickerUpdateToast(newCount);
    }
  }

  let hourlyTimerStarted = false;
  function scheduleHourlyTickerUpdates() {
    if (hourlyTimerStarted) return;
    hourlyTimerStarted = true;

    const runHourlyRefresh = async () => {
      try {
        const result = await fetchLiveGoogleNews("top", getRegion());
        if (result?.items?.length) {
          registerInGlobalStore(result.items);
          applyHourlyTop5Ticker(result.items, false);
        }
      } catch (_) {}
    };

    /* Align first refresh precisely to the top of the next hour, then every 60 minutes */
    const now = new Date();
    const msUntilNextHour =
      (60 - now.getMinutes()) * 60 * 1000 - now.getSeconds() * 1000 - now.getMilliseconds();
    const delay = Math.max(60 * 1000, msUntilNextHour);

    setTimeout(() => {
      runHourlyRefresh();
      setInterval(runHourlyRefresh, 60 * 60 * 1000);
    }, delay);
  }

  function init() {
    clearStaleDayCache();
    syncLiveDateHeader();
    scheduleHourlyTickerUpdates();
    const openBtn = document.getElementById("gnewsSyncBtn");
    const closeBtn = document.getElementById("gnewsCloseBtn");
    const refreshBtn = document.getElementById("gnewsRefreshBtn");
    const regionSel = document.getElementById("gnewsRegionSelect");
    const panel = document.getElementById("gnewsLivePanel");

    if (regionSel) {
      regionSel.value = getRegion();
      regionSel.addEventListener("change", () => {
        setRegion(regionSel.value);
        syncAndRenderPanel("top");
        const activeHash = location.hash.startsWith("#section/") ? location.hash.replace("#section/", "") : null;
        if (activeHash) syncSectionLive(activeHash, document.getElementById("secGnewsResults"));
      });
    }

    openBtn?.addEventListener("click", () => {
      if (!panel.hidden && document.getElementById("gnewsGrid").children.length > 0) {
        panel.hidden = true;
      } else {
        syncAndRenderPanel("top");
      }
    });

    refreshBtn?.addEventListener("click", () => syncAndRenderPanel("top"));
    closeBtn?.addEventListener("click", () => {
      if (panel) panel.hidden = true;
    });

    window.DD_GNEWS = {
      fetchLive: fetchLiveGoogleNews,
      openLivePanel: syncAndRenderPanel,
      syncSectionLive,
      getRegion,
      setRegion
    };

    /* Auto-load active section OR silently hydrate homepage banners + cards with real photos */
    if (location.hash.startsWith("#section/")) {
      const slug = location.hash.replace("#section/", "");
      setTimeout(() => syncSectionLive(slug, document.getElementById("secGnewsResults")), 80);
    } else {
      setTimeout(() => autoHydrateHomepagePhotos(), 180);
    }
  }

  init();
})();
