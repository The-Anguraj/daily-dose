/* ==========================================================================
   Daily Dose — Science tab subject pages (js/science-lab.js)
   Loaded by js/science-desk.js the first time a student opens Physics,
   Chemistry, Biology or Space on the Science tab. Each subject page has:
     See it in 3D      models from js/science-3d.js (three.js)
     Hands-on labs     pendulum, lens, circuit, motion · pH, balancing,
                       states of matter, periodic table · food web,
                       Mendel's cross, label the diagram · weight on other
                       worlds, orbit speed, light travel, India in space
     Explained simply  term cards in English and Tamil
     Key facts         formula sheet · everyday chemicals · body facts
     Practice          questions from DD_EDU_DATA.QUIZ_BANK (lab: "sci");
                       wrong answers go to the dashboard's Mistake notebook
   ========================================================================== */
(function () {
  "use strict";

  const S = window.DD_SCIENCE;
  const DATA = window.DD_EDU_DATA || { QUIZ_BANK: [] };
  if (!S) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
  const btn = (label, attrs = "", kind = "") => `<button type="button" class="sci-btn${kind ? ` sci-btn--${kind}` : ""}" ${attrs}>${label}</button>`;
  const fmt = (n, d = 2) => {
    const v = Number(n.toFixed(d));
    return Number.isInteger(v) ? String(v) : String(v);
  };

  /* Animations that run only while their lab is on screen */
  function whenVisible(el, start, stop) {
    if (!("IntersectionObserver" in window)) return start();
    new IntersectionObserver((en) => {
      if (en.some((e) => e.isIntersecting) && el.offsetParent !== null) start();
      else stop();
    }, { rootMargin: "60px" }).observe(el);
  }

  /* ======================================================================
     PHYSICS LABS
     ====================================================================== */
  function labPendulum(m) {
    const G = [["Earth", 9.8], ["Moon", 1.62], ["Mars", 3.71], ["Jupiter", 24.79]];
    let L = 1;
    let g = 9.8;
    m.innerHTML = `
      <div class="sci-lab__grid">
        <canvas class="sci-canvas" width="360" height="300" role="img" aria-label="A pendulum swinging"></canvas>
        <div>
          <label class="sci-range">String length <output>1.00 m</output><input aria-label="String length" type="range" min="0.25" max="2" step="0.05" value="1" data-k="L" /></label>
          <p class="sci-label">Where is it swinging?</p>
          <div class="sci-chips" role="group" aria-label="Gravity">${G.map(([n, v]) => `<button type="button" class="sci-chip" data-g="${v}" aria-pressed="${v === 9.8}">${n} (${v})</button>`).join("")}</div>
          <div class="sci-readout" aria-live="polite"></div>
        </div>
      </div>`;
    const cv = $("canvas", m);
    const ctx = cv.getContext("2d");
    const out = $(".sci-readout", m);
    const T = () => 2 * Math.PI * Math.sqrt(L / g);
    const read = () => {
      out.innerHTML = `<p class="sci-eq">T = 2π √(L ÷ g)</p>
        <p>Time for one full swing: <strong>${T().toFixed(2)} s</strong> · swings per second: <strong>${(1 / T()).toFixed(2)}</strong></p>
        <p class="sci-muted">Longer string → slower swing. Weaker gravity (the Moon) → slower swing. The mass of the bob doesn't matter.</p>`;
    };
    let t0 = performance.now();
    let raf = 0;
    const draw = (now) => {
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      const dark = isDark();
      const px = 120 * L;
      const amp = (16 * Math.PI) / 180;
      const th = reduced ? amp : amp * Math.cos(((now - t0) / 1000) * ((2 * Math.PI) / T()));
      const ox = W / 2, oy = 24;
      const bx = ox + Math.sin(th) * px, by = oy + Math.cos(th) * px;
      ctx.strokeStyle = dark ? "#475569" : "#cbd5e1";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + px + 20); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = dark ? "#e5e7eb" : "#334155";
      ctx.fillRect(ox - 50, oy - 8, 100, 6);
      ctx.strokeStyle = dark ? "#e5e7eb" : "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#7c3aed";
      ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark ? "#cbd5e1" : "#475569";
      ctx.font = "600 13px Inter, system-ui, sans-serif";
      ctx.fillText(`L = ${L.toFixed(2)} m`, 12, H - 12);
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    whenVisible(cv, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }, () => cancelAnimationFrame(raf));
    m.addEventListener("input", (e) => {
      if (e.target.dataset.k !== "L") return;
      L = Number(e.target.value);
      e.target.previousElementSibling.textContent = `${L.toFixed(2)} m`;
      read();
      if (reduced) draw(0);
      S.markDone("physics", "pendulum");
    });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-g]");
      if (!b) return;
      g = Number(b.dataset.g);
      $$("[data-g]", m).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      t0 = performance.now();
      read();
      if (reduced) draw(0);
      S.markDone("physics", "pendulum");
    });
    read();
    if (reduced) draw(0);
  }

  function labLens(m) {
    const CASES = [["Beyond 2F", 30], ["At 2F", 20], ["Between F and 2F", 15], ["At F", 10], ["Inside F (magnifier)", 6]];
    let f = 10;
    let d = 30;
    m.innerHTML = `
      <svg class="sci-svg" viewBox="0 0 640 260" role="img" aria-label="Ray diagram for a convex lens"></svg>
      <div class="sci-lab__row">
        <label class="sci-range">Object distance <output>30 cm</output><input aria-label="Object distance" type="range" min="3" max="40" step="1" value="30" data-k="d" /></label>
        <label class="sci-range">Focal length <output>10 cm</output><input aria-label="Focal length" type="range" min="6" max="14" step="1" value="10" data-k="f" /></label>
      </div>
      <div class="sci-chips" role="group" aria-label="Try the textbook cases">${CASES.map(([n, k]) => `<button type="button" class="sci-chip" data-case="${k}">${n}</button>`).join("")}</div>
      <div class="sci-readout" aria-live="polite"></div>`;
    const svg = $("svg", m);
    const out = $(".sci-readout", m);
    const draw = () => {
      const S2 = 7; /* px per cm */
      const cx = 320, cy = 140, h = 4;
      const X = (cm) => cx + cm * S2;
      const Y = (cm) => cy - cm * S2;
      const atF = Math.abs(d - f) < 0.01;
      const v = atF ? Infinity : (d * f) / (d - f); /* image distance, + = other side */
      const mag = atF ? Infinity : -v / d;
      const hi = h * mag;
      const ink = isDark() ? "#e5e7eb" : "#1f2937";
      const soft = isDark() ? "#64748b" : "#94a3b8";
      const clamp = (x) => Math.max(-50, Math.min(50, x));
      const line = (x1, y1, x2, y2, c, dash = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""} />`;
      const arrow = (x, top, c, label) => `${line(X(x), cy, X(x), Y(top), c)}<polygon points="${X(x) - 6},${Y(top) + (top > 0 ? 9 : -9)} ${X(x) + 6},${Y(top) + (top > 0 ? 9 : -9)} ${X(x)},${Y(top)}" fill="${c}" /><text x="${X(x)}" y="${top > 0 ? Y(top) - 8 : Y(top) + 18}" text-anchor="middle" class="sci-svg__t">${label}</text>`;
      let rays = "";
      const tip = [X(-d), Y(h)];
      /* Ray 1: parallel, then through F on the far side */
      rays += line(tip[0], tip[1], X(0), Y(h), "#dc2626");
      const slope1 = -h / f; /* cm per cm after the lens */
      const end1 = 46;
      rays += line(X(0), Y(h), X(end1), Y(h + slope1 * end1), "#dc2626");
      /* Ray 2: straight through the centre */
      const slope2 = -h / d;
      rays += line(tip[0], tip[1], X(end1), Y(h + slope2 * (end1 + d)), "#2563eb");
      if (!atF && v < 0) {
        /* Virtual image: extend the rays backwards, dashed */
        rays += line(X(0), Y(h), X(clamp(v)), Y(h + slope1 * clamp(v)), "#dc2626", "5 5");
        rays += line(tip[0], tip[1], X(clamp(v)), Y(h * (clamp(v) / -d)), "#2563eb", "5 5");
      }
      const marks = [-2 * f, -f, f, 2 * f].map((x, k) => `${line(X(x), cy - 5, X(x), cy + 5, ink)}<text x="${X(x)}" y="${cy + 20}" text-anchor="middle" class="sci-svg__t">${["2F", "F", "F", "2F"][k]}</text>`).join("");
      const showImg = !atF && Math.abs(v) <= 44 && Math.abs(hi) <= 15;
      svg.innerHTML = `
        ${line(10, cy, 630, cy, soft)}
        <ellipse cx="${cx}" cy="${cy}" rx="10" ry="95" fill="rgba(56,189,248,.22)" stroke="#0284c7" stroke-width="2" />
        <text x="${cx}" y="${cy - 102}" text-anchor="middle" class="sci-svg__t">Convex lens</text>
        ${marks}
        ${rays}
        ${arrow(-d, h, ink, "Object")}
        ${showImg ? arrow(v, hi, "#7c3aed", "Image") : ""}`;
      let what;
      if (atF) what = "The rays come out parallel, so the image is formed at <strong>infinity</strong> (very far away), highly enlarged.";
      else {
        const kind = v > 0 ? "real and inverted" : "virtual and upright";
        const size = Math.abs(mag) > 1.02 ? "enlarged" : Math.abs(mag) < 0.98 ? "smaller" : "the same size";
        const where = v > 0 ? `${fmt(v, 1)} cm on the other side of the lens` : `${fmt(-v, 1)} cm on the same side as the object`;
        what = `Image: <strong>${kind}</strong>, <strong>${size}</strong> (magnification ${fmt(Math.abs(mag), 2)}×), ${where}.${showImg ? "" : " It is too far away to draw here."}`;
      }
      out.innerHTML = `<p class="sci-eq">Lens formula: 1/v − 1/u = 1/f</p><p>${what}</p>
        <p class="sci-muted">Red ray: comes in parallel, goes out through F. Blue ray: goes straight through the centre. ${v < 0 && !atF ? "Dashed lines show where the rays seem to come from: that is a virtual image, like in a magnifying glass." : "Where the rays meet is where the image forms."}</p>`;
    };
    m.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (k === "d") d = Number(e.target.value);
      else f = Number(e.target.value);
      e.target.previousElementSibling.textContent = `${e.target.value} cm`;
      draw();
      S.markDone("physics", "lens");
    });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-case]");
      if (!b) return;
      f = 10;
      d = Number(b.dataset.case);
      const [ri, rf] = $$("input[type=range]", m);
      ri.value = d; ri.previousElementSibling.textContent = `${d} cm`;
      rf.value = f; rf.previousElementSibling.textContent = `${f} cm`;
      draw();
      S.markDone("physics", "lens");
    });
    draw();
    document.addEventListener("sci-theme", draw);
  }

  function labCircuit(m) {
    let V = 6, R = 6, mode = "one";
    m.innerHTML = `
      <svg class="sci-svg sci-svg--circuit" viewBox="0 0 420 230" role="img" aria-label="A simple circuit with a battery, resistors and a bulb"></svg>
      <div class="sci-lab__row">
        <label class="sci-range">Battery voltage <output>6 V</output><input aria-label="Battery voltage" type="range" min="1" max="12" step="1" value="6" data-k="V" /></label>
        <label class="sci-range">Each resistor <output>6 Ω</output><input aria-label="Each resistor" type="range" min="1" max="20" step="1" value="6" data-k="R" /></label>
      </div>
      <div class="sci-chips" role="group" aria-label="Resistors">
        <button type="button" class="sci-chip" data-mode="one" aria-pressed="true">One resistor</button>
        <button type="button" class="sci-chip" data-mode="series" aria-pressed="false">Two in series</button>
        <button type="button" class="sci-chip" data-mode="parallel" aria-pressed="false">Two in parallel</button>
      </div>
      <div class="sci-readout" aria-live="polite"></div>`;
    const svg = $("svg", m);
    const out = $(".sci-readout", m);
    const draw = () => {
      const Rt = mode === "one" ? R : mode === "series" ? 2 * R : R / 2;
      const I = V / Rt;
      const P = V * I;
      const glow = Math.min(1, P / 40);
      const ink = isDark() ? "#e5e7eb" : "#1f2937";
      const speed = Math.max(0.35, 6 / Math.max(I, 0.05));
      const res = (x, y, lab) => `<rect x="${x}" y="${y - 10}" width="56" height="20" rx="3" fill="${isDark() ? "#1f2937" : "#fff"}" stroke="#ea580c" stroke-width="2.5" /><text x="${x + 28}" y="${y + 4}" text-anchor="middle" class="sci-svg__t">${lab}</text>`;
      let mid;
      if (mode === "parallel") mid = `<path d="M150 40 V20 H270 V40 M150 40 V60 H270 V40" fill="none" stroke="${ink}" stroke-width="2.5" />${res(182, 20, `${R} Ω`)}${res(182, 60, `${R} Ω`)}`;
      else if (mode === "series") mid = `${res(120, 40, `${R} Ω`)}${res(240, 40, `${R} Ω`)}`;
      else mid = res(182, 40, `${R} Ω`);
      svg.innerHTML = `
        <path class="sci-wire" d="M40 40 H380 V190 H40 Z" fill="none" stroke="${ink}" stroke-width="2.5" />
        <path class="sci-flow" d="M40 40 H380 V190 H40 Z" fill="none" stroke="#facc15" stroke-width="4" stroke-dasharray="3 22" style="animation-duration:${speed.toFixed(2)}s" />
        <rect x="26" y="95" width="28" height="40" fill="${isDark() ? "#111827" : "#fff"}" />
        <line x1="22" y1="104" x2="58" y2="104" stroke="${ink}" stroke-width="3" /><line x1="30" y1="116" x2="50" y2="116" stroke="${ink}" stroke-width="5" />
        <text x="66" y="114" class="sci-svg__t">${V} V</text>
        ${mid}
        <circle cx="380" cy="115" r="${22 + glow * 16}" fill="rgba(250,204,21,${(glow * 0.55).toFixed(2)})" />
        <circle cx="380" cy="115" r="16" fill="${glow > 0.05 ? `rgba(250,204,21,${(0.35 + glow * 0.65).toFixed(2)})` : isDark() ? "#374151" : "#f1f5f9"}" stroke="${ink}" stroke-width="2.5" />
        <text x="350" y="160" text-anchor="end" class="sci-svg__t">Bulb</text>
        <circle cx="210" cy="190" r="16" fill="${isDark() ? "#111827" : "#fff"}" stroke="#2563eb" stroke-width="2.5" /><text x="210" y="195" text-anchor="middle" class="sci-svg__t">A</text>
        <text x="210" y="222" text-anchor="middle" class="sci-svg__t">${fmt(I, 2)} A</text>`;
      out.innerHTML = `<p class="sci-eq">Ohm's law: V = I × R, so I = V ÷ R</p>
        <p>Total resistance <strong>${fmt(Rt, 2)} Ω</strong> · current <strong>${fmt(I, 2)} A</strong> · power <strong>${fmt(P, 1)} W</strong></p>
        <p class="sci-muted">${mode === "series" ? "In series the resistances add up (R₁ + R₂), so less current flows." : mode === "parallel" ? "In parallel the current has two paths, so total resistance falls (1/R = 1/R₁ + 1/R₂) and more current flows. Homes are wired in parallel." : "More voltage pushes more current; more resistance lets less through."} The yellow dots show the current: faster dots, more current.</p>`;
    };
    m.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (k === "V") V = Number(e.target.value); else R = Number(e.target.value);
      e.target.previousElementSibling.textContent = `${e.target.value} ${k === "V" ? "V" : "Ω"}`;
      draw();
      S.markDone("physics", "circuit");
    });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]");
      if (!b) return;
      mode = b.dataset.mode;
      $$("[data-mode]", m).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
      S.markDone("physics", "circuit");
    });
    draw();
    document.addEventListener("sci-theme", draw);
  }

  function labMotion(m) {
    let u = 2, a = 1;
    m.innerHTML = `
      <div class="sci-lab__grid sci-lab__grid--2">
        <figure class="sci-graph"><svg viewBox="0 0 300 200" role="img" aria-label="Velocity against time graph" data-g="v"></svg><figcaption>Velocity–time</figcaption></figure>
        <figure class="sci-graph"><svg viewBox="0 0 300 200" role="img" aria-label="Distance against time graph" data-g="s"></svg><figcaption>Distance–time</figcaption></figure>
      </div>
      <div class="sci-lab__row">
        <label class="sci-range">Starting speed u <output>2 m/s</output><input aria-label="Starting speed u" type="range" min="0" max="10" step="1" value="2" data-k="u" /></label>
        <label class="sci-range">Acceleration a <output>1 m/s²</output><input aria-label="Acceleration a" type="range" min="-2" max="3" step="0.5" value="1" data-k="a" /></label>
      </div>
      <div class="sci-readout" aria-live="polite"></div>`;
    const out = $(".sci-readout", m);
    const sim = () => {
      const pts = [];
      let v = u, s = 0, stop = null;
      for (let k = 0; k <= 100; k++) {
        const t = k / 10;
        pts.push([t, v, s]);
        const dt = 0.1;
        let nv = v + a * dt;
        if (nv < 0) { nv = 0; if (stop === null) stop = t; }
        s += ((v + nv) / 2) * dt;
        v = nv;
      }
      return { pts, stop: a < 0 && u / -a <= 10 ? u / -a : stop };
    };
    const plot = (svg, pts, idx, max, unit) => {
      const ink = isDark() ? "#e5e7eb" : "#1f2937";
      const grid = isDark() ? "#334155" : "#e5e7eb";
      const X = (t) => 36 + t * 25;
      const Y = (v) => 170 - (v / max) * 150;
      const d = pts.map((p, k) => `${k ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[idx]).toFixed(1)}`).join(" ");
      let g = "";
      for (let k = 0; k <= 4; k++) {
        const val = (max * k) / 4;
        g += `<line x1="36" x2="286" y1="${Y(val)}" y2="${Y(val)}" stroke="${grid}" /><text x="30" y="${Y(val) + 4}" text-anchor="end" class="sci-svg__s">${fmt(val, 0)}</text>`;
      }
      const area = idx === 1 ? `<path d="${d} L${X(10)} 170 L36 170 Z" fill="rgba(124,58,237,.14)" />` : "";
      svg.innerHTML = `${g}${area}<path d="${d}" fill="none" stroke="#7c3aed" stroke-width="2.5" />
        <line x1="36" y1="170" x2="290" y2="170" stroke="${ink}" /><line x1="36" y1="14" x2="36" y2="170" stroke="${ink}" />
        <text x="290" y="190" text-anchor="end" class="sci-svg__s">time (s) →</text><text x="40" y="12" class="sci-svg__s">${unit}</text>`;
    };
    const draw = () => {
      const { pts, stop } = sim();
      const end = pts[pts.length - 1];
      const maxV = Math.max(4, ...pts.map((p) => p[1]));
      const maxS = Math.max(10, ...pts.map((p) => p[2]));
      plot($("[data-g=v]", m), pts, 1, Math.ceil(maxV / 4) * 4, "m/s");
      plot($("[data-g=s]", m), pts, 2, Math.ceil(maxS / 20) * 20, "m");
      out.innerHTML = `<p class="sci-eq">v = u + at &nbsp;·&nbsp; s = ut + ½at²</p>
        <p>After 10 s: speed <strong>${fmt(end[1], 1)} m/s</strong>, distance <strong>${fmt(end[2], 1)} m</strong>.${stop !== null ? ` It slowed down and stopped at about <strong>${fmt(stop, 1)} s</strong>.` : ""}</p>
        <p class="sci-muted">${a === 0 ? "No acceleration: the speed graph is flat and the distance graph is a straight line (uniform motion)." : a > 0 ? "Speeding up: the speed line slopes up and the distance graph curves upward." : "Slowing down (negative acceleration, or retardation): the speed line slopes down."} The shaded area under the speed graph equals the distance travelled.</p>`;
    };
    m.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (k === "u") u = Number(e.target.value); else a = Number(e.target.value);
      e.target.previousElementSibling.textContent = `${e.target.value} ${k === "u" ? "m/s" : "m/s²"}`;
      draw();
      S.markDone("physics", "motion");
    });
    draw();
    document.addEventListener("sci-theme", draw);
  }

  /* ======================================================================
     CHEMISTRY LABS
     ====================================================================== */
  const PH = [
    ["Stomach acid", 1.5], ["Lemon juice", 2.4], ["Vinegar", 2.9], ["Tomato juice", 4.2], ["Black coffee", 5], ["Milk", 6.6],
    ["Pure water", 7], ["Blood", 7.4], ["Sea water", 8.1], ["Baking soda solution", 8.3], ["Milk of magnesia", 10.5],
    ["Ammonia solution", 11.5], ["Bleach", 12.5], ["Sodium hydroxide solution", 13.5]
  ];
  const UNIVERSAL = ["#dc2626", "#ef4444", "#f97316", "#fb923c", "#f59e0b", "#facc15", "#a3e635", "#22c55e", "#14b8a6", "#0ea5e9", "#3b82f6", "#4f46e5", "#7c3aed", "#6d28d9", "#581c87"];
  const phColor = (p) => UNIVERSAL[Math.max(0, Math.min(14, Math.round(p)))];
  function labPh(m) {
    m.innerHTML = `
      <div class="sci-ph">
        <div class="sci-ph__beaker" aria-hidden="true"><div class="sci-ph__liquid"></div></div>
        <div class="sci-ph__side">
          <p class="sci-label">Pick something to test with universal indicator:</p>
          <div class="sci-chips" role="group" aria-label="Substances">${PH.map(([n], i) => `<button type="button" class="sci-chip" data-ph="${i}" aria-pressed="false">${n}</button>`).join("")}</div>
        </div>
      </div>
      <div class="sci-ph__scale" aria-hidden="true">${UNIVERSAL.map((c, i) => `<span style="background:${c}">${i}</span>`).join("")}<i class="sci-ph__pin"></i></div>
      <p class="sci-ph__ends"><span>← more acidic</span><span>neutral 7</span><span>more basic (alkaline) →</span></p>
      <div class="sci-readout" aria-live="polite"><p>Pick a substance to see its pH and how indicators change colour.</p></div>`;
    const out = $(".sci-readout", m);
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ph]");
      if (!b) return;
      $$("[data-ph]", m).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const [name, p] = PH[Number(b.dataset.ph)];
      $(".sci-ph__liquid", m).style.background = phColor(p);
      $(".sci-ph__pin", m).style.left = `calc(${((p + 0.5) / 15) * 100}% - 6px)`;
      $(".sci-ph__pin", m).style.opacity = "1";
      const kind = p < 6.5 ? "acidic" : p > 7.5 ? "basic (alkaline)" : "about neutral";
      const litmus = p < 6.5 ? "Blue litmus turns <strong>red</strong>." : p > 7.5 ? "Red litmus turns <strong>blue</strong>." : "Litmus doesn't change colour.";
      const phenol = p >= 8.2 ? "Phenolphthalein turns <strong>pink</strong>." : "Phenolphthalein stays <strong>colourless</strong>.";
      const mo = p < 3.1 ? "<strong>red</strong>" : p > 4.4 ? "<strong>yellow</strong>" : "<strong>orange</strong>";
      out.innerHTML = `<p class="sci-big">${esc(name)}: pH about ${p}</p><p>This is <strong>${kind}</strong>. ${litmus} ${phenol} Methyl orange shows ${mo}.</p>
        <p class="sci-muted">Each step on the pH scale is 10 times more acidic or basic than the next. Values are typical; real samples vary a little.</p>`;
      S.markDone("chemistry", "ph");
    });
  }

  const EQUATIONS = [
    { l: [["H₂", { H: 2 }], ["O₂", { O: 2 }]], r: [["H₂O", { H: 2, O: 1 }]], ans: [2, 1, 2], note: "Making water" },
    { l: [["N₂", { N: 2 }], ["H₂", { H: 2 }]], r: [["NH₃", { N: 1, H: 3 }]], ans: [1, 3, 2], note: "Making ammonia (the Haber process)" },
    { l: [["CH₄", { C: 1, H: 4 }], ["O₂", { O: 2 }]], r: [["CO₂", { C: 1, O: 2 }], ["H₂O", { H: 2, O: 1 }]], ans: [1, 2, 1, 2], note: "Burning methane (cooking gas)" },
    { l: [["Na", { Na: 1 }], ["Cl₂", { Cl: 2 }]], r: [["NaCl", { Na: 1, Cl: 1 }]], ans: [2, 1, 2], note: "Making common salt" },
    { l: [["Fe", { Fe: 1 }], ["O₂", { O: 2 }]], r: [["Fe₂O₃", { Fe: 2, O: 3 }]], ans: [4, 3, 2], note: "Rusting of iron (simplified)" },
    { l: [["C₃H₈", { C: 3, H: 8 }], ["O₂", { O: 2 }]], r: [["CO₂", { C: 1, O: 2 }], ["H₂O", { H: 2, O: 1 }]], ans: [1, 5, 3, 4], note: "Burning propane (in LPG)" }
  ];
  function labBalance(m) {
    let q = 0;
    let co = [];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const draw = (focusSel) => {
      const E = EQUATIONS[q];
      const all = [...E.l, ...E.r];
      if (co.length !== all.length) co = all.map(() => 1);
      const side = (list, off) => list.map(([f], i) => `<span class="sci-term"><span class="sci-coef" role="group" aria-label="Number of ${f}">
          <button type="button" class="sci-btn sci-btn--sq" data-co="${off + i}" data-d="-1" aria-label="Fewer ${f}"${co[off + i] <= 1 ? " disabled" : ""}>−</button>
          <output>${co[off + i]}</output>
          <button type="button" class="sci-btn sci-btn--sq" data-co="${off + i}" data-d="1" aria-label="More ${f}"${co[off + i] >= 9 ? " disabled" : ""}>+</button></span><span class="sci-formula">${f}</span></span>`).join('<span class="sci-plus">+</span>');
      const count = (list, off) => {
        const c = {};
        list.forEach(([, at], i) => Object.entries(at).forEach(([el, n]) => { c[el] = (c[el] || 0) + n * co[off + i]; }));
        return c;
      };
      const L = count(E.l, 0), R = count(E.r, E.l.length);
      const els = [...new Set([...Object.keys(L), ...Object.keys(R)])];
      const ok = els.every((el) => L[el] === R[el]);
      const simplest = co.reduce(gcd) === 1;
      m.innerHTML = `
        <div class="sci-chips" role="group" aria-label="Equations">${EQUATIONS.map((x, i) => `<button type="button" class="sci-chip" data-eq="${i}" aria-pressed="${i === q}">${i + 1}. ${x.note}</button>`).join("")}</div>
        <div class="sci-equation">${side(E.l, 0)}<span class="sci-arrow" aria-label="gives">→</span>${side(E.r, E.l.length)}</div>
        <table class="sci-table sci-table--count"><caption>Atoms on each side</caption><thead><tr><th scope="col">Element</th><th scope="col">Left</th><th scope="col">Right</th><th scope="col">Balanced?</th></tr></thead>
        <tbody>${els.map((el) => `<tr><th scope="row">${el}</th><td>${L[el] || 0}</td><td>${R[el] || 0}</td><td>${L[el] === R[el] ? "✓ Yes" : "✗ Not yet"}</td></tr>`).join("")}</tbody></table>
        <div class="sci-readout" aria-live="polite">${ok ? `<p class="sci-good">✓ Balanced!${simplest ? "" : " It works, but you can divide every number by the same amount to get the smallest whole numbers."}</p>` : '<p>Change the numbers in front of each formula until every element has the same count on both sides. You can\'t change the small numbers inside a formula.</p>'}</div>
        <div class="sci-row">${btn("Show the answer", "data-show")}</div>`;
      if (ok && simplest) S.markDone("chemistry", "balance");
      if (focusSel) $(focusSel, m)?.focus();
    };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.dataset.eq !== undefined) { q = Number(b.dataset.eq); co = []; draw(`[data-eq="${q}"]`); }
      else if (b.dataset.co !== undefined) {
        const i = Number(b.dataset.co);
        co[i] = Math.max(1, Math.min(9, co[i] + Number(b.dataset.d)));
        draw(`[data-co="${i}"][data-d="${b.dataset.d}"]:not([disabled]), [data-co="${i}"][data-d="${-b.dataset.d}"]`);
      } else if (b.hasAttribute("data-show")) { co = EQUATIONS[q].ans.slice(); draw("[data-show]"); }
    });
    draw();
  }

  function labStates(m) {
    let temp = 25;
    m.innerHTML = `
      <div class="sci-lab__grid">
        <canvas class="sci-canvas" width="360" height="240" role="img" aria-label="Water particles at the chosen temperature"></canvas>
        <div>
          <label class="sci-range">Temperature of water <output>25 °C</output><input aria-label="Temperature of water" type="range" min="-20" max="130" step="1" value="25" data-k="t" /></label>
          <div class="sci-readout" aria-live="polite"></div>
        </div>
      </div>`;
    const cv = $("canvas", m);
    const ctx = cv.getContext("2d");
    const out = $(".sci-readout", m);
    const N = 42;
    const W = cv.width, H = cv.height;
    const P = Array.from({ length: N }, (_, i) => ({ x: 40 + (i % 7) * 26, y: H - 30 - Math.floor(i / 7) * 26, vx: Math.random() - 0.5, vy: Math.random() - 0.5, hx: 0, hy: 0 }));
    P.forEach((p, i) => { p.hx = W / 2 - 78 + (i % 7) * 26; p.hy = H - 26 - Math.floor(i / 7) * 26; });
    const state = () => (temp < 0 ? "solid" : temp < 100 ? "liquid" : "gas");
    const read = () => {
      const st = state();
      out.innerHTML = `<p class="sci-big">${st === "solid" ? "Ice (solid)" : st === "liquid" ? "Water (liquid)" : "Steam (gas)"}</p>
        <p>${st === "solid" ? "Particles are locked in place and can only vibrate. A solid keeps its own shape." : st === "liquid" ? "Particles stay close but slide past each other, so a liquid flows and takes the shape of its container." : "Particles move fast and far apart, filling the whole container."}</p>
        <p class="sci-muted">Water melts at 0 °C and boils at 100 °C at sea level. Hotter particles have more kinetic energy, so they move faster.</p>`;
    };
    let raf = 0;
    const step = () => {
      const st = state();
      const dark = isDark();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = dark ? "rgba(56,189,248,.08)" : "rgba(14,165,233,.06)";
      ctx.fillRect(0, 0, W, H);
      const speed = Math.sqrt(Math.max(1, temp + 273)) / 6;
      P.forEach((p) => {
        if (st === "solid") {
          const j = (temp + 40) / 40;
          p.x = p.hx + (reduced ? 0 : (Math.random() - 0.5) * j * 2);
          p.y = p.hy + (reduced ? 0 : (Math.random() - 0.5) * j * 2);
        } else {
          p.x += p.vx * speed * (st === "gas" ? 1.6 : 0.5);
          p.y += p.vy * speed * (st === "gas" ? 1.6 : 0.5) + (st === "liquid" ? 0.35 : 0);
          const top = st === "liquid" ? H - 150 : 10;
          if (p.x < 10 || p.x > W - 10) { p.vx *= -1; p.x = Math.max(10, Math.min(W - 10, p.x)); }
          if (p.y < top || p.y > H - 10) { p.vy *= -1; p.y = Math.max(top, Math.min(H - 10, p.y)); }
          if (Math.random() < 0.04) { p.vx += (Math.random() - 0.5) * 0.6; p.vy += (Math.random() - 0.5) * 0.6; }
          const sp = Math.hypot(p.vx, p.vy) || 1;
          p.vx /= sp; p.vy /= sp;
        }
        ctx.fillStyle = st === "solid" ? "#38bdf8" : st === "liquid" ? "#0284c7" : (dark ? "#cbd5e1" : "#64748b");
        ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
      });
      if (!reduced) raf = requestAnimationFrame(step);
    };
    whenVisible(cv, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }, () => cancelAnimationFrame(raf));
    m.addEventListener("input", (e) => {
      if (e.target.dataset.k !== "t") return;
      temp = Number(e.target.value);
      e.target.previousElementSibling.textContent = `${temp} °C`;
      read();
      if (reduced) step();
      S.markDone("chemistry", "states");
    });
    read();
    if (reduced) step();
  }

  /* Periodic table: symbol, name, standard atomic weight ([n] = mass number of the most stable isotope) */
  const PT_RAW = "H,Hydrogen,1.008|He,Helium,4.003|Li,Lithium,6.94|Be,Beryllium,9.012|B,Boron,10.81|C,Carbon,12.011|N,Nitrogen,14.007|O,Oxygen,15.999|F,Fluorine,18.998|Ne,Neon,20.180|Na,Sodium,22.990|Mg,Magnesium,24.305|Al,Aluminium,26.982|Si,Silicon,28.085|P,Phosphorus,30.974|S,Sulphur,32.06|Cl,Chlorine,35.45|Ar,Argon,39.95|K,Potassium,39.098|Ca,Calcium,40.078|Sc,Scandium,44.956|Ti,Titanium,47.867|V,Vanadium,50.942|Cr,Chromium,51.996|Mn,Manganese,54.938|Fe,Iron,55.845|Co,Cobalt,58.933|Ni,Nickel,58.693|Cu,Copper,63.546|Zn,Zinc,65.38|Ga,Gallium,69.723|Ge,Germanium,72.630|As,Arsenic,74.922|Se,Selenium,78.971|Br,Bromine,79.904|Kr,Krypton,83.798|Rb,Rubidium,85.468|Sr,Strontium,87.62|Y,Yttrium,88.906|Zr,Zirconium,91.224|Nb,Niobium,92.906|Mo,Molybdenum,95.95|Tc,Technetium,[98]|Ru,Ruthenium,101.07|Rh,Rhodium,102.91|Pd,Palladium,106.42|Ag,Silver,107.87|Cd,Cadmium,112.41|In,Indium,114.82|Sn,Tin,118.71|Sb,Antimony,121.76|Te,Tellurium,127.60|I,Iodine,126.90|Xe,Xenon,131.29|Cs,Caesium,132.91|Ba,Barium,137.33|La,Lanthanum,138.91|Ce,Cerium,140.12|Pr,Praseodymium,140.91|Nd,Neodymium,144.24|Pm,Promethium,[145]|Sm,Samarium,150.36|Eu,Europium,151.96|Gd,Gadolinium,157.25|Tb,Terbium,158.93|Dy,Dysprosium,162.50|Ho,Holmium,164.93|Er,Erbium,167.26|Tm,Thulium,168.93|Yb,Ytterbium,173.05|Lu,Lutetium,174.97|Hf,Hafnium,178.49|Ta,Tantalum,180.95|W,Tungsten,183.84|Re,Rhenium,186.21|Os,Osmium,190.23|Ir,Iridium,192.22|Pt,Platinum,195.08|Au,Gold,196.97|Hg,Mercury,200.59|Tl,Thallium,204.38|Pb,Lead,207.2|Bi,Bismuth,208.98|Po,Polonium,[209]|At,Astatine,[210]|Rn,Radon,[222]|Fr,Francium,[223]|Ra,Radium,[226]|Ac,Actinium,[227]|Th,Thorium,232.04|Pa,Protactinium,231.04|U,Uranium,238.03|Np,Neptunium,[237]|Pu,Plutonium,[244]|Am,Americium,[243]|Cm,Curium,[247]|Bk,Berkelium,[247]|Cf,Californium,[251]|Es,Einsteinium,[252]|Fm,Fermium,[257]|Md,Mendelevium,[258]|No,Nobelium,[259]|Lr,Lawrencium,[266]|Rf,Rutherfordium,[267]|Db,Dubnium,[268]|Sg,Seaborgium,[269]|Bh,Bohrium,[270]|Hs,Hassium,[269]|Mt,Meitnerium,[278]|Ds,Darmstadtium,[281]|Rg,Roentgenium,[282]|Cn,Copernicium,[285]|Nh,Nihonium,[286]|Fl,Flerovium,[289]|Mc,Moscovium,[290]|Lv,Livermorium,[293]|Ts,Tennessine,[294]|Og,Oganesson,[294]";
  const CAT = {
    alkali: ["Alkali metal", "#f87171", [3, 11, 19, 37, 55, 87]],
    alkaline: ["Alkaline earth metal", "#fb923c", [4, 12, 20, 38, 56, 88]],
    transition: ["Transition metal", "#facc15", []],
    post: ["Post-transition metal", "#a3e635", [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]],
    metalloid: ["Metalloid", "#34d399", [5, 14, 32, 33, 51, 52]],
    nonmetal: ["Non-metal", "#38bdf8", [1, 6, 7, 8, 15, 16, 34]],
    halogen: ["Halogen", "#818cf8", [9, 17, 35, 53, 85, 117]],
    noble: ["Noble gas", "#c084fc", [2, 10, 18, 36, 54, 86, 118]],
    lanthanide: ["Lanthanide", "#f472b6", []],
    actinide: ["Actinide", "#fda4af", []]
  };
  const TAMIL = { 1: "ஹைட்ரஜன்", 2: "ஹீலியம்", 6: "கார்பன்", 7: "நைட்ரஜன்", 8: "ஆக்ஸிஜன்", 11: "சோடியம்", 12: "மெக்னீசியம்", 13: "அலுமினியம்", 14: "சிலிக்கான்", 15: "பாஸ்பரஸ்", 16: "கந்தகம்", 17: "குளோரின்", 19: "பொட்டாசியம்", 20: "கால்சியம்", 26: "இரும்பு", 29: "தாமிரம்", 30: "துத்தநாகம்", 47: "வெள்ளி", 50: "வெள்ளீயம்", 79: "தங்கம்", 80: "பாதரசம்", 82: "காரீயம்", 92: "யுரேனியம்" };
  const FACTS = {
    1: "The lightest element and the most common one in the universe. Stars like the Sun are mostly hydrogen.",
    2: "Lighter than air and doesn't burn, so it is used in balloons. It is the second most common element in the universe.",
    6: "The basis of all life. Diamond and graphite are both pure carbon, arranged differently.",
    7: "Makes up about 78% of the air. Plants need it, which is why fertilisers contain nitrogen.",
    8: "About 21% of the air, and the most abundant element in the Earth's crust. We need it for respiration.",
    10: "Glows bright red-orange in electric signs.",
    11: "So reactive that it is stored under kerosene; it reacts strongly with water.",
    13: "The most abundant metal in the Earth's crust. Light and rust-free, used in planes and foil.",
    14: "The second most abundant element in the crust, and the heart of computer chips and solar cells.",
    17: "Used to disinfect drinking water and swimming pools.",
    20: "Builds strong bones and teeth.",
    22: "Strong, light and doesn't corrode: used in aircraft and artificial joints.",
    26: "The most used metal. Our blood's haemoglobin contains iron, which carries oxygen.",
    29: "An excellent conductor, so most electric wires are copper.",
    31: "Melts at about 30 °C, so it can melt in your hand.",
    35: "One of only two elements that are liquid at room temperature (the other is mercury), and the only liquid non-metal.",
    47: "The best conductor of electricity of all metals.",
    53: "Added to salt (iodised salt) to prevent goitre.",
    74: "Has the highest melting point of any metal, which is why it was used for bulb filaments.",
    76: "The densest naturally occurring element.",
    79: "Doesn't rust or tarnish, which is one reason it is prized for jewellery.",
    80: "The only metal that is liquid at room temperature; once used in thermometers.",
    88: "Discovered by Marie and Pierre Curie in 1898.",
    92: "Used as fuel in nuclear power stations."
  };
  const GASES = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]);
  function ptData() {
    const els = PT_RAW.split("|").map((s, i) => {
      const [sym, name, w] = s.split(",");
      return { z: i + 1, sym, name, w };
    });
    const starts = [1, 3, 11, 19, 37, 55, 87];
    els.forEach((e) => {
      const z = e.z;
      let per = 7;
      for (let k = starts.length - 1; k >= 0; k--) if (z >= starts[k]) { per = k + 1; break; }
      e.period = per;
      const i = z - starts[per - 1];
      if (per === 1) e.group = z === 1 ? 1 : 18;
      else if (per <= 3) e.group = i < 2 ? i + 1 : i + 11;
      else if (per <= 5) e.group = i + 1;
      else if (i < 2) e.group = i + 1;
      else if (i < 17) e.f = true;
      else e.group = i - 13;
      e.cat = (z >= 57 && z <= 71) ? "lanthanide" : (z >= 89 && z <= 103) ? "actinide" : Object.keys(CAT).find((k) => CAT[k][2].includes(z)) || "transition";
      e.block = e.f ? "f" : e.group <= 2 || z === 2 ? "s" : e.group >= 13 ? "p" : "d";
      e.state = z > 103 ? "Made only in laboratories, a few atoms at a time" : GASES.has(z) ? "Gas" : z === 35 || z === 80 ? "Liquid" : "Solid";
    });
    return els;
  }
  function labTable(m) {
    const els = ptData();
    let find = null;
    let score = 0;
    const cell = (e) => `<button type="button" class="sci-el" data-z="${e.z}" style="--c:${CAT[e.cat][1]};${e.f ? "" : `grid-column:${e.group};grid-row:${e.period}`}" aria-label="${e.z} ${e.name}, ${CAT[e.cat][0]}"><span class="sci-el__z">${e.z}</span><span class="sci-el__s">${e.sym}</span></button>`;
    const main = els.filter((e) => !e.f);
    const lan = els.filter((e) => e.f && e.z < 89);
    const act = els.filter((e) => e.f && e.z >= 89);
    m.innerHTML = `
      <div class="sci-pt__tools">
        <label class="sci-search">Find an element <input type="search" placeholder="Name, symbol or number" data-pt-search /></label>
        ${btn("🎯 Quiz: find the element", "data-pt-quiz")}
      </div>
      <div class="sci-chips sci-pt__legend" role="group" aria-label="Highlight a family">${Object.entries(CAT).map(([k, [n, c]]) => `<button type="button" class="sci-chip" data-cat="${k}" aria-pressed="false"><span class="sci-swatch" style="background:${c}"></span>${n}</button>`).join("")}</div>
      <div class="sci-pt__scroll" tabindex="0" aria-label="Periodic table, scrolls sideways on small screens">
        <div class="sci-pt">${main.map(cell).join("")}<span class="sci-pt__gap" style="grid-column:3;grid-row:6">57–71</span><span class="sci-pt__gap" style="grid-column:3;grid-row:7">89–103</span></div>
        <div class="sci-pt sci-pt--f">${lan.map(cell).join("")}</div>
        <div class="sci-pt sci-pt--f">${act.map(cell).join("")}</div>
      </div>
      <div class="sci-readout sci-pt__info" aria-live="polite"><p>Tap any element to see its details. Elements in the same column (group) behave alike.</p></div>`;
    const info = $(".sci-pt__info", m);
    const show = (z) => {
      const e = els[z - 1];
      $$(".sci-el", m).forEach((b) => b.classList.toggle("is-on", Number(b.dataset.z) === z));
      info.innerHTML = `<p class="sci-big">${e.name} <span>${e.sym}</span>${TAMIL[z] ? ` <span class="sci-ta" lang="ta">${TAMIL[z]}</span>` : ""}</p>
        <p>Atomic number <strong>${z}</strong> · atomic mass <strong>${e.w}</strong> · ${CAT[e.cat][0]} · ${e.f ? "f-block" : `group ${e.group}`}, period ${e.period} · ${e.block}-block · at room temperature: ${e.state.toLowerCase()}</p>
        ${FACTS[z] ? `<p>${FACTS[z]}</p>` : ""}${String(e.w).startsWith("[") ? '<p class="sci-muted">The number in brackets is the mass number of its most stable isotope, because it is radioactive.</p>' : ""}`;
      S.markDone("chemistry", "table");
    };
    const ask = () => {
      const pool = els.filter((e) => e.z <= 56 || [78, 79, 80, 82, 92].includes(e.z));
      find = pool[Math.floor(Math.random() * pool.length)];
      info.innerHTML = `<p class="sci-big">🎯 Find: <strong>${find.name}</strong></p><p>Score: ${score}. Tap the right element in the table.</p>`;
    };
    m.addEventListener("click", (e) => {
      const el = e.target.closest(".sci-el");
      if (el) {
        const z = Number(el.dataset.z);
        if (find) {
          if (z === find.z) {
            score++;
            const was = find;
            find = null;
            show(z);
            info.insertAdjacentHTML("afterbegin", `<p class="sci-good">✓ Right! That's ${was.name} (${was.sym}). ${btn("Next one", "data-pt-quiz")}</p>`);
          } else info.innerHTML = `<p class="sci-big">🎯 Find: <strong>${find.name}</strong></p><p class="sci-bad">✗ That's ${els[z - 1].name} (${els[z - 1].sym}). Try again. Hint: its symbol is <strong>${find.sym}</strong>.</p>`;
        } else show(z);
        return;
      }
      const c = e.target.closest("[data-cat]");
      if (c) {
        const on = c.getAttribute("aria-pressed") !== "true";
        $$("[data-cat]", m).forEach((x) => x.setAttribute("aria-pressed", String(on && x === c)));
        $$(".sci-el", m).forEach((b) => b.classList.toggle("is-dim", on && els[b.dataset.z - 1].cat !== c.dataset.cat));
        return;
      }
      if (e.target.closest("[data-pt-quiz]")) ask();
    });
    m.addEventListener("input", (e) => {
      if (!e.target.matches("[data-pt-search]")) return;
      const q = e.target.value.trim().toLowerCase();
      const hit = q && els.find((x) => x.sym.toLowerCase() === q || String(x.z) === q) || (q.length >= 2 && els.find((x) => x.name.toLowerCase().startsWith(q)));
      $$(".sci-el", m).forEach((b) => b.classList.toggle("is-dim", Boolean(q) && (!hit || Number(b.dataset.z) !== hit.z)));
      if (hit) show(hit.z);
    });
  }

  /* ======================================================================
     BIOLOGY LABS
     ====================================================================== */
  const WEB = {
    species: [
      { id: "grass", name: "Grass", icon: "🌾", role: "Producer", x: 60, y: 200 },
      { id: "grasshopper", name: "Grasshopper", icon: "🦗", role: "Herbivore", x: 170, y: 140 },
      { id: "rabbit", name: "Rabbit", icon: "🐇", role: "Herbivore", x: 170, y: 255 },
      { id: "frog", name: "Frog", icon: "🐸", role: "Carnivore", x: 290, y: 110 },
      { id: "snake", name: "Snake", icon: "🐍", role: "Carnivore", x: 400, y: 190 },
      { id: "eagle", name: "Eagle", icon: "🦅", role: "Top predator", x: 510, y: 120 }
    ],
    eats: { grasshopper: ["grass"], rabbit: ["grass"], frog: ["grasshopper"], snake: ["frog", "rabbit"], eagle: ["snake", "rabbit"] }
  };
  function labFoodWeb(m) {
    const gone = new Set();
    const name = (id) => WEB.species.find((s) => s.id === id).name;
    const many = (id) => ({ grass: "grass", grasshopper: "grasshoppers", rabbit: "rabbits", frog: "frogs", snake: "snakes", eagle: "eagles" })[id];
    const effects = () => {
      if (!gone.size) return ["Every animal has food, and every population is kept in check by its predators. Remove one living thing to see what happens."];
      const out = [];
      gone.forEach((g) => {
        const preyOf = WEB.eats[g] || [];
        const predators = Object.keys(WEB.eats).filter((k) => WEB.eats[k].includes(g) && !gone.has(k));
        preyOf.filter((p) => !gone.has(p)).forEach((p) => out.push(`⬆ <strong>${name(p)}</strong> increases at first, because ${many(g)} no longer eat it.`));
        predators.forEach((p) => {
          const other = WEB.eats[p].filter((x) => x !== g && !gone.has(x));
          out.push(other.length ? `⬇ <strong>${name(p)}</strong> loses some food and must eat more ${other.map(many).join(" and ")}.` : `⬇⬇ <strong>${name(p)}</strong> loses its only food and falls sharply.`);
        });
        if (g === "grass") out.push("⚠ Without the producer, no energy enters the food web, so in time every animal here would starve.");
        if (["frog", "snake", "eagle"].includes(g)) {
          const herb = preyOf.filter((p) => ["grasshopper", "rabbit"].includes(p) && !gone.has(p));
          if (herb.length) out.push(`⬇ <strong>Grass</strong> may be over-grazed, because more ${herb.map(many).join(" and ")} eat it.`);
        }
      });
      return [...new Set(out)];
    };
    const draw = (focusId) => {
      const ink = isDark() ? "#94a3b8" : "#64748b";
      const arrows = Object.entries(WEB.eats).flatMap(([pred, list]) => list.map((prey) => {
        const a = WEB.species.find((s) => s.id === prey), b = WEB.species.find((s) => s.id === pred);
        const off = gone.has(prey) || gone.has(pred);
        const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
        return `<line x1="${a.x + (dx / L) * 34}" y1="${a.y + (dy / L) * 34}" x2="${b.x - (dx / L) * 38}" y2="${b.y - (dy / L) * 38}" stroke="${ink}" stroke-width="2" marker-end="url(#sciArrow)" opacity="${off ? 0.2 : 0.9}" />`;
      })).join("");
      const nodes = WEB.species.map((s) => `<g opacity="${gone.has(s.id) ? 0.3 : 1}"><circle cx="${s.x}" cy="${s.y}" r="30" fill="${isDark() ? "#1f2937" : "#fff"}" stroke="#16a34a" stroke-width="2" /><text x="${s.x}" y="${s.y + 9}" text-anchor="middle" font-size="26">${s.icon}</text><text x="${s.x}" y="${s.y + 48}" text-anchor="middle" class="sci-svg__t">${s.name}${gone.has(s.id) ? " (removed)" : ""}</text></g>`).join("");
      m.innerHTML = `
        <svg class="sci-svg" viewBox="0 0 580 310" role="img" aria-label="A grassland food web. Arrows point from food to the animal that eats it.">
          <defs><marker id="sciArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${ink}" /></marker></defs>
          ${arrows}${nodes}
        </svg>
        <p class="sci-muted">Arrows point from the food to the animal that eats it, which is the direction energy flows.</p>
        <div class="sci-chips" role="group" aria-label="Remove or bring back a living thing">${WEB.species.map((s) => `<button type="button" class="sci-chip" data-sp="${s.id}" aria-pressed="${gone.has(s.id)}">${gone.has(s.id) ? "↺ Bring back" : "✕ Remove"} ${s.name}</button>`).join("")}</div>
        <div class="sci-readout" aria-live="polite"><ul class="sci-list">${effects().map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <details class="sci-more"><summary>The 10% energy rule</summary>
          <p>Only about 10% of the energy at one level passes to the next; the rest is used for living or lost as heat. That's why food chains rarely have more than four or five levels.</p>
          <ol class="sci-pyramid"><li style="--w:100%">Grass · 10,000 J</li><li style="--w:78%">Grasshopper · 1,000 J</li><li style="--w:56%">Frog · 100 J</li><li style="--w:38%">Snake · 10 J</li><li style="--w:24%">Eagle · 1 J</li></ol>
        </details>`;
      if (focusId) $(`[data-sp="${focusId}"]`, m)?.focus();
    };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sp]");
      if (!b) return;
      const id = b.dataset.sp;
      if (gone.has(id)) gone.delete(id); else gone.add(id);
      draw(id);
      S.markDone("biology", "foodchain");
    });
    draw();
    document.addEventListener("sci-theme", () => draw());
  }

  const TRAITS = [
    { id: "height", name: "Plant height", A: "T", a: "t", dom: "Tall", rec: "Dwarf", icon: ["🌱", "🌿"] },
    { id: "seed", name: "Seed colour", A: "Y", a: "y", dom: "Yellow", rec: "Green", icon: ["🟡", "🟢"] },
    { id: "shape", name: "Seed shape", A: "R", a: "r", dom: "Round", rec: "Wrinkled", icon: ["⚪", "🫘"] }
  ];
  function labMendel(m) {
    let tr = 0;
    let p1 = "Aa", p2 = "Aa";
    const draw = (focusSel) => {
      const T = TRAITS[tr];
      const g = (s) => s.replace(/A/g, T.A).replace(/a/g, T.a);
      const opts = (cur, k) => ["AA", "Aa", "aa"].map((x) => `<button type="button" class="sci-chip" data-p="${k}" data-v="${x}" aria-pressed="${cur === x}">${g(x)}</button>`).join("");
      const kids = [];
      for (const x of p1) for (const y of p2) kids.push([x, y].sort().join(""));
      const order = (s) => (s[0] === "A" ? s : s.split("").sort().join(""));
      const phen = (s) => (s.includes("A") ? T.dom : T.rec);
      const counts = {};
      kids.forEach((k) => { counts[order(k)] = (counts[order(k)] || 0) + 1; });
      const pc = { [T.dom]: 0, [T.rec]: 0 };
      kids.forEach((k) => { pc[phen(k)]++; });
      const ratio = (o) => Object.entries(o).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(" : ");
      m.innerHTML = `
        <div class="sci-chips" role="group" aria-label="Trait">${TRAITS.map((t, i) => `<button type="button" class="sci-chip" data-tr="${i}" aria-pressed="${i === tr}">${t.name}</button>`).join("")}</div>
        <p class="sci-muted"><strong>${T.A}</strong> = ${T.dom.toLowerCase()} (dominant) · <strong>${T.a}</strong> = ${T.rec.toLowerCase()} (recessive). A plant shows the recessive form only if it has two ${T.a} genes.</p>
        <div class="sci-lab__row">
          <div><p class="sci-label">Parent 1</p><div class="sci-chips" role="group" aria-label="Parent 1">${opts(p1, 1)}</div></div>
          <div><p class="sci-label">Parent 2</p><div class="sci-chips" role="group" aria-label="Parent 2">${opts(p2, 2)}</div></div>
        </div>
        <div class="sci-chips" role="group" aria-label="Famous crosses">
          <button type="button" class="sci-chip" data-preset="AA,aa">Pure × pure (F1)</button>
          <button type="button" class="sci-chip" data-preset="Aa,Aa">Hybrid × hybrid (F2)</button>
          <button type="button" class="sci-chip" data-preset="Aa,aa">Test cross</button>
        </div>
        <table class="sci-table sci-punnett"><caption>Punnett square: each box is one possible child</caption>
          <thead><tr><td></td>${p2.split("").map((y) => `<th scope="col">${g(y)}</th>`).join("")}</tr></thead>
          <tbody>${p1.split("").map((x) => `<tr><th scope="row">${g(x)}</th>${p2.split("").map((y) => { const k = order([x, y].sort().join("")); return `<td class="${k.includes("A") ? "is-dom" : "is-rec"}"><span aria-hidden="true">${k.includes("A") ? T.icon[0] : T.icon[1]}</span> ${g(k)}<small>${phen(k)}</small></td>`; }).join("")}</tr>`).join("")}</tbody>
        </table>
        <div class="sci-readout" aria-live="polite"><p>Genotypes: <strong>${ratio(Object.fromEntries(Object.entries(counts).map(([k, n]) => [g(k), n])))}</strong></p><p>What they look like: <strong>${ratio(pc)}</strong>${pc[T.dom] === 3 ? " — Mendel's famous 3 : 1 ratio." : ""}</p></div>`;
      if (focusSel) $(focusSel, m)?.focus();
    };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.tr !== undefined) { tr = Number(b.dataset.tr); draw(`[data-tr="${tr}"]`); }
      else if (b.dataset.p) { if (b.dataset.p === "1") p1 = b.dataset.v; else p2 = b.dataset.v; draw(`[data-p="${b.dataset.p}"][data-v="${b.dataset.v}"]`); }
      else if (b.dataset.preset) { [p1, p2] = b.dataset.preset.split(","); draw(`[data-preset="${b.dataset.preset}"]`); }
      else return;
      S.markDone("biology", "mendel");
    });
    draw();
  }

  const DIAGRAMS = {
    heart: {
      name: "Human heart",
      note: "Drawn as if you are facing the person, so the heart's right side is on the left of the picture.",
      labels: ["Right atrium", "Right ventricle", "Left atrium", "Left ventricle", "Aorta", "Vena cava", "Pulmonary artery"],
      marks: [[95, 135], [112, 215], [205, 130], [190, 222], [228, 40], [78, 40], [150, 64]],
      svg: (ink) => `
        <path d="M70 110 Q60 60 78 30 M100 110 Q96 60 100 28" fill="none" stroke="#2563eb" stroke-width="18" stroke-linecap="round" opacity=".55" />
        <path d="M168 112 Q160 30 225 34 Q262 38 258 82" fill="none" stroke="#dc2626" stroke-width="20" stroke-linecap="round" opacity=".6" />
        <path d="M140 112 Q132 70 160 62 Q178 58 182 70" fill="none" stroke="#2563eb" stroke-width="14" stroke-linecap="round" opacity=".5" />
        <path d="M150 280 C90 250 50 200 55 150 C58 112 90 100 120 108 C135 112 145 118 150 124 C158 112 175 100 205 104 C240 108 252 140 246 172 C238 216 200 252 150 280 Z" fill="rgba(220,38,38,.18)" stroke="${ink}" stroke-width="2.5" />
        <line x1="150" y1="124" x2="150" y2="276" stroke="${ink}" stroke-width="2" />
        <line x1="60" y1="168" x2="246" y2="168" stroke="${ink}" stroke-width="1.5" stroke-dasharray="5 5" />`
    },
    flower: {
      name: "Flower (cut in half)",
      note: "Stamens are the male parts (anther + filament); the pistil is the female part (stigma + style + ovary).",
      labels: ["Petal", "Sepal", "Anther", "Filament", "Stigma", "Style", "Ovary"],
      marks: [[70, 95], [95, 205], [205, 72], [200, 140], [150, 48], [168, 110], [150, 182]],
      svg: (ink) => `
        <line x1="150" y1="290" x2="150" y2="210" stroke="#15803d" stroke-width="8" />
        <path d="M150 205 Q100 215 80 190 Q110 186 150 200 Q190 186 220 190 Q200 215 150 205 Z" fill="rgba(22,163,74,.45)" stroke="${ink}" stroke-width="1.5" />
        <path d="M150 196 Q70 190 50 110 Q60 70 95 80 Q130 120 150 180 Z" fill="rgba(236,72,153,.35)" stroke="${ink}" stroke-width="1.5" />
        <path d="M150 196 Q230 190 250 110 Q240 70 205 80 Q170 120 150 180 Z" fill="rgba(236,72,153,.35)" stroke="${ink}" stroke-width="1.5" />
        <ellipse cx="150" cy="182" rx="22" ry="18" fill="rgba(34,197,94,.45)" stroke="${ink}" stroke-width="1.5" />
        <circle cx="143" cy="182" r="3" fill="${ink}" /><circle cx="155" cy="178" r="3" fill="${ink}" /><circle cx="152" cy="188" r="3" fill="${ink}" />
        <line x1="150" y1="164" x2="150" y2="62" stroke="#16a34a" stroke-width="5" />
        <ellipse cx="150" cy="56" rx="12" ry="8" fill="#a3e635" stroke="${ink}" stroke-width="1.5" />
        <path d="M128 180 Q115 120 112 78 M172 180 Q185 120 192 78" fill="none" stroke="#ca8a04" stroke-width="3" />
        <ellipse cx="111" cy="72" rx="9" ry="13" fill="#facc15" stroke="${ink}" stroke-width="1.5" />
        <ellipse cx="193" cy="72" rx="9" ry="13" fill="#facc15" stroke="${ink}" stroke-width="1.5" />`
    }
  };
  function labLabel(m) {
    let which = "heart";
    let picks = {};
    let checked = false;
    const draw = (focusSel) => {
      const D = DIAGRAMS[which];
      const ink = isDark() ? "#e5e7eb" : "#1f2937";
      const order = D.labels.map((l, i) => [l, i]).sort((a, b) => a[0].localeCompare(b[0]));
      const right = Object.entries(picks).filter(([k, v]) => Number(v) === Number(k)).length;
      m.innerHTML = `
        <div class="sci-chips" role="group" aria-label="Diagram">${Object.entries(DIAGRAMS).map(([k, d]) => `<button type="button" class="sci-chip" data-dg="${k}" aria-pressed="${k === which}">${d.name}</button>`).join("")}</div>
        <div class="sci-lab__grid">
          <svg class="sci-svg sci-svg--diagram" viewBox="0 0 300 300" role="img" aria-label="${D.name} with numbered parts">
            ${D.svg(ink)}
            ${D.marks.map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="13" fill="${checked ? (Number(picks[i]) === i ? "#16a34a" : "#dc2626") : "#7c3aed"}" stroke="#fff" stroke-width="2" /><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${i + 1}</text></g>`).join("")}
          </svg>
          <div>
            <p class="sci-muted">${D.note}</p>
            <ol class="sci-label-list">${D.marks.map((_, i) => `<li><label>Part ${i + 1}
              <select data-mark="${i}"><option value="">Choose…</option>${order.map(([l, k]) => `<option value="${k}"${String(picks[i]) === String(k) ? " selected" : ""}>${l}</option>`).join("")}</select></label>
              ${checked ? (Number(picks[i]) === i ? '<span class="sci-good">✓</span>' : `<span class="sci-bad">✗ ${D.labels[i]}</span>`) : ""}</li>`).join("")}</ol>
            <div class="sci-row">${btn("Check my labels", "data-check")}${btn("Start again", "data-reset", "ghost")}</div>
            ${checked ? `<p class="sci-big" aria-live="polite">${right} / ${D.labels.length} correct</p>` : ""}
          </div>
        </div>`;
      if (focusSel) $(focusSel, m)?.focus();
    };
    m.addEventListener("change", (e) => {
      if (e.target.dataset.mark === undefined) return;
      picks[e.target.dataset.mark] = e.target.value;
    });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.dg) { which = b.dataset.dg; picks = {}; checked = false; draw(`[data-dg="${which}"]`); }
      else if (b.hasAttribute("data-check")) { checked = true; draw("[data-check]"); S.markDone("biology", "label"); }
      else if (b.hasAttribute("data-reset")) { picks = {}; checked = false; draw("[data-reset]"); }
    });
    draw();
    document.addEventListener("sci-theme", () => draw());
  }

  /* ======================================================================
     Practice: questions from the shared bank, mistakes to the notebook
     ====================================================================== */
  /* ======================================================================
     SPACE LABS
     ====================================================================== */
  /* name, gravity (m/s²), colour */
  const WORLDS = [
    ["Mercury", 3.7, "#a8a29e"], ["Venus", 8.87, "#d6a35c"], ["Earth", 9.81, "#3b82f6"], ["Moon", 1.62, "#94a3b8"], ["Mars", 3.71, "#c2410c"],
    ["Jupiter", 24.79, "#c08552"], ["Saturn", 10.44, "#d9c38c"], ["Uranus", 8.69, "#5eb8c9"], ["Neptune", 11.15, "#3b5bdb"]
  ];
  function labWeight(m) {
    let kg = 50;
    m.innerHTML = `<div class="sci-controls"><label class="sci-range">Your mass <output>${kg} kg</output><input type="range" min="10" max="120" step="1" value="${kg}" aria-label="Your mass in kilograms" data-kg /></label></div>
      <div class="sci-wt" role="list" aria-label="How heavy you would feel on each world"></div>
      <p class="sci-muted">Your <strong>mass</strong> (how much of you there is) is the same everywhere. Your <strong>weight</strong> is the pull of gravity on you: W = m × g. "Feels like" is what a bathroom scale made on Earth would show.</p>`;
    const draw = () => {
      $(".sci-wt", m).innerHTML = WORLDS.map(([name, g, c]) => {
        const feel = (kg * g) / 9.81;
        return `<div class="sci-wt__row" role="listitem" style="--c:${c}"><span class="sci-wt__name"><i aria-hidden="true"></i>${name}</span>
          <span class="sci-wt__bar" aria-hidden="true"><b style="width:${Math.max(2, (g / 24.79) * 100).toFixed(1)}%"></b></span>
          <span class="sci-wt__val">Feels like <strong>${Math.round(feel)} kg</strong><span class="sci-muted"> · you'd jump ${fmt(9.81 / g, 1)}× as high</span></span></div>`;
      }).join("");
    };
    m.addEventListener("input", (e) => {
      if (!e.target.matches("[data-kg]")) return;
      kg = Number(e.target.value);
      e.target.parentElement.querySelector("output").textContent = `${kg} kg`;
      draw();
      S.markDone("space", "weight");
    });
    draw();
  }

  function labOrbitCalc(m) {
    const GM = 398600.4418;
    const RE = 6371;
    const MIN = 160;
    const MAX = 40000;
    const toH = (v) => MIN * Math.pow(MAX / MIN, v / 1000);
    const toV = (h) => Math.round((Math.log(h / MIN) / Math.log(MAX / MIN)) * 1000);
    const presets = [["Space station", 400], ["Sun-synchronous", 700], ["GPS", 20200], ["Geostationary", 35786]];
    let h = 400;
    const k = 100 / (RE + MAX);
    m.innerHTML = `<div class="sci-controls"><label class="sci-range">Height above the Earth <output></output><input type="range" min="0" max="1000" step="1" value="${toV(h)}" aria-label="Height above the Earth" data-h /></label>
        <div class="sci-row" role="group" aria-label="Real orbits">${presets.map(([n, v]) => `<button type="button" class="sci-chip" data-hp="${v}" aria-pressed="false">${n} · ${v.toLocaleString("en-IN")} km</button>`).join("")}</div></div>
      <div class="sci-orbit">
        <svg viewBox="-104 -104 208 208" class="sci-orbit__svg" role="img" aria-label="The Earth and the orbit, drawn to scale">
          <circle class="sci-orbit__path" r="10"/><circle class="sci-orbit__earth" r="${(RE * k).toFixed(2)}"/>
          <circle class="sci-orbit__india" r="2.2" cx="${(RE * k * 0.35).toFixed(2)}" cy="${(-RE * k * 0.36).toFixed(2)}"/>
          <circle class="sci-orbit__sat" r="3.4" cx="0" cy="0"/></svg>
        <div class="sci-orbit__out" aria-live="polite"></div>
      </div>
      <p class="sci-eq">v = √(GM ÷ r) &nbsp;·&nbsp; T = 2πr ÷ v &nbsp;·&nbsp; r = Earth's radius (6,371 km) + height</p>`;
    const path = $(".sci-orbit__path", m);
    const satDot = $(".sci-orbit__sat", m);
    const out = $(".sci-orbit__out", m);
    let ang = -0.6;
    let T = 0;
    const time = (s) => {
      const hh = Math.floor(s / 3600);
      const mm = Math.round((s % 3600) / 60);
      return hh ? `${hh} h ${mm} min` : `${mm} min`;
    };
    const draw = () => {
      const r = RE + h;
      const v = Math.sqrt(GM / r);
      T = (2 * Math.PI * r) / v;
      path.setAttribute("r", (r * k).toFixed(2));
      $("output", m).textContent = `${Math.round(h).toLocaleString("en-IN")} km`;
      $$("[data-hp]", m).forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.hp) - h) < 1)));
      const geo = Math.abs(h - 35786) < 400;
      out.innerHTML = `<p><span class="sci-muted">Speed</span> <strong>${v.toFixed(2)} km/s</strong> <span class="sci-muted">(${Math.round(v * 3600).toLocaleString("en-IN")} km/h)</span></p>
        <p><span class="sci-muted">One orbit takes</span> <strong>${time(T)}</strong></p>
        <p><span class="sci-muted">Orbits in a day</span> <strong>${fmt(86164 / T, 1)}</strong></p>
        <p class="${geo ? "sci-good" : "sci-muted"}">${geo ? "✓ Geostationary height: one orbit takes as long as one turn of the Earth, so the satellite stays over one spot." : h < 2000 ? "Low orbit: fast and close, great for photos and the space station." : "Higher orbits are slower and take longer to go round."}</p>`;
      placeSat();
    };
    const placeSat = () => {
      const r = (RE + h) * k;
      satDot.setAttribute("cx", (Math.cos(ang) * r).toFixed(2));
      satDot.setAttribute("cy", (Math.sin(ang) * r).toFixed(2));
    };
    let raf = 0;
    let last = 0;
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      ang -= (dt * Math.PI * 2) / Math.max(1.2, T / 3600);
      placeSat();
    };
    if (!reduced) whenVisible(m, () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { cancelAnimationFrame(raf); raf = 0; });
    m.addEventListener("input", (e) => {
      if (!e.target.matches("[data-h]")) return;
      h = toH(Number(e.target.value));
      draw();
      S.markDone("space", "orbitcalc");
    });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-hp]");
      if (!b) return;
      h = Number(b.dataset.hp);
      $("[data-h]", m).value = toV(h);
      draw();
      S.markDone("space", "orbitcalc");
    });
    draw();
  }

  function labLight(m) {
    const LY = 9.4607e12;
    const C = 299792.458;
    /* name, distance in km, note */
    const PLACES = [
      ["Moon", 384400, "The Moon is about 384,400 km away. A radio message to a Moon lander takes just over a second each way."],
      ["Sun", 149.6e6, "The Sun is about 150 million km away (1 astronomical unit). The sunlight you see now left the Sun about 8 minutes ago."],
      ["Mars, at its closest", 55e6, "Mars's distance keeps changing as both planets move. Even at its closest, a message takes about 3 minutes, so rovers can't be driven live with a joystick."],
      ["Neptune, from the Sun", 4.5e9, "Neptune is about 30 times farther from the Sun than the Earth is. Sunlight takes over 4 hours to get there."],
      ["Proxima Centauri", 4.24 * LY, "The nearest star to the Sun is 4.24 light-years away. Its light is over 4 years old when it reaches us."],
      ["Centre of the Milky Way", 26000 * LY, "Our galaxy is a spiral about 100,000 light-years across, and we live about 26,000 light-years from its centre."],
      ["Andromeda Galaxy", 2.5e6 * LY, "The nearest big galaxy. On a very dark night it's a faint smudge: light that left it about 2.5 million years ago."]
    ];
    const sup = (n) => String(n).replace(/[-0-9]/g, (d) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(d)]);
    const big = (n) => n >= 1e15 ? `${fmt(n / 10 ** Math.floor(Math.log10(n)), 1)} × 10${sup(Math.floor(Math.log10(n)))}` : n >= 1e12 ? `${fmt(n / 1e12, 1)} trillion` : n >= 1e9 ? `${fmt(n / 1e9, 1)} billion` : n >= 1e6 ? `${fmt(n / 1e6, 1)} million` : Math.round(n).toLocaleString("en-IN");
    const dur = (s) => {
      if (s < 60) return `${fmt(s, 2)} seconds`;
      if (s < 3600) return `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
      if (s < 86400) return `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`;
      const days = s / 86400;
      if (days < 365.25) return `${Math.round(days)} days`;
      const y = days / 365.25;
      return y < 100 ? `${fmt(y, 2)} years` : `${big(y)} years`;
    };
    const pos = (km) => Math.min(100, Math.max(0, ((Math.log10(km) - 5.4) / (19.5 - 5.4)) * 100));
    let pick = 1;
    m.innerHTML = `<div class="sci-row" role="group" aria-label="Choose a place">${PLACES.map(([n], i) => `<button type="button" class="sci-chip" data-place="${i}" aria-pressed="false">${n}</button>`).join("")}</div>
      <div class="sci-ly" aria-hidden="true"><span class="sci-ly__line"></span>${PLACES.map(([, km], i) => `<span class="sci-ly__tick" style="left:${pos(km).toFixed(1)}%" data-tick="${i}"></span>`).join("")}<span class="sci-ly__beam"></span><span class="sci-ly__end">Earth</span></div>
      <p class="sci-muted sci-ly__scale">Each step along the line is 10 times farther than the last.</p>
      <div class="sci-ly__out" aria-live="polite"></div>
      <p class="sci-muted">Light travels about 3 lakh km every second. A <strong>light-year</strong> is a distance, not a time: how far light goes in a year, about 9.46 trillion km.</p>`;
    const draw = () => {
      const [name, km, note] = PLACES[pick];
      $$("[data-place]", m).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.place) === pick)));
      $$("[data-tick]", m).forEach((t) => t.classList.toggle("is-on", Number(t.dataset.tick) === pick));
      $(".sci-ly__beam", m).style.width = `${pos(km).toFixed(1)}%`;
      const hours = km / 100;
      $(".sci-ly__out", m).innerHTML = `<p class="sci-big">${name}</p>
        <div class="sci-ly__grid"><p><span class="sci-muted">Distance</span><strong>${big(km)} km</strong></p>
        <p><span class="sci-muted">Light takes</span><strong>${dur(km / C)}</strong></p>
        <p><span class="sci-muted">A car at 100 km/h takes</span><strong>${hours < 24 * 365.25 ? `${Math.round(hours / 24)} days` : `${big(hours / 24 / 365.25)} years`}</strong></p></div>
        <p>${note}</p>`;
    };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-place]");
      if (!b) return;
      pick = Number(b.dataset.place);
      draw();
      S.markDone("space", "light");
    });
    draw();
  }

  /* year, title, what happened */
  const MISSIONS = [
    [1962, "INCOSPAR set up", "Vikram Sarabhai, the father of India's space programme, set up the Indian National Committee for Space Research."],
    [1963, "First rocket from Thumba", "A small sounding rocket flew from Thumba, Kerala, on 21 November 1963. Thumba lies close to the magnetic equator, good for studying the upper air."],
    [1969, "ISRO founded", "The Indian Space Research Organisation was formed on 15 August 1969."],
    [1975, "Aryabhata", "India's first satellite, named after the ancient astronomer, was launched on 19 April 1975 by a Soviet rocket."],
    [1980, "SLV-3 and Rohini", "India's own rocket, SLV-3, put the Rohini satellite into orbit on 18 July 1980. Its project director was A. P. J. Abdul Kalam."],
    [1984, "Rakesh Sharma in space", "The first Indian in space flew on the Soviet Soyuz T-11 in April 1984. Asked how India looked from space, he said “Saare Jahan Se Achha”."],
    [1994, "PSLV's first success", "The Polar Satellite Launch Vehicle had its first successful flight in October 1994 and became ISRO's workhorse rocket."],
    [2008, "Chandrayaan-1", "India's first Moon mission, launched on 22 October 2008, helped find water molecules on the Moon's surface."],
    [2014, "Mangalyaan reaches Mars", "The Mars Orbiter Mission entered Mars orbit on 24 September 2014. India was the first country to succeed on its first attempt, and the first in Asia."],
    [2017, "104 satellites in one launch", "On 15 February 2017, PSLV-C37 put 104 satellites into orbit in a single launch, a world record at the time."],
    [2019, "Chandrayaan-2", "Its orbiter is still studying the Moon. The Vikram lander was lost during its landing attempt in September 2019."],
    [2023, "Chandrayaan-3 lands", "On 23 August 2023 the Vikram lander touched down near the Moon's south pole, a first for any country. 23 August is now India's National Space Day."],
    [2023, "Aditya-L1", "India's first mission to study the Sun was launched on 2 September 2023 and reached its orbit around the L1 point on 6 January 2024."],
    [2025, "SpaDeX docking", "In January 2025 ISRO joined two satellites together in orbit, making India the fourth country to dock spacecraft in space."]
  ];
  function labMissions(m) {
    let a = 0;
    let b = 1;
    let right = 0;
    let asked = 0;
    const deal = () => {
      do { a = Math.floor(Math.random() * MISSIONS.length); b = Math.floor(Math.random() * MISSIONS.length); } while (MISSIONS[a][0] === MISSIONS[b][0]);
    };
    m.innerHTML = `<div class="sci-game" aria-labelledby="sciGameT"><p class="sci-game__q" id="sciGameT">Which came first?</p><div class="sci-game__cards" role="group" aria-label="Pick the earlier event"></div><div class="sci-game__fb" aria-live="polite"></div></div>
      <ol class="sci-tl">${MISSIONS.map(([y, t, d]) => `<li><span class="sci-tl__year">${y}</span><div><strong>${t}</strong><p>${d}</p></div></li>`).join("")}</ol>`;
    const draw = () => {
      $(".sci-game__cards", m).innerHTML = [a, b].map((i) => `<button type="button" class="sci-game__card" data-pick="${i}"><strong>${MISSIONS[i][1]}</strong><span>${MISSIONS[i][2].split(".")[0]}.</span></button>`).join("");
      $(".sci-game__fb", m).innerHTML = asked ? `<p class="sci-muted">Score: ${right} of ${asked}</p>` : "";
    };
    m.addEventListener("click", (e) => {
      if (e.target.closest("[data-again]")) { deal(); draw(); $(".sci-game__card", m)?.focus(); return; }
      const c = e.target.closest("[data-pick]");
      if (!c || c.disabled) return;
      const first = MISSIONS[a][0] < MISSIONS[b][0] ? a : b;
      const ok = Number(c.dataset.pick) === first;
      asked++;
      if (ok) right++;
      $$(".sci-game__card", m).forEach((x) => {
        const i = Number(x.dataset.pick);
        x.disabled = true;
        x.classList.add(i === first ? "is-right" : "is-later");
        x.insertAdjacentHTML("beforeend", `<em>${MISSIONS[i][0]}</em>`);
      });
      $(".sci-game__fb", m).innerHTML = `<p class="${ok ? "sci-good" : "sci-bad"}">${ok ? "✓ Right!" : "✗ Not quite."} ${MISSIONS[first][1]} came first, in ${MISSIONS[first][0]}.</p><p class="sci-muted">Score: ${right} of ${asked}</p>${btn("Next pair →", "data-again")}`;
      $("[data-again]", m).focus();
      S.markDone("space", "missions");
    });
    deal();
    draw();
  }

  function labQuiz(m, subject) {
    const all = (DATA.QUIZ_BANK || []).filter((q) => q.lab === "sci" && q.sci === subject);
    if (!all.length) { m.innerHTML = '<p class="sci-muted">Questions could not load. Refresh the page.</p>'; return; }
    let i = 0, right = 0;
    let order = all.slice().sort(() => Math.random() - 0.5);
    const trackName = { entrance: "School & entrance", tnpsc: "TNPSC", upsc: "UPSC" };
    const draw = () => {
      if (i >= order.length) {
        m.innerHTML = `<div class="sci-result"><p class="sci-big">${right} / ${order.length}</p><p>${right === order.length ? "Perfect score!" : "Wrong answers are saved in your dashboard's Mistake notebook, so you can retest them later."}</p>
          <div class="sci-row">${btn("Try again", "data-again")}<a class="sci-btn sci-btn--ghost" href="dashboard.html#revision">Open Revision & Mistakes →</a></div></div>`;
        S.markDone(subject, "quiz");
        $("[data-again]", m).focus();
        return;
      }
      const q = order[i];
      m.innerHTML = `<div class="sci-q">
        <p class="sci-q__meta">Question ${i + 1} of ${order.length} · ${trackName[q.track] || q.track}</p>
        <p class="sci-q__text">${esc(q.q)}</p>
        <div class="sci-q__opts" role="group" aria-label="Answers">${q.opts.map((o, k) => `<button type="button" class="sci-opt" data-opt="${k}">${esc(o)}</button>`).join("")}</div>
        <div class="sci-q__fb" aria-live="polite"></div></div>`;
    };
    m.addEventListener("click", (e) => {
      if (e.target.closest("[data-again]")) { i = 0; right = 0; order = all.slice().sort(() => Math.random() - 0.5); draw(); $(".sci-opt", m)?.focus(); return; }
      if (e.target.closest("[data-next]")) { i++; draw(); $(".sci-opt", m)?.focus() || $("[data-again]", m)?.focus(); return; }
      const b = e.target.closest("[data-opt]");
      if (!b || b.disabled) return;
      const q = order[i];
      const k = Number(b.dataset.opt);
      const ok = k === q.ans;
      if (ok) right++;
      $$(".sci-opt", m).forEach((x, n) => { x.disabled = true; if (n === q.ans) x.classList.add("is-right"); else if (n === k) x.classList.add("is-wrong"); });
      const saved = S.recordMistake(q, ok);
      $(".sci-q__fb", m).innerHTML = `<p class="${ok ? "sci-good" : "sci-bad"}">${ok ? "✓ Correct." : `✗ Not quite. The answer is <strong>${esc(q.opts[q.ans])}</strong>.`}</p><p>${esc(q.exp)}</p>
        ${saved === "saved" ? '<p class="sci-muted">Saved to your Mistake notebook.</p>' : saved === "fixed" ? '<p class="sci-muted">Fixed! Removed from your Mistake notebook.</p>' : ""}
        <div class="sci-row">${btn(i === order.length - 1 ? "See my score" : "Next question →", "data-next")}</div>`;
      $("[data-next]", m).focus();
    });
    draw();
  }

  /* ======================================================================
     Content: explained cards and key facts
     ====================================================================== */
  const CARDS = {
    physics: [
      ["⚙️", "Force", "விசை", "A push or a pull. It can start, stop, speed up, slow down or change the direction of a moving object.", "Kicking a football, or brakes stopping a bus.", "Newton's laws, F = ma, unit newton (N)."],
      ["🔋", "Energy", "ஆற்றல்", "The ability to do work. It can't be made or destroyed, only changed from one form to another.", "A fan turns electrical energy into kinetic (movement) energy.", "Law of conservation of energy; kinetic and potential energy; unit joule (J)."],
      ["🏋️", "Work and power", "வேலை, திறன்", "Work is done when a force moves something. Power is how fast the work is done.", "Climbing stairs quickly needs more power than climbing slowly, for the same work.", "W = F × s; P = W ÷ t; units joule and watt."],
      ["🌍", "Gravity", "ஈர்ப்பு விசை", "The pull every mass has on every other mass. Earth's gravity gives things weight.", "Why a dropped ball falls, and why the Moon orbits the Earth.", "g ≈ 9.8 m/s²; mass vs weight; Newton's law of gravitation."],
      ["💡", "Light", "ஒளி", "A form of energy that travels in straight lines at about 3 × 10⁸ m/s. It reflects off surfaces and bends (refracts) between materials.", "A spoon looks bent in a glass of water because of refraction.", "Laws of reflection, refraction, lenses, dispersion, the human eye."],
      ["🔊", "Sound", "ஒலி", "Vibrations that travel through a medium (solid, liquid or gas) as waves. It cannot travel through a vacuum.", "Thunder is heard after lightning because light is much faster than sound.", "Speed of sound in air ≈ 343 m/s; echo; frequency and pitch; ultrasound."],
      ["⚡", "Electricity", "மின்சாரம்", "The flow of electric charge (current) through a conductor, pushed by a voltage.", "Switching on a bulb completes the circuit so current flows.", "Ohm's law V = IR; series and parallel; electric power; 1 kWh = 1 unit."],
      ["🧲", "Magnetism", "காந்தவியல்", "The force from magnets and moving charges. Every magnet has a north and south pole.", "Electric motors, speakers and the compass all use magnetism.", "Magnetic field lines; electromagnet; Fleming's rules; electromagnetic induction."]
    ],
    chemistry: [
      ["⚛️", "Atom", "அணு", "The smallest particle of an element, made of protons and neutrons in a nucleus with electrons around it.", "A grain of sand contains billions of billions of atoms.", "Atomic number, mass number, isotopes, electron shells."],
      ["🔗", "Molecule", "மூலக்கூறு", "Two or more atoms joined together by chemical bonds.", "A water molecule (H₂O) is two hydrogen atoms bonded to one oxygen atom.", "Covalent and ionic bonds; molecular formula."],
      ["🧱", "Element", "தனிமம்", "A pure substance made of only one kind of atom. There are 118 known elements.", "Gold, oxygen and carbon are elements.", "Periodic table: groups, periods, metals and non-metals."],
      ["🧂", "Compound", "சேர்மம்", "A substance made of two or more elements chemically joined in a fixed ratio. It has new properties.", "Salt (NaCl) is safe to eat, though sodium and chlorine on their own are dangerous.", "Compounds vs mixtures; chemical formulas."],
      ["🍋", "Acid", "அமிலம்", "A substance that gives H⁺ ions in water. Acids taste sour and turn blue litmus red; pH below 7.", "Lemon juice (citric acid) and vinegar (acetic acid).", "pH scale, indicators, neutralisation, acids in daily life."],
      ["🧼", "Base", "காரம்", "A substance that reacts with acids; bases that dissolve in water are alkalis. They feel soapy and turn red litmus blue; pH above 7.", "Baking soda and soap are basic.", "Neutralisation: acid + base → salt + water."],
      ["🔥", "Chemical reaction", "வேதிவினை", "A change in which substances turn into new substances, shown by a balanced chemical equation.", "Burning gas, rusting iron and cooking food are reactions.", "Types: combination, decomposition, displacement, redox; balancing equations."],
      ["🔩", "Metals and non-metals", "உலோகம், அலோகம்", "Metals are usually shiny, conduct heat and electricity, and can be beaten into sheets. Non-metals are usually dull and poor conductors.", "Copper wires carry electricity; the plastic around them doesn't.", "Reactivity series, corrosion, alloys, ores and extraction."]
    ],
    biology: [
      ["🔬", "Cell", "செல்", "The basic unit of life. Every living thing is made of one or more cells.", "Your body has trillions of cells: blood cells, nerve cells, muscle cells and more.", "Cell theory; plant vs animal cells; organelles."],
      ["🧬", "DNA", "டி.என்.ஏ", "Deoxyribonucleic acid: the molecule that carries the instructions for making and running a living thing.", "DNA tests can identify people and show family relationships.", "Double helix (Watson and Crick, 1953); base pairing; genes."],
      ["🧩", "Gene", "மரபணு", "A section of DNA that carries the instruction for one trait or protein. Genes are passed from parents to children.", "Eye colour and blood group are decided by genes.", "Mendel's laws; dominant and recessive; heredity."],
      ["🌿", "Photosynthesis", "ஒளிச்சேர்க்கை", "How green plants make food from carbon dioxide and water, using sunlight and chlorophyll, giving off oxygen.", "Every breath of oxygen you take comes from photosynthesis.", "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (with light and chlorophyll)."],
      ["🫁", "Respiration", "சுவாசம்", "How cells release energy from food. With oxygen (aerobic) it makes carbon dioxide and water.", "During a hard run, muscles also respire without enough oxygen and make lactic acid, causing cramps.", "Aerobic vs anaerobic respiration; mitochondria; ATP."],
      ["⚗️", "Enzyme", "நொதி", "A protein that speeds up a chemical reaction in the body without being used up.", "Amylase in saliva starts breaking down starch in your mouth.", "Digestive enzymes; enzymes in industry."],
      ["📨", "Hormone", "ஹார்மோன்", "A chemical messenger made by glands and carried in the blood to control body activities.", "Insulin from the pancreas controls blood sugar; too little causes diabetes.", "Endocrine glands; insulin, thyroxine, adrenaline."],
      ["🌳", "Ecosystem", "சூழல் மண்டலம்", "All the living things in an area together with their non-living surroundings (air, water, soil).", "A pond, a forest and a grassland are ecosystems.", "Food chains and webs, energy flow, the 10% law, biodiversity."]
    ],
    space: [
      ["⭐", "Star", "நட்சத்திரம்", "A huge ball of hot gas that makes its own light and heat by nuclear fusion. The Sun is a medium-sized star.", "Stars look like points only because they are so far away; most are suns like ours.", "Life of a star: nebula → main-sequence star → red giant → white dwarf, or for big stars a supernova → neutron star or black hole."],
      ["🪐", "Planet", "கோள்", "A round body that goes round the Sun and has cleared other objects from its path. Our solar system has eight.", "Pluto was moved to the new group of 'dwarf planets' in 2006, because it shares its path with many icy objects.", "Inner rocky planets vs outer gas and ice giants; the 2006 IAU definition."],
      ["🌌", "Galaxy", "விண்மீன் திரள்", "A huge family of billions of stars, gas and dust held together by gravity. Ours is the Milky Way (பால்வழி).", "The Milky Way is a spiral about 100,000 light-years across; the Sun is one star in one of its arms.", "Spiral, elliptical and irregular galaxies; Andromeda is the nearest big galaxy."],
      ["🕳️", "Black hole", "கருந்துளை", "A place where so much mass is squeezed so small that its gravity lets nothing escape, not even light.", "In 2019 the Event Horizon Telescope released the first picture of a black hole's shadow, in the galaxy M87.", "Chandrasekhar limit (about 1.4 Sun masses): S. Chandrasekhar won the 1983 Nobel Prize in Physics."],
      ["🛰️", "Satellite", "செயற்கைக்கோள்", "Anything that goes round a planet. The Moon is a natural satellite; the ones we launch are artificial satellites.", "TV, weather forecasts, maps on your phone and disaster warnings all depend on satellites.", "Uses: communication, weather, navigation (NavIC, GPS), remote sensing; GEO vs LEO."],
      ["📏", "Light-year", "ஒளியாண்டு", "The distance light travels in one year, about 9.46 trillion km. It measures distance, not time.", "The nearest star after the Sun, Proxima Centauri, is 4.24 light-years away.", "Also: astronomical unit (Earth–Sun distance, about 150 million km) and parsec (about 3.26 light-years)."],
      ["🚀", "Escape velocity", "விடுபடு திசைவேகம்", "The speed something needs to break free of a planet's gravity without more push. For the Earth it is about 11.2 km/s.", "To stay in low orbit instead, about 7.8 km/s sideways is enough: the object keeps falling around the Earth.", "Escape velocity from the Moon is about 2.4 km/s, which is why it has almost no air."],
      ["⚖️", "Lagrange point", "லாக்ரேஞ்ச் புள்ளி", "One of five places where the pulls of the Sun and the Earth balance, so a spacecraft can stay in step with the Earth.", "Aditya-L1 watches the Sun nonstop from near L1, about 1.5 million km from the Earth towards the Sun.", "L1 for watching the Sun; L2 (on the far side) is home to the James Webb Space Telescope."]
    ]
  };
  const FACTS_HTML = {
    physics: () => {
      const rows = [
        ["Speed", "distance ÷ time", "m/s"], ["Acceleration", "a = (v − u) ÷ t", "m/s²"], ["First equation of motion", "v = u + at", "m/s"],
        ["Second equation of motion", "s = ut + ½at²", "m"], ["Third equation of motion", "v² = u² + 2as", "—"], ["Force", "F = m × a", "newton (N)"],
        ["Momentum", "p = m × v", "kg·m/s"], ["Weight", "W = m × g", "N"], ["Work", "W = F × s", "joule (J)"],
        ["Kinetic energy", "KE = ½ m v²", "J"], ["Potential energy", "PE = m g h", "J"], ["Power", "P = W ÷ t", "watt (W)"],
        ["Pressure", "P = F ÷ A", "pascal (Pa)"], ["Density", "ρ = m ÷ V", "kg/m³"], ["Ohm's law", "V = I × R", "volt (V), ohm (Ω)"],
        ["Electric power", "P = V × I = I²R", "W"], ["Wave speed", "v = f × λ", "m/s"], ["Lens formula", "1/v − 1/u = 1/f", "—"],
        ["Mirror formula", "1/v + 1/u = 1/f", "—"], ["Power of a lens", "P = 1 ÷ f (f in metres)", "dioptre (D)"], ["Pendulum time period", "T = 2π √(L ÷ g)", "second (s)"]
      ];
      return `<div class="sci-facts__tools"><label class="sci-search">Search formulas <input type="search" data-filter placeholder="e.g. energy, lens" /></label>${btn("🖨 Print", "data-print", "ghost")}</div>
        <table class="sci-table sci-table--facts"><caption>Physics formula sheet</caption><thead><tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">SI unit</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th><td class="sci-formula">${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>
        <p class="sci-muted">Useful values: g ≈ 9.8 m/s² · speed of light c ≈ 3 × 10⁸ m/s · speed of sound in air ≈ 343 m/s (at 20 °C) · G = 6.67 × 10⁻¹¹ N·m²/kg².</p>`;
    },
    chemistry: () => {
      const t = (cap, head, rows) => `<table class="sci-table sci-table--facts"><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      return `<div class="sci-facts__tools"><label class="sci-search">Search <input type="search" data-filter placeholder="e.g. soda, copper" /></label>${btn("🖨 Print", "data-print", "ghost")}</div>
        ${t("Everyday chemicals", ["Common name", "Chemical name", "Formula"], [
          ["Baking soda", "Sodium hydrogen carbonate", "NaHCO₃"], ["Washing soda", "Sodium carbonate decahydrate", "Na₂CO₃·10H₂O"], ["Common salt", "Sodium chloride", "NaCl"],
          ["Bleaching powder", "Calcium oxychloride", "CaOCl₂"], ["Plaster of Paris", "Calcium sulphate hemihydrate", "CaSO₄·½H₂O"], ["Gypsum", "Calcium sulphate dihydrate", "CaSO₄·2H₂O"],
          ["Quicklime", "Calcium oxide", "CaO"], ["Slaked lime", "Calcium hydroxide", "Ca(OH)₂"], ["Caustic soda", "Sodium hydroxide", "NaOH"],
          ["Dry ice", "Solid carbon dioxide", "CO₂"], ["Laughing gas", "Nitrous oxide", "N₂O"], ["Marsh gas", "Methane", "CH₄"]])}
        ${t("Common alloys", ["Alloy", "Made of", "Used for"], [
          ["Brass", "Copper + zinc", "Taps, musical instruments"], ["Bronze", "Copper + tin", "Statues, medals"], ["Steel", "Iron + a little carbon", "Buildings, bridges"],
          ["Stainless steel", "Iron + chromium + nickel", "Utensils, surgical tools"], ["Solder", "Lead + tin (or lead-free mixes)", "Joining electrical wires"], ["Duralumin", "Aluminium + copper + magnesium + manganese", "Aircraft bodies"]])}
        ${t("Metals and their ores", ["Metal", "Main ore"], [
          ["Aluminium", "Bauxite"], ["Iron", "Haematite, magnetite"], ["Copper", "Copper pyrites"], ["Zinc", "Zinc blende"], ["Lead", "Galena"], ["Mercury", "Cinnabar"]])}`;
    },
    biology: () => {
      const t = (cap, head, rows) => `<table class="sci-table sci-table--facts"><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      return `<div class="sci-facts__tools"><label class="sci-search">Search <input type="search" data-filter placeholder="e.g. vitamin, bone" /></label>${btn("🖨 Print", "data-print", "ghost")}</div>
        ${t("Vitamins and deficiency diseases", ["Vitamin", "Lack of it causes", "Found in"], [
          ["A", "Night blindness", "Carrots, milk, green leafy vegetables"], ["B1 (thiamine)", "Beriberi", "Whole grains, pulses"], ["B3 (niacin)", "Pellagra", "Groundnuts, meat, grains"],
          ["B12", "Pernicious anaemia", "Milk, eggs, meat"], ["C", "Scurvy (bleeding gums)", "Amla, oranges, lemons"], ["D", "Rickets (soft, bent bones)", "Sunlight on skin, fish, eggs"],
          ["K", "Blood doesn't clot properly", "Green leafy vegetables"]])}
        ${t("Human body in numbers", ["Fact", "Answer"], [
          ["Bones in an adult", "206"], ["Smallest bone", "Stapes, in the ear"], ["Longest bone", "Femur (thigh bone)"], ["Largest organ", "Skin"],
          ["Largest gland", "Liver"], ["Normal body temperature", "About 37 °C (98.6 °F)"], ["Resting heart rate", "About 72 beats a minute"],
          ["Normal blood pressure", "About 120/80 mm Hg"], ["Life of a red blood cell", "About 120 days"], ["Blood groups (ABO)", "A, B, AB and O"]])}`;
    },
    space: () => {
      const t = (cap, head, rows) => `<table class="sci-table sci-table--facts"><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      return `<div class="sci-facts__tools"><label class="sci-search">Search <input type="search" data-filter placeholder="e.g. Jupiter, Sriharikota" /></label>${btn("🖨 Print", "data-print", "ghost")}</div>
        ${t("The planets", ["Planet", "Type", "One spin (day)", "One orbit (year)", "Gravity (Earth = 1)"], [
          ["Mercury", "Rocky", "59 Earth days", "88 days", "0.38"], ["Venus", "Rocky", "243 Earth days (backwards)", "225 days", "0.91"], ["Earth", "Rocky", "23 h 56 min", "365¼ days", "1"],
          ["Mars", "Rocky", "24 h 37 min", "687 days", "0.38"], ["Jupiter", "Gas giant", "9 h 56 min", "11.9 years", "2.53"], ["Saturn", "Gas giant", "10 h 34 min", "29.5 years", "1.06"],
          ["Uranus", "Ice giant", "17 h 14 min (backwards)", "84 years", "0.89"], ["Neptune", "Ice giant", "16 h 6 min", "165 years", "1.14"]])}
        ${t("ISRO centres", ["Centre", "Where", "What it does"], [
          ["ISRO headquarters", "Bengaluru, Karnataka", "Runs India's space programme"], ["Satish Dhawan Space Centre (SDSC SHAR)", "Sriharikota, Andhra Pradesh", "India's main launch site"],
          ["Vikram Sarabhai Space Centre (VSSC)", "Thiruvananthapuram, Kerala", "Designs and builds rockets"], ["ISRO Propulsion Complex (IPRC)", "Mahendragiri, Tamil Nadu", "Builds and tests rocket engines"],
          ["U R Rao Satellite Centre (URSC)", "Bengaluru, Karnataka", "Designs and builds satellites"], ["Thumba Equatorial Rocket Launching Station", "Thumba, Kerala", "Where India's first rocket flew, in 1963"],
          ["New spaceport for small rockets", "Kulasekarapattinam, Thoothukudi, Tamil Nadu", "Being built for SSLV launches"]])}
        ${t("India's rockets", ["Rocket", "Best for", "Known for"], [
          ["PSLV", "Satellites in polar and sun-synchronous orbits", "ISRO's workhorse: Chandrayaan-1, Mangalyaan, Aditya-L1, 104 satellites in 2017"],
          ["GSLV", "Satellites for geosynchronous orbits", "Uses a cryogenic (super-cold fuel) upper stage"],
          ["LVM3 (GSLV Mk III)", "The heaviest loads", "Launched Chandrayaan-2 and Chandrayaan-3; chosen for Gaganyaan"],
          ["SSLV", "Small satellites, quickly and cheaply", "Can be put together in days"]])}
        <p class="sci-muted">Useful values: escape velocity from the Earth ≈ 11.2 km/s · low-orbit speed ≈ 7.8 km/s · Earth–Moon ≈ 384,400 km · Earth–Sun ≈ 150 million km (1 AU) · 1 light-year ≈ 9.46 trillion km.</p>`;
    }
  };

  /* ======================================================================
     Subject pages
     ====================================================================== */
  const PAGES = {
    physics: {
      title: "Physics", icon: "⚡",
      intro: "How things move, and how light, sound, electricity and magnets work.",
      models: [
        ["prism", "Light through a prism", "See white light split into a rainbow of colours."],
        ["waves", "Waves", "Change the frequency and amplitude, and hear the pitch change."],
        ["magnet", "Magnetic field", "Field lines around a bar magnet, and compasses that follow them."]
      ],
      labs: [
        ["pendulum", "Pendulum", "How length and gravity change the swing.", labPendulum],
        ["lens", "Convex lens ray diagram", "Move the object and see where the image forms.", labLens],
        ["circuit", "Ohm's law circuit", "Voltage, resistance and current, in series and parallel.", labCircuit],
        ["motion", "Motion graphs", "Speed and distance graphs for any acceleration.", labMotion]
      ],
      exam: "School Classes 6–12, JEE and NEET basics, TNPSC general science, UPSC everyday science."
    },
    chemistry: {
      title: "Chemistry", icon: "🧪",
      intro: "What everything is made of, and how substances change and react.",
      models: [
        ["atom", "Build an atom", "Add protons, neutrons and electrons, and see which element you made."],
        ["molecules", "Molecules in 3D", "Water, carbon dioxide, methane, ammonia, oxygen and a salt crystal."]
      ],
      labs: [
        ["ph", "pH and indicators", "Test everyday liquids: acid, neutral or base?", labPh],
        ["balance", "Balance the equation", "Make the atoms match on both sides.", labBalance],
        ["states", "States of matter", "Heat water and watch the particles.", labStates],
        ["table", "Interactive periodic table", "All 118 elements, families and a find-the-element quiz.", labTable]
      ],
      exam: "School Classes 6–12, JEE and NEET chemistry basics, TNPSC general science, UPSC everyday science."
    },
    biology: {
      title: "Biology", icon: "🧬",
      intro: "Living things: cells, genes, the human body and how nature fits together.",
      models: [
        ["cell", "Plant and animal cells", "Tap each part to see what it does, and compare the two."],
        ["dna", "From DNA to protein", "Watch a gene being read and a protein built, step by step."],
        ["body", "Inside the human body", "Find the main organs and what each one does."]
      ],
      labs: [
        ["foodchain", "Food web game", "Remove a living thing and see what happens to the rest.", labFoodWeb],
        ["mendel", "Mendel's pea plants", "Cross two plants and predict their children.", labMendel],
        ["label", "Label the diagram", "Name the parts of the heart and a flower.", labLabel]
      ],
      exam: "School Classes 6–12, NEET biology, TNPSC general science, UPSC everyday science."
    },
    space: {
      title: "Space", icon: "🚀",
      intro: "The Sun, the planets and the Moon, how rockets reach orbit, what satellites do, and India's journey in space.",
      models: [
        ["solar", "The solar system", "Watch the planets go round the Sun, change the speed, and tap any planet."],
        ["moon", "Moon phases and eclipses", "Why the Moon changes shape, and how solar and lunar eclipses happen."],
        ["orbits", "Satellite orbits", "Low, polar, GPS, geostationary and India's NavIC, with real heights."],
        ["rocket", "Launch to orbit", "Follow a rocket from Sriharikota as it drops its stages and reaches orbit."]
      ],
      labs: [
        ["weight", "Your weight on other worlds", "How heavy you'd feel on the Moon, Mars or Jupiter.", labWeight],
        ["orbitcalc", "Orbit speed calculator", "Pick a height and see how fast a satellite must go.", labOrbitCalc],
        ["light", "How far is it?", "Distances in space, and how long light takes to cross them.", labLight],
        ["missions", "India in space", "From Thumba in 1963 to landing near the Moon's south pole.", labMissions]
      ],
      exam: "School Classes 6–12, UPSC Science and Technology (GS-3), TNPSC general science and current events, JEE and NEET gravitation."
    }
  };

  /* One surprising fact at a time, in the subject header */
  const FUN = {
    physics: ["Sunlight takes about 8 minutes 20 seconds to reach the Earth.", "Sound can't travel through space: there's no air to carry it.", "A lightning bolt is about five times hotter than the surface of the Sun.", "You weigh slightly less at the equator than at the poles, because the Earth bulges and spins.", "C. V. Raman won the 1930 Nobel Prize in Physics for the Raman effect. India celebrates it on 28 February, National Science Day."],
    chemistry: ["Water expands when it freezes, which is why ice floats on water.", "Helium is the second most common element in the universe.", "Gold hardly reacts with anything, so ancient gold coins still shine today.", "Diamond and the 'lead' in your pencil (graphite) are both pure carbon.", "Dmitri Mendeleev arranged the first periodic table in 1869 and left gaps for elements nobody had found yet."],
    biology: ["Your heart beats about 1 lakh times a day.", "A red blood cell lives for about 120 days.", "An adult has 206 bones; a newborn baby has around 300, some of which fuse as it grows.", "If you stretched out the DNA in one of your cells, it would be about 2 metres long.", "Plants make the oxygen we breathe; the oxygen comes from the water they split."],
    space: ["A day on Venus is longer than its year.", "Saturn is less dense than water.", "Footprints on the Moon can last for millions of years, because there's no wind or rain to wipe them away.", "A teaspoon of a neutron star would weigh billions of tonnes.", "India's Mangalyaan reached Mars on its first attempt in 2014."]
  };
  const H_ICON = { "3d": "🧊", labs: "🔬", learn: "💡", facts: "📋", practice: "✍️" };

  function mount(panel, id) {
    const P = PAGES[id];
    if (!P || panel.dataset.sciMounted) return;
    panel.dataset.sciMounted = "1";
    const sec = (key) => `sci-${id}-${key}`;
    const nQ = (DATA.QUIZ_BANK || []).filter((q) => q.lab === "sci" && q.sci === id).length;
    const hIcon = (key) => `<span class="sci-h-ic" aria-hidden="true">${H_ICON[key]}</span>`;
    panel.innerHTML = `
      <div class="sci-subj" data-subject="${id}">
        <header class="sci-subj__head">
          <div class="sci-subj__hero">
            <span class="sci-subj__icon" aria-hidden="true">${P.icon}</span>
            <div class="sci-subj__intro">
              <h2 class="sci-subj__title">${P.title}</h2>
              <p>${P.intro}</p>
              <p class="sci-subj__stats"><span>${P.models.length} 3D models</span><span>${P.labs.length} labs</span><span>${CARDS[id].length} explained cards</span><span>${nQ} practice questions</span></p>
            </div>
            <div class="sci-dyk"><p class="sci-dyk__tag">💡 Did you know?</p><p class="sci-dyk__text" aria-live="polite">${FUN[id][0]}</p><button type="button" class="sci-btn sci-btn--ghost" data-dyk="1">Another fact →</button></div>
          </div>
          <p class="sci-muted sci-subj__for">Useful for: ${P.exam}</p>
          <nav class="sci-jump" aria-label="On the ${P.title} tab">
            <a href="#${sec("3d")}"><span aria-hidden="true">${H_ICON["3d"]}</span> See it in 3D</a><a href="#${sec("labs")}"><span aria-hidden="true">${H_ICON.labs}</span> Hands-on labs</a><a href="#${sec("learn")}"><span aria-hidden="true">${H_ICON.learn}</span> Explained simply</a><a href="#${sec("facts")}"><span aria-hidden="true">${H_ICON.facts}</span> Key facts</a><a href="#${sec("practice")}"><span aria-hidden="true">${H_ICON.practice}</span> Practice</a>
          </nav>
        </header>
        <section class="sci-block" id="${sec("3d")}" aria-labelledby="${sec("3d")}-h">
          <h3 id="${sec("3d")}-h">${hIcon("3d")}See it in 3D</h3>
          ${P.models.map(([mid, t, d]) => `<article class="sci-model"><h4>${t}</h4><p class="sci-muted">${d}</p><div data-sci3d="${mid}"><p class="sci-muted">Loading the 3D model…</p></div></article>`).join("")}
        </section>
        <section class="sci-block" id="${sec("labs")}" aria-labelledby="${sec("labs")}-h">
          <h3 id="${sec("labs")}-h">${hIcon("labs")}Hands-on labs</h3>
          ${P.labs.map(([lid, t, d]) => `<article class="sci-lab" id="sci-lab-${lid}"><h4>${t}</h4><p class="sci-muted">${d}</p><div class="sci-lab__mount" data-lab="${lid}"></div></article>`).join("")}
        </section>
        <section class="sci-block" id="${sec("learn")}" aria-labelledby="${sec("learn")}-h">
          <h3 id="${sec("learn")}-h">${hIcon("learn")}Explained simply</h3>
          <div class="sci-cards">${CARDS[id].map(([ic, en, ta, means, ex, exam]) => `<details class="sci-card"><summary><span class="sci-card__icon" aria-hidden="true">${ic}</span><span><strong>${en}</strong><span class="sci-ta" lang="ta">${ta}</span></span></summary>
            <p>${means}</p><p><strong>Example:</strong> ${ex}</p><p class="sci-card__exam"><strong>For exams:</strong> ${exam}</p></details>`).join("")}</div>
        </section>
        <section class="sci-block sci-facts" id="${sec("facts")}" aria-labelledby="${sec("facts")}-h">
          <h3 id="${sec("facts")}-h">${hIcon("facts")}Key facts</h3>
          ${FACTS_HTML[id]()}
        </section>
        <section class="sci-block" id="${sec("practice")}" aria-labelledby="${sec("practice")}-h">
          <h3 id="${sec("practice")}-h">${hIcon("practice")}Practice</h3>
          <p class="sci-muted">${nQ} questions on settled facts, for school, entrance, TNPSC and UPSC. Wrong answers go to your dashboard's Mistake notebook.</p>
          <div class="sci-quiz" data-quiz></div>
        </section>
        <p class="sci-news-note">Looking for today's science news? It's on the <button type="button" class="sci-link" data-sci-goto="overview">Overview</button> tab.</p>
      </div>`;
    P.labs.forEach(([lid, , , fn]) => fn($(`[data-lab="${lid}"]`, panel)));
    labQuiz($("[data-quiz]", panel), id);
    /* Facts search and print */
    panel.addEventListener("input", (e) => {
      if (!e.target.matches("[data-filter]")) return;
      const q = e.target.value.trim().toLowerCase();
      $$(".sci-table--facts tbody tr", panel).forEach((tr) => { tr.hidden = Boolean(q) && !tr.textContent.toLowerCase().includes(q); });
    });
    panel.addEventListener("click", (e) => {
      if (e.target.closest("[data-print]")) {
        document.body.dataset.sciPrint = id;
        window.print();
        setTimeout(() => delete document.body.dataset.sciPrint, 500);
      }
      const dyk = e.target.closest("[data-dyk]");
      if (dyk) {
        const n = (Number(dyk.dataset.dyk) || 0) % FUN[id].length;
        dyk.dataset.dyk = String(n + 1);
        const p = $(".sci-dyk__text", panel);
        p.classList.remove("is-new");
        void p.offsetWidth;
        p.textContent = FUN[id][n];
        p.classList.add("is-new");
        return;
      }
      const j = e.target.closest(".sci-jump a");
      if (j) {
        e.preventDefault();
        const t = document.getElementById(j.getAttribute("href").slice(1));
        t?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        t?.querySelector("h3")?.setAttribute("tabindex", "-1");
        t?.querySelector("h3")?.focus({ preventScroll: true });
      }
    });
    window.DD_SCI_3D?.mountAll(panel);
  }

  new MutationObserver(() => document.dispatchEvent(new Event("sci-theme"))).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.DD_SCI_LAB = { mount };
})();
