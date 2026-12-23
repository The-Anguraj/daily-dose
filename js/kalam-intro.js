/* ==========================================================================
   Daily Dose — Education opening: Dr. A.P.J. Abdul Kalam (js/kalam-intro.js)
   A 5-second interactive 3D crowd mosaic: about 8,500 tiny people stream in
   across a tilted 3D ground plane and assemble into his portrait while one
   of his quotes is revealed (a different one each time, in rotation).

     Move mouse / drag finger  -> tilts the 3D view, people step away from it
     Click / tap               -> the crowd bursts apart and re-forms
     Hold pointer down         -> pauses the 5s countdown
     Skip button / Esc         -> closes straight away

   Raw WebGL (no libraries). The portrait comes from the site's own
   crowd-mosaic artwork, stored as a colour grid in js/kalam-intro-data.js.
   Without WebGL a quote card is shown; reduced-motion users get a still
   portrait with no fly-in. Started by js/app.js via window.DD_KALAM_INTRO.
   ========================================================================== */

(() => {
  "use strict";

  const DURATION_MS = 5000;   // whole intro, including the fade out
  const LEAVE_MS = 560;       // fade-out part at the end
  const QUOTE_KEY = "dd-kalam-intro-quote-v2";
  const CELL = 8;             // world units per portrait cell (= source pixels)
  const SPRITE = 1.55;        // sprite size relative to a cell (room for the shadow)
  const FOV = (38 * Math.PI) / 180;
  const FACE = { x: 39, y: 188 };   // approx. centre of the face, world units
  const STRAYS = 340;               // people wandering around the portrait
  const STRIDE = 14;                // floats per person in the vertex buffer

  /* One quote per opening, in rotation. Keep additions short: the whole
     intro lasts five seconds. */
  const QUOTES = [
    "If you want to shine like a sun, first burn like a sun.",
    "You have to dream before your dreams can come true.",
    "Man needs his difficulties because they are necessary to enjoy success.",
    "Great dreams of great dreamers are always transcended.",
    "Total commitment is the common denominator among all successful men and women.",
    "Through difficulties and problems God gives us the opportunity to grow."
  ];

  const STRAY_COLORS = [
    [0.16, 0.21, 0.34], [0.46, 0.33, 0.15], [0.76, 0.54, 0.17], [0.27, 0.27, 0.3],
    [0.52, 0.17, 0.21], [0.82, 0.79, 0.74], [0.17, 0.29, 0.4], [0.34, 0.22, 0.15]
  ];

  const VS = `
    precision highp float;
    attribute vec3 aStart;
    attribute vec3 aTarget;
    attribute vec3 aColor;
    attribute vec4 aSeed;   // x: delay, y: phase, z: random, w: size
    attribute float aKind;  // 0 = portrait person, 1 = wanderer
    uniform mat4 uMVP;
    uniform float uT;
    uniform float uTime;
    uniform float uBurst;
    uniform vec2 uMouse;
    uniform float uMouseOn;
    uniform float uAspect;
    uniform float uPointScale;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vEps;
    void main() {
      float p = clamp((uT - 0.1 - aSeed.x * 1.05) / 1.55, 0.0, 1.0);
      float e = 1.0 - pow(1.0 - p, 3.0);
      vec3 pos = mix(aStart, aTarget, e);
      pos.z += sin(p * 3.14159) * (40.0 + aSeed.z * 240.0);
      float ph = aSeed.y * 6.28318;
      pos.y += sin(uTime * 4.2 + ph * 3.0) * 0.8 * e;
      pos.x += aKind * sin(uTime * 0.55 + ph) * 16.0;
      pos.y += aKind * cos(uTime * 0.42 + ph * 1.7) * 11.0;
      float r2 = fract(aSeed.y * 13.137 + aSeed.z * 7.31);
      vec3 dir = normalize(vec3(cos(ph), sin(ph), aSeed.z * 1.6 - 0.3));
      pos += dir * uBurst * (90.0 + r2 * 330.0);
      vec4 clip = uMVP * vec4(pos, 1.0);
      float w = max(clip.w, 1.0);
      vec2 ndc = clip.xy / w;
      vec2 dv = (ndc - uMouse) * vec2(uAspect, 1.0);
      float dist = length(dv);
      float push = uMouseOn * (1.0 - smoothstep(0.0, 0.24, dist)) * 0.07;
      ndc += (dv / max(dist, 0.0001)) * push / vec2(uAspect, 1.0);
      gl_Position = vec4(ndc * clip.w, clip.z, clip.w);
      float size = uPointScale * aSeed.w / w;
      gl_PointSize = size;
      vColor = aColor;
      vAlpha = clamp(uT * 2.5, 0.0, 1.0);
      vEps = 1.3 / max(size, 1.0);
    }`;

  const FS = `
    precision mediump float;
    uniform float uPass;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vEps;
    float box(vec2 p, vec2 b, float r) {
      vec2 d = abs(p) - b + r;
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
    }
    float figure(vec2 q, float eps) {
      float head = length(q - vec2(0.40, 0.17)) - 0.13;
      float torso = box(q - vec2(0.40, 0.47), vec2(0.21, 0.16), 0.08);
      float legs = box(q - vec2(0.40, 0.73), vec2(0.13, 0.13), 0.03);
      return 1.0 - smoothstep(-eps, eps, min(head, min(torso, legs)));
    }
    void main() {
      vec2 q = gl_PointCoord;
      if (uPass < 0.5) {
        vec2 s = q - vec2(0.15, 0.08);
        s.x -= (q.y - 0.3) * 0.22;
        float m = figure(s, vEps * 3.0);
        if (m < 0.02) discard;
        gl_FragColor = vec4(0.30, 0.20, 0.12, m * 0.2 * vAlpha);
      } else {
        float m = figure(q, vEps);
        if (m < 0.02) discard;
        float hm = 1.0 - smoothstep(0.29, 0.33, q.y);
        gl_FragColor = vec4(mix(vColor, vColor * 0.72, hm), m * vAlpha);
      }
    }`;

  let active = null;
  let parsed = null;
  let waitTimer = 0;

  /* app.js can open the Education tab while the page is still loading, before
     the site-wide trending intro has started; wait for DOMContentLoaded so the
     two intros never play on top of each other. */
  let pageReady = document.readyState === "complete";
  if (!pageReady) {
    const ready = () => { pageReady = true; };
    document.addEventListener("DOMContentLoaded", ready, { once: true });
    window.addEventListener("load", ready, { once: true });
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rad = (d) => (d * Math.PI) / 180;
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function pickQuote() {
    let i = 0;
    try { i = Number(localStorage.getItem(QUOTE_KEY) || "0") || 0; } catch (_) {}
    i = ((i % QUOTES.length) + QUOTES.length) % QUOTES.length;
    try { localStorage.setItem(QUOTE_KEY, String((i + 1) % QUOTES.length)); } catch (_) {}
    return QUOTES[i];
  }

  /* ---------- Portrait data -> vertex buffer ---------- */

  function parsePortrait() {
    if (parsed) return parsed;
    const P = window.DD_KALAM_PORTRAIT;
    if (!P || !P.d) return null;
    const pts = [];
    const occ = new Uint8Array(P.w * P.h);
    let gx = 0;
    let gy = 0;
    for (let i = 0; i < P.d.length; ) {
      if (P.d[i] === ".") {
        i += 1;
      } else {
        let r = parseInt(P.d[i], 16) / 15;
        let g = parseInt(P.d[i + 1], 16) / 15;
        let b = parseInt(P.d[i + 2], 16) / 15;
        /* keep highlights (cheeks, white hair) a touch darker than the paper so they never read as holes */
        const lum = 0.3 * r + 0.59 * g + 0.11 * b;
        if (lum > 0.78) {
          const k = 0.78 / lum;
          r *= k; g *= k; b *= k;
        }
        pts.push(gx, gy, r, g, b);
        occ[gy * P.w + gx] = 1;
        i += 3;
      }
      if (++gx >= P.w) { gx = 0; gy++; }
    }
    parsed = { w: P.w, h: P.h, pts, occ };
    return parsed;
  }

  /* Depth of each person: a soft dome for the head and a lower one for the
     shoulders. Smooth fall-off (no steep edges) so the mosaic never tears
     apart when the view is tilted. */
  function relief(x, y, lum) {
    const dome = (r) => (r >= 1 ? 0 : 1 - r * r * (3 - 2 * r));
    const head = dome(Math.hypot(x - FACE.x, y - FACE.y + 10) / 340) * 130;
    const body = dome(Math.hypot(x / 680, (y + 470) / 560)) * 70;
    return Math.max(head, body) + (lum - 0.45) * 18 + (Math.random() - 0.5) * 5;
  }

  function startFor(tx, ty) {
    const ang = Math.atan2(ty - FACE.y * 0.4, tx - FACE.x) + (Math.random() - 0.5) * 1.2;
    const dist = 700 + Math.random() * 1400;
    return [
      clamp(tx + Math.cos(ang) * dist, -2300, 2300),
      clamp(ty + Math.sin(ang) * dist, -1250, 1750),
      (Math.random() - 0.3) * 520
    ];
  }

  function buildBuffer(P) {
    const n = P.pts.length / 5;
    const buf = new Float32Array((n + STRAYS) * STRIDE);
    const maxR = Math.hypot((P.w * CELL) / 2, (P.h * CELL) / 2);
    let o = 0;
    const put = (s, tx, ty, tz, r, g, b, delay, size, kind) => {
      buf[o++] = s[0]; buf[o++] = s[1]; buf[o++] = s[2];
      buf[o++] = tx; buf[o++] = ty; buf[o++] = tz;
      buf[o++] = r; buf[o++] = g; buf[o++] = b;
      buf[o++] = delay; buf[o++] = Math.random(); buf[o++] = Math.random(); buf[o++] = size;
      buf[o++] = kind;
    };

    for (let i = 0; i < n; i++) {
      const k = i * 5;
      const tx = (P.pts[k] - P.w / 2 + 0.5) * CELL;
      const ty = -(P.pts[k + 1] - P.h / 2 + 0.5) * CELL;
      const r = P.pts[k + 2], g = P.pts[k + 3], b = P.pts[k + 4];
      const lum = 0.3 * r + 0.59 * g + 0.11 * b;
      const delay = clamp(0.5 * Math.random() + 0.5 * (Math.hypot(tx - FACE.x, ty - FACE.y) / maxR), 0, 1);
      put(startFor(tx, ty), tx, ty, relief(tx, ty, lum), r, g, b, delay, 0.92 + Math.random() * 0.16, 0);
    }

    let added = 0;
    let guard = 0;
    while (added < STRAYS && guard++ < 40000) {
      const gx = Math.floor(Math.random() * P.w);
      const gy = Math.floor(Math.random() * P.h);
      if (P.occ[gy * P.w + gx]) continue;
      const tx = (gx - P.w / 2 + Math.random()) * CELL;
      const ty = -(gy - P.h / 2 + Math.random()) * CELL;
      const d = Math.hypot(tx / 780, (ty + 60) / 520);
      if (d > 1.2 || Math.random() > 1.25 - d) continue;
      const c = STRAY_COLORS[Math.floor(Math.random() * STRAY_COLORS.length)];
      put(startFor(tx, ty), tx, ty, Math.random() * 6, c[0], c[1], c[2], 0.35 + Math.random() * 0.65, 1 + Math.random() * 0.12, 1);
      added++;
    }
    return { data: buf.subarray(0, o), count: o / STRIDE };
  }

  /* ---------- Tiny matrix helpers (column-major) ---------- */

  function perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  }

  function lookAt(e, c, up) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
    let l = Math.hypot(zx, zy, zz);
    zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    l = Math.hypot(xx, xy, xz);
    xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1
    ]);
  }

  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  /* Where the camera sits so the portrait fits beside (wide) or above (narrow) the quote */
  function framing(w, h) {
    const aspect = w / h;
    const t = Math.tan(FOV / 2);
    const PH = 990;
    const PW = 1140;
    if (aspect > 1.25) {
      const dist = Math.max(PH / 2 / t, PW / (0.6 * 2 * t * aspect));
      return { dist, tx: 20 - 0.12 * (2 * dist * t * aspect), ty: 0 };
    }
    const dist = Math.max(PH / (0.62 * 2 * t), PW / (0.96 * 2 * t * aspect));
    return { dist, tx: 20, ty: -0.12 * (2 * dist * t) };
  }

  /* ---------- WebGL ---------- */

  /* Starts compiling the shaders. Where the browser supports it
     (KHR_parallel_shader_compile) this runs in the background, so a slow GPU
     never freezes the page; tick() waits for it and then calls finishGL().
     Software-emulated WebGL is refused (failIfMajorPerformanceCaveat): it
     freezes the page for seconds and animates poorly, so those visitors get
     the quote card instead. */
  function createGL(canvas, allowSoftware) {
    const opts = {
      alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false,
      powerPreference: "high-performance", failIfMajorPerformanceCaveat: !allowSoftware
    };
    let gl = null;
    try { gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts); } catch (_) {}
    if (!gl) return null;
    gl.clearColor(0.965, 0.937, 0.902, 1);   // paper colour, never a black flash
    gl.clear(gl.COLOR_BUFFER_BIT);

    const ext = gl.getExtension("KHR_parallel_shader_compile");
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VS);
    const fs = shader(gl.FRAGMENT_SHADER, FS);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    return { gl, prog, vs, fs, ext, ready: false, buffer: null, u: null, count: 0 };
  }

  const compiled = (g) => !g.ext || g.gl.getProgramParameter(g.prog, g.ext.COMPLETION_STATUS_KHR);

  /* Uploads the people once the shaders are compiled; false if they failed */
  function finishGL(g, particles) {
    const { gl, prog } = g;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[kalam-intro] shaders:", gl.getShaderInfoLog(g.vs), gl.getShaderInfoLog(g.fs), gl.getProgramInfoLog(prog));
      return false;
    }
    gl.useProgram(prog);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, particles.data, gl.STATIC_DRAW);
    const bytes = STRIDE * 4;
    [["aStart", 3, 0], ["aTarget", 3, 3], ["aColor", 3, 6], ["aSeed", 4, 9], ["aKind", 1, 13]].forEach(([name, size, off]) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, bytes, off * 4);
    });

    const u = {};
    ["uMVP", "uT", "uTime", "uBurst", "uMouse", "uMouseOn", "uAspect", "uPointScale", "uPass"].forEach((name) => {
      u[name] = gl.getUniformLocation(prog, name);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.965, 0.937, 0.902, 1);
    Object.assign(g, { buffer, u, count: particles.count, ready: true });
    return true;
  }

  /* ---------- Overlay ---------- */

  function onEducationPage() {
    const c = document.getElementById("sectionPageContainer");
    return /^#section\/education/.test(location.hash) && Boolean(c && !c.hidden);
  }

  /* opts.allowSoftwareGL: also animate on software-emulated WebGL (used by tests) */
  function play(opts = {}) {
    if (active) return;
    clearTimeout(waitTimer);
    /* Wait for the page to finish loading, then let the trending intro finish first */
    if (!pageReady || document.getElementById("ddTrendingIntro")) {
      waitTimer = setTimeout(() => { if (onEducationPage()) play(opts); }, pageReady ? 300 : 60);
      return;
    }
    open(opts || {});
  }

  function useFallback(s) {
    s.glx = null;
    s.el.classList.add("is-fallback");
    s.canvas.hidden = true;
  }

  function open(opts) {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia?.("(pointer: coarse)").matches;
    const quote = pickQuote();
    const words = quote.split(/\s+/);

    const el = document.createElement("div");
    el.className = "kalam-intro";
    el.id = "ddKalamIntro";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Education Hub intro: a quote by Dr. A.P.J. Abdul Kalam");
    el.style.setProperty("--cap-delay", `${480 + words.length * 62 + 320}ms`);
    el.innerHTML = `
      <canvas class="kalam-intro__canvas" aria-hidden="true"></canvas>
      <div class="kalam-intro__veil" aria-hidden="true"></div>
      <div class="kalam-intro__top">
        <img class="kalam-intro__logo" src="assets/images/daily-dose-logo.png" alt="Daily Dose" />
        <span class="kalam-intro__tag">Education Hub</span>
        <button type="button" class="kalam-intro__skip">Skip ›</button>
      </div>
      <figure class="kalam-intro__quote">
        <span class="kalam-intro__kicker"><span aria-hidden="true">●</span> Today's spark</span>
        <blockquote><p>${words.map((w, i) => `<span class="w" style="--i:${i}">${escapeHtml(w)}</span>`).join(" ")}</p></blockquote>
        <figcaption>— Dr. A.P.J. Abdul Kalam<small>Missile Man of India · 11th President of India</small></figcaption>
      </figure>
      <div class="kalam-intro__foot">
        <span class="kalam-intro__hint">${coarse ? "Drag to tilt · Tap to scatter · Hold to pause" : "Move to tilt · Click to scatter · Hold to pause"}</span>
        <span class="kalam-intro__count" aria-hidden="true">Opening in 5s</span>
      </div>
      <div class="kalam-intro__progress" aria-hidden="true"><span></span></div>
    `;

    const s = {
      el,
      reduced,
      canvas: el.querySelector(".kalam-intro__canvas"),
      countEl: el.querySelector(".kalam-intro__count"),
      barEl: el.querySelector(".kalam-intro__progress span"),
      glx: null,
      frame: null,
      t0: 0,
      last: 0,
      elapsed: 0,
      held: false,
      leaving: false,
      leaveStart: 0,
      burstAt: -1,
      raf: 0,
      ptr: { x: 0, y: 0, on: 0 },
      sm: { x: 0, y: 0, on: 0 },
      down: null,
      prevFocus: document.activeElement,
      cleanup: []
    };
    active = s;

    document.body.appendChild(el);
    document.documentElement.classList.add("kalam-intro-open");

    /* The WebGL context is created in tick(), once the overlay has been painted */
    s.portrait = parsePortrait();
    s.allowSoftwareGL = Boolean(opts.allowSoftwareGL);
    if (!s.portrait) useFallback(s);
    if (reduced) el.classList.add("is-reduced");

    const listen = (target, type, fn, opt) => {
      target.addEventListener(type, fn, opt);
      s.cleanup.push(() => target.removeEventListener(type, fn, opt));
    };

    const toNdc = (e) => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2];
    listen(el, "pointermove", (e) => {
      const [x, y] = toNdc(e);
      s.ptr.x = x; s.ptr.y = y; s.ptr.on = 1;
    });
    listen(el, "pointerleave", () => { s.ptr.on = 0; });
    listen(el, "pointerdown", (e) => {
      if (e.target.closest(".kalam-intro__skip")) return;
      const [x, y] = toNdc(e);
      s.ptr.x = x; s.ptr.y = y; s.ptr.on = 1;
      s.held = true;
      s.down = { x: e.clientX, y: e.clientY, t: performance.now() };
      el.classList.add("is-holding");
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const release = (e) => {
      if (!s.down) return;
      const moved = Math.hypot(e.clientX - s.down.x, e.clientY - s.down.y);
      if (e.type === "pointerup" && moved < 8 && performance.now() - s.down.t < 450 && !s.reduced) {
        s.burstAt = performance.now();
      }
      s.down = null;
      s.held = false;
      el.classList.remove("is-holding");
      if (e.pointerType !== "mouse") s.ptr.on = 0;
    };
    listen(el, "pointerup", release);
    listen(el, "pointercancel", release);
    listen(el.querySelector(".kalam-intro__skip"), "click", () => close());
    listen(document, "keydown", (e) => {
      if (e.key === "Escape") close();
      /* Keep keyboard focus on the Skip button while the page is covered */
      else if (e.key === "Tab") {
        e.preventDefault();
        el.querySelector(".kalam-intro__skip").focus({ preventScroll: true });
      }
    }, true);
    listen(window, "hashchange", () => close(true));
    listen(window, "resize", () => resize(s), { passive: true });

    resize(s);
    void el.offsetWidth;
    el.classList.add("is-on");
    el.querySelector(".kalam-intro__skip").focus({ preventScroll: true });

    s.raf = requestAnimationFrame((now) => {
      s.t0 = now;
      s.last = now;
      tick(now);
    });
  }

  function resize(s) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    s.frame = framing(w, h);
    if (!s.glx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    s.canvas.width = Math.max(1, Math.floor(w * dpr));
    s.canvas.height = Math.max(1, Math.floor(h * dpr));
    s.glx.gl.viewport(0, 0, s.canvas.width, s.canvas.height);
  }

  function tick(now) {
    const s = active;
    if (!s) return;
    const rawDt = Math.max(0, (now - s.last) / 1000);
    const dt = Math.min(0.05, rawDt);   // for smoothing
    s.last = now;
    s.frames = (s.frames || 0) + 1;

    /* Create the WebGL context only after the overlay has been painted once:
       on some machines that takes a moment, and the quote should already be
       on screen rather than the page looking frozen. */
    if (s.frames === 2 && s.portrait && !s.el.classList.contains("is-fallback")) {
      s.glx = createGL(s.canvas, s.allowSoftwareGL);
      if (s.glx) {
        s.particles = buildBuffer(s.portrait);
        resize(s);
      } else {
        useFallback(s);
      }
    }

    /* Shaders still compiling in the background: keep the paper colour showing.
       The crowd's fly-in starts from the first frame it can be drawn. */
    if (s.glx && !s.glx.ready) {
      if (compiled(s.glx)) {
        if (finishGL(s.glx, s.particles)) s.t0 = now;
        else useFallback(s);
      } else {
        s.glx.gl.clear(s.glx.gl.COLOR_BUFFER_BIT);
      }
    }
    const t = (now - s.t0) / 1000;

    /* Countdown follows real time even on slow devices; the cap only stops a
       long pause (e.g. a background tab) from skipping the intro entirely. */
    if (!s.held && !s.leaving) s.elapsed += Math.min(0.25, rawDt) * 1000;
    if (!s.leaving && s.elapsed >= DURATION_MS - LEAVE_MS) {
      s.leaving = true;
      s.leaveStart = now;
      s.el.classList.add("is-leaving");
    }
    if (s.leaving && now - s.leaveStart >= LEAVE_MS) {
      finish();
      return;
    }

    const left = Math.max(0, Math.ceil((DURATION_MS - s.elapsed) / 1000));
    s.countEl.textContent = s.held ? "Paused · let go to continue" : left > 0 ? `Opening in ${left}s` : "Opening…";
    s.barEl.style.transform = `scaleX(${clamp(s.elapsed / DURATION_MS, 0, 1)})`;

    if (s.glx && s.glx.ready) draw(s, t, dt, now);
    s.raf = requestAnimationFrame(tick);
  }

  function draw(s, t, dt, now) {
    const { gl, u, count } = s.glx;
    const F = s.frame;
    const k = s.reduced ? 1 : easeInOut(clamp(t / 2.9, 0, 1));

    const f = 1 - Math.exp(-dt * 7);
    s.sm.x += (s.ptr.x - s.sm.x) * f;
    s.sm.y += (s.ptr.y - s.sm.y) * f;
    s.sm.on += (s.ptr.on - s.sm.on) * f;
    const look = s.reduced ? 0 : 1;

    const tilt = lerp(rad(62), rad(5), k) - s.sm.y * rad(9) * look;
    const yaw = lerp(rad(-24), 0, k) + s.sm.x * rad(15) * look + Math.sin(t * 0.5) * rad(1.5) * k * look;
    const leaveK = s.leaving ? clamp((now - s.leaveStart) / LEAVE_MS, 0, 1) : 0;
    const dist = F.dist * lerp(1.3, 1, k) * (1 - 0.2 * leaveK * leaveK);
    const target = [F.tx, F.ty, 0];
    const eye = [
      target[0] + dist * Math.cos(tilt) * Math.sin(yaw),
      target[1] - dist * Math.sin(tilt),
      dist * Math.cos(tilt) * Math.cos(yaw)
    ];
    const aspect = s.canvas.width / s.canvas.height;
    const mvp = mul(perspective(FOV, aspect, 20, dist * 4 + 4000), lookAt(eye, target, [0, 1, 0]));

    let burst = 0;
    if (s.burstAt > 0) {
      const bt = (now - s.burstAt) / 1000;
      burst = (1 - Math.exp(-bt * 14)) * Math.exp(-bt * 2.6);
      if (bt > 3) s.burstAt = -1;
    }

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(u.uMVP, false, mvp);
    gl.uniform1f(u.uT, s.reduced ? 99 : t);
    gl.uniform1f(u.uTime, s.reduced ? 0 : t);
    gl.uniform1f(u.uBurst, burst);
    gl.uniform2f(u.uMouse, s.sm.x, s.sm.y);
    gl.uniform1f(u.uMouseOn, s.reduced ? 0 : s.sm.on);
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uPointScale, (CELL * SPRITE * (s.canvas.height / 2)) / Math.tan(FOV / 2));
    gl.uniform1f(u.uPass, 0);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.uniform1f(u.uPass, 1);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  /* Starts the fade out; `instant` removes the overlay straight away */
  function close(instant = false) {
    const s = active;
    if (!s) return;
    if (instant) {
      finish();
      return;
    }
    if (s.leaving) return;
    s.leaving = true;
    s.leaveStart = performance.now();
    s.el.classList.add("is-leaving");
  }

  function finish() {
    const s = active;
    if (!s) return;
    active = null;
    cancelAnimationFrame(s.raf);
    s.cleanup.forEach((fn) => fn());
    if (s.glx) {
      const { gl, prog, buffer } = s.glx;
      try {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(prog);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch (_) {}
    }
    s.el.remove();
    document.documentElement.classList.remove("kalam-intro-open");
    const back = s.prevFocus && s.prevFocus.isConnected ? s.prevFocus : document.getElementById("kalamIntroReplay");
    try { back?.focus({ preventScroll: true }); } catch (_) {}
  }

  window.DD_KALAM_INTRO = {
    play,
    close: () => close(),
    isOpen: () => Boolean(active)
  };
})();
