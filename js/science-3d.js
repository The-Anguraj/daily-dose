/* ==========================================================================
   Daily Dose — Science tab 3D models (js/science-3d.js), three.js
   Fills each [data-sci3d] that js/science-lab.js puts on the Science tab:
     physics    prism (light splitting into colours), waves, magnet
     chemistry  atom (build an atom), molecules
     biology    cell (plant / animal), dna (DNA to protein), body
     space      solar (solar system), moon (phases and eclipses),
                orbits (satellite orbits), rocket (launch to orbit)
   Each model has a list of parts (or steps) with text beside it, so the
   lesson still works where WebGL is missing. A model draws only while it is
   on screen and only when something changes. Uses the site's three.js
   bundle (vendor/three).
   ========================================================================== */

const V = "20261229a"; /* three.js bundle version */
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

/* ---------- Small shared helpers ---------- */
function labelSprite(T, text, color, h = 0.3) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const font = "600 44px Inter, system-ui, sans-serif";
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 48;
  c.width = w;
  c.height = 84;
  ctx.font = font;
  const dark = isDark();
  ctx.fillStyle = dark ? "rgba(17,24,39,0.9)" : "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(2, 2, w - 4, 80, 20) : ctx.rect(2, 2, w - 4, 80);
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
  const H = h * 1.4;
  sp.scale.set((H * w) / 84, H, 1);
  sp.renderOrder = 10;
  sp.userData.label = { text, color, h };
  return sp;
}
function retexture(T, sp) {
  const { text, color, h } = sp.userData.label;
  const fresh = labelSprite(T, text, color, h);
  sp.material.map.dispose();
  sp.material.map = fresh.material.map;
  sp.scale.copy(fresh.scale);
  sp.material.needsUpdate = true;
}
/* A cylinder from a to b */
function rod(T, a, b, r, mat) {
  const d = new T.Vector3().subVectors(b, a);
  const m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 14), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
  return m;
}
const std = (T, color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...extra });
const ball = (T, r, mat, seg = 24) => new T.Mesh(new T.SphereGeometry(r, seg, Math.max(8, seg * 0.66 | 0)), mat);
/* Fade everything that isn't the chosen part */
function focusParts(list, key) {
  list.forEach(({ mesh, part, base }) => {
    const on = key == null || part === key || (Array.isArray(part) && part.includes(key));
    const m = mesh.material;
    if (!m) return;
    m.transparent = true;
    m.opacity = on ? base : Math.min(base, 0.3);
    if (m.emissive) m.emissiveIntensity = on && key != null ? 0.28 : 0.02;
    m.depthWrite = on ? base > 0.6 : false;
  });
}

/* ---------- Space: helpers and data ---------- */
/* A sky of small stars around the scene */
function starfield(T, scene, n = 260, R = 40) {
  const inst = new T.InstancedMesh(new T.SphereGeometry(0.06, 6, 4), new T.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.85 }), n);
  const m4 = new T.Matrix4();
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const r = R * (0.72 + rnd() * 0.28);
    const s = Math.sqrt(1 - u * u);
    const k = 0.5 + rnd() * 1.3;
    m4.makeScale(k, k, k).setPosition(r * s * Math.cos(th), r * u, r * s * Math.sin(th));
    inst.setMatrixAt(i, m4);
  }
  scene.add(inst);
  scene.background = new T.Color(0x0b1026);
  return inst;
}
/* A soft round glow (for the Sun) */
function glow(T, hex, size) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, hex + "ff");
  gr.addColorStop(0.3, hex + "88");
  gr.addColorStop(1, hex + "00");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  sp.scale.set(size, size, 1);
  return sp;
}
/* A few green land patches on a blue Earth */
function land(T, parent, R) {
  [[0.45, 0.35, 0.82], [-0.55, -0.15, 0.82], [0.15, -0.7, 0.7], [-0.2, 0.55, -0.8], [0.7, 0.1, -0.7]].forEach(([x, y, z], k) => {
    const v = new T.Vector3(x, y, z).normalize();
    const p = ball(T, R * (0.3 + (k % 2) * 0.08), std(T, 0x16a34a, { roughness: 0.85 }), 16);
    p.position.copy(v).multiplyScalar(R * 0.9);
    p.lookAt(v.clone().multiplyScalar(R * 3));
    p.scale.z = 0.32;
    parent.add(p);
  });
}
/* How the Moon looks from India at each step of the Moon model */
function phaseSvg(step, th) {
  const r = 34;
  let body;
  let cap;
  if (step === 5) {
    body = `<circle r="${r + 7}" fill="none" stroke="#fde68a" stroke-width="5" opacity="0.8"/><circle r="${r}" fill="#0f172a"/>`;
    cap = "A total solar eclipse: the Moon covers the Sun, and only its glowing outer layer shows";
  } else if (step === 6) {
    body = `<circle r="${r}" fill="#9a3412"/><circle r="${r}" fill="url(#sciBlood)"/>`;
    cap = "A lunar eclipse: the Moon turns a deep red";
  } else {
    const ph = (((th - Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const wax = ph <= Math.PI;
    const p = wax ? ph : 2 * Math.PI - ph;
    const rx = Math.abs(Math.cos(p)) * r;
    const d = `M0,${-r} A${r},${r} 0 0 1 0,${r} A${rx.toFixed(2)},${r} 0 0 ${p > Math.PI / 2 ? 1 : 0} 0,${-r}Z`;
    body = `<circle r="${r}" fill="#334155"/>${p < 0.05 ? "" : `<path d="${d}" fill="#f1f5f9"${wax ? "" : ' transform="scale(-1,1)"'}/>`}`;
    cap = p < 0.05 ? "New moon: nothing to see" : p > Math.PI - 0.05 ? "Full moon" : Math.abs(p - Math.PI / 2) < 0.05 ? (wax ? "First quarter: a half moon, lit on the right" : "Last quarter: a half moon, lit on the left") : `${wax ? "Waxing" : "Waning"} ${p < Math.PI / 2 ? "crescent" : "gibbous"}`;
  }
  return `<figure class="sci-phase"><svg viewBox="-46 -46 92 92" width="92" height="92" role="img" aria-label="${cap}"><defs><radialGradient id="sciBlood"><stop offset="0" stop-color="#c2410c" stop-opacity="0.6"/><stop offset="1" stop-color="#450a0a" stop-opacity="0.7"/></radialGradient></defs>${body}</svg><figcaption><strong>Seen from India:</strong> ${cap}.</figcaption></figure>`;
}

const SUN_TEXT = "Our star: a huge ball of hot gas that makes energy by nuclear fusion, joining hydrogen into helium. It holds about 99.8% of all the mass in the solar system, and its light takes about 8 minutes 20 seconds to reach the Earth.";
/* key, label, colour, orbit radius in the model, size in the model, year in Earth years, text */
const PLANETS = [
  ["mercury", "Mercury", "#a8a29e", 2.1, 0.13, 0.241, "The closest planet to the Sun and the smallest. A year here is just 88 Earth days. With almost no air to hold heat, days are hotter than 400 °C and nights colder than −170 °C."],
  ["venus", "Venus", "#d6a35c", 2.9, 0.22, 0.615, "The hottest planet, about 465 °C, because its thick carbon dioxide air traps heat: a runaway greenhouse effect. It spins backwards, and one day on Venus is longer than its year. It's the 'morning star' or 'evening star' in our sky."],
  ["earth", "Earth", "#3b82f6", 3.8, 0.24, 1, "The only planet known to have life. About 71% of its surface is water. Its axis is tilted about 23.5°, which gives us seasons, and it takes 365¼ days to go round the Sun."],
  ["mars", "Mars", "#c2410c", 4.7, 0.17, 1.881, "The Red Planet: its soil is rich in iron oxide (rust). It has the biggest volcano in the solar system, Olympus Mons, and two small moons, Phobos and Deimos. India's Mangalyaan reached Mars orbit in 2014 on its first try."],
  ["jupiter", "Jupiter", "#c08552", 6.4, 0.62, 11.86, "The largest planet: about 1,300 Earths could fit inside. It's a gas giant made mostly of hydrogen and helium. The Great Red Spot is a storm wider than the Earth that has raged for hundreds of years."],
  ["saturn", "Saturn", "#d9c38c", 8.1, 0.5, 29.46, "A gas giant famous for its bright rings, made of chunks of ice and rock. It's so light for its size that it is less dense than water."],
  ["uranus", "Uranus", "#5eb8c9", 9.6, 0.36, 84.0, "An ice giant that spins on its side, tipped over by about 98°. It was the first planet found with a telescope, by William Herschel in 1781."],
  ["neptune", "Neptune", "#3b5bdb", 10.9, 0.35, 164.8, "The farthest planet, with the fastest winds in the solar system. It was found in 1846 after mathematicians worked out where it should be from the way Uranus moved. One year here lasts about 165 Earth years."]
];
/* label, colour, text, Moon angle (× π) */
const MOON_STEPS = [
  ["Why the Moon has phases", "#64748b", "The Sun always lights one half of the Moon. As the Moon goes round the Earth, about once every 29.5 days, we see different amounts of that sunlit half. The Moon makes no light of its own.", 0.75],
  ["New moon", "#475569", "The Moon is between the Earth and the Sun. Its lit side faces away from us, so we can't see it.", 1],
  ["First quarter", "#0369a1", "About a week later the Moon has gone a quarter of the way round. We see half of its lit side: a half moon in the evening sky.", 1.5],
  ["Full moon", "#a16207", "The Earth is between the Sun and the Moon, so we see the whole lit side. A full moon rises as the Sun sets.", 2],
  ["Last quarter", "#0369a1", "About three weeks in, we see the other half lit, in the morning sky. Then the Moon shrinks back towards a new moon.", 2.5],
  ["Solar eclipse", "#b45309", "At some new moons the Moon lines up exactly and its shadow falls on the Earth. People inside that small shadow see the Sun blocked out. It can only happen at new moon. Never look at the Sun directly.", 3],
  ["Lunar eclipse", "#9a3412", "At some full moons the Moon passes through the Earth's shadow. It often turns deep red, because the Earth's air bends a little red sunlight onto it. It can only happen at full moon, and it's safe to watch.", 4],
  ["Why not every month?", "#7c3aed", "The Moon's orbit is tilted about 5° to the Earth's orbit (tilted more here so you can see it). Most months the Moon passes just above or below the shadow, so eclipses are rare.", 4]
];
/* key, label, colour, size in Earth radii (in the model), real size in Earth radii, tilt in degrees, satellite positions, text */
const ORBITS = [
  ["leo", "Low Earth orbit", "#dc2626", 1.15, 1.063, 51.6, [0], "Low Earth orbit is about 160 to 2,000 km up. The International Space Station flies here at about 400 km, at about 7.7 km/s, going round every 90 minutes or so. Its crew see about 16 sunrises a day. India's Gaganyaan crew mission is planned for low orbit too."],
  ["sso", "Polar / Sun-synchronous", "#16a34a", 1.24, 1.11, 98, [2.2], "These orbits pass near the poles, so as the Earth turns underneath, the satellite sees the whole planet. A sun-synchronous orbit crosses each place at the same local time every day, ideal for comparing photos. India's Earth-observation satellites such as Cartosat and Resourcesat use it; PSLV stands for Polar Satellite Launch Vehicle."],
  ["meo", "Medium orbit (GPS)", "#2563eb", 4.17, 4.17, 55, [0, 2.1, 4.2], "Medium orbits lie between low and geostationary. The American GPS satellites fly at about 20,200 km and go round about twice a day. A receiver needs signals from at least four satellites to work out where it is."],
  ["geo", "Geostationary", "#7c3aed", 6.61, 6.61, 0, [0, 1.9, -1.9], "At 35,786 km above the equator, a satellite takes one day to go round, exactly as long as the Earth takes to turn. So it stays over the same spot, and a dish on the ground never needs to move. India's INSAT and GSAT satellites for TV, phones and weather are here. Watch the purple satellite stay above India."],
  ["navic", "NavIC (India)", "#ea580c", 6.61, 6.61, 29, [0], "NavIC (also called IRNSS) is India's own satellite navigation system. Its satellites are in geostationary orbit and in tilted 'geosynchronous' orbits that swing north and south over India. It covers India and about 1,500 km around it."]
];
/* label, colour, text, how far along the flight path (0–1) */
const ROCKET_STEPS = [
  ["On the launch pad", "#15803d", "India launches from the Satish Dhawan Space Centre at Sriharikota, an island on the east coast of Andhra Pradesh. Rockets fly out over the sea, and launching eastwards gets a free push from the Earth's spin.", 0],
  ["Lift-off", "#c2410c", "The engines push hot gas down, and the gas pushes the rocket up: Newton's third law. The rocket can only rise when this push, called thrust, is bigger than its weight.", 0.07],
  ["Strap-on boosters drop away", "#b45309", "Strap-on boosters give extra push at the start, when the rocket is heaviest. PSLV can carry six of them. When their fuel runs out, they fall away into the sea.", 0.2],
  ["First stage separates", "#c2410c", "Carrying empty tanks wastes fuel, so the rocket drops each stage once it's empty. This is called staging, and it lets the rocket reach far higher speeds.", 0.36],
  ["Nose cone opens", "#0369a1", "The nose cone (payload fairing) shields the satellite from air and heat on the way up. Above the thick part of the atmosphere it isn't needed, so it splits in two and falls away.", 0.54],
  ["Turning sideways", "#7c3aed", "To stay up, a satellite must move sideways very fast, about 7.8 km/s in low orbit, so that it keeps falling around the Earth instead of back down. The upper stages tilt over and speed up.", 0.8],
  ["Satellite in orbit", "#15803d", "The last stage lets go of the satellite, which opens its solar panels. It now circles the Earth without engines, held by gravity and carried by its own speed.", 1]
];


/* ==========================================================================
   Models
   Each: subject, title, cam, target, parts (or parts(state)), steps (bool),
   state, controls(state), info(state), onControl(state, name, value),
   build(ctx, state) -> { select(i), tick(time) -> moving, apply(state) }
   ========================================================================== */
const SPECTRUM = [
  ["Red", "#ef4444"], ["Orange", "#f97316"], ["Yellow", "#eab308"], ["Green", "#22c55e"],
  ["Blue", "#3b82f6"], ["Indigo", "#4f46e5"], ["Violet", "#8b5cf6"]
];

const ELEMENTS = [
  null,
  ["H", "Hydrogen", 0], ["He", "Helium", 2], ["Li", "Lithium", 4], ["Be", "Beryllium", 5], ["B", "Boron", 6],
  ["C", "Carbon", 6], ["N", "Nitrogen", 7], ["O", "Oxygen", 8], ["F", "Fluorine", 10], ["Ne", "Neon", 10],
  ["Na", "Sodium", 12], ["Mg", "Magnesium", 12], ["Al", "Aluminium", 14], ["Si", "Silicon", 14], ["P", "Phosphorus", 16],
  ["S", "Sulphur", 16], ["Cl", "Chlorine", 18], ["Ar", "Argon", 22], ["K", "Potassium", 20], ["Ca", "Calcium", 20]
];
const ISOTOPES = {
  "1-1": "deuterium (heavy hydrogen), used in heavy water",
  "1-2": "tritium, a radioactive form of hydrogen",
  "6-7": "a stable isotope",
  "6-8": "the radioactive isotope used in radiocarbon dating",
  "17-20": "about a quarter of natural chlorine"
};
const shellsOf = (e) => {
  const caps = [2, 8, 8, 2];
  const out = [];
  let left = e;
  for (const c of caps) {
    if (left <= 0) break;
    out.push(Math.min(c, left));
    left -= c;
  }
  return out;
};
const sup = (n) => String(n).replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);

const MOLECULES = [
  { id: "h2o", name: "Water", f: "H₂O", text: "One oxygen atom joined to two hydrogen atoms. It is bent, with an angle of about 104.5°, which makes water polar: that is why it dissolves so many things." },
  { id: "co2", name: "Carbon dioxide", f: "CO₂", text: "A carbon atom with a double bond to each of two oxygen atoms, in a straight line (180°). We breathe it out, plants take it in for photosynthesis, and it is a greenhouse gas." },
  { id: "ch4", name: "Methane", f: "CH₄", text: "Carbon in the middle with four hydrogens pointing to the corners of a tetrahedron (109.5°). It is the main gas in natural gas and biogas (also called marsh gas)." },
  { id: "nh3", name: "Ammonia", f: "NH₃", text: "Nitrogen with three hydrogens in a pyramid shape (about 107°). The purple cloud is a lone pair of electrons. Ammonia is used to make fertilisers such as urea." },
  { id: "o2", name: "Oxygen", f: "O₂", text: "Two oxygen atoms joined by a double bond. It makes up about 21% of air and is needed for burning and for respiration." },
  { id: "nacl", name: "Common salt", f: "NaCl", text: "Not separate molecules but a crystal: sodium ions (Na⁺, purple) and chloride ions (Cl⁻, green) alternate in a cube pattern, each surrounded by six of the other. This is ionic bonding." }
];
const ATOM_LOOK = { H: ["#e5e7eb", 0.26], C: ["#374151", 0.4], N: ["#3b82f6", 0.38], O: ["#ef4444", 0.38], Na: ["#a855f7", 0.36], Cl: ["#22c55e", 0.44] };

const CELL_PARTS = {
  wall: ["Cell wall", "#15803d", "A rigid outer layer made mainly of cellulose. It gives a plant cell its fixed shape and support. Animal cells don't have one."],
  membrane: ["Cell membrane", "#db2777", "A thin, flexible layer around the cell that controls what goes in and out."],
  nucleus: ["Nucleus", "#7c3aed", "The control centre. It holds DNA, the instructions for building and running the cell. The dark spot inside is the nucleolus."],
  mito: ["Mitochondria", "#ea580c", "The 'powerhouse of the cell': they release energy from food by respiration, as ATP."],
  chloro: ["Chloroplasts", "#16a34a", "Found in plant cells, not animal cells. They hold chlorophyll and make food by photosynthesis."],
  vacuole: ["Central vacuole", "#0284c7", "A large sac of cell sap that stores water and keeps the plant cell firm. Animal cells have small vacuoles or none."],
  ribo: ["Ribosomes", "#475569", "Tiny particles that build proteins. Some float freely; others sit on the rough ER."],
  er: ["Endoplasmic reticulum", "#0d9488", "A network of membranes that carries materials through the cell. Rough ER, dotted with ribosomes, helps make proteins."],
  golgi: ["Golgi apparatus", "#ca8a04", "Packs proteins and other materials into small bags (vesicles) and sends them where they are needed."],
  lyso: ["Lysosomes", "#65a30d", "Small sacs of digestive enzymes that break down waste and worn-out parts. Often called the cell's 'suicide bags'."]
};
const CELL_LISTS = {
  animal: ["membrane", "nucleus", "mito", "ribo", "er", "golgi", "lyso"],
  plant: ["wall", "membrane", "nucleus", "chloro", "vacuole", "mito", "er", "golgi"]
};

const ORGANS = [
  ["brain", "Brain", "#db2777", "Controls thinking, memory, movement and the senses, using billions of nerve cells (neurons). An adult brain weighs about 1.3–1.4 kg."],
  ["lungs", "Lungs", "#e11d48", "Take in oxygen and remove carbon dioxide. Air reaches tiny sacs called alveoli, where gases pass into and out of the blood."],
  ["heart", "Heart", "#b91c1c", "A muscular pump with four chambers. At rest it beats about 72 times a minute, sending blood around the body."],
  ["liver", "Liver", "#9a3412", "The largest gland in the body. It makes bile for digesting fats, stores sugar as glycogen and removes harmful substances from the blood."],
  ["stomach", "Stomach", "#d97706", "Churns food and mixes it with hydrochloric acid and enzymes such as pepsin, which start digesting proteins."],
  ["small", "Small intestine", "#be185d", "Several metres long and folded up. Most digestion, and most absorption of food into the blood, happens here, through finger-like villi."],
  ["large", "Large intestine", "#c2410c", "Absorbs water and salts from what is left and forms waste."],
  ["kidneys", "Kidneys", "#7e22ce", "Two bean-shaped organs at the back that filter the blood, remove waste as urine and balance the body's water and salts."]
];

const MODELS = {
  /* ---------------- Physics ---------------- */
  prism: {
    subject: "physics",
    cam: [0.4, 1.6, 8.2],
    target: [0.2, -0.1, 0],
    parts: [
      { label: "White light", color: "#64748b", text: "Sunlight looks white, but it is really a mix of all the colours." },
      { label: "Refraction", color: "#0284c7", text: "Light slows down in glass, so it bends when it goes in and comes out at an angle. This bending is called refraction." },
      { label: "Dispersion", color: "#7c3aed", text: "Each colour slows by a slightly different amount, so each bends by a different angle and the colours fan out. This splitting is called dispersion." },
      { label: "Spectrum (VIBGYOR)", color: "#16a34a", text: "The band of colours on the screen: Violet, Indigo, Blue, Green, Yellow, Orange, Red. A rainbow is the same effect, with raindrops acting as tiny prisms." },
      { label: "Violet bends most", color: "#8b5cf6", text: "Violet light has the shortest wavelength and bends the most; red has the longest wavelength and bends the least. That is why violet is at the bottom and red at the top." }
    ],
    build(ctx) {
      const { T, scene } = ctx;
      const items = [];
      const add = (mesh, part, base = 1) => { scene.add(mesh); items.push({ mesh, part, base }); return mesh; };
      const prism = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 1.5, 3, 1), std(T, 0x93c5fd, { transparent: true, opacity: 0.38, roughness: 0.1, metalness: 0.1, emissive: new T.Color(0x0ea5e9), emissiveIntensity: 0.02 }));
      prism.rotation.x = -Math.PI / 2;
      add(prism, 1, 0.38);
      const edges = new T.LineSegments(new T.EdgesGeometry(prism.geometry), new T.LineBasicMaterial({ color: 0x0369a1 }));
      prism.add(edges);
      const E = new T.Vector3(-0.476, 0.275, 0);
      const X = new T.Vector3(0.524, 0.19, 0);
      const beam = (a, b, color, r, part) => add(rod(T, a, b, r, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })), part, 0.95);
      beam(new T.Vector3(-4.4, 1.15, 0), E, 0xffffff, 0.06, 0).material.color.set(isDark() ? 0xf8fafc : 0xe2e8f0);
      beam(E, X, 0xf1f5f9, 0.05, 1);
      const screenX = 4.1;
      const screen = new T.Mesh(new T.BoxGeometry(0.08, 2.8, 1.4), std(T, isDark() ? 0x334155 : 0xf8fafc));
      screen.position.set(screenX, -0.6, 0);
      add(screen, 3, 1);
      SPECTRUM.forEach(([, hex], k) => {
        const y = 0.35 - k * 0.27;
        const end = new T.Vector3(screenX - 0.05, y, 0);
        const part = k === 0 || k === 6 ? [2, 4] : 2;
        beam(X, end, hex, 0.035, part);
        const band = new T.Mesh(new T.BoxGeometry(0.04, 0.25, 1.2), new T.MeshBasicMaterial({ color: hex }));
        band.position.set(screenX - 0.07, y, 0);
        add(band, 3, 1);
      });
      const labels = [
        [labelSprite(T, "White light", "#64748b"), [-3.2, 1.75, 0]],
        [labelSprite(T, "Glass prism", "#0284c7"), [0, 1.65, 0]],
        [labelSprite(T, "Red", "#ef4444", 0.26), [4.7, 0.35, 0]],
        [labelSprite(T, "Violet", "#8b5cf6", 0.26), [4.8, -1.27, 0]]
      ];
      labels.forEach(([s, p]) => { s.position.set(...p); scene.add(s); ctx.labels.push(s); });
      return { select: (i) => focusParts(items, i < 0 ? null : i) };
    }
  },

  waves: {
    subject: "physics",
    cam: [0, 1.4, 8.6],
    target: [0, 0, 0],
    state: { f: 2, A: 1 },
    parts: [
      { label: "Crest", color: "#dc2626", text: "The highest point of a wave." },
      { label: "Trough", color: "#2563eb", text: "The lowest point of a wave." },
      { label: "Wavelength (λ)", color: "#7c3aed", text: "The distance from one crest to the next. Its unit is the metre." },
      { label: "Amplitude", color: "#ea580c", text: "How far the wave rises from the middle line. A bigger amplitude means a louder sound or brighter light." },
      { label: "Frequency", color: "#16a34a", text: "How many waves pass a point each second, measured in hertz (Hz). Watch the highlighted bead: it only moves up and down, while the wave moves along." }
    ],
    controls: (s) => `
      <label class="sci-range">Frequency <output>${s.f} Hz</output><input aria-label="Frequency" type="range" min="1" max="6" step="0.5" value="${s.f}" data-c="f" /></label>
      <label class="sci-range">Amplitude <output>${s.A.toFixed(1)}</output><input aria-label="Amplitude" type="range" min="0.3" max="1.5" step="0.1" value="${s.A}" data-c="A" /></label>
      <button type="button" class="sci-btn" data-c="hear">🔊 Hear this frequency</button>`,
    info(s) {
      const lam = (8 / s.f).toFixed(2);
      return `<p class="sci-eq">Wave speed = frequency × wavelength &nbsp;·&nbsp; v = f λ</p>
        <p>Here the speed stays 8 m/s, so at <strong>${s.f} Hz</strong> the wavelength is 8 ÷ ${s.f} = <strong>${lam} m</strong>. Raise the frequency and the waves get shorter.</p>
        <p class="sci-muted">For light, higher frequency moves towards violet; for sound, it means a higher pitch. The bead colour follows the light colours.</p>`;
    },
    onControl(s, name, value) {
      if (name === "hear") {
        playTone(110 * s.f, s.A);
        return s;
      }
      return { ...s, [name]: Number(value) };
    },
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const N = 76;
      const beads = [];
      const mat = std(T, 0xef4444, { emissive: new T.Color(0xef4444), emissiveIntensity: 0.15 });
      for (let i = 0; i < N; i++) {
        const b = ball(T, 0.075, mat, 14);
        b.position.x = -4.5 + (9 * i) / (N - 1);
        scene.add(b);
        beads.push(b);
      }
      const mid = rod(T, new T.Vector3(-4.7, 0, 0), new T.Vector3(4.7, 0, 0), 0.012, new T.MeshBasicMaterial({ color: 0x94a3b8 }));
      scene.add(mid);
      const tracker = ball(T, 0.16, std(T, 0x16a34a, { emissive: new T.Color(0x16a34a), emissiveIntensity: 0.4 }), 20);
      scene.add(tracker);
      const marker = new T.Group();
      scene.add(marker);
      let sel = -1;
      let label = null;
      const color = () => {
        const k = Math.round(((s.f - 1) / 5) * 6);
        return SPECTRUM[Math.max(0, Math.min(6, k))][1];
      };
      const paint = () => {
        mat.color.set(color());
        mat.emissive.set(color());
        ctx.dirty();
      };
      paint();
      let phase = 0;
      let last = 0;
      const setLabel = (text, c) => {
        if (label) { scene.remove(label); label.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(label), 1); }
        label = labelSprite(T, text, c, 0.28);
        scene.add(label);
        ctx.labels.push(label);
      };
      const drawMarker = (k, lam, A) => {
        marker.clear();
        tracker.visible = sel === 4;
        if (label) label.visible = sel >= 0 && sel <= 3;
        if (sel < 0 || sel === 4) return;
        const nearest = (offset) => {
          const n = Math.round((0 - offset) / lam);
          return offset + n * lam;
        };
        const crestX = nearest(((Math.PI / 2 + phase) / k));
        const troughX = nearest(((1.5 * Math.PI + phase) / k));
        const P = (x, y) => new T.Vector3(x, y, 0);
        const red = new T.MeshBasicMaterial({ color: 0xdc2626 });
        if (sel === 0) {
          const c = new T.Mesh(new T.ConeGeometry(0.14, 0.32, 16), red);
          c.rotation.z = Math.PI;
          c.position.set(crestX, A + 0.42, 0);
          marker.add(c);
          label.position.set(crestX, A + 0.95, 0);
        } else if (sel === 1) {
          const c = new T.Mesh(new T.ConeGeometry(0.14, 0.32, 16), new T.MeshBasicMaterial({ color: 0x2563eb }));
          c.position.set(troughX, -A - 0.42, 0);
          marker.add(c);
          label.position.set(troughX, -A - 0.95, 0);
        } else if (sel === 2) {
          const x0 = crestX - lam / 2 < -4.4 ? crestX : crestX - lam / 2 > 4.4 - lam ? crestX - lam : crestX;
          const purple = new T.MeshBasicMaterial({ color: 0x7c3aed });
          marker.add(rod(T, P(x0, A + 0.35), P(x0 + lam, A + 0.35), 0.03, purple));
          marker.add(rod(T, P(x0, A + 0.15), P(x0, A + 0.55), 0.025, purple));
          marker.add(rod(T, P(x0 + lam, A + 0.15), P(x0 + lam, A + 0.55), 0.025, purple));
          label.position.set(x0 + lam / 2, A + 0.85, 0);
        } else if (sel === 3) {
          const orange = new T.MeshBasicMaterial({ color: 0xea580c });
          marker.add(rod(T, P(crestX, 0), P(crestX, A), 0.03, orange));
          label.position.set(crestX + 0.95, A / 2, 0);
        }
      };
      const place = () => {
        const lam = 8 / s.f;
        const k = (2 * Math.PI) / lam;
        beads.forEach((b) => { b.position.y = s.A * Math.sin(k * b.position.x - phase); });
        tracker.position.set(0, s.A * Math.sin(-phase), 0.02);
        drawMarker(k, lam, s.A);
        ctx.dirty();
      };
      place();
      return {
        select(i) {
          sel = i;
          if (i >= 0 && i <= 3) setLabel(["Crest", "Trough", "Wavelength λ", "Amplitude"][i], ["#dc2626", "#2563eb", "#7c3aed", "#ea580c"][i]);
          place();
        },
        apply(ns) { s = ns; paint(); place(); },
        tick(time) {
          if (reduced) return false;
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          phase += dt * 2 * Math.PI * s.f * 0.25;
          place();
          return true;
        }
      };
    }
  },

  magnet: {
    subject: "physics",
    cam: [0, 5.2, 7.2],
    target: [0, -0.3, 0],
    state: { flipped: false },
    parts: [
      { label: "North pole", color: "#dc2626", text: "The end of a magnet that points north when it can swing freely. Field lines come out of the north pole." },
      { label: "South pole", color: "#2563eb", text: "The other end. Field lines go back into the south pole. Like poles repel; unlike poles attract." },
      { label: "Field lines", color: "#7c3aed", text: "Imaginary lines that show the magnetic field. They run from north to south outside the magnet and never cross each other." },
      { label: "Compass needles", color: "#ea580c", text: "Each small compass lines up with the field where it sits; its red tip points along the field lines. Press 'Flip the magnet' and watch them swing." },
      { label: "Strongest near the poles", color: "#16a34a", text: "Field lines are closest together near the poles, which is where the field, and the pull on iron, is strongest." }
    ],
    controls: (s) => `<button type="button" class="sci-btn" data-c="flip" aria-pressed="${s.flipped}">⇄ Flip the magnet</button>`,
    info: (s) => `<p>The <strong>${s.flipped ? "left" : "right"}</strong> end is now the north pole. Earth itself behaves like a giant magnet, which is why a compass works.</p>`,
    onControl: (s) => ({ ...s, flipped: !s.flipped }),
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const items = [];
      const add = (mesh, part, base = 1, parent = scene) => { parent.add(mesh); items.push({ mesh, part, base }); return mesh; };
      const mag = new T.Group();
      scene.add(mag);
      const right = add(new T.Mesh(new T.RoundedBoxGeometry(1.2, 0.5, 0.55, 3, 0.06), std(T, 0xdc2626)), 0, 1, mag);
      right.position.x = 0.6;
      const left = add(new T.Mesh(new T.RoundedBoxGeometry(1.2, 0.5, 0.55, 3, 0.06), std(T, 0x2563eb)), 1, 1, mag);
      left.position.x = -0.6;
      const nLab = labelSprite(T, "N", "#dc2626", 0.34);
      const sLab = labelSprite(T, "S", "#2563eb", 0.34);
      scene.add(nLab, sLab);
      ctx.labels.push(nLab, sLab);
      const glowN = ball(T, 0.42, new T.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0, depthWrite: false }), 24);
      const glowS = glowN.clone();
      glowS.material = glowN.material;
      scene.add(glowN, glowS);
      const pN = new T.Vector3(0.95, 0, 0);
      const pS = new T.Vector3(-0.95, 0, 0);
      const field = (r, sign) => {
        const a = r.clone().sub(pN);
        const b = r.clone().sub(pS);
        const v = a.multiplyScalar(1 / Math.pow(a.length(), 3)).sub(b.multiplyScalar(1 / Math.pow(b.length(), 3)));
        return v.multiplyScalar(sign);
      };
      /* Field lines, traced from the north pole */
      const lineMat = std(T, 0x7c3aed, { emissive: new T.Color(0x7c3aed), emissiveIntensity: 0.05 });
      const lines = new T.Group();
      scene.add(lines);
      const arrows = [];
      for (const phi of [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3]) {
        for (const a of [0.45, 0.85, 1.3, 1.9]) {
          let r = pN.clone().add(new T.Vector3(Math.cos(a), Math.sin(a) * Math.cos(phi), Math.sin(a) * Math.sin(phi)).multiplyScalar(0.28));
          const pts = [r.clone()];
          for (let k = 0; k < 700; k++) {
            const d = field(r, 1);
            r = r.clone().addScaledVector(d.normalize(), 0.05);
            if (k % 3 === 0) pts.push(r.clone());
            if (r.distanceTo(pS) < 0.3 || r.length() > 7) break;
          }
          if (pts.length < 6) continue;
          const curve = new T.CatmullRomCurve3(pts);
          add(new T.Mesh(new T.TubeGeometry(curve, Math.min(160, pts.length * 2), 0.016, 6, false), lineMat), [2, 4], 1, lines);
          const mid = curve.getPointAt(0.5);
          const tan = curve.getTangentAt(0.5);
          const cone = new T.Mesh(new T.ConeGeometry(0.07, 0.2, 12), lineMat);
          cone.position.copy(mid);
          cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tan);
          cone.userData.tan = tan.clone();
          lines.add(cone);
          arrows.push(cone);
        }
      }
      /* Compass needles on the floor */
      const needles = [];
      const redM = std(T, 0xdc2626);
      const whiteM = std(T, isDark() ? 0xe5e7eb : 0x94a3b8);
      for (let x = -4; x <= 4.01; x += 1) {
        for (let z = -3; z <= 3.01; z += 1) {
          if (Math.abs(x) < 1.6 && Math.abs(z) < 0.8) continue;
          const g = new T.Group();
          const tip = new T.Mesh(new T.ConeGeometry(0.06, 0.3, 10), redM);
          tip.rotation.z = -Math.PI / 2;
          tip.position.x = 0.15;
          const tail = new T.Mesh(new T.ConeGeometry(0.06, 0.3, 10), whiteM);
          tail.rotation.z = Math.PI / 2;
          tail.position.x = -0.15;
          g.add(tip, tail);
          g.position.set(x, -0.9, z);
          scene.add(g);
          items.push({ mesh: tip, part: 3, base: 1 }, { mesh: tail, part: 3, base: 1 });
          needles.push({ g, goal: 0 });
        }
      }
      const aim = () => {
        const sign = s.flipped ? -1 : 1;
        needles.forEach((n) => {
          const B = field(n.g.position.clone().setY(0), sign);
          n.goal = Math.atan2(-B.z, B.x);
          if (reduced) n.g.rotation.y = n.goal;
        });
        arrows.forEach((c) => c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), c.userData.tan.clone().multiplyScalar(sign)));
        right.material.color.set(s.flipped ? 0x2563eb : 0xdc2626);
        left.material.color.set(s.flipped ? 0xdc2626 : 0x2563eb);
        nLab.position.set(s.flipped ? -0.6 : 0.6, 0.62, 0);
        sLab.position.set(s.flipped ? 0.6 : -0.6, 0.62, 0);
        glowN.position.copy(pN);
        glowS.position.copy(pS);
        ctx.dirty();
      };
      aim();
      needles.forEach((n) => { n.g.rotation.y = n.goal; });
      let sel = -1;
      return {
        select(i) {
          sel = i;
          /* Part 0 and 1 follow whichever block is red / blue now */
          const key = i < 0 ? null : i === 0 ? (s.flipped ? 1 : 0) : i === 1 ? (s.flipped ? 0 : 1) : i;
          focusParts(items, key);
          glowN.material.opacity = i === 4 ? 0.28 : 0;
          ctx.dirty();
        },
        apply(ns) { s = ns; aim(); this.select(sel); },
        tick() {
          let moving = false;
          needles.forEach((n) => {
            let d = n.goal - n.g.rotation.y;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            if (Math.abs(d) > 0.002) {
              n.g.rotation.y += d * 0.08;
              moving = true;
            }
          });
          return moving;
        }
      };
    }
  },

  /* ---------------- Chemistry ---------------- */
  atom: {
    subject: "chemistry",
    cam: [0, 2.2, 8.4],
    target: [0, 0, 0],
    state: { p: 6, n: 6, e: 6 },
    parts: [
      { label: "Protons", color: "#dc2626", text: "Positive particles in the nucleus. The number of protons (the atomic number) decides which element it is." },
      { label: "Neutrons", color: "#64748b", text: "Particles with no charge, also in the nucleus. Changing them makes an isotope of the same element." },
      { label: "Electrons", color: "#2563eb", text: "Tiny negative particles that move around the nucleus. If electrons ≠ protons, the atom becomes an ion." },
      { label: "Shells", color: "#7c3aed", text: "Electrons sit in shells (K, L, M, N). For the first 20 elements they fill as 2, 8, 8, 2." },
      { label: "Valence electrons", color: "#16a34a", text: "Electrons in the outermost shell. They decide how an atom bonds and reacts. A full outer shell (like neon's) makes an atom very stable." }
    ],
    controls: (s) => {
      const step = (k, label, lo, hi) => `<div class="sci-step" role="group" aria-label="${label}">
        <span>${label}</span>
        <button type="button" class="sci-btn sci-btn--sq" data-c="${k}" data-v="-1" aria-label="One fewer ${label.toLowerCase()}"${s[k] <= lo ? " disabled" : ""}>−</button>
        <output>${s[k]}</output>
        <button type="button" class="sci-btn sci-btn--sq" data-c="${k}" data-v="1" aria-label="One more ${label.toLowerCase()}"${s[k] >= hi ? " disabled" : ""}>+</button></div>`;
      const pre = [["H", 1, 0, 1], ["He", 2, 2, 2], ["C", 6, 6, 6], ["O", 8, 8, 8], ["Na", 11, 12, 11], ["Cl⁻", 17, 18, 18], ["Ca²⁺", 20, 20, 18], ["C-14", 6, 8, 6]];
      return `<div class="sci-steps">${step("p", "Protons", 1, 20)}${step("n", "Neutrons", 0, 24)}${step("e", "Electrons", 0, 20)}</div>
        <div class="sci-chips" role="group" aria-label="Try these">${pre.map(([l, p, n, e]) => `<button type="button" class="sci-chip" data-c="preset" data-v="${p},${n},${e}">${l}</button>`).join("")}</div>`;
    },
    info(s) {
      const [sym, name, common] = ELEMENTS[s.p];
      const A = s.p + s.n;
      const q = s.p - s.e;
      const sh = shellsOf(s.e);
      const ion = q === 0 ? "a neutral atom" : `an ion with charge ${q > 0 ? "+" : "−"}${Math.abs(q)} (${q > 0 ? `it lost ${q}` : `it gained ${-q}`} electron${Math.abs(q) === 1 ? "" : "s"})`;
      const iso = s.n === common ? "" : `<p>This is an isotope: <strong>${name}-${A}</strong>${ISOTOPES[`${s.p}-${s.n}`] ? `, ${ISOTOPES[`${s.p}-${s.n}`]}` : ""}. The most common form has ${common} neutron${common === 1 ? "" : "s"}.</p>`;
      const outer = sh[sh.length - 1] || 0;
      const full = sh.length && (outer === 8 || (sh.length === 1 && outer === 2));
      return `<p class="sci-big">${esc(name)} <span>${sym}${q ? (Math.abs(q) > 1 ? sup(Math.abs(q)) : "") + (q > 0 ? "⁺" : "⁻") : ""}</span></p>
        <p>Atomic number <strong>${s.p}</strong> · mass number <strong>${A}</strong> · ${ion}.</p>
        <p>Electron shells: <strong>${sh.length ? sh.join(", ") : "none"}</strong>${sh.length ? ` · ${outer} valence electron${outer === 1 ? "" : "s"}${full ? " (a full outer shell: very stable)" : ""}` : ""}.</p>${iso}`;
    },
    onControl(s, name, value) {
      if (name === "preset") {
        const [p, n, e] = String(value).split(",").map(Number);
        return { p, n, e };
      }
      const lim = { p: [1, 20], n: [0, 24], e: [0, 20] }[name];
      return { ...s, [name]: Math.max(lim[0], Math.min(lim[1], s[name] + Number(value))) };
    },
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const root = new T.Group();
      scene.add(root);
      const pM = std(T, 0xdc2626, { emissive: new T.Color(0xdc2626), emissiveIntensity: 0.02 });
      const nM = std(T, 0x94a3b8, { emissive: new T.Color(0x94a3b8), emissiveIntensity: 0.02 });
      const eM = std(T, 0x2563eb, { emissive: new T.Color(0x3b82f6), emissiveIntensity: 0.35 });
      const vM = std(T, 0x16a34a, { emissive: new T.Color(0x22c55e), emissiveIntensity: 0.35 });
      const ringM = std(T, 0x7c3aed, { transparent: true, opacity: 0.55 });
      const electrons = [];
      let title = null;
      let sel = -1;
      const tilts = [[0.3, 0], [1.15, 0.5], [0.7, -0.9], [1.5, 1.3]];
      const rebuild = () => {
        root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        root.clear();
        electrons.length = 0;
        const N = s.p + s.n;
        const kinds = [];
        for (let i = 0; i < N; i++) kinds.push(i % 2 === 0 ? (kinds.filter((k) => k === "p").length < s.p ? "p" : "n") : (kinds.filter((k) => k === "n").length < s.n ? "n" : "p"));
        const golden = Math.PI * (3 - Math.sqrt(5));
        kinds.forEach((k, i) => {
          const r = 0.2 * Math.cbrt(i);
          const y = N === 1 ? 0 : 1 - (2 * (i + 0.5)) / N;
          const rad = Math.sqrt(1 - y * y);
          const m = ball(T, 0.16, k === "p" ? pM : nM, 18);
          m.position.set(Math.cos(golden * i) * rad * r, y * r, Math.sin(golden * i) * rad * r);
          m.userData.part = k === "p" ? 0 : 1;
          root.add(m);
        });
        const sh = shellsOf(s.e);
        sh.forEach((count, si) => {
          const R = 1.25 + si * 0.75;
          const ring = new T.Mesh(new T.TorusGeometry(R, 0.012, 8, 120), ringM);
          const g = new T.Group();
          g.rotation.set(tilts[si][0], tilts[si][1], 0);
          ring.rotation.x = Math.PI / 2;
          g.add(ring);
          ring.userData.part = 3;
          const outer = si === sh.length - 1;
          for (let k = 0; k < count; k++) {
            const e = ball(T, 0.1, outer ? vM : eM, 16);
            e.userData = { part: outer ? [2, 4] : 2, R, a: (k / count) * Math.PI * 2, w: 0.9 / (si + 1) };
            e.position.set(Math.cos(e.userData.a) * R, 0, Math.sin(e.userData.a) * R);
            g.add(e);
            electrons.push(e);
          }
          root.add(g);
        });
        if (title) { scene.remove(title); title.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(title), 1); }
        const [sym, name] = ELEMENTS[s.p];
        title = labelSprite(T, `${name} · ${sym}`, "#7c3aed", 0.38);
        title.position.set(0, 1.4 + sh.length * 0.75, 0);
        scene.add(title);
        ctx.labels.push(title);
        paint();
      };
      const paint = () => {
        root.traverse((o) => {
          if (!o.material || o.userData.part === undefined) return;
          const part = o.userData.part;
          const on = sel < 0 || part === sel || (Array.isArray(part) && part.includes(sel));
          o.scale.setScalar(on && sel >= 0 ? 1.25 : 1);
        });
        [pM, nM, eM, vM].forEach((m) => { m.transparent = true; m.opacity = 1; });
        if (sel >= 0) {
          pM.opacity = sel === 0 ? 1 : 0.2;
          nM.opacity = sel === 1 ? 1 : 0.2;
          eM.opacity = sel === 2 ? 1 : 0.2;
          vM.opacity = sel === 2 || sel === 4 ? 1 : 0.2;
          ringM.opacity = sel === 3 ? 1 : 0.2;
        } else ringM.opacity = 0.55;
        ctx.dirty();
      };
      rebuild();
      let last = 0;
      return {
        select(i) { sel = i; paint(); },
        apply(ns) { s = ns; rebuild(); },
        tick(time) {
          if (reduced) return false;
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          electrons.forEach((e) => {
            e.userData.a += dt * e.userData.w;
            e.position.set(Math.cos(e.userData.a) * e.userData.R, 0, Math.sin(e.userData.a) * e.userData.R);
          });
          root.rotation.y += dt * 0.12;
          return true;
        }
      };
    }
  },

  molecules: {
    subject: "chemistry",
    cam: [0, 1.4, 6.4],
    target: [0, 0, 0],
    parts: MOLECULES.map((m) => ({ label: `${m.f} · ${m.name}`, color: "#7c3aed", text: m.text })),
    build(ctx) {
      const { T, scene } = ctx;
      const root = new T.Group();
      scene.add(root);
      const bondM = std(T, 0x9ca3af);
      const atom = (el, p) => {
        const [hex, r] = ATOM_LOOK[el];
        const m = ball(T, r, std(T, hex, { roughness: 0.3 }), 28);
        m.position.copy(p);
        root.add(m);
        const lab = labelSprite(T, el, hex === "#e5e7eb" ? "#64748b" : hex, 0.22);
        lab.position.copy(p).add(new T.Vector3(0, r + 0.2, 0));
        root.add(lab);
        ctx.labels.push(lab);
        return m;
      };
      const bond = (a, b, order = 1) => {
        if (order === 1) return root.add(rod(T, a, b, 0.07, bondM));
        const d = new T.Vector3().subVectors(b, a).normalize();
        const off = new T.Vector3(0, 0, 1).cross(d).normalize().multiplyScalar(0.09);
        if (off.lengthSq() < 1e-6) off.set(0, 0.09, 0);
        root.add(rod(T, a.clone().add(off), b.clone().add(off), 0.05, bondM));
        root.add(rod(T, a.clone().sub(off), b.clone().sub(off), 0.05, bondM));
      };
      const V3 = (x, y, z) => new T.Vector3(x, y, z);
      const tet = [V3(1, 1, 1), V3(1, -1, -1), V3(-1, 1, -1), V3(-1, -1, 1)].map((v) => v.normalize());
      const show = (i) => {
        root.children.forEach((o) => { if (o.isSprite) { o.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(o), 1); } });
        root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        root.clear();
        root.rotation.set(0, 0, 0);
        const id = MOLECULES[i].id;
        const O = V3(0, 0, 0);
        if (id === "h2o") {
          const a = (104.5 / 2) * (Math.PI / 180);
          const h1 = V3(Math.sin(a), -Math.cos(a), 0).multiplyScalar(1.1);
          const h2 = V3(-Math.sin(a), -Math.cos(a), 0).multiplyScalar(1.1);
          atom("O", O); atom("H", h1); atom("H", h2); bond(O, h1); bond(O, h2);
        } else if (id === "co2") {
          const a = V3(1.3, 0, 0), b = V3(-1.3, 0, 0);
          atom("C", O); atom("O", a); atom("O", b); bond(O, a, 2); bond(O, b, 2);
        } else if (id === "ch4") {
          atom("C", O);
          tet.forEach((d) => { const p = d.clone().multiplyScalar(1.15); atom("H", p); bond(O, p); });
        } else if (id === "nh3") {
          atom("N", O);
          tet.slice(1).forEach((d) => { const p = d.clone().multiplyScalar(1.1); atom("H", p); bond(O, p); });
          const lone = ball(T, 0.32, new T.MeshStandardMaterial({ color: 0xa855f7, transparent: true, opacity: 0.35, depthWrite: false }), 24);
          lone.scale.set(1, 1.5, 1);
          lone.position.copy(tet[0]).multiplyScalar(0.75);
          lone.quaternion.setFromUnitVectors(V3(0, 1, 0), tet[0]);
          root.add(lone);
          root.quaternion.setFromUnitVectors(tet[0], V3(0, 1, 0));
        } else if (id === "o2") {
          const a = V3(0.62, 0, 0), b = V3(-0.62, 0, 0);
          atom("O", a); atom("O", b); bond(a, b, 2);
        } else if (id === "nacl") {
          const sp = 0.95;
          const lineM = new T.MeshBasicMaterial({ color: 0x94a3b8 });
          for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
            const el = (x + y + z + 3) % 2 === 0 ? "Na" : "Cl";
            const [hex, r] = ATOM_LOOK[el];
            const m = ball(T, r * 0.7, std(T, hex, { roughness: 0.3 }), 22);
            m.position.set(x * sp, y * sp, z * sp);
            root.add(m);
            if (x < 1) root.add(rod(T, V3(x * sp, y * sp, z * sp), V3((x + 1) * sp, y * sp, z * sp), 0.015, lineM));
            if (y < 1) root.add(rod(T, V3(x * sp, y * sp, z * sp), V3(x * sp, (y + 1) * sp, z * sp), 0.015, lineM));
            if (z < 1) root.add(rod(T, V3(x * sp, y * sp, z * sp), V3(x * sp, y * sp, (z + 1) * sp), 0.015, lineM));
          }
          const l1 = labelSprite(T, "Na⁺", "#a855f7", 0.24);
          l1.position.set(-sp, sp + 0.45, -sp);
          const l2 = labelSprite(T, "Cl⁻", "#16a34a", 0.24);
          l2.position.set(0, sp + 0.45, -sp);
          root.add(l1, l2);
          ctx.labels.push(l1, l2);
          root.rotation.set(0.45, 0.6, 0);
        }
        ctx.dirty();
      };
      let last = 0;
      return {
        select(i) { show(Math.max(0, i)); },
        tick(time) {
          if (reduced) return false;
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          root.rotateOnWorldAxis(new T.Vector3(0, 1, 0), dt * 0.35);
          return true;
        }
      };
    }
  },

  /* ---------------- Biology ---------------- */
  cell: {
    subject: "biology",
    cam: [0, 2.6, 7.4],
    target: [0, 0, 0],
    state: { mode: "animal" },
    parts: (s) => CELL_LISTS[s.mode].map((k) => ({ key: k, label: CELL_PARTS[k][0], color: CELL_PARTS[k][1], text: CELL_PARTS[k][2] })),
    controls: (s) => `<div class="sci-seg" role="group" aria-label="Type of cell">
      <button type="button" class="sci-btn" data-c="mode" data-v="animal" aria-pressed="${s.mode === "animal"}">🐾 Animal cell</button>
      <button type="button" class="sci-btn" data-c="mode" data-v="plant" aria-pressed="${s.mode === "plant"}">🌿 Plant cell</button></div>`,
    info: (s) => s.mode === "plant"
      ? "<p>Only plant cells have a <strong>cell wall</strong>, <strong>chloroplasts</strong> and one <strong>large central vacuole</strong>.</p>"
      : "<p>Animal cells have no cell wall, so they can have many shapes. Switch to the plant cell to compare.</p>",
    onControl: (s, name, value) => ({ ...s, mode: value }),
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const root = new T.Group();
      scene.add(root);
      let items = [];
      let rnd = 7;
      const r = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      const add = (mesh, key, base = 1) => { root.add(mesh); items.push({ mesh, part: key, base }); mesh.userData.key = key; return mesh; };
      const mat = (key, opacity = 1, extra = {}) => std(T, CELL_PARTS[key][1], { transparent: opacity < 1, opacity, emissive: new T.Color(CELL_PARTS[key][1]), emissiveIntensity: 0.02, ...extra });
      const build = () => {
        root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        root.clear();
        items = [];
        rnd = 7;
        const plant = s.mode === "plant";
        let inside;
        if (plant) {
          add(new T.Mesh(new T.RoundedBoxGeometry(4.8, 3.1, 3, 4, 0.25), mat("wall", 0.22, { depthWrite: false })), "wall", 0.22);
          add(new T.Mesh(new T.RoundedBoxGeometry(4.55, 2.85, 2.75, 4, 0.22), mat("membrane", 0.16, { depthWrite: false })), "membrane", 0.16);
          const vac = add(ball(T, 1, mat("vacuole", 0.45, { depthWrite: false }), 32), "vacuole", 0.45);
          vac.scale.set(1.35, 0.95, 0.95);
          vac.position.set(0.35, 0, 0);
          inside = (p) => { p.set((r() - 0.5) * 4, (r() - 0.5) * 2.4, (r() - 0.5) * 2.3); return Math.abs(p.x - 0.35) > 1.5 || Math.abs(p.y) > 1.05 || Math.abs(p.z) > 1.05; };
        } else {
          const mem = add(ball(T, 1, mat("membrane", 0.2, { depthWrite: false }), 40), "membrane", 0.2);
          mem.scale.set(2.5, 1.7, 1.9);
          inside = (p) => { p.set((r() - 0.5) * 4.4, (r() - 0.5) * 2.9, (r() - 0.5) * 3.2); return (p.x / 2.35) ** 2 + (p.y / 1.55) ** 2 + (p.z / 1.75) ** 2 < 1; };
        }
        const nucPos = plant ? new T.Vector3(-1.55, 0.35, 0.3) : new T.Vector3(-0.2, 0.1, 0);
        const nuc = add(ball(T, plant ? 0.6 : 0.72, mat("nucleus", 0.9), 32), "nucleus", 0.9);
        nuc.position.copy(nucPos);
        const nucleolus = add(ball(T, plant ? 0.22 : 0.26, std(T, 0x4c1d95), 20), "nucleus", 1);
        nucleolus.position.copy(nucPos).add(new T.Vector3(0.15, 0.12, 0.25));
        const spot = (count, test, make) => {
          let made = 0;
          const p = new T.Vector3();
          for (let k = 0; k < 400 && made < count; k++) {
            if (!test(p)) continue;
            if (p.distanceTo(nucPos) < 1.05) continue;
            make(p.clone(), made++);
          }
        };
        spot(plant ? 3 : 5, inside, (p) => {
          const m = add(ball(T, 1, mat("mito"), 20), "mito");
          m.scale.set(0.42, 0.17, 0.17);
          m.position.copy(p);
          m.rotation.set(r() * 3, r() * 3, r() * 3);
        });
        if (plant) spot(8, inside, (p) => {
          const m = add(ball(T, 1, mat("chloro"), 20), "chloro");
          m.scale.set(0.36, 0.16, 0.24);
          m.position.copy(p);
          m.rotation.set(r() * 3, r() * 3, r() * 3);
        });
        if (!plant) spot(4, inside, (p) => {
          const m = add(ball(T, 0.15, mat("lyso"), 16), "lyso");
          m.position.copy(p);
        });
        /* Golgi: a stack of curved discs */
        const gPos = plant ? new T.Vector3(-1.1, -0.85, -0.6) : new T.Vector3(1.2, -0.55, 0.5);
        for (let k = 0; k < 4; k++) {
          const d = add(new T.Mesh(new T.TorusGeometry(0.42 - k * 0.04, 0.05, 8, 24, Math.PI * 1.1), mat("golgi")), "golgi");
          d.position.copy(gPos).add(new T.Vector3(0, k * 0.13, 0));
          d.rotation.set(Math.PI / 2, 0, 0.3);
        }
        /* ER: wavy tubes around the nucleus */
        for (let k = 0; k < 3; k++) {
          const pts = [];
          for (let a = 0; a <= 12; a++) {
            const t = a / 12;
            const ang = -1.2 + t * 2.4 + k * 0.4;
            const R = (plant ? 0.85 : 1.0) + k * 0.16;
            pts.push(nucPos.clone().add(new T.Vector3(Math.cos(ang) * R, Math.sin(t * 9) * 0.08 + (k - 1) * 0.18, Math.sin(ang) * R)));
          }
          add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.045, 8, false), mat("er")), "er");
        }
        /* Ribosomes: many tiny dots */
        if (!plant) {
          const geo = new T.SphereGeometry(0.035, 8, 6);
          const inst = new T.InstancedMesh(geo, mat("ribo"), 140);
          const m4 = new T.Matrix4();
          let n = 0;
          const p = new T.Vector3();
          for (let k = 0; k < 2000 && n < 140; k++) {
            if (!inside(p) || p.distanceTo(nucPos) < 0.8) continue;
            m4.makeTranslation(p.x, p.y, p.z);
            inst.setMatrixAt(n++, m4);
          }
          inst.count = n;
          add(inst, "ribo");
        }
        ctx.dirty();
      };
      build();
      return {
        select(i, part) { focusParts(items, part?.key ?? null); ctx.dirty(); },
        apply(ns) { s = ns; build(); },
        meshes: () => items.map((x) => x.mesh)
      };
    }
  },

  dna: {
    subject: "biology",
    steps: true,
    cam: [2.1, 0.4, 11.4],
    target: [2.1, 0, 0],
    parts: [
      { label: "Double helix", color: "#7c3aed", text: "DNA is two long strands twisted around each other like a spiral ladder. It stores the cell's instructions as a code written in four bases." },
      { label: "Base pairs", color: "#15803d", text: "The rungs are pairs of bases. A (red) always pairs with T (yellow), and G (green) always pairs with C (blue)." },
      { label: "Unzipping", color: "#c2410c", text: "To use a gene, an enzyme called helicase unzips the two strands by breaking the weak bonds between the base pairs." },
      { label: "Copying to mRNA", color: "#7e22ce", text: "RNA polymerase builds a matching messenger RNA (mRNA) copy of one strand. This is transcription. RNA uses U (uracil, purple) instead of T." },
      { label: "Reading the code", color: "#0369a1", text: "The mRNA leaves the nucleus. A ribosome reads it three bases at a time (a codon), and each codon adds one amino acid. This is translation." },
      { label: "Protein", color: "#be185d", text: "The chain of amino acids folds into a protein, such as an enzyme or the haemoglobin in your blood." }
    ],
    build(ctx) {
      const { T, scene } = ctx;
      const SEQ = "ATGCGTACCTGAATGC";
      const COMP = { A: "T", T: "A", G: "C", C: "G" };
      const RNA = { A: "U", T: "A", G: "C", C: "G" };
      const COL = { A: 0xef4444, T: 0xeab308, G: 0x22c55e, C: 0x3b82f6, U: 0xa855f7 };
      const R = 0.95;
      const n = SEQ.length;
      const yOf = (i) => -3.2 + (6.4 * i) / (n - 1);
      const angOf = (i) => i * 0.62;
      const helix = (i, off) => new T.Vector3(Math.cos(angOf(i) + off) * R, yOf(i), Math.sin(angOf(i) + off) * R);
      const objs = [];
      const nucleotide = (base, backColor) => {
        const g = new T.Group();
        g.add(ball(T, 0.13, std(T, backColor), 14));
        const rung = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, R * 0.92, 10), std(T, COL[base]));
        rung.rotation.z = Math.PI / 2;
        rung.position.x = -R * 0.46;
        g.add(rung);
        scene.add(g);
        return g;
      };
      const mk = (g, targets) => { const o = { g, targets, rot: g.rotation.y }; objs.push(o); return o; };
      /* phase targets: function(phase) -> { p, ry, s } */
      for (let i = 0; i < n; i++) {
        const a = SEQ[i];
        const pa = helix(i, 0);
        const A = nucleotide(a, 0x6d28d9);
        A.position.copy(pa);
        A.rotation.y = -angOf(i);
        mk(A, () => ({ p: pa, ry: -angOf(i), s: 1 }));
        const pb = helix(i, Math.PI);
        const radial = new T.Vector3(Math.cos(angOf(i) + Math.PI), 0, Math.sin(angOf(i) + Math.PI));
        const out = pb.clone().addScaledVector(radial, 0.75);
        const away = pb.clone().addScaledVector(radial, 1.7);
        const B = nucleotide(COMP[a], 0x0f766e);
        B.position.copy(pb);
        B.rotation.y = -(angOf(i) + Math.PI);
        mk(B, (ph) => ({ p: ph === 2 ? out : ph === 3 ? away : pb, ry: -(angOf(i) + Math.PI), s: 1, delay: ph === 2 ? (n - 1 - i) * 0.05 : 0 }));
        const M = nucleotide(RNA[a], 0xc2410c);
        M.position.copy(pb);
        M.scale.setScalar(0.001);
        const line = new T.Vector3(3.2, yOf(i), 0);
        mk(M, (ph) => ({ p: ph >= 4 ? line : pb, ry: ph >= 4 ? Math.PI : -(angOf(i) + Math.PI), s: ph >= 3 ? 1 : 0.001, delay: ph === 3 ? i * 0.06 : 0 }));
      }
      const ribo = new T.Group();
      const big = ball(T, 0.55, std(T, 0x0284c7, { transparent: true, opacity: 0.85 }), 24);
      big.scale.set(1, 0.75, 1);
      const small = ball(T, 0.38, std(T, 0x38bdf8, { transparent: true, opacity: 0.85 }), 24);
      small.scale.set(1, 0.7, 1);
      small.position.set(0, -0.55, 0);
      ribo.add(big, small);
      ribo.position.set(3.3, -3.2, 0);
      ribo.scale.setScalar(0.001);
      scene.add(ribo);
      const AA = [0xdb2777, 0xf59e0b, 0x10b981, 0x6366f1, 0xef4444];
      const amino = AA.map((c, k) => {
        const m = ball(T, 0.22, std(T, c), 20);
        m.scale.setScalar(0.001);
        scene.add(m);
        const chain = new T.Vector3(4.7, -2.4 + k * 1.15, 0);
        const fold = new T.Vector3(5.1 + Math.cos(k * 2.4) * 0.5, Math.sin(k * 2.4) * 0.5 + (k - 2) * 0.14, Math.sin(k * 1.7) * 0.45);
        return mk(m, (ph) => ({ p: ph >= 5 ? fold : chain, ry: 0, s: ph >= 4 ? 1 : 0.001, delay: ph === 4 ? k * 0.5 : 0 }));
      });
      const bondM = std(T, 0xf9a8d4);
      const bonds = [];
      for (let k = 0; k < AA.length - 1; k++) {
        const b = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8), bondM);
        b.visible = false;
        scene.add(b);
        bonds.push(b);
      }
      let label = null;
      let phase = 0;
      let since = 0;
      const LAB = [["Double helix", "#7c3aed", [0, 3.7, 0]], ["A–T and G–C pairs", "#15803d", [0, 3.7, 0]], ["Helicase unzips", "#c2410c", [0, 3.7, 0]], ["mRNA copy", "#7e22ce", [0, 3.7, 0]], ["Ribosome reads codons", "#0369a1", [3.2, 3.7, 0]], ["Protein", "#be185d", [5.1, 1.5, 0]]];
      const setLabel = () => {
        if (label) { scene.remove(label); label.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(label), 1); }
        const [t, c, p] = LAB[phase];
        label = labelSprite(T, t, c, 0.34);
        label.position.set(...p);
        scene.add(label);
        ctx.labels.push(label);
      };
      const snap = () => objs.forEach((o) => {
        const t = o.targets(phase);
        o.g.position.copy(t.p);
        o.g.rotation.y = t.ry;
        o.g.scale.setScalar(t.s);
      });
      let last = 0;
      return {
        select(i) {
          phase = Math.max(0, i);
          since = 0;
          setLabel();
          if (reduced) snap();
          ctx.dirty();
        },
        tick(time) {
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          since += dt;
          let moving = false;
          if (!reduced) {
            objs.forEach((o) => {
              const t = o.targets(phase);
              if (t.delay && since < t.delay) return;
              if (o.g.position.distanceTo(t.p) > 0.002) { o.g.position.lerp(t.p, 0.07); moving = true; }
              const d = Math.atan2(Math.sin(t.ry - o.g.rotation.y), Math.cos(t.ry - o.g.rotation.y));
              if (Math.abs(d) > 0.002) { o.g.rotation.y += d * 0.07; moving = true; }
              const sc = o.g.scale.x + (t.s - o.g.scale.x) * 0.1;
              if (Math.abs(sc - t.s) > 0.002) { o.g.scale.setScalar(sc); moving = true; } else o.g.scale.setScalar(t.s);
            });
          }
          /* Ribosome slides along the mRNA in phase 4 */
          const showRibo = phase === 4;
          const rs = ribo.scale.x + ((showRibo ? 1 : 0.001) - ribo.scale.x) * (reduced ? 1 : 0.1);
          ribo.scale.setScalar(rs);
          if (showRibo) {
            ribo.position.y = reduced ? 0 : -3.2 + ((since * 0.9) % 6.4);
            moving = true;
          } else if (rs > 0.01) moving = true;
          /* Peptide bonds between amino acids */
          bonds.forEach((b, k) => {
            const a = amino[k].g, c = amino[k + 1].g;
            b.visible = phase >= 4 && a.scale.x > 0.5 && c.scale.x > 0.5;
            if (!b.visible) return;
            const d = new T.Vector3().subVectors(c.position, a.position);
            b.position.copy(a.position).addScaledVector(d, 0.5);
            b.scale.set(1, d.length(), 1);
            b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
          });
          return moving;
        }
      };
    }
  },

  body: {
    subject: "biology",
    cam: [0, 1.0, 6.6],
    target: [0, 0.75, 0],
    parts: ORGANS.map(([key, label, color, text]) => ({ key, label, color, text })),
    build(ctx) {
      const { T, scene } = ctx;
      const items = [];
      const add = (mesh, key, base = 1) => { scene.add(mesh); items.push({ mesh, part: key, base }); mesh.userData.key = key; return mesh; };
      const look = Object.fromEntries(ORGANS.map(([k, , c]) => [k, c]));
      const om = (k, extra = {}) => std(T, look[k], { emissive: new T.Color(look[k]), emissiveIntensity: 0.02, roughness: 0.5, ...extra });
      const skinM = std(T, isDark() ? 0xfcd9b6 : 0xd6a77a, { transparent: true, opacity: 0.16, depthWrite: false });
      const head = ball(T, 0.58, skinM, 32);
      head.position.set(0, 2.62, 0);
      const torso = ball(T, 1, skinM, 40);
      torso.scale.set(1.25, 1.85, 0.7);
      torso.position.set(0, 0.55, 0);
      const neck = rod(T, new T.Vector3(0, 2.05, 0), new T.Vector3(0, 2.3, 0), 0.22, skinM);
      scene.add(head, torso, neck);
      const shape = (k, scale, pos, rot = [0, 0, 0]) => {
        const m = add(ball(T, 1, om(k), 28), k);
        m.scale.set(...scale);
        m.position.set(...pos);
        m.rotation.set(...rot);
        return m;
      };
      shape("brain", [0.44, 0.34, 0.42], [0, 2.7, 0]);
      shape("lungs", [0.36, 0.72, 0.32], [-0.46, 1.25, 0]);
      shape("lungs", [0.33, 0.68, 0.3], [0.48, 1.22, 0]);
      const heart = shape("heart", [0.25, 0.3, 0.23], [0.14, 1.02, 0.24], [0, 0, -0.5]);
      shape("liver", [0.58, 0.27, 0.34], [-0.35, 0.42, 0.14], [0, 0, 0.22]);
      shape("stomach", [0.34, 0.25, 0.24], [0.4, 0.33, 0.18], [0, 0, -0.5]);
      shape("kidneys", [0.15, 0.24, 0.12], [-0.42, 0.0, -0.3]);
      shape("kidneys", [0.15, 0.24, 0.12], [0.42, 0.0, -0.3]);
      const P = (x, y, z) => new T.Vector3(x, y, z);
      const large = [P(-0.62, -0.9, 0.15), P(-0.68, -0.35, 0.18), P(-0.6, 0.06, 0.2), P(0, 0.12, 0.24), P(0.6, 0.06, 0.2), P(0.68, -0.35, 0.18), P(0.6, -0.85, 0.15), P(0.15, -1.05, 0.15)];
      add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(large), 80, 0.1, 10, false), om("large")), "large");
      const small = [];
      for (let k = 0; k <= 40; k++) {
        const t = k / 40;
        const row = Math.floor(t * 5);
        const along = (t * 5) % 1;
        const x = (row % 2 === 0 ? along : 1 - along) * 0.82 - 0.41;
        small.push(P(x, -0.18 - row * 0.15 + Math.sin(along * Math.PI) * 0.03, 0.3 + Math.sin(t * 30) * 0.04));
      }
      add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(small), 200, 0.055, 8, false), om("small")), "small");
      let label = null;
      let beat = 0;
      let last = 0;
      return {
        select(i, part) {
          focusParts(items, part?.key ?? null);
          if (label) { scene.remove(label); label.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(label), 1); label = null; }
          if (part) {
            const m = items.find((x) => x.part === part.key).mesh;
            label = labelSprite(T, part.label, part.color, 0.3);
            label.position.copy(m.position).add(new T.Vector3(1.35 * Math.sign(m.position.x || 1), 0.15, 0.4));
            if (part.key === "brain") label.position.set(1.2, 2.9, 0.3);
            scene.add(label);
            ctx.labels.push(label);
          }
          ctx.dirty();
        },
        tick(time) {
          if (reduced) return false;
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          beat += dt * 1.2 * Math.PI * 2;
          const k = 1 + Math.max(0, Math.sin(beat)) * 0.08;
          heart.scale.set(0.25 * k, 0.3 * k, 0.23 * k);
          return true;
        }
      };
    }
  },
  /* ---------------- Space ---------------- */
  solar: {
    subject: "space",
    cam: [0, 8.6, 15.4],
    target: [0, -0.9, 0],
    state: { speed: 1, paused: false },
    fmt: { speed: (v) => `${v}×` },
    parts: [{ key: "sun", label: "Sun", color: "#d97706", text: SUN_TEXT }, ...PLANETS.map(([key, label, color, , , , text]) => ({ key, label, color, text }))],
    controls: (s) => `
      <label class="sci-range">Time speed <output>${s.speed}×</output><input aria-label="Time speed" type="range" min="0.25" max="4" step="0.25" value="${s.speed}" data-c="speed" /></label>
      <button type="button" class="sci-btn sci-btn--ghost" data-c="pause" aria-pressed="${s.paused}">${s.paused ? "▶ Play the orbits" : "❚❚ Pause the orbits"}</button>`,
    info(s) {
      const e = 12 / s.speed;
      const n = (12 * 164.8) / s.speed / 60;
      return `<p>At this speed one Earth year takes <strong>${e < 10 ? e.toFixed(1) : Math.round(e)} seconds</strong>, and Neptune needs about <strong>${Math.round(n)} minutes</strong> to go round once. The farther a planet is, the slower it moves.</p>
        <p class="sci-muted">Sizes and distances are squeezed to fit. If the Sun were a football, the Earth would be a 2 mm peppercorn about 24 m away, and Neptune would be about 700 m away.</p>`;
    },
    onControl(s, name, value) {
      if (name === "pause") return { ...s, paused: !s.paused };
      return { ...s, [name]: Number(value) };
    },
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const items = [];
      const add = (obj, key, base = 1, parent = scene) => { parent.add(obj); items.push({ mesh: obj, part: key, base }); obj.userData.key = key; return obj; };
      starfield(T, scene);
      const sun = add(ball(T, 1.05, new T.MeshBasicMaterial({ color: 0xfbbf24 }), 40), "sun");
      sun.userData.size = 1.05;
      scene.add(glow(T, "#fbbf24", 4.8));
      const rows = PLANETS.map(([key, , color, r, size, year], i) => {
        const ring = new T.Mesh(new T.TorusGeometry(r, 0.013, 6, 200), new T.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 }));
        ring.rotation.x = Math.PI / 2;
        add(ring, key, 0.55);
        const body = add(ball(T, size, std(T, color, { roughness: 0.75, emissive: new T.Color(color), emissiveIntensity: 0.02 }), 32), key);
        body.userData.size = size;
        if (key === "saturn") {
          const rg = new T.Mesh(new T.TorusGeometry(size * 1.75, size * 0.45, 2, 64), std(T, 0xe7d7a8, { roughness: 0.8 }));
          rg.scale.z = 0.08;
          rg.rotation.x = Math.PI / 2 - 0.45;
          add(rg, key, 0.9, body);
        }
        if (key === "earth") {
          const moon = ball(T, 0.07, std(T, 0xcbd5e1), 16);
          moon.position.set(0.44, 0.05, 0);
          add(moon, key, 1, body);
        }
        return { key, r, year, body, a: i * 2.1 + 0.6 };
      });
      const place = () => rows.forEach((p) => p.body.position.set(Math.cos(p.a) * p.r, 0, -Math.sin(p.a) * p.r));
      place();
      let label = null;
      let follow = null;
      let last = 0;
      const moveLabel = () => {
        if (label && follow) label.position.copy(follow.position).add(new T.Vector3(0, follow.userData.size + 0.45, 0));
      };
      return {
        select(i, part) {
          focusParts(items, part?.key ?? null);
          if (label) { scene.remove(label); label.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(label), 1); label = null; }
          if (part) {
            follow = part.key === "sun" ? sun : rows.find((p) => p.key === part.key).body;
            label = labelSprite(T, part.label, part.color, 0.3);
            scene.add(label);
            ctx.labels.push(label);
            moveLabel();
          }
          ctx.dirty();
        },
        apply(ns) { s = ns; ctx.dirty(); },
        tick(time) {
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          if (reduced || s.paused) return false;
          rows.forEach((p) => {
            p.a += (dt * s.speed * Math.PI * 2) / (12 * p.year);
            p.body.rotation.y += dt * 1.5;
          });
          place();
          moveLabel();
          return true;
        }
      };
    }
  },

  moon: {
    subject: "space",
    steps: true,
    cam: [0.6, 6.4, 9.8],
    target: [-0.6, -0.3, 0],
    parts: MOON_STEPS.map(([label, color, text]) => ({ label, color, text })),
    build(ctx) {
      const { T, scene } = ctx;
      scene.environment = null;
      scene.children.forEach((o) => { if (o.isLight) o.intensity = o.isHemisphereLight ? 0.22 : 0; });
      const light = new T.DirectionalLight(0xffffff, 3.2);
      light.position.set(-10, 0, 0);
      scene.add(light);
      starfield(T, scene, 220, 36);
      const sunBall = ball(T, 0.8, new T.MeshBasicMaterial({ color: 0xfbbf24 }), 32);
      sunBall.position.set(-8.6, 0, 0);
      scene.add(sunBall);
      const halo = glow(T, "#fbbf24", 3.6);
      halo.position.copy(sunBall.position);
      scene.add(halo);
      for (let k = -2; k <= 2; k++) scene.add(rod(T, new T.Vector3(-7.5, k * 0.7, 0), new T.Vector3(-4.9, k * 0.7, 0), 0.014, new T.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.6 })));
      const earth = ball(T, 1, std(T, 0x2563eb, { roughness: 0.6 }), 48);
      scene.add(earth);
      land(T, earth, 1);
      const R = 3.4;
      const orbit = new T.Group();
      scene.add(orbit);
      const ring = new T.Mesh(new T.TorusGeometry(R, 0.013, 6, 160), new T.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.6 }));
      ring.rotation.x = Math.PI / 2;
      orbit.add(ring);
      const moonMat = std(T, 0xd1d5db, { roughness: 0.9 });
      const moon = ball(T, 0.42, moonMat, 40);
      orbit.add(moon);
      const shade = new T.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.32, depthWrite: false });
      const moonShadow = new T.Mesh(new T.ConeGeometry(0.42, R - 1, 32, 1, true), shade);
      moonShadow.rotation.z = -Math.PI / 2;
      moonShadow.position.set(-(R + 1) / 2, 0, 0);
      scene.add(moonShadow);
      const spot = new T.Mesh(new T.CircleGeometry(0.17, 24), new T.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.75 }));
      spot.rotation.y = -Math.PI / 2;
      spot.position.set(-1.006, 0, 0);
      scene.add(spot);
      const earthShadow = new T.Mesh(new T.ConeGeometry(1, 5.2, 40, 1, true), shade);
      earthShadow.rotation.z = -Math.PI / 2;
      earthShadow.position.set(2.6, 0, 0);
      scene.add(earthShadow);
      [[labelSprite(T, "Sunlight", "#d97706", 0.26), [-6.2, 1.55, 0]], [labelSprite(T, "Earth", "#2563eb", 0.26), [0, 1.55, 0]]].forEach(([sp, p]) => { sp.position.set(...p); scene.add(sp); ctx.labels.push(sp); });
      const moonLabel = labelSprite(T, "Moon", "#64748b", 0.24);
      scene.add(moonLabel);
      ctx.labels.push(moonLabel);
      const want = MOON_STEPS.map((x) => x[3] * Math.PI);
      let ang = want[0];
      let goal = ang;
      let step = 0;
      let last = 0;
      const tmp = new T.Vector3();
      const place = () => {
        moon.position.set(Math.cos(ang) * R, 0, -Math.sin(ang) * R);
        orbit.updateMatrixWorld(true);
        moon.getWorldPosition(tmp);
        moonLabel.position.copy(tmp).add(new T.Vector3(0, 0.82, 0));
      };
      const look = () => {
        moonShadow.visible = spot.visible = step === 5;
        earthShadow.visible = step === 6 || step === 7;
        moonMat.color.set(step === 6 ? 0x9a3412 : 0xd1d5db);
        moonMat.emissive.set(step === 6 ? 0x7c2d12 : 0x000000);
        moonMat.emissiveIntensity = step === 6 ? 0.55 : 0;
        orbit.rotation.z = step === 7 ? 0.15 : 0;
      };
      const inset = () => {
        const box = ctx.root?.querySelector(".sci3d__text");
        if (!box) return;
        box.querySelector(".sci-phase")?.remove();
        box.insertAdjacentHTML("beforeend", phaseSvg(step, want[step]));
      };
      place();
      return {
        select(i) {
          step = Math.max(0, i);
          goal = want[step];
          look();
          inset();
          if (reduced) { ang = goal; place(); }
          ctx.dirty();
        },
        tick(time) {
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          if (reduced) return false;
          earth.rotation.y += dt * 0.3;
          if (Math.abs(goal - ang) > 0.002) {
            ang += Math.sign(goal - ang) * Math.min(Math.abs(goal - ang), dt * Math.max(0.9, Math.abs(goal - ang) * 1.6));
            place();
          }
          return true;
        }
      };
    }
  },

  orbits: {
    subject: "space",
    cam: [0, 3.6, 11.2],
    target: [0, 0, 0],
    state: { speed: 0.5 },
    fmt: { speed: (v) => `${v}×` },
    parts: ORBITS.map(([key, label, color, , , , , text]) => ({ key, label, color, text })),
    controls: (s) => `<label class="sci-range">Time speed <output>${s.speed}×</output><input aria-label="Time speed" type="range" min="0.25" max="2" step="0.25" value="${s.speed}" data-c="speed" /></label>`,
    info: (s) => `<p>Here one turn of the Earth (one day) takes <strong>${Math.round(24 / s.speed)} seconds</strong>. In that time the space station goes round about 16 times, but the geostationary satellite goes round once, so it stays above India (the orange dot).</p>
      <p class="sci-muted">Orbit sizes are to scale with the Earth; the two lowest are drawn a little higher so you can see them, and the satellites are drawn much bigger.</p>`,
    onControl: (s, name, value) => ({ ...s, [name]: Number(value) }),
    build(ctx, state) {
      const { T, scene } = ctx;
      let s = state;
      const items = [];
      const add = (obj, key, base, parent) => { parent.add(obj); items.push({ mesh: obj, part: key, base }); obj.userData.key = key; return obj; };
      starfield(T, scene, 240, 34);
      const RE = 0.75;
      const earthG = new T.Group();
      scene.add(earthG);
      earthG.add(ball(T, RE, std(T, 0x2563eb, { roughness: 0.6 }), 48));
      land(T, earthG, RE);
      const lon = (78 * Math.PI) / 180;
      const lat = (21 * Math.PI) / 180;
      const india = ball(T, 0.06, std(T, 0xea580c, { emissive: new T.Color(0xea580c), emissiveIntensity: 0.6 }), 12);
      india.position.set(RE * Math.cos(lat) * Math.cos(lon), RE * Math.sin(lat), -RE * Math.cos(lat) * Math.sin(lon));
      earthG.add(india);
      const satMesh = (color) => {
        const g = new T.Group();
        g.add(new T.Mesh(new T.BoxGeometry(0.11, 0.11, 0.11), std(T, 0xfbbf24, { metalness: 0.4, roughness: 0.35 })));
        const panel = std(T, color, { roughness: 0.4, emissive: new T.Color(color), emissiveIntensity: 0.15 });
        [-1, 1].forEach((k) => {
          const p = new T.Mesh(new T.BoxGeometry(0.2, 0.012, 0.08), panel);
          p.position.x = k * 0.16;
          g.add(p);
        });
        return g;
      };
      const GEO = 6.61;
      const list = ORBITS.map(([key, , color, vis, real, inc, phases]) => {
        const g = new T.Group();
        g.rotation.x = (inc * Math.PI) / 180;
        scene.add(g);
        const r = vis * RE;
        const ring = new T.Mesh(new T.TorusGeometry(r, 0.012, 6, 200), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 }));
        ring.rotation.x = Math.PI / 2;
        add(ring, key, 0.7, g);
        const sync = Math.abs(real - GEO) < 0.01;
        const sats = phases.map((ph) => ({ m: add(satMesh(color), key, 1, g), ph, a: ph }));
        return { key, g, r, real, sync, sats };
      });
      let E = -lon + 0.5;
      let last = 0;
      let label = null;
      let follow = null;
      const tmp = new T.Vector3();
      const place = () => {
        earthG.rotation.y = E;
        list.forEach((o) => o.sats.forEach((st) => {
          const a = o.sync ? E + lon + st.ph : st.a;
          st.m.position.set(Math.cos(a) * o.r, 0, -Math.sin(a) * o.r);
          st.m.rotation.y = a;
        }));
        if (label && follow) {
          follow.parent.updateMatrixWorld(true);
          follow.getWorldPosition(tmp);
          label.position.copy(tmp).add(new T.Vector3(0, 0.42, 0));
        }
      };
      place();
      return {
        select(i, part) {
          focusParts(items, part?.key ?? null);
          if (label) { scene.remove(label); label.material.map.dispose(); ctx.labels.splice(ctx.labels.indexOf(label), 1); label = null; }
          if (part) {
            follow = list.find((o) => o.key === part.key).sats[0].m;
            label = labelSprite(T, part.label, part.color, 0.26);
            scene.add(label);
            ctx.labels.push(label);
          }
          place();
          ctx.dirty();
        },
        apply(ns) { s = ns; },
        tick(time) {
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          if (reduced) return false;
          const day = 24 / s.speed;
          E += (dt * Math.PI * 2) / day;
          list.forEach((o) => {
            if (o.sync) return;
            const w = (Math.PI * 2) / (day * Math.pow(o.real / GEO, 1.5));
            o.sats.forEach((st) => { st.a += dt * w; });
          });
          place();
          return true;
        }
      };
    }
  },

  rocket: {
    subject: "space",
    steps: true,
    cam: [3.6, 4.6, 7.8],
    target: [0, 1.7, 0],
    parts: ROCKET_STEPS.map(([label, color, text]) => ({ label, color, text })),
    build(ctx) {
      const { T, scene, camera, controls } = ctx;
      starfield(T, scene, 260, 70);
      const ER = 60;
      const earth = ball(T, ER, std(T, 0x1d4ed8, { roughness: 0.75 }), 120);
      earth.position.set(0, -ER, 0);
      scene.add(earth);
      const island = new T.Mesh(new T.BoxGeometry(7, 0.16, 3.6), std(T, 0x15803d, { roughness: 0.9 }));
      island.position.set(-0.4, -0.06, 0);
      scene.add(island);
      const pad = new T.Mesh(new T.CylinderGeometry(0.75, 0.85, 0.12, 32), std(T, 0x6b7280));
      pad.position.y = 0.04;
      scene.add(pad);
      const tower = new T.Mesh(new T.BoxGeometry(0.26, 3.6, 0.26), std(T, 0x9ca3af, { metalness: 0.3 }));
      tower.position.set(-0.75, 1.8, 0);
      scene.add(tower);
      [1.1, 2.2, 3.2].forEach((y) => {
        const arm = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.08), std(T, 0x9ca3af));
        arm.position.set(-0.45, y, 0);
        scene.add(arm);
      });
      const padLabel = labelSprite(T, "Launch pad, Sriharikota", "#15803d", 0.24);
      padLabel.position.set(-0.6, 4.1, 0);
      scene.add(padLabel);
      ctx.labels.push(padLabel);

      const rocket = new T.Group();
      scene.add(rocket);
      const white = std(T, 0xf8fafc, { roughness: 0.4 });
      const pale = std(T, 0xe2e8f0, { roughness: 0.45 });
      const band = std(T, 0xea580c, { roughness: 0.5 });
      const cyl = (rt, rb, h, mat, y) => {
        const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 28), mat);
        m.position.y = y;
        rocket.add(m);
        return m;
      };
      const stage1 = cyl(0.22, 0.24, 1.6, white, 0.8);
      const ring1 = new T.Mesh(new T.CylinderGeometry(0.225, 0.225, 0.08, 28), band);
      ring1.position.y = 0.55;
      stage1.add(ring1);
      const stage2 = cyl(0.2, 0.22, 0.9, pale, 2.05);
      const stage3 = cyl(0.18, 0.2, 0.5, white, 2.75);
      const sat = new T.Group();
      sat.position.y = 3.2;
      rocket.add(sat);
      sat.add(new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.22), std(T, 0xfbbf24, { metalness: 0.5, roughness: 0.3 })));
      const wings = [-1, 1].map((k) => {
        const w = new T.Mesh(new T.BoxGeometry(0.6, 0.02, 0.2), std(T, 0x1d4ed8, { emissive: new T.Color(0x1d4ed8), emissiveIntensity: 0.2 }));
        w.position.x = k * 0.42;
        w.scale.x = 0.001;
        w.visible = false;
        sat.add(w);
        return w;
      });
      const half = (start) => {
        const g = new T.Group();
        g.add(new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.5, 24, 1, false, start, Math.PI), white));
        const cone = new T.Mesh(new T.ConeGeometry(0.22, 0.5, 24, 1, false, start, Math.PI), white);
        cone.position.y = 0.5;
        g.add(cone);
        g.position.y = 3.25;
        rocket.add(g);
        return g;
      };
      const fairA = half(0);
      const fairB = half(Math.PI);
      const straps = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const g = new T.Group();
        const body = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.0, 14), pale);
        body.position.y = 0.5;
        const nose = new T.Mesh(new T.ConeGeometry(0.08, 0.2, 14), pale);
        nose.position.y = 1.1;
        g.add(body, nose);
        g.position.set(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32);
        rocket.add(g);
        straps.push(g);
      }
      const flame = new T.Group();
      const outer = new T.Mesh(new T.ConeGeometry(0.2, 0.95, 20, 1, true), new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, depthWrite: false }));
      const inner = new T.Mesh(new T.ConeGeometry(0.11, 0.6, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, depthWrite: false }));
      outer.rotation.x = inner.rotation.x = Math.PI;
      outer.position.y = -0.48;
      inner.position.y = -0.3;
      flame.add(outer, inner);
      rocket.add(flame);
      const pathPts = [[0, 0, 0], [0, 3, 0], [0.5, 7, 0], [3.8, 11.6, 0], [10.5, 14.6, 0], [19.5, 15.8, 0]].map((p) => new T.Vector3(...p));
      const curve = new T.CatmullRomCurve3(pathPts);
      const orbitR = Math.hypot(19.5, 15.8 + ER);
      const orbitRing = new T.Mesh(new T.TorusGeometry(orbitR, 0.04, 6, 360), new T.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.55 }));
      orbitRing.position.set(0, -ER, 0);
      scene.add(orbitRing);
      const orbitLabel = labelSprite(T, "Orbit", "#7c3aed", 0.3);
      orbitLabel.position.set(24, 17.4, 0);
      scene.add(orbitLabel);
      ctx.labels.push(orbitLabel);

      const T_AT = ROCKET_STEPS.map((x) => x[3]);
      const drops = [
        { objs: straps, at: T_AT[2], kick: 0.9 },
        { objs: [stage1], at: T_AT[3], kick: 0.4 },
        { objs: [fairA, fairB], at: T_AT[4], kick: 1.2 },
        { objs: [stage2], at: T_AT[5], kick: 0.4 }
      ];
      drops.forEach((d) => d.objs.forEach((o) => { o.userData.home = { p: o.position.clone(), q: o.quaternion.clone() }; }));
      const falling = new Set();
      const up = new T.Vector3(0, 1, 0);
      const tan = new T.Vector3();
      const v3 = new T.Vector3();
      let t = 0;
      let goal = 0;
      let step = 0;
      let last = 0;
      let released = false;
      let baseDist = 0;
      const placeRocket = () => {
        const p = curve.getPointAt(Math.min(1, Math.max(0, t)));
        curve.getTangentAt(Math.min(0.999, Math.max(0.001, t)), tan);
        rocket.position.copy(p);
        rocket.quaternion.setFromUnitVectors(up, tan);
        rocket.updateMatrixWorld(true);
      };
      const detachCheck = () => {
        drops.forEach((d) => d.objs.forEach((o, k) => {
          const off = t >= d.at - 0.0005;
          if (off && o.parent === rocket) {
            scene.attach(o);
            const side = d.objs.length > 1 ? (k % 2 ? 1 : -1) : 0;
            const back = tan.clone().multiplyScalar(-0.6);
            const out = new T.Vector3(-tan.y, tan.x, 0).multiplyScalar(side * d.kick);
            o.userData.v = back.add(out);
            o.userData.spin = (side || 1) * (0.6 + Math.random() * 0.6);
            o.userData.age = 0;
            o.visible = true;
            falling.add(o);
          } else if (!off && o.parent !== rocket) {
            rocket.add(o);
            o.position.copy(o.userData.home.p);
            o.quaternion.copy(o.userData.home.q);
            o.visible = true;
            falling.delete(o);
          }
        }));
        const rel = step === 6 && t >= 0.999;
        if (rel !== released) {
          released = rel;
          if (rel) {
            scene.attach(sat);
            sat.userData.v = tan.clone().multiplyScalar(0.35);
            sat.userData.age = 0;
          } else {
            rocket.add(sat);
            sat.position.set(0, 3.2, 0);
            sat.quaternion.identity();
          }
        }
        const burnY = t >= T_AT[5] - 0.0005 ? 2.5 : t >= T_AT[3] - 0.0005 ? 1.6 : 0;
        flame.position.y = burnY;
        flame.visible = step >= 1 && t > 0.0005 && !released;
        orbitRing.visible = orbitLabel.visible = step >= 5;
      };
      placeRocket();
      detachCheck();
      return {
        select(i) {
          step = Math.max(0, i);
          goal = T_AT[step];
          if (reduced) { t = goal; placeRocket(); detachCheck(); }
          detachCheck();
          ctx.dirty();
        },
        tick(time) {
          const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
          last = time;
          let moving = false;
          if (Math.abs(goal - t) > 0.0005) {
            const d = goal - t;
            t += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.06, Math.abs(d) * 0.9));
            placeRocket();
            detachCheck();
            moving = true;
          }
          falling.forEach((o) => {
            o.userData.age += dt;
            o.userData.v.y -= dt * 1.4;
            o.position.addScaledVector(o.userData.v, dt);
            o.rotation.z += o.userData.spin * dt;
            if (o.userData.age > 7) { o.visible = false; falling.delete(o); }
          });
          if (falling.size) moving = true;
          if (released) {
            sat.userData.age = (sat.userData.age || 0) + dt;
            if (sat.userData.age < 3) { sat.position.addScaledVector(sat.userData.v, dt); moving = true; }
            wings.forEach((w) => { w.visible = true; w.scale.x = Math.min(1, w.scale.x + dt * 1.2); });
            if (wings[0].scale.x < 1) moving = true;
          } else wings.forEach((w) => { w.visible = false; w.scale.x = 0.001; });
          if (flame.visible && !reduced) {
            const f = 1 + Math.sin(time * 0.04) * 0.12 + Math.sin(time * 0.017) * 0.08;
            outer.scale.set(1, f, 1);
            inner.scale.set(1, 2 - f, 1);
            moving = true;
          }
          /* The camera follows the rocket */
          v3.copy(released ? sat.position : rocket.position).add(new T.Vector3(0, released ? 0 : 1.6, 0)).sub(controls.target);
          const k = reduced ? 1 : Math.min(1, dt * 2.4);
          if (v3.lengthSq() > 0.0004) {
            controls.target.addScaledVector(v3, k);
            camera.position.addScaledVector(v3, k);
            moving = true;
          }
          /* Pull back as it climbs, so the Earth's curve comes into view */
          v3.subVectors(camera.position, controls.target);
          if (!baseDist) baseDist = v3.length();
          const want = baseDist * (1 + 2.3 * t);
          const len = v3.length();
          if (Math.abs(len - want) > 0.02) {
            camera.position.copy(controls.target).addScaledVector(v3.normalize(), len + (want - len) * k);
            moving = true;
          }
          return moving;
        }
      };
    }
  }
};

/* A short tone for the waves model (frequency → pitch, amplitude → loudness) */
let audio = null;
function playTone(hz, amp) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = hz;
    const t = audio.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 + 0.1 * (amp / 1.5), t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.85);
  } catch (_) { /* no sound available */ }
}

/* ==========================================================================
   Panel and engine
   ========================================================================== */
const controllers = [];

function buildPanel(mount, def, id) {
  mount.innerHTML = `
    <div class="sci3d" data-model="${id}">
      <div class="sci3d__stage">
        <div class="sci3d__canvas" aria-hidden="true"></div>
        <p class="sci3d__loading" role="status">Loading the 3D model…</p>
        <div class="sci3d__tools"><button type="button" class="sci-btn sci-btn--ghost" data-3d-reset>⟲ Reset view</button></div>
        <p class="sci3d__hint">Drag to turn · scroll or pinch to zoom · tap a part</p>
      </div>
      <div class="sci3d__side">
        ${def.controls ? '<div class="sci3d__controls"></div>' : ""}
        ${def.info ? '<div class="sci3d__info" aria-live="polite"></div>' : ""}
        <div class="sci3d__parts" role="group" aria-label="${def.steps ? "Steps" : "Parts"}"></div>
        ${def.steps ? `<div class="sci3d__play" role="group" aria-label="Step controls">
          <button type="button" class="sci-btn sci-btn--ghost" data-3d-prev>← Back</button>
          <button type="button" class="sci-btn" data-3d-play aria-pressed="false">▶ Play</button>
          <button type="button" class="sci-btn sci-btn--ghost" data-3d-next>Next →</button></div>` : ""}
        <div class="sci3d__text" aria-live="polite"></div>
      </div>
    </div>`;
  return mount.querySelector(".sci3d");
}

function setup(mount) {
  const id = mount.dataset.sci3d;
  const def = MODELS[id];
  if (!def || mount.dataset.sci3dReady) return;
  mount.dataset.sci3dReady = "1";
  const root = buildPanel(mount, def, id);
  const ctrl = { id, def, root, state: { ...(def.state || {}) }, cur: 0, visible: false, ready: false, starting: false, m: null };
  const partsOf = () => (typeof def.parts === "function" ? def.parts(ctrl.state) : def.parts);
  const box = (sel) => root.querySelector(sel);
  const touched = () => window.DD_SCIENCE?.markDone?.(def.subject, id);

  const drawParts = () => {
    const parts = partsOf();
    box(".sci3d__parts").innerHTML = parts.map((p, i) => `<button type="button" class="sci3d__part" data-3d-part="${i}" style="--c:${p.color}" aria-pressed="false">${def.steps ? `<span class="sci3d__num">${i + 1}</span>` : '<span class="sci3d__dot" aria-hidden="true"></span>'}${esc(p.label)}</button>`).join("");
  };
  const drawSide = () => {
    if (def.controls) box(".sci3d__controls").innerHTML = def.controls(ctrl.state);
    if (def.info) box(".sci3d__info").innerHTML = def.info(ctrl.state);
  };
  ctrl.pick = (i, fromUser = true) => {
    const parts = partsOf();
    ctrl.cur = (i + parts.length) % parts.length;
    root.querySelectorAll("[data-3d-part]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset["3dPart"]) === ctrl.cur)));
    const p = parts[ctrl.cur];
    box(".sci3d__text").innerHTML = `<p class="sci3d__now" style="--c:${p.color}">${def.steps ? `Step ${ctrl.cur + 1} of ${parts.length} · ` : ""}${esc(p.label)}</p><p>${esc(p.text)}</p>`;
    ctrl.m?.select?.(ctrl.cur, p);
    if (fromUser) { ctrl.userPicked = true; touched(); }
  };
  let timer = 0;
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    const b = box("[data-3d-play]");
    if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = "▶ Play"; }
  };
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    if (t.dataset["3dPart"] !== undefined) { stop(); ctrl.pick(Number(t.dataset["3dPart"])); }
    else if (t.hasAttribute("data-3d-next")) { stop(); ctrl.pick(ctrl.cur + 1); }
    else if (t.hasAttribute("data-3d-prev")) { stop(); ctrl.pick(ctrl.cur - 1); }
    else if (t.hasAttribute("data-3d-play")) {
      if (timer) return stop();
      t.setAttribute("aria-pressed", "true");
      t.textContent = "❚❚ Pause";
      if (ctrl.cur === partsOf().length - 1) ctrl.pick(0);
      touched();
      timer = setInterval(() => {
        if (ctrl.cur >= partsOf().length - 1) return stop();
        ctrl.pick(ctrl.cur + 1, false);
      }, 4200);
    } else if (t.hasAttribute("data-3d-reset")) ctrl.reset?.();
    else if (t.dataset.c && def.onControl) {
      const before = ctrl.state;
      ctrl.state = def.onControl(ctrl.state, t.dataset.c, t.dataset.v);
      if (ctrl.state !== before) {
        const partsChanged = typeof def.parts === "function";
        drawSide();
        if (partsChanged) { drawParts(); ctrl.cur = 0; }
        ctrl.m?.apply?.(ctrl.state);
        ctrl.pick(partsChanged ? 0 : ctrl.cur, false);
        const again = root.querySelector(`[data-c="${t.dataset.c}"]${t.dataset.v ? `[data-v="${CSS.escape(t.dataset.v)}"]` : ""}`);
        again?.focus();
      }
      touched();
    }
  });
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.dataset.c || !def.onControl) return;
    ctrl.state = def.onControl(ctrl.state, t.dataset.c, t.value);
    const out = t.parentElement.querySelector("output");
    if (out) out.textContent = def.fmt?.[t.dataset.c] ? def.fmt[t.dataset.c](t.value) : t.dataset.c === "f" ? `${t.value} Hz` : Number(t.value).toFixed(1);
    if (def.info) box(".sci3d__info").innerHTML = def.info(ctrl.state);
    ctrl.m?.apply?.(ctrl.state);
    touched();
  });
  drawSide();
  drawParts();
  ctrl.pick(0, false);
  controllers.push(ctrl);

  if (!hasWebGL()) {
    box(".sci3d__loading").textContent = "3D isn't available in this browser. The parts and text beside still explain everything.";
    root.classList.add("no-3d");
    return;
  }
  const io = new IntersectionObserver((entries) => {
    const vis = entries.some((en) => en.isIntersecting);
    ctrl.visible = vis;
    if (vis && !ctrl.ready && !ctrl.starting) {
      ctrl.starting = true;
      start(ctrl).catch((err) => {
        console.error(err);
        const l = box(".sci3d__loading");
        if (l) l.textContent = "The 3D model couldn't load. The parts and text beside still explain everything.";
        root.classList.add("no-3d");
      });
    }
    if (ctrl.ready) ctrl.run(vis && !document.hidden && root.offsetParent !== null);
  }, { rootMargin: "120px" });
  io.observe(box(".sci3d__stage"));
  ctrl.io = io;
}

async function start(ctrl) {
  const T = await loadThree();
  const { root, def, id } = ctrl;
  const host = root.querySelector(".sci3d__canvas");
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
  const sun = new T.DirectionalLight(0xffffff, 1.3);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 100);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reduced;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 20;
  let dirty = true;
  const ctx = { T, scene, camera, controls, renderer, root, labels: [], dirty: () => { dirty = true; } };
  const home = new T.Vector3(...def.cam);
  const target = new T.Vector3(...def.target);
  ctrl.m = def.build(ctx, ctrl.state);
  const fit = () => {
    /* Pull back on narrow screens so the whole model fits */
    const k = camera.aspect < 1 ? Math.min(1.9, 1.15 / camera.aspect) : 1;
    camera.position.copy(target).add(home.clone().sub(target).multiplyScalar(k));
  };
  camera.position.copy(home);
  controls.target.copy(target);
  controls.update();
  ctrl.reset = () => { fit(); controls.target.copy(target); controls.update(); dirty = true; };
  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!ctrl.moved) fit();
    dirty = true;
  };
  new ResizeObserver(resize).observe(host);
  resize();
  controls.addEventListener("change", () => { dirty = true; });
  controls.addEventListener("start", () => { ctrl.moved = true; });
  ctrl.relabel = () => { ctx.labels.forEach((l) => retexture(T, l)); dirty = true; };

  let raf = 0;
  let running = false;
  const tick = (time) => {
    raf = requestAnimationFrame(tick);
    const moving = ctrl.m.tick ? ctrl.m.tick(time) : false;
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

  /* Tap a part of the model */
  const ray = new T.Raycaster();
  const v2 = new T.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    const hits = ray.intersectObjects(scene.children, true).filter((h) => !h.object.isSprite && h.object.visible && (h.object.material?.opacity ?? 1) > 0.15);
    const parts = typeof def.parts === "function" ? def.parts(ctrl.state) : def.parts;
    for (const h of hits) {
      let o = h.object;
      while (o && o.userData.key === undefined && o.userData.part === undefined) o = o.parent;
      if (!o) continue;
      const want = o.userData.key ?? o.userData.part;
      const i = typeof want === "string" ? parts.findIndex((p) => p.key === want) : Array.isArray(want) ? want[0] : want;
      if (i >= 0) { ctrl.pick(i); break; }
    }
  });
  renderer.domElement.style.cursor = "grab";

  const startParts = typeof def.parts === "function" ? def.parts(ctrl.state) : def.parts;
  if (def.steps || id === "molecules" || ctrl.userPicked) ctrl.m.select?.(ctrl.cur, startParts[ctrl.cur]);
  else ctrl.m.select?.(-1, null);
  root.querySelector(".sci3d__loading")?.remove();
  root.classList.add("is-3d");
  ctrl.ready = true;
  ctrl.run(ctrl.visible && root.offsetParent !== null);
}

/* Other pages (e.g. the Climate page) add their own models to this engine */
export function register(id, def) {
  MODELS[id] = def;
}
export const helpers = { labelSprite, rod, focusParts, starfield, glow, std, ball, hasWebGL, loadThree, isDark };

export function mountAll(scope = document) {
  scope.querySelectorAll("[data-sci3d]").forEach(setup);
}
/* A tab became visible or hidden: start or stop the models inside it */
export function refresh() {
  controllers.forEach((c) => {
    if (!c.ready) return;
    c.run(c.visible && !document.hidden && c.root.offsetParent !== null);
  });
}
document.addEventListener("visibilitychange", refresh);
new MutationObserver(() => controllers.forEach((c) => c.ready && c.relabel?.())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
window.DD_SCI_3D = { mountAll, refresh, register, helpers };
mountAll();
