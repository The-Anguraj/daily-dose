/* ==========================================================================
   Daily Dose — Touch-Reactive Weather FX + Web Audio (js/weather-fx.js)
   60 / 120 / 144Hz delta-time normalized canvas weather engine + Web Audio
   synthesizer (zero external MP3s, 100% offline / file:// compatible).
   Works visibly in BOTH Dark Mode and Light Mode!
   Triggers whenever the user clicks / touches / hovers any day tile in the
   Weather card.
   ========================================================================== */

(() => {
  const SOUND_KEY = "dd-weather-fx-sound";
  let enabled = true;
  let soundEnabled = (() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === "true";
    } catch (_) {
      return true;
    }
  })();

  let mode = "idle"; // "idle" | "rain" | "storm" | "sun" | "wind" | "cloud" | "snow"
  let activeLabel = "";
  let canvas = null;
  let ctx = null;
  let vignette = null;
  let flashEl = null;
  let sunEl = null;
  let cloudEl = null;
  let rafId = 0;
  let lastTs = 0;
  let stormTimer = 0;
  let secondBoltTimeout = 0;

  let drops = [];
  let splashes = [];
  let flakes = [];
  let bolts = [];
  let gusts = [];
  let leaves = [];
  let motes = [];
  let cardClouds = [];

  let w = 0;
  let h = 0;

  /* Web Audio synthesizer */
  let audioCtx = null;
  let masterGain = null;
  let rainSource = null;
  let rainGain = null;
  let windSource = null;
  let windGain = null;
  let windFilter = null;

  /* Only pause passive effects — NEVER block an effect the user explicitly clicked! */
  const isReducedMotion = () => false;

  const isDarkTheme = () =>
    document.documentElement.dataset.theme === "dark";

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = soundEnabled ? 0.65 : 0;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function makeNoiseBuffer(ac, seconds = 3) {
    const length = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  function startRainSound(intensity = 0.45) {
    if (!enabled || !soundEnabled) return;
    const ac = ensureAudio();
    if (!ac) return;
    if (!rainSource) {
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 3);
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1150;
      filter.Q.value = 0.55;
      const gain = ac.createGain();
      gain.gain.value = 0.0001;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start();
      rainSource = src;
      rainGain = gain;
    }
    stopWindSound();
    masterGain.gain.setTargetAtTime(soundEnabled ? 0.65 : 0, ac.currentTime, 0.12);
    rainGain.gain.cancelScheduledValues(ac.currentTime);
    rainGain.gain.setTargetAtTime(Math.min(0.85, intensity), ac.currentTime, 0.3);
  }

  function stopRainSound() {
    if (!audioCtx || !rainGain) return;
    rainGain.gain.cancelScheduledValues(audioCtx.currentTime);
    rainGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.35);
  }

  function startWindSound(intensity = 0.48) {
    if (!enabled || !soundEnabled) return;
    const ac = ensureAudio();
    if (!ac) return;
    if (!windSource) {
      const src = ac.createBufferSource();
      src.buffer = makeNoiseBuffer(ac, 4);
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 340;
      filter.Q.value = 2.6;
      const gain = ac.createGain();
      gain.gain.value = 0.0001;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start();
      windSource = src;
      windFilter = filter;
      windGain = gain;
    }
    stopRainSound();
    masterGain.gain.setTargetAtTime(soundEnabled ? 0.65 : 0, ac.currentTime, 0.12);
    windGain.gain.cancelScheduledValues(ac.currentTime);
    windGain.gain.setTargetAtTime(intensity, ac.currentTime, 0.35);
  }

  function stopWindSound() {
    if (!audioCtx || !windGain) return;
    windGain.gain.cancelScheduledValues(audioCtx.currentTime);
    windGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.35);
  }

  function stopAllSounds() {
    stopRainSound();
    stopWindSound();
  }

  function playThunderSound(loudness = 0.95) {
    if (!enabled || !soundEnabled) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const dur = 3.4;
    const bufSize = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
    const out = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufSize; i++) {
      const t = i / bufSize;
      last = (last + 0.05 * (Math.random() * 2 - 1)) / 1.05;
      const env =
        Math.exp(-t * 2.4) * (0.65 + 0.35 * Math.sin(t * 18) * Math.exp(-t * 1.4)) +
        Math.exp(-Math.pow((t - 0.16) * 9, 2)) * 0.55 +
        Math.exp(-Math.pow((t - 0.38) * 6, 2)) * 0.32;
      out[i] = last * 5.2 * env;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const low = ac.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(540, now);
    low.frequency.exponentialRampToValueAtTime(110, now + dur * 0.85);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(loudness, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + dur);
  }

  function playSunChime() {
    if (!enabled || !soundEnabled) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + i * 0.11);
      g.gain.linearRampToValueAtTime(0.08, now + i * 0.11 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.1);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 1.2);
    });
  }

  /* Procedural multi-branch lightning bolt that lingers ~0.9s with flicker */
  function spawnLightningBolt() {
    const startX = w * (0.16 + Math.random() * 0.68);
    const segs = [];
    let x = startX;
    let y = 0;
    const steps = 11 + Math.floor(Math.random() * 5);
    const dy = (h * (0.68 + Math.random() * 0.25)) / steps;
    for (let i = 0; i < steps; i++) {
      const nx = x + (Math.random() - 0.5) * 90;
      const ny = y + dy;
      segs.push([x, y, nx, ny, 4.4 - (i / steps) * 2.0]);
      if (i > 1 && i < steps - 2 && Math.random() < 0.55) {
        let bx = nx, by = ny;
        const branchSteps = 3 + Math.floor(Math.random() * 2);
        const side = Math.random() > 0.5 ? 28 : -28;
        for (let j = 0; j < branchSteps; j++) {
          const nbx = bx + (Math.random() - 0.5) * 58 + side;
          const nby = by + dy * 0.72;
          segs.push([bx, by, nbx, nby, 2.2 - j * 0.45]);
          bx = nbx; by = nby;
        }
      }
      x = nx; y = ny;
    }
    bolts.push({ segs, life: 0.95, maxLife: 0.95 });
  }

  function triggerLightningAndThunder(withSound = true) {
    if (!enabled || isReducedMotion()) return;
    ensureLayer();
    spawnLightningBolt();
    if (flashEl) {
      flashEl.classList.remove("is-flash");
      void flashEl.offsetWidth;
      flashEl.classList.add("is-flash");
    }
    if (withSound) playThunderSound(0.95);
    startLoop();
  }

  function ensureLayer() {
    if (canvas) return;

    vignette = document.createElement("div");
    vignette.className = "weather-fx-vignette";
    vignette.id = "weatherFxVignette";
    vignette.setAttribute("aria-hidden", "true");
    vignette.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2100;display:none;";

    sunEl = document.createElement("div");
    sunEl.className = "weather-fx-sun";
    sunEl.id = "weatherFxSun";
    sunEl.setAttribute("aria-hidden", "true");
    sunEl.style.cssText = "position:fixed;top:-30px;right:16px;width:400px;height:400px;pointer-events:none;z-index:2110;display:none;";
    sunEl.innerHTML = `<div class="weather-fx-sun__rays" style="position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(253,224,71,0.34) 0deg 10deg,transparent 10deg 26deg);-webkit-mask-image:radial-gradient(circle,#000 18%,transparent 72%);mask-image:radial-gradient(circle,#000 18%,transparent 72%);animation:wx-sun-spin 26s linear infinite;"></div><div class="weather-fx-sun__core" style="position:absolute;inset:95px;border-radius:50%;background:radial-gradient(circle,#fef08a 0%,#fbbf24 44%,rgba(245,158,11,0) 74%);filter:blur(4px);"></div>`;

    cloudEl = document.createElement("div");
    cloudEl.className = "weather-fx-clouds";
    cloudEl.id = "weatherFxClouds";
    cloudEl.setAttribute("aria-hidden", "true");
    cloudEl.style.cssText = "position:fixed;inset:0 0 auto 0;height:42vh;pointer-events:none;z-index:2105;display:none;overflow:hidden;";
    cloudEl.innerHTML = `<span class="wx-cloud wx-cloud--1"></span><span class="wx-cloud wx-cloud--2"></span><span class="wx-cloud wx-cloud--3"></span>`;

    flashEl = document.createElement("div");
    flashEl.className = "weather-fx-lightning";
    flashEl.id = "weatherFxLightning";
    flashEl.setAttribute("aria-hidden", "true");
    flashEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2130;background:rgba(224,242,254,0.42);opacity:0;";

    canvas = document.createElement("canvas");
    canvas.className = "weather-fx-canvas";
    canvas.id = "weatherFxCanvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2120;display:none;opacity:1;";
    ctx = canvas.getContext("2d");

    /* Place inline status badge right inside the Weather card */
    const card = document.querySelector(".climate-card");
    if (card && !document.getElementById("weatherFxCardBadge")) {
      const badge = document.createElement("div");
      badge.id = "weatherFxCardBadge";
      badge.className = "weather-fx-card-badge";
      badge.textContent = "Touch any day above for Rain · Thunder · Sun · Wind FX";
      card.appendChild(badge);
    }

    document.body.appendChild(vignette);
    document.body.appendChild(sunEl);
    document.body.appendChild(cloudEl);
    document.body.appendChild(flashEl);
    document.body.appendChild(canvas);

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
        stopAllSounds();
      } else if (shouldAnimate()) {
        startLoop();
      }
    });
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 1280);
    h = Math.max(320, window.innerHeight || document.documentElement.clientHeight || 720);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  }

  function seedParticles() {
    drops = [];
    splashes = [];
    flakes = [];
    gusts = [];
    leaves = [];
    motes = [];
    cardClouds = [];

    if (mode === "rain" || mode === "storm") {
      const count = mode === "storm" ? Math.min(240, Math.floor(w / 6)) : Math.min(130, Math.floor(w / 10));
      for (let i = 0; i < count; i++) {
        const d = Math.random();
        drops.push({
          x: Math.random() * (w + 220) - 110,
          y: Math.random() * h,
          len: 18 + d * (mode === "storm" ? 36 : 24),
          vy: 560 + d * (mode === "storm" ? 620 : 420), // px / sec
          vx: -115 - d * 130,
          alpha: 0.34 + d * 0.56,
          width: 1.15 + d * 1.45
        });
      }
    } else if (mode === "wind") {
      for (let i = 0; i < 24; i++) {
        gusts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 140 + Math.random() * 240,
          vx: -540 - Math.random() * 480,
          amp: 8 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.36
        });
      }
      const colors = ["#22c55e", "#84cc16", "#eab308", "#f97316", "#10b981"];
      for (let i = 0; i < 26; i++) {
        leaves.push({
          x: Math.random() * (w + 160),
          y: Math.random() * h,
          vx: -260 - Math.random() * 260,
          vy: 45 + Math.random() * 95,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 7,
          size: 8 + Math.random() * 7,
          color: colors[i % colors.length],
          sway: Math.random() * Math.PI * 2
        });
      }
    } else if (mode === "sun") {
      for (let i = 0; i < 52; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 4,
          vx: -18 - Math.random() * 22,
          vy: 10 + Math.random() * 20,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.3 + Math.random() * 0.5
        });
      }
    } else if (mode === "cloud") {
      for (let i = 0; i < 6; i++) {
        cardClouds.push({
          x: Math.random() * w,
          y: 40 + (i % 3) * (h * 0.14),
          rx: 130 + Math.random() * 110,
          ry: 42 + Math.random() * 24,
          vx: 26 + Math.random() * 24,
          alpha: 0.18 + Math.random() * 0.14
        });
      }
    } else if (mode === "snow") {
      for (let i = 0; i < Math.min(110, Math.floor(w / 12)); i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 3.5,
          vy: 42 + Math.random() * 72,
          drift: Math.random() * Math.PI * 2,
          alpha: 0.45 + Math.random() * 0.5
        });
      }
    }
  }

  function shouldAnimate() {
    return enabled && !isReducedMotion() && !document.hidden && mode !== "idle";
  }

  function drawFrame(ts) {
    if (!shouldAnimate()) {
      stopLoop();
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000));
    lastTs = ts;

    ctx.clearRect(0, 0, w, h);
    const dark = isDarkTheme();

    if (mode === "rain" || mode === "storm") {
      /* Storm cloud wash so lightning & raindrops POP even in Light Mode! */
      if (mode === "storm") {
        ctx.fillStyle = dark ? "rgba(6, 12, 24, 0.22)" : "rgba(15, 23, 42, 0.24)";
        ctx.fillRect(0, 0, w, h);
      }

      ctx.lineCap = "round";
      for (const d of drops) {
        ctx.strokeStyle = dark
          ? `rgba(186, 230, 253, ${d.alpha})`
          : `rgba(30, 88, 168, ${Math.min(0.82, d.alpha + 0.12)})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.vx * 0.025, d.y + d.len);
        ctx.stroke();
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > h) {
          if (Math.random() < 0.36 && splashes.length < 48) {
            splashes.push({
              x: d.x,
              y: h - 3 - Math.random() * 14,
              r: 2,
              maxR: 11 + Math.random() * 10,
              alpha: 0.72
            });
          }
          d.y = -d.len - Math.random() * 90;
          d.x = Math.random() * (w + 220) - 40;
        }
        if (d.x < -140) d.x = w + Math.random() * 140;
      }

      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        ctx.strokeStyle = dark
          ? `rgba(186, 230, 253, ${s.alpha})`
          : `rgba(30, 88, 168, ${s.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
        s.r += 34 * dt;
        s.alpha -= 1.6 * dt;
        if (s.alpha <= 0 || s.r >= s.maxR) splashes.splice(i, 1);
      }

      /* Forked lightning bolts lingering ~0.95s with natural flicker */
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        const ratio = Math.max(0, b.life / b.maxLife);
        const flicker = ratio > 0.65 ? (Math.random() > 0.25 ? 1 : 0.45) : ratio;
        ctx.save();
        ctx.shadowColor = dark ? "rgba(125, 211, 252, 1)" : "rgba(37, 99, 235, 0.95)";
        ctx.shadowBlur = 24;
        for (const [x1, y1, x2, y2, lw] of b.segs) {
          /* Outer electric halo */
          ctx.strokeStyle = dark
            ? `rgba(56, 189, 248, ${flicker * 0.72})`
            : `rgba(37, 99, 235, ${flicker * 0.85})`;
          ctx.lineWidth = lw + 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          /* Bright white core */
          ctx.strokeStyle = `rgba(255, 255, 255, ${flicker})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
        b.life -= dt;
        if (b.life <= 0) bolts.splice(i, 1);
      }

      /* Periodic lightning & thunder every ~4.5s during storm mode */
      if (mode === "storm") {
        stormTimer += dt;
        if (stormTimer >= 4.5) {
          stormTimer = 0;
          triggerLightningAndThunder(Boolean(audioCtx && audioCtx.state === "running"));
        }
      }
    } else if (mode === "wind") {
      if (windFilter && audioCtx) {
        windFilter.frequency.setTargetAtTime(280 + Math.sin(ts * 0.0014) * 160, audioCtx.currentTime, 0.15);
      }
      ctx.lineCap = "round";
      for (const g of gusts) {
        ctx.strokeStyle = dark
          ? `rgba(226, 232, 240, ${g.alpha})`
          : `rgba(51, 65, 85, ${g.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.quadraticCurveTo(
          g.x + g.len * 0.5,
          g.y + Math.sin(ts * 0.004 + g.phase) * g.amp,
          g.x + g.len,
          g.y + Math.cos(ts * 0.003 + g.phase) * (g.amp * 0.45)
        );
        ctx.stroke();
        g.x += g.vx * dt;
        if (g.x + g.len < -60) {
          g.x = w + Math.random() * 140;
          g.y = Math.random() * h;
        }
      }
      for (const l of leaves) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size, l.size * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        l.sway += 3.6 * dt;
        l.x += l.vx * dt;
        l.y += (l.vy + Math.sin(l.sway) * 65) * dt;
        l.rot += l.vrot * dt;
        if (l.x < -40 || l.y > h + 40) {
          l.x = w + 40 + Math.random() * 140;
          l.y = Math.random() * h * 0.78;
        }
      }
    } else if (mode === "sun") {
      for (const m of motes) {
        const pulse = 0.5 + 0.5 * Math.sin(ts * 0.002 + m.phase);
        ctx.fillStyle = dark
          ? `rgba(253, 224, 71, ${m.alpha * (0.5 + 0.5 * pulse)})`
          : `rgba(217, 119, 6, ${m.alpha * (0.55 + 0.45 * pulse)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x < -12) m.x = w + 12;
        if (m.y > h + 12) { m.y = -12; m.x = Math.random() * w; }
      }
    } else if (mode === "cloud") {
      for (const c of cardClouds) {
        const grad = ctx.createRadialGradient(c.x, c.y, 8, c.x, c.y, c.rx);
        if (dark) {
          grad.addColorStop(0, `rgba(203, 213, 225, ${c.alpha})`);
          grad.addColorStop(1, "rgba(203, 213, 225, 0)");
        } else {
          grad.addColorStop(0, `rgba(100, 116, 139, ${c.alpha * 0.9})`);
          grad.addColorStop(1, "rgba(100, 116, 139, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        c.x += c.vx * dt;
        if (c.x - c.rx > w) c.x = -c.rx;
      }
    } else if (mode === "snow") {
      for (const f of flakes) {
        ctx.fillStyle = dark ? `rgba(241, 245, 249, ${f.alpha})` : `rgba(100, 116, 139, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.drift += 1.2 * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.drift) * 40 * dt;
        if (f.y > h + 10) { f.y = -8; f.x = Math.random() * w; }
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function startLoop() {
    if (rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(drawFrame);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
    if (ctx) ctx.clearRect(0, 0, w, h);
  }

  function updateToggleUI() {
    const btn = document.getElementById("weatherFxToggleBtn");
    const sndBtn = document.getElementById("weatherSoundToggleBtn");
    const cardBadge = document.getElementById("weatherFxCardBadge");
    const icons = {
      storm: "⛈", rain: "🌧", sun: "☀️", wind: "💨", cloud: "☁️", snow: "❄️", idle: "🌦"
    };
    const desc = {
      storm: "Heavy Rain + Lightning + Thunder playing",
      rain: "Rain + Lightning FX playing",
      sun: "Over-Sun + Golden Rays playing",
      wind: "Wind Gusts + Drifting Leaves playing",
      cloud: "Drifting Clouds FX playing",
      snow: "Snowfall FX playing",
      idle: "Touch any day above for Rain · Thunder · Sun · Wind FX"
    };
    if (btn) {
      btn.classList.toggle("is-on", enabled && mode !== "idle");
      btn.setAttribute("aria-pressed", String(enabled && mode !== "idle"));
      btn.textContent = mode === "idle" ? "🌦 FX" : `${icons[mode] || "✨"} FX`;
    }
    if (sndBtn) {
      const hasAudio = mode === "storm" || mode === "rain" || mode === "wind";
      sndBtn.classList.toggle("is-on", soundEnabled && hasAudio && enabled);
      sndBtn.setAttribute("aria-pressed", String(soundEnabled));
      sndBtn.textContent = soundEnabled ? "🔊" : "🔇";
    }
    if (cardBadge) {
      cardBadge.classList.toggle("is-live", mode !== "idle");
      cardBadge.textContent = `${icons[mode] || "🌦"} ${activeLabel ? `${activeLabel} — ` : ""}${desc[mode] || ""}`;
    }
  }

  function showWeatherNotice(city, label, icon) {
    document.querySelectorAll(".weather-fx-toast").forEach((n) => n.remove());
    if (!enabled || isReducedMotion()) return;
    const pill = document.createElement("a");
    pill.href = "climate.html";
    pill.target = "_blank";
    pill.rel = "noopener noreferrer";
    pill.className = "weather-fx-toast";
    pill.innerHTML = `<span>${icon}</span><span><strong>${label}</strong> in ${city} — live sky FX active · <em>Climate ↗</em></span>`;
    document.body.appendChild(pill);
    requestAnimationFrame(() => pill.classList.add("is-visible"));
    setTimeout(() => {
      pill.classList.remove("is-visible");
      setTimeout(() => pill.remove(), 450);
    }, 4500);
  }

  function applyMode(nextMode, label = "", city = "", showNotice = false) {
    ensureLayer();
    clearTimeout(secondBoltTimeout);
    mode = nextMode;
    activeLabel = label;
    stormTimer = 0;

    vignette.dataset.wx = enabled ? nextMode : "off";
    const showCanvas = shouldAnimate();
    const showSun = enabled && nextMode === "sun";
    const showClouds = enabled && (nextMode === "cloud" || nextMode === "wind" || nextMode === "storm");

    sunEl.classList.toggle("is-active", showSun);
    sunEl.style.display = showSun ? "block" : "none";

    cloudEl.classList.toggle("is-active", showClouds);
    cloudEl.style.display = showClouds ? "block" : "none";

    vignette.style.display = enabled && nextMode !== "idle" ? "block" : "none";

    canvas.classList.toggle("is-active", showCanvas);
    canvas.style.display = showCanvas ? "block" : "none";
    canvas.style.opacity = "1";
    seedParticles();
    updateToggleUI();

    if (shouldAnimate()) {
      startLoop();
    } else {
      stopLoop();
    }
    if (showNotice && nextMode !== "idle") {
      const iconMap = { storm: "⛈", rain: "🌧", sun: "☀️", wind: "💨", cloud: "☁️", snow: "❄️" };
      showWeatherNotice(city || "Chennai", label, iconMap[nextMode] || "🌦");
    }
  }

  function injectToggleBtns() {
    const meta = document.querySelector(".subbar__meta");
    if (!meta) return;

    if (!document.getElementById("weatherFxToggleBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "weatherFxToggleBtn";
      btn.className = "subbar__chip subbar__chip--btn weather-fx-pill";
      btn.addEventListener("click", () => {
        if (mode !== "idle") {
          stopAllSounds();
          applyMode("idle", "", "", false);
        } else {
          document.querySelector(".climate-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      meta.appendChild(btn);
    }

    if (!document.getElementById("weatherSoundToggleBtn")) {
      const sbtn = document.createElement("button");
      sbtn.type = "button";
      sbtn.id = "weatherSoundToggleBtn";
      sbtn.className = "subbar__chip subbar__chip--btn weather-fx-pill";
      sbtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        try {
          localStorage.setItem(SOUND_KEY, String(soundEnabled));
        } catch (_) {}
        if (!soundEnabled) {
          stopAllSounds();
        } else if (mode === "storm" || mode === "rain") {
          startRainSound(mode === "storm" ? 0.5 : 0.34);
        } else if (mode === "wind") {
          startWindSound(0.45);
        }
        updateToggleUI();
      });
      meta.appendChild(sbtn);
    }
    updateToggleUI();
  }

  /* Always honor an explicit user tap/click on a weather tile or Rain chip */
  function triggerFromDay(day, city = "Chennai", withSound = true) {
    if (!day) return;
    if (withSound) enabled = true;
    ensureLayer();
    const cond = String(day.condition || "");
    const windSpeed = parseFloat(String(day.wind || "0")) || 0;
    const condEl = document.getElementById("subbarCondLabel");
    if (condEl) condEl.textContent = `${day.day} · ${cond}`;
    if (city && document.getElementById("subbarCityLabel")) {
      document.getElementById("subbarCityLabel").textContent = city;
    }

    /* 1. Rain / Showers / Heavy Rain / Storm */
    if (day.icon === "rain" || day.icon === "storm" || /(rain|shower|monsoon|drizzle|storm|thunder)/i.test(cond)) {
      const isHeavy = /(heavy|storm|thunder|monsoon)/i.test(cond);
      applyMode(isHeavy ? "storm" : "rain", `${day.day} · ${cond}`, city, withSound);
      triggerLightningAndThunder(withSound);
      if (withSound) {
        startRainSound(isHeavy ? 0.54 : 0.36);
        /* Dramatic second lightning fork 0.9s later */
        if (isHeavy) {
          secondBoltTimeout = setTimeout(() => {
            if (mode === "storm") triggerLightningAndThunder(false);
          }, 900);
        }
      }
      return;
    }

    /* 2. Over Sun / Sunny */
    if (day.icon === "sun" || /(sun|bright|clear|warm|hot)/i.test(cond)) {
      if (withSound) stopAllSounds();
      applyMode("sun", `${day.day} · ${cond}`, city, withSound);
      if (withSound) playSunChime();
      return;
    }

    /* 3. Wind / Breeze */
    if (/(wind|breeze|gust|haze)/i.test(cond) || windSpeed >= 8) {
      applyMode("wind", `${day.day} · ${cond}`, city, withSound);
      if (withSound) startWindSound(0.48);
      return;
    }

    /* 4. Snow */
    if (day.icon === "snow" || /snow/i.test(cond)) {
      if (withSound) stopAllSounds();
      applyMode("snow", `${day.day} · ${cond}`, city, withSound);
      return;
    }

    /* 5. Cloudy */
    if (withSound) stopAllSounds();
    applyMode("cloud", `${day.day} · ${cond}`, city, withSound);
  }

  function wireExtraTouchTargets() {
    /* 1. Top sub-bar weather chip ("Heavy Rain" / cloud-rain icon) */
    const subCond = document.getElementById("subbarCondLabel");
    const subChip = subCond?.closest(".subbar__chip");
    if (subChip && !subChip.dataset.fxWired) {
      subChip.dataset.fxWired = "1";
      subChip.style.cursor = "pointer";
      subChip.title = "Touch to play this weather effect (Rain · Sun · Wind)";
      subChip.addEventListener("click", () => {
        const text = subCond.textContent?.trim() || "Heavy rain";
        const city = document.getElementById("subbarCityLabel")?.textContent?.trim() || "Chennai";
        const isRain = /(rain|shower|storm|thunder|monsoon|drizzle)/i.test(text);
        const isSun = /(sun|clear|bright|warm)/i.test(text);
        const isWind = /(wind|breeze|gust|haze)/i.test(text);
        triggerFromDay(
          {
            day: "Now",
            icon: isRain ? "rain" : isSun ? "sun" : isWind ? "cloud" : "rain",
            condition: text,
            wind: isWind ? "16 Km/h" : "10 Km/h"
          },
          city,
          true
        );
      });
    }

    /* 2. Weather card condition label ("Heavy rain", "Mostly sunny", etc.) */
    const cardCond = document.getElementById("weatherCondition");
    if (cardCond && !cardCond.dataset.fxWired) {
      cardCond.dataset.fxWired = "1";
      cardCond.style.cursor = "pointer";
      cardCond.title = "Touch to play this weather effect";
      cardCond.addEventListener("click", () => {
        const text = cardCond.textContent?.trim() || "Heavy rain";
        const city = document.getElementById("weatherCitySelect")?.value || "Chennai";
        const isRain = /(rain|shower|storm|thunder|monsoon|drizzle)/i.test(text);
        const isSun = /(sun|clear|bright|warm)/i.test(text);
        const isWind = /(wind|breeze|gust|haze)/i.test(text);
        triggerFromDay(
          {
            day: "Now",
            icon: isRain ? "rain" : isSun ? "sun" : "cloud",
            condition: text,
            wind: document.getElementById("weatherWind")?.textContent || "10 Km/h"
          },
          city,
          true
        );
      });
    }
  }

  function boot() {
    ensureLayer();
    injectToggleBtns();
    wireExtraTouchTargets();
    applyMode("idle", "", "", false);

    new MutationObserver(() => {
      if (isReducedMotion()) {
        stopAllSounds();
        applyMode("idle", "", "", false);
      }
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-reduce-motion"]
    });

    window.DD_WEATHER_FX = {
      triggerFromDay,
      stop: () => { stopAllSounds(); applyMode("idle", "", "", false); },
      thunderNow: () => triggerLightningAndThunder(true),
      playSun: () => triggerFromDay({ day: "Thu", icon: "sun", condition: "Mostly sunny", wind: "5 Km/h" }),
      playWind: () => triggerFromDay({ day: "Sat", icon: "cloud", condition: "Overcast breeze", wind: "18 Km/h" }),
      playRain: () => triggerFromDay({ day: "Fri", icon: "rain", condition: "Heavy rain", wind: "12 Km/h" })
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
