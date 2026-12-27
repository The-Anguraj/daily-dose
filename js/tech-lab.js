/* ==========================================================================
   Daily Dose — AI & Tech Lab (js/tech-lab.js), on ai-tech-lab.html

   Two halves (tabs): "Understand AI & Tech" (15 activities) and "Learn to
   code" (12). Each <div data-mount="…"> is filled by a renderer below; the 3D
   models ([data-scene]) are drawn by js/tech-lab-3d.js with three.js.

   Study progress uses the dashboard's saved keys, so it belongs to the
   student's profile:
     dd-edu-daily-log-v1   study points (one per activity per day)
     dd-edu-streak-v2      streak
     dd-edu-mistakes-v1    wrong Computer Science answers (same ids as js/revise.js)
     dd-edu-lab-v1         this page's own state: daily answers, known words
   A PIN-locked profile can use everything, but nothing is saved.
   Code in the playground runs only in this browser: JavaScript in a sandboxed
   frame, Python with Pyodide in a worker, downloaded only when first used.
   ========================================================================== */

(() => {
  const L = window.DD_TECH_LAB;
  const DATA = window.DD_EDU_DATA || { QUIZ_BANK: [] };
  if (!L) return;

  const KEY = {
    log: "dd-edu-daily-log-v1",
    streak: "dd-edu-streak-v2",
    mistakes: "dd-edu-mistakes-v1",
    lab: "dd-edu-lab-v1", /* dd-edu-* keys are kept per student profile */
    profiles: "dd-profiles-v1",
    active: "dd-profile-active-v1",
    unlocked: "dd-profile-unlocked"
  };

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const readJSON = (k, fb) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || "null");
      return v && typeof v === "object" ? v : fb;
    } catch (_) {
      return fb;
    }
  };
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  };
  const dayKey = (off = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + off);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const shuffle = (a, seed = 1) => {
    const r = a.slice();
    let s = seed;
    for (let i = r.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* Study points and streak, counted like the other study tools */
  function earn(action) {
    if (locked()) return false;
    const log = readJSON(KEY.log, {});
    const k = dayKey();
    const saved = log[k];
    const today = typeof saved === "number" ? { earlier: saved } : saved && typeof saved === "object" ? saved : {};
    const fresh = !today[`lab-${action}`];
    today[`lab-${action}`] = 1;
    log[k] = today;
    save(KEY.log, log);
    const s = readJSON(KEY.streak, null);
    const alive = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s : { count: 0, last: "" };
    if (alive.last !== dayKey()) save(KEY.streak, { ...alive, count: (alive.count || 0) + 1, last: dayKey() });
    paintPoints();
    if (fresh) toast("✓ Counted towards today's study goal");
    return fresh;
  }
  const labState = () => readJSON(KEY.lab, null) || readJSON("dd-lab-v1", {});
  const setLab = (patch) => save(KEY.lab, { ...labState(), ...patch });

  function paintPoints() {
    const el = $("#tlPoints");
    if (!el) return;
    if (locked()) {
      el.innerHTML = '🔒 Your profile is locked with a PIN, so nothing here is saved. <a href="login.html">Unlock it</a> to keep your progress.';
      return;
    }
    const today = readJSON(KEY.log, {})[dayKey()] || {};
    const n = Object.keys(today).filter((k) => k.startsWith("lab-")).length;
    const s = readJSON(KEY.streak, null);
    const streak = s && (s.last === dayKey() || s.last === dayKey(-1)) ? s.count || 0 : 0;
    el.innerHTML = `<span><strong>${n}</strong> lab ${n === 1 ? "activity" : "activities"} done today</span><span><strong>${streak}</strong>-day study streak</span><a href="dashboard.html">Open your dashboard →</a>`;
  }

  let toastEl = null;
  let toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "tl-toast";
      toastEl.setAttribute("role", "status");
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 3200);
  }

  const codeBlock = (code, lang = "") => `<pre class="tl-code"${lang ? ` data-lang="${esc(lang)}"` : ""}><code>${esc(code)}</code></pre>`;
  const btn = (label, attrs = "", kind = "") => `<button type="button" class="tl-btn${kind ? ` tl-btn--${kind}` : ""}" ${attrs}>${label}</button>`;

  /* ---------- Generic one-question-at-a-time quiz ---------- */
  function quiz(mount, { items, render, check, done, key }) {
    let i = 0;
    let right = 0;
    const draw = () => {
      if (i >= items.length) {
        mount.innerHTML = `<div class="tl-card tl-result"><p class="tl-result__big">${right} / ${items.length}</p>${done(right, items.length)}<div class="tl-row">${btn("Try again", "data-q-again")}</div></div>`;
        if (key) earn(key);
        return;
      }
      mount.innerHTML = `<div class="tl-card"><p class="tl-step">${i + 1} of ${items.length}</p>${render(items[i], i)}<div class="tl-fb" role="status"></div><div class="tl-row tl-next"></div></div>`;
    };
    mount.addEventListener("click", (e) => {
      const t = e.target.closest("[data-q-pick], [data-q-next], [data-q-again]");
      if (!t) return;
      if (t.hasAttribute("data-q-again")) {
        i = 0;
        right = 0;
        draw();
        return;
      }
      if (t.hasAttribute("data-q-next")) {
        i++;
        draw();
        $(".tl-card", mount)?.querySelector("button")?.focus();
        return;
      }
      if ($(".tl-fb", mount).innerHTML) return;
      const pick = Number(t.dataset.qPick);
      const { ok, html, answer } = check(items[i], pick);
      if (ok) right++;
      $$("[data-q-pick]", mount).forEach((b) => {
        b.disabled = true;
        const k = Number(b.dataset.qPick);
        if (k === answer) b.classList.add("is-right");
        else if (k === pick) b.classList.add("is-wrong");
      });
      $(".tl-fb", mount).innerHTML = `<p class="tl-verdict ${ok ? "is-right" : "is-wrong"}"><strong>${ok ? "✓ Correct" : "✗ Not quite"}</strong></p>${html}`;
      const next = $(".tl-next", mount);
      next.innerHTML = btn(i === items.length - 1 ? "See your score" : "Next →", "data-q-next", "primary");
      next.querySelector("button").focus();
    });
    draw();
  }
  const optButtons = (opts) => `<div class="tl-opts">${opts.map((o, k) => `<button type="button" class="tl-opt" data-q-pick="${k}"><span class="tl-opt__k" aria-hidden="true">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;

  /* ======================= Part 1: Understand AI & Tech ======================= */

  /* 1. Train your own AI */
  function mangoColor(c) {
    const stops = [[77, 143, 42], [242, 193, 46], [240, 138, 36]];
    const [a, b, t] = c < 0.5 ? [stops[0], stops[1], c / 0.5] : [stops[1], stops[2], (c - 0.5) / 0.5];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  }
  const mangoSvg = (c, label) => `<svg class="tl-mango" viewBox="0 0 60 60" role="img" aria-label="${esc(label)}"><path d="M30 8c14 0 22 12 22 25S42 54 28 54 8 46 8 33 17 8 30 8z" fill="${mangoColor(c)}" stroke="rgba(0,0,0,.25)"/><path d="M30 8c2-4 6-6 10-5-2 4-6 6-10 5z" fill="#3f7a1f"/><ellipse cx="22" cy="24" rx="5" ry="8" fill="rgba(255,255,255,.28)"/></svg>`;
  const colourWord = (c) => (c < 0.3 ? "green" : c < 0.5 ? "green-yellow" : c < 0.7 ? "yellow" : "orange-yellow");

  function mountTrain(m) {
    const TRUTH = L.MANGO_TRUTH_CUT;
    const train = [0.08, 0.92, 0.35, 0.7, 0.18, 0.62, 0.45, 0.85, 0.28, 0.76].map((c, i) => ({ id: i, c }));
    const test = [0.12, 0.4, 0.5, 0.58, 0.62, 0.68, 0.88, 0.3];
    const labels = {};
    let model = null;
    const draw = () => {
      const n = Object.keys(labels).length;
      const hasBoth = Object.values(labels).includes(true) && Object.values(labels).includes(false);
      m.innerHTML = `
        <div class="tl-card">
          <p class="tl-step">Step 1 · Label the examples (${n} of ${train.length})</p>
          <p>Look at each mango's colour. Mark it ripe or not ripe, the way you would at the market.</p>
          <div class="tl-mangos">
            ${train.map((x) => `
              <div class="tl-mango-card">
                ${mangoSvg(x.c, `Mango ${x.id + 1}, ${colourWord(x.c)}`)}
                <div class="tl-seg" role="group" aria-label="Mango ${x.id + 1}">
                  <button type="button" data-lbl="${x.id}" data-v="1" aria-pressed="${labels[x.id] === true}">Ripe</button>
                  <button type="button" data-lbl="${x.id}" data-v="0" aria-pressed="${labels[x.id] === false}">Not ripe</button>
                </div>
              </div>`).join("")}
          </div>
          <div class="tl-row">
            ${btn("Step 2 · Train the AI", `data-train ${n >= 6 && hasBoth ? "" : "disabled"}`, "primary")}
            ${btn("Label them for me (honestly)", "data-honest")}
            ${btn("Add 3 wrong labels", "data-noise", "ghost")}
          </div>
          ${n >= 6 && !hasBoth ? '<p class="tl-note">Mark at least one ripe and one not-ripe mango so the AI has both kinds to learn from.</p>' : ""}
        </div>
        <div class="tl-train-out" aria-live="polite">${model ? resultHtml() : ""}</div>`;
    };
    const resultHtml = () => {
      const correct = test.filter((c) => (c > model) === (c > TRUTH)).length;
      return `
        <div class="tl-card">
          <p class="tl-step">Step 3 · What the AI learned</p>
          <p>It found a rule from your examples: <strong>mangoes more ${model > 0.5 ? "yellow-orange" : "yellow"} than this point are ripe.</strong></p>
          <div class="tl-gauge" aria-hidden="true"><span class="tl-gauge__mark" style="left:${(model * 100).toFixed(1)}%"><b>AI's line</b></span><span class="tl-gauge__mark tl-gauge__mark--truth" style="left:${TRUTH * 100}%"><b>Real line</b></span></div>
          <p class="tl-step">Step 4 · Test on 8 new mangoes it has never seen</p>
          <div class="tl-mangos tl-mangos--test">
            ${test.map((c, i) => {
              const say = c > model;
              const real = c > TRUTH;
              return `<div class="tl-mango-card ${say === real ? "is-right" : "is-wrong"}">${mangoSvg(c, `Test mango ${i + 1}`)}<span>AI: ${say ? "Ripe" : "Not ripe"}</span><span class="tl-mango-real">${say === real ? "✓ correct" : `✗ really ${real ? "ripe" : "not ripe"}`}</span></div>`;
            }).join("")}
          </div>
          <p class="tl-score"><strong>${correct} of ${test.length}</strong> correct.</p>
          <p>${correct >= 7 ? "Good examples made a good AI." : "Some of your labels taught it the wrong idea. That's 'garbage in, garbage out': an AI is only as good as its training data."} Real AI works the same way, with millions of examples instead of ten.</p>
        </div>`;
    };
    m.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.lbl) {
        labels[t.dataset.lbl] = t.dataset.v === "1";
        model = null;
      } else if (t.hasAttribute("data-honest")) {
        train.forEach((x) => { labels[x.id] = x.c > TRUTH; });
        model = null;
      } else if (t.hasAttribute("data-noise")) {
        train.forEach((x) => { if (labels[x.id] === undefined) labels[x.id] = x.c > TRUTH; });
        [3, 5, 9].forEach((i) => { labels[i] = !labels[i]; });
        model = null;
        toast("3 labels flipped: now train again and compare");
      } else if (t.hasAttribute("data-train")) {
        const ripe = train.filter((x) => labels[x.id] === true).map((x) => x.c);
        const unripe = train.filter((x) => labels[x.id] === false).map((x) => x.c);
        const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
        model = Math.min(0.97, Math.max(0.03, (avg(ripe) + avg(unripe)) / 2));
        earn("train");
      } else return;
      const keep = t.dataset.lbl ? `[data-lbl="${t.dataset.lbl}"][data-v="${t.dataset.v}"]` : null;
      draw();
      if (keep) $(keep, m)?.focus();
      else if (model) $(".tl-train-out", m)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    });
    draw();
  }

  /* 3. Prompt lab */
  function mountPrompt(m) {
    m.innerHTML = L.PROMPTS.map((p, i) => `
      <article class="tl-card tl-prompt">
        <h3>${esc(p.task)}</h3>
        <div class="tl-compare">
          <div class="tl-compare__side tl-compare__side--weak">
            <p class="tl-compare__h">✗ Lazy prompt</p>
            <p class="tl-prompt__text">“${esc(p.weak)}”</p>
            <p class="tl-compare__h tl-compare__h--small">Typical answer</p>
            <p class="tl-prompt__out">${esc(p.weakOut)}</p>
          </div>
          <div class="tl-compare__side tl-compare__side--strong">
            <p class="tl-compare__h">✓ Clear prompt</p>
            <p class="tl-prompt__text">“${esc(p.strong)}”</p>
            <p class="tl-compare__h tl-compare__h--small">Typical answer</p>
            <p class="tl-prompt__out">${esc(p.strongOut)}</p>
          </div>
        </div>
        <p class="tl-tips"><strong>What made it better:</strong> ${p.tips.map(esc).join(" · ")}</p>
        <div class="tl-row">${btn("Copy the clear prompt", `data-copy="${i}"`)}<a class="tl-btn tl-btn--ghost" href="index.html">Try it in AskAzmuth →</a></div>
      </article>`).join("") + '<p class="tl-note">The answers above are examples written for this lesson. A real chatbot\'s answer will differ, and it can still make mistakes, so check important facts.</p>';
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-copy]");
      if (!t) return;
      const text = L.PROMPTS[Number(t.dataset.copy)].strong;
      (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast("Copied. Paste it into AskAzmuth."), () => toast("Couldn't copy: select the text and copy it."));
      earn("prompt");
    });
  }

  /* 4. Spot the deepfake */
  function fakeVisual(f) {
    if (f.kind === "call") return `<div class="tl-mock tl-mock--call"><span class="tl-mock__ring" aria-hidden="true">📞</span><strong>${esc(f.who)}</strong><span>Incoming voice call</span></div><p class="tl-mock__say">${esc(f.body)}</p>`;
    if (f.kind === "sms") return `<div class="tl-mock tl-mock--sms"><span class="tl-mock__from">${esc(f.who)}</span><p class="tl-mock__bubble">${esc(f.body)}</p></div>`;
    return `<div class="tl-mock tl-mock--media"><span class="tl-mock__play" aria-hidden="true">${f.kind === "video" ? "▶" : "🖼"}</span><span class="tl-mock__from">${f.kind === "video" ? "Video" : "Photo"} · ${esc(f.who)}</span></div><p class="tl-mock__say">${esc(f.body)}</p>`;
  }
  function mountDeepfake(m) {
    quiz(m, {
      items: L.FAKES,
      key: "deepfake",
      render: (f) => `${fakeVisual(f)}<div class="tl-opts tl-opts--two"><button type="button" class="tl-opt" data-q-pick="0"><span>✅ Looks real</span></button><button type="button" class="tl-opt" data-q-pick="1"><span>⚠️ Fake or scam</span></button></div>`,
      check: (f, pick) => ({
        ok: (pick === 1) === f.fake,
        answer: f.fake ? 1 : 0,
        html: `<p><strong>${f.fake ? "Fake or scam." : "This one is real."}</strong> Clues:</p><ul class="tl-list">${f.signs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul><p class="tl-tipline">👉 ${esc(f.tip)}</p>`
      }),
      done: (r, n) => `<p>${r === n ? "Sharp eyes!" : "Scammers are good at this. Remember the signs: urgency, secrecy, odd links, money or OTP requests, and faces or text that look slightly wrong."}</p><p class="tl-tipline">Cyber fraud? Call <strong>1930</strong> or report at <a href="https://cybercrime.gov.in/" rel="noopener" target="_blank">cybercrime.gov.in</a>. Check viral claims on PIB Fact Check.</p>`
    });
  }

  /* 5. Bias */
  function mountBias(m) {
    const history = [
      ["A", 25, true], ["A", 30, true], ["A", 40, true], ["A", 20, false],
      ["B", 30, false], ["B", 40, false], ["B", 50, true], ["B", 60, true]
    ];
    const people = [{ n: "Ravi", area: "A", inc: 35 }, { n: "Kavya", area: "B", inc: 35 }];
    let useArea = true;
    const draw = () => {
      const minOk = (rows) => Math.min(...rows.filter((r) => r[2]).map((r) => r[1]));
      const rule = useArea ? { A: minOk(history.filter((r) => r[0] === "A")), B: minOk(history.filter((r) => r[0] === "B")) } : { A: minOk(history), B: minOk(history) };
      m.innerHTML = `
        <div class="tl-card">
          <p class="tl-step">The bank's old decisions (training data)</p>
          <div class="tl-table-wrap"><table class="tl-table">
            <thead><tr><th scope="col">Area</th><th scope="col">Monthly income</th><th scope="col">Loan</th></tr></thead>
            <tbody>${history.map((r) => `<tr><td>${useArea ? `Area ${r[0]}` : '<span class="tl-muted">hidden</span>'}</td><td>₹${r[1]},000</td><td>${r[2] ? "✓ Approved" : "✗ Refused"}</td></tr>`).join("")}</tbody>
          </table></div>
          <p class="tl-note">In the past, people from Area B were refused even with the same income. The AI doesn't know that was unfair; it just copies the pattern.</p>
          <label class="tl-check"><input type="checkbox" data-bias ${useArea ? "" : "checked"} /> Remove "area" from the data the AI learns from</label>
        </div>
        <div class="tl-card" aria-live="polite">
          <p class="tl-step">What the AI decides for two new applicants, both earning ₹35,000</p>
          <div class="tl-people">${people.map((p) => {
            const ok = p.inc >= rule[p.area];
            return `<div class="tl-person ${ok ? "is-right" : "is-wrong"}"><span class="tl-person__av" aria-hidden="true">${p.n[0]}</span><strong>${p.n}</strong><span>Area ${p.area} · ₹${p.inc},000</span><span class="tl-person__out">${ok ? "✓ Approved" : "✗ Refused"}</span></div>`;
          }).join("")}</div>
          <p>${useArea ? "Same income, different answer, only because of where they live. This is <strong>algorithmic bias</strong>." : "Now both get the same fair decision. But be careful: area can sneak back in through other data, like a PIN code. Fair AI needs checking, not just deleting one column."}</p>
        </div>`;
    };
    m.addEventListener("change", (e) => {
      if (!e.target.matches("[data-bias]")) return;
      useArea = !e.target.checked;
      draw();
      $("[data-bias]", m).focus();
      earn("bias");
    });
    draw();
  }

  /* 6. Family tree */
  function mountFamily(m) {
    const kids = (id) => L.FAMILY.filter((f) => f.parent === id);
    const node = (f) => `<li><button type="button" class="tl-node" data-fam="${f.id}" aria-pressed="false">${esc(f.label)}</button>${kids(f.id).length ? `<ul>${kids(f.id).map(node).join("")}</ul>` : ""}</li>`;
    m.innerHTML = `<div class="tl-card tl-family"><ul class="tl-tree">${L.FAMILY.filter((f) => !f.parent).map(node).join("")}</ul><div class="tl-family__info" aria-live="polite"><p class="tl-muted">Pick any part of the tree.</p></div></div>`;
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-fam]");
      if (!t) return;
      const f = L.FAMILY.find((x) => x.id === t.dataset.fam);
      const chain = [];
      for (let c = f; c; c = L.FAMILY.find((x) => x.id === c.parent)) chain.unshift(c.label);
      $$("[data-fam]", m).forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      $(".tl-family__info", m).innerHTML = `<p class="tl-chain">${chain.map(esc).join(" → ")}</p><h3>${esc(f.label)}</h3><p>${esc(f.text)}</p>`;
    });
  }

  /* 7. Timeline + "which came first?" */
  function mountTimeline(m) {
    const T = L.TIMELINE;
    let pair = null;
    const newPair = () => {
      const a = Math.floor(Math.random() * T.length);
      let b = Math.floor(Math.random() * T.length);
      while (T[b].y === T[a].y) b = Math.floor(Math.random() * T.length);
      pair = [a, b];
    };
    newPair();
    const quizHtml = () => `<p class="tl-step">Quick check · Which came first?</p><div class="tl-opts tl-opts--two">${pair.map((k, i) => `<button type="button" class="tl-opt" data-first="${i}"><span>${esc(T[k].t)}</span></button>`).join("")}</div><div class="tl-fb" role="status"></div>`;
    m.innerHTML = `
      <div class="tl-card">
        <ol class="tl-years" aria-label="Timeline">${T.map((e, i) => `<li><button type="button" class="tl-year" data-year="${i}" aria-pressed="${i === 0}"><b>${e.y}</b><span>${esc(e.t)}</span></button></li>`).join("")}</ol>
        <div class="tl-year-info" aria-live="polite"></div>
      </div>
      <div class="tl-card tl-first">${quizHtml()}</div>`;
    const show = (i) => {
      $(".tl-year-info", m).innerHTML = `<p class="tl-year-info__y">${T[i].y}</p><h3>${esc(T[i].t)}</h3><p>${esc(T[i].d)}</p>`;
      $$("[data-year]", m).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.year) === i)));
    };
    show(0);
    m.addEventListener("click", (e) => {
      const y = e.target.closest("[data-year]");
      if (y) {
        show(Number(y.dataset.year));
        return;
      }
      const f = e.target.closest("[data-first]");
      if (f && !$(".tl-first .tl-fb", m).innerHTML) {
        const [a, b] = pair;
        const firstIdx = T[a].y < T[b].y ? 0 : 1;
        const ok = Number(f.dataset.first) === firstIdx;
        $$("[data-first]", m).forEach((x) => {
          x.disabled = true;
          if (Number(x.dataset.first) === firstIdx) x.classList.add("is-right");
          else if (x === f) x.classList.add("is-wrong");
        });
        $(".tl-first .tl-fb", m).innerHTML = `<p class="tl-verdict ${ok ? "is-right" : "is-wrong"}"><strong>${ok ? "✓ Correct" : "✗ Not quite"}</strong> ${esc(T[a].t)}: ${T[a].y} · ${esc(T[b].t)}: ${T[b].y}</p>${btn("Another pair →", "data-another", "primary")}`;
        earn("timeline");
        $("[data-another]", m).focus();
      }
      if (e.target.closest("[data-another]")) {
        newPair();
        $(".tl-first", m).innerHTML = quizHtml();
        $(".tl-first [data-first]", m).focus();
      }
    });
  }

  /* 10. India stack · 11. Daily India */
  const mountStack = (m) => {
    m.innerHTML = `<div class="tl-grid">${L.STACK.map((s) => `
      <details class="tl-tile">
        <summary><span class="tl-tile__icon" aria-hidden="true">${s.icon}</span><span class="tl-tile__names"><strong>${esc(s.name)}</strong><span>${esc(s.who)} · ${esc(s.year)}</span></span><span class="tl-chev" aria-hidden="true"></span></summary>
        <div class="tl-tile__body"><p>${esc(s.what)}</p><p><b>For the exam:</b> ${esc(s.exam)}</p></div>
      </details>`).join("")}</div>`;
  };
  const mountDaily = (m) => {
    m.innerHTML = `<div class="tl-grid">${L.DAILY.map((d) => `<article class="tl-card tl-daily"><h3>${esc(d.t)}</h3><p class="tl-pill">${esc(d.tech)}</p><p>${esc(d.d)}</p></article>`).join("")}</div>`;
  };

  /* 12. Word bank with search and flashcards */
  function mountWords(m) {
    const W = L.WORDS;
    let mode = "list";
    let deck = [];
    let pos = 0;
    let seen = 0;
    const known = () => new Set(labState().known || []);
    const draw = () => {
      const k = known();
      m.innerHTML = `
        <div class="tl-row tl-row--tools">
          <label class="tl-search"><span class="tl-sr">Search the word bank</span><input type="search" placeholder="Search 50 terms, e.g. chip, cloud, phishing" data-wsearch /></label>
          <div class="tl-seg" role="group" aria-label="View">
            <button type="button" data-wmode="list" aria-pressed="${mode === "list"}">List</button>
            <button type="button" data-wmode="cards" aria-pressed="${mode === "cards"}">Flashcards</button>
          </div>
          <span class="tl-muted">${k.size} of ${W.length} marked as known</span>
        </div>
        <div class="tl-words-out"></div>`;
      paint("");
    };
    const paint = (q) => {
      const out = $(".tl-words-out", m);
      const k = known();
      if (mode === "list") {
        const s = q.trim().toLowerCase();
        const rows = W.filter((w) => !s || w.join(" ").toLowerCase().includes(s));
        out.innerHTML = rows.length
          ? `<dl class="tl-words">${rows.map((w) => `<div class="tl-word${k.has(w[0]) ? " is-known" : ""}"><dt>${esc(w[0])} <span lang="ta">${esc(w[1])}</span></dt><dd>${esc(w[2])}</dd></div>`).join("")}</dl>`
          : '<p class="tl-muted">No term matches. Try a shorter word.</p>';
        return;
      }
      if (pos >= deck.length) {
        out.innerHTML = `<div class="tl-card tl-result"><p class="tl-result__big">Round done</p><p>You know ${k.size} of ${W.length} terms.</p>${btn("Next 10 cards", "data-wdeal", "primary")}</div>`;
        return;
      }
      const w = deck[pos];
      out.innerHTML = `<div class="tl-card tl-flash"><p class="tl-step">Card ${pos + 1} of ${deck.length}</p><p class="tl-flash__term">${esc(w[0])}</p><p class="tl-flash__ta" lang="ta">${esc(w[1])}</p><div class="tl-flash__back" hidden><p>${esc(w[2])}</p></div><div class="tl-row">${btn("Show meaning", "data-wflip", "primary")}${btn("✓ I know it", "data-wknow")}${btn("↻ Revise again", "data-wagain", "ghost")}</div></div>`;
    };
    const deal = () => {
      const k = known();
      const left = W.filter((w) => !k.has(w[0]));
      deck = shuffle(left.length ? left : W, Date.now() % 997).slice(0, 10);
      pos = 0;
    };
    m.addEventListener("input", (e) => { if (e.target.matches("[data-wsearch]")) paint(e.target.value); });
    m.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.wmode) {
        mode = t.dataset.wmode;
        if (mode === "cards") deal();
        draw();
        $(`[data-wmode="${mode}"]`, m).focus();
      } else if (t.hasAttribute("data-wflip")) {
        $(".tl-flash__back", m).hidden = false;
        t.remove();
        $("[data-wknow]", m)?.focus();
      } else if (t.hasAttribute("data-wknow") || t.hasAttribute("data-wagain")) {
        if (t.hasAttribute("data-wknow") && !locked()) {
          const k = known();
          k.add(deck[pos][0]);
          setLab({ known: [...k] });
        }
        pos++;
        seen++;
        if (seen >= 10) earn("words");
        paint("");
        $(".tl-words-out button", m)?.focus();
      } else if (t.hasAttribute("data-wdeal")) {
        deal();
        paint("");
        $(".tl-words-out button", m)?.focus();
      }
    });
    draw();
  }

  /* 13. Debates */
  const mountDebates = (m) => {
    m.innerHTML = L.DEBATES.map((d, i) => `
      <details class="tl-debate"${i === 0 ? " open" : ""}>
        <summary><span>${esc(d.q)}</span><span class="tl-chev" aria-hidden="true"></span></summary>
        <div class="tl-debate__body">
          <div class="tl-compare">
            <div class="tl-compare__side tl-compare__side--for"><p class="tl-compare__h">Arguments for</p><ul class="tl-list">${d.for.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
            <div class="tl-compare__side tl-compare__side--against"><p class="tl-compare__h">Arguments against</p><ul class="tl-list">${d.against.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
          </div>
          <p class="tl-way"><strong>Way forward:</strong> ${esc(d.way)}</p>
          <p class="tl-muted">150-word frame: 1 line introduction → 2 points for → 2 points against → way forward → 1 line conclusion.</p>
        </div>
      </details>`).join("");
    m.addEventListener("toggle", (e) => { if (e.target.open) earn("debates"); }, true);
  };

  /* 14 + code 8. Daily question (myth or fact / guess the output) */
  function mountDaily1(m, { list, field, render, isRight, explain, label }) {
    const today = dayNumber();
    let idx = today % list.length;
    let practice = false;
    const draw = () => {
      const st = labState()[field];
      const answeredToday = !practice && st && st.day === today;
      const item = list[idx];
      m.innerHTML = `<div class="tl-card">
        <p class="tl-step">${practice ? "Practice (no points)" : `Today's ${label}`}</p>
        ${render(item)}
        <div class="tl-fb" role="status">${answeredToday ? resultHtml(item, st.pick) : ""}</div>
        <div class="tl-row tl-next">${answeredToday ? btn("Practise more →", "data-dmore") : ""}</div>
      </div>`;
      if (answeredToday) lockButtons(item, st.pick);
    };
    const resultHtml = (item, pick) => `<p class="tl-verdict ${isRight(item, pick) ? "is-right" : "is-wrong"}"><strong>${isRight(item, pick) ? "✓ Correct" : "✗ Not quite"}</strong></p><p>${esc(explain(item))}</p>`;
    const lockButtons = (item, pick) => {
      $$("[data-dpick]", m).forEach((b) => {
        b.disabled = true;
        const k = Number(b.dataset.dpick);
        if (isRight(item, k)) b.classList.add("is-right");
        else if (k === pick) b.classList.add("is-wrong");
      });
    };
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-dpick], [data-dmore]");
      if (!t) return;
      if (t.hasAttribute("data-dmore")) {
        practice = true;
        idx = (idx + 1) % list.length;
        draw();
        $("[data-dpick]", m)?.focus();
        return;
      }
      if ($(".tl-fb", m).innerHTML) return;
      const pick = Number(t.dataset.dpick);
      const item = list[idx];
      $(".tl-fb", m).innerHTML = resultHtml(item, pick);
      lockButtons(item, pick);
      if (!practice) {
        if (!locked()) setLab({ [field]: { day: today, pick } });
        earn(field);
      }
      $(".tl-next", m).innerHTML = btn("Practise more →", "data-dmore");
      $("[data-dmore]", m).focus();
    });
    draw();
  }

  /* 15 + code 11. Careers */
  const careerCards = (list) => `<div class="tl-grid">${list.map((c) => `<article class="tl-card tl-career"><h3>${esc(c.role)}</h3><p>${esc(c.does)}</p><p><b>Learn:</b> ${esc(c.learn)}</p><p><b>Path:</b> ${esc(c.path)}</p></article>`).join("")}</div>`;
  const courseList = () => `<h3 class="tl-sub">Free places to learn</h3><ul class="tl-courses">${L.COURSES.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener">${esc(c.name)} ↗</a><span>${esc(c.d)}</span></li>`).join("")}</ul>`;

  /* ======================= Part 2: Learn to code ======================= */

  function mountLanguages(m) {
    let sorted = false;
    const easeWord = ["", "Easy to start", "Fairly easy", "Medium", "Harder"];
    const draw = () => {
      const list = sorted ? L.LANGUAGES.slice().sort((a, b) => a.ease - b.ease) : L.LANGUAGES;
      m.innerHTML = `<div class="tl-row tl-row--tools">${btn(sorted ? "Show original order" : "Sort: easiest first", "data-lsort", "ghost")}</div>
        <div class="tl-grid">${list.map((l) => `
          <article class="tl-card tl-lang">
            <h3><span aria-hidden="true">${l.icon}</span> ${esc(l.name)}</h3>
            <p class="tl-ease" aria-label="${easeWord[l.ease]}"><span class="tl-ease__dots" aria-hidden="true">${[1, 2, 3, 4].map((d) => `<i class="${d <= l.ease ? "on" : ""}"></i>`).join("")}</span>${easeWord[l.ease]}</p>
            <p><b>Used for:</b> ${esc(l.use)}</p>
            <p><b>Example:</b> ${esc(l.app)}</p>
            ${codeBlock(l.sample, l.name)}
          </article>`).join("")}</div>`;
    };
    m.addEventListener("click", (e) => {
      if (!e.target.closest("[data-lsort]")) return;
      sorted = !sorted;
      draw();
      $("[data-lsort]", m).focus();
    });
    draw();
  }

  function mountWhich(m) {
    let step = 0;
    let score = {};
    const draw = () => {
      if (step >= L.WHICH.length) {
        const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] || "Python";
        const plan = L.PLANS[best] || L.PLANS.Python;
        const lang = L.LANGUAGES.find((l) => l.name === best);
        const runnable = best === "Python" || best === "JavaScript";
        m.innerHTML = `<div class="tl-card tl-result">
          <p class="tl-step">Your suggested first language</p>
          <p class="tl-result__big">${lang ? lang.icon : ""} ${esc(best)}</p>
          ${lang ? `<p>${esc(lang.use)}.</p>` : ""}
          <ol class="tl-list tl-plan">${plan.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
          <p class="tl-muted">Any first language is fine: once you learn one, the next is much easier.</p>
          <div class="tl-row">${runnable ? btn(`Start ${best} in the playground`, `data-wplay="${best}"`, "primary") : ""}${btn("Answer again", "data-wredo")}</div>
        </div>`;
        earn("which");
        return;
      }
      const s = L.WHICH[step];
      m.innerHTML = `<div class="tl-card"><p class="tl-step">Question ${step + 1} of ${L.WHICH.length}</p><h3>${esc(s.q)}</h3><div class="tl-opts">${s.opts.map((o, k) => `<button type="button" class="tl-opt" data-wq="${k}"><span>${esc(o[0])}</span></button>`).join("")}</div></div>`;
    };
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-wq], [data-wredo], [data-wplay]");
      if (!t) return;
      if (t.dataset.wq !== undefined) {
        Object.entries(L.WHICH[step].opts[Number(t.dataset.wq)][1]).forEach(([k, v]) => { score[k] = (score[k] || 0) + v; });
        step++;
      } else if (t.hasAttribute("data-wredo")) {
        step = 0;
        score = {};
      } else {
        const lang = t.dataset.wplay === "Python" ? "python" : "js";
        Play.open(lang, lang === "python" ? 'name = "Priya"\nprint("Vanakkam,", name)\nfor i in range(1, 4):\n    print("Step", i)' : 'const name = "Priya";\nconsole.log("Vanakkam,", name);\nfor (let i = 1; i <= 3; i++) console.log("Step", i);');
        return;
      }
      draw();
      $("button", m)?.focus();
    });
    draw();
  }

  function mountSame(m) {
    let k = 0;
    const draw = () => {
      const s = L.SAME[k];
      m.innerHTML = `<div class="tl-seg tl-seg--wrap" role="group" aria-label="Task">${L.SAME.map((x, i) => `<button type="button" data-same="${i}" aria-pressed="${i === k}">${esc(x.task)}</button>`).join("")}</div>
        <div class="tl-grid tl-grid--code">${Object.entries(s.code).map(([lang, code]) => `<div class="tl-card"><h3>${esc(lang)}</h3>${codeBlock(code, lang)}${lang === "Python" || lang === "JavaScript" ? btn(`▶ Run this ${lang}`, `data-srun="${lang}"`, "ghost") : '<p class="tl-muted">Needs a compiler, so it can\'t run in this playground.</p>'}</div>`).join("")}</div>
        <p class="tl-note">Notice: Python uses indentation, the others use { } braces and semicolons. C and Java also need a main function and declared types like int.</p>`;
    };
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-same], [data-srun]");
      if (!t) return;
      if (t.dataset.same !== undefined) {
        k = Number(t.dataset.same);
        draw();
        $(`[data-same="${k}"]`, m).focus();
        earn("same");
      } else Play.open(t.dataset.srun === "Python" ? "python" : "js", L.SAME[k].code[t.dataset.srun]);
    });
    draw();
  }

  /* ---------- Code runners ---------- */
  const Runner = {
    js(code, onLine) {
      return new Promise((resolve) => {
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        frame.setAttribute("title", "Code runner");
        frame.className = "tl-runner";
        const token = Math.random().toString(36).slice(2);
        const finish = (status) => {
          clearTimeout(timer);
          window.removeEventListener("message", onMsg);
          frame.remove();
          resolve(status);
        };
        const onMsg = (e) => {
          if (e.source !== frame.contentWindow || !e.data || e.data.t !== token) return;
          if (e.data.k === "done") finish("ok");
          else onLine(e.data.s, e.data.k === "err");
        };
        const timer = setTimeout(() => finish("timeout"), 3000);
        window.addEventListener("message", onMsg);
        const src = JSON.stringify(String(code));
        frame.srcdoc = `<!DOCTYPE html><script>
          const T=${JSON.stringify(token)};const send=(k,s)=>parent.postMessage({t:T,k,s},"*");
          const fmt=(v)=>{if(typeof v==="string")return v;try{return JSON.stringify(v,null,0)??String(v)}catch(_){return String(v)}};
          const out=(k)=>(...a)=>send(k,a.map(fmt).join(" "));
          console.log=out("log");console.info=out("log");console.warn=out("log");console.error=out("err");
          window.onerror=(m,s,l)=>{send("err","Error: "+m+(l?" (line "+(l)+")":""));send("done");return true;};
          try{(new Function(${src}))();}catch(e){send("err",(e&&e.name?e.name+": ":"")+(e&&e.message||e));}
          send("done");
        <\/script>`;
        document.body.append(frame);
      });
    },
    worker: null,
    ready: null,
    pyWorker() {
      if (this.ready) return this.ready;
      this.worker = new Worker(new URL("js/tech-lab-py-worker.js?v=20261227b", location.href), { type: "module" });
      this.ready = new Promise((res, rej) => {
        const w = this.worker;
        const h = (e) => {
          if (e.data.k === "ready") { w.removeEventListener("message", h); res(w); }
          if (e.data.k === "fail") { w.removeEventListener("message", h); this.reset(); rej(new Error(e.data.s)); }
        };
        w.addEventListener("message", h);
        w.addEventListener("error", () => { this.reset(); rej(new Error("Python could not start")); });
      });
      return this.ready;
    },
    reset() {
      try { this.worker?.terminate(); } catch (_) {}
      this.worker = null;
      this.ready = null;
    },
    async python(code, onLine, onStatus) {
      let w;
      try {
        if (!this.ready) onStatus("Downloading Python (about 10 MB, only the first time)…");
        w = await this.pyWorker();
      } catch (_) {
        return "pyfail";
      }
      onStatus("");
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          w.removeEventListener("message", h);
          this.reset();
          resolve("timeout");
        }, 8000);
        const h = (e) => {
          if (e.data.k === "done") {
            clearTimeout(timer);
            w.removeEventListener("message", h);
            resolve("ok");
          } else if (e.data.k === "log" || e.data.k === "err") onLine(e.data.s, e.data.k === "err");
        };
        w.addEventListener("message", h);
        w.postMessage(String(code));
      });
    }
  };

  /* Playground */
  const EXAMPLES = {
    js: [
      ["Hello", 'console.log("Vanakkam!");\nconst name = "Priya";\nconsole.log("Hello, " + name);'],
      ["Times table", "const n = 9;\nfor (let i = 1; i <= 10; i++) {\n  console.log(n + \" × \" + i + \" = \" + n * i);\n}"],
      ["Average of marks", "const marks = [72, 85, 64, 90];\nconst total = marks.reduce((a, b) => a + b, 0);\nconsole.log(\"Average:\", total / marks.length);"]
    ],
    python: [
      ["Hello", 'print("Vanakkam!")\nname = "Priya"\nprint("Hello,", name)'],
      ["Times table", "n = 9\nfor i in range(1, 11):\n    print(n, \"×\", i, \"=\", n * i)"],
      ["Average of marks", "marks = [72, 85, 64, 90]\nprint(\"Average:\", sum(marks) / len(marks))"]
    ]
  };
  const Play = {
    m: null,
    lang: "js",
    open(lang, code) {
      if (!this.m) return;
      switchPart("partCode");
      this.setLang(lang, code);
      $("#playground").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      setTimeout(() => $(".tl-editor", this.m)?.focus({ preventScroll: true }), reduced ? 0 : 500);
    },
    setLang(lang, code) {
      this.lang = lang;
      $$("[data-plang]", this.m).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.plang === lang)));
      $(".tl-editor", this.m).value = code ?? EXAMPLES[lang][0][1];
      $("[data-pex]", this.m).innerHTML = EXAMPLES[lang].map((x, i) => `<option value="${i}">${esc(x[0])}</option>`).join("");
      $(".tl-out", this.m).textContent = "";
      $(".tl-play-status", this.m).textContent = lang === "python" ? "Python downloads once (about 10 MB) the first time you press Run." : "";
    },
    async run() {
      const out = $(".tl-out", this.m);
      const status = $(".tl-play-status", this.m);
      const runBtn = $("[data-prun]", this.m);
      out.textContent = "";
      runBtn.disabled = true;
      let lines = 0;
      const line = (s, err) => {
        if (lines++ > 500) return;
        const span = document.createElement("span");
        if (err) span.className = "tl-out__err";
        span.textContent = s.endsWith("\n") ? s : s + "\n";
        out.append(span);
      };
      const code = $(".tl-editor", this.m).value;
      const res = this.lang === "python" ? await Runner.python(code, line, (s) => { status.textContent = s; }) : await Runner.js(code, line);
      if (res === "timeout") line("Stopped: the code took too long. Is there a loop that never ends?", true);
      if (res === "pyfail") line("Python couldn't load. Check your internet connection and try again.", true);
      if (res === "ok" && !out.textContent) line("(Finished with no output. Use " + (this.lang === "python" ? "print()" : "console.log()") + " to show something.)", false);
      runBtn.disabled = false;
      earn("playground");
    }
  };
  function mountPlayground(m) {
    Play.m = m;
    m.innerHTML = `
      <div class="tl-card tl-play">
        <div class="tl-row tl-row--tools">
          <div class="tl-seg" role="group" aria-label="Language">
            <button type="button" data-plang="js" aria-pressed="true">JavaScript</button>
            <button type="button" data-plang="python" aria-pressed="false">Python</button>
          </div>
          <label class="tl-inline">Example <select data-pex></select></label>
        </div>
        <label class="tl-sr" for="tlEditor">Your code</label>
        <textarea id="tlEditor" class="tl-editor" spellcheck="false" autocapitalize="off" autocomplete="off" rows="10"></textarea>
        <div class="tl-row">${btn("▶ Run", "data-prun", "primary")}${btn("Clear output", "data-pclear", "ghost")}<span class="tl-play-status tl-muted" role="status"></span></div>
        <p class="tl-out__h">Output</p>
        <pre class="tl-out" aria-live="polite" tabindex="0"></pre>
        <p class="tl-muted">Tip: press Ctrl + Enter to run. Tab adds spaces. Code runs only in your browser and is not saved.</p>
      </div>`;
    Play.setLang("js");
    m.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.plang) Play.setLang(t.dataset.plang);
      else if (t.hasAttribute("data-prun")) Play.run();
      else if (t.hasAttribute("data-pclear")) $(".tl-out", m).textContent = "";
    });
    m.addEventListener("change", (e) => {
      if (e.target.matches("[data-pex]")) $(".tl-editor", m).value = EXAMPLES[Play.lang][Number(e.target.value)][1];
    });
    $(".tl-editor", m).addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        Play.run();
      } else if (e.key === "Tab" && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        const t = e.target;
        const s = t.selectionStart;
        t.setRangeText(Play.lang === "python" ? "    " : "  ", s, t.selectionEnd, "end");
      } else if (e.key === "Escape") e.target.blur();
    });
  }

  /* Fix the bug */
  function mountBugs(m) {
    quiz(m, {
      items: L.BUGS,
      key: "bugs",
      render: (b) => `<p class="tl-pill">${esc(b.lang)}</p>${codeBlock(b.code, b.lang)}<p>Where's the bug?</p>${optButtons(b.opts)}`,
      check: (b, pick) => ({ ok: pick === b.ans, answer: b.ans, html: `<p>${esc(b.e)}</p>` }),
      done: (r, n) => `<p>${r === n ? "Bug hunter! Finding mistakes is half of real programming." : "Every programmer makes these mistakes. Reading error messages carefully is the fastest way to fix them."}</p>`
    });
  }

  /* Code with blocks */
  const BLOCKS = {
    set: { label: "Set", f: [["name", "score"], ["value", "0"]] },
    change: { label: "Change", f: [["name", "score"], ["by", "1"]] },
    say: { label: "Say text", f: [["text", "Vanakkam!"]] },
    show: { label: "Say value of", f: [["name", "score"]] },
    repeat: { label: "Repeat", f: [["times", "3"]], open: true },
    if: { label: "If", f: [["name", "score"], ["op", ">="], ["value", "2"]], open: true },
    else: { label: "Else", f: [], mid: true },
    end: { label: "End", f: [], close: true }
  };
  function mountBlocks(m) {
    let prog = [
      { k: "set", v: { name: "score", value: "0" } },
      { k: "repeat", v: { times: "3" } },
      { k: "change", v: { name: "score", by: "1" } },
      { k: "show", v: { name: "score" } },
      { k: "end", v: {} },
      { k: "if", v: { name: "score", op: ">=", value: "3" } },
      { k: "say", v: { text: "Well done!" } },
      { k: "else", v: {} },
      { k: "say", v: { text: "Keep going" } },
      { k: "end", v: {} }
    ];
    const okName = (s) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s) && !["if", "for", "else", "while", "let", "const", "var", "print", "in", "and", "or", "not"].includes(s);
    const num = (s) => (Number.isFinite(Number(s)) && String(s).trim() !== "" ? String(Number(s)) : null);
    function generate() {
      const py = [];
      const js = [];
      const errors = [];
      let depth = 0;
      const vars = new Set();
      prog.forEach((b, i) => {
        const v = b.v;
        const pad = (d) => "    ".repeat(d);
        const jpad = (d) => "  ".repeat(d);
        const nameOk = (n) => {
          if (!okName(n)) errors.push(`Block ${i + 1}: "${n}" isn't a valid name. Use letters, no spaces.`);
          return n;
        };
        if (b.k === "set") {
          const n = nameOk(v.name);
          const val = num(v.value) ?? (errors.push(`Block ${i + 1}: value must be a number.`), "0");
          py.push(`${pad(depth)}${n} = ${val}`);
          js.push(`${jpad(depth)}${vars.has(n) ? "" : "let "}${n} = ${val};`);
          vars.add(n);
        } else if (b.k === "change") {
          const n = nameOk(v.name);
          if (!vars.has(n)) errors.push(`Block ${i + 1}: set "${n}" before changing it.`);
          const by = num(v.by) ?? (errors.push(`Block ${i + 1}: "by" must be a number.`), "1");
          py.push(`${pad(depth)}${n} = ${n} + ${by}`);
          js.push(`${jpad(depth)}${n} = ${n} + ${by};`);
        } else if (b.k === "say") {
          py.push(`${pad(depth)}print(${JSON.stringify(String(v.text))})`);
          js.push(`${jpad(depth)}console.log(${JSON.stringify(String(v.text))});`);
        } else if (b.k === "show") {
          const n = nameOk(v.name);
          if (!vars.has(n)) errors.push(`Block ${i + 1}: set "${n}" before showing it.`);
          py.push(`${pad(depth)}print("${n} =", ${n})`);
          js.push(`${jpad(depth)}console.log("${n} =", ${n});`);
        } else if (b.k === "repeat") {
          const t = num(v.times);
          const times = t && Number(t) >= 0 && Number(t) <= 50 ? t : (errors.push(`Block ${i + 1}: repeat 0 to 50 times.`), "1");
          py.push(`${pad(depth)}for i${depth} in range(${times}):`);
          js.push(`${jpad(depth)}for (let i${depth} = 0; i${depth} < ${times}; i${depth}++) {`);
          depth++;
        } else if (b.k === "if") {
          const n = nameOk(v.name);
          const op = [">=", "<=", ">", "<", "=="].includes(v.op) ? v.op : ">=";
          const val = num(v.value) ?? (errors.push(`Block ${i + 1}: value must be a number.`), "0");
          py.push(`${pad(depth)}if ${n} ${op} ${val}:`);
          js.push(`${jpad(depth)}if (${n} ${op === "==" ? "===" : op} ${val}) {`);
          depth++;
        } else if (b.k === "else") {
          if (!depth) errors.push(`Block ${i + 1}: "Else" needs an "If" before it.`);
          else {
            py.push(`${pad(depth - 1)}else:`);
            js.push(`${jpad(depth - 1)}} else {`);
          }
        } else if (b.k === "end") {
          if (!depth) errors.push(`Block ${i + 1}: extra "End".`);
          else {
            depth--;
            js.push(`${jpad(depth)}}`);
          }
        }
        const prevOpen = prog[i - 1] && (BLOCKS[prog[i - 1].k].open || BLOCKS[prog[i - 1].k].mid);
        if (prevOpen && (BLOCKS[b.k].close || BLOCKS[b.k].mid)) errors.push(`Block ${i + 1}: put at least one block inside before "${BLOCKS[b.k].label}".`);
      });
      if (depth) errors.push(`Add ${depth} more "End" block${depth > 1 ? "s" : ""} to close Repeat or If.`);
      return { py: py.join("\n"), js: js.join("\n"), errors };
    }
    const fieldInput = (i, key, val) => key === "op"
      ? `<select data-bf="${i}" data-key="op" aria-label="Comparison">${[">=", "<=", ">", "<", "=="].map((o) => `<option${o === val ? " selected" : ""}>${o}</option>`).join("")}</select>`
      : `<input data-bf="${i}" data-key="${key}" value="${esc(val)}" aria-label="${esc(key)}" size="${Math.max(3, String(val).length + 1)}" />`;
    const draw = (focusSel) => {
      let depth = 0;
      const rows = prog.map((b, i) => {
        const def = BLOCKS[b.k];
        if (def.close || def.mid) depth = Math.max(0, depth - 1);
        const html = `<li class="tl-block tl-block--${b.k}" style="--d:${depth}"><span class="tl-block__label">${def.label}</span>${def.f.map(([key]) => fieldInput(i, key, b.v[key] ?? "")).join("")}${b.k === "repeat" ? "<span>times</span>" : ""}<span class="tl-block__acts"><button type="button" data-bmv="${i}" data-dir="-1" aria-label="Move block ${i + 1} up">↑</button><button type="button" data-bmv="${i}" data-dir="1" aria-label="Move block ${i + 1} down">↓</button><button type="button" data-bdel="${i}" aria-label="Remove block ${i + 1}">✕</button></span></li>`;
        if (def.open || def.mid) depth++;
        return html;
      }).join("");
      const g = generate();
      m.innerHTML = `
        <div class="tl-blocks">
          <div class="tl-card">
            <p class="tl-step">Add a block</p>
            <div class="tl-palette">${Object.entries(BLOCKS).map(([k, d]) => `<button type="button" class="tl-block-add tl-block--${k}" data-badd="${k}">+ ${d.label}</button>`).join("")}</div>
            <p class="tl-step">Your program</p>
            <ol class="tl-prog">${rows || '<li class="tl-muted">No blocks yet. Add one above.</li>'}</ol>
            <div class="tl-row">${btn("▶ Run", `data-brun ${g.errors.length ? "disabled" : ""}`, "primary")}${btn("Clear all", "data-bclear", "ghost")}${btn("Open in playground", `data-bplay ${g.errors.length ? "disabled" : ""}`, "ghost")}</div>
            ${g.errors.length ? `<ul class="tl-errors" role="status">${g.errors.slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
            <pre class="tl-out tl-out--blocks" aria-live="polite"></pre>
          </div>
          <div class="tl-card">
            <p class="tl-step">The real code your blocks make</p>
            <p class="tl-pill">Python</p>${codeBlock(g.py || "# empty", "Python")}
            <p class="tl-pill">JavaScript</p>${codeBlock(g.js || "// empty", "JavaScript")}
          </div>
        </div>`;
      if (focusSel) $(focusSel, m)?.focus();
    };
    m.addEventListener("click", async (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.badd) {
        const def = BLOCKS[t.dataset.badd];
        prog.push({ k: t.dataset.badd, v: Object.fromEntries(def.f) });
        draw(`[data-badd="${t.dataset.badd}"]`);
      } else if (t.dataset.bdel !== undefined) {
        prog.splice(Number(t.dataset.bdel), 1);
        draw(".tl-palette button");
      } else if (t.dataset.bmv !== undefined) {
        const i = Number(t.dataset.bmv);
        const j = i + Number(t.dataset.dir);
        if (j < 0 || j >= prog.length) return;
        [prog[i], prog[j]] = [prog[j], prog[i]];
        draw(`[data-bmv="${j}"][data-dir="${t.dataset.dir}"]`);
      } else if (t.hasAttribute("data-bclear")) {
        prog = [];
        draw(".tl-palette button");
      } else if (t.hasAttribute("data-brun")) {
        const out = $(".tl-out--blocks", m);
        out.textContent = "";
        const res = await Runner.js(generate().js, (s, err) => {
          const span = document.createElement("span");
          if (err) span.className = "tl-out__err";
          span.textContent = s + "\n";
          out.append(span);
        });
        if (res === "timeout") out.textContent += "Stopped: took too long.\n";
        earn("blocks");
      } else if (t.hasAttribute("data-bplay")) Play.open("python", generate().py);
    });
    m.addEventListener("change", (e) => {
      const f = e.target.closest("[data-bf]");
      if (!f) return;
      prog[Number(f.dataset.bf)].v[f.dataset.key] = f.value;
      draw(`[data-bf="${f.dataset.bf}"][data-key="${f.dataset.key}"]`);
    });
    draw();
  }

  /* Computer Science exam corner: questions in DD_EDU_DATA.QUIZ_BANK (lab: "cs") */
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
      result = "saved";
    } else if (e && !e.fixed) {
      e.right = (e.right || 0) + 1;
      e.last = now;
      if (e.right >= 2) {
        e.fixed = now;
        result = "fixed";
      }
    }
    save(KEY.mistakes, all);
    return result;
  }
  function mountCs(m) {
    const all = DATA.QUIZ_BANK.filter((q) => q.lab === "cs");
    if (!all.length) {
      m.innerHTML = '<p class="tl-muted">Questions could not load. Refresh the page.</p>';
      return;
    }
    const topics = [...new Set(all.map((q) => q.topic.replace("Computer Science · ", "")))];
    const start = (topic) => {
      const items = topic === "all" ? all : all.filter((q) => q.topic.endsWith(topic));
      const box = $(".tl-cs-run", m);
      box.replaceWith(Object.assign(document.createElement("div"), { className: "tl-cs-run" }));
      quiz($(".tl-cs-run", m), {
        items,
        key: "cs",
        render: (q) => `<p class="tl-pill">${esc(q.topic.replace("Computer Science · ", ""))}</p><h3 class="tl-q">${esc(q.q)}</h3>${optButtons(q.opts)}`,
        check: (q, pick) => {
          const ok = pick === q.ans;
          const r = recordMistake(q, ok);
          const note = r === "saved" ? " Saved to your Mistake notebook." : r === "fixed" ? " That clears it from your Mistake notebook." : "";
          return { ok, answer: q.ans, html: `<p>${esc(q.exp)}<em>${note}</em></p>` };
        },
        done: (r, n) => `<p>${r >= n * 0.8 ? "Strong basics!" : "Revise the explanations, then try again."} Wrong answers are in <a href="dashboard.html#revision">Revision &amp; Mistakes</a>.</p>`
      });
    };
    m.innerHTML = `<div class="tl-seg tl-seg--wrap" role="group" aria-label="Topic"><button type="button" data-cst="all" aria-pressed="true">All ${all.length}</button>${topics.map((t) => `<button type="button" data-cst="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><div class="tl-cs-run"></div>`;
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-cst]");
      if (!t) return;
      $$("[data-cst]", m).forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      start(t.dataset.cst);
    });
    start("all");
  }

  const mountIdeas = (m) => {
    m.innerHTML = `<div class="tl-grid">${L.IDEAS.map((d, i) => `<article class="tl-card tl-idea"><h3>${esc(d.en)} <span lang="ta">${esc(d.ta)}</span></h3><p>${esc(d.d)}</p><p class="tl-life">💡 ${esc(d.life)}</p>${codeBlock(d.code, "Python")}${btn("▶ Try it", `data-idea="${i}"`, "ghost")}</article>`).join("")}</div>`;
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-idea]");
      if (!t) return;
      const d = L.IDEAS[Number(t.dataset.idea)];
      const setup = { "If / else": "rain = True\n", "List / array": "", Algorithm: "marks = [72, 85, 64]\n", Debugging: "total = 72 + 85\n" }[d.en] ?? "";
      const tail = { Variable: "\nprint(marks)", "Data type": "\nprint(type(age), type(name))", "List / array": "\nprint(marks[0], len(marks))", Algorithm: "\nprint(biggest)" }[d.en] ?? "";
      Play.open("python", setup + d.code + tail);
    });
  };

  const mountProjects = (m) => {
    m.innerHTML = `<div class="tl-grid tl-grid--code">${L.PROJECTS.map((p, i) => `<article class="tl-card tl-project"><h3>${esc(p.t)}</h3><p class="tl-pill">About ${p.mins} minutes · JavaScript</p><ol class="tl-list">${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>${btn("Open in playground", `data-proj="${i}"`, "primary")}</article>`).join("")}</div>`;
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-proj]");
      if (!t) return;
      Play.open("js", L.PROJECTS[Number(t.dataset.proj)].code);
      earn("project");
    });
  };

  /* ---------- Mount everything ---------- */
  const MOUNTS = {
    train: mountTrain,
    prompt: mountPrompt,
    deepfake: mountDeepfake,
    bias: mountBias,
    family: mountFamily,
    timeline: mountTimeline,
    stack: mountStack,
    daily: mountDaily,
    words: mountWords,
    debates: mountDebates,
    myth: (m) => mountDaily1(m, {
      list: L.MYTHS,
      field: "myth",
      label: "myth or fact",
      render: (x) => `<p class="tl-claim">“${esc(x.s)}”</p><div class="tl-opts tl-opts--two"><button type="button" class="tl-opt" data-dpick="1"><span>✅ Fact</span></button><button type="button" class="tl-opt" data-dpick="0"><span>❌ Myth</span></button></div>`,
      isRight: (x, p) => (p === 1) === x.fact,
      explain: (x) => `${x.fact ? "Fact." : "Myth."} ${x.e}`
    }),
    careers: (m) => { m.innerHTML = careerCards(L.CAREERS.slice(0, 4)) + courseList(); },
    languages: mountLanguages,
    which: mountWhich,
    same: mountSame,
    playground: mountPlayground,
    bugs: mountBugs,
    blocks: mountBlocks,
    output: (m) => mountDaily1(m, {
      list: L.OUTPUTS,
      field: "output",
      label: "puzzle",
      render: (x) => `<p class="tl-pill">${esc(x.lang)}</p>${codeBlock(x.code, x.lang)}<p>What does it print?</p><div class="tl-opts">${x.opts.map((o, k) => `<button type="button" class="tl-opt tl-opt--mono" data-dpick="${k}"><span>${esc(o)}</span></button>`).join("")}</div>`,
      isRight: (x, p) => p === x.ans,
      explain: (x) => `Answer: ${x.opts[x.ans]}. ${x.e}`
    }),
    csexam: mountCs,
    ideas: mountIdeas,
    codecareers: (m) => { m.innerHTML = careerCards(L.CAREERS.slice(4).concat(L.CAREERS[1])) + courseList(); },
    projects: mountProjects
  };
  $$("[data-mount]").forEach((m) => {
    try {
      MOUNTS[m.dataset.mount]?.(m);
    } catch (err) {
      m.innerHTML = '<p class="tl-muted">This activity could not load. Refresh the page to try again.</p>';
      console.error(err);
    }
  });

  /* ---------- Tabs, index and theme ---------- */
  const tabs = $$(".tl-switch [role=tab]");
  function switchPart(id, focus = false) {
    tabs.forEach((t) => {
      const on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute("aria-controls")}`).hidden = !on;
      if (on && focus) t.focus();
    });
    document.dispatchEvent(new CustomEvent("tl-part", { detail: id }));
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      switchPart(t.getAttribute("aria-controls"));
      history.replaceState(null, "", `#${t.getAttribute("aria-controls") === "partCode" ? "code" : "ai"}`);
    });
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      switchPart(n.getAttribute("aria-controls"), true);
    });
  });
  $$(".tl-index").forEach((nav) => {
    const part = nav.closest(".tl-part");
    const groups = {};
    $$(".tl-sec", part).forEach((s) => { (groups[s.dataset.group] ||= []).push(s); });
    nav.innerHTML = Object.entries(groups).map(([g, list]) => `<div class="tl-index__group"><p>${esc(g)}</p><ul>${list.map((s) => `<li><a href="#${s.id}"><span aria-hidden="true">${s.dataset.icon}</span>${esc(s.dataset.title)}</a></li>`).join("")}</ul></div>`).join("");
  });
  const fromHash = () => {
    const h = location.hash.slice(1);
    if (!h) return;
    if (h === "code") return switchPart("partCode");
    if (h === "ai") return switchPart("partAi");
    const el = document.getElementById(h);
    const part = el?.closest(".tl-part");
    if (part) {
      switchPart(part.id);
      requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
    }
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();

  const themeBtn = $("#tlTheme");
  const paintTheme = () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.textContent = dark ? "Light mode" : "Dark mode";
  };
  themeBtn?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("dd-theme", next); } catch (_) {}
    paintTheme();
    document.dispatchEvent(new Event("tl-theme"));
  });
  if (themeBtn) paintTheme();
  paintPoints();

  window.DD_LAB = { play: (lang, code) => Play.open(lang, code), switchPart };
})();
