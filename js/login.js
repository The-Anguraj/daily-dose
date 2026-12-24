/* ==========================================================================
   Daily Dose — sign-in and profile screens (js/login.js)
   Runs login.html. Views, all drawn into #lgView:
     welcome   first visit on this device: create a profile, restore, or skip
     pick      "Who's studying today?": one card per profile on this device
     pin       4-digit PIN for a locked profile
     create    3 steps: about you → your exam → how you study
     done      profile ready, open the dashboard
     edit      login.html#edit, reached from the dashboard's profile menu
     remove    confirm before deleting a profile
   The data itself is handled by js/profile.js (window.DD_PROFILE).
   ========================================================================== */
(() => {
  const P = window.DD_PROFILE;
  const I = window.DD_I3D;
  const view = document.getElementById("lgView");
  const fileInput = document.getElementById("lgRestoreFile");
  if (!P || !I || !view) return;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const maxDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 6);
    return iso(d);
  };
  const fmtDate = (s) => new Date(`${s}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const reduceMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";

  /* Where to go after signing in: only pages of this site */
  const params = new URLSearchParams(location.search);
  const next = (() => {
    const n = params.get("next") || "";
    return /^(dashboard\.html|index\.html)(#[A-Za-z0-9/_-]*)?$/.test(n) ? n : "dashboard.html";
  })();
  const leave = () => location.replace(next);

  const ICON_LABELS = {
    focus: "Lotus",
    bolt: "Lightning",
    flame: "Flame",
    trophy: "Trophy",
    brain: "Brain",
    target: "Target",
    ai: "Sparkles",
    pyq: "Books"
  };

  const avatar = (p, size) => {
    const [a, b] = P.COLORS[p.color] || P.COLORS.indigo;
    const style = `--s:${size}px;--a:${a};--b:${b}`;
    return p.icon
      ? `<span class="i3d i3d--round" data-i3d="${p.icon}" style="${style}"></span>`
      : `<span class="i3d i3d--round" data-i3d="avatar" style="${style}">${esc(P.initials(p.name))}</span>`;
  };

  const ago = (t) => {
    if (!t) return "New";
    const start = (x) => new Date(new Date(x).toDateString()).getTime();
    const days = Math.round((start(Date.now()) - start(t)) / 864e5);
    return days <= 0 ? "Active today" : days === 1 ? "Active yesterday" : `Active ${days} days ago`;
  };

  /* ---------- drawing a view ---------- */
  let first = true;
  const show = (html, focusSel = ".lg-title") => {
    view.innerHTML = html;
    if (!reduceMotion()) {
      view.classList.remove("is-entering");
      void view.offsetWidth;
      view.classList.add("is-entering");
    }
    if (!first && focusSel) {
      const f = view.querySelector(focusSel);
      if (f) f.focus();
      if (view.getBoundingClientRect().top < 0) view.scrollIntoView({ block: "start", behavior: reduceMotion() ? "auto" : "smooth" });
    }
    first = false;
  };
  const spinIn = (sel) =>
    requestAnimationFrame(() => {
      const i = view.querySelector(sel);
      if (!i || reduceMotion()) return;
      i.classList.remove("is-spin");
      void i.offsetWidth;
      i.classList.add("is-spin");
      i.addEventListener("animationend", () => i.classList.remove("is-spin"), { once: true });
    });
  const banner = (msg, ok = false) => {
    const b = view.querySelector("#lgBanner");
    if (!b) return;
    b.textContent = msg;
    b.classList.toggle("is-ok", ok);
  };

  /* ---------- welcome: first visit on this device ---------- */
  const welcomeView = () => `
    <header class="lg-head">
      <p class="lg-eyebrow">Welcome to your Study Space</p>
      <h2 class="lg-title" tabindex="-1">Create your study profile</h2>
      <p class="lg-sub">It takes about a minute. Your profile keeps your plan, tests, notes and streak together.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <div class="lg-welcome">
      <button type="button" class="lg-btn lg-btn--primary lg-btn--wide" data-act="new">${I.html("user", { glyph: true })} Create my profile</button>
      <div class="lg-or">or</div>
      <button type="button" class="lg-btn lg-btn--wide" data-act="restore">${I.html("docs", { glyph: true })} Restore from a backup file</button>
    </div>
    <ul class="lg-asks">
      <li>${I.html("check", { size: 22 })}<span><b>We ask for</b> a name or nickname, your exam and how you like to study.</span></li>
      <li>${I.html("lock", { size: 22 })}<span><b>We never ask for</b> your email, phone number, password, date of birth or address.</span></li>
    </ul>
    <div class="lg-alt">
      <span class="lg-hint">Just looking around?</span>
      <button type="button" class="lg-link" data-act="guest">Continue without a profile</button>
    </div>`;

  /* ---------- pick: who's studying ---------- */
  const pickView = () => {
    const all = P.list();
    const act = P.activeId();
    const cards = all
      .map(
        (p) => `<li><button type="button" class="lg-prof" data-act="pick" data-id="${esc(p.id)}">
          ${avatar(p, 52)}
          <span class="lg-prof__txt"><strong>${esc(p.name)}</strong><small>${esc(P.TRACKS[p.track]?.short || "")} · ${ago(p.lastActive)}</small></span>
          <span class="lg-prof__end">${p.id === act ? '<span class="lg-pill">Signed in</span>' : ""}${
            p.pinHash ? `${I.html("lock", { glyph: true })}<span class="lg-visually-hidden">, PIN protected</span>` : ""
          }</span>
        </button></li>`
      )
      .join("");
    const add =
      all.length < P.MAX_PROFILES
        ? `<li><button type="button" class="lg-prof lg-prof--add" data-act="new">
            <span class="lg-plus" aria-hidden="true">+</span>
            <span class="lg-prof__txt"><strong>Add a profile</strong><small>For another student on this device</small></span>
          </button></li>`
        : "";
    return `
      <header class="lg-head">
        <p class="lg-eyebrow">Sign in</p>
        <h2 class="lg-title" tabindex="-1">Who's studying today?</h2>
        <p class="lg-sub">Choose your profile to open your dashboard.</p>
      </header>
      <p class="lg-banner" id="lgBanner" role="alert"></p>
      <ul class="lg-profiles">${cards}${add}</ul>
      <div class="lg-alt">
        <button type="button" class="lg-link" data-act="restore">Restore from a backup file</button>
        <button type="button" class="lg-link" data-act="guest">Continue without a profile</button>
      </div>`;
  };
  const home = () => show(P.list().length ? pickView() : welcomeView());

  /* ---------- pin ---------- */
  let pinFor = null;
  const pinView = (p) => `
    <button type="button" class="lg-back" data-act="home">← All profiles</button>
    <div class="lg-pinhead">
      ${avatar(p, 84)}
      <div>
        <h2 class="lg-title" tabindex="-1">Hi ${esc(p.name)}</h2>
        <p class="lg-sub">Enter your 4-digit PIN to open your dashboard.</p>
      </div>
    </div>
    <form class="lg-pinform" data-form="pin" novalidate>
      <label class="lg-visually-hidden" for="lgPin">4-digit PIN</label>
      <input class="lg-input lg-pin" id="lgPin" name="pinEntry" type="password" inputmode="numeric" pattern="[0-9]*"
        maxlength="4" autocomplete="current-password" aria-describedby="lgPinMsg" required />
      <p class="lg-msg" id="lgPinMsg" role="alert"></p>
      <button type="submit" class="lg-btn lg-btn--primary">Sign in</button>
    </form>
    <details class="lg-forgot">
      <summary>Forgot your PIN?</summary>
      <p>A PIN can't be recovered. You can remove this profile and create it again. Its progress on this device will be
        deleted; if you downloaded a backup earlier, you can restore it afterwards.</p>
      <button type="button" class="lg-btn lg-btn--danger" data-act="remove-ask" data-id="${esc(p.id)}">Remove ${esc(p.name)}'s profile</button>
    </details>`;

  const pick = (id) => {
    const p = P.get(id);
    if (!p) return home();
    if (P.needsPin(id)) {
      pinFor = id;
      show(pinView(p), "#lgPin");
      return;
    }
    try {
      P.signIn(id);
      leave();
    } catch (err) {
      banner(err.message);
    }
  };

  /* ---------- the profile form (create steps and edit share these) ---------- */
  let draft = null;
  let step = 1;
  let editing = null; // profile being edited

  const choice = (name, value, inner, checked, extra = "") =>
    `<label class="lg-choice"><input type="radio" name="${name}" value="${esc(value)}"${checked ? " checked" : ""}${extra} /><span class="lg-face">${inner}</span></label>`;

  const fieldsAbout = (d) => {
    const [a, b] = P.COLORS[d.color];
    return `
    <div class="lg-who">
      <div class="lg-avatar-preview" id="lgAvPreview">${avatar(d, 80)}</div>
      <div class="lg-field">
        <label for="lgName">What should we call you?</label>
        <input class="lg-input" id="lgName" name="name" maxlength="24" autocomplete="nickname" placeholder="e.g. Priya"
          value="${esc(d.name)}" aria-describedby="lgNameHint lgNameMsg" required />
        <p class="lg-hint" id="lgNameHint">A first name or nickname is enough.</p>
        <p class="lg-msg" id="lgNameMsg" role="alert"></p>
      </div>
    </div>
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Colour</legend>
      <div class="lg-swatches">${Object.entries(P.COLORS)
        .map(([k, [ca, cb]]) =>
          `<label class="lg-choice" title="${cap(k)}"><input type="radio" name="color" value="${k}" aria-label="${cap(k)}"${
            d.color === k ? " checked" : ""
          } /><span class="lg-face" style="--sw-a:${ca};--sw-b:${cb}"></span></label>`
        )
        .join("")}</div>
    </fieldset>
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Avatar</legend>
      <div class="lg-icons" id="lgIconGrid" style="--av-a:${a};--av-b:${b}">
        <label class="lg-choice"><input type="radio" name="icon" value="" aria-label="Initials"${d.icon ? "" : " checked"} /><span class="lg-face" id="lgIniOpt">${I.html("avatar", { size: 30, round: true, text: esc(P.initials(d.name)) })}</span></label>
        ${P.AVATAR_ICONS.map((n) =>
          `<label class="lg-choice"><input type="radio" name="icon" value="${n}" aria-label="${ICON_LABELS[n]}"${d.icon === n ? " checked" : ""} /><span class="lg-face">${I.html(n, { size: 30, round: true })}</span></label>`
        ).join("")}
      </div>
    </fieldset>
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">I am a… <span class="lg-opt">Optional</span></legend>
      <div class="lg-chips">${Object.entries(P.STAGES)
        .map(([k, v]) => choice("stage", k, esc(v), d.stage === k))
        .join("")}</div>
    </fieldset>`;
  };

  const fieldsExam = (d) => `
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Which exam are you preparing for?</legend>
      <div class="lg-tracks">${Object.entries(P.TRACKS)
        .map(([k, t]) =>
          choice(
            "track",
            k,
            `<span class="i3d" data-i3d="track-${k}" style="--s:40px">${t.letter}</span>
             <span class="lg-face__txt"><strong>${esc(t.label)}</strong><small>${esc(t.sub)}</small></span>
             <span class="lg-face__tick" aria-hidden="true"></span>`,
            d.track === k,
            ' aria-describedby="lgTrackMsg"'
          )
        )
        .join("")}</div>
      <p class="lg-msg" id="lgTrackMsg" role="alert"></p>
    </fieldset>
    <div class="lg-field">
      <label for="lgDate">When is your exam? <span class="lg-opt">Optional</span></label>
      <input class="lg-input" type="date" id="lgDate" name="examDate" min="${today()}" max="${maxDate()}" value="${esc(d.examDate)}"
        aria-describedby="lgDateHint lgDateMsg" />
      <p class="lg-hint" id="lgDateHint">Your dashboard counts down the days. Leave it empty if you're not sure yet.</p>
      <p class="lg-msg" id="lgDateMsg" role="alert"></p>
    </div>`;

  const fieldsStudy = (d, creating) => {
    const summary = creating && !P.activeId() ? P.progressSummary() : "";
    const hadPin = !!(editing && editing.pinHash);
    return `
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Study language</legend>
      <div class="lg-chips">${Object.entries(P.LANGS)
        .map(([k, v]) => choice("lang", k, `<span lang="${k}">${v}</span>`, d.lang === k))
        .join("")}</div>
      <p class="lg-hint" style="margin-top:0.5rem">The Study Space is translated into this language. You can change it any time.</p>
    </fieldset>
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Daily goal</legend>
      <div class="lg-goals">${Object.entries(P.GOALS)
        .map(([pts, g]) =>
          choice(
            "goal",
            pts,
            `<span>${g.name}</span><b>${pts} pts</b><small>${g.hint}</small>${pts === "6" ? '<span class="lg-tag">Recommended</span>' : ""}`,
            Number(d.goal) === Number(pts)
          )
        )
        .join("")}</div>
      <p class="lg-hint" style="margin-top:0.5rem">Points a day: revision 1 · test 2 · focus session 3.</p>
    </fieldset>
    <label class="lg-check">
      <input type="checkbox" name="pinOn"${d.pinOn ? " checked" : ""}${P.pinSupported() ? "" : " disabled"} />
      <span><strong>Lock my profile with a PIN</strong><small>${
        P.pinSupported()
          ? "Useful if you share this phone or laptop. You'll enter it when your dashboard opens in a new tab."
          : "This browser can't set a PIN here."
      }</small></span>
    </label>
    <div class="lg-pin-fields" id="lgPinFields"${d.pinOn ? "" : " hidden"}>
      <div class="lg-field">
        <label for="lgPin1">${hadPin ? "New 4-digit PIN" : "4-digit PIN"}</label>
        <input class="lg-input" id="lgPin1" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4"
          autocomplete="new-password" aria-describedby="lgPinErr${hadPin ? " lgPinKeep" : ""}" />
      </div>
      <div class="lg-field">
        <label for="lgPin2">Type it again</label>
        <input class="lg-input" id="lgPin2" name="pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4"
          autocomplete="new-password" aria-describedby="lgPinErr" />
      </div>
      ${hadPin ? '<p class="lg-hint" id="lgPinKeep" style="grid-column:1/-1">Leave both empty to keep your current PIN.</p>' : ""}
      <p class="lg-msg" id="lgPinErr" role="alert"></p>
    </div>
    ${
      summary
        ? `<label class="lg-check">
            <input type="checkbox" name="keep"${d.keep ? " checked" : ""} />
            <span><strong>Keep the progress already on this device</strong><small>${esc(summary)}. Untick this if it belongs to someone else.</small></span>
          </label>`
        : ""
    }
    <p class="lg-privacy">${I.html("lock", { glyph: true })} Saved only on this device. We never ask for your email, phone number or a password.</p>`;
  };

  /* ---------- create: three steps ---------- */
  const STEPS = [
    ["Tell us about you", "This is how your profile looks on this device."],
    ["Which exam is it?", "Your dashboard, tests and daily plan follow this exam."],
    ["How do you like to study?", "You can change all of this later."]
  ];

  const createView = () => `
    <div class="lg-steps">
      <div class="lg-steps__bar" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="${i <= step ? "is-on" : ""}"></span>`).join("")}</div>
      <span class="lg-steps__label">Step ${step} of 3</span>
    </div>
    <header class="lg-head">
      <h2 class="lg-title" tabindex="-1">${STEPS[step - 1][0]}</h2>
      <p class="lg-sub">${STEPS[step - 1][1]}</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form data-form="create" novalidate>
      ${step === 1 ? fieldsAbout(draft) : step === 2 ? fieldsExam(draft) : fieldsStudy(draft, true)}
      <div class="lg-actions">
        ${
          step === 1
            ? `<button type="button" class="lg-btn" data-act="home">Cancel</button>`
            : `<button type="button" class="lg-btn" data-act="prev">← Back</button>`
        }
        <button type="submit" class="lg-btn lg-btn--primary">${step < 3 ? "Continue →" : "Create my profile"}</button>
      </div>
    </form>`;

  const startCreate = () => {
    if (P.list().length >= P.MAX_PROFILES) {
      home();
      banner(`This device already has ${P.MAX_PROFILES} profiles. Remove one to add another.`);
      return;
    }
    editing = null;
    const used = new Set(P.list().map((p) => p.color));
    const lang = localStorage.getItem("dd-site-lang-v1");
    draft = {
      name: "",
      color: Object.keys(P.COLORS).find((c) => !used.has(c)) || "indigo",
      icon: "",
      stage: "",
      track: "",
      examDate: "",
      lang: P.LANGS[lang] ? lang : "en",
      goal: 6,
      pinOn: false,
      pin: "",
      pin2: "",
      keep: true
    };
    step = 1;
    show(createView(), "#lgName");
  };

  /* ---------- checks (return the first field with a problem, or null) ---------- */
  const setMsg = (id, msg, input) => {
    const m = view.querySelector(`#${id}`);
    if (m) m.textContent = msg;
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  };
  const checkAbout = () => {
    const input = view.querySelector("#lgName");
    if (!input) return null;
    const ok = P.cleanName(draft.name).length > 0;
    setMsg("lgNameMsg", ok ? "" : "Enter a name or nickname.", input);
    return ok ? null : input;
  };
  const checkExam = () => {
    const radios = view.querySelectorAll('input[name="track"]');
    if (!radios.length) return null;
    let bad = null;
    if (!P.TRACKS[draft.track]) {
      setMsg("lgTrackMsg", "Choose the exam you're preparing for.");
      bad = radios[0];
    } else setMsg("lgTrackMsg", "");
    const date = view.querySelector("#lgDate");
    const dateBad = draft.examDate && (draft.examDate < today() || draft.examDate > maxDate());
    setMsg("lgDateMsg", dateBad ? "Pick a date between today and the next six years." : "", date);
    return bad || (dateBad ? date : null);
  };
  const checkPin = () => {
    if (!draft.pinOn || !view.querySelector("#lgPin1")) return null;
    const keepOld = editing && editing.pinHash && !draft.pin && !draft.pin2;
    if (keepOld) {
      setMsg("lgPinErr", "");
      return null;
    }
    const p1 = view.querySelector("#lgPin1");
    const p2 = view.querySelector("#lgPin2");
    if (!/^\d{4}$/.test(draft.pin)) {
      setMsg("lgPinErr", "Your PIN needs exactly 4 digits.", p1);
      return p1;
    }
    p1.setAttribute("aria-invalid", "false");
    if (draft.pin !== draft.pin2) {
      setMsg("lgPinErr", "The two PINs don't match.", p2);
      return p2;
    }
    setMsg("lgPinErr", "", p2);
    return null;
  };

  const profileData = () => ({
    name: draft.name,
    color: draft.color,
    icon: draft.icon,
    stage: draft.stage,
    track: draft.track,
    lang: draft.lang,
    goal: Number(draft.goal),
    examDate: draft.examDate
  });

  /* ---------- done ---------- */
  const doneView = (p, isNew) => {
    const date = P.examDate(p.track);
    return `
    <div class="lg-done">
      <div class="lg-done__ring">${avatar(p, 96)}</div>
      <h2 class="lg-title" tabindex="-1">${isNew ? "Welcome" : "Welcome back"}, ${esc(p.name)}!</h2>
      <p class="lg-sub">${isNew ? "Your profile is ready." : "Your profile and its progress are restored on this device."}</p>
      <ul class="lg-summary">
        <li>${esc(P.TRACKS[p.track].short)}</li>
        ${date ? `<li>Exam ${esc(fmtDate(date))}</li>` : ""}
        <li lang="${p.lang}">${P.LANGS[p.lang]}</li>
        <li>${P.GOALS[p.goal].name} goal · ${p.goal} pts a day</li>
        ${p.pinHash ? "<li>PIN on</li>" : ""}
      </ul>
      <button type="button" class="lg-btn lg-btn--primary lg-btn--wide" data-act="leave">Open my dashboard →</button>
      <p class="lg-tip"><strong>Studying on another phone or laptop?</strong> Choose “Download backup” in your profile
        menu, then “Restore from a backup file” on the other device.${isNew ? "" : " Document Vault files aren't part of a backup, so upload them again there."}</p>
    </div>`;
  };

  /* ---------- edit ---------- */
  const editView = (p) => {
    editing = p;
    draft = {
      name: p.name,
      color: p.color,
      icon: p.icon || "",
      stage: p.stage || "",
      track: p.track,
      examDate: P.examDate(p.track),
      lang: p.lang,
      goal: p.goal,
      pinOn: !!p.pinHash,
      pin: "",
      pin2: "",
      keep: false
    };
    return `
    <a class="lg-back" href="${esc(next)}">← Back to dashboard</a>
    <header class="lg-head">
      <p class="lg-eyebrow">Your profile</p>
      <h2 class="lg-title" tabindex="-1">Edit profile</h2>
      <p class="lg-sub">Changes are saved on this device.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form data-form="edit" novalidate>
      <h3 class="lg-section-title">About you</h3>
      ${fieldsAbout(draft)}
      <h3 class="lg-section-title">Your exam</h3>
      ${fieldsExam(draft)}
      <h3 class="lg-section-title">How you study</h3>
      ${fieldsStudy(draft, false)}
      <div class="lg-actions lg-actions--end">
        <a class="lg-btn" href="${esc(next)}">Cancel</a>
        <button type="submit" class="lg-btn lg-btn--primary">Save changes</button>
      </div>
    </form>
    <section class="lg-danger" aria-labelledby="lgDataTitle">
      <strong id="lgDataTitle">Your data</strong>
      <p>Download a backup to move this profile to another device. Removing the profile deletes its progress from this device.</p>
      <div class="lg-row">
        <button type="button" class="lg-btn" data-act="backup">${I.html("doc", { glyph: true })} Download backup</button>
        <button type="button" class="lg-btn" data-act="signout">Sign out</button>
        <button type="button" class="lg-btn lg-btn--danger" data-act="remove-ask" data-id="${esc(p.id)}">Remove profile</button>
      </div>
    </section>`;
  };

  /* ---------- remove ---------- */
  let removeBack = null;
  const removeView = (p) => `
    <header class="lg-head">
      <h2 class="lg-title" tabindex="-1">Remove ${esc(p.name)}'s profile?</h2>
      <p class="lg-sub">This deletes the profile with its study progress, notes, AskAzmuth chats and Document Vault files from
        this device. It can't be undone.</p>
    </header>
    <div class="lg-actions">
      <button type="button" class="lg-btn" data-act="remove-cancel">Cancel</button>
      <button type="button" class="lg-btn lg-btn--danger-solid" data-act="remove" data-id="${esc(p.id)}">Remove profile</button>
    </div>`;

  /* ---------- live updates while filling the form ---------- */
  const refreshAvatar = (spin) => {
    const prev = view.querySelector("#lgAvPreview");
    if (prev) prev.innerHTML = avatar(draft, 80);
    const grid = view.querySelector("#lgIconGrid");
    if (grid) {
      const [a, b] = P.COLORS[draft.color];
      grid.style.setProperty("--av-a", a);
      grid.style.setProperty("--av-b", b);
    }
    if (spin) spinIn("#lgAvPreview .i3d");
  };

  let initialsTimer = 0;
  view.addEventListener("input", (e) => {
    const t = e.target;
    /* PIN entry: digits only, and it signs in as soon as the 4th digit is typed */
    if (t.name === "pinEntry") {
      t.value = t.value.replace(/\D/g, "").slice(0, 4);
      if (t.value.length === 4) t.form.requestSubmit();
      return;
    }
    if (!draft || !t.name) return;
    if (t.name === "name") {
      draft.name = t.value;
      if (t.getAttribute("aria-invalid") === "true" && P.cleanName(t.value)) setMsg("lgNameMsg", "", t);
      clearTimeout(initialsTimer);
      initialsTimer = setTimeout(() => {
        if (!draft.icon) refreshAvatar(false);
        const ini = view.querySelector("#lgIniOpt");
        if (ini) ini.innerHTML = I.html("avatar", { size: 30, round: true, text: esc(P.initials(draft.name)) });
      }, 160);
    } else if (t.name === "pin" || t.name === "pin2") {
      t.value = t.value.replace(/\D/g, "").slice(0, 4);
      draft[t.name] = t.value;
    } else if (t.name === "examDate") draft.examDate = t.value;
  });

  view.addEventListener("change", (e) => {
    const t = e.target;
    if (!draft || !t.name) return;
    if (t.type === "radio") {
      draft[t.name] = t.name === "goal" ? Number(t.value) : t.value;
      if (t.name === "color" || t.name === "icon") refreshAvatar(true);
      if (t.name === "track") setMsg("lgTrackMsg", "");
    } else if (t.type === "checkbox") {
      draft[t.name] = t.checked;
      if (t.name === "pinOn") {
        const f = view.querySelector("#lgPinFields");
        if (f) f.hidden = !t.checked;
        if (t.checked) view.querySelector("#lgPin1")?.focus();
      }
    } else if (t.name === "examDate") draft.examDate = t.value;
  });

  /* ---------- form submits ---------- */
  view.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const kind = form.dataset.form;

    if (kind === "pin") {
      const input = form.querySelector("#lgPin");
      const wait = P.lockedFor(pinFor);
      if (wait) {
        setMsg("lgPinMsg", `Too many tries. Wait ${wait} seconds, then try again.`, input);
        return;
      }
      if (!/^\d{4}$/.test(input.value)) {
        setMsg("lgPinMsg", "Enter all 4 digits.", input);
        input.focus();
        return;
      }
      const ok = await P.checkPin(pinFor, input.value);
      if (ok) {
        P.signIn(pinFor);
        leave();
        return;
      }
      const after = P.lockedFor(pinFor);
      setMsg("lgPinMsg", after ? `Too many tries. Wait ${after} seconds, then try again.` : "That PIN doesn't match. Try again.", input);
      input.value = "";
      input.classList.remove("is-wrong");
      void input.offsetWidth;
      input.classList.add("is-wrong");
      input.focus();
      return;
    }

    if (kind === "create") {
      const bad = step === 1 ? checkAbout() : step === 2 ? checkExam() : checkPin();
      if (bad) {
        bad.focus();
        return;
      }
      if (step < 3) {
        if (step === 1 && !draft.track && ["c11", "c12", "drop"].includes(draft.stage)) draft.track = "entrance";
        step += 1;
        show(createView(), ".lg-title");
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const keepCurrent = !!(view.querySelector('input[name="keep"]') && draft.keep);
        const p = await P.create(profileData(), { keepCurrent, pin: draft.pinOn ? draft.pin : "" });
        show(doneView(p, true), ".lg-title");
        spinIn(".lg-done .i3d");
      } catch (err) {
        btn.disabled = false;
        banner(err.message || "Something went wrong. Please try again.");
      }
      return;
    }

    if (kind === "edit") {
      const bad = checkAbout() || checkExam() || checkPin();
      if (bad) {
        bad.focus();
        return;
      }
      const pin = !draft.pinOn ? null : draft.pin ? draft.pin : undefined;
      try {
        await P.update(editing.id, profileData(), { pin });
        leave();
      } catch (err) {
        banner(err.message || "Something went wrong. Please try again.");
      }
    }
  });

  /* ---------- buttons ---------- */
  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "new") startCreate();
    else if (act === "home") home();
    else if (act === "prev") {
      step = Math.max(1, step - 1);
      show(createView(), ".lg-title");
    } else if (act === "pick") pick(b.dataset.id);
    else if (act === "leave") leave();
    else if (act === "guest") {
      P.continueAsGuest();
      leave();
    } else if (act === "restore") {
      fileInput.value = "";
      fileInput.click();
    } else if (act === "backup") {
      P.downloadBackup(P.activeId());
      banner("Backup downloaded. Keep the file somewhere safe: it holds your progress, not your Vault files.", true);
    } else if (act === "signout") {
      P.signOut();
      history.replaceState(null, "", "login.html");
      home();
    } else if (act === "remove-ask") {
      const p = P.get(b.dataset.id);
      if (!p) return home();
      const from = view.innerHTML.includes('data-form="edit"') ? "edit" : "pin";
      removeBack = () => (from === "edit" ? show(editView(p)) : show(pinView(p), "#lgPin"));
      show(removeView(p));
    } else if (act === "remove-cancel") {
      if (removeBack) removeBack();
      else home();
    } else if (act === "remove") {
      P.remove(b.dataset.id);
      history.replaceState(null, "", "login.html");
      home();
    }
  });

  /* ---------- restore from a backup file ---------- */
  fileInput?.addEventListener("change", async () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      banner("That file is too large to be a Daily Dose profile backup.");
      return;
    }
    try {
      const p = P.restore(await f.text());
      show(doneView(p, false), ".lg-title");
      spinIn(".lg-done .i3d");
    } catch (err) {
      banner(err.message || "That backup couldn't be read.");
    }
  });

  /* ---------- the 3D icons on the brand side follow the pointer ---------- */
  const brand = document.getElementById("lgBrand");
  const orbit = brand && brand.querySelector(".lg-orbit");
  if (brand && orbit) {
    let frame = 0;
    let last = null;
    const icons = () => orbit.querySelectorAll(".i3d");
    const paint = () => {
      frame = 0;
      if (!last) return;
      const r = brand.getBoundingClientRect();
      const px = Math.max(-1, Math.min(1, ((last.clientX - r.left) / r.width) * 2 - 1));
      const py = Math.max(-1, Math.min(1, ((last.clientY - r.top) / r.height) * 2 - 1));
      orbit.style.setProperty("--px", px.toFixed(3));
      orbit.style.setProperty("--py", py.toFixed(3));
      icons().forEach((i) => {
        i.style.setProperty("--ry", `${(px * 32).toFixed(1)}deg`);
        i.style.setProperty("--rx", `${(-py * 26).toFixed(1)}deg`);
        i.style.setProperty("--sx", `${Math.round(50 + px * 40)}%`);
        i.style.setProperty("--sy", `${Math.round(45 + py * 40)}%`);
      });
    };
    brand.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch" || reduceMotion()) return;
        last = e;
        if (!frame) frame = requestAnimationFrame(paint);
      },
      { passive: true }
    );
    brand.addEventListener("pointerleave", () => {
      last = null;
      orbit.style.removeProperty("--px");
      orbit.style.removeProperty("--py");
      icons().forEach((i) => ["--rx", "--ry", "--sx", "--sy"].forEach((v) => i.style.removeProperty(v)));
    });
  }

  /* ---------- first view ---------- */
  const route = () => {
    first = true;
    const all = P.list();
    const act = P.active();
    if (location.hash === "#edit" && act && !P.needsPin(act.id)) return show(editView(act));
    if (location.hash === "#new") return startCreate();
    if (!all.length) return show(welcomeView());
    return show(pickView());
  };
  route();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) route();
  });
  window.addEventListener("hashchange", route);
})();
