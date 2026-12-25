/* ==========================================================================
   Daily Dose — "How India is governed" in 3D (js/gov-tree-3d.js)
   Page: how-india-is-governed.html. Same content as the list view
   (js/gov-tree-data.js, drawn by js/gov-tree.js), shown as a model:
     - the Constitution is the gold pillar every level stands on,
     - the four levels of government are floors, top to bottom,
     - every office is a shape that matches the list's icons:
       ◆ constitutional  ● elected  ■ appointed  ▲ citizens  ▢ group,
     - solid lines: part of the branch; dashed lines (district):
       works alongside and coordinates, not a chain of command.
   three.js (MIT licence, vendor/three/LICENSE) loads only when the 3D view
   is shown. If WebGL is missing, the page falls back to the list view.
   ========================================================================== */
const V = "20261227a";
const T = window.DD_GOV_TREE;
const UI = window.DD_GOV_TREE_UI;
const box = document.querySelector("[data-g3]");

if (T && UI && box) setup();

function setup() {
  const docEl = document.documentElement;
  const { byId, kids, ORDER, DEPTH, ancestors, shortTitle, esc, STATUS } = UI;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touchy = () => matchMedia("(pointer: coarse)").matches;
  const stageEl = box.querySelector("[data-g3-stage]");
  const canvasHost = box.querySelector("[data-g3-canvas]");
  const labelsEl = box.querySelector("[data-g3-labels]");
  const insEl = box.querySelector("[data-g3-ins]");
  const legendEl = box.querySelector("[data-g3-legend]");
  const chipsEl = box.querySelector("[data-g3-chips]");
  const dockEl = box.querySelector("[data-g3-dock]");
  const camBoxEl = box.querySelector("[data-g3-cam-box]");
  const storyEl = box.querySelector("[data-g3-story-panel]");
  const msgEl = box.querySelector("[data-g3-msg]");
  const hintEl = box.querySelector("[data-g3-hint]");
  const toastEl = box.querySelector("[data-g3-toast]");

  /* Short names for the model. The full title is always read out and shown in the panel. */
  const SHORT = {
    constitution: "Constitution of India",
    checks: "Independent checks",
    courts: "Supreme Court & High Courts",
    cag: "Auditor General (CAG)",
    eci: "Election Commission",
    "union-com": "PM & Council of Ministers",
    "mos-ic": "MoS (Independent Charge)",
    mos: "Ministers of State",
    "union-ministries": "Ministries & departments",
    "u-as": "Addl. / Special Secretary",
    "u-director": "Director / Deputy Secretary",
    "u-so": "Section officers & staff",
    "u-offices": "Attached & field offices",
    "state-com": "CM & Council of Ministers",
    "state-mos": "Ministers of State",
    "state-admin": "State departments",
    "s-secretary": "Principal / Addl. Chief Secretary",
    "s-hod": "Commissioner / Director",
    "s-regional": "Regional & district offices",
    "s-field": "Field officers & staff",
    district: "District administration",
    dm: "District Magistrate / Collector",
    "district-officers": "District department officers",
    sp: "SP / Commissioner of Police",
    subdivision: "Sub-division, taluk & block",
    sdm: "Sub-Divisional Magistrate",
    bdo: "Block Development Officer",
    frontline: "Frontline public servants",
    rural: "Rural: Panchayats",
    sarpanch: "Sarpanch / Pradhan",
    urban: "Urban: Municipalities",
    "municipal-bodies": "Municipal bodies",
    mayor: "Mayor / Chairperson",
    "local-commissions": "State Election & Finance Commissions"
  };
  const name3 = (n) => SHORT[n.id] || shortTitle(n);

  const TIERS = {
    union: { y: 6.3, n: 1, tag: "National laws, budget and policy" },
    state: { y: 2.1, n: 2, tag: "State laws, police and public services" },
    district: { y: -2.1, n: 3, tag: "Coordinates and delivers on the ground" },
    local: { y: -6.3, n: 4, tag: "Panchayats and municipalities" }
  };
  const BR = ["union", "state", "district", "local"];
  const CROWN_Y = 11.7;
  const CHECK_Y = 10.25;
  const CHECK_R = 2.6;
  const R1 = 4.6;
  const R2 = 8.4;
  const FLOOR_R = 9.6;
  const GAP = 0.72;
  const ARC = [-118, 118];
  const CHECK_ANG = { courts: -55, cag: 0, eci: 55 };
  const rad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  /* ---------- Where every office sits ---------- */
  const REC = new Map();
  const put = (id, o) => REC.set(id, { id, n: byId.get(id), ...o });
  const polar = (a, r, y) => ({ x: r * Math.sin(rad(a)), y, z: r * Math.cos(rad(a)) });

  put("constitution", { p: { x: 0, y: CROWN_Y, z: 0 }, a: 0, tier: "core", role: "crown", scale: 1 });
  put("checks", { p: polar(0, CHECK_R, CHECK_Y), a: 0, tier: "core", role: "checks", scale: 1 });
  kids("checks").forEach((n, i) => {
    const a = CHECK_ANG[n.id] ?? -55 + i * 55;
    put(n.id, { p: polar(a, CHECK_R, CHECK_Y), a, tier: "core", role: "check", scale: 0.9 });
  });
  BR.forEach((b) => {
    const y = TIERS[b].y;
    put(b, { p: polar(0, FLOOR_R + 0.08, y - 0.12), a: 0, tier: b, role: "floor", scale: 1 });
    const l1 = kids(b);
    const w = l1.map((n) => (n.ladder ? 1.6 : Math.max(1, kids(n.id).length * 0.9)));
    const per = (ARC[1] - ARC[0]) / w.reduce((s, x) => s + x, 0);
    let a0 = ARC[0];
    l1.forEach((n, i) => {
      const span = w[i] * per;
      const c = a0 + span / 2;
      put(n.id, { p: polar(c, R1, y + 0.62), a: c, tier: b, role: "l1", scale: 1 });
      const ks = kids(n.id);
      if (n.ladder) {
        ks.forEach((k, j) => put(k.id, { p: polar(c, R2, y + 0.55 + (ks.length - 1 - j) * GAP), a: c, tier: b, role: "rung", scale: 0.66, rank: j + 1 }));
      } else {
        const step = span / Math.max(1, ks.length);
        ks.forEach((k, j) => {
          const a = a0 + step * (j + 0.5);
          put(k.id, { p: polar(a, R2, y + 0.5), a, tier: b, role: "l2", scale: 0.8 });
        });
      }
      a0 += span;
    });
  });

  /* ---------- State ---------- */
  const S = {
    built: false,
    loading: null,
    active: false,
    visible: true,
    selected: null,
    hovered: null,
    focused: null,
    focus: "whole",
    lastLevel: UI.ui.level,
    lastQ: "",
    qTimer: 0,
    autoTier: false,
    view: UI.compute(),
    interacted: false,
    engaged: false
  };
  const viewIs3d = () => docEl.getAttribute("data-gt-view") === "3d";

  /* Buttons that start the scheme journey are shown once this script runs */
  document.querySelectorAll("[data-g3-story]").forEach((b) => {
    b.hidden = false;
  });

  /* ---------- Legend (kinds, lines) ---------- */
  if (legendEl) {
    legendEl.innerHTML = `
      <h3 class="g3-legend__h">How to read the model</h3>
      <ul class="g3-legend__list">
        <li><span class="g3-key g3-key--gold" aria-hidden="true"></span>Gold pillar: the Constitution. Every level works under it.</li>
        <li><span class="g3-key g3-key--floor" aria-hidden="true"></span>Floors, top to bottom: Union, State, District, Local.</li>
        ${Object.entries(T.KINDS)
          .filter(([k]) => k !== "framework")
          .map(([k, K]) => `<li><span class="gt-ico gt-ico--${k}" aria-hidden="true">${K.icon}</span>${esc(K.label)}</li>`)
          .join("")}
        <li><span class="g3-key g3-key--solid" aria-hidden="true"></span>Part of this branch</li>
        <li><span class="g3-key g3-key--dashed" aria-hidden="true"></span>Works alongside and coordinates; not a chain of command</li>
        <li><span class="g3-key g3-key--halo" aria-hidden="true"></span>A ring of colour: your study status (To study, Learning, Revised)</li>
      </ul>
      <p class="g3-legend__fine">Height shows where an office sits in the system, not who gives orders to whom.</p>`;
  }

  /* ---------- Turning the 3D view on and off ---------- */
  function fail(why) {
    window.DD_G3_FAILED = true;
    if (msgEl) {
      msgEl.hidden = false;
      msgEl.innerHTML = `<p>${why === "webgl" ? "This browser has 3D graphics (WebGL) turned off." : "The 3D model could not load."} Showing the list view instead.</p>`;
    }
    UI.setView("list", false);
    document.querySelectorAll("[data-gt-viewbtn='3d']").forEach((b) => {
      b.setAttribute("aria-disabled", "true");
      b.title = "3D view is not available in this browser";
    });
    document.querySelectorAll("[data-g3-story]").forEach((b) => {
      b.hidden = true;
    });
    const note = document.querySelector("[data-gt-viewnote]");
    if (note) {
      note.hidden = false;
      note.textContent = why === "webgl" ? "The 3D model needs WebGL, which is turned off in this browser, so the list view is shown." : "The 3D model could not load, so the list view is shown.";
    }
  }

  function webglOk() {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) return false;
      const lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
      return true;
    } catch (_) {
      return false;
    }
  }

  function load() {
    if (S.loading) return S.loading;
    S.loading = (async () => {
      if (!webglOk()) throw new Error("webgl");
      const THREE = await import(new URL(`../vendor/three/three-gov.min.js?v=${V}`, import.meta.url).href);
      build(THREE);
    })().catch((err) => {
      fail(err && err.message === "webgl" ? "webgl" : "load");
      throw err;
    });
    return S.loading;
  }

  let api = null;
  function onView() {
    S.active = viewIs3d();
    if (S.active && !S.built) load().catch(() => {});
    if (api) api.wake();
  }
  document.addEventListener("gt-view", onView);
  onView();

  /* A "How a scheme reaches people" button anywhere on the page */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-g3-story]");
    if (!b) return;
    const go = () => {
      stageEl.scrollIntoView({ block: "center", behavior: reduce() ? "auto" : "smooth" });
      api.storyStart();
    };
    if (!viewIs3d()) UI.setView("3d");
    if (api) go();
    else load().then(go).catch(() => {});
  });

  /* ======================================================================
     The scene
     ====================================================================== */
  function build(THREE) {
    const { Vector3, Vector2 } = THREE;
    const UP = new Vector3(0, 1, 0);
    const v3 = (p) => new Vector3(p.x, p.y, p.z);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "g3-gl";
    canvasHost.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 500);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.minDistance = 5;
    controls.maxDistance = 120;
    controls.minPolarAngle = rad(8);
    controls.maxPolarAngle = rad(100);
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.9;
    controls.enableZoom = false;
    /* A vertical swipe on a phone still scrolls the page; a sideways swipe turns the model */
    canvas.style.touchAction = "pan-y";

    /* ---------- Colours (light and dark) ---------- */
    const PAL = {
      light: {
        const: 0x7c3aed, elected: 0x059669, appointed: 0x2563eb, citizens: 0xd97706, group: 0x64748b,
        gold: 0xc8961e, goldHi: 0xf5b301, pages: 0xfff8e6, floor: 0xffffff, floorOp: 0.7, band: 0xc7d0dd, rim: 0x94a3b8,
        link: 0x8b97a8, accent: 0x1d4ed8, orb: 0xf59e0b, sel: 0x1d4ed8,
        revised: 0x16a34a, learning: 0xd97706, study: 0x2563eb,
        sky: 0xffffff, ground: 0xb8c4d6, hemi: 1.25, dir: 1.3, glow: 0xffc845, glowBlend: "normal"
      },
      dark: {
        const: 0xa78bfa, elected: 0x34d399, appointed: 0x60a5fa, citizens: 0xfbbf24, group: 0x94a3b8,
        gold: 0xe0b23c, goldHi: 0xffd25a, pages: 0xfff3d6, floor: 0x26334a, floorOp: 0.62, band: 0x3b4a63, rim: 0x5b6b84,
        link: 0x6f7f97, accent: 0x60a5fa, orb: 0xfbbf24, sel: 0x93c5fd,
        revised: 0x4ade80, learning: 0xfbbf24, study: 0x60a5fa,
        sky: 0xdbe4f0, ground: 0x0f172a, hemi: 1.0, dir: 1.2, glow: 0xffd66b, glowBlend: "add"
      }
    };
    const pal = () => (docEl.getAttribute("data-theme") === "dark" ? PAL.dark : PAL.light);

    /* ---------- Lights ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcccccc, 1.2);
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(9, 18, 14);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-12, 4, -6);
    scene.add(hemi, sun, fill);

    /* ---------- Materials ---------- */
    const KINDS = ["const", "elected", "appointed", "citizens", "group"];
    const M = {};
    KINDS.forEach((k) => {
      const glass = k === "group";
      M[k] = {
        base: new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0.06, transparent: glass, opacity: glass ? 0.4 : 1, depthWrite: !glass }),
        hi: new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.06, emissiveIntensity: 0.6, transparent: glass, opacity: glass ? 0.62 : 1, depthWrite: !glass }),
        dim: new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.13, depthWrite: false }),
        ghost: new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.07, depthWrite: false }),
        edge: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.95 }),
        edgeDim: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.12 })
      };
    });
    const gradTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d");
      const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.7, "rgba(255,255,255,0.78)");
      r.addColorStop(1, "rgba(255,255,255,0.5)");
      g.fillStyle = r;
      g.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d");
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.35, "rgba(255,255,255,0.45)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const MAT = {
      link: new THREE.MeshStandardMaterial({ roughness: 0.6 }),
      linkHi: new THREE.MeshStandardMaterial({ roughness: 0.3, emissiveIntensity: 0.9 }),
      linkDim: new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, opacity: 0.16, depthWrite: false }),
      linkGhost: new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, opacity: 0.06, depthWrite: false }),
      gold: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.35, emissiveIntensity: 0.18 }),
      goldHi: new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.3, emissiveIntensity: 0.75 }),
      pages: new THREE.MeshStandardMaterial({ roughness: 0.8 }),
      floor: new THREE.MeshStandardMaterial({ map: gradTex, transparent: true, depthWrite: false, roughness: 0.9, side: THREE.DoubleSide }),
      floorDim: new THREE.MeshStandardMaterial({ map: gradTex, transparent: true, depthWrite: false, roughness: 0.9, opacity: 0.25, side: THREE.DoubleSide }),
      floorGhost: new THREE.MeshStandardMaterial({ map: gradTex, transparent: true, depthWrite: false, roughness: 0.9, opacity: 0.07, side: THREE.DoubleSide }),
      band: new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, roughness: 0.8 }),
      bandGhost: new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, roughness: 0.8 }),
      rim: new THREE.LineBasicMaterial({}),
      rimGhost: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.18 }),
      rimHi: new THREE.LineBasicMaterial({}),
      rimDash: new THREE.LineDashedMaterial({ dashSize: 0.32, gapSize: 0.22 }),
      rimDashHi: new THREE.LineDashedMaterial({ dashSize: 0.32, gapSize: 0.22 }),
      ring: new THREE.MeshStandardMaterial({ roughness: 0.35, emissiveIntensity: 0 }),
      ringHi: new THREE.MeshStandardMaterial({ roughness: 0.3, emissiveIntensity: 0.7 }),
      sel: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false }),
      orb: new THREE.MeshBasicMaterial({}),
      trail: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85 }),
      people: new THREE.MeshStandardMaterial({ roughness: 0.5 }),
      glow: new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0.85 }),
      orbGlow: new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }),
      st: {
        revised: new THREE.MeshBasicMaterial({}),
        learning: new THREE.MeshBasicMaterial({}),
        study: new THREE.MeshBasicMaterial({})
      }
    };

    function applyTheme() {
      const P = pal();
      KINDS.forEach((k) => {
        const c = new THREE.Color(P[k]);
        M[k].base.color.copy(c);
        M[k].hi.color.copy(c);
        M[k].hi.emissive.copy(c);
        M[k].dim.color.copy(c);
        M[k].ghost.color.copy(c);
        M[k].edge.color.copy(c);
        M[k].edgeDim.color.copy(c);
      });
      MAT.link.color.set(P.link);
      MAT.linkDim.color.set(P.link);
      MAT.linkGhost.color.set(P.link);
      MAT.rimGhost.color.set(P.rim);
      MAT.bandGhost.color.set(P.band);
      MAT.floorGhost.color.set(P.floor);
      MAT.linkHi.color.set(P.accent);
      MAT.linkHi.emissive.set(P.accent);
      MAT.gold.color.set(P.gold);
      MAT.gold.emissive.set(P.gold);
      MAT.goldHi.color.set(P.goldHi);
      MAT.goldHi.emissive.set(P.goldHi);
      MAT.pages.color.set(P.pages);
      MAT.floor.color.set(P.floor);
      MAT.floor.opacity = P.floorOp;
      MAT.floorDim.color.set(P.floor);
      MAT.band.color.set(P.band);
      MAT.rim.color.set(P.rim);
      MAT.rimDash.color.set(P.rim);
      MAT.rimHi.color.set(P.accent);
      MAT.rimDashHi.color.set(P.accent);
      MAT.ring.color.set(P.const);
      MAT.ringHi.color.set(P.const);
      MAT.ringHi.emissive.set(P.const);
      MAT.sel.color.set(P.sel);
      MAT.orb.color.set(P.orb);
      MAT.trail.color.set(P.orb);
      MAT.people.color.set(P.citizens);
      MAT.glow.color.set(P.glow);
      MAT.orbGlow.color.set(P.orb);
      const add = P.glowBlend === "add" ? THREE.AdditiveBlending : THREE.NormalBlending;
      MAT.glow.blending = add;
      MAT.orbGlow.blending = add;
      MAT.glow.needsUpdate = true;
      MAT.orbGlow.needsUpdate = true;
      Object.keys(MAT.st).forEach((k) => MAT.st[k].color.set(P[k]));
      hemi.color.set(P.sky);
      hemi.groundColor.set(P.ground);
      hemi.intensity = P.hemi;
      sun.intensity = P.dir;
      dirty();
    }

    /* ---------- Geometry ---------- */
    const GEO = {
      const: new THREE.OctahedronGeometry(0.46),
      elected: new THREE.SphereGeometry(0.37, 32, 18),
      appointed: new THREE.RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.09),
      citizens: new THREE.ConeGeometry(0.42, 0.76, 28),
      group: new THREE.RoundedBoxGeometry(0.82, 0.82, 0.82, 3, 0.1),
      rod: new THREE.CylinderGeometry(1, 1, 1, 10, 1, true),
      halo: new THREE.TorusGeometry(0.66, 0.05, 8, 48),
      sel: new THREE.TorusGeometry(0.86, 0.045, 8, 64)
    };
    const EDGES = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.84, 0.84, 0.84));

    const pick = [];
    const LINKS = [];
    const SPINE = [];
    const FLOORS = new Map();

    function rodMesh(a, b, r, mat) {
      const dir = new Vector3().subVectors(b, a);
      const len = dir.length();
      const m = new THREE.Mesh(GEO.rod, mat);
      m.scale.set(r, len, r);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(UP, dir.normalize());
      m.userData.r = r;
      return m;
    }
    function link(to, a, b, { dashed = false, r = 0.026 } = {}) {
      const meshes = [];
      if (!dashed) meshes.push(rodMesh(a, b, r, MAT.link));
      else {
        const len = a.distanceTo(b);
        const n = Math.max(2, Math.round(len / 0.34));
        for (let i = 0; i < n; i++) {
          const t0 = i / n;
          const t1 = t0 + 0.58 / n;
          meshes.push(rodMesh(a.clone().lerp(b, t0), a.clone().lerp(b, t1), r, MAT.link));
        }
      }
      meshes.forEach((m) => scene.add(m));
      LINKS.push({ to, meshes, state: "base" });
    }

    /* The Constitution: a gold book on top of the pillar */
    const crown = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.RoundedBoxGeometry(2.0, 0.4, 1.44, 3, 0.08), MAT.gold);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.12, 1.3), MAT.pages);
    pages.position.y = 0.25;
    const cover2 = new THREE.Mesh(new THREE.RoundedBoxGeometry(2.0, 0.12, 1.44, 2, 0.05), MAT.gold);
    cover2.position.y = 0.36;
    [cover, pages, cover2].forEach((m) => {
      m.userData.id = "constitution";
      crown.add(m);
      pick.push(m);
    });
    const crownGlow = new THREE.Sprite(MAT.glow);
    crownGlow.scale.set(5.2, 5.2, 1);
    crownGlow.position.y = 0.1;
    crown.add(crownGlow);
    crown.position.set(0, CROWN_Y, 0);
    crown.rotation.y = -0.38;
    scene.add(crown);

    /* The pillar, in one piece per level so the path to a role can light up */
    const hubY = [CROWN_Y - 0.1, ...BR.map((b) => TIERS[b].y)];
    for (let i = 0; i < BR.length; i++) {
      const m = rodMesh(new Vector3(0, hubY[i], 0), new Vector3(0, hubY[i + 1], 0), 0.13, MAT.gold);
      scene.add(m);
      SPINE.push(m);
    }

    /* Independent checks: a ring around the pillar */
    const ring = new THREE.Mesh(new THREE.TorusGeometry(CHECK_R, 0.05, 12, 160), MAT.ring);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = CHECK_Y;
    ring.userData.id = "checks";
    scene.add(ring);
    pick.push(ring);
    [45, 135, 225, 315].forEach((a) => {
      const p = polar(a, CHECK_R, CHECK_Y);
      link("checks", new Vector3(0, CHECK_Y, 0), v3(p), { r: 0.018 });
    });

    /* Floors */
    function circlePoints(r, y, n = 160) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        pts.push(new Vector3(r * Math.sin(a), y, r * Math.cos(a)));
      }
      return pts;
    }
    BR.forEach((b) => {
      const y = TIERS[b].y;
      const dashed = b === "district";
      const disc = new THREE.Mesh(new THREE.CircleGeometry(FLOOR_R, 96), MAT.floor);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = y;
      disc.userData.id = b;
      disc.renderOrder = -2;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(FLOOR_R, FLOOR_R, 0.18, 96, 1, true), MAT.band);
      band.position.y = y - 0.09;
      band.renderOrder = -1;
      const rimGeo = new THREE.BufferGeometry().setFromPoints(circlePoints(FLOOR_R, y + 0.01));
      const rim = new THREE.Line(rimGeo, dashed ? MAT.rimDash : MAT.rim);
      if (dashed) rim.computeLineDistances();
      const hub = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 10, 40), MAT.gold);
      hub.rotation.x = Math.PI / 2;
      hub.position.y = y + 0.04;
      scene.add(disc, band, rim, hub);
      pick.push(disc);
      FLOORS.set(b, { disc, band, rim, hub, dashed });
    });

    /* Offices */
    function nodeMesh(r) {
      const n = r.n;
      const kind = KINDS.includes(n.kind) ? n.kind : "group";
      const mesh = new THREE.Mesh(GEO[kind], M[kind].base);
      mesh.position.set(r.p.x, r.p.y, r.p.z);
      mesh.scale.setScalar(r.scale);
      mesh.rotation.y = rad(r.a) + (kind === "const" ? Math.PI / 4 : 0);
      mesh.userData.id = r.id;
      if (kind === "group") {
        const e = new THREE.LineSegments(EDGES, M.group.edge);
        mesh.add(e);
        r.edges = e;
      }
      scene.add(mesh);
      pick.push(mesh);
      r.mesh = mesh;
      r.kind = kind;
    }
    REC.forEach((r) => {
      if (["l1", "l2", "rung", "check"].includes(r.role)) nodeMesh(r);
    });

    /* Lines between them */
    BR.forEach((b) => {
      const y = TIERS[b].y;
      const dashed = b === "district";
      kids(b).forEach((n) => {
        const r = REC.get(n.id);
        link(n.id, new Vector3(0, y + 0.06, 0), v3(r.p), { dashed });
        const ks = kids(n.id);
        if (!ks.length) return;
        if (n.ladder) {
          const base = polar(r.a, R2, y + 0.06);
          link(n.id, v3(r.p), v3(base), { dashed, r: 0.022 });
          const top = REC.get(ks[0].id).p;
          link(n.id, v3(base), v3(top), { dashed, r: 0.03 });
        } else {
          ks.forEach((k) => link(k.id, v3(r.p), v3(REC.get(k.id).p), { dashed, r: 0.02 }));
        }
      });
    });

    /* Study-status rings and the selection ring */
    const halos = new Map();
    const selRing = new THREE.Mesh(GEO.sel, MAT.sel);
    selRing.rotation.x = Math.PI / 2;
    selRing.visible = false;
    scene.add(selRing);

    /* People, for the scheme journey */
    const PEOPLE = new THREE.Group();
    const peopleAt = polar(0, FLOOR_R + 1.5, TIERS.local.y - 1.0);
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((dx, i) => {
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 18), MAT.people);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), MAT.people);
      const z = i % 2 ? -0.25 : 0.2;
      body.position.set(dx, 0, z);
      head.position.set(dx, 0.36, z);
      PEOPLE.add(body, head);
    });
    PEOPLE.position.set(peopleAt.x, peopleAt.y, peopleAt.z);
    PEOPLE.visible = false;
    scene.add(PEOPLE);
    const PEOPLE_POS = new Vector3(peopleAt.x, peopleAt.y + 0.9, peopleAt.z);

    /* The scheme's travelling light */
    const orb = new THREE.Group();
    orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), MAT.orb));
    const orbGlow = new THREE.Sprite(MAT.orbGlow);
    orbGlow.scale.set(1.7, 1.7, 1);
    orb.add(orbGlow);
    orb.visible = false;
    scene.add(orb);

    /* ---------- Labels: one per office, in tree order ---------- */
    const ICON = (n) => (T.KINDS[n.kind] || T.KINDS.group).icon;
    ORDER.forEach((n) => {
      const r = REC.get(n.id);
      if (!r) return;
      const el = document.createElement("div");
      el.className = `g3-lb g3-lb--${r.role} g3-k--${n.kind}`;
      el.setAttribute("role", "treeitem");
      el.tabIndex = n.id === "constitution" ? 0 : -1;
      el.dataset.id = n.id;
      const sib = n.parent ? kids(n.parent) : [n];
      el.setAttribute("aria-level", String((DEPTH.get(n.id) || 0) + 1));
      el.setAttribute("aria-setsize", String(sib.length));
      el.setAttribute("aria-posinset", String(sib.indexOf(n) + 1));
      if (kids(n.id).length) el.setAttribute("aria-expanded", "true");
      el.setAttribute("aria-selected", "false");
      const K = T.KINDS[n.kind] || T.KINDS.group;
      const sr = `<span class="gt-sr" data-sr>${esc(n.title)}. ${esc(K.label)}${n.varies ? `. ${esc(UI.variesBadge(n))}` : ""}</span>`;
      if (r.role === "floor") {
        el.innerHTML = `<span class="g3-lb__n" aria-hidden="true">${TIERS[n.id].n}</span><span class="g3-lb__t" aria-hidden="true">${esc(n.title)}</span><span class="g3-lb__s" aria-hidden="true">${esc(TIERS[n.id].tag)}</span><span class="g3-lb__st" aria-hidden="true"></span>${sr}`;
      } else if (r.role === "crown") {
        el.innerHTML = `<span class="g3-lb__i" aria-hidden="true">${ICON(n)}</span><span class="g3-lb__t" aria-hidden="true">${esc(name3(n))}</span><span class="g3-lb__s" aria-hidden="true">Every level works under it</span><span class="g3-lb__st" aria-hidden="true"></span>${sr}`;
      } else {
        el.innerHTML = `<span class="g3-lb__i" aria-hidden="true">${ICON(n)}</span><span class="g3-lb__t" aria-hidden="true">${r.rank ? `<span class="g3-lb__r">${r.rank}</span>` : ""}${esc(name3(n))}</span><span class="g3-lb__st" aria-hidden="true"></span>${sr}`;
      }
      labelsEl.appendChild(el);
      r.el = el;
      r.anchor = new Vector3(r.p.x, r.p.y, r.p.z);
      if (r.role === "crown") r.anchor.y += 0.75;
      else if (r.role === "checks") r.anchor.y -= 0.62;
      else r.anchor.y += 0.5 * r.scale + 0.05;
      r.align = r.role === "floor" || r.role === "checks" ? "below" : r.role === "rung" ? "side" : "above";
      r.shown = false;
      r.w = 120;
      r.h = 26;
    });
    const labelOf = (id) => (REC.get(id) ? REC.get(id).el : null);

    function measure() {
      REC.forEach((r) => {
        if (!r.el) return;
        r.w = r.el.offsetWidth || r.w;
        r.h = r.el.offsetHeight || r.h;
      });
      dirty();
    }

    /* ---------- What each office looks like right now ---------- */
    let pathSet = new Set();
    let storyHi = new Set();
    const isDim = (id) => (S.view.filtering || UI.ui.level !== "all") && !S.view.hit.has(id);
    /* Picking one level fades the others, so the chosen floor can be read */
    const isGhost = (id) => {
      const r = REC.get(id);
      if (!r || S.focus === "whole") return false;
      return S.focus === "core" ? r.tier !== "core" : r.tier !== S.focus && r.role !== "crown";
    };
    const stateOf = (id) => (id === S.selected || id === S.hovered || id === S.focused || storyHi.has(id) ? "hi" : isGhost(id) ? "ghost" : isDim(id) ? "dim" : "base");

    function paint() {
      REC.forEach((r) => {
        const st = stateOf(r.id);
        if (r.mesh) {
          r.mesh.material = M[r.kind][st];
          if (r.edges) r.edges.material = st === "dim" || st === "ghost" ? M.group.edgeDim : M.group.edge;
          r.edges && (r.edges.visible = st !== "ghost");
        }
        const h = halos.get(r.id);
        if (h) h.visible = st !== "ghost";
      });
      LINKS.forEach((L) => {
        const st = pathSet.has(L.to) ? "hi" : isGhost(L.to) ? "ghost" : isDim(L.to) ? "dim" : "base";
        if (st === L.state) return;
        L.state = st;
        const mat = st === "hi" ? MAT.linkHi : st === "ghost" ? MAT.linkGhost : st === "dim" ? MAT.linkDim : MAT.link;
        L.meshes.forEach((m) => {
          m.material = mat;
          const r = m.userData.r * (st === "hi" ? 1.9 : 1);
          m.scale.x = r;
          m.scale.z = r;
        });
      });
      const pathTier = BR.reduce((acc, b, i) => (pathSet.has(b) ? i : acc), -1);
      SPINE.forEach((m, i) => {
        m.material = i <= pathTier ? MAT.goldHi : MAT.gold;
      });
      const crownHi = stateOf("constitution") === "hi";
      [cover, cover2].forEach((m) => {
        m.material = crownHi ? MAT.goldHi : MAT.gold;
      });
      ring.material = pathSet.has("checks") || stateOf("checks") === "hi" ? MAT.ringHi : MAT.ring;
      FLOORS.forEach((F, b) => {
        const hi = pathSet.has(b) || stateOf(b) === "hi";
        const gh = !hi && isGhost(b);
        F.rim.material = gh ? MAT.rimGhost : F.dashed ? (hi ? MAT.rimDashHi : MAT.rimDash) : hi ? MAT.rimHi : MAT.rim;
        F.disc.material = gh ? MAT.floorGhost : isDim(b) && !hi ? MAT.floorDim : MAT.floor;
        F.band.material = gh ? MAT.bandGhost : MAT.band;
        F.hub.material = hi ? MAT.goldHi : MAT.gold;
      });
      ring.visible = S.focus === "whole" || S.focus === "core" || S.focus === "union";
      REC.forEach((r) => {
        if (!r.el) return;
        r.el.classList.toggle("is-sel", r.id === S.selected);
        r.el.classList.toggle("is-dim", stateOf(r.id) === "dim");
        r.el.setAttribute("aria-selected", String(r.id === S.selected));
      });
      dirty();
    }

    function paintStatus() {
      const store = UI.store();
      REC.forEach((r) => {
        const st = store.status[r.id] || "";
        if (r.el) {
          const g = r.el.querySelector(".g3-lb__st");
          if (g) {
            g.textContent = st ? STATUS[st].icon : "";
            g.className = `g3-lb__st${st ? ` g3-lb__st--${st}` : ""}`;
          }
          const sr = r.el.querySelector("[data-sr]");
          const K = T.KINDS[r.n.kind] || T.KINDS.group;
          if (sr) sr.textContent = `${r.n.title}. ${K.label}${r.n.varies ? `. ${UI.variesBadge(r.n)}` : ""}${st ? `. My status: ${STATUS[st].label}` : ""}`;
        }
        let h = halos.get(r.id);
        if (!r.mesh) return;
        if (st) {
          if (!h) {
            h = new THREE.Mesh(GEO.halo, MAT.st[st]);
            h.rotation.x = Math.PI / 2;
            h.position.copy(r.mesh.position);
            h.scale.setScalar(r.scale);
            scene.add(h);
            halos.set(r.id, h);
          }
          h.material = MAT.st[st];
        } else if (h) {
          scene.remove(h);
          halos.delete(r.id);
        }
      });
      measureSoon();
      dirty();
    }
    let measureTimer = 0;
    const measureSoon = () => {
      clearTimeout(measureTimer);
      measureTimer = setTimeout(measure, 30);
    };

    /* ---------- Camera ---------- */
    const sph = new THREE.Spherical();
    function camPos(target, dist, elev, az) {
      sph.set(dist, rad(90 - elev), rad(az));
      return new Vector3().setFromSpherical(sph).add(target);
    }
    const size = { w: 1, h: 1 };
    const narrow = () => camera.aspect < 0.9;
    /* The model is centred in the space the buttons leave free, and names keep clear of the buttons */
    let PAD = { l: 8, r: 8, t: 8, b: 8 };
    let OBST = [];
    function measurePads() {
      const s = stageEl.getBoundingClientRect();
      if (!s.width) return;
      const rel = (el) => {
        if (!el || el.hidden || !el.offsetParent) return null;
        const r = el.getBoundingClientRect();
        return r.width ? { x: r.left - s.left - 4, y: r.top - s.top - 4, w: r.width + 8, h: r.height + 8 } : null;
      };
      const docked = getComputedStyle(dockEl).display !== "contents";
      const play = box.querySelector(".g3-play");
      if (docked) {
        const d = dockEl.getBoundingClientRect();
        PAD = { l: d.right - s.left + 10, r: 12, t: 12, b: 12 };
        OBST = [rel(play), rel(chipsEl), rel(camBoxEl), rel(hintEl)].filter(Boolean);
      } else {
        const fl = chipsEl.getBoundingClientRect();
        const cb = camBoxEl.getBoundingClientRect();
        PAD = { l: 6, r: 6, t: fl.bottom - s.top + 6, b: s.bottom - cb.top + 6 };
        OBST = [rel(chipsEl), rel(camBoxEl), rel(play)].filter(Boolean);
      }
      if (!storyEl.hidden) {
        const p = storyEl.getBoundingClientRect();
        if (docked) PAD.r = s.right - p.left + 10;
        else PAD.b = Math.max(PAD.b, s.bottom - p.top + 6);
        OBST.push(rel(storyEl));
      }
      camera.setViewOffset(size.w, size.h, -(PAD.l - PAD.r) / 2, -(PAD.t - PAD.b) / 2, size.w, size.h);
    }
    /* Each view lists the points that must be on screen, with room (in pixels) for the names
       drawn beside them. The camera distance is then found by trying distances. */
    const P = (x, y, z, m = {}) => ({ v: new Vector3(x, y, z), t: m.t || 0, b: m.b || 0, s: m.s || 0 });
    const rimPts = (y, n = 16) => Array.from({ length: n }, (_, i) => {
      const p = polar((i / n) * 360, FLOOR_R, y);
      return P(p.x, p.y, p.z, { s: 8 });
    });
    const plaquePt = (b) => {
      const r = REC.get(b);
      return P(r.p.x, r.p.y, r.p.z, { b: 56, s: 120 });
    };
    const tierPts = (b) => {
      const pts = [...rimPts(TIERS[b].y), plaquePt(b)];
      REC.forEach((r) => {
        if (r.tier === b && r.role !== "floor") pts.push(P(r.anchor.x, r.anchor.y, r.anchor.z, { t: r.role === "rung" ? 14 : 34, s: r.role === "rung" ? 0 : 40 }));
      });
      return pts;
    };
    const crownPt = () => P(0, CROWN_Y + 1.2, 0, { t: 50, s: 120 });
    const VIEWS = {
      whole: { y: 2.2, el: 10, pts: () => [crownPt(), ...BR.flatMap((b) => [...rimPts(TIERS[b].y, 12), plaquePt(b)]), ...[...REC.values()].filter((r) => r.role === "rung").map((r) => P(r.anchor.x, r.anchor.y, r.anchor.z, { t: 14 }))] },
      core: { y: 10.6, el: 20, pts: () => [crownPt(), ...Array.from({ length: 12 }, (_, i) => {
        const p = polar(i * 30, CHECK_R, CHECK_Y);
        return P(p.x, p.y, p.z, { t: 34, b: 40, s: 70 });
      })] },
      union: { y: 7.6, el: 26, pts: () => tierPts("union") },
      state: { y: 2.9, el: 34, pts: () => tierPts("state") },
      district: { y: -1.5, el: 36, pts: () => tierPts("district") },
      local: { y: -5.7, el: 36, pts: () => tierPts("local") }
    };
    const pv = new Vector3();
    function fits(target, d, el, az, pts) {
      camera.position.copy(camPos(target, d, el, az));
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const L = PAD.l + 4;
      const R = size.w - PAD.r - 4;
      const Tp = PAD.t + 4;
      const B = size.h - PAD.b - 4;
      const bb = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      let ok = true;
      for (const p of pts) {
        pv.copy(p.v).project(camera);
        if (pv.z > 1) return { ok: false, bb };
        const x = ((pv.x + 1) / 2) * size.w;
        const y = ((1 - pv.y) / 2) * size.h;
        bb.x0 = Math.min(bb.x0, x - p.s);
        bb.x1 = Math.max(bb.x1, x + p.s);
        bb.y0 = Math.min(bb.y0, y - p.t);
        bb.y1 = Math.max(bb.y1, y + p.b);
      }
      if (bb.x0 < L || bb.x1 > R || bb.y0 < Tp || bb.y1 > B) ok = false;
      return { ok, bb };
    }
    function viewFor(key) {
      const v = VIEWS[key] || VIEWS.whole;
      let pts = v.pts();
      /* Phones: a level may be cropped at the sides; the reader can turn the model */
      if (narrow() && key !== "whole" && key !== "core") pts = pts.filter((p) => Math.abs(p.v.x) < 6.4 || p.b);
      const savedPos = camera.position.clone();
      const savedQ = camera.quaternion.clone();
      const target = new Vector3(0, v.y, 0);
      let d = 30;
      for (let pass = 0; pass < 3; pass++) {
        let lo = 3;
        let hi = 200;
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          if (fits(target, mid, v.el, 0, pts).ok) hi = mid;
          else lo = mid;
        }
        d = hi;
        /* Centre the content in the free space, then fit again */
        const { bb } = fits(target, d, v.el, 0, pts);
        const midY = (bb.y0 + bb.y1) / 2;
        const wantY = (PAD.t + size.h - PAD.b) / 2;
        const pxPerUnit = size.h / (2 * d * Math.tan(rad(camera.fov / 2)));
        target.y += (wantY - midY) / pxPerUnit;
      }
      camera.position.copy(savedPos);
      camera.quaternion.copy(savedQ);
      camera.updateMatrixWorld();
      return { target, pos: camPos(target, d, v.el, 0) };
    }

    let flight = null;
    function flyTo(target, pos, ms = 900) {
      if (reduce() || ms <= 0) {
        flight = null;
        controls.target.copy(target);
        camera.position.copy(pos);
        controls.update();
        dirty();
        return;
      }
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to = new THREE.Spherical().setFromVector3(pos.clone().sub(target));
      let dTheta = to.theta - from.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      flight = { t0: performance.now(), ms, ft: controls.target.clone(), tt: target.clone(), from, to, dTheta };
      dirty();
    }
    function stepFlight(now) {
      if (!flight) return false;
      const k = clamp((now - flight.t0) / flight.ms, 0, 1);
      const e = ease(k);
      const f = flight;
      controls.target.lerpVectors(f.ft, f.tt, e);
      sph.set(f.from.radius + (f.to.radius - f.from.radius) * e, f.from.phi + (f.to.phi - f.from.phi) * e, f.from.theta + f.dTheta * e);
      camera.position.setFromSpherical(sph).add(controls.target);
      if (k >= 1) flight = null;
      return true;
    }
    const nodeTarget = (id) => {
      const r = REC.get(id);
      if (!r) return new Vector3();
      if (r.role === "floor") return new Vector3(0, TIERS[id].y, 0);
      return v3(r.p);
    };
    function zoomTo(id, dist) {
      const r = REC.get(id);
      if (!r) return;
      if (r.role === "floor") {
        focusTier(id);
        return;
      }
      const t = nodeTarget(id);
      const d = dist || (narrow() ? 12 : 10);
      flyTo(t, camPos(t, d, r.role === "rung" ? 10 : 20, r.a * 0.85), 1000);
    }

    function inComfort(id) {
      const r = REC.get(id);
      if (!r) return true;
      const p = r.anchor.clone().project(camera);
      return p.z < 1 && Math.abs(p.x) < 0.8 && Math.abs(p.y) < 0.8;
    }

    function setChips() {
      let on = null;
      chipsEl.querySelectorAll("[data-g3-focus]").forEach((b) => {
        const is = b.dataset.g3Focus === S.focus;
        b.setAttribute("aria-pressed", String(is));
        if (is) on = b;
      });
      /* On phones the chips scroll sideways: keep the chosen one in sight */
      const row = on && on.parentElement;
      if (row && row.scrollWidth > row.clientWidth + 1) {
        const a = on.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        const left = row.scrollLeft + (a.left - r.left) - (row.clientWidth - a.width) / 2;
        row.scrollTo({ left: Math.max(0, left), behavior: reduce() ? "auto" : "smooth" });
      }
    }
    function focusTier(key, ms = 1000) {
      S.focus = VIEWS[key] ? key : "whole";
      setChips();
      const v = viewFor(S.focus);
      flyTo(v.target, v.pos, ms);
      paint();
    }

    /* Gentle sway until the reader touches the model */
    let sway = { on: false, last: 0, t0: 0 };
    const startSway = () => {
      if (reduce() || S.interacted) return;
      sway = { on: true, last: 0, t0: performance.now() };
      dirty();
    };
    function stopSway() {
      S.interacted = true;
      sway.on = false;
      if (hintEl) hintEl.classList.add("is-done");
    }
    function stepSway(now) {
      if (!sway.on || flight) return false;
      const want = 0.2 * Math.sin(((now - sway.t0) / 26000) * Math.PI * 2);
      const d = want - sway.last;
      sway.last = want;
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(UP, d);
      camera.position.copy(controls.target).add(off);
      return true;
    }

    /* ---------- Selecting ---------- */
    function select(id, { fly = "ifNeeded" } = {}) {
      if (!REC.get(id)) return;
      const sr = REC.get(id);
      if (S.focus !== "whole" && !story.on && isGhost(id)) {
        S.focus = sr.tier;
        setChips();
        if (fly === "ifNeeded") fly = "tier";
      }
      S.selected = id;
      const n = byId.get(id);
      pathSet = new Set([...ancestors(n).map((a) => a.id), id]);
      roving(id);
      const r = REC.get(id);
      if (r.mesh) {
        selRing.visible = true;
        selRing.position.copy(r.mesh.position);
        selRing.scale.setScalar(r.scale);
        selPulse = performance.now();
      } else selRing.visible = false;
      paint();
      renderIns();
      if (fly === "node") zoomTo(id);
      else if (fly === "tier") focusTier(S.focus);
      else if (fly === "ifNeeded" && !inComfort(id)) {
        if (r.role === "floor") focusTier(id);
        else zoomTo(id, narrow() ? 15 : 13);
      }
    }
    let selPulse = 0;
    function stepPulse(now) {
      if (!selRing.visible) return false;
      const k = (now - selPulse) / 1400;
      const r = REC.get(S.selected);
      const s = r ? r.scale : 1;
      if (k >= 1) {
        selRing.scale.setScalar(s);
        return false;
      }
      selRing.scale.setScalar(s * (1 + 0.35 * Math.sin(k * Math.PI)));
      return true;
    }

    function roving(id) {
      REC.forEach((r) => {
        if (r.el) r.el.tabIndex = r.id === id ? 0 : -1;
      });
    }

    function openFull(id, from) {
      UI.openSheet(id, from || labelOf(id));
    }

    /* ---------- The side panel ---------- */
    const icon = (n) => `<span class="gt-ico gt-ico--${n.kind}" aria-hidden="true">${ICON(n)}</span>`;
    function introHtml() {
      return `
        <p class="g3-ins__k">Explore the model</p>
        <h3 class="g3-ins__h" tabindex="-1">Select any office</h3>
        <p class="g3-ins__short">Each shape is an office or body. Select one to see what it does, how it is chosen and who it answers to. Select it again for the full details.</p>
        <ol class="g3-ins__steps">
          <li><strong>Start at the top:</strong> the Constitution, and the courts, the CAG and the Election Commission that check every level.</li>
          <li><strong>Go down the floors:</strong> Union, State, District, Local.</li>
          <li><strong>Watch a scheme travel</strong> from a decision in Delhi to a health centre near you.</li>
        </ol>
        <p class="g3-ins__acts"><button type="button" class="gt-btn gt-btn--primary" data-g3-story><span aria-hidden="true">▶</span> How a scheme reaches people</button></p>`;
    }
    function renderIns() {
      const had = insEl.contains(document.activeElement);
      fillIns();
      if (had) {
        const h = insEl.querySelector(".g3-ins__h");
        if (h) h.focus({ preventScroll: true });
      }
    }
    function fillIns() {
      if (!S.selected) {
        insEl.innerHTML = introHtml();
        return;
      }
      const n = byId.get(S.selected);
      const K = T.KINDS[n.kind] || T.KINDS.group;
      const st = UI.store().status[n.id];
      const path = ancestors(n);
      const level = T.LEVELS[n.level];
      const ks = kids(n.id);
      const i = ORDER.indexOf(n);
      const prev = ORDER[i - 1];
      const next = ORDER[i + 1];
      insEl.innerHTML = `
        ${path.length ? `<nav class="g3-path" aria-label="Where this sits">${path.map((a) => `<button type="button" class="g3-link" data-g3-sel="${a.id}">${esc(name3(a))}</button>`).join('<span aria-hidden="true">›</span>')}</nav>` : `<p class="g3-ins__k">The framework</p>`}
        <h3 class="g3-ins__h" tabindex="-1">${icon(n)} ${esc(n.title)}</h3>
        <p class="gt-badges"><span class="gt-badge gt-badge--${n.kind}">${esc(K.label)}</span>${level ? `<span class="gt-badge gt-badge--level">${esc(level.label)}</span>` : ""}${n.varies ? `<span class="gt-badge gt-badge--varies">${esc(UI.variesBadge(n))}</span>` : ""}${st ? `<span class="gt-badge gt-badge--st gt-badge--${st}">${STATUS[st].icon} ${STATUS[st].label}</span>` : ""}</p>
        <p class="g3-ins__short">${esc(n.short)}</p>
        <dl class="g3-facts">
          ${n.chosen ? `<div><dt>How it is chosen</dt><dd>${esc(n.chosen)}</dd></div>` : ""}
          ${n.answers ? `<div><dt>Accountable to</dt><dd>${esc(n.answers)}</dd></div>` : ""}
        </dl>
        <p class="g3-ins__acts">
          <button type="button" class="gt-btn gt-btn--primary" data-g3-open="${n.id}" aria-haspopup="dialog">Full details</button>
          <button type="button" class="gt-btn" data-g3-zoom="${n.id}">Zoom to it</button>
        </p>
        ${ks.length ? `<div class="g3-ins__kids"><h4>${n.ladder ? "Typical levels, senior first" : "Parts of this"}</h4><p class="g3-chiprow">${ks.map((k) => `<button type="button" class="g3-mini" data-g3-sel="${k.id}">${icon(k)}${esc(name3(k))}</button>`).join("")}</p></div>` : ""}
        <p class="g3-ins__nav">${prev ? `<button type="button" class="g3-link" data-g3-sel="${prev.id}"><span aria-hidden="true">←</span> <span class="gt-sr">Previous: </span>${esc(name3(prev))}</button>` : "<span></span>"}${next ? `<button type="button" class="g3-link" data-g3-sel="${next.id}"><span class="gt-sr">Next: </span>${esc(name3(next))} <span aria-hidden="true">→</span></button>` : ""}</p>`;
    }

    /* ---------- Label placement (no overlaps) ---------- */
    const tmp = new Vector3();
    const camDir = new Vector3();
    function priority(r) {
      /* During the story only the offices of the current step and the floor signs are named */
      if (story.on) return storyHi.has(r.id) ? 0 : r.role === "crown" || r.role === "floor" ? 2 : 9;
      if (r.id === S.selected || r.id === S.hovered || r.id === S.focused || storyHi.has(r.id)) return 0;
      if (S.focus !== "whole" && isGhost(r.id)) return 9;
      /* While searching, the matches are named before anything else */
      if (S.view.filtering && S.view.hit.has(r.id)) return r.role === "crown" || r.role === "floor" ? 2 : 1;
      if (r.role === "crown" || r.role === "floor") return S.view.filtering ? 2 : 1;
      if (r.role === "checks") return S.focus === "whole" || S.focus === "core" ? 1 : 9;
      if (isDim(r.id)) return 9;
      if (S.view.filtering) return 2;
      if (S.focus !== "whole") {
        if (S.focus === "core") return r.tier === "core" ? 3 : 9;
        if (r.tier !== S.focus) return 9;
        return r.role === "l1" ? 3 : 4;
      }
      if (r.role === "l1" || r.role === "check") return 3;
      return r.dist < 17 ? 4 : 9;
    }
    function placeLabels() {
      const W = size.w;
      const H = size.h;
      camera.getWorldDirection(camDir);
      const cand = [];
      REC.forEach((r) => {
        if (!r.el) return;
        tmp.copy(r.anchor).project(camera);
        r.dist = camera.position.distanceTo(r.anchor);
        r.sx = ((tmp.x + 1) / 2) * W;
        r.sy = ((1 - tmp.y) / 2) * H;
        r.off = tmp.z > 1 || tmp.z < -1 || r.sx < -30 || r.sx > W + 30 || r.sy < -30 || r.sy > H + 30;
        r.pr = r.off ? 9 : priority(r);
        if (r.pr < 9) cand.push(r);
      });
      cand.sort((a, b) => a.pr - b.pr || (b.shown ? 1 : 0) - (a.shown ? 1 : 0) || a.dist - b.dist);
      const placed = OBST.slice();
      /* Keep names off the travelling dot, so the reader can follow it */
      if (story.on) {
        tmp.copy(orb.position).project(camera);
        placed.push({ x: ((tmp.x + 1) / 2) * W - 36, y: ((1 - tmp.y) / 2) * H - 36, w: 72, h: 72 });
      }
      const on = new Set();
      for (const r of cand) {
        let x;
        let y;
        let align = r.align;
        if (align === "side") {
          tmp.set(0, r.anchor.y, 0).project(camera);
          const spineX = ((tmp.x + 1) / 2) * W;
          const out = r.sx >= spineX ? "right" : "left";
          const fitsOut = out === "right" ? r.sx + 16 + r.w < W - PAD.r : r.sx - 16 - r.w > PAD.l;
          align = fitsOut ? out : out === "right" ? "left" : "right";
        }
        const at = (al) =>
          al === "below" ? [r.sx - r.w / 2, r.sy + 6] : al === "left" ? [r.sx - r.w - 16, r.sy - r.h / 2] : al === "right" ? [r.sx + 16, r.sy - r.h / 2] : [r.sx - r.w / 2, r.sy - r.h - 6];
        const pad = 3;
        const clash = (px, py) => placed.some((p) => px < p.x + p.w + pad && px + r.w + pad > p.x && py < p.y + p.h + pad && py + r.h + pad > p.y);
        const inside = (px, py) => px >= 2 && py >= 2 && px + r.w <= W - 2 && py + r.h <= H - 2;
        /* The preferred side first; side labels may then try the other side, above or below */
        const tries = r.align === "side" ? [align, align === "left" ? "right" : "left", "above", "below"] : r.align === "above" ? ["above", "below", "right", "left"] : [align];
        let found = false;
        for (const al of tries) {
          [x, y] = at(al);
          if (r.pr === 0) {
            x = clamp(x, 4, W - r.w - 4);
            y = clamp(y, 4, H - r.h - 4);
            found = true;
            break;
          }
          if (inside(x, y) && !clash(x, y)) {
            found = true;
            break;
          }
        }
        if (!found) continue;
        placed.push({ x, y, w: r.w, h: r.h });
        on.add(r.id);
        r.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        /* Offices on the far side of the pillar fade a little */
        const far = r.tier !== "core" && r.role !== "floor" && tmp.copy(r.anchor).setY(0).dot(camDir.clone().setY(0).normalize()) > 1.2;
        r.el.classList.toggle("is-far", far && r.pr > 0);
      }
      REC.forEach((r) => {
        if (!r.el) return;
        const show = on.has(r.id);
        if (show !== r.shown) {
          r.shown = show;
          r.el.classList.toggle("is-on", show);
        }
      });
    }

    /* ---------- Size, visibility and the render loop ---------- */
    function resize() {
      const w = Math.max(1, canvasHost.clientWidth);
      const h = Math.max(1, canvasHost.clientHeight);
      if (w === size.w && h === size.h) return;
      const first = size.w === 1;
      size.w = w;
      size.h = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      measurePads();
      camera.updateProjectionMatrix();
      if (!first && !flight && !story.on && !S.interacted) focusTier(S.focus, 0);
      measureSoon();
      dirty();
    }
    let isDirty = true;
    function dirty() {
      isDirty = true;
      wake();
    }
    let raf = 0;
    function running() {
      return S.active && S.visible && !document.hidden;
    }
    function wake() {
      if (!raf && running()) raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      raf = 0;
      if (!running()) return;
      let moving = false;
      moving = stepFlight(now) || moving;
      moving = stepSway(now) || moving;
      moving = stepStory(now) || moving;
      moving = stepPulse(now) || moving;
      if (S.needPick) {
        S.needPick = false;
        setHover(pickAt(), "gl");
      }
      const changed = controls.update();
      if (changed || moving || isDirty) {
        isDirty = false;
        renderer.render(scene, camera);
        placeLabels();
        raf = requestAnimationFrame(loop);
      } else {
        /* Nothing moving: sleep until the next change */
        raf = 0;
      }
    }
    controls.addEventListener("change", dirty);
    controls.addEventListener("start", () => {
      flight = null;
      stopSway();
    });

    new ResizeObserver(resize).observe(canvasHost);
    new IntersectionObserver(
      (es) => {
        S.visible = es.some((e) => e.isIntersecting);
        dirty();
      },
      { rootMargin: "120px" }
    ).observe(stageEl);
    document.addEventListener("visibilitychange", dirty);
    new MutationObserver(() => {
      applyTheme();
      measureSoon();
    }).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });

    /* ---------- Pointer on the model ---------- */
    const ray = new THREE.Raycaster();
    const ndc = new Vector2();
    let down = null;
    const setNdc = (e) => {
      const b = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    };
    function pickAt() {
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(pick, false);
      for (const h of hits) {
        if (h.object.userData.id) return h.object.userData.id;
      }
      return null;
    }
    let hoverFrom = null;
    function setHover(id, from) {
      if (from === "gl" && hoverFrom === "label") return;
      if (id === S.hovered) return;
      S.hovered = id;
      hoverFrom = id ? from : null;
      canvas.style.cursor = id ? "pointer" : "grab";
      paint();
    }
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      setNdc(e);
      S.needPick = true;
      dirty();
    });
    canvas.addEventListener("pointerleave", () => setHover(null, "gl"));
    canvas.addEventListener("pointerdown", (e) => {
      down = { x: e.clientX, y: e.clientY };
      S.engaged = true;
      controls.enableZoom = true;
      stopSway();
    });
    canvas.addEventListener("pointerup", (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      setNdc(e);
      const id = pickAt();
      if (!id) return;
      if (id === S.selected) openFull(id);
      else select(id);
    });
    canvas.addEventListener("pointercancel", () => {
      down = null;
    });
    stageEl.addEventListener("pointerleave", () => {
      S.engaged = false;
    });
    /* The mouse wheel scrolls the page, unless the reader is working in the model or holds Ctrl */
    let toastTimer = 0;
    function toast(text) {
      if (!toastEl) return;
      toastEl.textContent = text;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.hidden = true;
      }, 1600);
    }
    stageEl.addEventListener(
      "wheel",
      (e) => {
        controls.enableZoom = S.engaged || e.ctrlKey;
        if (controls.enableZoom) stopSway();
        else if (e.target === canvas) toast("To zoom, click the model first or hold Ctrl while you scroll");
      },
      { capture: true, passive: true }
    );

    /* ---------- Labels: mouse, touch and keyboard ---------- */
    let labelDown = null;
    labelsEl.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el) return;
      labelDown = { id: el.dataset.id, was: S.selected === el.dataset.id };
      stopSway();
    });
    labelsEl.addEventListener("pointerover", (e) => {
      const el = e.target.closest(".g3-lb");
      if (el && e.pointerType !== "touch") setHover(el.dataset.id, "label");
    });
    labelsEl.addEventListener("pointerout", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      if (hoverFrom === "label") {
        hoverFrom = null;
        setHover(null, "label");
      }
    });
    labelsEl.addEventListener("click", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el) return;
      const id = el.dataset.id;
      const was = labelDown ? labelDown.was : S.selected === id;
      labelDown = null;
      if (was) openFull(id, el);
      else select(id);
    });
    labelsEl.addEventListener("focusin", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el) return;
      S.focused = el.dataset.id;
      stopSway();
      if (!labelDown && S.selected !== el.dataset.id) select(el.dataset.id);
      else paint();
    });
    labelsEl.addEventListener("focusout", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el) return;
      if (S.focused === el.dataset.id) S.focused = null;
      paint();
    });
    labelsEl.addEventListener("keydown", (e) => {
      const el = e.target.closest(".g3-lb");
      if (!el || e.altKey || e.ctrlKey || e.metaKey) return;
      const id = el.dataset.id;
      const n = byId.get(id);
      const i = ORDER.indexOf(n);
      let to = null;
      switch (e.key) {
        case "ArrowDown":
          to = ORDER[i + 1];
          break;
        case "ArrowUp":
          to = ORDER[i - 1];
          break;
        case "ArrowRight":
          to = kids(id)[0];
          break;
        case "ArrowLeft":
          to = n.parent ? byId.get(n.parent) : null;
          break;
        case "Home":
          to = ORDER[0];
          break;
        case "End":
          to = ORDER[ORDER.length - 1];
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          openFull(id, el);
          return;
        case "+":
        case "=":
          e.preventDefault();
          zoomBy(0.8);
          return;
        case "-":
          e.preventDefault();
          zoomBy(1.25);
          return;
        default:
          return;
      }
      e.preventDefault();
      if (!to) return;
      select(to.id);
      const t = labelOf(to.id);
      if (t) t.focus({ preventScroll: true });
    });

    /* ---------- Buttons on and beside the model ---------- */
    function orbitBy(deg) {
      stopSway();
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(UP, rad(deg));
      flyTo(controls.target.clone(), controls.target.clone().add(off), 450);
    }
    function zoomBy(f) {
      stopSway();
      const off = camera.position.clone().sub(controls.target);
      const d = clamp(off.length() * f, controls.minDistance, controls.maxDistance);
      flyTo(controls.target.clone(), controls.target.clone().add(off.setLength(d)), 350);
    }
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-g3-focus],[data-g3-cam],[data-g3-sel],[data-g3-open],[data-g3-zoom],[data-g3-story-prev],[data-g3-story-next],[data-g3-story-play],[data-g3-story-close]");
      if (!t) return;
      const d = t.dataset;
      stopSway();
      if (d.g3Focus) focusTier(d.g3Focus);
      else if (d.g3Cam) {
        if (d.g3Cam === "left") orbitBy(-25);
        else if (d.g3Cam === "right") orbitBy(25);
        else if (d.g3Cam === "in") zoomBy(0.78);
        else if (d.g3Cam === "out") zoomBy(1.28);
        else if (d.g3Cam === "reset") focusTier("whole");
      } else if (d.g3Sel) {
        if (story.on) storyPause();
        select(d.g3Sel);
      } else if (d.g3Open) openFull(d.g3Open, t);
      else if (d.g3Zoom) zoomTo(d.g3Zoom);
      else if ("g3StoryPrev" in d) storyGo(story.i - 1, true);
      else if ("g3StoryNext" in d) storyGo(story.i + 1, true);
      else if ("g3StoryPlay" in d) {
        if (story.playing) storyPause();
        else if (story.i >= STEPS.length - 1) storyStart();
        else {
          story.playing = true;
          story.t0 = performance.now();
          paintStoryCtrls();
          dirty();
        }
      } else if ("g3StoryClose" in d) storyClose();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && story.on && !(document.getElementById("gtSheet") || {}).open) {
        e.preventDefault();
        storyClose();
      }
    });

    /* ---------- How a scheme reaches people ---------- */
    const STEPS = T.FLOW.steps;
    const story = { on: false, i: 0, playing: false, phase: "dwell", t0: 0, curve: null, tube: null, tubes: [], travel: 1500 };
    const dwellMs = (i) => clamp(2600 + STEPS[i].text.length * 28, 3800, 8000);
    function stepAt(i) {
      const s = STEPS[i];
      const people = !s.nodes.length || /^citizen/i.test(s.title);
      if (people) return { pos: PEOPLE_POS.clone(), ids: s.nodes, a: 0 };
      const r = REC.get(s.nodes[0]);
      const p = v3(r.p);
      p.y += r.role === "floor" ? 0.9 : 0.75 * r.scale + 0.25;
      return { pos: p, ids: s.nodes, a: r.a };
    }
    function storyBuild() {
      if (storyEl.dataset.built) return;
      storyEl.dataset.built = "1";
      storyEl.innerHTML = `
        <div class="g3-story__bar">
          <p class="g3-story__k" data-g3-story-k></p>
          <ol class="g3-story__dots" aria-hidden="true">${STEPS.map(() => "<li></li>").join("")}</ol>
          <button type="button" class="g3-ib g3-ib--sm" data-g3-story-close aria-label="Close the scheme journey"><span aria-hidden="true">✕</span></button>
        </div>
        <div class="g3-story__body" data-g3-story-body aria-live="polite"></div>
        <div class="g3-story__ctl">
          <button type="button" class="gt-btn" data-g3-story-prev><span aria-hidden="true">◀</span> Back</button>
          <button type="button" class="gt-btn gt-btn--primary" data-g3-story-play></button>
          <button type="button" class="gt-btn" data-g3-story-next>Next <span aria-hidden="true">▶</span></button>
        </div>
        <p class="g3-story__note">${esc(T.FLOW.note)}</p>`;
    }
    function paintStoryCtrls() {
      const play = storyEl.querySelector("[data-g3-story-play]");
      const last = story.i >= STEPS.length - 1;
      if (play) play.innerHTML = story.playing ? `<span aria-hidden="true">❚❚</span> Pause` : last ? `<span aria-hidden="true">↻</span> Play again` : `<span aria-hidden="true">▶</span> Play`;
      const prev = storyEl.querySelector("[data-g3-story-prev]");
      const next = storyEl.querySelector("[data-g3-story-next]");
      if (prev) prev.setAttribute("aria-disabled", String(story.i <= 0));
      if (next) next.setAttribute("aria-disabled", String(last));
    }
    function storyCaption(i) {
      const s = STEPS[i];
      storyEl.querySelector("[data-g3-story-k]").textContent = `Step ${i + 1} of ${STEPS.length}`;
      storyEl.querySelectorAll(".g3-story__dots li").forEach((li, j) => {
        li.className = j < i ? "is-done" : j === i ? "is-now" : "";
      });
      storyEl.querySelector("[data-g3-story-body]").innerHTML = `
        <h3 class="g3-story__h">${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        ${s.nodes.length ? `<p class="g3-story__who"><span>Who:</span> ${s.nodes.map((id) => `<button type="button" class="g3-mini" data-g3-sel="${id}">${icon(byId.get(id))}${esc(name3(byId.get(id)))}</button>`).join("")}</p>` : ""}`;
      paintStoryCtrls();
    }
    function storyStart() {
      stopSway();
      storyBuild();
      S.focus = "whole";
      setChips();
      story.on = true;
      story.tubes.forEach((m) => {
        scene.remove(m);
        m.geometry.dispose();
      });
      story.tubes = [];
      PEOPLE.visible = true;
      orb.visible = true;
      orb.position.copy(PEOPLE_POS);
      storyEl.hidden = false;
      box.classList.add("is-story");
      measurePads();
      story.playing = !reduce();
      storyGo(0, false);
      const first = storyEl.querySelector("[data-g3-story-play]");
      if (first) first.focus({ preventScroll: true });
    }
    function storyPause() {
      story.playing = false;
      paintStoryCtrls();
    }
    function storyGo(i, byHand) {
      if (i < 0 || i >= STEPS.length) return;
      if (byHand && story.playing && reduce()) story.playing = false;
      const from = orb.position.clone();
      const A = stepAt(i);
      story.i = i;
      storyHi = new Set(A.ids);
      paint();
      storyCaption(i);
      measurePads();
      const now = performance.now();
      if (from.distanceTo(A.pos) < 0.05 || reduce()) {
        orb.position.copy(A.pos);
        story.phase = "dwell";
        story.t0 = now;
      } else {
        const mid = from.clone().lerp(A.pos, 0.5);
        const out = new Vector3(mid.x, 0, mid.z);
        if (out.length() < 0.5) out.set(0, 0, 1);
        out.setLength(2.6);
        const ctrl = mid.add(out).add(new Vector3(0, 1.4, 0));
        story.curve = new THREE.QuadraticBezierCurve3(from, ctrl, A.pos.clone());
        const tube = new THREE.Mesh(new THREE.TubeGeometry(story.curve, 64, 0.05, 8, false), MAT.trail);
        tube.geometry.setDrawRange(0, 0);
        scene.add(tube);
        story.tubes.push(tube);
        story.tube = tube;
        story.phase = "travel";
        story.t0 = now;
      }
      const t = A.pos.clone();
      t.y -= 0.4;
      const dist = narrow() ? 34 : 27;
      flyTo(t, camPos(t, dist, 16, A.a * 0.5), reduce() ? 0 : story.travel);
    }
    function stepStory(now) {
      if (!story.on) return false;
      if (story.phase === "travel") {
        const k = clamp((now - story.t0) / story.travel, 0, 1);
        const e = ease(k);
        orb.position.copy(story.curve.getPoint(e));
        story.tube.geometry.setDrawRange(0, Math.floor(e * 64) * 8 * 6);
        if (k >= 1) {
          story.phase = "dwell";
          story.t0 = now;
        }
      } else if (story.playing && now - story.t0 > dwellMs(story.i)) {
        if (story.i < STEPS.length - 1) storyGo(story.i + 1, false);
        else storyPause();
      }
      const s = 1.6 + 0.2 * Math.sin(now / 280);
      orbGlow.scale.set(s, s, 1);
      return true;
    }
    function storyClose() {
      story.on = false;
      story.playing = false;
      storyHi = new Set();
      story.tubes.forEach((m) => {
        scene.remove(m);
        m.geometry.dispose();
      });
      story.tubes = [];
      orb.visible = false;
      PEOPLE.visible = false;
      storyEl.hidden = true;
      box.classList.remove("is-story");
      measurePads();
      paint();
      focusTier(S.focus);
      const b = box.querySelector(".g3-play");
      if (b) b.focus({ preventScroll: true });
    }

    /* ---------- Filters, search and study status from the list view ---------- */
    document.addEventListener("gt-render", () => {
      S.view = UI.compute();
      if (UI.ui.level !== S.lastLevel) {
        S.lastLevel = UI.ui.level;
        if (S.active) focusTier(UI.ui.level === "all" ? "whole" : UI.ui.level);
      }
      paint();
      paintStatus();
      if (S.selected) renderIns();
      /* A search that only finds offices on one level turns the model to that level */
      const q = UI.ui.q.trim();
      if (q !== S.lastQ) {
        S.lastQ = q;
        clearTimeout(S.qTimer);
        S.qTimer = setTimeout(() => {
          if (!S.active || story.on || UI.ui.level !== "all") return;
          const offices = [...S.view.hit].map((id) => REC.get(id)).filter((r) => r && r.role !== "floor" && r.role !== "crown");
          const tiers = new Set(offices.map((r) => r.tier));
          if (q && tiers.size === 1) {
            S.autoTier = true;
            focusTier([...tiers][0]);
          } else if (S.autoTier && S.focus !== "whole") {
            S.autoTier = false;
            focusTier("whole");
          }
        }, 650);
      }
    });

    /* ---------- Start ---------- */
    applyTheme();
    paintStatus();
    paint();
    renderIns();
    setChips();
    if (hintEl) hintEl.textContent = touchy() ? "Swipe sideways to turn · Pinch to zoom · Tap a shape" : "Drag to turn · Right-drag to move · Ctrl + scroll to zoom · Click a shape";
    resize();
    const whole = viewFor("whole");
    if (reduce()) flyTo(whole.target, whole.pos, 0);
    else {
      controls.target.copy(whole.target);
      camera.position.copy(camPos(whole.target, whole.pos.distanceTo(whole.target) * 1.45, 34, -40));
      controls.update();
      flyTo(whole.target, whole.pos, 1900);
      setTimeout(startSway, 2000);
    }
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => {
        measure();
        measurePads();
        if (!S.interacted && !flight) focusTier(S.focus, 0);
      });
    measure();
    if (msgEl) msgEl.hidden = true;
    S.built = true;
    box.classList.add("is-ready");

    api = {
      wake: () => {
        if (S.active) {
          resize();
          dirty();
        }
      },
      storyStart,
      reveal: (id) => {
        if (!REC.get(id)) return;
        select(id, { fly: "node" });
        const el = labelOf(id);
        if (el) {
          stageEl.scrollIntoView({ block: "center", behavior: reduce() ? "auto" : "smooth" });
          el.focus({ preventScroll: true });
        }
      }
    };
    window.DD_G3 = {
      ready: true,
      reveal: api.reveal,
      active: () => S.active && S.built,
      /* For testing: where each name is drawn */
      labels: () => [...REC.values()].filter((r) => r.el).map((r) => ({ id: r.id, pr: r.pr, x: Math.round(r.sx), y: Math.round(r.sy), w: r.w, h: r.h, on: r.shown, off: r.off })),
      camera: () => ({ d: camera.position.distanceTo(controls.target), t: controls.target.toArray().map((x) => +x.toFixed(2)), pad: PAD })
    };

    /* A link such as how-india-is-governed.html#role=dm selects that office */
    const deep = location.hash.match(/^#role=([\w-]+)$/);
    if (deep && REC.get(deep[1])) select(deep[1], { fly: "node" });
    dirty();
  }
}
