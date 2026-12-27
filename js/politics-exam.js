/* ==========================================================================
   Daily Dose — Politics desk for UPSC and TNPSC aspirants (js/politics-exam.js)

   On index.html#section/politics:
   - Each story shows the syllabus paper it belongs to (UPSC or TNPSC), whether
     it matters for Prelims or Mains, and the Articles or Acts to know.
   - Topic filters, for the stories and for the live Google News feed. Crime and
     viral live stories are hidden by default because they are rarely exam topics.
   - Practice questions behind every story. A wrong answer goes to the
     dashboard's Mistake notebook; a finished set earns study points.
   - "Revise this" puts a story on the dashboard's spaced-revision schedule.
   - The article reader gets an "Exam lens" box for the same stories.

   The questions live at the end of DD_EDU_DATA.QUIZ_BANK (js/education-data.js),
   tagged with the story id they belong to. Progress uses the same saved keys as
   the dashboard (js/revise.js, js/education-hub.js), so it belongs to the
   student's profile and syncs with it:
     dd-edu-mistakes-v1      wrong answers, cleared after two right in a row
     dd-edu-review-v1        "news:<story id>" revision items
     dd-edu-news-answers-v1  { questionId: { d: day, ok } } last answer here
     dd-edu-daily-log-v1     study points; dd-edu-streak-v2 the streak
   A PIN-locked profile can still practise, but nothing is saved.
   Hooks: js/app.js calls decorateSection() and decorateReader();
   js/google-news.js calls decorateLive() after the live feed loads.
   ========================================================================== */

(() => {
  const DATA = window.DD_EDU_DATA;
  if (!DATA || !Array.isArray(DATA.QUIZ_BANK)) return;

  const KEY = {
    track: "dd-edu-track-mode-v2",
    bi: "dd-edu-bi-mode-v2",
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    review: "dd-edu-review-v1",
    mistakes: "dd-edu-mistakes-v1",
    answers: "dd-edu-news-answers-v1",
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked"
  };
  /* Correct answers in a row that clear a mistake (same as js/revise.js) */
  const FIX_AFTER = 2;

  const EXAMS = { upsc: "UPSC", tnpsc: "TNPSC" };

  const TOPICS = {
    parl: "Parliament & Elections",
    fed: "Centre, States & UTs",
    econ: "Economy & Banking",
    gov: "Governance & Safety",
    court: "Courts & Rights",
    intl: "International"
  };

  /* What each Politics story (js/sections.js) means for the exams */
  const STORIES = {
    "pol-asansol-mine-2026": {
      short: "Asansol coal mine blast: mine safety",
      topics: ["gov"],
      upsc: "GS-III · Disaster Management",
      tnpsc: "Unit II · Current Events",
      stage: ["Prelims", "Mains"],
      know: ["Union List Entry 55", "Mines Act, 1952", "DM Act, 2005"],
      mains: "Mining accidents keep happening in India. Examine the gaps in how safety rules are enforced, and suggest a way forward."
    },
    "pol-delimitation-2026": {
      short: "Delimitation and women's reservation",
      topics: ["parl", "fed"],
      upsc: "GS-II · Parliament & Elections",
      tnpsc: "Unit V · Indian Polity",
      stage: ["Prelims", "Mains"],
      know: ["Art. 82", "Art. 170", "Art. 330A", "Art. 332A", "Art. 334A"],
      mains: "Freezing seat shares on the 1971 census protects States that controlled their population, but weakens equal representation. Discuss both sides."
    },
    "pol-winter-session-2026": {
      short: "Parliament's Winter Session and GST bills",
      topics: ["parl", "econ"],
      upsc: "GS-II · Parliament",
      tnpsc: "Unit V · Indian Polity",
      stage: ["Prelims"],
      know: ["Art. 85", "Art. 108", "Art. 279A"],
      mains: "How does the GST Council reflect cooperative federalism? Discuss with examples of how it decides."
    },
    "pol-banking-reforms-2026": {
      short: "Public sector bank governance reforms",
      topics: ["econ"],
      upsc: "GS-III · Banking",
      tnpsc: "Unit VI · Indian Economy",
      stage: ["Prelims", "Mains"],
      know: ["SBI Act, 1955", "Banking Regulation Act, 1949"],
      mains: "Examine the governance problems of public sector banks and the case for reforming how their boards work."
    },
    "pol-delhi-laws-2026": {
      short: "Delhi special provisions law and Article 239AA",
      topics: ["fed"],
      upsc: "GS-II · Union Territories",
      tnpsc: "Unit V · Indian Polity",
      stage: ["Prelims", "Mains"],
      know: ["Art. 239", "Art. 239AA", "69th Amendment"],
      mains: "Discuss how Article 239AA divides power between Delhi's elected government and the Lieutenant Governor."
    }
  };
  Object.values(STORIES).forEach((s) => { s.desk = "politics"; });

  /* What each Artificial Intelligence story (js/sections.js) means for the exams */
  const AI_TOPICS = {
    basics: "AI basics",
    research: "Research & science",
    work: "Jobs & economy",
    infra: "Chips & computing",
    policy: "Law & policy",
    ethics: "Ethics & safety"
  };
  Object.assign(STORIES, {
    "ai-science-breakthrough-2026": {
      desk: "artificial-intelligence",
      short: "AI in mathematics and science",
      topics: ["research", "basics"],
      upsc: "GS-III · Science & Technology",
      tnpsc: "Unit II · Current Events (Science)",
      stage: ["Prelims", "Mains"],
      know: ["Turing test (1950)", "Dartmouth, 1956", "Machine learning"],
      mains: "AI systems now help with mathematical proofs and research. Discuss how AI could change scientific research in India, and the risks of relying on it."
    },
    "ai-agentic-workflows-2026": {
      desk: "artificial-intelligence",
      short: "AI agents at work",
      topics: ["work", "basics"],
      upsc: "GS-III · Science & Tech, Economy",
      tnpsc: "Unit II · Current Events (Science)",
      stage: ["Prelims", "Mains"],
      know: ["Large language model", "GPT = Generative Pre-trained Transformer", "NLP"],
      mains: "AI agents can now do multi-step office and coding work. Examine the effect on jobs in India's IT and services sector, and what skilling should change."
    },
    "ai-turboquant-infra-2026": {
      desk: "artificial-intelligence",
      short: "Chips, memory and the cost of AI",
      topics: ["infra"],
      upsc: "GS-III · Science & Technology",
      tnpsc: "Unit I · General Science",
      stage: ["Prelims"],
      know: ["GPU", "Context window", "IndiaAI Mission (2024)", "Bhashini"],
      mains: "Computing power has become a strategic resource. Discuss what India needs, in chips, data centres and talent, to build its own AI capacity."
    },
    "ai-safety-regulation-2026": {
      desk: "artificial-intelligence",
      short: "AI safety, deepfakes and the law",
      topics: ["policy", "ethics"],
      upsc: "GS-III · Cyber Security · GS-IV Ethics",
      tnpsc: "Unit II · Current Events",
      stage: ["Prelims", "Mains"],
      know: ["IT Act, 2000", "DPDP Act, 2023", "CERT-In", "Helpline 1930"],
      mains: "Deepfakes threaten trust in elections and in public life. Examine India's legal tools against them, and suggest how to balance innovation with safety."
    }
  });
  Object.entries(STORIES).forEach(([id, s]) => { s.id = id; });

  /* Live Google News headlines: a likely syllabus topic for each, and the
     crime and viral stories that are rarely exam material */
  const LIVE_RULES = [
    ["parl", /\b(parliament|lok sabha|rajya sabha|speaker|session|bills?|elections?|polls?|bypolls?|by-elections?|voters?|voting|evms?|delimitation|mlas?|mps?|constituenc(y|ies)|assembly|manifesto|alliance|coalition|opposition|bjp|congress|party)\b/i],
    ["court", /\b(supreme court|high court|cji|judges?|collegium|judiciary|judicial|verdict|constitution bench|petition|plea|tribunal|fundamental rights?)\b/i],
    ["fed", /\b(governors?|lieutenant governor|lt governor|chief ministers?|cm|centre|union territor(y|ies)|statehood|president'?s rule|federal(ism)?|state government|panchayats?|municipal)\b/i],
    ["econ", /\b(gst|budget|tax(es)?|rbi|banks?|banking|econom(y|ic)|gdp|inflation|tariffs?|trade|subsid(y|ies)|fiscal|finance)\b/i],
    ["intl", /\b(china|pakistan|bangladesh|nepal|sri lanka|bhutan|myanmar|maldives|russia|ukraine|israel|iran|summit|bilateral|foreign (minister|policy|secretary)|external affairs|treaty|g20|brics|quad|sco|united nations)\b/i],
    ["gov", /\b(schemes?|polic(y|ies)|ministry|ministers?|cabinet|government|disaster|safety|reforms?|niti aayog|census|commission)\b/i]
  ];
  const INTL_CAPS = /\b(US|UN|UK|EU|UAE)\b/;
  const OFF_RE = /\b(murder(ed|s)?|kill(ed|s|ing)?|behead(ed|ing)?|rape[ds]?|molest\w*|stabb(ed|ing)|shot dead|body found|suicide|arrest(ed|s)?|robbery|theft|loot(ed)?|viral|video|gutkha|slap(ped)?|drunk|dead|dies|died|horoscope|actor|actress|bollywood|ipl)\b/i;
  const STRONG_RE = /\b(parliament|lok sabha|rajya sabha|bill|amendment|constitution(al)?|supreme court|high court|collegium|judiciary|election commission|governor|cabinet|policy|scheme|ministry|budget|gst|rbi|delimitation|census)\b/i;

  const AI_LIVE_RULES = [
    ["research", /\b(research|science|scientists?|study|discover(y|ies)|maths?|mathematic(s|al)|proofs?|healthcare|medical|drug|iit|iisc|university|paper)\b/i],
    ["work", /\b(jobs?|layoffs?|hiring|employ(ment|ees?)|workers?|workforce|skills?|skilling|startups?|funding|investment|it (sector|firms?|companies)|tcs|infosys|wipro|hcl)\b/i],
    ["infra", /\b(chips?|semiconductors?|gpus?|nvidia|data cent(re|er)s?|compute|computing|cloud|supercomputer|servers?|power|energy)\b/i],
    ["policy", /\b(polic(y|ies)|law|laws|rules?|regulat(e|ion|ions|or|ors)|bill|act|ministry|meity|government|govt|indiaai|mission|guidelines?|framework|summit)\b/i],
    ["ethics", /\b(deepfakes?|fake|misinformation|safety|safe|bias|privacy|ethic(s|al)|scams?|fraud|cyber|copyright|consent|harm)\b/i],
    ["basics", /\b(chatgpt|gemini|claude|llms?|language models?|chatbots?|agents?|agentic|generative|genai|openai|anthropic|google deepmind)\b/i]
  ];
  const AI_OFF_RE = /\b(horoscope|actor|actress|bollywood|ipl|cricket|discount|sale|offer|deal|price drop|unboxing|review:|smartphone launch|launch date|murder(ed)?|kill(ed|s)?|arrest(ed)?)\b/i;
  const AI_STRONG_RE = /\b(artificial intelligence|machine learning|ai model|llm|deepfake|indiaai|policy|regulation|research|chips?|semiconductor)\b/i;

  const DESKS = {
    politics: {
      name: "Politics",
      topics: TOPICS,
      rules: LIVE_RULES,
      caps: [INTL_CAPS, "intl"],
      off: OFF_RE,
      strong: STRONG_RE,
      offWhat: ["crime or viral story", "crime or viral stories"],
      intro: "Each story shows the syllabus paper it belongs to. Practise the questions behind it, then add it to your revision.",
      note: "Story details such as dates and seat numbers come from news reports. Check them on PIB or PRS India before you learn them. The practice questions test settled facts from the Constitution and Acts.",
      readerNote: "Dates and numbers in this story come from news reports. Check them on PIB or PRS India before you learn them.",
      extra: () => `<a class="pe-tree" href="how-india-is-governed.html">
        <span class="pe-tree__icon" aria-hidden="true">◆</span>
        <span class="pe-tree__text"><strong>How India is governed</strong><span>An interactive tree of the Union, State, District and Local government: who does what, who is accountable, and practice questions.</span></span>
        <span class="pe-tree__go" aria-hidden="true">Explore →</span>
      </a>`
    },
    "artificial-intelligence": {
      name: "AI",
      topics: AI_TOPICS,
      rules: AI_LIVE_RULES,
      caps: null,
      off: AI_OFF_RE,
      strong: AI_STRONG_RE,
      offWhat: ["shopping or entertainment story", "shopping or entertainment stories"],
      intro: "AI is part of Science & Technology (UPSC GS-III) and the Ethics paper, and of TNPSC General Science and Current Events. Learn the key words first, then practise the questions behind each story.",
      note: "Company news, dates and product names come from news reports and change fast. Check them on PIB or MeitY before you learn them. The practice questions test settled facts.",
      readerNote: "Company news and dates in this story come from news reports. Check them on PIB or MeitY before you learn them.",
      extra: () => `<a class="pe-tree" href="ai-tech-lab.html">
        <span class="pe-tree__icon" aria-hidden="true">🧪</span>
        <span class="pe-tree__text"><strong>AI &amp; Tech Lab</strong><span>27 hands-on activities: train a tiny AI, spot deepfakes, see a chatbot and the internet work in 3D, and learn to code in your browser.</span></span>
        <span class="pe-tree__go" aria-hidden="true">Open the lab →</span>
      </a>${window.DD_AI_TERMS ? window.DD_AI_TERMS.html() : ""}`
    }
  };
  let desk = "politics";
  const D = () => DESKS[desk] || DESKS.politics;

  function classify(title, slug = "politics") {
    const d = DESKS[slug] || DESKS.politics;
    const text = String(title || "");
    const offTopic = d.off.test(text) && !d.strong.test(text);
    if (offTopic) return { topics: [], offTopic };
    const topics = d.rules.filter(([, re]) => re.test(text)).map(([k]) => k);
    if (d.caps && d.caps[0].test(text) && !topics.includes(d.caps[1])) topics.push(d.caps[1]);
    return { topics, offTopic };
  }

  /* ---------- Small helpers ---------- */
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
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const biMode = () => {
    try {
      const m = localStorage.getItem(KEY.bi);
      if (["en", "ta", "side"].includes(m)) return m;
    } catch (_) {}
    return "side";
  };
  const storedExam = () => {
    try {
      return localStorage.getItem(KEY.track) === "tnpsc" ? "tnpsc" : "upsc";
    } catch (_) {
      return "upsc";
    }
  };

  /* A PIN-protected profile whose PIN was not entered in this tab */
  const locked = () => {
    try {
      const id = localStorage.getItem(KEY.active);
      const list = JSON.parse(localStorage.getItem(KEY.profiles) || "[]");
      const p = Array.isArray(list) ? list.find((x) => x && x.id === id) : null;
      return Boolean(p && p.pinHash && sessionStorage.getItem(KEY.unlocked) !== p.id);
    } catch (_) {
      return false;
    }
  };

  /* Points and streak, counted like the other study tools */
  const logPoints = (action, on = true) => {
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const saved = log[k];
    const today = typeof saved === "number" ? { earlier: saved } : saved && typeof saved === "object" ? saved : {};
    if (on) today[action] = 1;
    else delete today[action];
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
    bumpStreak();
    logPoints(action);
  };
  /* Lets the homepage's dashboard button and preview recount */
  const announce = () => window.dispatchEvent(new Event("dd-study-change"));

  /* Question ids match js/revise.js, so the Mistake notebook finds these questions */
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  const qidOf = (q) => `q${hash(`${q.track}|${q.q}`)}`;
  const questionsFor = (storyId, exam) => DATA.QUIZ_BANK.filter((q) => q.story === storyId && (!exam || q.track === exam));
  const deskStories = () => Object.keys(STORIES).filter((id) => STORIES[id].desk === desk);
  const allQuestions = (exam) => deskStories().flatMap((id) => questionsFor(id, exam));

  function recordAnswer(q, correct) {
    const id = qidOf(q);
    const now = dayKey();
    const answers = readJSON(KEY.answers, {});
    answers[id] = { d: now, ok: correct };
    save(KEY.answers, answers);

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

  function scoreFor(storyId, exam) {
    const qs = questionsFor(storyId, exam);
    const answers = readJSON(KEY.answers, {});
    const seen = qs.map((q) => answers[qidOf(q)]).filter(Boolean);
    return { total: qs.length, answered: seen.length, right: seen.filter((a) => a.ok).length };
  }

  /* ---------- "Revise this": the dashboard's spaced-revision schedule ---------- */
  const reviewId = (storyId) => `news:${storyId}`;
  const inRevision = (storyId) => Boolean(readJSON(KEY.review, {})[reviewId(storyId)]);

  function setRevision(story, on) {
    const all = readJSON(KEY.review, {});
    const id = reviewId(story.id);
    if (on) {
      if (!all[id]) {
        all[id] = { kind: "news", tracks: ["upsc", "tnpsc"], t: story.short, stage: 0, due: dayKey(1), last: dayKey(), href: `index.html#article/${story.id}` };
      }
      earn(`newsrev-${story.id}`);
    } else {
      delete all[id];
      logPoints(`newsrev-${story.id}`, false);
    }
    save(KEY.review, all);
  }

  /* ---------- Toast ---------- */
  let toastEl = null;
  let toastTimer = 0;
  function toast(html) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "pe-toast";
      toastEl.setAttribute("role", "status");
      document.body.append(toastEl);
    }
    /* Shown above an open dialog, in its top layer */
    const top = [...document.querySelectorAll("dialog[open]")].pop();
    if (top && toastEl.parentElement !== top) top.append(toastEl);
    else if (!top && toastEl.parentElement !== document.body) document.body.append(toastEl);
    toastEl.innerHTML = html;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 6500);
  }

  function toggleRevise(storyId) {
    const story = STORIES[storyId];
    if (!story) return;
    if (locked()) {
      toast('🔒 Your profile is locked with a PIN, so nothing is saved. <a href="login.html">Unlock it</a> to add stories to your revision.');
      return;
    }
    const on = !inRevision(storyId);
    setRevision(story, on);
    syncState();
    announce();
    toast(on
      ? '✓ Added to your revision. It comes back tomorrow in <a href="dashboard.html#revision">Revision &amp; Mistakes</a>.'
      : "Removed from your revision.");
  }

  /* ---------- Section page ---------- */
  let host = null;
  const view = { exam: "upsc", topic: "all", showOff: false };

  const btnRevise = (id) => {
    const on = inRevision(id);
    return `<button type="button" class="pe-btn" data-pe-revise="${id}" aria-pressed="${on}">${on ? "✓ In revision" : "＋ Revise this"}</button>`;
  };
  const practiceLabel = (id, exam) => {
    const n = questionsFor(id, exam).length;
    return `✎ Practise ${plural(n, "question", "questions")}`;
  };

  function cardHtml(s) {
    const exam = view.exam;
    return `
      <div class="pe-tags">
        <span class="pe-tag pe-tag--paper"><b>${EXAMS[exam]}</b> ${esc(s[exam])}</span>
        <span class="pe-tag">${s.stage.join(" + ")}</span>
        <span class="pe-tag pe-tag--know" title="Know these for the exam">${esc(s.know.slice(0, 3).join(" · "))}</span>
      </div>
      <div class="pe-acts">
        <button type="button" class="pe-btn pe-btn--primary" data-pe-practice="${s.id}">${practiceLabel(s.id, exam)}</button>
        ${btnRevise(s.id)}
        <span class="pe-score" data-pe-score="${s.id}" hidden></span>
      </div>`;
  }

  function lensHtml() {
    return `
      <div class="pe-lens__top">
        <div class="pe-lens__intro">
          <span class="pe-kicker"><span class="i3d i3d--glyph" data-i3d="syllabus">📋</span> For UPSC &amp; TNPSC aspirants</span>
          <h2 class="pe-lens__title" id="peLensTitle">Study this desk</h2>
          <p>${D().intro}</p>
        </div>
        <div class="pe-exam" role="group" aria-label="Show tags and questions for">
          ${Object.entries(EXAMS).map(([k, label]) => `<button type="button" data-pe-exam="${k}" aria-pressed="${view.exam === k}">${label}</button>`).join("")}
        </div>
      </div>
      ${D().extra()}
      <div class="pe-filters" role="group" aria-label="Filter stories by syllabus topic"></div>
      <div class="pe-lens__foot">
        <p class="pe-stats"></p>
        <div class="pe-lens__acts">
          <button type="button" class="pe-btn pe-btn--primary" data-pe-all></button>
          <a class="pe-btn" href="dashboard.html#revision">Revision &amp; Mistakes →</a>
        </div>
      </div>
      <p class="pe-note">${D().note}</p>
      <p class="pe-empty" hidden>No stories on this topic right now. <button type="button" class="pe-btn pe-btn--ghost" data-pe-topic="all">Show all stories</button></p>`;
  }

  /* Topic chips, with how many stories (verified and live) each has */
  function paintChips() {
    if (!host) return;
    const box = host.querySelector(".pe-filters");
    if (!box) return;
    const cards = [...host.querySelectorAll("[data-pe-topics]")].filter((c) => c.dataset.peOff !== "1" || view.showOff);
    const count = (t) => cards.filter((c) => t === "all" || c.dataset.peTopics.split(" ").includes(t)).length;
    if (view.topic !== "all" && !count(view.topic)) view.topic = "all";
    const had = document.activeElement?.dataset?.peTopic;
    box.innerHTML = ["all", ...Object.keys(D().topics)]
      .map((t) => [t, count(t)])
      .filter(([t, n]) => t === "all" || n > 0)
      .map(([t, n]) => `<button type="button" class="pe-chip" data-pe-topic="${t}" aria-pressed="${view.topic === t}">${t === "all" ? "All stories" : D().topics[t]} <span class="pe-chip__n">${n}<span class="pe-sr"> ${n === 1 ? "story" : "stories"}</span></span></button>`)
      .join("");
    if (had) box.querySelector(`[data-pe-topic="${had}"]`)?.focus();
  }

  function applyFilter() {
    if (!host) return;
    let shown = 0;
    host.querySelectorAll("[data-pe-topics]").forEach((card) => {
      const off = card.dataset.peOff === "1";
      const match = view.topic === "all" || card.dataset.peTopics.split(" ").includes(view.topic);
      const visible = match && (!off || view.showOff);
      card.classList.toggle("pe-is-hidden", !visible);
      if (visible) shown++;
    });
    const empty = host.querySelector(".pe-empty");
    if (empty) empty.hidden = shown > 0;
    host.querySelectorAll("[data-pe-topic]").forEach((b) => {
      if (b.closest(".pe-filters")) b.setAttribute("aria-pressed", String(b.dataset.peTopic === view.topic));
    });
  }

  /* Progress numbers and button states, updated in place so focus stays put */
  function syncState() {
    const rev = readJSON(KEY.review, {});
    document.querySelectorAll("[data-pe-revise]").forEach((b) => {
      const on = Boolean(rev[reviewId(b.dataset.peRevise)]);
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "✓ In revision" : "＋ Revise this";
    });
    document.querySelectorAll("[data-pe-score]").forEach((el) => {
      const exam = el.closest(".pe-reader") ? storedExam() : view.exam;
      const sc = scoreFor(el.dataset.peScore, exam);
      el.hidden = !sc.answered;
      el.textContent = sc.answered ? `Last try: ${sc.right} of ${sc.total} right` : "";
    });
    if (!host) return;
    const exam = view.exam;
    const qs = allQuestions(exam);
    const answers = readJSON(KEY.answers, {});
    const mistakes = readJSON(KEY.mistakes, {});
    const done = qs.filter((q) => answers[qidOf(q)]).length;
    const open = qs.filter((q) => {
      const m = mistakes[qidOf(q)];
      return m && !m.fixed;
    }).length;
    const inRev = deskStories().filter((id) => rev[reviewId(id)] && !rev[reviewId(id)].done).length;
    const stats = host.querySelector(".pe-stats");
    if (stats) {
      stats.innerHTML = done || open || inRev
        ? `<span><strong>${done} of ${qs.length}</strong> ${EXAMS[exam]} questions answered</span><span><strong>${open}</strong> in your Mistake notebook</span><span><strong>${inRev}</strong> ${inRev === 1 ? "story" : "stories"} in revision</span>`
        : `<span><strong>${qs.length}</strong> ${EXAMS[exam]} practice questions from today's stories</span><span>Your answers are saved to your study dashboard</span>`;
    }
    const all = host.querySelector("[data-pe-all]");
    if (all) all.textContent = `✎ Practise all ${qs.length} ${EXAMS[exam]} questions`;
  }

  function paintCards() {
    if (!host) return;
    host.querySelectorAll(".pe-card").forEach((box) => {
      const s = STORIES[box.dataset.peStory];
      if (s) box.innerHTML = cardHtml(s);
    });
    host.querySelectorAll(".pe-exam [data-pe-exam]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.peExam === view.exam)));
    syncState();
  }

  function decorateSection(container, section) {
    host = null;
    if (container) delete container.dataset.peDesk;
    if (!container || !section || !DESKS[section.slug]) return;
    desk = section.slug;
    host = container;
    container.dataset.peDesk = desk;
    view.exam = storedExam();
    view.topic = "all";
    view.showOff = false;

    const hero = container.querySelector(".section-hero");
    const lens = document.createElement("section");
    lens.className = "pe-lens";
    lens.setAttribute("aria-labelledby", "peLensTitle");
    lens.innerHTML = lensHtml();
    if (hero) hero.after(lens);
    else container.prepend(lens);

    container.querySelectorAll(".section-lead-card[data-article-id], .sec-card[data-article-id]").forEach((card) => {
      const s = STORIES[card.dataset.articleId];
      if (!s || s.desk !== desk) return;
      card.dataset.peTopics = s.topics.join(" ");
      const body = card.querySelector(".section-lead-card__body, .sec-card__body");
      if (!body) return;
      const box = document.createElement("div");
      box.className = "pe-card";
      box.dataset.peStory = s.id;
      const meta = body.querySelector(".sec-meta-row");
      if (meta) body.insertBefore(box, meta);
      else body.append(box);
    });

    if (!container.dataset.peBound) {
      container.dataset.peBound = "1";
      bindSection(container);
    }
    paintCards();
    paintChips();
    applyFilter();
  }

  function bindSection(container) {
    container.addEventListener("click", (e) => {
      if (!host) return;
      const t = e.target.closest("[data-pe-practice], [data-pe-revise], [data-pe-exam], [data-pe-topic], [data-pe-all], [data-pe-showoff]");
      if (!t || !container.contains(t)) return;
      /* Keep the click from opening the story behind the button (js/app.js) */
      e.stopPropagation();
      if (t.dataset.pePractice) openPractice({ storyId: t.dataset.pePractice, exam: view.exam, from: t });
      else if (t.dataset.peRevise) toggleRevise(t.dataset.peRevise);
      else if (t.dataset.peExam) {
        view.exam = t.dataset.peExam;
        paintCards();
      } else if (t.dataset.peTopic) {
        view.topic = t.dataset.peTopic;
        applyFilter();
        if (t.closest(".pe-empty")) host.querySelector('.pe-filters [data-pe-topic="all"]')?.focus();
      } else if (t.hasAttribute("data-pe-all")) openPractice({ exam: view.exam, from: t });
      else if (t.hasAttribute("data-pe-showoff")) {
        view.showOff = !view.showOff;
        t.setAttribute("aria-pressed", String(view.showOff));
        t.textContent = view.showOff ? "Hide them" : "Show them";
        paintChips();
        applyFilter();
      }
    });
    /* Enter or Space on these buttons presses them instead of opening the story */
    container.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.closest?.(".pe-card button, .pe-tags")) e.stopPropagation();
    });
  }

  /* After js/google-news.js draws the live feed */
  function decorateLive(slug, el) {
    if (slug !== desk || !DESKS[slug] || !host || !el || !host.contains(el)) return;
    let off = 0;
    el.querySelectorAll(".gnews-card").forEach((card) => {
      if (card.dataset.peTopics !== undefined) return;
      const title = card.querySelector(".gnews-card__title")?.textContent || "";
      const { topics, offTopic } = classify(title, slug);
      card.dataset.peTopics = topics.join(" ");
      if (offTopic) {
        card.dataset.peOff = "1";
        off++;
      }
      const tags = offTopic
        ? '<span class="pe-tag pe-tag--off">Not an exam topic</span>'
        : topics.slice(0, 2).map((t) => `<span class="pe-tag">${D().topics[t]}</span>`).join("");
      const body = card.querySelector(".gnews-card__body");
      if (tags && body) {
        const row = document.createElement("div");
        row.className = "pe-tags pe-tags--live";
        row.innerHTML = tags;
        body.prepend(row);
      }
    });
    if (off) {
      const head = el.querySelector(".gnews-sec-head");
      const bar = document.createElement("div");
      bar.className = "pe-livebar";
      bar.innerHTML = `<span>${off === 1 ? `1 ${D().offWhat[0]} is` : `${off} ${D().offWhat[1]} are`} hidden because they are rarely exam topics.</span>
        <button type="button" class="pe-btn pe-btn--ghost" data-pe-showoff aria-pressed="${view.showOff}">${view.showOff ? "Hide them" : "Show them"}</button>`;
      if (head) head.after(bar);
      else el.prepend(bar);
    }
    paintChips();
    applyFilter();
  }

  /* ---------- Article reader ---------- */
  function decorateReader(article, bodyEl) {
    const s = article && STORIES[article.id];
    if (!s || !bodyEl) return;
    desk = s.desk;
    const exam = storedExam();
    const box = document.createElement("aside");
    box.className = "pe-reader";
    box.dataset.peDesk = s.desk;
    box.setAttribute("aria-labelledby", "peReaderTitle");
    box.innerHTML = `
      <div class="pe-reader__head">
        <span class="pe-kicker"><span class="i3d i3d--glyph" data-i3d="syllabus">📋</span> Exam lens</span>
        <h3 class="pe-reader__title" id="peReaderTitle">How this story helps your UPSC and TNPSC prep</h3>
      </div>
      <dl class="pe-reader__grid">
        <div><dt>UPSC</dt><dd>${esc(s.upsc)} · ${s.stage.join(" + ")}</dd></div>
        <div><dt>TNPSC</dt><dd>${esc(s.tnpsc)}</dd></div>
        <div class="pe-wide"><dt>Know these</dt><dd>${esc(s.know.join(" · "))}</dd></div>
        <div class="pe-wide"><dt>Mains angle</dt><dd>${esc(s.mains)}</dd></div>
      </dl>
      <p class="pe-note">${(DESKS[s.desk] || DESKS.politics).readerNote}</p>
      <div class="pe-acts">
        <button type="button" class="pe-btn pe-btn--primary" data-pe-practice="${s.id}">${practiceLabel(s.id, exam)} (${EXAMS[exam]})</button>
        ${btnRevise(s.id)}
        <span class="pe-score" data-pe-score="${s.id}" hidden></span>
      </div>`;
    const related = bodyEl.querySelector(".related-stories");
    if (related) bodyEl.insertBefore(box, related);
    else bodyEl.append(box);
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-pe-practice], [data-pe-revise]");
      if (!t) return;
      if (t.dataset.pePractice) openPractice({ storyId: s.id, exam, from: t });
      else toggleRevise(s.id);
    });
    syncState();
  }

  /* ---------- Practice dialog ---------- */
  let dlg = null;
  let run = null;

  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement("dialog");
    dlg.className = "pe-dlg";
    dlg.setAttribute("aria-labelledby", "peDlgTitle");
    dlg.innerHTML = `<div class="pe-dlg__body"></div><button type="button" class="pe-dlg__x" data-pe-close aria-label="Close practice">✕</button>`;
    document.body.append(dlg);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) {
        dlg.close();
        return;
      }
      const t = e.target.closest("[data-pe-opt], [data-pe-next], [data-pe-close], [data-pe-again], [data-pe-revise]");
      if (!t || !run) return;
      if (t.dataset.peOpt !== undefined) answer(Number(t.dataset.peOpt));
      else if (t.hasAttribute("data-pe-next")) {
        run.i++;
        if (run.i < run.qs.length) showQuestion();
        else showSummary();
      } else if (t.hasAttribute("data-pe-again")) {
        run = { ...run, i: 0, picks: [], wrong: 0, fixed: 0 };
        showQuestion();
      } else if (t.dataset.peRevise) toggleRevise(t.dataset.peRevise);
      else if (t.hasAttribute("data-pe-close")) dlg.close();
    });
    dlg.addEventListener("close", () => {
      const from = run?.from;
      run = null;
      syncState();
      if (from && from.isConnected) from.focus();
    });
    return dlg;
  }

  function openPractice({ storyId = "", exam, from }) {
    const qs = storyId ? questionsFor(storyId, exam) : allQuestions(exam);
    if (!qs.length) return;
    ensureDialog();
    run = { storyId, exam, qs, i: 0, picks: [], wrong: 0, fixed: 0, readOnly: locked(), from };
    dlg.dataset.peDesk = desk;
    showQuestion();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#peDlgTitle")?.focus();
  }

  const titleOf = () => (run.storyId ? `Practice: ${STORIES[run.storyId].short}` : `Practice: today's ${D().name} stories`);
  const lockNote = () =>
    run.readOnly
      ? '<p class="pe-note pe-note--lock">🔒 Your profile is locked with a PIN, so these answers will not be saved. <a href="login.html">Unlock it</a> to keep your progress.</p>'
      : "";

  function showQuestion() {
    const q = run.qs[run.i];
    const bi = biMode();
    const story = STORIES[q.story];
    dlg.querySelector(".pe-dlg__body").innerHTML = `
      <p class="pe-dlg__kicker">${EXAMS[q.track]} practice · Question ${run.i + 1} of ${run.qs.length}</p>
      <h2 class="pe-dlg__title" id="peDlgTitle" tabindex="-1">${esc(titleOf())}</h2>
      ${lockNote()}
      <div class="pe-tags">
        <span class="pe-tag pe-tag--paper">${esc(q.topic)}</span>
        ${run.storyId ? "" : `<span class="pe-tag">From: ${esc(story.short)}</span>`}
      </div>
      <p class="pe-dlg__q" id="peDlgQ">${bi === "ta" ? `<span lang="ta">${esc(q.qTa || q.q)}</span>` : esc(q.q)}</p>
      ${bi === "side" && q.qTa ? `<p class="pe-dlg__ta" lang="ta">${esc(q.qTa)}</p>` : ""}
      <div class="pe-opts" role="group" aria-labelledby="peDlgQ">
        ${q.opts
          .map((o, i) => `<button type="button" class="pe-opt" data-pe-opt="${i}"><span class="pe-opt__key" aria-hidden="true">${"ABCD"[i]}</span><span class="pe-opt__text">${esc(o)}</span><span class="pe-opt__mark"></span></button>`)
          .join("")}
      </div>
      <div class="pe-fb" role="status"></div>
      <div class="pe-dlg__foot"></div>`;
  }

  function answer(i) {
    if (run.picks[run.i] !== undefined) return;
    const q = run.qs[run.i];
    const ok = i === q.ans;
    run.picks[run.i] = i;
    const result = run.readOnly ? "" : recordAnswer(q, ok);
    if (!ok) run.wrong++;
    if (result === "fixed") run.fixed++;

    const body = dlg.querySelector(".pe-dlg__body");
    body.querySelectorAll("[data-pe-opt]").forEach((b) => {
      const k = Number(b.dataset.peOpt);
      b.disabled = true;
      if (k === q.ans) {
        b.classList.add("is-right");
        b.querySelector(".pe-opt__mark").textContent = "✓ Correct answer";
      } else if (k === i) {
        b.classList.add("is-wrong");
        b.querySelector(".pe-opt__mark").textContent = "✗ Your answer";
      }
    });
    let note = "";
    if (!run.readOnly) {
      if (!ok) note = result === "again" ? "It's still in your Mistake notebook." : "Saved to your Mistake notebook.";
      else if (result === "fixed") note = "That clears it from your Mistake notebook.";
      else if (result === "right") note = "One more right answer clears it from your Mistake notebook.";
    }
    body.querySelector(".pe-fb").innerHTML = `
      <p class="pe-fb__verdict ${ok ? "is-right" : "is-wrong"}"><strong>${ok ? "✓ Correct" : "✗ Not quite"}</strong>${note ? ` ${note}` : ""}</p>
      <p class="pe-fb__exp">${esc(q.exp)}</p>`;
    const last = run.i === run.qs.length - 1;
    const foot = body.querySelector(".pe-dlg__foot");
    foot.innerHTML = `<button type="button" class="pe-btn pe-btn--primary" data-pe-next>${last ? "See your score" : "Next question →"}</button>`;
    foot.querySelector("button").focus();
    if (!run.readOnly) announce();
  }

  function showSummary() {
    const total = run.qs.length;
    const right = run.qs.filter((q, i) => run.picks[i] === q.ans).length;
    if (!run.readOnly) {
      earn(`news-${run.storyId || "all"}`);
      announce();
    }
    const lines = [];
    if (run.readOnly) lines.push("Nothing was saved because your profile is locked.");
    else {
      if (run.wrong) lines.push(`${plural(run.wrong, "wrong answer is", "wrong answers are")} in your Mistake notebook. Two right answers in a row clear each one.`);
      if (run.fixed) lines.push(`${plural(run.fixed, "mistake", "mistakes")} cleared 🎉`);
      lines.push("This practice counts towards today's study goal.");
    }
    const pct = Math.round((right / total) * 100);
    dlg.querySelector(".pe-dlg__body").innerHTML = `
      <p class="pe-dlg__kicker">${EXAMS[run.exam]} practice · Finished</p>
      <h2 class="pe-dlg__title" id="peDlgTitle" tabindex="-1">You got ${right} of ${total} right</h2>
      <div class="pe-sum-bar" role="img" aria-label="${pct}% correct"><span style="width:${pct}%"></span></div>
      ${lines.map((l) => `<p class="pe-sum-line">${l}</p>`).join("")}
      <ol class="pe-sum-list">
        ${run.qs
          .map((q, i) => {
            const ok = run.picks[i] === q.ans;
            const stem = q.q.replace(/\s*\n\s*/g, " ");
            return `<li class="${ok ? "is-right" : "is-wrong"}"><span class="pe-sum-mark" aria-hidden="true">${ok ? "✓" : "✗"}</span><span><span class="pe-sr">${ok ? "Right: " : "Wrong: "}</span>${esc(stem.length > 110 ? `${stem.slice(0, 107)}…` : stem)}</span></li>`;
          })
          .join("")}
      </ol>
      <div class="pe-dlg__foot">
        ${run.storyId ? btnRevise(run.storyId) : ""}
        <a class="pe-btn" href="dashboard.html#revision">Open Revision &amp; Mistakes →</a>
        <button type="button" class="pe-btn" data-pe-again>Practise again</button>
        <button type="button" class="pe-btn pe-btn--primary" data-pe-close>Done</button>
      </div>`;
    dlg.querySelector("#peDlgTitle")?.focus();
  }

  window.DD_POL_EXAM = { decorateSection, decorateReader, decorateLive, classify, stories: STORIES, desks: Object.keys(DESKS) };
})();
