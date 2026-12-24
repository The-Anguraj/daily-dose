/* ==========================================================================
   Daily Dose — profile button in the Study Space top bar (js/profile-menu.js)
   Signed in: the student's 3D avatar opens a small menu (edit, switch,
   backup, sign out). Studying without a profile: a "Sign in" button.
   Account profiles also show their email and whether progress is synced.
   ========================================================================== */
(() => {
  const P = window.DD_PROFILE;
  const I = window.DD_I3D;
  const bar = document.querySelector(".cu-topbar-right");
  if (!P || !I || !bar) return;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const here = () => encodeURIComponent(`dashboard.html${location.hash}`);
  const p = P.active();
  const wrap = document.createElement("div");
  wrap.className = "cu-profile";

  if (!p) {
    wrap.innerHTML = `<a class="cu-btn cu-profile__signin" href="login.html?next=${here()}" title="Sign in or create a profile">
      ${I.html("user", { glyph: true })}<span class="cu-btn__label">Sign in</span></a>`;
    bar.append(wrap);
    wrap.querySelector("a").addEventListener("click", (e) => {
      e.currentTarget.href = `login.html?next=${here()}`;
    });
    return;
  }

  const [a, b] = P.COLORS[p.color] || P.COLORS.indigo;
  const avatar = (size) =>
    p.icon
      ? `<span class="i3d i3d--round" data-i3d="${p.icon}" style="--s:${size}px;--a:${a};--b:${b}"></span>`
      : `<span class="i3d i3d--round" data-i3d="avatar" style="--s:${size}px;--a:${a};--b:${b}">${esc(P.initials(p.name))}</span>`;
  const track = P.TRACKS[p.track]?.short || "";
  const C = window.DD_CLOUD;
  const acct = !!(p.uid && C && C.enabled);
  const SYNC = {
    idle: "Saved to your account",
    synced: "Saved to your account",
    saving: "Saving to your account…",
    offline: "Offline: your progress saves when you're back online",
    error: "Couldn't reach your account. Trying again soon"
  };

  wrap.innerHTML = `
    <button type="button" class="cu-profile__btn" id="cuProfileBtn" aria-expanded="false" aria-controls="cuProfileMenu"
      aria-label="${esc(p.name)}, profile menu">
      ${avatar(28)}<span class="cu-profile__name">${esc(p.name)}</span><span class="cu-profile__caret" aria-hidden="true">▾</span>
    </button>
    <div class="cu-profile__menu" id="cuProfileMenu" hidden>
      <div class="cu-profile__head">
        ${avatar(44)}
        <span><strong>${esc(p.name)}</strong><small>${esc(track)} · ${p.goal} pts a day</small></span>
      </div>
      ${
        acct
          ? `<p class="cu-profile__acct"><span class="cu-profile__email">${esc(p.email)}</span>
        <span class="cu-profile__sync" id="cuProfileSync" data-state="idle" role="status">${I.html("cloud", { glyph: true })}<span>${SYNC.idle}</span></span></p>`
          : ""
      }
      <a class="cu-profile__item" data-pf="edit" href="login.html#edit">${I.html("pen", { glyph: true })} Edit profile</a>
      <a class="cu-profile__item" data-pf="switch" href="login.html?switch=1">${I.html("user", { glyph: true })} Switch profile</a>
      <button type="button" class="cu-profile__item" data-pf="backup">${I.html("doc", { glyph: true })} <span>Download backup</span></button>
      <button type="button" class="cu-profile__item cu-profile__item--out" data-pf="signout">${I.html("lock", { glyph: true })} Sign out</button>
    </div>`;
  bar.append(wrap);

  const btn = wrap.querySelector("#cuProfileBtn");
  const sync = wrap.querySelector("#cuProfileSync");
  if (sync) {
    window.addEventListener("dd-sync", (e) => {
      const s = SYNC[e.detail.state] ? e.detail.state : "idle";
      sync.dataset.state = s;
      sync.lastElementChild.textContent = SYNC[s];
    });
  }
  const menu = wrap.querySelector("#cuProfileMenu");

  const open = (focusFirst) => {
    wrap.querySelector('[data-pf="edit"]').href = `login.html?next=${here()}#edit`;
    wrap.querySelector('[data-pf="switch"]').href = `login.html?switch=1&next=${here()}`;
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    if (focusFirst) menu.querySelector(".cu-profile__item")?.focus();
  };
  const close = (focusBtn) => {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (focusBtn) btn.focus();
  };

  btn.addEventListener("click", (e) => (menu.hidden ? open(e.detail === 0) : close(false)));
  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) close(false);
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !menu.hidden) {
      const items = [...menu.querySelectorAll(".cu-profile__item")];
      const i = items.indexOf(document.activeElement);
      const n = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      e.preventDefault();
      items[n].focus();
    }
  });
  wrap.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !wrap.contains(e.relatedTarget)) close(false);
  });

  menu.addEventListener("click", async (e) => {
    const item = e.target.closest("[data-pf]");
    if (!item) return;
    if (item.dataset.pf === "backup") {
      P.downloadBackup(p.id);
      const label = item.querySelector("span:last-child");
      label.textContent = "Backup downloaded";
      setTimeout(() => (label.textContent = "Download backup"), 2400);
    } else if (item.dataset.pf === "signout") {
      if (acct) {
        item.disabled = true;
        await C.flush(); // the last changes reach the account first
        await C.signOut().catch(() => {});
      }
      P.signOut();
      location.href = "login.html";
    }
  });
})();
