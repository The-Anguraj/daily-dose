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
   With student accounts on (js/firebase-config.js filled in; js/cloud.js):
     welcome   also "Continue with Google" and "Continue with email"
     email     sign in, or create an account, with email and password
     reset     send a password reset link
     account   sign back in to an account profile on this device
     delete    delete the account and everything saved in it
   The data itself is handled by js/profile.js (window.DD_PROFILE).
   ========================================================================== */
(() => {
  const P = window.DD_PROFILE;
  const I = window.DD_I3D;
  const C = window.DD_CLOUD;
  const cloudOn = !!(C && C.enabled);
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
      : `<span class="i3d i3d--round" data-i3d="avatar" style="${style}">${P.cleanName(p.name || "") ? esc(P.initials(p.name)) : "?"}</span>`;
  };

  const ago = (t) => {
    if (!t) return "New";
    const start = (x) => new Date(new Date(x).toDateString()).getTime();
    const days = Math.round((start(Date.now()) - start(t)) / 864e5);
    return days <= 0 ? "Active today" : days === 1 ? "Active yesterday" : `Active ${days} days ago`;
  };

  /* Google's "G", as Google's sign-in button guidelines ask for */
  const G_LOGO = `<svg class="lg-g" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

  /* While something loads: the button says so and can't be pressed twice */
  const busy = (btn, label) => {
    if (!btn) return () => {};
    const html = btn.innerHTML;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    if (label) btn.innerHTML = `<span class="lg-spin" aria-hidden="true"></span>${esc(label)}`;
    return () => {
      if (!btn.isConnected) return;
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      btn.innerHTML = html;
    };
  };

  /* What an account sign-in is for. mode: "in" or "up" (create an account);
     expect: the profile on this device it must match; link: the device
     profile to save to the new account */
  let authCtx = {};
  const resetAuth = () => (authCtx = { mode: "in", expect: null, link: null, email: "" });
  resetAuth();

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
    } else if (first && focusSel === "#lgName" && matchMedia("(pointer: fine)").matches) {
      /* With a mouse and keyboard, typing the name can start straight away (phones keep the keyboard closed) */
      view.querySelector("#lgName")?.focus({ preventScroll: true });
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
  /* back: shown from "Add a profile" when the device already has profiles */
  const accountWelcome = (back) => `
    ${back ? '<button type="button" class="lg-back" data-act="home">← All profiles</button>' : ""}
    <header class="lg-head">
      <p class="lg-eyebrow">Welcome to your Study Space</p>
      <h2 class="lg-title" tabindex="-1">${back ? "Add a profile" : "Sign in to start studying"}</h2>
      <p class="lg-sub">Sign in to keep your plan, tests, notes and streak safe, and to open them on any phone or laptop.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <div class="lg-welcome">
      <button type="button" class="lg-btn lg-btn--google lg-btn--wide" data-act="google">${G_LOGO} Continue with Google</button>
      <button type="button" class="lg-btn lg-btn--wide" data-act="email" data-mode="in">${I.html("mail", { glyph: true })} Continue with email</button>
      <div class="lg-or">or</div>
      <button type="button" class="lg-btn lg-btn--wide" data-act="new">${I.html("user", { glyph: true })} Use a profile on this device only</button>
    </div>
    <ul class="lg-asks">
      <li>${I.html("check", { size: 22 })}<span><b>With an account</b> we keep your email address and your study progress, so you can sign in on any device.</span></li>
      <li>${I.html("lock", { size: 22 })}<span><b>We never ask for</b> your phone number, date of birth or address, and other students never see your email.</span></li>
    </ul>
    <p class="lg-consent">Under 18? Ask a parent or guardian before you create an account.
      <a href="privacy.html#accounts">How we use your data</a></p>
    <div class="lg-alt">
      <button type="button" class="lg-link" data-act="restore">Restore from a backup file</button>
      ${back ? "" : '<button type="button" class="lg-link" data-act="guest">Continue without a profile</button>'}
    </div>`;

  const welcomeView = (back = false) =>
    cloudOn
      ? accountWelcome(back)
      : `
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
            p.uid && cloudOn
              ? `<span class="lg-cloud" title="${esc(p.email)}">${I.html("cloud", { glyph: true })}</span><span class="lg-visually-hidden">, saved to the account ${esc(p.email)}</span>`
              : p.pinHash
                ? `${I.html("lock", { glyph: true })}<span class="lg-visually-hidden">, PIN protected</span>`
                : ""
          }</span>
        </button></li>`
      )
      .join("");
    const add =
      all.length < P.MAX_PROFILES
        ? `<li><button type="button" class="lg-prof lg-prof--add" data-act="${cloudOn ? "add" : "new"}">
            <span class="lg-plus" aria-hidden="true">+</span>
            <span class="lg-prof__txt"><strong>Add a profile</strong><small>${
              cloudOn ? "Sign in with another account, or add a student on this device" : "For another student on this device"
            }</small></span>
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
  const home = () => {
    resetAuth();
    if (!P.list().length && !cloudOn) return startCreate();
    show(P.list().length ? pickView() : welcomeView());
  };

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

  const pick = async (id, btn) => {
    const p = P.get(id);
    if (!p) return home();
    /* An account profile opens only for the account that owns it */
    if (p.uid && cloudOn) {
      const done = busy(btn);
      let u = null;
      try {
        u = await C.currentUser();
      } catch (err) {
        done();
        return banner(C.friendly(err));
      }
      if (u && u.uid === p.uid) return openAccount(p, btn);
      done();
      authCtx = { mode: "in", expect: p, link: null, email: p.email || "" };
      return show(accountView(p), p.provider === "google.com" ? '[data-act="google"]' : "#lgPw");
    }
    if (P.needsPin(id)) {
      pinFor = id;
      show(pinView(p), "#lgPin");
      return;
    }
    try {
      await leaveAccount(id);
      P.signIn(id);
      leave();
    } catch (err) {
      banner(err.message);
    }
  };

  /* ---------- the profile form (create steps and edit share these) ---------- */
  let draft = null;
  let editing = null; // profile being edited

  const choice = (name, value, inner, checked, extra = "") =>
    `<label class="lg-choice"><input type="radio" name="${name}" value="${esc(value)}"${checked ? " checked" : ""}${extra} /><span class="lg-face">${inner}</span></label>`;

  /* ---------- form pieces (the create form and the edit form arrange them differently) ---------- */
  const nameRow = (d, size = 64) => `
    <div class="lg-who">
      <div class="lg-avatar-preview" id="lgAvPreview" data-size="${size}">${avatar(d, size)}</div>
      <div class="lg-field">
        <label for="lgName">What should we call you?</label>
        <input class="lg-input" id="lgName" name="name" maxlength="24" autocomplete="nickname" placeholder="e.g. Priya"
          value="${esc(d.name)}" aria-describedby="lgNameHint lgNameMsg" required />
        <p class="lg-hint" id="lgNameHint">A first name or nickname is enough.</p>
        <p class="lg-msg" id="lgNameMsg" role="alert"></p>
      </div>
    </div>`;

  const lookFields = (d) => {
    const [a, b] = P.COLORS[d.color];
    return `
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
    </fieldset>`;
  };

  const stageField = (d) => `
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">I am a… <span class="lg-opt">Optional</span></legend>
      <div class="lg-chips">${Object.entries(P.STAGES)
        .map(([k, v]) => choice("stage", k, esc(v), d.stage === k))
        .join("")}</div>
    </fieldset>`;

  const fieldsAbout = (d) => nameRow(d) + lookFields(d) + stageField(d);

  const trackField = (d) => `
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Which exam are you preparing for?</legend>
      <div class="lg-tracks">${Object.entries(P.TRACKS)
        .map(([k, t]) =>
          choice(
            "track",
            k,
            `<span class="i3d" data-i3d="track-${k}" style="--s:36px">${t.letter}</span>
             <span class="lg-face__txt"><strong>${esc(t.label)}</strong><small>${esc(t.sub)}</small></span>
             <span class="lg-face__tick" aria-hidden="true"></span>`,
            d.track === k,
            ' aria-describedby="lgTrackMsg"'
          )
        )
        .join("")}</div>
      <p class="lg-msg" id="lgTrackMsg" role="alert"></p>
    </fieldset>`;

  const dateField = (d) => `
    <div class="lg-field">
      <label for="lgDate">When is your exam? <span class="lg-opt">Optional</span></label>
      <input class="lg-input" type="date" id="lgDate" name="examDate" min="${today()}" max="${maxDate()}" value="${esc(d.examDate)}"
        aria-describedby="lgDateHint lgDateMsg" />
      <p class="lg-hint" id="lgDateHint">Your dashboard counts down the days. Leave it empty if you're not sure yet.</p>
      <p class="lg-msg" id="lgDateMsg" role="alert"></p>
    </div>`;

  const fieldsExam = (d) => trackField(d) + dateField(d);

  const langField = (d) => `
    <fieldset class="lg-fieldset">
      <legend class="lg-legend">Study language</legend>
      <div class="lg-chips">${Object.entries(P.LANGS)
        .map(([k, v]) => choice("lang", k, `<span lang="${k}">${v}</span>`, d.lang === k))
        .join("")}</div>
      <p class="lg-hint" style="margin-top:0.5rem">The Study Space is translated into this language. You can change it any time.</p>
    </fieldset>`;

  const goalField = (d) => `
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
    </fieldset>`;

  /* An account profile is protected by its sign-in, so it has no PIN */
  const pinField = (d, account, hadPin) =>
    account
      ? ""
      : `<label class="lg-check">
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
    </div>`;

  const keepField = (d, summary) =>
    summary
      ? `<label class="lg-check">
            <input type="checkbox" name="keep"${d.keep ? " checked" : ""} />
            <span><strong>Keep the progress already on this device</strong><small>${esc(summary)}. Untick this if it belongs to someone else.</small></span>
          </label>`
      : "";

  const consentField = (d, account) =>
    account
      ? `<label class="lg-check">
            <input type="checkbox" name="consent"${d.consent ? " checked" : ""} aria-describedby="lgConsentMsg" />
            <span><strong>I'm 18 or older, or my parent or guardian agrees</strong><small>to me creating a Daily Dose account.
              <a href="privacy.html#accounts" target="_blank" rel="noopener">How we use your data</a></small></span>
          </label>
          <p class="lg-msg lg-msg--block" id="lgConsentMsg" role="alert"></p>`
      : "";

  const privacyLine = (account) => `<p class="lg-privacy">${I.html(account ? "cloud" : "lock", { glyph: true })} ${
    account
      ? `Saved to your account, ${esc(account.email)}. Only you can see your progress.`
      : "Saved only on this device. We never ask for your email, phone number or a password."
  }</p>`;

  const fieldsStudy = (d, creating) => {
    const summary = creating && !P.activeId() ? P.progressSummary() : "";
    const hadPin = !!(editing && editing.pinHash);
    const account = creating ? d.account : editing && editing.uid && cloudOn ? editing : null;
    return langField(d) + goalField(d) + pinField(d, account, hadPin) + keepField(d, summary) + consentField(d, creating ? account : null) + privacyLine(account);
  };

  /* ---------- create: one short form ----------
     Three numbered parts, all in view: 1 name, 2 exam, 3 optional extras (date, goal, PIN).
     Colour, avatar, class and language get sensible defaults and live in Edit profile.
     A student can start in two clicks. */

  const createView = () => {
    const d = draft;
    const summary = !P.activeId() ? P.progressSummary() : "";
    const canCancel = P.list().length > 0 || !!d.account;
    const num = (n, text, opt = "") =>
      `<h3 class="lg-q"><span class="lg-q__n" aria-hidden="true">${n}</span>${text}${opt ? ` <span class="lg-opt">${opt}</span>` : ""}</h3>`;
    return `
    <header class="lg-head">
      ${d.account ? `<p class="lg-eyebrow lg-eyebrow--plain">Signed in as ${esc(d.account.email)}</p>` : '<p class="lg-eyebrow">Welcome to your Study Space</p>'}
      <h2 class="lg-title" tabindex="-1">Create your study profile</h2>
      <p class="lg-sub">Takes about 30 seconds. You can change anything later in Edit profile.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form data-form="create" class="lg-create" novalidate>
      <section class="lg-sec">
        ${num(1, "Your name")}
        ${nameRow(d, 48)}
      </section>
      <section class="lg-sec">
        ${num(2, "Your exam")}
        <fieldset class="lg-fieldset">
          <legend class="lg-visually-hidden">Which exam are you preparing for?</legend>
          <div class="lg-tracks lg-tracks--row">${Object.entries(P.TRACKS)
            .map(([k, t]) =>
              choice(
                "track",
                k,
                `<span class="i3d" data-i3d="track-${k}" style="--s:34px">${t.letter}</span>
                 <span class="lg-face__txt"><strong>${esc(t.short)}</strong><small>${esc(t.sub)}</small></span>
                 <span class="lg-face__tick" aria-hidden="true"></span>`,
                d.track === k,
                ' aria-describedby="lgTrackMsg"'
              )
            )
            .join("")}</div>
          <p class="lg-msg" id="lgTrackMsg" role="alert"></p>
        </fieldset>
      </section>
      <section class="lg-sec">
        ${num(3, "Extras", "Optional")}
        <div class="lg-extras">
          <div class="lg-field">
            <label for="lgDate">Exam date</label>
            <input class="lg-input" type="date" id="lgDate" name="examDate" min="${today()}" max="${maxDate()}" value="${esc(d.examDate)}"
              aria-describedby="lgDateMsg" />
            <p class="lg-msg" id="lgDateMsg" role="alert"></p>
          </div>
          <fieldset class="lg-fieldset">
            <legend class="lg-legend">Daily goal</legend>
            <div class="lg-seg">${Object.entries(P.GOALS)
              .map(([pts, g]) => choice("goal", pts, `${g.name} <small>${pts} pts</small>`, Number(d.goal) === Number(pts)))
              .join("")}</div>
          </fieldset>
        </div>
        ${pinField(d, d.account, false)}
      </section>
      ${keepField(d, summary)}
      ${consentField(d, d.account)}
      ${privacyLine(d.account)}
      <div class="lg-actions">
        ${canCancel ? '<button type="button" class="lg-btn" data-act="cancel-create">Cancel</button>' : ""}
        <button type="submit" class="lg-btn lg-btn--primary lg-btn--grow">${d.account ? "Finish and save" : "Create profile and start"} →</button>
      </div>
    </form>
    ${
      canCancel
        ? ""
        : `<div class="lg-alt lg-alt--split">
      <button type="button" class="lg-link" data-act="restore">Restore from a backup file</button>
      <button type="button" class="lg-link" data-act="guest">Continue without a profile</button>
    </div>`
    }`;
  };

  /* account: the signed-in account this profile is for (null: this device only) */
  const startCreate = (account = null) => {
    if (P.list().length >= P.MAX_PROFILES) {
      if (account) C.discardNewUser().catch(() => {});
      home();
      banner(`This device already has ${P.MAX_PROFILES} profiles. Remove one to add another.`);
      return;
    }
    editing = null;
    const used = new Set(P.list().map((p) => p.color));
    const lang = localStorage.getItem("dd-site-lang-v1");
    draft = {
      name: account ? P.cleanName(String(account.displayName || "").split(" ")[0]).slice(0, 24) : "",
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
      keep: true,
      account,
      consent: false
    };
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
  const checkConsent = () => {
    const box = view.querySelector('input[name="consent"]');
    if (!box) return null;
    setMsg("lgConsentMsg", draft.consent ? "" : "Tick this box to create your account.", box);
    return draft.consent ? null : box;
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
  /* kind: "new" (device profile), "restored" (from a backup), "account" (new account), "returning" (account, new device) */
  const doneView = (p, kind) => {
    const date = P.examDate(p.track);
    const isNew = kind === "new" || kind === "account";
    const sub = {
      new: "Your profile is ready.",
      restored: "Your profile and its progress are restored on this device.",
      account: "Your account is ready. Your progress saves to it as you study.",
      returning: "Your progress from your account is now on this device."
    }[kind];
    const tip = p.uid
      ? `<strong>Studying on another phone or laptop?</strong> Open Daily Dose there and sign in with ${esc(p.email)}.${
          kind === "account" && p.provider === "password"
            ? ` We've also sent a link to ${esc(p.email)} to confirm your email address.`
            : kind === "returning"
              ? " Document Vault files stay on the device they were added on."
              : ""
        }`
      : `<strong>Studying on another phone or laptop?</strong> Choose “Download backup” in your profile
        menu, then “Restore from a backup file” on the other device.${isNew ? "" : " Document Vault files aren't part of a backup, so upload them again there."}`;
    return `
    <div class="lg-done">
      <div class="lg-done__ring">${avatar(p, 96)}</div>
      <h2 class="lg-title" tabindex="-1">${isNew ? "Welcome" : "Welcome back"}, ${esc(p.name)}!</h2>
      <p class="lg-sub">${sub}</p>
      <ul class="lg-summary">
        <li>${esc(P.TRACKS[p.track].short)}</li>
        ${date ? `<li>Exam ${esc(fmtDate(date))}</li>` : ""}
        <li lang="${p.lang}">${P.LANGS[p.lang]}</li>
        <li>${P.GOALS[p.goal].name} goal · ${p.goal} pts a day</li>
        ${p.uid ? "<li>Saved to your account</li>" : p.pinHash ? "<li>PIN on</li>" : ""}
      </ul>
      <button type="button" class="lg-btn lg-btn--primary lg-btn--wide" data-act="leave">Open my dashboard →</button>
      <p class="lg-tip">${tip}</p>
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
      keep: false,
      linkConsent: false
    };
    const acct = !!(p.uid && cloudOn);
    return `
    <a class="lg-back" href="${esc(next)}">← Back to dashboard</a>
    <header class="lg-head">
      <p class="lg-eyebrow">Your profile</p>
      <h2 class="lg-title" tabindex="-1">Edit profile</h2>
      <p class="lg-sub">${acct ? "Changes save to your account and reach your other devices." : "Changes are saved on this device."}</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    ${cloudOn && !p.uid ? linkSection() : ""}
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
    ${
      acct
        ? `<section class="lg-danger" aria-labelledby="lgAcctTitle">
      <strong id="lgAcctTitle">Your account</strong>
      <p>Signed in as <b>${esc(p.email)}</b> with ${p.provider === "google.com" ? "Google" : "email and password"}. Your
        progress saves to this account. Removing the profile from this device keeps it in the account.</p>
      <div class="lg-row">
        <button type="button" class="lg-btn" data-act="signout">Sign out</button>
        <button type="button" class="lg-btn" data-act="backup">${I.html("doc", { glyph: true })} Download backup</button>
        <button type="button" class="lg-btn lg-btn--danger" data-act="remove-ask" data-id="${esc(p.id)}">Remove from this device</button>
        <button type="button" class="lg-btn lg-btn--danger" data-act="delete-ask">Delete account</button>
      </div>
    </section>`
        : `<section class="lg-danger" aria-labelledby="lgDataTitle">
      <strong id="lgDataTitle">Your data</strong>
      <p>Download a backup to move this profile to another device. Removing the profile deletes its progress from this device.</p>
      <div class="lg-row">
        <button type="button" class="lg-btn" data-act="backup">${I.html("doc", { glyph: true })} Download backup</button>
        <button type="button" class="lg-btn" data-act="signout">Sign out</button>
        <button type="button" class="lg-btn lg-btn--danger" data-act="remove-ask" data-id="${esc(p.id)}">Remove profile</button>
      </div>
    </section>`
    }`;
  };

  /* ---------- remove ---------- */
  let removeBack = null;
  const removeView = (p) =>
    p.uid && cloudOn
      ? `
    <header class="lg-head">
      <h2 class="lg-title" tabindex="-1">Remove ${esc(p.name)}'s profile from this device?</h2>
      <p class="lg-sub">Its progress stays saved in the account ${esc(p.email)}: sign in again on any device to get it back.
        Document Vault files added on this device are deleted.</p>
    </header>
    <div class="lg-actions">
      <button type="button" class="lg-btn" data-act="remove-cancel">Cancel</button>
      <button type="button" class="lg-btn lg-btn--danger-solid" data-act="remove" data-id="${esc(p.id)}">Remove from this device</button>
    </div>`
      : `
    <header class="lg-head">
      <h2 class="lg-title" tabindex="-1">Remove ${esc(p.name)}'s profile?</h2>
      <p class="lg-sub">This deletes the profile with its study progress, notes, AskAzmuth chats and Document Vault files from
        this device. It can't be undone.</p>
    </header>
    <div class="lg-actions">
      <button type="button" class="lg-btn" data-act="remove-cancel">Cancel</button>
      <button type="button" class="lg-btn lg-btn--danger-solid" data-act="remove" data-id="${esc(p.id)}">Remove profile</button>
    </div>`;

  /* ======================= student accounts ======================= */

  /* Before another profile takes over this device: send the account's
     last changes, then sign the account out */
  const leaveAccount = async (nextId) => {
    const a = P.active();
    if (!cloudOn || !a || !a.uid || a.id === nextId) return;
    try {
      const u = await C.currentUser();
      if (u && u.uid === a.uid) await C.pushChanges(a.uid, a.id);
    } catch (_) {}
    await C.signOut().catch(() => {});
  };
  const signOutIf = async (uid) => {
    try {
      const u = await C.currentUser();
      if (u && u.uid === uid) await C.signOut();
    } catch (_) {}
  };

  /* An account profile already on this device: bring it up to date and go */
  const openAccount = async (p, btn) => {
    busy(btn, "Getting your progress…");
    P.signIn(p.id);
    try {
      const remote = await C.getProfile(p.uid);
      if (remote && Number(remote.updatedAt) > (Number(P.get(p.id).updatedAt) || 0)) P.applyRemote(p.id, remote);
      await C.syncNow(p.uid, p.id);
    } catch (_) {} // the dashboard tries again
    leave();
  };

  /* After Google or email sign-in */
  const afterAuth = async (user, btn) => {
    const ctx = authCtx;
    if (ctx.expect && user.uid !== ctx.expect.uid) {
      throw new Error(`That's a different account. Sign in as ${ctx.expect.email || "the account this profile uses"}.`);
    }
    if (ctx.link) return linkTo(ctx.link, user, btn);
    const local = P.findByUid(user.uid);
    if (local) return openAccount(local, btn);
    busy(btn, "Checking your account…");
    const remote = await C.getProfile(user.uid);
    if (!remote) return startCreate(user);
    /* Signing in on a new device: the account's profile and progress come here */
    if (P.list().length >= P.MAX_PROFILES) throw new Error(`This device already has ${P.MAX_PROFILES} profiles. Remove one to add another.`);
    busy(btn, "Getting your progress…");
    const p = await P.create(remote, { account: user });
    P.applyRemote(p.id, remote);
    try {
      await C.syncNow(user.uid, p.id);
    } catch (_) {}
    show(doneView(P.get(p.id), "returning"), ".lg-title");
    spinIn(".lg-done .i3d");
  };

  const authError = (err) => {
    const msg = err.code ? C.friendly(err) : err.message || "Something went wrong. Please try again.";
    const code = err.code || "";
    const field =
      /invalid-email/.test(code)
        ? ["lgEmailMsg", "#lgEmail"]
        : /weak-password|missing-password|does-not-meet/.test(code)
          ? ["lgPwMsg", "#lgPw"]
          : null;
    const input = field && view.querySelector(field[1]);
    if (input) {
      setMsg(field[0], msg, input);
      input.focus();
    } else banner(msg);
  };

  /* signIn: the Google or email call; errors after it sign the account out again */
  const runAuth = async (btn, label, signIn) => {
    const done = busy(btn, label);
    let user;
    try {
      user = await signIn();
    } catch (err) {
      done();
      return authError(err);
    }
    try {
      await afterAuth(user, btn);
    } catch (err) {
      await C.signOut().catch(() => {});
      done();
      authError(err);
    }
  };

  /* A device profile becomes an account profile */
  const linkTo = async (id, user, btn) => {
    const p = P.get(id);
    if (!p) {
      await C.signOut().catch(() => {});
      return home();
    }
    const other = P.findByUid(user.uid);
    if (other && other.id !== id) throw new Error(`${other.name}'s profile on this device already uses that account.`);
    busy(btn, "Saving to your account…");
    if (await C.getProfile(user.uid)) {
      throw new Error("That account already has its own Daily Dose progress. To use it, sign out of this profile, then sign in with the account.");
    }
    P.linkAccount(id, user);
    try {
      await C.putProfile(user.uid, P.get(id));
      await C.syncNow(user.uid, id);
    } catch (_) {} // the dashboard finishes it
    if (user.provider === "password" && !user.emailVerified) C.verifyEmail().catch(() => {});
    resetAuth();
    show(editView(P.get(id)));
    banner(`Done. This profile now saves to ${user.email}, so you can sign in with it on any device.`, true);
  };

  const linkSection = () => `
    <section class="lg-linkacct" aria-labelledby="lgLinkTitle">
      <div class="lg-linkacct__head">${I.html("cloud", { size: 40 })}
        <div><strong id="lgLinkTitle">Keep your progress safe with an account</strong>
          <p>This profile is saved only on this device. Sign in to save it to an account, so it's safe if this device is lost
            and opens on any phone or laptop. Your PIN is replaced by the sign-in.</p></div>
      </div>
      <label class="lg-check">
        <input type="checkbox" name="linkConsent" aria-describedby="lgLinkMsg" />
        <span><strong>I'm 18 or older, or my parent or guardian agrees</strong><small>to me creating a Daily Dose account.
          <a href="privacy.html#accounts" target="_blank" rel="noopener">How we use your data</a></small></span>
      </label>
      <p class="lg-msg lg-msg--block" id="lgLinkMsg" role="alert"></p>
      <div class="lg-row">
        <button type="button" class="lg-btn lg-btn--google" data-act="link-google">${G_LOGO} Continue with Google</button>
        <button type="button" class="lg-btn" data-act="link-email">${I.html("mail", { glyph: true })} Use email</button>
      </div>
    </section>`;

  /* ---------- email and password ---------- */
  const emailField = (value = "", locked = false) => `
      <div class="lg-field">
        <label for="lgEmail">Email</label>
        <input class="lg-input" id="lgEmail" name="email" type="email" inputmode="email" maxlength="254" spellcheck="false"
          autocapitalize="none" autocomplete="${locked ? "username" : "email"}" value="${esc(value)}"${locked ? " readonly" : ""}
          aria-describedby="lgEmailMsg" required />
        <p class="lg-msg" id="lgEmailMsg" role="alert"></p>
      </div>`;
  const pwField = (mode, label) => `
      <div class="lg-field">
        <label for="lgPw">${label || (mode === "up" ? "Choose a password" : "Password")}</label>
        <div class="lg-pw">
          <input class="lg-input" id="lgPw" name="password" type="password" maxlength="128" required
            autocomplete="${mode === "up" ? "new-password" : "current-password"}" aria-describedby="${mode === "up" ? "lgPwHint " : ""}lgPwMsg" />
          <button type="button" class="lg-pw__eye" data-act="pw-eye" aria-controls="lgPw" aria-pressed="false" aria-label="Show password">Show</button>
        </div>
        ${mode === "up" ? `<p class="lg-hint" id="lgPwHint">At least 8 characters. Don't reuse a password from another site.</p>` : ""}
        <p class="lg-msg" id="lgPwMsg" role="alert"></p>
      </div>`;

  const emailView = () => {
    const up = authCtx.mode === "up";
    return `
    <button type="button" class="lg-back" data-act="auth-back">← Back</button>
    <header class="lg-head">
      <p class="lg-eyebrow">${authCtx.link ? "Save your profile to an account" : "Email"}</p>
      <h2 class="lg-title" tabindex="-1">${up ? "Create an account" : "Sign in with email"}</h2>
      <p class="lg-sub">${
        up ? "Your progress will save to this account, so you can sign in on any phone or laptop." : "Use the email and password of your Daily Dose account."
      }</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form class="lg-auth" data-form="email" novalidate>
      ${emailField(authCtx.email)}
      ${pwField(authCtx.mode)}
      ${up ? "" : '<button type="button" class="lg-link lg-forgot-pw" data-act="forgot">Forgot password?</button>'}
      <button type="submit" class="lg-btn lg-btn--primary lg-btn--wide">${up ? "Create account" : "Sign in"}</button>
    </form>
    <p class="lg-switch">${up ? "Already have an account?" : "New to Daily Dose?"}
      <button type="button" class="lg-link" data-act="email" data-mode="${up ? "in" : "up"}">${up ? "Sign in" : "Create an account"}</button></p>`;
  };

  const resetView = () => `
    <button type="button" class="lg-back" data-act="reset-back">← Back to sign in</button>
    <header class="lg-head">
      <p class="lg-eyebrow">Email</p>
      <h2 class="lg-title" tabindex="-1">Reset your password</h2>
      <p class="lg-sub">Enter your account's email address. We'll send you a link to choose a new password.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form class="lg-auth" data-form="reset" novalidate>
      ${emailField(authCtx.email, !!authCtx.expect)}
      <button type="submit" class="lg-btn lg-btn--primary lg-btn--wide">Send reset link</button>
    </form>`;

  /* An account profile on this device whose account isn't signed in */
  const accountView = (p) => `
    <button type="button" class="lg-back" data-act="home">← All profiles</button>
    <div class="lg-pinhead">
      ${avatar(p, 84)}
      <div>
        <h2 class="lg-title" tabindex="-1">Hi ${esc(p.name)}</h2>
        <p class="lg-sub">Sign in to your account to open your dashboard.</p>
      </div>
    </div>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    ${
      p.provider === "google.com"
        ? `<div class="lg-welcome"><button type="button" class="lg-btn lg-btn--google lg-btn--wide" data-act="google">${G_LOGO} Continue with Google</button></div>
           <p class="lg-hint lg-center">Choose ${esc(p.email)} in the Google window.</p>`
        : `<form class="lg-auth" data-form="email" novalidate>
            ${emailField(p.email, true)}
            ${pwField("in")}
            <button type="button" class="lg-link lg-forgot-pw" data-act="forgot">Forgot password?</button>
            <button type="submit" class="lg-btn lg-btn--primary lg-btn--wide">Sign in</button>
          </form>`
    }
    <details class="lg-forgot">
      <summary>Not your profile any more?</summary>
      <p>You can remove it from this device. Its progress stays in the account, so signing in again brings it back.</p>
      <button type="button" class="lg-btn lg-btn--danger" data-act="remove-ask" data-id="${esc(p.id)}">Remove from this device</button>
    </details>`;

  /* Back from the email or reset screens */
  const authBack = () => {
    if (authCtx.link) {
      const p = P.get(authCtx.link);
      resetAuth();
      return p ? show(editView(p)) : home();
    }
    if (authCtx.expect) return show(accountView(authCtx.expect));
    if (!P.list().length) return show(welcomeView());
    show(welcomeView(true));
  };

  /* ---------- delete the account ---------- */
  const deleteView = (p) => `
    <header class="lg-head">
      <h2 class="lg-title" tabindex="-1">Delete your account?</h2>
      <p class="lg-sub">This permanently deletes the account ${esc(p.email)} and all the progress saved in it, on every device.
        It can't be undone. To keep a copy, download a backup first.</p>
    </header>
    <p class="lg-banner" id="lgBanner" role="alert"></p>
    <form data-form="delete" novalidate>
      ${p.provider === "google.com" ? '<p class="lg-hint">Google will ask you to confirm it\'s you.</p>' : pwField("in", "Enter your password to confirm")}
      <div class="lg-actions">
        <button type="button" class="lg-btn" data-act="delete-cancel">Cancel</button>
        <button type="submit" class="lg-btn lg-btn--danger-solid">Delete my account</button>
      </div>
    </form>`;

  /* ---------- live updates while filling the form ---------- */
  const refreshAvatar = (spin) => {
    const prev = view.querySelector("#lgAvPreview");
    if (prev) prev.innerHTML = avatar(draft, Number(prev.dataset.size) || 80);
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
    /* A corrected email or password clears its message */
    if ((t.name === "email" || t.name === "password") && t.getAttribute("aria-invalid") === "true") {
      setMsg(t.name === "email" ? "lgEmailMsg" : "lgPwMsg", "", t);
    }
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
      if (t.name === "stage" && !draft.track && ["c11", "c12", "drop"].includes(t.value)) {
        const r = view.querySelector('input[name="track"][value="entrance"]');
        if (r) {
          r.checked = true;
          draft.track = "entrance";
          setMsg("lgTrackMsg", "");
        }
      }
    } else if (t.type === "checkbox") {
      draft[t.name] = t.checked;
      if (t.checked && t.name === "consent") setMsg("lgConsentMsg", "", t);
      if (t.checked && t.name === "linkConsent") setMsg("lgLinkMsg", "", t);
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
        await leaveAccount(pinFor);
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
      const bad = [checkAbout(), checkExam(), checkPin(), checkConsent()].find(Boolean);
      if (bad) {
        bad.focus();
        return;
      }
      const account = draft.account;
      const done = busy(form.querySelector('[type="submit"]'), account ? "Saving to your account…" : "Opening your dashboard…");
      try {
        const keepCurrent = !!(view.querySelector('input[name="keep"]') && draft.keep);
        if (!account) await leaveAccount(null);
        const p = await P.create(profileData(), { keepCurrent, pin: !account && draft.pinOn ? draft.pin : "", account });
        if (account) {
          try {
            await C.putProfile(account.uid, p);
            await C.syncNow(account.uid, p.id);
          } catch (_) {} // the dashboard finishes it
          if (account.provider === "password" && !account.emailVerified) C.verifyEmail().catch(() => {});
        }
        resetAuth();
        /* A profile on this device goes straight to the dashboard (its tour says hello);
           a new account first shows what was saved and where */
        if (!account) {
          leave();
          return;
        }
        show(doneView(P.get(p.id), "account"), ".lg-title");
        spinIn(".lg-done .i3d");
      } catch (err) {
        done();
        banner(err.message || "Something went wrong. Please try again.");
      }
      return;
    }

    if (kind === "email") {
      const emailIn = form.querySelector("#lgEmail");
      const pwIn = form.querySelector("#lgPw");
      const email = emailIn.value.trim();
      const up = authCtx.mode === "up";
      authCtx.email = email;
      banner("");
      setMsg("lgEmailMsg", "", emailIn);
      setMsg("lgPwMsg", "", pwIn);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setMsg("lgEmailMsg", "Enter a valid email address, like name@example.com.", emailIn);
        return emailIn.focus();
      }
      if (!pwIn.value) {
        setMsg("lgPwMsg", "Enter your password.", pwIn);
        return pwIn.focus();
      }
      if (up && pwIn.value.length < 8) {
        setMsg("lgPwMsg", "Choose a password with at least 8 characters.", pwIn);
        return pwIn.focus();
      }
      const pw = pwIn.value;
      runAuth(form.querySelector('[type="submit"]'), up ? "Creating your account…" : "Signing in…", () =>
        up ? C.signUpEmail(email, pw) : C.signInEmail(email, pw)
      );
      return;
    }

    if (kind === "reset") {
      const emailIn = form.querySelector("#lgEmail");
      const email = emailIn.value.trim();
      authCtx.email = email;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setMsg("lgEmailMsg", "Enter a valid email address, like name@example.com.", emailIn);
        return emailIn.focus();
      }
      setMsg("lgEmailMsg", "", emailIn);
      const done = busy(form.querySelector('[type="submit"]'), "Sending…");
      try {
        await C.resetPassword(email);
      } catch (err) {
        /* Don't reveal whether an account uses this email */
        if (!/user-not-found|invalid-email/.test(err.code || "")) {
          done();
          return banner(C.friendly(err));
        }
      }
      done();
      banner("If an account uses that email, a reset link is on its way. Check your inbox and spam folder, then sign in with your new password.", true);
      return;
    }

    if (kind === "delete") {
      const p = editing;
      const pwIn = form.querySelector("#lgPw");
      if (pwIn && !pwIn.value) {
        setMsg("lgPwMsg", "Enter your password.", pwIn);
        return pwIn.focus();
      }
      const done = busy(form.querySelector('[type="submit"]'), "Deleting…");
      try {
        await C.deleteAccount({ password: pwIn ? pwIn.value : "", uid: p.uid });
        P.remove(p.id);
        history.replaceState(null, "", "login.html");
        home();
        banner("Your account and the progress saved in it were deleted.", true);
      } catch (err) {
        done();
        if (err.code === "dd/signed-out") banner("For your safety, sign out, sign in again, then delete the account.");
        else authError(err);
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
      const done = busy(form.querySelector('[type="submit"]'));
      try {
        const p = await P.update(editing.id, profileData(), { pin });
        if (p.uid && cloudOn) await C.putProfile(p.uid, p).catch(() => {}); // the dashboard retries
        leave();
      } catch (err) {
        done();
        banner(err.message || "Something went wrong. Please try again.");
      }
    }
  });

  /* ---------- buttons ---------- */
  view.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === "new") startCreate();
    else if (act === "home") home();
    else if (act === "cancel-create") {
      if (draft && draft.account) C.discardNewUser().catch(() => {}); // an account with no profile isn't kept
      home();
    } else if (act === "pick") pick(b.dataset.id, b);
    else if (act === "leave") leave();
    else if (act === "guest") {
      busy(b);
      await leaveAccount(null);
      P.continueAsGuest();
      leave();
    } else if (act === "restore") {
      fileInput.value = "";
      fileInput.click();
    } else if (act === "backup") {
      P.downloadBackup(P.activeId());
      banner("Backup downloaded. Keep the file somewhere safe: it holds your progress, not your Vault files.", true);
    } else if (act === "signout") {
      const done = busy(b, "Signing out…");
      await leaveAccount(null);
      done();
      P.signOut();
      history.replaceState(null, "", "login.html");
      home();
    } else if (act === "remove-ask") {
      const p = P.get(b.dataset.id);
      if (!p) return home();
      const from = view.querySelector('[data-form="edit"]') ? "edit" : view.querySelector("#lgPin") ? "pin" : "account";
      removeBack = () =>
        from === "edit" ? show(editView(p)) : from === "pin" ? show(pinView(p), "#lgPin") : show(accountView(p));
      show(removeView(p));
    } else if (act === "remove-cancel") {
      if (removeBack) removeBack();
      else home();
    } else if (act === "remove") {
      const p = P.get(b.dataset.id);
      if (p && p.uid && cloudOn) {
        busy(b, "Removing…");
        if (p.id === P.activeId()) await leaveAccount(null);
        else await signOutIf(p.uid);
      }
      P.remove(b.dataset.id);
      history.replaceState(null, "", "login.html");
      home();
    } else if (act === "add") {
      resetAuth();
      show(welcomeView(true));
    } else if (act === "google") {
      runAuth(b, "Waiting for Google…", () => C.signInGoogle());
    } else if (act === "email") {
      authCtx.email = view.querySelector("#lgEmail")?.value.trim() || authCtx.email || "";
      authCtx.mode = b.dataset.mode === "up" ? "up" : "in";
      show(emailView(), authCtx.email ? "#lgPw" : "#lgEmail");
    } else if (act === "forgot") {
      authCtx.email = view.querySelector("#lgEmail")?.value.trim() || authCtx.email || "";
      show(resetView(), authCtx.expect ? ".lg-title" : "#lgEmail");
    } else if (act === "reset-back") {
      if (authCtx.expect) show(accountView(authCtx.expect), "#lgPw");
      else {
        authCtx.mode = "in";
        show(emailView(), "#lgPw");
      }
    } else if (act === "auth-back") authBack();
    else if (act === "pw-eye") {
      const pw = view.querySelector("#lgPw");
      if (!pw) return;
      const reveal = pw.type === "password";
      pw.type = reveal ? "text" : "password";
      b.textContent = reveal ? "Hide" : "Show";
      b.setAttribute("aria-pressed", String(reveal));
      b.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
      pw.focus();
    } else if (act === "link-google" || act === "link-email") {
      const box = view.querySelector('input[name="linkConsent"]');
      if (!draft || !draft.linkConsent) {
        setMsg("lgLinkMsg", "Tick this box first.", box);
        return box && box.focus();
      }
      authCtx = { mode: "up", expect: null, link: editing.id, email: "" };
      if (act === "link-google") runAuth(b, "Waiting for Google…", () => C.signInGoogle());
      else show(emailView(), "#lgEmail");
    } else if (act === "delete-ask") {
      if (editing && editing.uid) show(deleteView(editing), editing.provider === "google.com" ? ".lg-title" : "#lgPw");
    } else if (act === "delete-cancel") {
      if (editing) show(editView(P.get(editing.id) || editing));
      else home();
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
      const text = await f.text();
      let looksRight = false;
      try {
        looksRight = JSON.parse(text)?.kind === "daily-dose-profile";
      } catch (_) {}
      if (looksRight) await leaveAccount(null); // the restored profile takes over this device
      const p = P.restore(text);
      show(doneView(p, "restored"), ".lg-title");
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
    resetAuth();
    const all = P.list();
    const act = P.active();
    if (location.hash === "#edit" && act && !P.needsPin(act.id)) return show(editView(act));
    if (location.hash === "#new" || (!all.length && !cloudOn)) {
      startCreate();
    } else show(all.length ? pickView() : welcomeView());
    if (params.get("reason") === "session") banner("Please sign in again to keep your progress in sync.");
  };
  if (cloudOn) {
    C.preload(); // so the Google window opens straight away when asked
    const note = document.getElementById("lgPrivacyNote");
    const link = document.getElementById("lgPrivacyLink");
    if (note) note.textContent = "Only you can see your progress. We never ask for your phone number or address.";
    if (link) {
      link.href = "privacy.html#accounts";
      link.textContent = "How your data is stored";
    }
  }
  route();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) route();
  });
  window.addEventListener("hashchange", route);
})();
