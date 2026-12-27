/* ==========================================================================
   Daily Dose — Climate page 3D models (js/climate-3d.js), three.js
   Registers five models with the Science tab's 3D engine (js/science-3d.js)
   and mounts them in the "Learn the climate" section that
   js/climate-lab.js builds:
     cl-earth       3D Earth with live weather for Indian cities
     cl-monsoon     How the monsoon arrives, spreads, retreats (7 steps)
     cl-cyclone     How a cyclone forms and makes landfall (7 steps)
     cl-greenhouse  Greenhouse effect with a CO₂ slider
     cl-india       India's climate map: mountains, rain and rain shadow
   Maps are drawn on a canvas and laid on the models; outlines are
   simplified for teaching, not survey-accurate.
   ========================================================================== */
import { register, mountAll, refresh, helpers } from "./science-3d.js?v=20261228cl";

const { labelSprite, focusParts, starfield, glow, std, ball } = helpers;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const DEG = Math.PI / 180;

/* ---------------- Map data (lon, lat), simplified ---------------- */
const INDIA = [[68.2, 23.7], [68.8, 22.3], [70.2, 20.8], [72.6, 21.1], [72.8, 19.0], [73.4, 16.5], [74.1, 14.8], [74.8, 12.9], [75.8, 11.2], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9], [79.3, 10.3], [79.9, 10.3], [79.8, 11.8], [80.3, 13.1], [80.2, 15.5], [81.0, 16.3], [82.3, 17.0], [84.1, 18.3], [85.3, 19.7], [86.9, 20.6], [87.5, 21.6], [88.6, 21.8], [89.0, 22.0], [88.9, 24.0], [88.1, 24.6], [88.5, 25.5], [89.8, 25.9], [90.5, 25.2], [92.0, 25.1], [92.2, 24.2], [91.9, 23.2], [92.6, 22.0], [93.3, 23.9], [94.2, 24.0], [94.7, 25.6], [95.3, 26.6], [96.1, 27.3], [97.3, 27.9], [96.2, 29.0], [94.8, 29.3], [92.5, 27.9], [91.6, 27.0], [89.9, 26.8], [88.8, 27.3], [88.2, 27.9], [88.0, 26.4], [86.5, 26.5], [84.1, 27.5], [82.0, 27.9], [80.2, 28.8], [79.2, 30.4], [78.4, 31.5], [78.7, 32.6], [79.4, 32.9], [78.2, 34.6], [77.8, 35.5], [76.0, 35.8], [74.4, 35.0], [73.9, 34.2], [74.0, 33.2], [74.6, 32.7], [75.3, 32.2], [74.6, 31.0], [73.9, 30.2], [73.3, 29.4], [72.4, 28.6], [71.1, 27.9], [70.2, 27.6], [69.5, 26.7], [70.1, 26.0], [70.9, 25.2], [70.0, 24.4], [68.8, 24.3]];
const LANKA = [[79.9, 9.8], [80.6, 9.6], [81.9, 7.5], [81.6, 6.4], [80.6, 5.9], [80.0, 6.8]];
const WORLD = [
  /* Africa */ [[-17, 21], [-16, 12], [-8, 4], [9, 4], [9, -1], [13, -12], [12, -17], [18, -34], [26, -34], [33, -26], [40, -15], [40, -3], [51, 11], [43, 12], [36, 22], [33, 31], [10, 37], [-6, 36], [-10, 30]],
  /* Eurasia */ [[-9, 43], [-9, 38], [0, 38], [3, 43], [13, 45], [19, 40], [26, 40], [36, 36], [35, 32], [43, 13], [52, 15], [57, 23], [56, 26], [50, 30], [57, 25], [66, 25], [68, 24], [72, 21], [73, 17], [77, 8], [80, 13], [87, 21], [92, 22], [98, 16], [100, 13], [103, 1], [104, 10], [109, 12], [106, 20], [110, 21], [117, 24], [122, 30], [121, 40], [129, 35], [130, 43], [141, 46], [143, 52], [156, 58], [170, 62], [180, 66], [180, 72], [140, 73], [110, 77], [80, 73], [60, 70], [40, 68], [30, 70], [15, 68], [5, 62], [10, 58], [-5, 58], [-5, 50], [-2, 47]],
  /* North America */ [[-168, 66], [-160, 59], [-140, 60], [-130, 55], [-124, 48], [-124, 40], [-117, 32], [-110, 23], [-105, 20], [-95, 16], [-88, 15], [-83, 9], [-77, 8], [-81, 25], [-80, 32], [-75, 36], [-70, 42], [-66, 45], [-60, 47], [-56, 52], [-62, 58], [-78, 62], [-90, 68], [-110, 70], [-130, 70], [-150, 71], [-165, 69]],
  /* South America */ [[-77, 8], [-72, 12], [-62, 11], [-50, 0], [-35, -6], [-39, -14], [-48, -26], [-58, -38], [-66, -46], [-70, -55], [-75, -48], [-73, -36], [-71, -18], [-80, -6], [-80, 1]],
  /* Australia */ [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [117, -35], [115, -33]],
  /* Greenland */ [[-73, 78], [-45, 82], [-20, 82], [-20, 70], [-43, 60], [-55, 65]],
  /* Madagascar */ [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  /* Borneo */ [[109, 1], [117, 7], [119, 0], [116, -4], [110, -3]],
  /* Sumatra */ [[95, 5], [98, 4], [106, -6], [102, -4]],
  /* Japan */ [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 40], [135, 35]],
  /* Britain */ [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-4, 54]],
  /* Sri Lanka */ LANKA
];

/* Lat/lon → point on a sphere matching three's SphereGeometry UVs */
const onSphere = (T, lat, lon, r) => {
  const phi = ((lon + 180) / 360) * Math.PI * 2;
  const th = ((90 - lat) / 180) * Math.PI;
  return new T.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
};

const canvasTex = (T, c) => {
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

/* World map texture for the globe (equirectangular) */
function worldTexture(T) {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const sea = g.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, "#1e3a8a"); sea.addColorStop(0.5, "#1d4ed8"); sea.addColorStop(1, "#1e3a8a");
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  const px = ([lon, lat]) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
  WORLD.forEach((poly) => {
    g.beginPath();
    poly.forEach((p, i) => { const [x, y] = px(p); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath();
    const land = g.createLinearGradient(0, 0, 0, H);
    land.addColorStop(0.1, "#e2e8f0"); land.addColorStop(0.22, "#4d7c0f"); land.addColorStop(0.42, "#a16207");
    land.addColorStop(0.5, "#15803d"); land.addColorStop(0.62, "#a16207"); land.addColorStop(0.8, "#4d7c0f"); land.addColorStop(0.9, "#e2e8f0");
    g.fillStyle = land; g.fill();
    g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,0.35)"; g.stroke();
  });
  /* India drawn on top in a warmer tone so it is easy to find */
  g.beginPath();
  INDIA.forEach((p, i) => { const [x, y] = px(p); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.closePath();
  g.fillStyle = "#ca8a04"; g.fill();
  g.lineWidth = 3; g.strokeStyle = "#fde68a"; g.stroke();
  /* Polar ice */
  g.fillStyle = "#f1f5f9";
  g.fillRect(0, H * 0.93, W, H * 0.07);
  g.fillRect(0, 0, W, H * 0.03);
  return canvasTex(T, c);
}

/* Soft cloud texture: white blobs on transparent */
function cloudTexture(T) {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = H * (0.12 + rnd() * 0.76), r = 8 + rnd() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  return canvasTex(T, c);
}

/* India map on a flat board. Returns the board group and a lon/lat → x,z helper */
function indiaBoard(T, { BW = 6.4, lonMin = 62, lonMax = 100, latMin = 2, latMax = 38, paint } = {}) {
  const BD = BW * ((latMax - latMin) / (lonMax - lonMin));
  const W = 1536, H = Math.round(W * (BD / BW));
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const px = ([lon, lat]) => [((lon - lonMin) / (lonMax - lonMin)) * W, ((latMax - lat) / (latMax - latMin)) * H];
  const sea = g.createLinearGradient(0, H, 0, 0);
  sea.addColorStop(0, "#1e3a8a"); sea.addColorStop(1, "#2563eb");
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  const path = (poly) => { g.beginPath(); poly.forEach((p, i) => { const [x, y] = px(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  /* Neighbouring land, dimmed */
  g.fillStyle = "#3f4a5c";
  WORLD.slice(0, 2).forEach((p) => { path(p); g.fill(); });
  path(INDIA); g.fillStyle = "#65a30d"; g.fill();
  path(LANKA); g.fillStyle = "#65a30d"; g.fill();
  if (paint) {
    g.save(); path(INDIA); g.clip();
    paint(g, px, W, H);
    g.restore();
  }
  path(INDIA); g.lineWidth = 4; g.strokeStyle = "#fef3c7"; g.stroke();
  const tex = canvasTex(T, c);
  const side = std(T, 0x1e293b, { roughness: 0.8 });
  const top = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0 });
  const board = new T.Mesh(new T.BoxGeometry(BW, 0.12, BD), [side, side, top, side, side, side]);
  board.position.y = -0.06;
  const xz = (lon, lat) => [((lon - lonMin) / (lonMax - lonMin) - 0.5) * BW, ((latMax - lat) / (latMax - latMin) - 0.5) * BD];
  return { board, xz, BW, BD };
}

/* Relief colours used by the India climate map */
function paintRelief(g, px, W, H) {
  const blob = (lon, lat, rx, ry, color) => {
    const [x, y] = px([lon, lat]);
    const sx = (rx / 38) * W, sy = (ry / 36) * H;
    const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(sx, sy));
    gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.save(); g.translate(x, y); g.scale(sx / Math.max(sx, sy), sy / Math.max(sx, sy)); g.translate(-x, -y);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(sx, sy), 0, Math.PI * 2); g.fill(); g.restore();
  };
  blob(77, 22, 9, 7, "rgba(180,130,60,0.65)");     /* Deccan plateau */
  blob(71.5, 27, 4.5, 4, "rgba(234,200,120,0.95)"); /* Thar */
  blob(83, 26, 9, 2.6, "rgba(34,160,60,0.75)");     /* Ganga plain */
  blob(92.5, 26, 3.5, 2.5, "rgba(20,120,60,0.9)");  /* North-east */
  blob(75, 13, 1.2, 6, "rgba(20,110,50,0.9)");      /* Western Ghats */
  blob(79, 33.5, 5, 2.5, "rgba(200,200,210,0.9)");  /* Himalaya snow */
}

/* A moving arrow head that rides along a curve */
function flowAlong(T, curves, color, n = 6, size = 0.09) {
  const grp = new T.Group();
  const mat = std(T, color, { emissive: new T.Color(color), emissiveIntensity: 0.5, roughness: 0.4 });
  const heads = [];
  curves.forEach((curve, ci) => {
    const line = new T.Mesh(new T.TubeGeometry(curve, 48, 0.018, 6, false), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.45 }));
    grp.add(line);
    for (let i = 0; i < n; i++) {
      const h = new T.Mesh(new T.ConeGeometry(size, size * 2.4, 10), mat);
      grp.add(h);
      heads.push({ h, curve, off: i / n + ci * 0.13 });
    }
  });
  const up = new T.Vector3(0, 1, 0);
  const place = (time) => {
    heads.forEach(({ h, curve, off }) => {
      const u = (off + time * 0.00012) % 1;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u);
      h.position.copy(p);
      h.quaternion.setFromUnitVectors(up, t);
    });
  };
  place(0);
  return { grp, place };
}

/* ======================================================================
   1. 3D Earth with live weather
   ====================================================================== */
const CITIES = [
  { key: "chennai", label: "Chennai", lat: 13.08, lon: 80.27, color: "#f97316", text: "Tropical wet and dry. Hot all year, with most rain from the northeast monsoon in October–December, unlike most of India." },
  { key: "mumbai", label: "Mumbai", lat: 19.08, lon: 72.88, color: "#0ea5e9", text: "Tropical monsoon. Very heavy rain from June to September as the Arabian Sea branch hits the coast; dry the rest of the year." },
  { key: "delhi", label: "Delhi", lat: 28.61, lon: 77.21, color: "#eab308", text: "Far from the sea, so it swings between very hot summers (dry 'loo' winds) and cold winters with fog. Rain mainly in July–September." },
  { key: "kolkata", label: "Kolkata", lat: 22.57, lon: 88.36, color: "#22c55e", text: "Humid, with heavy monsoon rain from the Bay of Bengal branch, and a risk of cyclones in May and October–November." },
  { key: "bengaluru", label: "Bengaluru", lat: 12.97, lon: 77.59, color: "#a855f7", text: "On the Deccan plateau at about 900 m, so it stays milder than coastal cities at the same latitude." },
  { key: "guwahati", label: "Guwahati", lat: 26.14, lon: 91.74, color: "#14b8a6", text: "Humid subtropical, with long, heavy monsoons. The Brahmaputra often floods the plains around it." },
  { key: "jaisalmer", label: "Jaisalmer", lat: 26.92, lon: 70.91, color: "#d97706", text: "Hot desert in the Thar. Only about 200 mm of rain a year; very hot days and cool nights." },
  { key: "leh", label: "Leh", lat: 34.15, lon: 77.58, color: "#64748b", text: "Cold desert at about 3,500 m in Ladakh. The Himalaya blocks the monsoon, so it is dry, with freezing winters." }
];
const LIVE = { state: "idle", data: {}, at: "" };
const WMO = (code) => {
  if (code === 0) return ["Clear", "☀️"];
  if (code <= 2) return ["Partly cloudy", "⛅"];
  if (code === 3) return ["Overcast", "☁️"];
  if (code === 45 || code === 48) return ["Fog", "🌫️"];
  if (code >= 51 && code <= 67) return ["Rain", "🌧️"];
  if (code >= 71 && code <= 77) return ["Snow", "🌨️"];
  if (code >= 80 && code <= 82) return ["Showers", "🌦️"];
  if (code >= 95) return ["Thunderstorm", "⛈️"];
  return ["Cloudy", "☁️"];
};
const tempColor = (t) => {
  const k = Math.max(0, Math.min(1, (t - 5) / 35));
  const a = [56, 189, 248], b = [250, 204, 21], c = [239, 68, 68];
  const mix = k < 0.5 ? a.map((v, i) => v + (b[i] - v) * (k / 0.5)) : b.map((v, i) => v + (c[i] - v) * ((k - 0.5) / 0.5));
  return `rgb(${mix.map(Math.round).join(",")})`;
};
const liveLine = (key) => {
  const d = LIVE.data[key];
  if (!d) return LIVE.state === "error" ? "" : "";
  const [sky] = WMO(d.code);
  return ` Live now: ${Math.round(d.t)}°C, ${sky.toLowerCase()}, humidity ${d.rh}%, wind ${Math.round(d.wind)} km/h.`;
};
function liveTable() {
  if (LIVE.state === "error") return '<p class="cl-muted">Live weather couldn\'t load right now. The city notes still work.</p>';
  if (LIVE.state !== "ok") return '<p class="cl-muted" role="status">Loading live weather for 8 cities…</p>';
  return `<div class="cl-live"><p class="cl-live__head">Live now · Open-Meteo · ${esc(LIVE.at)}</p>${CITIES.map((c, i) => {
    const d = LIVE.data[c.key];
    if (!d) return "";
    const [sky, icon] = WMO(d.code);
    return `<button type="button" class="cl-live__row" data-3d-part="${i}" style="--t:${tempColor(d.t)}"><span class="cl-live__dot" aria-hidden="true"></span><span class="cl-live__city">${esc(c.label)}</span><span class="cl-live__t">${Math.round(d.t)}°C</span><span class="cl-live__sky"><span aria-hidden="true">${icon}</span> ${esc(sky)}</span></button>`;
  }).join("")}</div>`;
}
async function loadLive(onDone) {
  if (LIVE.state === "loading") return;
  LIVE.state = "loading";
  try {
    const q = `latitude=${CITIES.map((c) => c.lat).join(",")}&longitude=${CITIES.map((c) => c.lon).join(",")}`;
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`);
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    const arr = Array.isArray(j) ? j : [j];
    arr.forEach((x, i) => {
      const cur = x.current;
      if (cur && CITIES[i]) LIVE.data[CITIES[i].key] = { t: cur.temperature_2m, rh: cur.relative_humidity_2m, code: cur.weather_code, wind: cur.wind_speed_10m };
    });
    LIVE.state = "ok";
    LIVE.at = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (_) {
    LIVE.state = "error";
  }
  onDone();
}

register("cl-earth", {
  subject: "climate",
  cam: [0, 0.9, 5.6],
  target: [0, 0, 0],
  parts: () => CITIES.map((c) => ({ key: c.key, label: c.label, color: c.color, text: c.text + liveLine(c.key) })),
  info: () => liveTable(),
  build(ctx) {
    const { T, scene, root } = ctx;
    starfield(T, scene, 260, 34);
    const R = 1.6;
    const tilt = new T.Group();
    tilt.rotation.x = 0.28;
    scene.add(tilt);
    const spin = new T.Group();
    tilt.add(spin);
    spin.add(new T.Mesh(new T.SphereGeometry(R, 64, 40), new T.MeshStandardMaterial({ map: worldTexture(T), roughness: 0.75, metalness: 0 })));
    const clouds = new T.Mesh(new T.SphereGeometry(R * 1.025, 48, 32), new T.MeshStandardMaterial({ map: cloudTexture(T), transparent: true, depthWrite: false, roughness: 1 }));
    spin.add(clouds);
    const halo = glow(T, "#60a5fa", R * 3.1);
    halo.material.opacity = 0.35;
    scene.add(halo);
    const pins = CITIES.map((c, i) => {
      const g = new T.Group();
      const base = onSphere(T, c.lat, c.lon, R);
      const up = base.clone().normalize();
      const head = ball(T, 0.055, std(T, 0xffffff, { emissive: new T.Color(c.color), emissiveIntensity: 0.6 }), 14);
      head.position.copy(up.clone().multiplyScalar(R + 0.13));
      const stick = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.13, 6), std(T, 0xe2e8f0));
      stick.position.copy(up.clone().multiplyScalar(R + 0.065));
      stick.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), up);
      g.add(head, stick);
      g.userData.part = i;
      head.userData.part = i;
      spin.add(g);
      const label = labelSprite(T, c.label, c.color, 0.11);
      label.position.copy(up.clone().multiplyScalar(R + 0.33));
      label.visible = false;
      spin.add(label);
      ctx.labels.push(label);
      return { head, label, up };
    });
    const paintPins = () => {
      CITIES.forEach((c, i) => {
        const d = LIVE.data[c.key];
        const col = new T.Color(d ? tempColor(d.t) : c.color);
        pins[i].head.material.color = col;
        pins[i].head.material.emissive = col;
      });
      ctx.dirty();
    };
    loadLive(() => {
      const box = root.querySelector(".sci3d__info");
      if (box) box.innerHTML = liveTable();
      paintPins();
    });
    /* Turn so the chosen city faces the camera */
    let want = null;
    let auto = true;
    const aim = (i) => {
      const p = pins[i].up;
      want = { y: -Math.atan2(p.x, p.z), x: 0.28 + Math.asin(p.y) * 0.9 };
    };
    aim(0);
    spin.rotation.y = want.y;
    tilt.rotation.x = want.x;
    want = null;
    let last = 0;
    return {
      select(i) {
        pins.forEach((p, k) => { p.label.visible = k === i; p.head.scale.setScalar(k === i ? 1.8 : 1); });
        if (i >= 0) { aim(i); auto = false; }
        ctx.dirty();
      },
      tick(time) {
        const dt = Math.min(50, time - (last || time));
        last = time;
        let moving = false;
        if (want) {
          const dy = ((want.y - spin.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          spin.rotation.y += dy * 0.08;
          tilt.rotation.x += (want.x - tilt.rotation.x) * 0.08;
          if (Math.abs(dy) < 0.002 && Math.abs(want.x - tilt.rotation.x) < 0.002) want = null;
          moving = true;
        } else if (auto && !reduced) {
          spin.rotation.y += dt * 0.00006;
          moving = true;
        }
        if (!reduced) { clouds.rotation.y += dt * 0.00002; moving = true; }
        return moving;
      }
    };
  }
});

/* ======================================================================
   2. Monsoon
   ====================================================================== */
const MONSOON = [
  { label: "April–May: land heats up", color: "#dc2626", text: "In summer the land, especially north-west India, heats up much faster than the sea. Hot air rises, making a low-pressure area (L) over the land, while the cooler Indian Ocean has higher pressure (H)." },
  { label: "The rain belt moves north", color: "#ea580c", text: "The Inter-Tropical Convergence Zone (ITCZ), a belt of low pressure near the equator, shifts north over the Ganga plain and becomes the 'monsoon trough'. South-east trade winds cross the equator and the Earth's spin (Coriolis force) turns them into south-west winds." },
  { label: "Onset over Kerala (about 1 June)", color: "#0284c7", text: "The moist south-west winds reach Kerala first. The India Meteorological Department (IMD) treats 1 June as the normal onset date over Kerala; in any year it can be a week early or late." },
  { label: "Two branches", color: "#2563eb", text: "The Arabian Sea branch hits the Western Ghats and pours rain on the west coast. The Bay of Bengal branch heads to north-east India, then turns west along the Himalaya over the Ganga plain, getting drier as it goes." },
  { label: "All of India (about 8 July)", color: "#4f46e5", text: "By the normal date of about 8 July the monsoon covers the whole country. June to September brings roughly three-quarters of India's yearly rain, which matters hugely for kharif crops." },
  { label: "Retreat (from mid-September)", color: "#a16207", text: "As the land cools, the low-pressure trough weakens and moves south. The monsoon starts withdrawing from north-west India around 17 September (normal date). Clear skies and humid heat give the 'October heat'." },
  { label: "Northeast monsoon (October–December)", color: "#7c3aed", text: "Winds reverse and blow from the north-east. Crossing the Bay of Bengal they pick up moisture and rain on Tamil Nadu, south Andhra Pradesh and Kerala. Tamil Nadu gets nearly half of its yearly rain in this season, plus cyclones from the Bay." }
];

register("cl-monsoon", {
  subject: "climate",
  steps: true,
  cam: [0, 6.4, 5.4],
  target: [0, 0, 0.3],
  parts: MONSOON,
  build(ctx) {
    const { T, scene } = ctx;
    scene.background = new T.Color(0x0b1026);
    const { board, xz } = indiaBoard(T, { paint: paintRelief });
    scene.add(board);
    const at = (lon, lat, y = 0.25) => { const [x, z] = xz(lon, lat); return new T.Vector3(x, y, z); };
    const curve = (pts, y = 0.28) => new T.CatmullRomCurve3(pts.map(([lo, la]) => at(lo, la, y)));
    /* Pressure labels */
    const L = labelSprite(T, "L  low pressure", "#dc2626", 0.17); L.position.copy(at(73, 28.5, 0.8)); scene.add(L); ctx.labels.push(L);
    const Hs = labelSprite(T, "H  high pressure", "#2563eb", 0.17); Hs.position.copy(at(78, 5, 0.8)); scene.add(Hs); ctx.labels.push(Hs);
    const heat = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 0.04, 40), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.35, depthWrite: false }));
    heat.position.copy(at(74, 27, 0.03)); heat.scale.z = 0.7; scene.add(heat);
    /* ITCZ / monsoon trough line */
    const trough = new T.Mesh(new T.TubeGeometry(curve([[64, 24], [74, 26], [84, 25.5], [92, 26]], 0.06), 40, 0.03, 6, false), new T.MeshBasicMaterial({ color: 0xfbbf24 }));
    scene.add(trough);
    /* Wind flows */
    const sw = flowAlong(T, [curve([[60, 3], [66, 8], [72, 12], [75.5, 13]]), curve([[62, 6], [67, 12], [71, 17], [73.5, 19.5]]), curve([[64, 4], [70, 8], [74.5, 9.5], [77, 10]])], 0x38bdf8, 5);
    const bay = flowAlong(T, [curve([[80, 3], [85, 10], [89, 18], [91, 24], [90, 26.5], [84, 27], [77, 29]])], 0x60a5fa, 9);
    const ne = flowAlong(T, [curve([[94, 24], [90, 18], [85, 14], [80.5, 12]]), curve([[96, 20], [90, 14], [84, 11], [80, 10]])], 0xc4b5fd, 6);
    scene.add(sw.grp, bay.grp, ne.grp);
    /* Rain clouds over regions */
    const cloudMat = std(T, 0xf8fafc, { roughness: 0.9, transparent: true, opacity: 0.95 });
    const cloudAt = (lon, lat, n = 5) => {
      const g = new T.Group();
      for (let i = 0; i < n; i++) {
        const b = ball(T, 0.12 + (i % 3) * 0.04, cloudMat, 12);
        b.position.set((i - n / 2) * 0.12, 0.55 + (i % 2) * 0.06, ((i * 37) % 5) * 0.03);
        g.add(b);
      }
      g.position.copy(at(lon, lat, 0));
      scene.add(g);
      return g;
    };
    const C = {
      kerala: cloudAt(76.3, 10), westcoast: cloudAt(73.5, 17), ne: cloudAt(92, 25.8), ganga: cloudAt(84, 25.8), delhi: cloudAt(77, 28.6), central: cloudAt(79, 22), tn: cloudAt(79.6, 11.5), ap: cloudAt(80.4, 14.5)
    };
    /* Onset / withdrawal line */
    const onset = new T.Mesh(new T.TubeGeometry(curve([[66, 0], [72, 0], [80, 0], [90, 0]], 0.05), 30, 0.025, 6, false), new T.MeshBasicMaterial({ color: 0x22d3ee }));
    scene.add(onset);
    const setOnset = (lat, color) => {
      onset.visible = lat != null;
      if (lat == null) return;
      onset.geometry.dispose();
      onset.geometry = new T.TubeGeometry(curve([[66, lat - 1.5], [72, lat - 0.5], [80, lat], [88, lat + 1], [94, lat + 1.5]], 0.07), 30, 0.025, 6, false);
      onset.material.color = new T.Color(color);
    };
    const show = { L: [0, 1], H: [0, 1], heat: [0], trough: [1, 2, 3, 4], sw: [1, 2, 3, 4], bay: [3, 4], ne: [6] };
    const clouds = { kerala: [2, 3, 4], westcoast: [3, 4], ne: [3, 4], ganga: [4], delhi: [4], central: [4], tn: [6], ap: [6] };
    let step = 0;
    return {
      select(i) {
        step = Math.max(0, i);
        L.visible = show.L.includes(step); Hs.visible = show.H.includes(step);
        heat.visible = show.heat.includes(step);
        trough.visible = show.trough.includes(step);
        sw.grp.visible = show.sw.includes(step); bay.grp.visible = show.bay.includes(step); ne.grp.visible = show.ne.includes(step);
        Object.entries(clouds).forEach(([k, s]) => { C[k].visible = s.includes(step); });
        setOnset(step === 2 ? 9.5 : step === 5 ? 27 : null, step === 5 ? "#f59e0b" : "#22d3ee");
        ctx.dirty();
      },
      tick(time) {
        if (reduced) return false;
        sw.place(time); bay.place(time); ne.place(time);
        Object.values(C).forEach((g, k) => { if (g.visible) g.position.y = Math.sin(time * 0.0012 + k) * 0.03; });
        heat.material.opacity = 0.25 + Math.sin(time * 0.003) * 0.1;
        return true;
      }
    };
  }
});

/* ======================================================================
   3. Cyclone
   ====================================================================== */
const CYCLONE = [
  { label: "Warm ocean (26.5°C or more)", color: "#ea580c", text: "Cyclones need sea water warmer than about 26.5°C down to tens of metres. The Bay of Bengal gets more cyclones than the Arabian Sea because it is warmer, gets more moisture and also receives leftover storms from the Pacific." },
  { label: "Air rises, pressure falls", color: "#f59e0b", text: "Warm, moist air rises. As water vapour condenses into cloud it releases heat, which makes the air rise faster and lowers the pressure at the sea surface, pulling in more air." },
  { label: "Coriolis makes it spin", color: "#0ea5e9", text: "The Earth's rotation (Coriolis force) turns the inflowing winds, so in the northern hemisphere cyclones spin anticlockwise. Near the equator this force is almost zero, which is why cyclones rarely form within about 5° of it." },
  { label: "The eye", color: "#22c55e", text: "A calm, often clear centre where air sinks. It has the lowest pressure and is usually a few tens of kilometres across. Weather can go quiet here before the other side of the storm arrives." },
  { label: "The eyewall", color: "#dc2626", text: "A ring of the tallest clouds around the eye, with the strongest winds and heaviest rain. IMD calls a storm with winds of 222 km/h or more a 'super cyclonic storm'." },
  { label: "Rain bands", color: "#6366f1", text: "Spiral arms of cloud that wind in towards the centre, bringing bursts of heavy rain and gusty wind hundreds of kilometres from the eye." },
  { label: "Landfall and storm surge", color: "#7c3aed", text: "Over land the storm loses its warm-water fuel and weakens, but wind pushes sea water onto the coast as a storm surge, often the deadliest part. Early warnings and evacuation (as in Odisha) have saved many lives." }
];

register("cl-cyclone", {
  subject: "climate",
  steps: true,
  cam: [0, 4.2, 7.2],
  target: [0, 0.6, 0],
  parts: CYCLONE,
  build(ctx) {
    const { T, scene } = ctx;
    scene.background = new T.Color(0x0b1026);
    const sea = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 0.1, 64), std(T, 0x1d4ed8, { roughness: 0.25, metalness: 0.1 }));
    sea.position.y = -0.05; scene.add(sea);
    const warm = new T.Mesh(new T.CylinderGeometry(3.2, 3.2, 0.02, 48), new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.0, depthWrite: false }));
    warm.position.y = 0.02; scene.add(warm);
    const coast = new T.Mesh(new T.BoxGeometry(2.4, 0.35, 6), std(T, 0x4d7c0f, { roughness: 0.9 }));
    coast.position.set(4.6, 0.12, 0); scene.add(coast);
    const surge = new T.Mesh(new T.SphereGeometry(1, 32, 16), std(T, 0x3b82f6, { transparent: true, opacity: 0.8, roughness: 0.2 }));
    surge.scale.set(0.5, 0.01, 2.4); surge.position.set(3.35, 0, 0); scene.add(surge);
    /* Storm: puffs of cloud in spiral bands plus an eyewall */
    const storm = new T.Group();
    scene.add(storm);
    const N = 760;
    const inst = new T.InstancedMesh(new T.SphereGeometry(0.17, 8, 6), std(T, 0xf1f5f9, { roughness: 0.95, transparent: true, opacity: 0.92 }), N);
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
    storm.add(inst);
    const base = [];
    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      let r, a, y, s, kind;
      if (i < 220) { kind = "wall"; r = 0.55 + rnd() * 0.22; a = rnd() * Math.PI * 2; y = 0.15 + rnd() * 1.6; s = 0.9 + rnd() * 0.6; }
      else if (i < 300) { kind = "top"; r = 0.8 + rnd() * 2.6; a = rnd() * Math.PI * 2; y = 1.55 + rnd() * 0.25; s = 0.8 + rnd() * 0.5; }
      else { kind = "band"; const arm = i % 4; r = 0.85 + rnd() * 3.0; a = arm * (Math.PI / 2) - r * 1.25 + (rnd() - 0.5) * 0.45; y = 0.25 + rnd() * 0.65 * (1.2 - r / 4); s = 0.6 + rnd() * 0.7; }
      base.push({ r, a, y, s, kind });
    }
    const m4 = new T.Matrix4();
    let cut = false;
    const writeInst = () => {
      base.forEach((b, i) => {
        const x = Math.cos(b.a) * b.r, z = Math.sin(b.a) * b.r;
        const hide = cut && z > 0 && b.kind !== "band";
        const k = hide ? 0.0001 : b.s;
        m4.makeScale(k, k * 0.8, k).setPosition(x, b.y, z);
        inst.setMatrixAt(i, m4);
      });
      inst.instanceMatrix.needsUpdate = true;
    };
    writeInst();
    /* Air flows */
    const spiralIn = new T.CatmullRomCurve3(Array.from({ length: 12 }, (_, k) => { const r = 3.6 - k * 0.27; const a = k * 0.55; return new T.Vector3(Math.cos(a) * r, 0.12, -Math.sin(a) * r); }));
    const up = new T.CatmullRomCurve3([new T.Vector3(0.68, 0.2, 0), new T.Vector3(0.7, 0.9, 0), new T.Vector3(0.72, 1.7, 0)]);
    const down = new T.CatmullRomCurve3([new T.Vector3(0, 1.7, 0), new T.Vector3(0, 0.9, 0), new T.Vector3(0, 0.15, 0)]);
    const inflow = flowAlong(T, [spiralIn], 0x38bdf8, 8, 0.08);
    const rise = flowAlong(T, [up], 0xf59e0b, 4, 0.08);
    const sink = flowAlong(T, [down], 0x22c55e, 4, 0.07);
    storm.add(inflow.grp, rise.grp, sink.grp);
    const eyeLbl = labelSprite(T, "Eye", "#22c55e", 0.12); eyeLbl.position.set(0, 2.1, 0); storm.add(eyeLbl); ctx.labels.push(eyeLbl);
    const spinLbl = labelSprite(T, "Anticlockwise (northern hemisphere)", "#0ea5e9", 0.12); spinLbl.position.set(0, 2.5, -1.2); scene.add(spinLbl); ctx.labels.push(spinLbl);
    let step = 0;
    let last = 0;
    return {
      select(i) {
        step = Math.max(0, i);
        warm.material.opacity = step === 0 ? 0.45 : 0.12;
        inst.visible = step >= 1;
        inst.material.opacity = step === 1 ? 0.45 : 0.92;
        inflow.grp.visible = step >= 1 && step <= 2;
        rise.grp.visible = step === 1 || step === 4;
        sink.grp.visible = step === 3;
        eyeLbl.visible = step === 3;
        spinLbl.visible = step === 2;
        const wantCut = step === 3 || step === 4;
        if (wantCut !== cut) { cut = wantCut; writeInst(); }
        if (step < 6) { storm.position.x = 0; surge.scale.y = 0.01; }
        ctx.dirty();
      },
      tick(time) {
        const dt = Math.min(50, time - (last || time));
        last = time;
        if (reduced) return false;
        storm.rotation.y += dt * (step >= 2 ? 0.0009 : 0.0003);
        inflow.place(time); rise.place(time); sink.place(time);
        if (step === 6) {
          storm.position.x += (2.9 - storm.position.x) * 0.01;
          surge.scale.y += (0.32 - surge.scale.y) * 0.02;
          inst.material.opacity = Math.max(0.35, 0.92 - (storm.position.x / 2.9) * 0.55);
        }
        return true;
      }
    };
  }
});

/* ======================================================================
   4. Greenhouse effect
   ====================================================================== */
const GREEN = [
  { label: "Sunlight comes in", color: "#eab308", text: "Most sunlight is visible light, which passes through the air easily and reaches the ground." },
  { label: "About 30% is reflected", color: "#e2e8f0", text: "Clouds, ice, snow and bright surfaces bounce about 30% of sunlight straight back to space. This share is called albedo; melting ice lowers it, so Earth absorbs more." },
  { label: "The ground warms and glows infrared", color: "#ef4444", text: "The rest warms the land and sea, which then give off heat as infrared radiation that we can't see." },
  { label: "Greenhouse gases trap heat", color: "#f97316", text: "Water vapour, carbon dioxide (CO₂), methane and nitrous oxide absorb infrared and send part of it back down, warming the lower air. Nitrogen and oxygen, most of the air, don't do this." },
  { label: "The natural greenhouse effect", color: "#22c55e", text: "Without any greenhouse gases Earth's average temperature would be about −18°C instead of about +15°C. The natural effect makes life possible." },
  { label: "The enhanced greenhouse effect", color: "#dc2626", text: "Burning coal, oil and gas and cutting forests has raised CO₂ from about 280 ppm before 1850 to about 420 ppm today. More CO₂ traps more heat. Move the slider to see what changes." }
];
const warmingFor = (ppm) => 3 * Math.log2(ppm / 280);

register("cl-greenhouse", {
  subject: "climate",
  cam: [0, 2.2, 8.4],
  target: [0, 1.4, 0],
  state: { ppm: 420 },
  fmt: { ppm: (v) => `${v} ppm` },
  parts: GREEN,
  controls: (s) => `<label class="sci-range">CO₂ in the air <output>${s.ppm} ppm</output><input aria-label="Carbon dioxide in parts per million" type="range" min="280" max="1000" step="10" value="${s.ppm}" data-c="ppm" /></label>
    <div class="sci-controls" role="group" aria-label="Presets"><button type="button" class="sci-btn sci-btn--ghost" data-c="ppm" data-v="280">1850 · 280</button><button type="button" class="sci-btn sci-btn--ghost" data-c="ppm" data-v="420">Today · ~420</button><button type="button" class="sci-btn sci-btn--ghost" data-c="ppm" data-v="560">Double · 560</button></div>`,
  info: (s) => {
    const w = warmingFor(s.ppm);
    return `<p class="cl-gh"><span class="cl-gh__big">${w >= 0 ? "+" : ""}${w.toFixed(1)}°C</span> long-run warming over 1850 for <strong>${s.ppm} ppm</strong> of CO₂</p>
      <p class="cl-muted">Teaching estimate using a climate sensitivity of about 3°C per doubling of CO₂ (the IPCC's best estimate). Real warming also depends on other gases, dust and smoke, and takes decades to fully appear. Today's warming is already about 1.2–1.5°C.</p>`;
  },
  onControl: (s, name, value) => ({ ...s, [name]: Number(value) }),
  build(ctx, state) {
    const { T, scene } = ctx;
    let s = state;
    scene.background = new T.Color(0x0b1026);
    starfield(T, scene, 160, 30);
    const items = [];
    const add = (mesh, part, base = 1) => { scene.add(mesh); items.push({ mesh, part, base }); mesh.userData.part = part; return mesh; };
    const groundMat = std(T, 0x4d7c0f, { roughness: 0.9 });
    const ground = add(new T.Mesh(new T.BoxGeometry(9, 0.5, 3), groundMat), 2);
    ground.position.y = -0.25;
    const sea = add(new T.Mesh(new T.BoxGeometry(3, 0.52, 3.02), std(T, 0x1d4ed8, { roughness: 0.3 })), 2);
    sea.position.set(3.2, -0.24, 0);
    const ice = add(new T.Mesh(new T.BoxGeometry(1.6, 0.3, 1.6), std(T, 0xf8fafc, { roughness: 0.4 })), 1);
    ice.position.set(-3.3, 0.12, 0.2);
    const air = add(new T.Mesh(new T.BoxGeometry(9, 1.6, 3), new T.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.14, depthWrite: false, roughness: 1 })), 3, 0.14);
    air.position.y = 2.2;
    const cloud = new T.Group();
    for (let i = 0; i < 6; i++) { const b = ball(T, 0.32 + (i % 2) * 0.12, std(T, 0xf8fafc, { roughness: 0.95 }), 14); b.position.set(-1.2 + i * 0.36, 2.6 + (i % 2) * 0.12, -0.6); cloud.add(b); }
    cloud.userData.part = 1;
    scene.add(cloud);
    const sun = glow(T, "#fde047", 2.4);
    sun.position.set(-4.6, 5.2, -1);
    scene.add(sun);
    const sunBall = ball(T, 0.45, new T.MeshBasicMaterial({ color: 0xfde047 }), 24);
    sunBall.position.copy(sun.position);
    scene.add(sunBall);
    /* CO₂ molecules: O=C=O */
    const molMat = std(T, 0x1f2937, { roughness: 0.4 });
    const oMat = std(T, 0xdc2626, { roughness: 0.4, emissive: new T.Color(0xdc2626), emissiveIntensity: 0.1 });
    const mols = [];
    for (let i = 0; i < 40; i++) {
      const g = new T.Group();
      g.add(ball(T, 0.07, molMat, 10));
      [-1, 1].forEach((k) => { const o = ball(T, 0.06, oMat, 10); o.position.x = k * 0.12; g.add(o); });
      g.position.set(-4 + ((i * 53) % 80) / 10, 1.6 + ((i * 29) % 12) / 10, -1 + ((i * 17) % 20) / 10);
      g.rotation.set(i, i * 2, 0);
      g.userData.part = 3;
      scene.add(g);
      mols.push(g);
    }
    /* Thermometer */
    const tube = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 2.4, 16), new T.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.35 }));
    tube.position.set(4.3, 1.6, 1.2); scene.add(tube);
    const merc = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 1, 16), new T.MeshBasicMaterial({ color: 0xef4444 }));
    scene.add(merc);
    const bulb = ball(T, 0.16, new T.MeshBasicMaterial({ color: 0xef4444 }), 16);
    bulb.position.set(4.3, 0.35, 1.2); scene.add(bulb);
    /* Light rays */
    const rayGeo = new T.CylinderGeometry(0.03, 0.03, 0.42, 6);
    const MAT = { sun: new T.MeshBasicMaterial({ color: 0xfacc15 }), ir: new T.MeshBasicMaterial({ color: 0xef4444 }) };
    const rays = [];
    const up = new T.Vector3(0, 1, 0);
    let seed = 3;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const spawn = (r) => {
      r.kind = "in";
      r.mesh.material = MAT.sun;
      r.pos.copy(sunBall.position);
      const target = new T.Vector3(-3.8 + rnd() * 7.6, 0, -0.8 + rnd() * 1.6);
      r.vel.copy(target.sub(r.pos)).normalize().multiplyScalar(0.0032);
      r.mesh.visible = true;
    };
    for (let i = 0; i < 26; i++) {
      const mesh = new T.Mesh(rayGeo, MAT.sun);
      scene.add(mesh);
      const r = { mesh, pos: new T.Vector3(), vel: new T.Vector3(), kind: "in", wait: i * 260 };
      spawn(r);
      mesh.visible = false;
      rays.push(r);
    }
    const trapChance = () => Math.min(0.85, 0.42 + 0.32 * Math.log2(s.ppm / 280));
    const apply = () => {
      const n = Math.round(6 + ((s.ppm - 280) / 720) * 34);
      mols.forEach((m, i) => { m.visible = i < n; });
      const w = warmingFor(s.ppm);
      const h = 0.5 + Math.max(0, w) * 0.28;
      merc.scale.y = h; merc.position.set(4.3, 0.4 + h / 2, 1.2);
      groundMat.color = new T.Color().lerpColors(new T.Color(0x4d7c0f), new T.Color(0xa16207), Math.min(1, Math.max(0, w) / 5));
      ctx.dirty();
    };
    apply();
    let focus = null;
    let last = 0;
    return {
      apply(next) { s = next; apply(); },
      select(i) { focus = i < 0 ? null : i; focusParts(items, i < 0 || i >= 4 ? null : i); ctx.dirty(); },
      tick(time) {
        const dt = Math.min(50, time - (last || time));
        last = time;
        if (reduced) return false;
        rays.forEach((r) => {
          if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0) r.mesh.visible = true; return; }
          r.pos.addScaledVector(r.vel, dt);
          if (r.kind === "in" && r.pos.y < 2.9 && r.pos.y > 2.6 && r.vel.y < 0 && rnd() < 0.02 * (dt / 16)) {
            r.kind = "reflect"; r.vel.y *= -1;
          } else if (r.kind === "in" && r.pos.y <= 0.05) {
            r.kind = "ir"; r.mesh.material = MAT.ir; r.vel.set((rnd() - 0.5) * 0.0008, 0.0026, 0);
          } else if (r.kind === "ir" && r.vel.y > 0 && r.pos.y > 1.8 && r.pos.y < 1.9 && !r.tested) {
            r.tested = true;
            if (rnd() < trapChance()) { r.vel.y *= -1; r.vel.x = (rnd() - 0.5) * 0.002; }
          } else if (r.kind === "ir" && r.vel.y < 0 && r.pos.y <= 0.05) {
            r.vel.y *= -1; r.tested = false;
          }
          if (r.pos.y > 6.5 || Math.abs(r.pos.x) > 6) { r.tested = false; spawn(r); }
          r.mesh.position.copy(r.pos);
          r.mesh.quaternion.setFromUnitVectors(up, r.vel.clone().normalize());
          const showIt = focus == null || (focus === 0 && r.kind === "in") || (focus === 1 && r.kind === "reflect") || (focus === 2 && r.kind === "ir") || focus >= 3;
          r.mesh.visible = showIt;
        });
        mols.forEach((m, i) => { if (m.visible) m.rotation.y += dt * 0.001 * ((i % 3) + 1); });
        return true;
      }
    };
  }
});

/* ======================================================================
   5. India climate map
   ====================================================================== */
const REGIONS = [
  { key: "himalaya", label: "Himalaya", color: "#64748b", text: "The Himalaya blocks freezing winds from Central Asia in winter and traps the monsoon winds, so they drop their rain over north India. Without it the north would be colder and much drier." },
  { key: "thar", label: "Thar Desert", color: "#d97706", text: "The Aravalli hills run in the same direction as the Arabian Sea monsoon winds, so the winds pass over Rajasthan without being forced up. Jaisalmer gets only about 200 mm of rain a year." },
  { key: "wghats", label: "Western Ghats (windward)", color: "#16a34a", text: "Moist south-west winds hit the Ghats and are forced to rise. They cool and drop heavy 'orographic' rain on the coast: Mumbai gets over 2,000 mm a year, parts of the Ghats much more." },
  { key: "shadow", label: "Rain shadow (Deccan)", color: "#a16207", text: "Having lost their moisture, the winds sink down the eastern side of the Ghats and warm up, so the interior plateau stays dry. Pune, just behind the Ghats, gets about a third of Mumbai's rain." },
  { key: "ganga", label: "Ganga plain", color: "#22c55e", text: "The Bay of Bengal branch moves west along the Himalaya, losing moisture: Kolkata gets about 1,600 mm a year and Delhi about 800 mm." },
  { key: "northeast", label: "North-East (Meghalaya)", color: "#0d9488", text: "Funnel-shaped valleys force moist Bay winds up the Khasi hills. Mawsynram and Cherrapunji (Sohra) are among the wettest places on Earth, with over 11,000 mm in a year." },
  { key: "tn", label: "Tamil Nadu coast", color: "#7c3aed", text: "In June–September Tamil Nadu lies in the rain shadow of the Western Ghats and stays fairly dry. It gets its main rain from the northeast monsoon in October–December; Chennai averages about 1,400 mm." }
];
const RAIN = [
  ["Mumbai", 72.9, 19.1, 2200, "wghats"], ["Pune", 73.9, 18.5, 720, "shadow"], ["Jaisalmer", 70.9, 26.9, 200, "thar"], ["Delhi", 77.2, 28.6, 800, "ganga"],
  ["Kolkata", 88.4, 22.6, 1600, "ganga"], ["Mawsynram", 91.6, 25.3, 11800, "northeast"], ["Chennai", 80.3, 13.1, 1400, "tn"], ["Leh", 77.6, 34.2, 100, "himalaya"]
];

register("cl-india", {
  subject: "climate",
  cam: [0, 6.2, 5.6],
  target: [0, 0, 0.2],
  parts: REGIONS,
  build(ctx) {
    const { T, scene } = ctx;
    scene.background = new T.Color(0x0b1026);
    const { board, xz } = indiaBoard(T, { paint: paintRelief });
    scene.add(board);
    const at = (lon, lat, y = 0) => { const [x, z] = xz(lon, lat); return new T.Vector3(x, y, z); };
    const items = [];
    const add = (mesh, key, base = 1) => { scene.add(mesh); items.push({ mesh, part: key, base }); mesh.userData.key = key; return mesh; };
    const idx = (k) => REGIONS.findIndex((r) => r.key === k);
    /* Himalaya: a ridge of peaks with snow caps */
    const rock = std(T, 0x78716c, { roughness: 0.9 });
    const snow = std(T, 0xf8fafc, { roughness: 0.6 });
    [[74.5, 34.6], [76.5, 33.4], [78.4, 32.2], [80, 30.4], [82, 29], [84, 28.4], [86, 28], [88, 27.9], [90, 27.9], [92, 27.9], [94, 28.6], [95.8, 28.4]].forEach(([lo, la], k) => {
      const h = 0.45 + ((k * 7) % 4) * 0.1;
      const peak = add(new T.Mesh(new T.ConeGeometry(0.26, h, 7), rock), idx("himalaya"));
      peak.position.copy(at(lo, la, h / 2));
      const cap = add(new T.Mesh(new T.ConeGeometry(0.11, h * 0.36, 7), snow), idx("himalaya"));
      cap.position.copy(at(lo, la, h - (h * 0.36) / 2));
    });
    /* Western Ghats */
    const green = std(T, 0x15803d, { roughness: 0.9 });
    [[73.7, 20.5], [73.8, 19], [74, 17.5], [74.3, 16], [74.7, 14.5], [75.3, 13], [75.9, 11.5], [76.9, 10], [77.2, 8.9]].forEach(([lo, la]) => {
      const m = add(new T.Mesh(new T.ConeGeometry(0.17, 0.32, 6), green), idx("wghats"));
      m.position.copy(at(lo, la, 0.16));
    });
    /* Aravalli: low ridge */
    [[73.5, 24.6], [74.3, 25.8], [75.2, 26.8], [76.2, 27.8]].forEach(([lo, la]) => {
      const m = add(new T.Mesh(new T.ConeGeometry(0.12, 0.14, 6), std(T, 0xa16207)), idx("thar"));
      m.position.copy(at(lo, la, 0.07));
    });
    /* Khasi hills */
    [[91.2, 25.5], [91.9, 25.4]].forEach(([lo, la]) => {
      const m = add(new T.Mesh(new T.ConeGeometry(0.16, 0.22, 6), std(T, 0x0f766e)), idx("northeast"));
      m.position.copy(at(lo, la, 0.11));
    });
    /* Rain columns: height grows with yearly rainfall (square-root scale) */
    const water = (k) => new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7, roughness: 0.2, emissive: new T.Color(0x0369a1), emissiveIntensity: 0.15 });
    const labels = [];
    RAIN.forEach(([name, lo, la, mm, key]) => {
      const h = Math.sqrt(mm) / 30;
      const col = add(new T.Mesh(new T.CylinderGeometry(0.09, 0.09, h, 16), water()), idx(key), 0.7);
      col.position.copy(at(lo, la, h / 2 + 0.01));
      const lbl = labelSprite(T, `${name} ~${mm.toLocaleString("en-IN")} mm`, "#0284c7", 0.1);
      lbl.position.copy(at(lo, la, h + 0.22));
      lbl.userData.region = key;
      scene.add(lbl);
      ctx.labels.push(lbl);
      labels.push(lbl);
    });
    /* Wind over the Ghats: rising on the coast, sinking inland */
    const over = new T.CatmullRomCurve3([at(66, 15, 0.15), at(71.5, 16.5, 0.2), at(73.9, 17.1, 0.75), at(75.6, 17.6, 0.35), at(78, 18, 0.12)]);
    const wind = flowAlong(T, [over], 0x38bdf8, 6, 0.08);
    scene.add(wind.grp);
    const neCurve = new T.CatmullRomCurve3([at(91, 17, 0.15), at(86, 14.5, 0.2), at(80.6, 12.3, 0.25)]);
    const neWind = flowAlong(T, [neCurve], 0xc4b5fd, 5, 0.08);
    scene.add(neWind.grp);
    let sel = -1;
    return {
      select(i) {
        sel = i;
        const key = i >= 0 ? REGIONS[i].key : null;
        focusParts(items, i < 0 ? null : i);
        labels.forEach((l) => { l.visible = key == null || l.userData.region === key; });
        wind.grp.visible = key == null || key === "wghats" || key === "shadow";
        neWind.grp.visible = key === "tn";
        ctx.dirty();
      },
      tick(time) {
        if (reduced) return false;
        wind.place(time);
        neWind.place(time);
        return wind.grp.visible || neWind.grp.visible;
      }
    };
  }
});

window.DD_CLIMATE_3D = { refresh: () => { mountAll(); refresh(); } };
mountAll();
refresh();
