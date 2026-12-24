/* ==========================================================================
   Daily Dose — student profiles (js/profile.js)

   Profiles live on this device only: nothing is sent to a server and no
   email, phone number or password is asked for. Several students can share
   one phone or laptop; each gets their own progress.

   How progress stays separate without changing the study tools:
   the tools keep reading and writing their usual keys (dd-edu-*, the
   AskAzmuth chat). Whoever is signed in "occupies" those keys. Switching
   student copies the keys into the leaving student's bucket
   (dd-profile-data-<id>) and loads the arriving student's bucket. Nobody
   signed in counts as the "guest" occupant. Document Vault files sit in
   IndexedDB, so each profile gets its own database name instead.

   Accounts (js/cloud.js): a profile can be linked to a Google or email
   account (uid, email, provider on the record). The study keys then sync
   to the cloud, so the same progress opens on every device.
   ========================================================================== */
(() => {
  const LIST = "dd-profiles-v1";
  const ACTIVE = "dd-profile-active-v1";
  const GUEST = "dd-profile-guest-v1"; // "1": this device chose to study without a profile
  const GUEST_VAULT = "dd-profile-guest-vault-v1";
  const UNLOCKED = "dd-profile-unlocked"; // sessionStorage: profile whose PIN was entered in this tab
  const FAILS = "dd-profile-pin-fails"; // sessionStorage: { id: { n, until } }
  const VAULT_BASE = "dd-doc-vault-db";
  const MAX_PROFILES = 8;
  const bucketKey = (id) => `dd-profile-data-${id}`;
  const owned = (k) => k.startsWith("dd-edu-") || k.startsWith("dd-gemini-history-");

  const TRACKS = {
    upsc: { label: "UPSC Civil Services", short: "UPSC", sub: "Prelims, Mains & interview", letter: "U" },
    tnpsc: { label: "TNPSC Group 1, 2, 2A & 4", short: "TNPSC", sub: "Tamil & English notes", letter: "T" },
    entrance: { label: "JEE · NEET · CUET", short: "JEE · NEET · CUET", sub: "11th & 12th entrance exams", letter: "E" }
  };
  const STAGES = {
    c11: "Class 11",
    c12: "Class 12",
    drop: "Repeater / drop year",
    college: "College student",
    grad: "Graduate",
    work: "Working professional"
  };
  const LANGS = { en: "English", ta: "தமிழ்", hi: "हिन्दी", te: "తెలుగు", kn: "ಕನ್ನಡ", ml: "മലയാളം" };
  const GOALS = {
    3: { name: "Light", hint: "A revision and a test" },
    6: { name: "Steady", hint: "Add a focus session" },
    10: { name: "Intense", hint: "Two focus sessions and two tests" }
  };
  const COLORS = {
    indigo: ["#8b7cf6", "#4338ca"],
    sky: ["#38bdf8", "#0369a1"],
    emerald: ["#34d399", "#047857"],
    amber: ["#fbbf24", "#c2410c"],
    rose: ["#fb7185", "#be123c"],
    pink: ["#f472b6", "#be185d"],
    violet: ["#c084fc", "#7e22ce"],
    teal: ["#2dd4bf", "#0f766e"]
  };
  const AVATAR_ICONS = ["focus", "bolt", "flame", "trophy", "brain", "target", "ai", "pyq"];

  /* ---------- small storage helpers ---------- */
  const ls = window.localStorage;
  const ss = window.sessionStorage;
  const readJSON = (store, k, fallback) => {
    try {
      const v = JSON.parse(store.getItem(k));
      return v ?? fallback;
    } catch (_) {
      return fallback;
    }
  };
  const writeJSON = (store, k, v) => {
    try {
      store.setItem(k, JSON.stringify(v));
      return true;
    } catch (_) {
      return false;
    }
  };

  const list = () => {
    const v = readJSON(ls, LIST, []);
    return Array.isArray(v) ? v.filter((p) => p && typeof p.id === "string") : [];
  };
  const saveList = (arr) => writeJSON(ls, LIST, arr);
  const get = (id) => list().find((p) => p.id === id) || null;
  const activeId = () => {
    const id = ls.getItem(ACTIVE);
    return id && get(id) ? id : null;
  };
  const active = () => get(activeId());
  const occupant = () => activeId() || "guest";

  /* ---------- the keys a student owns ---------- */
  const ownKeys = () => {
    const out = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && owned(k)) out.push(k);
    }
    return out;
  };
  const snapshot = () => Object.fromEntries(ownKeys().map((k) => [k, ls.getItem(k)]));
  const clearOwn = () => ownKeys().forEach((k) => ls.removeItem(k));

  /* Moves the keys in use into a bucket and leaves them empty */
  const stash = (id) => {
    const data = snapshot();
    if (Object.keys(data).length) {
      if (!writeJSON(ls, bucketKey(id), data)) throw new Error("This device is out of storage space, so the switch was stopped.");
    } else ls.removeItem(bucketKey(id));
    clearOwn();
  };
  /* Loads a bucket into the keys in use */
  const unstash = (id) => {
    const data = readJSON(ls, bucketKey(id), null);
    if (data && typeof data === "object") {
      Object.entries(data).forEach(([k, v]) => {
        if (owned(k) && typeof v === "string") ls.setItem(k, v);
      });
    }
    ls.removeItem(bucketKey(id));
  };

  /* What is already saved here, in words, for the "keep my progress" choice */
  const progressSummary = () => {
    const keys = ownKeys();
    if (!keys.length) return "";
    const bits = [];
    const streak = readJSON(ls, "dd-edu-streak-v2", null);
    if (streak && streak.count > 0) bits.push(`${streak.count}-day streak`);
    const tests = readJSON(ls, "dd-edu-test-history-v1", []);
    if (Array.isArray(tests) && tests.length) bits.push(`${tests.length} test${tests.length === 1 ? "" : "s"}`);
    const notes = readJSON(ls, "dd-edu-my-notes-v1", []);
    if (Array.isArray(notes) && notes.length) bits.push(`${notes.length} note${notes.length === 1 ? "" : "s"}`);
    const log = readJSON(ls, "dd-edu-daily-log-v1", {});
    const days = log && typeof log === "object" ? Object.keys(log).length : 0;
    if (days) bits.push(`${days} study day${days === 1 ? "" : "s"}`);
    return bits.length ? bits.join(", ") : "your saved study settings";
  };

  /* ---------- Document Vault database per profile ---------- */
  const guestVault = () => ls.getItem(GUEST_VAULT) || VAULT_BASE;
  const vaultDb = () => active()?.vault || guestVault();

  /* ---------- the settings a profile drives ---------- */
  const apply = (p) => {
    if (!p) return;
    if (TRACKS[p.track]) ls.setItem("dd-edu-track-mode-v2", p.track);
    if (LANGS[p.lang]) ls.setItem("dd-site-lang-v1", p.lang);
  };
  const setExamDate = (track, date) => {
    if (!TRACKS[track]) return;
    const dates = readJSON(ls, "dd-edu-target-date-v1", {}) || {};
    if (date) dates[track] = date;
    else delete dates[track];
    writeJSON(ls, "dd-edu-target-date-v1", dates);
  };
  const examDate = (track) => (readJSON(ls, "dd-edu-target-date-v1", {}) || {})[track] || "";

  /* ---------- cleaning what comes in (forms and backup files) ---------- */
  const cleanName = (s) =>
    String(s ?? "")
      .replace(/[<>"'`\\]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24);
  const initials = (name) => {
    const words = cleanName(name).split(" ").filter(Boolean);
    const first = (w) => (w.match(/[\p{L}\p{N}]/u) || [""])[0];
    const out = words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : [...(words[0] || "")].filter((c) => /[\p{L}\p{N}]/u.test(c)).slice(0, 2).join("");
    return (out || "DD").toUpperCase();
  };
  const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
  const clean = (d, base = {}) => ({
    ...base,
    name: cleanName(d.name ?? base.name) || "Student",
    color: COLORS[d.color] ? d.color : base.color || "indigo",
    icon: AVATAR_ICONS.includes(d.icon) ? d.icon : "",
    stage: STAGES[d.stage] ? d.stage : base.stage || "",
    track: TRACKS[d.track] ? d.track : base.track || "upsc",
    lang: LANGS[d.lang] ? d.lang : base.lang || "en",
    goal: GOALS[d.goal] ? Number(d.goal) : base.goal || 6
  });

  const newId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const touch = (id) => saveList(list().map((p) => (p.id === id ? { ...p, lastActive: Date.now() } : p)));

  /* ---------- PIN: salted SHA-256, only to keep others on this device out ---------- */
  const pinSupported = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
  const hashPin = async (pin, salt) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${pin}`));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };
  const makePin = async (pin) => {
    const salt = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
    return { pinSalt: salt, pinHash: await hashPin(pin, salt) };
  };
  const lockedFor = (id) => {
    const f = readJSON(ss, FAILS, {})[id];
    return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0;
  };
  const checkPin = async (id, pin) => {
    const p = get(id);
    if (!p || !p.pinHash) return true;
    if (lockedFor(id)) return false;
    const ok = (await hashPin(pin, p.pinSalt)) === p.pinHash;
    const fails = readJSON(ss, FAILS, {});
    if (ok) delete fails[id];
    else {
      const n = (fails[id]?.n || 0) + 1;
      fails[id] = { n, until: n >= 5 ? Date.now() + 30000 : 0 };
      if (n >= 5) fails[id].n = 0;
    }
    writeJSON(ss, FAILS, fails);
    if (ok) ss.setItem(UNLOCKED, id);
    return ok;
  };
  const needsPin = (id) => {
    const p = get(id);
    return !!(p && p.pinHash && ss.getItem(UNLOCKED) !== id);
  };

  /* ---------- accounts (filled in by js/cloud.js) ---------- */
  const accountFields = (a) => ({
    uid: String(a.uid || ""),
    email: String(a.email || "").slice(0, 254),
    provider: a.provider === "google.com" ? "google.com" : "password"
  });
  const findByUid = (uid) => list().find((p) => p.uid && p.uid === uid) || null;
  /* Turns a device profile into an account profile; an account replaces the PIN */
  const linkAccount = (id, account) => {
    saveList(
      list().map((p) => {
        if (p.id !== id) return p;
        const { pinHash, pinSalt, ...rest } = p;
        return { ...rest, ...accountFields(account) };
      })
    );
    if (id === activeId()) ss.setItem(UNLOCKED, id);
    return get(id);
  };
  /* Settings that came from the account on another device */
  const applyRemote = (id, data) => {
    const all = list();
    const i = all.findIndex((p) => p.id === id);
    if (i < 0) return null;
    const before = all[i];
    all[i] = { ...clean(data, before), updatedAt: Number(data.updatedAt) || before.updatedAt || 0 };
    saveList(all);
    if (id === activeId()) {
      if (all[i].lang !== before.lang && LANGS[all[i].lang]) ls.setItem("dd-site-lang-v1", all[i].lang);
      if (all[i].track !== before.track) ls.setItem("dd-edu-track-mode-v2", all[i].track);
    }
    return all[i];
  };

  /* ---------- the actions ---------- */
  const switchTo = (id) => {
    const from = occupant();
    if (from === id) return;
    stash(from);
    unstash(id);
  };

  /* Creates a profile and signs it in. keepCurrent: adopt the progress already here */
  const create = async (data, { keepCurrent = false, pin = "", account = null } = {}) => {
    const all = list();
    if (all.length >= MAX_PROFILES) throw new Error(`This device already has ${MAX_PROFILES} profiles. Remove one to add another.`);
    const id = newId();
    const fromGuest = !activeId();
    const adopt = keepCurrent && fromGuest;
    let vault = `${VAULT_BASE}--${id}`;
    if (adopt) {
      vault = guestVault();
      ls.setItem(GUEST_VAULT, `${VAULT_BASE}--guest-${id}`); // the next guest starts with an empty vault
    } else stash(occupant());
    const p = { ...clean(data), id, vault, created: Date.now(), lastActive: Date.now(), updatedAt: Date.now() };
    if (account) Object.assign(p, accountFields(account));
    else if (pin && pinSupported()) Object.assign(p, await makePin(pin));
    saveList([...all, p]);
    ls.setItem(ACTIVE, id);
    ls.removeItem(GUEST);
    ss.setItem(UNLOCKED, id);
    apply(p);
    if (data.examDate !== undefined) setExamDate(p.track, isDate(data.examDate) ? data.examDate : "");
    return p;
  };

  const update = async (id, data, { pin } = {}) => {
    const all = list();
    const i = all.findIndex((p) => p.id === id);
    if (i < 0) throw new Error("That profile is no longer on this device.");
    const before = all[i];
    const p = { ...clean(data, before), updatedAt: Date.now() };
    if (pin === null) {
      delete p.pinHash;
      delete p.pinSalt;
    } else if (pin && pinSupported()) Object.assign(p, await makePin(pin));
    all[i] = p;
    saveList(all);
    if (id === activeId()) {
      if (p.lang !== before.lang && LANGS[p.lang]) ls.setItem("dd-site-lang-v1", p.lang);
      if (p.track !== before.track) ls.setItem("dd-edu-track-mode-v2", p.track);
      if (data.examDate !== undefined) setExamDate(p.track, isDate(data.examDate) ? data.examDate : "");
    }
    return p;
  };

  const signIn = (id) => {
    const p = get(id);
    if (!p) throw new Error("That profile is no longer on this device.");
    switchTo(id);
    ls.setItem(ACTIVE, id);
    ls.removeItem(GUEST);
    if (!p.pinHash) ss.setItem(UNLOCKED, id);
    if (LANGS[p.lang]) ls.setItem("dd-site-lang-v1", p.lang);
    touch(id);
    return p;
  };

  const signOut = () => {
    const id = activeId();
    if (id) {
      touch(id);
      stash(id); // the student's progress goes back into their bucket
      ls.removeItem(ACTIVE);
      unstash("guest");
    }
    ss.removeItem(UNLOCKED);
  };

  const continueAsGuest = () => {
    signOut();
    ls.setItem(GUEST, "1");
  };

  const remove = (id) => {
    const p = get(id);
    if (!p) return;
    if (id === activeId()) {
      clearOwn();
      ls.removeItem(ACTIVE);
      unstash("guest");
      ss.removeItem(UNLOCKED);
    }
    ls.removeItem(bucketKey(id));
    if (p.uid) ls.removeItem(`dd-sync-meta-${p.uid}`);
    if (p.vault && p.vault !== guestVault()) {
      try {
        indexedDB.deleteDatabase(p.vault);
      } catch (_) {}
    }
    saveList(list().filter((x) => x.id !== id));
  };

  /* ---------- backup: move a profile to another device ---------- */
  const backup = (id) => {
    const p = get(id);
    if (!p) return null;
    const data = id === activeId() ? snapshot() : readJSON(ls, bucketKey(id), {}) || {};
    const { pinHash, pinSalt, vault, uid, email, provider, ...profile } = p;
    return { kind: "daily-dose-profile", version: 1, exportedAt: new Date().toISOString(), profile, data };
  };
  const downloadBackup = (id) => {
    const b = backup(id);
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: "application/json" }));
    const safe = initials(b.profile.name).toLowerCase() || "student";
    a.download = `daily-dose-profile-${safe}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  /* Adds a profile from a backup file's text and signs it in */
  const restore = (text) => {
    let b;
    try {
      b = JSON.parse(text);
    } catch (_) {
      throw new Error("That file isn't a Daily Dose profile backup.");
    }
    if (!b || b.kind !== "daily-dose-profile" || !b.profile || typeof b.data !== "object") {
      throw new Error("That file isn't a Daily Dose profile backup. Use the file from “Download backup” in your profile menu.");
    }
    if (list().length >= MAX_PROFILES) throw new Error(`This device already has ${MAX_PROFILES} profiles. Remove one to add another.`);
    const id = newId();
    const data = {};
    Object.entries(b.data || {}).forEach(([k, v]) => {
      if (owned(k) && typeof v === "string" && v.length < 2000000) data[k] = v;
    });
    if (!writeJSON(ls, bucketKey(id), data)) throw new Error("This device is out of storage space.");
    const p = { ...clean(b.profile), id, vault: `${VAULT_BASE}--${id}`, created: Date.now(), lastActive: Date.now() };
    saveList([...list(), p]);
    signIn(id);
    return p;
  };

  window.DD_PROFILE = {
    TRACKS,
    STAGES,
    LANGS,
    GOALS,
    COLORS,
    AVATAR_ICONS,
    MAX_PROFILES,
    list,
    get,
    active,
    activeId,
    create,
    update,
    signIn,
    signOut,
    continueAsGuest,
    remove,
    needsPin,
    checkPin,
    lockedFor,
    pinSupported,
    progressSummary,
    examDate,
    initials,
    cleanName,
    vaultDb,
    dailyGoal: () => active()?.goal || 6,
    downloadBackup,
    restore,
    isGuest: () => !activeId() && ls.getItem(GUEST) === "1",
    findByUid,
    linkAccount,
    applyRemote,
    isOwnedKey: owned,
    snapshotKeys: snapshot
  };
})();
