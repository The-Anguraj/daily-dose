/* ==========================================================================
   Daily Dose — Living Weather Sky + Page Weather Scenes (js/weather-fx.js)

   1. Living sky: the weather card's background is drawn live to match the
      chosen day: a glowing sun with slow rays, layered clouds that drift
      and shift with the pointer, rain with splashes, lightning inside the
      storm clouds, mist, snow, and gusts with tumbling leaves. Hovering a
      day previews its sky, and rain bounces off the pointer like an umbrella.
   2. Page scene: tapping a day (or the Play button) plays that weather
      across the page for 8 seconds, with optional synthesised sound, then
      it fades away by itself.

   Honours Reduce motion (the site setting and the system setting): the sky
   is drawn still and the page scene shows only a soft colour tint.
   No image or audio files: canvas 2D and Web Audio only.
   ========================================================================== */

(() => {
  "use strict";

  const SOUND_KEY = "dd-weather-fx-sound";
  const SCENE_MS = 8000;
  const FADE_IN_MS = 600;
  const FADE_OUT_MS = 1600;
  /* The card's sky rests (holds its last frame) after a minute with no
     interaction, to save battery, and wakes on the next touch or change */
  const IDLE_MS = 60000;
  const TAU = Math.PI * 2;
  /* Rain and snow are drawn in a few depth layers, one stroke or fill per
     layer, instead of one per drop: heavy rain stays cheap to draw */
  const RAIN_LAYERS = 4;
  const SNOW_LAYERS = 3;

  const root = document.documentElement;
  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reduced = () => root.dataset.reduceMotion === "true" || Boolean(motionQuery && motionQuery.matches);
  const isDark = () => root.dataset.theme === "dark";
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const approach = (dt, rate) => 1 - Math.exp(-dt * rate);
  const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgb = (c, a = 1) => `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a})`;
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  /* ---------- 1. What kind of sky is this day? ---------- */
  function classify(day) {
    const text = String((day && day.condition) || "").toLowerCase();
    const icon = String((day && day.icon) || "");
    const kmh = parseFloat(String((day && day.wind) || "0")) || 0;
    const sunny = /(sun|clear|bright|fair)/.test(text);
    let kind = "partly";
    let intensity = 0.75;
    if (/(thunder|storm|lightning|cyclone)/.test(text) || icon === "storm") {
      kind = "storm";
      intensity = 1;
    } else if (/(heavy|downpour|torrential|monsoon)/.test(text) && (/(rain|shower|monsoon)/.test(text) || icon === "rain")) {
      kind = "storm";
      intensity = 1;
    } else if (/(rain|shower|drizzle)/.test(text) || icon === "rain") {
      kind = "rain";
      intensity = /(drizzle|light|passing)/.test(text) ? 0.45 : 0.75;
    } else if (/(snow|sleet|flurr|blizzard)/.test(text) || icon === "snow") {
      kind = "snow";
    } else if (/(fog|mist|smog|haze)/.test(text) && !sunny) {
      kind = "fog";
      intensity = /(light|shallow)/.test(text) ? 0.6 : 0.9;
    } else if (icon === "sun") kind = "clear";
    else if (icon === "partly") kind = "partly";
    else if (icon === "cloud") kind = "cloud";
    else if (sunny) kind = "clear";
    else if (/(cloud|overcast|grey|gray)/.test(text)) kind = "cloud";
    const windy = /(wind|breez|gust|blustery|gale)/.test(text) || kmh >= 25;
    return { kind, intensity, windy, kmh, key: `${kind}|${intensity}|${windy}|${kmh}` };
  }

  const KIND_ICON = { clear: "☀️", partly: "⛅", cloud: "☁️", rain: "🌧", storm: "⛈", fog: "🌫", snow: "❄️" };
  const iconOf = (w) => (w.windy && !["rain", "storm", "snow"].includes(w.kind) ? "💨" : KIND_ICON[w.kind] || "🌦");
  const labelOf = (day) => [day && day.day, day && day.condition].filter(Boolean).join(" · ");

  /* Sky colours (top, bottom) per kind. Light skies stay light and dark
     skies stay dark, so the card's text keeps its contrast. */
  const SKY = {
    light: {
      clear: ["#b5d9fb", "#eef6ff"], partly: ["#c3dbf2", "#eef4fb"], cloud: ["#d0d8e2", "#eef2f6"],
      rain: ["#c4cfdc", "#e6ecf2"], storm: ["#bfc9d5", "#dfe5ec"], fog: ["#dbe1e8", "#f1f4f7"], snow: ["#d8e3ef", "#f4f7fb"]
    },
    dark: {
      clear: ["#0f2a4d", "#131f33"], partly: ["#13253f", "#142034"], cloud: ["#1a2434", "#131b27"],
      rain: ["#121c2a", "#0f1621"], storm: ["#0b1119", "#0e1621"], fog: ["#1d2634", "#161d29"], snow: ["#17243b", "#121b2a"]
    }
  };

  /* How much of each layer a kind shows: sun, cloud cover, cloud darkness
     (tone), rain, snow and mist. Wind and storm come from the day itself. */
  const LOOK = {
    clear: { sun: 1, cover: 0.12, tone: 0, rain: 0, snow: 0, fog: 0 },
    partly: { sun: 0.9, cover: 0.5, tone: 0.05, rain: 0, snow: 0, fog: 0 },
    cloud: { sun: 0, cover: 0.92, tone: 0.45, rain: 0, snow: 0, fog: 0 },
    rain: { sun: 0, cover: 1, tone: 0.72, rain: 1, snow: 0, fog: 0 },
    storm: { sun: 0, cover: 1, tone: 1, rain: 1, snow: 0, fog: 0.15 },
    fog: { sun: 0, cover: 0.4, tone: 0.3, rain: 0, snow: 0, fog: 1 },
    snow: { sun: 0, cover: 0.85, tone: 0.35, rain: 0, snow: 1, fog: 0 }
  };

  const CLOUD_TONES = {
    light: { soft: { body: [255, 255, 255], shade: [214, 224, 237] }, heavy: { body: [184, 195, 209], shade: [158, 171, 188] } },
    dark: { soft: { body: [74, 89, 112], shade: [48, 60, 80] }, heavy: { body: [44, 54, 71], shade: [27, 34, 47] } }
  };
  const LEAF_COLORS = ["#4d9f3a", "#79b33d", "#c7a23a", "#d9822b", "#3f8f5a", "#a3b83a"];

  /* ---------- 2. Pre-drawn sprites (drawn once, reused every frame) ---------- */
  const sprites = new Map();
  function sprite(key, w, h, paint) {
    if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d"));
    sprites.set(key, c);
    return c;
  }

  function cloudSprite(theme, tone, variant) {
    return sprite(`cloud|${theme}|${tone}|${variant}`, 360, 180, (g) => {
      const col = CLOUD_TONES[theme][tone];
      let seed = (variant + 1) * 9301;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const puffs = 6 + variant;
      const pts = [];
      for (let i = 0; i < puffs; i++) {
        const f = i / (puffs - 1);
        const arch = Math.sin(f * Math.PI);
        const r = 30 + arch * 34 + rnd() * 10;
        pts.push([60 + f * 240 + (rnd() - 0.5) * 24, 128 - arch * 34 - r * 0.35 + (rnd() - 0.5) * 8, r]);
      }
      for (const [x, y, r] of pts) {
        const gr = g.createRadialGradient(x, y + r * 0.25, r * 0.2, x, y + r * 0.2, r * 1.05);
        gr.addColorStop(0, rgb(col.shade, 0.95));
        gr.addColorStop(0.7, rgb(col.shade, 0.5));
        gr.addColorStop(1, rgb(col.shade, 0));
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y + r * 0.2, r * 1.05, 0, TAU);
        g.fill();
      }
      for (const [x, y, r] of pts) {
        const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.35, r * 0.1, x, y, r);
        gr.addColorStop(0, rgb(col.body, 1));
        gr.addColorStop(0.65, rgb(col.body, 0.8));
        gr.addColorStop(1, rgb(col.body, 0));
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      }
    });
  }

  function fogSprite(theme) {
    return sprite(`fog|${theme}`, 512, 128, (g) => {
      const col = theme === "dark" ? [150, 165, 188] : [255, 255, 255];
      g.scale(4, 1);
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, rgb(col, 0.9));
      gr.addColorStop(0.55, rgb(col, 0.45));
      gr.addColorStop(1, rgb(col, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });
  }

  function raySprite() {
    return sprite("rays", 400, 400, (g) => {
      const c = 200;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const spread = i % 2 ? 0.05 : 0.085;
        const len = i % 2 ? 144 : 192;
        const gr = g.createRadialGradient(c, c, 0, c, c, len);
        gr.addColorStop(0, "rgba(255, 236, 170, 0.9)");
        gr.addColorStop(0.35, "rgba(255, 220, 130, 0.35)");
        gr.addColorStop(1, "rgba(255, 210, 120, 0)");
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(c, c);
        g.arc(c, c, len, a - spread, a + spread);
        g.closePath();
        g.fill();
      }
    });
  }

  function sunGlowSprite(dark) {
    return sprite(`sunglow|${dark ? "dark" : "light"}`, 256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      if (dark) {
        gr.addColorStop(0, "rgba(255, 200, 110, 0.3)");
        gr.addColorStop(0.45, "rgba(255, 170, 70, 0.09)");
        gr.addColorStop(1, "rgba(255, 170, 70, 0)");
      } else {
        gr.addColorStop(0, "rgba(255, 244, 200, 0.85)");
        gr.addColorStop(0.4, "rgba(255, 226, 150, 0.28)");
        gr.addColorStop(1, "rgba(255, 226, 150, 0)");
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    });
  }

  function sunCoreSprite() {
    return sprite("suncore", 128, 128, (g) => {
      const gr = g.createRadialGradient(52, 52, 5, 64, 64, 64);
      gr.addColorStop(0, "#fffdf0");
      gr.addColorStop(0.45, "#ffe27a");
      gr.addColorStop(0.74, "rgba(251, 191, 36, 0.95)");
      gr.addColorStop(1, "rgba(251, 191, 36, 0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });
  }

  function moteSprite() {
    return sprite("mote", 64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255, 240, 190, 0.9)");
      gr.addColorStop(0.4, "rgba(255, 220, 140, 0.35)");
      gr.addColorStop(1, "rgba(255, 220, 140, 0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    });
  }

  /* Jagged lightning path by midpoint displacement */
  function jag(x0, y0, x1, y1, depth, spread) {
    let pts = [[x0, y0], [x1, y1]];
    let d = spread;
    for (let i = 0; i < depth; i++) {
      const next = [pts[0]];
      for (let j = 1; j < pts.length; j++) {
        const [ax, ay] = pts[j - 1];
        const [bx, by] = pts[j];
        next.push([(ax + bx) / 2 + rand(-d, d), (ay + by) / 2 + rand(-d * 0.25, d * 0.25)], [bx, by]);
      }
      pts = next;
      d *= 0.55;
    }
    return pts;
  }

  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  /* ---------- 3. A weather world: one per canvas (the card, or the page) ---------- */
  class World {
    constructor(canvas, page) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.page = page;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.t = 0;
      this.weather = classify({ icon: "partly" });
      this.goal = this.lookFor(this.weather);
      this.look = { ...this.goal };
      this.skyTop = null;
      this.skyBot = null;
      this.skyDark = null;
      this.pointer = { x: 0, y: 0, inside: false, sx: 0.5, sy: 0.5 };
      this.anchor = null;
      this.onBolt = null;
      this.stormIn = 1.2;
      this.drops = [];
    }

    lookFor(w) {
      const L = LOOK[w.kind] || LOOK.partly;
      return {
        sun: L.sun,
        cover: L.cover,
        tone: L.tone,
        rain: L.rain * w.intensity,
        snow: L.snow,
        fog: L.fog * (w.kind === "fog" ? w.intensity : 1),
        wind: w.windy ? 1 : 0,
        storm: w.kind === "storm" ? 1 : 0
      };
    }

    setWeather(w, instant = false) {
      this.weather = w;
      this.goal = this.lookFor(w);
      if (instant) {
        this.look = { ...this.goal };
        this.skyTop = null;
      }
    }

    resize(w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, this.page ? 1.5 : 2);
      w = Math.max(1, Math.round(w));
      h = Math.max(1, Math.round(h));
      if (w === this.w && h === this.h && dpr === this.dpr) return false;
      /* Only re-scatter particles when the width really changes: on phones
         the height changes on every scroll as the address bar hides */
      const reseed = !this.drops.length || Math.abs(w - this.w) > 24;
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      if (this.page) {
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reseed) this.reset();
      return true;
    }

    reset() {
      const { w, h, page } = this;
      const pick = (pageVal, cardVal) => (page ? pageVal : cardVal);
      const dropN = Math.round(clamp(pick(w / 4.5, (w * h) / 2000), 60, pick(340, 240)));
      this.drops = Array.from({ length: dropN }, () => this.newDrop(true));
      const flakeN = Math.round(clamp(pick(w / 8, (w * h) / 3600), 40, 200));
      this.flakes = Array.from({ length: flakeN }, () => {
        const z = rand(0.25, 1);
        return { x: rand(-0.1, 1) * w, y: rand(0, 1) * h, z, ph: rand(0, TAU), layer: Math.min(SNOW_LAYERS - 1, Math.floor(((z - 0.25) / 0.75) * SNOW_LAYERS)) };
      });
      const cloudN = pick(8, 9);
      const ranks = shuffle([...Array(cloudN).keys()]);
      this.clouds = Array.from({ length: cloudN }, (_, i) => ({
        x: rand(-0.3, 1.05) * w,
        yf: page ? rand(0.05, 0.17) : rand(0, 0.2),
        z: 0.35 + (i / (cloudN - 1)) * 0.65,
        v: i % 3,
        rank: ranks[i]
      }));
      const bandN = pick(6, 5);
      this.bands = Array.from({ length: bandN }, (_, i) => ({
        x: rand(-0.5, 0.5) * w,
        yf: page ? 0.35 + (i / bandN) * 0.62 : 0.16 + (i / bandN) * 0.8,
        z: rand(0.4, 1),
        ph: rand(0, TAU)
      }));
      this.gusts = Array.from({ length: pick(10, 5) }, () => this.newGust(true));
      this.leaves = Array.from({ length: pick(12, 4) }, (_, i) => this.newLeaf(true, i));
      this.motes = page ? Array.from({ length: 14 }, () => ({ x: rand(0.45, 1) * w, y: rand(0, 0.7) * h, r: rand(10, 30), ph: rand(0, TAU), v: rand(6, 16) })) : [];
      this.birds = [];
      this.birdIn = rand(2, 5);
      this.splashes = [];
      this.droplets = [];
      this.bolts = [];
      this.glows = [];
    }

    newDrop(initial) {
      const z = rand(0.25, 1);
      return { x: rand(-0.25, 1) * this.w, y: initial ? rand(-0.1, 1) * this.h : rand(-80, -10), z, layer: Math.min(RAIN_LAYERS - 1, Math.floor(((z - 0.25) / 0.75) * RAIN_LAYERS)) };
    }

    newGust(initial) {
      const w = this.w;
      const len = this.page ? rand(160, 320) : rand(0.2, 0.36) * w;
      return {
        x: initial ? rand(-0.3, 1) * w : -len - rand(0, w * 0.5),
        y: rand(0.08, 0.92) * this.h,
        len,
        amp: rand(5, 14),
        ph: rand(0, TAU),
        v: rand(380, 620) * (this.page ? 1.3 : 0.75),
        a: rand(0.2, 0.42)
      };
    }

    newLeaf(initial, i = 0) {
      return {
        x: initial ? rand(0, this.w) : rand(-90, -20),
        y: rand(0.05, 0.8) * this.h,
        vx: rand(140, 260) * (this.page ? 1.3 : 0.8),
        vy: rand(10, 40),
        rot: rand(0, TAU),
        vr: rand(-4, 4),
        flip: rand(0, TAU),
        vf: rand(3, 7),
        s: rand(6, 10) * (this.page ? 1.25 : 0.9),
        col: LEAF_COLORS[i % LEAF_COLORS.length]
      };
    }

    /* dt in seconds; still = draw one frozen frame (Reduce motion) */
    frame(dt, still = false) {
      const { ctx, w, h } = this;
      if (!w || !h || !ctx) return;
      if (still) {
        /* A frozen frame never keeps a half-drawn bolt or splash */
        dt = 0;
        this.bolts.length = 0;
        this.glows.length = 0;
        this.droplets.length = 0;
        this.splashes.length = 0;
      }
      this.t += dt;
      const k = still ? 1 : approach(dt, 2.6);
      for (const key in this.goal) this.look[key] += (this.goal[key] - this.look[key]) * k;
      const p = this.pointer;
      const pk = still ? 1 : approach(dt, 4);
      p.sx += ((p.inside ? p.x / w : 0.5) - p.sx) * pk;
      p.sy += ((p.inside ? p.y / h : 0.5) - p.sy) * pk;
      const dark = isDark();
      ctx.clearRect(0, 0, w, h);
      if (!this.page) this.drawSky(dark, k);
      this.drawSun(dark, dt);
      this.drawBirds(dark, dt, still);
      this.drawClouds(dark, dt);
      this.drawStorm(dark, dt, still);
      this.drawFog(dark, dt);
      this.drawRain(dark, dt, still);
      this.drawSnow(dark, dt, still);
      this.drawWind(dark, dt);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    drawSky(dark, k) {
      const pal = SKY[dark ? "dark" : "light"][this.weather.kind] || SKY.light.partly;
      const top = hexRgb(pal[0]);
      const bot = hexRgb(pal[1]);
      if (!this.skyTop || this.skyDark !== dark) {
        this.skyTop = top.slice();
        this.skyBot = bot.slice();
        this.skyDark = dark;
      }
      for (let i = 0; i < 3; i++) {
        this.skyTop[i] += (top[i] - this.skyTop[i]) * k;
        this.skyBot[i] += (bot[i] - this.skyBot[i]) * k;
      }
      /* The sky itself is a CSS gradient behind the canvas: it only changes
         while one sky fades into another, so most frames skip it entirely */
      const css = `linear-gradient(180deg, ${rgb(this.skyTop)} 0%, ${rgb(this.skyBot)} 100%)`;
      if (css !== this.skyCss) {
        this.skyCss = css;
        this.canvas.style.backgroundImage = css;
      }
    }

    sunSpot() {
      const { w, h, page, pointer: p } = this;
      /* On a phone the forecast card fills the width and already has its own
         sun, so the page sun sits just off the top-right corner: only its
         light fans in, never a second disk beside the card's */
      if (page && w < 760) return { x: w + 24, y: -24, R: clamp(w * 0.55, 170, 320), r: 0 };
      if (page) return { x: w - Math.min(150, w * 0.1), y: clamp(h * 0.16, 90, 170), R: clamp(w * 0.42, 150, 520), r: clamp(w * 0.03, 20, 40) };
      const an = this.anchor || { x: w * 0.8, y: h * 0.24 };
      return {
        x: an.x + (p.sx - 0.5) * -10,
        y: an.y + (p.sy - 0.5) * -8,
        R: Math.min(w, 560) * 0.32,
        r: clamp(w * 0.05, 18, 30)
      };
    }

    drawSun(dark, dt) {
      const a = this.look.sun;
      if (a < 0.01) return;
      const { ctx, page } = this;
      const { x, y, R, r } = this.sunSpot();
      const pulse = 1 + Math.sin(this.t * 1.4) * 0.03;
      ctx.save();
      ctx.globalAlpha = a * (page ? (dark ? 0.7 : 0.55) * (r > 0 ? 1 : 0.7) : 1);
      const gR = R * pulse;
      ctx.drawImage(sunGlowSprite(dark), x - gR, y - gR, gR * 2, gR * 2);
      const rays = raySprite();
      const size = R * (page ? 2.1 : 1.9);
      ctx.translate(x, y);
      ctx.rotate(this.t * 0.05);
      ctx.globalAlpha = a * (dark ? 0.3 : 0.5);
      ctx.drawImage(rays, -size / 2, -size / 2, size, size);
      ctx.rotate(-this.t * 0.11);
      ctx.globalAlpha = a * (dark ? 0.16 : 0.3);
      ctx.drawImage(rays, -size * 0.35, -size * 0.35, size * 0.7, size * 0.7);
      ctx.restore();
      ctx.globalAlpha = a;
      if (r > 0) {
        const cR = r * pulse * 1.35;
        ctx.drawImage(sunCoreSprite(), x - cR, y - cR, cR * 2, cR * 2);
      }
      /* Floating light motes in the page-wide sunbeam */
      if (page && this.motes.length) {
        const ms = moteSprite();
        for (const m of this.motes) {
          m.y -= m.v * dt;
          m.x -= m.v * 0.6 * dt;
          if (m.y < -40 || m.x < -40) {
            m.y = rand(0.3, 0.8) * this.h;
            m.x = rand(0.5, 1.05) * this.w;
          }
          ctx.globalAlpha = a * (dark ? 0.35 : 0.55) * (0.6 + 0.4 * Math.sin(this.t * 1.2 + m.ph));
          ctx.drawImage(ms, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
        }
        ctx.globalAlpha = 1;
      }
    }

    drawBirds(dark, dt, still) {
      if (this.page) return;
      const { ctx } = this;
      const a = this.look.sun * (1 - this.look.cover * 0.6);
      if (!still) {
        this.birdIn -= dt;
        if (this.birdIn <= 0) {
          this.birdIn = rand(9, 16);
          if (a > 0.5 && !this.birds.length) {
            const y = rand(0.07, 0.17) * this.h;
            const n = 1 + Math.floor(Math.random() * 3);
            for (let i = 0; i < n; i++) {
              this.birds.push({ x: -20 - i * rand(16, 28), y: y + rand(-9, 9), v: rand(34, 48), ph: rand(0, TAU), s: rand(4, 6) });
            }
          }
        }
      }
      if (!this.birds.length) return;
      ctx.strokeStyle = dark ? "rgba(203, 213, 225, 0.6)" : "rgba(51, 65, 85, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      ctx.globalAlpha = clamp(a * 1.4, 0, 1);
      for (let i = this.birds.length - 1; i >= 0; i--) {
        const b = this.birds[i];
        b.x += b.v * dt;
        b.ph += dt * 9;
        const flap = Math.sin(b.ph) * b.s * 0.7;
        ctx.beginPath();
        ctx.moveTo(b.x - b.s, b.y - flap);
        ctx.quadraticCurveTo(b.x - b.s * 0.4, b.y - flap * 0.2 - 1, b.x, b.y);
        ctx.quadraticCurveTo(b.x + b.s * 0.4, b.y - flap * 0.2 - 1, b.x + b.s, b.y - flap);
        ctx.stroke();
        if (b.x > this.w + 30) this.birds.splice(i, 1);
      }
      ctx.globalAlpha = 1;
    }

    drawClouds(dark, dt) {
      const L = this.look;
      const { ctx, w, h, page } = this;
      const theme = dark ? "dark" : "light";
      const N = this.clouds.length;
      const speed = (1 + L.wind * 2.2 + L.storm * 0.8) * (page ? 1.6 : 1);
      const fit = page ? clamp(w / 1280, 0.42, 1) : clamp(w / 520, 0.7, 1.3);
      const heavy = clamp(L.tone, 0, 1);
      for (const c of this.clouds) {
        const s = (page ? 0.85 + 0.9 * c.z : 0.45 + 0.55 * c.z) * fit;
        const sw = 360 * s;
        const sh = 180 * s;
        c.x += (5 + 12 * c.z) * speed * dt;
        if (c.x > w + 20) c.x = -sw - rand(0, 80);
        const vis = clamp(L.cover * N - c.rank, 0, 1);
        if (vis < 0.01) continue;
        const px = c.x + (this.pointer.sx - 0.5) * -16 * c.z;
        const py = c.yf * h - 40 * s + (this.pointer.sy - 0.5) * -6 * c.z;
        const base = (page ? (dark ? 0.55 : 0.42) : 0.9) * vis * (0.55 + 0.45 * c.z);
        if (heavy < 0.99) {
          ctx.globalAlpha = base * (1 - heavy);
          ctx.drawImage(cloudSprite(theme, "soft", c.v), px, py, sw, sh);
        }
        if (heavy > 0.01) {
          ctx.globalAlpha = base * heavy;
          ctx.drawImage(cloudSprite(theme, "heavy", c.v), px, py, sw, sh);
        }
      }
      ctx.globalAlpha = 1;
    }

    spawnBolt() {
      const { w, h, page } = this;
      /* In the card a bolt strikes in the open sky on the right, above the
         text; on the page it can fall anywhere */
      const x0 = page ? rand(0.2, 0.8) * w : rand(0.64, 0.9) * w;
      const y0 = page ? rand(0, 0.03) * h : rand(0.06, 0.1) * h;
      const x1 = page ? x0 + rand(-0.15, 0.15) * w : clamp(x0 + rand(-0.08, 0.08) * w, 0.58 * w, 0.97 * w);
      const y1 = page ? rand(0.45, 0.8) * h : rand(0.3, 0.38) * h;
      const main = jag(x0, y0, x1, y1, page ? 6 : 5, page ? 90 : 22);
      const paths = [{ pts: main, width: page ? 2.4 : 1.6 }];
      const branches = page ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);
      for (let b = 0; b < branches; b++) {
        const i = 3 + Math.floor(Math.random() * (main.length - 8));
        const [bx, by] = main[i];
        const ex = page ? bx + rand(-0.16, 0.16) * w : clamp(bx + rand(-0.1, 0.1) * w, 0.56 * w, w);
        const ey = page ? by + rand(0.08, 0.2) * h : Math.min(by + rand(0.04, 0.1) * h, 0.4 * h);
        paths.push({ pts: jag(bx, by, ex, ey, 4, page ? 40 : 12), width: page ? 1.2 : 0.8 });
      }
      this.bolts.push({ paths, life: 0.6, max: 0.6 });
      this.glows.push({ x: x0, y: y0 + (page ? 50 : 24), life: 0.6, max: 0.6 });
      if (this.onBolt) this.onBolt(x0 / w);
    }

    drawStorm(dark, dt, still) {
      const L = this.look;
      const { ctx, w, h, page } = this;
      if (!still && L.storm > 0.5) {
        this.stormIn -= dt;
        if (this.stormIn <= 0) {
          /* Calm gaps: on the page a bolt comes at most every ~3.5 s */
          this.stormIn = page ? rand(3.4, 4.8) : rand(2.8, 5.4);
          if (page || Math.random() < 0.45) this.spawnBolt();
          else this.glows.push({ x: rand(0.15, 0.85) * w, y: rand(0.05, 0.2) * h, life: 0.45, max: 0.45 });
        }
      }
      if (!this.glows.length && !this.bolts.length) return;
      ctx.globalCompositeOperation = "lighter";
      for (let i = this.glows.length - 1; i >= 0; i--) {
        const g = this.glows[i];
        const r = g.life / g.max;
        const f = r > 0.75 ? 1 : r > 0.6 ? 0.35 : r > 0.4 ? 0.8 : r * 1.6;
        const R = page ? 420 : w * 0.38;
        const gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, R);
        const c = dark ? [150, 180, 255] : [255, 255, 255];
        gr.addColorStop(0, rgb(c, (dark ? (page ? 0.3 : 0.24) : 0.42) * f));
        gr.addColorStop(1, rgb(c, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(g.x - R, g.y - R, R * 2, R * 2);
        g.life -= dt;
        if (g.life <= 0) this.glows.splice(i, 1);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        const r = b.life / b.max;
        const f = r > 0.82 ? 1 : r > 0.7 ? 0.25 : r > 0.55 ? 0.9 : r * 1.4;
        const glow = dark ? [140, 190, 255] : [70, 110, 220];
        for (const path of b.paths) {
          for (const [mul, alpha, col] of [[7, 0.12, glow], [3, 0.35, glow], [1, 1, [255, 255, 255]]]) {
            ctx.strokeStyle = rgb(col, alpha * f);
            ctx.lineWidth = path.width * mul;
            ctx.beginPath();
            ctx.moveTo(path.pts[0][0], path.pts[0][1]);
            for (let j = 1; j < path.pts.length; j++) ctx.lineTo(path.pts[j][0], path.pts[j][1]);
            ctx.stroke();
          }
        }
        b.life -= dt;
        if (b.life <= 0) this.bolts.splice(i, 1);
      }
    }

    drawFog(dark, dt) {
      const a = this.look.fog;
      if (a < 0.01) return;
      const { ctx, w, h, page } = this;
      const spr = fogSprite(dark ? "dark" : "light");
      for (const b of this.bands) {
        const bw = (page ? 1.1 : 1.3) * w * (0.6 + 0.4 * b.z);
        const bh = (page ? 150 : 90) * (0.7 + 0.5 * b.z);
        b.x += (8 + 14 * b.z) * (1 + this.look.wind * 2) * dt;
        if (b.x > w) b.x = -bw;
        const y = b.yf * h + Math.sin(this.t * 0.25 + b.ph) * 8 - bh / 2;
        ctx.globalAlpha = a * (dark ? (page ? 0.42 : 0.3) : 0.75) * (0.5 + 0.5 * b.z) * (page && !dark ? 0.75 : 1);
        ctx.drawImage(spr, b.x, y, bw, bh);
      }
      ctx.globalAlpha = 1;
    }

    splash(x, y, dir, z, ground) {
      if (this.droplets.length < 120) {
        const n = 2 + (Math.random() < z ? 1 : 0);
        for (let i = 0; i < n; i++) {
          this.droplets.push({ x, y, vx: dir * 90 + rand(-70, 70), vy: -rand(70, 150) * (0.6 + z * 0.6), life: rand(0.25, 0.45), r: 0.7 + z * 0.8 });
        }
      }
      if (ground && this.splashes.length < 50) this.splashes.push({ x, y, r: 1, max: 5 + z * 9, a: 0.55 * (0.4 + z * 0.6) });
    }

    drawRain(dark, dt, still) {
      const amt = this.look.rain;
      if (amt < 0.01 && !this.splashes.length && !this.droplets.length) return;
      const { ctx, w, h, page } = this;
      const N = this.drops.length;
      const shown = Math.min(N, amt * N);
      const windX = 24 + this.weather.kmh * 4 + this.look.storm * 70 + this.look.wind * 60;
      const speed = page ? 760 : 520;
      const boost = 1 + this.look.storm * 0.15;
      const ground = h - (page ? 2 : 3);
      const col = dark ? [176, 208, 240] : [52, 86, 132];
      const p = this.pointer;
      const R = page ? 58 : 46;
      if (!still) {
        for (let i = 0; i < N; i++) {
          const d = this.drops[i];
          d.x += windX * d.z * dt;
          d.y += (speed + 560 * d.z) * boost * dt;
          const live = i < shown;
          if (live && p.inside) {
            const dx = d.x - p.x;
            const dy = d.y - p.y;
            if (dy < 6 && dy > -R && dx * dx + dy * dy < R * R) {
              /* The pointer is an umbrella: drops burst on it */
              this.splash(d.x, d.y, dx / R, d.z, false);
              Object.assign(d, this.newDrop(false));
              continue;
            }
          }
          if (d.y > ground) {
            if (live && Math.random() < 0.25 + 0.6 * d.z) this.splash(d.x, ground, 0, d.z, true);
            Object.assign(d, this.newDrop(false), { z: d.z, layer: d.layer });
          } else if (d.x > w + 40) {
            d.x -= w + 80;
          }
        }
      }
      if (shown >= 1) {
        ctx.lineCap = "round";
        for (let L = 0; L < RAIN_LAYERS; L++) {
          const z = 0.25 + ((L + 0.5) / RAIN_LAYERS) * 0.75;
          const lean = (windX * z) / ((speed + 560 * z) * boost);
          const len = (page ? 15 : 9) + 15 * z;
          /* Behind the card's text the rain stays faint so the words keep
             their contrast; across the page it can be bolder */
          ctx.strokeStyle = rgb(col, page ? (0.14 + 0.42 * z) * 0.85 : 0.1 + 0.22 * z);
          ctx.lineWidth = 0.6 + 1.05 * z;
          ctx.beginPath();
          for (let i = 0; i < shown; i++) {
            const d = this.drops[i];
            if (d.layer !== L) continue;
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - lean * len, d.y - len);
          }
          ctx.stroke();
        }
      }
      if (this.droplets.length) {
        ctx.fillStyle = rgb(col, 0.6);
        ctx.beginPath();
        for (let i = this.droplets.length - 1; i >= 0; i--) {
          const q = this.droplets[i];
          q.vy += 900 * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.life -= dt;
          if (q.life <= 0) {
            this.droplets.splice(i, 1);
            continue;
          }
          ctx.moveTo(q.x + q.r, q.y);
          ctx.arc(q.x, q.y, q.r, 0, TAU);
        }
        ctx.fill();
      }
      if (this.splashes.length) {
        ctx.strokeStyle = rgb(col, 0.4);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = this.splashes.length - 1; i >= 0; i--) {
          const s = this.splashes[i];
          s.r += 30 * dt;
          s.a -= 1.4 * dt;
          if (s.a <= 0 || s.r >= s.max) {
            this.splashes.splice(i, 1);
            continue;
          }
          ctx.moveTo(s.x + s.r, s.y);
          ctx.ellipse(s.x, s.y, s.r, s.r * 0.3, 0, 0, TAU);
        }
        ctx.stroke();
      }
    }

    drawSnow(dark, dt, still) {
      const amt = this.look.snow;
      if (amt < 0.01) return;
      const { ctx, w, h, page } = this;
      const N = this.flakes.length;
      const shown = Math.min(N, amt * N);
      const p = this.pointer;
      const R = page ? 70 : 50;
      const windX = 10 + this.weather.kmh * 2 + this.look.wind * 50;
      if (!still) {
        for (let i = 0; i < N; i++) {
          const f = this.flakes[i];
          f.ph += dt * (0.8 + f.z);
          f.y += (16 + 44 * f.z) * dt;
          f.x += (Math.sin(f.ph) * 18 + windX * f.z) * dt;
          if (p.inside) {
            /* Flakes swirl away from the pointer */
            const dx = f.x - p.x;
            const dy = f.y - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R * R && d2 > 1) {
              const d = Math.sqrt(d2);
              const push = ((R - d) / R) * 140 * dt;
              f.x += (dx / d) * push;
              f.y += (dy / d) * push;
            }
          }
          if (f.y > h + 6) {
            f.y = -6;
            f.x = rand(-0.1, 1) * w;
          }
          if (f.x > w + 10) f.x = -10;
        }
      }
      if (shown < 1) return;
      for (let L = 0; L < SNOW_LAYERS; L++) {
        const z = 0.25 + ((L + 0.5) / SNOW_LAYERS) * 0.75;
        const r = (0.8 + 2.2 * z) * (page ? 1.2 : 1);
        ctx.beginPath();
        for (let i = 0; i < shown; i++) {
          const f = this.flakes[i];
          if (f.layer !== L) continue;
          ctx.moveTo(f.x + r, f.y);
          ctx.arc(f.x, f.y, r, 0, TAU);
        }
        ctx.fillStyle = dark ? rgb([241, 245, 249], page ? 0.45 + 0.5 * z : 0.3 + 0.3 * z) : rgb([255, 255, 255], 0.65 + 0.35 * z);
        ctx.fill();
        if (!dark) {
          ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    drawWind(dark, dt) {
      const a = this.look.wind;
      if (a < 0.01) return;
      const { ctx, w, h } = this;
      const c = dark ? [226, 232, 240] : [71, 85, 105];
      ctx.lineCap = "round";
      for (const g of this.gusts) {
        g.x += g.v * dt;
        if (g.x > w + 20) Object.assign(g, this.newGust(false));
        const wob = (k) => g.y + Math.sin(this.t * 2.2 + g.ph + k) * g.amp;
        const grad = ctx.createLinearGradient(g.x, 0, g.x + g.len, 0);
        grad.addColorStop(0, rgb(c, 0));
        grad.addColorStop(0.65, rgb(c, g.a * a));
        grad.addColorStop(1, rgb(c, 0));
        ctx.strokeStyle = grad;
        ctx.lineWidth = this.page ? 1.8 : 1.3;
        ctx.beginPath();
        ctx.moveTo(g.x, wob(0));
        ctx.bezierCurveTo(g.x + g.len * 0.33, wob(1.2), g.x + g.len * 0.66, wob(2.4), g.x + g.len, wob(3.6));
        ctx.stroke();
      }
      for (let i = 0; i < this.leaves.length; i++) {
        const l = this.leaves[i];
        l.x += l.vx * dt;
        l.y += (l.vy + Math.sin(this.t * 2 + l.flip) * 40) * dt;
        l.rot += l.vr * dt;
        l.flip += l.vf * dt;
        if (l.x > w + 40 || l.y > h + 40) Object.assign(l, this.newLeaf(false, i));
        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.scale(1, Math.cos(l.flip) || 0.05);
        ctx.fillStyle = l.col;
        ctx.beginPath();
        ctx.moveTo(-l.s, 0);
        ctx.quadraticCurveTo(0, -l.s * 0.55, l.s, 0);
        ctx.quadraticCurveTo(0, l.s * 0.55, -l.s, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-l.s * 0.9, 0);
        ctx.lineTo(l.s * 0.9, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- 4. Sound (Web Audio, no files) ---------- */
  let soundOn = (() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === "true";
    } catch (_) {
      return true;
    }
  })();
  let audioCtx = null;
  let master = null;
  let noise = null;
  const loops = {};

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      master = audioCtx.createGain();
      master.gain.value = 0.55;
      master.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function noiseBuffer(ac) {
    if (noise) return noise;
    const length = Math.floor(ac.sampleRate * 3);
    noise = ac.createBuffer(1, length, ac.sampleRate);
    const data = noise.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    return noise;
  }

  function startLoopSound(type, level) {
    if (!soundOn) return;
    const ac = ensureAudio();
    if (!ac) return;
    let L = loops[type];
    if (!L) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer(ac);
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = type === "rain" ? 1300 : 360;
      filter.Q.value = type === "rain" ? 0.5 : 2.2;
      const gain = ac.createGain();
      gain.gain.value = 0.0001;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      L = loops[type] = { src, gain, filter, kill: 0 };
    }
    clearTimeout(L.kill);
    L.gain.gain.cancelScheduledValues(ac.currentTime);
    L.gain.gain.setTargetAtTime(level, ac.currentTime, 0.35);
  }

  function stopLoopSound(type, fadeSec = 0.5) {
    const L = loops[type];
    if (!L || !audioCtx) return;
    L.gain.gain.cancelScheduledValues(audioCtx.currentTime);
    L.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, fadeSec / 3);
    clearTimeout(L.kill);
    L.kill = setTimeout(() => {
      try {
        L.src.stop();
      } catch (_) {}
      L.src.disconnect();
      if (loops[type] === L) delete loops[type];
    }, fadeSec * 1000 + 400);
  }

  const stopSounds = (fadeSec) => {
    stopLoopSound("rain", fadeSec);
    stopLoopSound("wind", fadeSec);
  };

  function playThunder(delay = 0, loudness = 0.7) {
    if (!soundOn) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const dur = 3.4;
    const size = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, size, ac.sampleRate);
    const out = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < size; i++) {
      const t = i / size;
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
    g.connect(master);
    src.start(now);
    src.stop(now + dur);
  }

  function playChime(level = 0.07) {
    if (!soundOn) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + i * 0.11);
      g.gain.linearRampToValueAtTime(level, now + i * 0.11 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.1);
      osc.connect(g);
      g.connect(master);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 1.2);
    });
  }

  function startSceneSound(w) {
    if (!soundOn) return;
    if (w.kind === "storm") startLoopSound("rain", 0.55);
    else if (w.kind === "rain") startLoopSound("rain", 0.22 + 0.3 * w.intensity);
    else if (w.windy) startLoopSound("wind", 0.42);
    else if (w.kind === "clear" || w.kind === "partly") playChime(w.kind === "clear" ? 0.07 : 0.05);
    else startLoopSound("wind", 0.16);
  }

  /* ---------- 5. Card sky, page scene and controls ---------- */
  let card = null;
  let cardCanvas = null;
  let cardWorld = null;
  let cardVisible = false;
  let selected = null;
  let previewWeather = null;

  let pageCanvas = null;
  let pageWorld = null;
  let tint = null;
  let flashEl = null;
  let scene = null;

  let raf = 0;
  let lastTs = 0;
  let cardActiveAt = performance.now();

  function wake() {
    cardActiveAt = performance.now();
    kick();
  }

  function currentDay() {
    const st = window.DD_WEATHER_STATE;
    if (st && st.day) return st;
    const data = window.DD_DATA && window.DD_DATA.CITY_WEATHER;
    const city = (document.getElementById("weatherCitySelect") || {}).value || "Chennai";
    const days = data && data[city] && data[city].days;
    if (!days) return null;
    const tiles = [...document.querySelectorAll("#weatherDays .day-tile")];
    const idx = Math.max(0, tiles.findIndex((b) => b.getAttribute("aria-pressed") === "true"));
    return { day: days[idx] || days[3], city };
  }

  function kick() {
    if (!raf && !document.hidden) {
      lastTs = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function tick(ts) {
    raf = 0;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
    lastTs = ts;
    const still = reduced();
    let again = false;
    if (cardWorld && cardVisible && !still && ts - cardActiveAt < IDLE_MS) {
      cardWorld.frame(dt);
      again = true;
    }
    if (scene && pageWorld && !still) {
      const el = ts - scene.start;
      const env = el < FADE_IN_MS ? Math.max(0, el / FADE_IN_MS) : el > SCENE_MS - FADE_OUT_MS ? Math.max(0, (SCENE_MS - el) / FADE_OUT_MS) : 1;
      const o = env.toFixed(3);
      pageCanvas.style.opacity = o;
      tint.style.opacity = o;
      pageWorld.frame(dt);
      const wind = loops.wind;
      if (wind && audioCtx) wind.filter.frequency.setTargetAtTime(300 + Math.sin(ts * 0.0013) * 140, audioCtx.currentTime, 0.15);
      again = true;
    }
    if (again) raf = requestAnimationFrame(tick);
    else lastTs = 0;
  }

  function drawCardStill() {
    if (!cardWorld) return;
    cardWorld.setWeather(cardWorld.weather, true);
    cardWorld.frame(0, true);
  }

  function applyCardWeather() {
    if (!cardWorld) return;
    const w = previewWeather || (selected && selected.w) || classify({ icon: "partly" });
    if (cardWorld.weather.key !== w.key) cardWorld.setWeather(w);
    if (reduced() || !cardVisible) drawCardStill();
    else wake();
  }

  function sizeCard() {
    if (!card || !cardWorld) return;
    cardWorld.resize(card.clientWidth, card.clientHeight);
    const an = document.getElementById("weatherSkyAnchor");
    if (an) {
      const r = an.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      cardWorld.anchor = { x: r.left - c.left - card.clientLeft + r.width / 2, y: r.top - c.top - card.clientTop + r.height / 2 };
    }
    /* Resizing clears the canvas, so a resting sky is redrawn too */
    if (reduced() || !cardVisible) drawCardStill();
    else wake();
  }

  function buildCard() {
    card = document.querySelector(".climate-card");
    if (!card || cardCanvas) return;
    cardCanvas = document.createElement("canvas");
    cardCanvas.className = "wx-sky";
    cardCanvas.setAttribute("aria-hidden", "true");
    if (!cardCanvas.getContext || !cardCanvas.getContext("2d")) return;
    card.prepend(cardCanvas);
    card.classList.add("has-sky");
    cardWorld = new World(cardCanvas, false);

    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const p = cardWorld.pointer;
      p.x = e.clientX - r.left - card.clientLeft;
      p.y = e.clientY - r.top - card.clientTop;
      p.inside = true;
      if (performance.now() - cardActiveAt > 1000) wake();
    }, { passive: true });
    const leave = () => {
      cardWorld.pointer.inside = false;
    };
    card.addEventListener("pointerleave", leave);
    card.addEventListener("pointercancel", leave);

    if ("ResizeObserver" in window) new ResizeObserver(sizeCard).observe(card);
    else window.addEventListener("resize", sizeCard, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        cardVisible = entries.some((e) => e.isIntersecting);
        if (cardVisible) {
          sizeCard();
          wake();
        }
      }, { rootMargin: "80px" }).observe(card);
    } else {
      cardVisible = true;
    }
    sizeCard();

    /* The Play button under the forecast: a keyboard-friendly way in */
    const badge = document.createElement("button");
    badge.type = "button";
    badge.id = "weatherFxCardBadge";
    badge.className = "weather-fx-card-badge";
    badge.addEventListener("click", () => {
      if (scene) stop();
      else playSelected();
    });
    card.appendChild(badge);
  }

  function buildPage() {
    if (pageCanvas) return;
    tint = document.createElement("div");
    tint.className = "weather-fx-vignette";
    tint.id = "weatherFxVignette";
    tint.setAttribute("aria-hidden", "true");
    tint.dataset.wx = "idle";

    pageCanvas = document.createElement("canvas");
    pageCanvas.className = "weather-fx-canvas";
    pageCanvas.id = "weatherFxCanvas";
    pageCanvas.setAttribute("aria-hidden", "true");

    flashEl = document.createElement("div");
    flashEl.className = "weather-fx-lightning";
    flashEl.id = "weatherFxLightning";
    flashEl.setAttribute("aria-hidden", "true");

    document.body.append(tint, pageCanvas, flashEl);
    pageWorld = new World(pageCanvas, true);
    pageWorld.onBolt = (fx) => {
      if (!scene || reduced()) return;
      flashEl.style.setProperty("--fx-x", `${Math.round(fx * 100)}%`);
      /* One soft pulse. The Web Animations API restarts it without forcing
         a layout of the whole page, which the old class toggle did */
      if (flashEl.animate) {
        flashEl.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.1 }, { opacity: 0 }], { duration: 380, easing: "ease-out" });
      } else {
        flashEl.classList.remove("is-flash");
        requestAnimationFrame(() => flashEl.classList.add("is-flash"));
      }
      /* Thunder arrives a moment after the flash, like the real thing */
      playThunder(rand(0.25, 0.8), 0.7);
    };
    const sizePage = () => pageWorld.resize(window.innerWidth || 1280, window.innerHeight || 720);
    sizePage();
    window.addEventListener("resize", sizePage, { passive: true });
  }

  const onPagePointer = (e) => {
    /* Only a mouse or pen acts as the umbrella: a finger tap would leave an
       invisible one stuck where the finger was */
    if (!pageWorld || e.pointerType === "touch") return;
    const p = pageWorld.pointer;
    p.x = e.clientX;
    p.y = e.clientY;
    p.inside = true;
  };

  function showNotice(city, label, icon) {
    document.querySelectorAll(".weather-fx-toast").forEach((n) => n.remove());
    const pill = document.createElement("a");
    pill.href = "climate.html";
    pill.target = "_blank";
    pill.rel = "noopener noreferrer";
    pill.className = "weather-fx-toast";
    pill.innerHTML = `<span aria-hidden="true">${icon}</span><span><strong>${escapeHtml(label)}</strong> in ${escapeHtml(city)} · <em>Open Climate ↗</em></span>`;
    document.body.appendChild(pill);
    requestAnimationFrame(() => pill.classList.add("is-visible"));
    setTimeout(() => {
      pill.classList.remove("is-visible");
      setTimeout(() => pill.remove(), 450);
    }, 4500);
  }

  function play(day, city, opts = {}) {
    if (!day) return;
    buildPage();
    if (scene) endScene(0.25);
    const w = classify(day);
    const label = labelOf(day);
    const st = currentDay();
    city = city || (st && st.city) || "Chennai";
    scene = { w, label, city, start: performance.now(), timers: [] };

    pageWorld.resize(window.innerWidth || 1280, window.innerHeight || 720);
    pageWorld.reset();
    pageWorld.setWeather(w, true);
    pageWorld.stormIn = 0.35;
    tint.dataset.wx = w.kind;
    tint.style.display = "block";
    if (reduced()) {
      /* Reduce motion: a soft still tint, no particles and no flashes */
      tint.style.opacity = "1";
      pageCanvas.style.display = "none";
    } else {
      tint.style.opacity = "0";
      pageCanvas.style.opacity = "0";
      pageCanvas.style.display = "block";
      window.addEventListener("pointermove", onPagePointer, { passive: true });
    }
    startSceneSound(w);
    scene.timers.push(setTimeout(() => stopSounds(FADE_OUT_MS / 1000), SCENE_MS - FADE_OUT_MS));
    scene.timers.push(setTimeout(() => endScene(), SCENE_MS));
    if (opts.notice !== false) showNotice(city, label, iconOf(w));
    updateUI();
    wake();
  }

  function endScene(soundFade = 0.4) {
    if (!scene) return;
    scene.timers.forEach(clearTimeout);
    scene = null;
    stopSounds(soundFade);
    window.removeEventListener("pointermove", onPagePointer);
    if (pageWorld) {
      pageWorld.pointer.inside = false;
      pageWorld.ctx.clearRect(0, 0, pageWorld.w, pageWorld.h);
    }
    if (pageCanvas) {
      pageCanvas.style.display = "none";
      pageCanvas.style.opacity = "0";
    }
    if (tint) {
      tint.style.display = "none";
      tint.style.opacity = "0";
      tint.dataset.wx = "idle";
    }
    if (flashEl) {
      flashEl.classList.remove("is-flash");
      if (flashEl.getAnimations) flashEl.getAnimations().forEach((a) => a.cancel());
    }
    updateUI();
  }

  function stop() {
    endScene();
  }

  function playSelected() {
    const st = currentDay();
    if (st) play(st.day, st.city);
  }

  function setSky(day, city) {
    if (!day) return;
    selected = { day, city, w: classify(day) };
    applyCardWeather();
    updateUI();
  }

  function preview(day) {
    previewWeather = day ? classify(day) : null;
    applyCardWeather();
  }

  function updateUI() {
    const btn = document.getElementById("weatherFxToggleBtn");
    const snd = document.getElementById("weatherSoundToggleBtn");
    const badge = document.getElementById("weatherFxCardBadge");
    const playing = Boolean(scene);
    if (btn) {
      btn.classList.toggle("is-on", playing);
      btn.setAttribute("aria-pressed", String(playing));
      btn.textContent = playing ? "■ Stop FX" : "🌦 FX";
      btn.title = playing ? "Stop the weather effect" : "Play the chosen day's weather across the page";
    }
    if (snd) {
      snd.classList.toggle("is-on", soundOn && playing);
      snd.setAttribute("aria-pressed", String(soundOn));
      snd.setAttribute("aria-label", soundOn ? "Weather sound on" : "Weather sound off");
      snd.title = soundOn ? "Weather sound is on — click to mute" : "Weather sound is off — click to turn on";
      snd.textContent = soundOn ? "🔊" : "🔇";
    }
    if (badge) {
      const st = selected || currentDay();
      const label = st ? labelOf(st.day) : "";
      badge.classList.toggle("is-live", playing);
      badge.setAttribute("aria-pressed", String(playing));
      badge.textContent = playing ? `■ Stop · ${iconOf(scene.w)} ${scene.label}` : `▶ Play ${label || "this sky"}`;
      badge.title = playing ? "Stop the weather effect" : "Play this weather across the page for 8 seconds";
    }
  }

  function injectToggles() {
    const meta = document.querySelector(".subbar__meta");
    if (!meta) return;
    if (!document.getElementById("weatherFxToggleBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "weatherFxToggleBtn";
      btn.className = "subbar__chip subbar__chip--btn weather-fx-pill";
      btn.addEventListener("click", () => {
        if (scene) {
          stop();
          return;
        }
        document.querySelector(".climate-card")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
        playSelected();
      });
      meta.appendChild(btn);
    }
    if (!document.getElementById("weatherSoundToggleBtn")) {
      const sbtn = document.createElement("button");
      sbtn.type = "button";
      sbtn.id = "weatherSoundToggleBtn";
      sbtn.className = "subbar__chip subbar__chip--btn weather-fx-pill";
      sbtn.addEventListener("click", () => {
        soundOn = !soundOn;
        try {
          localStorage.setItem(SOUND_KEY, String(soundOn));
        } catch (_) {}
        if (!soundOn) stopSounds(0.3);
        else if (scene) startSceneSound(scene.w);
        updateUI();
      });
      meta.appendChild(sbtn);
    }
  }

  function wireExtras() {
    /* Top sub-bar weather chip: plays the city's current conditions */
    const chip = document.getElementById("subbarCondBtn") || document.getElementById("subbarCondLabel")?.closest(".subbar__chip");
    if (chip && !chip.dataset.fxWired) {
      chip.dataset.fxWired = "1";
      chip.title = "Play this weather across the page";
      chip.addEventListener("click", () => {
        const city = document.getElementById("subbarCityLabel")?.textContent?.trim() || "Chennai";
        const data = window.DD_DATA && window.DD_DATA.CITY_WEATHER && window.DD_DATA.CITY_WEATHER[city];
        const condition = document.getElementById("subbarCondLabel")?.textContent?.trim() || (data && data.shortCondition) || "";
        play({ day: "Now", condition, wind: data ? data.wind : "" }, city);
      });
    }
    /* The card's condition line replays the chosen day */
    const cond = document.getElementById("weatherCondition");
    if (cond && !cond.dataset.fxWired) {
      cond.dataset.fxWired = "1";
      cond.style.cursor = "pointer";
      cond.title = "Play this weather across the page";
      cond.addEventListener("click", playSelected);
    }
  }

  function boot() {
    buildCard();
    injectToggles();
    wireExtras();
    const st = currentDay();
    if (st) setSky(st.day, st.city);
    updateUI();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        endScene(0.2);
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else {
        wake();
      }
    });
    const onMotionChange = () => {
      if (reduced()) {
        if (scene && pageCanvas) {
          pageCanvas.style.display = "none";
          tint.style.opacity = "1";
        }
        drawCardStill();
      } else {
        wake();
      }
    };
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.attributeName === "data-reduce-motion") onMotionChange();
        if (m.attributeName === "data-theme" && cardWorld) {
          if (reduced() || !cardVisible) drawCardStill();
          else wake();
        }
      }
    }).observe(root, { attributes: true, attributeFilter: ["data-reduce-motion", "data-theme"] });
    if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);

    window.DD_WEATHER_FX = {
      setSky,
      preview,
      play,
      stop,
      classify,
      isPlaying: () => Boolean(scene),
      /* Older entry point: with sound = a played scene, without = a preview */
      triggerFromDay: (day, city, withSound = true) => (withSound ? play(day, city) : preview(day)),
      thunderNow: () => play({ day: "Now", condition: "Thunderstorm", wind: "20 Km/h" }),
      playSun: () => play({ day: "Thu", icon: "sun", condition: "Mostly sunny", wind: "5 Km/h" }),
      playWind: () => play({ day: "Sat", icon: "cloud", condition: "Overcast breeze", wind: "18 Km/h" }),
      playRain: () => play({ day: "Fri", icon: "rain", condition: "Heavy rain", wind: "12 Km/h" })
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
