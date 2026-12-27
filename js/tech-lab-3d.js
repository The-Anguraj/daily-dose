/* ==========================================================================
   Daily Dose — AI & Tech Lab 3D models (js/tech-lab-3d.js), three.js
   Fills each [data-scene] on ai-tech-lab.html:
     chatbot, internet, code  step stories: a glowing packet travels between
                              3D stations; Back / Play / Next or pick a step
     phone                    a phone you can open up; pick a part to read it
   The step list and text beside each model work without 3D too, so the
   lesson still works where WebGL is missing. A model renders only while it
   is on screen. Uses the site's three.js bundle (vendor/three).
   ========================================================================== */

const L = window.DD_TECH_LAB;
const V = "20261229a";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (_) {
    return false;
  }
}

let THREE_P = null;
const loadThree = () => (THREE_P ||= import(new URL(`../vendor/three/three-gov.min.js?v=${V}`, import.meta.url).href));

/* ---------- Panel markup (works without 3D) ---------- */
function buildPanel(mount, id) {
  const S = L.SCENES[id];
  const isPhone = id === "phone";
  const items = isPhone ? S.parts : S.steps;
  mount.innerHTML = `
    <div class="tl-3d" data-3d="${id}">
      <div class="tl-3d__stage">
        <div class="tl-3d__canvas" aria-hidden="true"></div>
        <p class="tl-3d__loading" role="status">Loading the 3D model…</p>
        <div class="tl-3d__tools">
          ${isPhone ? '<button type="button" class="tl-btn tl-btn--ghost" data-3d-explode aria-pressed="false">Open the phone</button>' : ""}
          <button type="button" class="tl-btn tl-btn--ghost" data-3d-reset>Reset view</button>
        </div>
      </div>
      <div class="tl-3d__side">
        <h3 class="tl-3d__title">${esc(S.title)}</h3>
        <ol class="tl-3d__steps" aria-label="${isPhone ? "Parts" : "Steps"}">
          ${items.map((s, i) => `<li><button type="button" data-3d-step="${i}" aria-pressed="${i === 0}"><span class="tl-3d__n" style="--c:${s.color}">${isPhone ? "◆" : i + 1}</span>${esc(s.label)}</button></li>`).join("")}
        </ol>
        <div class="tl-3d__text" aria-live="polite"></div>
        ${isPhone ? "" : `<div class="tl-row">
          <button type="button" class="tl-btn" data-3d-prev>← Back</button>
          <button type="button" class="tl-btn tl-btn--primary" data-3d-play aria-pressed="false">▶ Play</button>
          <button type="button" class="tl-btn" data-3d-next>Next →</button>
        </div>`}
      </div>
    </div>`;
  return { root: mount.firstElementChild, items, isPhone };
}

/* ---------- Text label sprite ---------- */
function labelSprite(T, text, color) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const font = "600 44px Inter, system-ui, sans-serif";
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 48;
  c.width = w;
  c.height = 84;
  ctx.font = font;
  const dark = isDark();
  ctx.fillStyle = dark ? "rgba(17,24,39,0.88)" : "rgba(255,255,255,0.94)";
  const r = 20;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(2, 2, w - 4, 80, r) : ctx.rect(2, 2, w - 4, 80);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = dark ? "#f9fafb" : "#111827";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 24, 44);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const h = 0.34;
  sp.scale.set((h * w) / 84, h, 1);
  sp.renderOrder = 10;
  return sp;
}

/* ---------- Station shapes ---------- */
function station(T, kind, color) {
  const g = new T.Group();
  const mat = new T.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.15, emissive: new T.Color(color), emissiveIntensity: 0.05 });
  const soft = new T.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.6, metalness: 0.05 });
  const add = (geo, m = mat, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  const RB = (w, h, d, r = 0.06) => new T.RoundedBoxGeometry(w, h, d, 3, r);
  switch (kind) {
    case "cubes":
      for (let i = 0; i < 5; i++) add(RB(0.22, 0.22, 0.22, 0.04), mat, -0.5 + i * 0.25, 0.12 + (i % 2) * 0.12, 0);
      break;
    case "grid":
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(RB(0.18, 0.12, 0.18, 0.03), (r + c) % 2 ? mat : soft, -0.33 + c * 0.22, 0.06 + r * 0.16, 0);
      break;
    case "stack":
      for (let i = 0; i < 4; i++) add(RB(0.95, 0.1, 0.6, 0.04), mat, 0, 0.08 + i * 0.18, 0).material = i % 2 ? soft : mat;
      break;
    case "bars":
      [0.7, 0.18, 0.12, 0.08, 0.05].forEach((h, i) => add(RB(0.14, h + 0.05, 0.14, 0.03), i ? soft : mat, -0.36 + i * 0.18, (h + 0.05) / 2, 0));
      break;
    case "phone":
      add(RB(0.42, 0.8, 0.07, 0.07), new T.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4 }), 0, 0.42, 0);
      add(RB(0.36, 0.66, 0.02, 0.04), mat, 0, 0.43, 0.04);
      break;
    case "tower":
      add(new T.CylinderGeometry(0.04, 0.09, 1.0, 10), soft, 0, 0.5, 0);
      add(new T.ConeGeometry(0.14, 0.2, 12), mat, 0, 1.08, 0);
      [0.78, 0.92].forEach((y) => add(new T.TorusGeometry(0.16, 0.012, 8, 32), mat, 0, y, 0).rotation.x = Math.PI / 2);
      break;
    case "tube":
      add(new T.CylinderGeometry(0.12, 0.12, 1.0, 20), mat, 0, 0.16, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 3; i++) add(new T.TorusGeometry(0.13, 0.02, 8, 24), soft, -0.32 + i * 0.32, 0.16, 0).rotation.y = Math.PI / 2;
      break;
    case "chip":
      add(RB(0.62, 0.1, 0.62, 0.03), new T.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 }), 0, 0.08, 0);
      add(RB(0.34, 0.04, 0.34, 0.02), mat, 0, 0.15, 0);
      for (let i = 0; i < 5; i++) {
        add(RB(0.05, 0.03, 0.12, 0.01), soft, -0.24 + i * 0.12, 0.04, 0.36);
        add(RB(0.05, 0.03, 0.12, 0.01), soft, -0.24 + i * 0.12, 0.04, -0.36);
      }
      break;
    default:
      add(RB(0.9, 0.55, 0.5), mat, 0, 0.3, 0);
  }
  g.userData.mat = mat;
  return g;
}

/* ---------- One model ---------- */
async function startScene(ctrl) {
  const T = await loadThree();
  const { root, items, isPhone, id } = ctrl;
  const host = root.querySelector(".tl-3d__canvas");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  host.append(renderer.domElement);

  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.add(new T.HemisphereLight(0xffffff, 0x8b8fa8, 0.8));
  const sun = new T.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 6, 4);
  scene.add(sun);

  const camera = new T.PerspectiveCamera(42, 1, 0.1, 100);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reduced;
  controls.enablePan = false;
  controls.minDistance = 2.2;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.49;

  /* Floor */
  const floor = new T.Mesh(new T.CircleGeometry(isPhone ? 3 : 6, 64), new T.MeshStandardMaterial({ color: isDark() ? 0x1e1b4b : 0xede9fe, roughness: 0.9, transparent: true, opacity: 0.7 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const nodes = [];
  const labels = [];
  let packet = null;
  let curve = null;
  let exploded = false;
  let phoneBody = null;
  const home = isPhone ? new T.Vector3(1.3, 2.3, 5.6) : new T.Vector3(0, 3.6, 7.4);
  let userMoved = false;
  let follow = false;
  /* Fit the whole model in view for this screen's shape */
  const fitHome = () => {
    const tanH = Math.tan((camera.fov * Math.PI) / 360);
    if (isPhone) {
      const d = Math.max(5.2, 2.2 / tanH, 1.4 / (tanH * camera.aspect));
      home.set(d * 0.24, 1.6 + d * 0.12, d);
    } else {
      /* Narrow screens: show about three stations and follow the active one */
      follow = camera.aspect < 1.25;
      const half = follow ? 2.3 : (items.length * 1.55) / 2 + 1.1;
      const d = Math.max(follow ? 4.2 : 6, (half / (tanH * camera.aspect)) * (follow ? 0.92 : 1.05));
      const base = follow ? controls.target : homeTarget;
      home.set(base.x, base.y - 0.4 + d * 0.46, base.z + d * 0.9);
    }
    if (!userMoved) camera.position.copy(home);
  };
  const homeTarget = isPhone ? new T.Vector3(0, 1.6, 0) : new T.Vector3(0, 0.4, 0);

  if (isPhone) {
    const g = new T.Group();
    g.position.y = 1.6;
    scene.add(g);
    phoneBody = new T.Mesh(new T.RoundedBoxGeometry(1.7, 3.3, 0.26, 4, 0.18), new T.MeshStandardMaterial({ color: 0x374151, roughness: 0.35, metalness: 0.4, transparent: true, opacity: 0.92 }));
    g.add(phoneBody);
    items.forEach((p) => {
      const mat = new T.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.2, emissive: new T.Color(p.color), emissiveIntensity: 0.05, transparent: p.id === "screen", opacity: p.id === "screen" ? 0.75 : 1 });
      const mesh = new T.Mesh(new T.RoundedBoxGeometry(...p.size, 2, Math.min(...p.size) * 0.3), mat);
      mesh.position.set(...p.pos);
      mesh.userData = { base: new T.Vector3(...p.pos), out: new T.Vector3(p.pos[0] * 1.35, p.pos[1] * 1.05, p.id === "screen" ? 0.9 : -0.55 - Math.abs(p.pos[1]) * 0.08), mat, i: nodes.length };
      g.add(mesh);
      nodes.push(mesh);
      const lab = labelSprite(T, p.label, p.color);
      lab.visible = false;
      g.add(lab);
      labels.push(lab);
    });
  } else {
    const n = items.length;
    const pts = items.map((s, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x = (t - 0.5) * (n * 1.55);
      const z = Math.sin(t * Math.PI) * -1.6 + 0.6;
      return new T.Vector3(x, 0, z);
    });
    items.forEach((s, i) => {
      const g = station(T, s.shape, s.color);
      g.position.copy(pts[i]);
      g.userData.i = i;
      scene.add(g);
      nodes.push(g);
      const pad = new T.Mesh(new T.CylinderGeometry(0.62, 0.66, 0.06, 40), new T.MeshStandardMaterial({ color: isDark() ? 0x312e81 : 0xffffff, roughness: 0.7 }));
      pad.position.copy(pts[i]);
      pad.position.y = 0.01;
      scene.add(pad);
      const lab = labelSprite(T, `${i + 1}. ${s.label}`, s.color);
      lab.position.copy(pts[i]).add(new T.Vector3(0, s.shape === "tower" ? 1.55 : 1.2, 0));
      scene.add(lab);
      labels.push(lab);
    });
    curve = new T.CatmullRomCurve3(pts.map((p) => p.clone().setY(0.18)));
    const tube = new T.Mesh(new T.TubeGeometry(curve, 160, 0.025, 8, false), new T.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.4, emissive: 0x7c3aed, emissiveIntensity: 0.25 }));
    scene.add(tube);
    packet = new T.Mesh(new T.SphereGeometry(0.11, 24, 16), new T.MeshBasicMaterial({ color: 0xfbbf24 }));
    const halo = new T.Mesh(new T.SphereGeometry(0.2, 24, 16), new T.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.35, depthWrite: false }));
    packet.add(halo);
    scene.add(packet);
  }

  camera.position.copy(home);
  controls.target.copy(homeTarget);
  controls.update();

  /* State and animation */
  let cur = 0;
  let packetT = 0;
  let packetGoal = 0;
  const focus = new T.Vector3().copy(homeTarget);
  let running = false;
  let raf = 0;
  let dirty = true;

  function select(i) {
    cur = i;
    nodes.forEach((g, k) => {
      const on = k === i;
      const mat = g.userData.mat;
      if (mat) mat.emissiveIntensity = on ? 0.45 : 0.05;
      if (!isPhone) g.scale.setScalar(on ? 1.15 : 1);
    });
    if (isPhone) {
      labels.forEach((l, k) => {
        l.visible = k === i;
        if (k === i) {
          const p = nodes[k].position;
          l.position.set(p.x, p.y + 0.45, p.z + 0.3);
        }
      });
      const wp = new T.Vector3();
      nodes[i].getWorldPosition(wp);
      focus.copy(wp).lerp(homeTarget, 0.5);
    } else {
      packetGoal = items.length === 1 ? 0 : i / (items.length - 1);
      if (reduced) packetT = packetGoal;
      focus.copy(nodes[i].position).setY(0.4).lerp(homeTarget, follow ? 0 : 1);
    }
    if (reduced) {
      camera.position.add(focus.clone().sub(controls.target));
      controls.target.copy(focus);
    }
    dirty = true;
  }
  ctrl.select = select;
  ctrl.explode = (on) => {
    exploded = on;
    if (phoneBody) phoneBody.material.opacity = on ? 0.35 : 0.92;
    nodes.forEach((m) => { if (m.userData.mat.transparent) m.userData.mat.opacity = on ? 0.4 : 0.75; });
    dirty = true;
    if (reduced) nodes.forEach((m) => m.position.copy(on ? m.userData.out : m.userData.base));
  };
  ctrl.reset = () => {
    userMoved = false;
    if (!follow) {
      focus.copy(homeTarget);
      controls.target.copy(homeTarget);
    } else controls.target.copy(focus);
    fitHome();
    camera.position.copy(home);
    controls.update();
    dirty = true;
  };
  ctrl.relabel = () => {
    labels.forEach((l, k) => {
      const s = items[k];
      const fresh = labelSprite(T, isPhone ? s.label : `${k + 1}. ${s.label}`, s.color);
      l.material.map.dispose();
      l.material.map = fresh.material.map;
      l.scale.copy(fresh.scale);
      l.material.needsUpdate = true;
    });
    floor.material.color.set(isDark() ? 0x1e1b4b : 0xede9fe);
    dirty = true;
  };

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitHome();
    dirty = true;
  };
  new ResizeObserver(resize).observe(host);
  resize();
  controls.addEventListener("change", () => { dirty = true; });
  controls.addEventListener("start", () => { userMoved = true; });

  const tick = (time) => {
    raf = requestAnimationFrame(tick);
    let moving = false;
    if (!reduced) {
      if (!isPhone && Math.abs(packetT - packetGoal) > 0.0005) {
        packetT += (packetGoal - packetT) * 0.06;
        moving = true;
      }
      if (controls.target.distanceTo(focus) > 0.002) {
        const before = controls.target.clone();
        controls.target.lerp(focus, 0.06);
        camera.position.add(controls.target.clone().sub(before));
        moving = true;
      }
      if (isPhone) {
        nodes.forEach((m) => {
          const goal = exploded ? m.userData.out : m.userData.base;
          if (m.position.distanceTo(goal) > 0.002) {
            m.position.lerp(goal, 0.09);
            moving = true;
          }
        });
        const lab = labels[cur];
        if (lab?.visible) {
          const p = nodes[cur].position;
          lab.position.set(p.x, p.y + 0.45, p.z + 0.3);
        }
      }
      if (packet) {
        const s = 1 + Math.sin(time / 260) * 0.12;
        packet.children[0].scale.setScalar(s);
        moving = true;
      }
    }
    if (packet && curve) packet.position.copy(curve.getPointAt(Math.min(1, Math.max(0, packetT))));
    if (controls.update() || moving || dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
  };
  ctrl.run = (on) => {
    if (on === running) return;
    running = on;
    if (on) raf = requestAnimationFrame(tick);
    else cancelAnimationFrame(raf);
  };

  /* Click a station or part */
  const ray = new T.Raycaster();
  const v2 = new T.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    const hit = ray.intersectObjects(nodes, true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && o.userData.i === undefined) o = o.parent;
    if (o) ctrl.pick(o.userData.i);
  });
  renderer.domElement.style.cursor = "grab";

  select(0);
  root.querySelector(".tl-3d__loading").remove();
  root.classList.add("is-3d");
  ctrl.ready = true;
  ctrl.run(ctrl.visible);
}

/* ---------- Wire each model ---------- */
const controllers = [];
function setup(mount) {
  const id = mount.dataset.scene;
  if (!L?.SCENES?.[id]) return;
  const { root, items, isPhone } = buildPanel(mount, id);
  const ctrl = { root, items, isPhone, id, visible: false, ready: false, starting: false, select: null };
  const textBox = root.querySelector(".tl-3d__text");
  let cur = 0;
  let timer = 0;
  ctrl.pick = (i) => {
    cur = (i + items.length) % items.length;
    root.querySelectorAll("[data-3d-step]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset["3dStep"]) === cur)));
    const s = items[cur];
    textBox.innerHTML = `<p class="tl-3d__now" style="--c:${s.color}">${isPhone ? "" : `Step ${cur + 1} of ${items.length} · `}${esc(s.label)}</p><p>${esc(s.text)}</p>`;
    ctrl.select?.(cur);
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    const p = root.querySelector("[data-3d-play]");
    if (p) {
      p.setAttribute("aria-pressed", "false");
      p.textContent = "▶ Play";
    }
  };
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset["3dStep"] !== undefined) {
      stop();
      ctrl.pick(Number(t.dataset["3dStep"]));
    } else if (t.hasAttribute("data-3d-next")) {
      stop();
      ctrl.pick(cur + 1);
    } else if (t.hasAttribute("data-3d-prev")) {
      stop();
      ctrl.pick(cur - 1);
    } else if (t.hasAttribute("data-3d-play")) {
      if (timer) return stop();
      t.setAttribute("aria-pressed", "true");
      t.textContent = "❚❚ Pause";
      if (cur === items.length - 1) ctrl.pick(0);
      timer = setInterval(() => {
        if (cur >= items.length - 1) return stop();
        ctrl.pick(cur + 1);
      }, 3600);
    } else if (t.hasAttribute("data-3d-reset")) ctrl.reset?.();
    else if (t.hasAttribute("data-3d-explode")) {
      const on = t.getAttribute("aria-pressed") !== "true";
      t.setAttribute("aria-pressed", String(on));
      t.textContent = on ? "Close the phone" : "Open the phone";
      ctrl.explode?.(on);
    }
  });
  ctrl.pick(0);
  controllers.push(ctrl);

  if (!hasWebGL()) {
    root.querySelector(".tl-3d__loading").textContent = "3D isn't available in this browser. The steps beside still explain everything.";
    root.classList.add("no-3d");
    return;
  }
  const io = new IntersectionObserver((entries) => {
    const vis = entries.some((en) => en.isIntersecting);
    ctrl.visible = vis;
    if (vis && !ctrl.ready && !ctrl.starting) {
      ctrl.starting = true;
      startScene(ctrl).then(() => { if (ctrl.isPhone) ctrl.pick(cur); else ctrl.select?.(cur); }).catch((err) => {
        console.error(err);
        const l = root.querySelector(".tl-3d__loading");
        if (l) l.textContent = "The 3D model couldn't load. The steps beside still explain everything.";
        root.classList.add("no-3d");
      });
    }
    if (ctrl.ready) ctrl.run(vis);
  }, { rootMargin: "120px" });
  io.observe(root.querySelector(".tl-3d__stage"));
}

document.querySelectorAll("[data-scene]").forEach(setup);
document.addEventListener("tl-theme", () => controllers.forEach((c) => c.ready && c.relabel?.()));
