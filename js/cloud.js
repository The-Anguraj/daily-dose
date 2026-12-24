/* ==========================================================================
   Daily Dose — student accounts and progress sync (js/cloud.js)

   Accounts: Firebase Authentication (Google, or email + password), loaded
   from Google's CDN only when needed. Turned on by js/firebase-config.js;
   while that is null, window.DD_CLOUD.enabled is false and nothing loads.

   Sync: each account has, in Cloud Firestore,
     users/{uid}                 the profile (name, avatar, exam, goal …)
     users/{uid}/keys/{key}      one document per study key: { v, t }
   reached over Firestore's REST API with the student's ID token, so the
   large Firestore SDK isn't needed. firebase/firestore.rules lets each
   student read and write only their own documents.

   Merging: per key, the newer change wins. Changes made on this device
   are remembered (dd-sync-meta-<uid>) until they reach the cloud, so
   studying offline is fine: they go up when the connection is back.
   ========================================================================== */
(() => {
  const CONFIG = window.DD_FIREBASE_CONFIG;
  const P = window.DD_PROFILE;
  const enabled = !!(P && CONFIG && CONFIG.apiKey && CONFIG.projectId && CONFIG.authDomain);
  const SDK = "https://www.gstatic.com/firebasejs/13.5.1";
  const MAX_VALUE = 300000; // characters per key; Firestore documents are capped at 1 MiB
  const ACTIVE = "dd-profile-active-v1";

  const fail = (code, message) => Object.assign(new Error(message || code), { code });

  /* ---------- Firebase Authentication ---------- */
  let loading = null;
  const load = () =>
    (loading ||= (async () => {
      const [{ initializeApp }, mod] = await Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`)]);
      const auth = mod.getAuth(initializeApp(CONFIG));
      auth.useDeviceLanguage();
      return { auth, mod };
    })().catch((e) => {
      loading = null;
      throw fail("dd/sdk", e.message);
    }));

  const MESSAGES = {
    "auth/popup-closed-by-user": "The Google window was closed before you finished signing in.",
    "auth/cancelled-popup-request": "The Google window was closed before you finished signing in.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups for this site, then try again.",
    "auth/invalid-credential": "That email and password don't match. Check them, or reset your password.",
    "auth/wrong-password": "That email and password don't match. Check them, or reset your password.",
    "auth/user-not-found": "That email and password don't match. Check them, or reset your password.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/missing-password": "Enter your password.",
    "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
    "auth/weak-password": "Choose a password with at least 8 characters.",
    "auth/password-does-not-meet-requirements": "Choose a stronger password: at least 8 characters with letters and numbers.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
    "auth/network-request-failed": "No internet connection. Check it, then try again.",
    "auth/user-disabled": "This account has been turned off.",
    "auth/operation-not-allowed": "This way of signing in isn't turned on for the site yet.",
    "auth/unauthorized-domain": "Sign-in isn't allowed from this web address yet.",
    "auth/requires-recent-login": "For your safety, sign in again, then try once more.",
    "auth/account-exists-with-different-credential": "This email already signs in another way. Use that way instead.",
    "dd/sdk": "Sign-in couldn't load. Check your internet connection, then try again.",
    "dd/offline": "No internet connection. Check it, then try again.",
    "dd/denied": "Your account couldn't reach its saved progress. Sign in again.",
    "dd/signed-out": "You're signed out. Sign in again."
  };
  const friendly = (e) => MESSAGES[e?.code] || "Something went wrong. Please try again.";

  const plain = (u) =>
    u && {
      uid: u.uid,
      email: u.email || "",
      displayName: u.displayName || "",
      emailVerified: !!u.emailVerified,
      provider: u.providerData?.some((d) => d.providerId === "google.com") ? "google.com" : "password"
    };

  const currentUser = async () => {
    const { auth } = await load();
    await auth.authStateReady();
    return plain(auth.currentUser);
  };

  const signInGoogle = async () => {
    const { auth, mod } = await load();
    const provider = new mod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return plain((await mod.signInWithPopup(auth, provider)).user);
  };
  const signInEmail = async (email, password) => {
    const { auth, mod } = await load();
    return plain((await mod.signInWithEmailAndPassword(auth, email.trim(), password)).user);
  };
  const signUpEmail = async (email, password) => {
    const { auth, mod } = await load();
    return plain((await mod.createUserWithEmailAndPassword(auth, email.trim(), password)).user);
  };
  /* Sent once the student has made their profile, so a cancelled sign-up sends nothing */
  const verifyEmail = async () => {
    const { auth, mod } = await load();
    if (auth.currentUser && !auth.currentUser.emailVerified) await mod.sendEmailVerification(auth.currentUser);
  };
  const resetPassword = async (email) => {
    const { auth, mod } = await load();
    await mod.sendPasswordResetEmail(auth, email.trim());
  };
  const signOut = async () => {
    stopSync();
    if (!loading) return;
    const { auth, mod } = await load();
    await mod.signOut(auth);
  };

  /* Asks the student to prove it's them again (needed before deleting an account) */
  const reauth = async (password) => {
    const { auth, mod } = await load();
    const u = auth.currentUser;
    if (!u) throw fail("dd/signed-out");
    if (plain(u).provider === "google.com") await mod.reauthenticateWithPopup(u, new mod.GoogleAuthProvider());
    else await mod.reauthenticateWithCredential(u, mod.EmailAuthProvider.credential(u.email, password || ""));
    return u;
  };

  /* ---------- Cloud Firestore over REST ---------- */
  const root = () => `projects/${CONFIG.projectId}/databases/(default)/documents`;
  const url = (path) => `https://firestore.googleapis.com/v1/${root()}${path}`;
  let cachedToken = { value: "", at: 0 };

  const token = async () => {
    const { auth } = await load();
    const u = auth.currentUser;
    if (!u) throw fail("dd/signed-out");
    const value = await u.getIdToken();
    cachedToken = { value, at: Date.now() };
    return value;
  };

  const request = async (path, { method = "GET", body, keepalive = false, tokenValue } = {}) => {
    let res;
    try {
      res = await fetch(path.startsWith("http") ? path : url(path), {
        method,
        keepalive,
        headers: { Authorization: `Bearer ${tokenValue || (await token())}`, "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      if (e.code) throw e;
      throw fail("dd/offline");
    }
    if (res.status === 404) return null;
    if (res.status === 401 || res.status === 403) throw fail("dd/denied");
    if (!res.ok) throw fail("dd/http", `Firestore answered ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  };

  const enc = (v) =>
    v === null || v === undefined
      ? { nullValue: null }
      : typeof v === "number"
        ? { integerValue: String(Math.round(v)) }
        : { stringValue: String(v) };
  const dec = (x) => {
    if (!x) return undefined;
    if ("stringValue" in x) return x.stringValue;
    if ("integerValue" in x) return Number(x.integerValue);
    if ("doubleValue" in x) return x.doubleValue;
    if ("booleanValue" in x) return x.booleanValue;
    if ("nullValue" in x) return null;
    return undefined;
  };
  const fieldsOf = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, enc(v)]));
  const objOf = (doc) => Object.fromEntries(Object.entries(doc?.fields || {}).map(([k, v]) => [k, dec(v)]));

  const PROFILE_FIELDS = ["name", "color", "icon", "stage", "track", "lang", "goal"];
  const getProfile = async (uid) => {
    const doc = await request(`/users/${encodeURIComponent(uid)}`);
    return doc ? objOf(doc) : null;
  };
  const putProfile = async (uid, profile) => {
    const data = Object.fromEntries(PROFILE_FIELDS.map((k) => [k, k === "goal" ? Number(profile[k]) || 6 : String(profile[k] ?? "")]));
    data.updatedAt = Number(profile.updatedAt) || Date.now();
    await request(`/users/${encodeURIComponent(uid)}`, { method: "PATCH", body: { fields: fieldsOf(data) } });
    return data;
  };
  const getKeys = async (uid) => {
    const out = {};
    let page = "";
    do {
      const res = await request(`/users/${encodeURIComponent(uid)}/keys?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
      (res?.documents || []).forEach((d) => {
        const key = decodeURIComponent(d.name.split("/").pop());
        const o = objOf(d);
        out[key] = { v: o.v === undefined ? null : o.v, t: Number(o.t) || 0 };
      });
      page = res?.nextPageToken || "";
    } while (page);
    return out;
  };
  const keyDoc = (uid, key) => `${root()}/users/${uid}/keys/${key}`;
  const commit = async (writes, opts = {}) => {
    for (let i = 0; i < writes.length; i += 400) {
      await request(`https://firestore.googleapis.com/v1/${root()}:commit`, { method: "POST", body: { writes: writes.slice(i, i + 400) }, ...opts });
    }
  };
  const putWrite = (uid, key, v, t) => ({ update: { name: keyDoc(uid, key), fields: fieldsOf({ v, t }) } });

  const deleteCloudData = async (uid) => {
    const keys = Object.keys(await getKeys(uid));
    await commit([...keys.map((k) => ({ delete: keyDoc(uid, k) })), { delete: `${root()}/users/${uid}` }]);
  };

  /* uid: the account the student means to delete; refuses if another one is signed in */
  const deleteAccount = async ({ password, uid } = {}) => {
    const { auth } = await load();
    if (!auth.currentUser || auth.currentUser.uid !== uid) throw fail("dd/signed-out");
    const u = await reauth(password);
    if (u.uid !== uid) throw fail("dd/signed-out");
    const { mod } = await load();
    await deleteCloudData(u.uid);
    await mod.deleteUser(u);
  };

  /* A brand-new sign-in that never made a profile: leave nothing behind */
  const discardNewUser = async () => {
    const { auth, mod } = await load();
    const u = auth.currentUser;
    if (!u) return;
    if (await getProfile(u.uid).catch(() => true)) return mod.signOut(auth);
    try {
      await mod.deleteUser(u);
    } catch (_) {
      await mod.signOut(auth);
    }
  };

  /* ---------- sync between this device and the account ---------- */
  const hash = (s) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36) + ":" + s.length;
  };
  const metaKey = (uid) => `dd-sync-meta-${uid}`;
  const readMeta = (uid) => {
    try {
      const m = JSON.parse(localStorage.getItem(metaKey(uid)));
      return m && typeof m.keys === "object" ? m : { keys: {}, last: 0 };
    } catch (_) {
      return { keys: {}, last: 0 };
    }
  };
  const writeMeta = (uid, m) => {
    try {
      localStorage.setItem(metaKey(uid), JSON.stringify(m));
    } catch (_) {}
  };

  let state = { state: "idle", at: 0 };
  const status = (s) => {
    state = { state: s, at: Date.now() };
    window.dispatchEvent(new CustomEvent("dd-sync", { detail: state }));
  };

  /* Only sync while this account's profile is the one signed in on the device (any tab) */
  const owns = (profileId) => localStorage.getItem(ACTIVE) === profileId;

  /* What changed here since the last sync */
  const localChanges = (uid) => {
    const meta = readMeta(uid);
    const local = P.snapshotKeys();
    const anyLocal = Object.keys(local).length > 0;
    const out = [];
    new Set([...Object.keys(local), ...Object.keys(meta.keys)]).forEach((k) => {
      if (!P.isOwnedKey(k)) return;
      const l = local[k];
      const m = meta.keys[k];
      const h = l === undefined ? "" : hash(l);
      const changed = m ? h !== m.h : l !== undefined;
      /* An empty device never deletes cloud data: that is a sign-out, not a change */
      if (changed && (l !== undefined || anyLocal)) out.push({ k, v: l === undefined ? null : l, h });
    });
    return { meta, out };
  };

  const pushChanges = async (uid, profileId, { keepalive = false } = {}) => {
    if (!owns(profileId)) return 0;
    const { meta, out } = localChanges(uid);
    if (!out.length) return 0;
    const now = Date.now();
    const writes = out.filter((c) => c.v === null || c.v.length <= MAX_VALUE);
    out.forEach((c) => (meta.keys[c.k] = { ...(meta.keys[c.k] || { h: "", t: 0 }), lt: meta.keys[c.k]?.lt || now }));
    writeMeta(uid, meta);
    if (!writes.length) return 0;
    status("saving");
    const tokenValue = keepalive && Date.now() - cachedToken.at < 50 * 60000 ? cachedToken.value : undefined;
    if (keepalive && !tokenValue) return 0;
    try {
      await commit(
        writes.map((c) => putWrite(uid, c.k, c.v, now)),
        { keepalive, tokenValue }
      );
    } catch (e) {
      status(e.code === "dd/offline" ? "offline" : "error");
      throw e;
    }
    const fresh = readMeta(uid);
    writes.forEach((c) => (fresh.keys[c.k] = { h: c.h, t: now }));
    fresh.last = now;
    writeMeta(uid, fresh);
    status("synced");
    return writes.length;
  };

  /* Brings this device and the account level: newer change wins per key */
  let running = null;
  const syncNow = (uid, profileId = P.activeId()) =>
    (running ||= (async () => {
      if (!owns(profileId)) return { pulled: 0, pushed: 0 };
      status("saving");
      let remote;
      try {
        remote = await getKeys(uid);
      } catch (e) {
        status(e.code === "dd/offline" ? "offline" : "error");
        throw e;
      }
      if (!owns(profileId)) return { pulled: 0, pushed: 0 };
      const meta = readMeta(uid);
      const local = P.snapshotKeys();
      let pulled = 0;
      Object.entries(remote).forEach(([k, r]) => {
        if (!P.isOwnedKey(k)) return;
        const m = meta.keys[k];
        const l = local[k];
        const lh = l === undefined ? "" : hash(l);
        const localChanged = m ? lh !== m.h : false;
        const remoteNewer = r.t > (m?.t || 0);
        if (!remoteNewer) return;
        if (localChanged && (m?.lt || 0) > r.t) return; // this device changed it later: keep ours, push below
        if (r.v === null) localStorage.removeItem(k);
        else if (r.v !== l) localStorage.setItem(k, r.v);
        if ((r.v ?? undefined) !== l) pulled += 1;
        meta.keys[k] = { h: r.v === null ? "" : hash(r.v), t: r.t };
      });
      meta.last = Date.now();
      writeMeta(uid, meta);
      const pushed = await pushChanges(uid, profileId);
      status("synced");
      return { pulled, pushed };
    })().finally(() => {
      running = null;
    }));

  /* ---------- running on the dashboard ---------- */
  let timers = [];
  let live = null; // { uid, profileId }
  const stopSync = () => {
    timers.forEach(clearInterval);
    timers = [];
    live = null;
  };
  const flush = async () => {
    if (live) await pushChanges(live.uid, live.profileId).catch(() => {});
  };

  const toast = () => {
    if (document.getElementById("ddSyncToast")) return;
    const t = document.createElement("div");
    t.id = "ddSyncToast";
    t.className = "dd-sync-toast";
    t.setAttribute("role", "status");
    t.innerHTML = `<span>Your progress was updated from another device.</span><button type="button">Refresh</button>`;
    t.querySelector("button").addEventListener("click", () => location.reload());
    document.body.append(t);
  };

  const startDashboard = async () => {
    const p = P.active();
    if (!p || !p.uid) return;
    let user;
    try {
      user = await currentUser();
    } catch (_) {
      status("offline"); // can't load sign-in right now: study on, sync later
      return;
    }
    if (!user || user.uid !== p.uid) {
      P.signOut();
      location.replace(`login.html?reason=session&next=${encodeURIComponent(`dashboard.html${location.hash}`)}`);
      return;
    }
    live = { uid: p.uid, profileId: p.id };
    /* Reading the account costs one Firestore read per saved key, so other
       devices' changes are fetched at most once a minute (free plan: 50,000
       reads a day). This device's own changes still go up within 5 seconds. */
    let lastRound = 0;
    const round = async (first) => {
      if (!live) return;
      if (!first && Date.now() - lastRound < 60000) return;
      lastRound = Date.now();
      if (!owns(live.profileId)) {
        stopSync();
        return;
      }
      try {
        let changed = false;
        if (first) {
          const remote = await getProfile(live.uid);
          const mine = P.active();
          const mineAt = Number(mine?.updatedAt) || 0;
          const theirsAt = Number(remote?.updatedAt) || 0;
          if (remote && theirsAt > mineAt) changed = !!P.applyRemote(live.profileId, remote);
          else if (mine && (!remote || mineAt > theirsAt)) await putProfile(live.uid, { ...mine, updatedAt: mineAt || Date.now() });
        }
        const { pulled } = await syncNow(live.uid, live.profileId);
        if (pulled || changed) toast();
      } catch (e) {
        if (e.code === "dd/signed-out") {
          stopSync();
          P.signOut();
          location.replace(`login.html?reason=session&next=${encodeURIComponent(`dashboard.html${location.hash}`)}`);
        } else status(e.code === "dd/offline" ? "offline" : "error"); // keep studying; the next round tries again
      }
    };
    await round(true);
    timers.push(setInterval(() => live && pushChanges(live.uid, live.profileId).catch(() => {}), 5000));
    timers.push(setInterval(() => round(false), 600000));
    document.addEventListener("visibilitychange", () => {
      if (!live) return;
      if (document.visibilityState === "hidden") pushChanges(live.uid, live.profileId, { keepalive: true }).catch(() => {});
      else round(false);
    });
    window.addEventListener("online", () => {
      if (live) pushChanges(live.uid, live.profileId).catch(() => {});
      round(false);
    });
    window.addEventListener("pagehide", () => live && pushChanges(live.uid, live.profileId, { keepalive: true }).catch(() => {}));
  };

  window.DD_CLOUD = {
    enabled,
    friendly,
    preload: () => load().then(() => true, () => false),
    currentUser,
    signInGoogle,
    signInEmail,
    signUpEmail,
    verifyEmail,
    resetPassword,
    signOut,
    deleteAccount,
    discardNewUser,
    getProfile,
    putProfile,
    getKeys,
    commit,
    syncNow,
    pushChanges,
    stopSync,
    flush,
    status: () => state
  };

  if (enabled && document.body && document.body.classList.contains("cu-app")) startDashboard();
})();
