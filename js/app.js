/* ==========================================================================
   Daily Dose — Enhanced Application Controller (Zero-Dependency, file:// Safe)
   Exact Figma Visual Match + Rich Magazine-Grade SVGs + Advanced Features:
   - Saved Reading List (localStorage) & card bookmark buttons
   - Enhanced Reader Modal (A-/A/A+, Listen TTS, progress bar, related stories)
   - Multi-City Weather Switcher (Chennai, Mumbai, Bengaluru, Delhi, London) + °C/°F
   - Interactive Breaking Ticker (pause/resume + click-to-read breaking briefs)
   - Smart Search with category filter chips, keyword highlights & read badges
   - Floating Audio Briefing Mini-Player (Web Speech API)
   - Live Broadsheet E-Paper Preview + Print/Save PDF + Newsletter Signup
   - Archive vs. Live Edition Date switcher
   - Back-to-Top circular scroll progress ring + keyboard shortcuts (K / B / T)
   ========================================================================== */

(() => {
  const {
    ARTICLES,
    ALL_ARTICLES,
    BREAKING_STORIES,
    BREAKING_TICKER,
    CITY_WEATHER,
    FOOTER_COLUMNS,
    NAV_CATEGORIES
  } = window.DD_DATA;

  const FALLBACK_BY_CATEGORY = {
    Entertainment: "media-box--cinema",
    Technology: "media-box--tech",
    National: "media-box--crimson",
    Science: "media-box--violet",
    Pets: "media-box--pet",
    Automobiles: "media-box--auto",
    Economy: "media-box--money",
    Travel: "media-box--travel",
    Business: "media-box--bank",
    Climate: "media-box--space",
    Politics: "media-box--court"
  };

  /* Storage helpers */
  const readJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const writeJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) { }
  };

  const state = {
    bookmarks: new Set(readJSON("dd-bookmarks", [])),
    readIds: new Set(readJSON("dd-read", [])),
    readerSize: readJSON("dd-reader-size", "md"),
    city: readJSON("dd-city", "Chennai"),
    unit: readJSON("dd-unit", "C"),
    selectedDayIdx: 3,
    liveDateMode: false,
    tickerPaused: false,
    searchCategory: "All"
  };

  /* Layered Magazine-Grade Editorial SVG Illustrations for unexported Figma slots */
  let svgUid = 0;
  const uid = (prefix) => `${prefix}${++svgUid}`;

  const EDITORIAL_ART = {
    cinema: () => {
      const id = uid("cin");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${id}a" cx="62%" cy="38%" r="70%"><stop offset="0%" stop-color="#fb923c" stop-opacity=".9"/><stop offset="48%" stop-color="#9a3412" stop-opacity=".9"/><stop offset="100%" stop-color="#090b10"/></radialGradient>
          <radialGradient id="${id}b" cx="24%" cy="22%" r="48%"><stop offset="0%" stop-color="#fde68a" stop-opacity=".28"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <rect width="640" height="360" fill="url(#${id}b)"/>
        <g fill="#fde68a" opacity=".12"><polygon points="480,0 590,0 410,360 270,360"/><polygon points="100,0 180,0 320,360 210,360"/></g>
        <path d="M162 360 C176 238 238 192 278 192 C322 192 366 254 382 360Z" fill="#120906"/>
        <circle cx="278" cy="144" r="46" fill="#1a0d08"/>
        <path d="M236 138 Q278 96 320 138" stroke="#fb923c" stroke-opacity=".4" stroke-width="3" fill="none"/>
        <circle cx="490" cy="158" r="24" fill="#0f0705" opacity=".7"/>
        <path d="M446 360 C454 256 472 204 490 204 C508 204 528 256 538 360Z" fill="#0f0705" opacity=".7"/>
        <rect x="0" y="0" width="640" height="360" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="22"/>
      </svg>`;
    },
    spotlight: () => {
      const id = uid("spl");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${id}a" cx="52%" cy="18%" r="78%"><stop offset="0%" stop-color="#fef08a" stop-opacity=".82"/><stop offset="38%" stop-color="#b45309" stop-opacity=".88"/><stop offset="100%" stop-color="#090705"/></radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <polygon points="330,-10 90,360 560,360" fill="#fef08a" fill-opacity=".14"/>
        <polygon points="150,-10 0,360 280,360" fill="#fbbf24" fill-opacity=".08"/>
        <g fill="#fbbf24" opacity=".32"><circle cx="122" cy="212" r="24"/><circle cx="518" cy="198" r="18"/><circle cx="430" cy="128" r="10"/><circle cx="215" cy="160" r="12"/></g>
        <!-- Hero silhouette centered on bright stage -->
        <ellipse cx="332" cy="166" rx="28" ry="34" fill="#1b1108"/>
        <path d="M276 360 C282 246 306 206 332 206 C358 206 382 246 390 360Z" fill="#140c06"/>
        <path d="M294 218 L244 268 M370 218 L414 252" stroke="#140c06" stroke-width="18" stroke-linecap="round"/>
        <!-- Cheering crowd foreground -->
        <g fill="#090705" opacity=".9">
          <ellipse cx="70" cy="346" rx="48" ry="64"/><ellipse cx="168" cy="352" rx="50" ry="68"/>
          <ellipse cx="496" cy="350" rx="52" ry="66"/><ellipse cx="590" cy="344" rx="46" ry="62"/>
          <path d="M128 308 L112 246 M192 310 L214 254 M470 308 L450 248 M524 306 L548 250" stroke="#090705" stroke-width="10" stroke-linecap="round"/>
        </g>
      </svg>`;
    },
    armor: () => {
      const id = uid("arm");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${id}a" cx="50%" cy="46%" r="65%"><stop offset="0%" stop-color="#dc2626"/><stop offset="50%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#0b0607"/></radialGradient>
          <radialGradient id="${id}b" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="40%" stop-color="#38bdf8" stop-opacity=".65"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <!-- Armor plate lines -->
        <path d="M150 0 L240 120 L240 240 L170 360 M490 0 L400 120 L400 240 L470 360" stroke="#fbbf24" stroke-opacity=".55" stroke-width="5" fill="none"/>
        <path d="M210 60 Q320 20 430 60 L410 300 Q320 340 230 300Z" fill="#450a0a" opacity=".55" stroke="#f59e0b" stroke-opacity=".35" stroke-width="2"/>
        <!-- Glowing arc reactor -->
        <circle cx="320" cy="180" r="108" fill="url(#${id}b)"/>
        <polygon points="320,104 388,142 388,218 320,256 252,218 252,142" fill="none" stroke="#bae6fd" stroke-width="4" opacity=".65"/>
        <circle cx="320" cy="180" r="50" fill="none" stroke="#7dd3fc" stroke-width="7" stroke-dasharray="16 10"/>
        <circle cx="320" cy="180" r="28" fill="#f0f9ff"/>
      </svg>`;
    },
    robot: () => {
      const id = uid("rob");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="52%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#070a14"/></linearGradient>
          <radialGradient id="${id}b" cx="50%" cy="48%" r="48%"><stop offset="0%" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <rect width="640" height="360" fill="url(#${id}b)"/>
        <g stroke="#a78bfa" stroke-opacity=".18" stroke-width="1">
          <line x1="0" y1="72" x2="640" y2="72"/><line x1="0" y1="144" x2="640" y2="144"/><line x1="0" y1="216" x2="640" y2="216"/><line x1="0" y1="288" x2="640" y2="288"/>
          <line x1="128" y1="0" x2="128" y2="360"/><line x1="256" y1="0" x2="256" y2="360"/><line x1="384" y1="0" x2="384" y2="360"/><line x1="512" y1="0" x2="512" y2="360"/>
        </g>
        <!-- Holographic self-projection wireframe rings -->
        <ellipse cx="320" cy="180" rx="185" ry="62" fill="none" stroke="#c4b5fd" stroke-opacity=".28" stroke-width="1.5" stroke-dasharray="6 6"/>
        <!-- Articulated robot arm & head -->
        <rect x="238" y="88" width="164" height="168" rx="44" fill="#172033" stroke="#a5b4fc" stroke-width="3"/>
        <rect x="260" y="128" width="120" height="62" rx="18" fill="#090d16"/>
        <circle cx="294" cy="159" r="15" fill="#38bdf8"/><circle cx="346" cy="159" r="15" fill="#38bdf8"/>
        <circle cx="294" cy="159" r="6" fill="#e0f2fe"/><circle cx="346" cy="159" r="6" fill="#e0f2fe"/>
        <rect x="282" y="212" width="76" height="9" rx="4.5" fill="#818cf8" opacity=".65"/>
        <rect x="292" y="256" width="56" height="104" rx="10" fill="#1e293b" stroke="#6366f1" stroke-opacity=".4" stroke-width="2"/>
        <circle cx="224" cy="172" r="12" fill="#334155" stroke="#a5b4fc" stroke-width="2"/><circle cx="416" cy="172" r="12" fill="#334155" stroke="#a5b4fc" stroke-width="2"/>
      </svg>`;
    },
    pet: () => {
      const id = uid("pet");
      return `
      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${id}a" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="#e7dfd5"/><stop offset="60%" stop-color="#b4a490"/><stop offset="100%" stop-color="#5a4d3f"/></radialGradient>
        </defs>
        <rect width="640" height="480" fill="url(#${id}a)"/>
        <circle cx="140" cy="110" r="95" fill="#fff" opacity=".1"/>
        <!-- Body -->
        <ellipse cx="320" cy="400" rx="170" ry="130" fill="#f7f2ea"/>
        <ellipse cx="320" cy="402" rx="95" ry="95" fill="#ebe2d4"/>
        <!-- Floppy golden-tan ears -->
        <ellipse cx="204" cy="212" rx="52" ry="104" transform="rotate(-18 204 212)" fill="#d6c3a9"/>
        <ellipse cx="436" cy="212" rx="52" ry="104" transform="rotate(18 436 212)" fill="#d6c3a9"/>
        <!-- Head -->
        <circle cx="320" cy="242" r="106" fill="#fcfaf6"/>
        <ellipse cx="272" cy="218" rx="30" ry="26" fill="#dfd0bb" opacity=".55"/>
        <ellipse cx="368" cy="218" rx="30" ry="26" fill="#dfd0bb" opacity=".55"/>
        <!-- Expressive eyes -->
        <circle cx="280" cy="228" r="16" fill="#1c1917"/><circle cx="360" cy="228" r="16" fill="#1c1917"/>
        <circle cx="285" cy="222" r="5" fill="#fff"/><circle cx="365" cy="222" r="5" fill="#fff"/>
        <!-- Snout & nose -->
        <ellipse cx="320" cy="276" rx="44" ry="34" fill="#f2ebe1"/>
        <ellipse cx="320" cy="264" rx="22" ry="15" fill="#292524"/>
        <ellipse cx="314" cy="259" rx="6" ry="3" fill="#fff" opacity=".45"/>
        <path d="M320 279 L320 292 M302 290 Q320 306 338 290" stroke="#44403c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </svg>`;
    },
    court: () => {
      const id = uid("crt");
      return `
      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="48%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#2c0f06"/></linearGradient>
          <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#e7c6a0"/></linearGradient>
        </defs>
        <rect width="640" height="480" fill="url(#${id}a)"/>
        <!-- Central Supreme Court Dome -->
        <circle cx="320" cy="96" r="10" fill="#fde68a"/>
        <rect x="315" y="102" width="10" height="42" fill="#fcd34d"/>
        <path d="M210 245 C216 146 268 122 320 122 C372 122 424 146 430 245 Z" fill="url(#${id}b)"/>
        <path d="M248 245 C252 170 282 142 320 142 C358 142 388 170 392 245" fill="none" stroke="#b45309" stroke-opacity=".25" stroke-width="3"/>
        <rect x="195" y="230" width="250" height="16" fill="#fed7aa"/>
        <rect x="110" y="246" width="420" height="26" fill="#f5e6d3"/>
        <!-- Colonnade pillars -->
        <g fill="#fdf6ec">
          <rect x="138" y="272" width="26" height="142"/><rect x="196" y="272" width="26" height="142"/>
          <rect x="254" y="272" width="26" height="142"/><rect x="360" y="272" width="26" height="142"/>
          <rect x="418" y="272" width="26" height="142"/><rect x="476" y="272" width="26" height="142"/>
        </g>
        <rect x="294" y="294" width="52" height="120" rx="26" fill="#431407" opacity=".78"/>
        <rect x="74" y="414" width="492" height="16" fill="#b45309"/>
        <rect x="52" y="430" width="536" height="50" fill="#7c2d12"/>
      </svg>`;
    },
    supercar: () => {
      const id = uid("sup");
      return `
      <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#18181b"/><stop offset="55%" stop-color="#27272a"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
          <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#991b1b"/><stop offset="50%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient>
        </defs>
        <rect width="640" height="320" fill="url(#${id}a)"/>
        <!-- Studio overhead softbox light strips -->
        <rect x="110" y="28" width="420" height="10" rx="5" fill="#fff" opacity=".18"/>
        <rect x="150" y="54" width="340" height="4" rx="2" fill="#fff" opacity=".12"/>
        <!-- Floor shadow & red reflection -->
        <ellipse cx="320" cy="248" rx="260" ry="22" fill="#000" opacity=".7"/>
        <ellipse cx="320" cy="252" rx="220" ry="10" fill="#dc2626" opacity=".28"/>
        <!-- Sculpted Ferrari silhouette -->
        <path d="M84 218 Q96 184 148 172 L238 144 Q306 118 398 134 L488 158 Q544 174 562 204 L556 226 L88 226 Z" fill="url(#${id}b)"/>
        <path d="M236 164 L274 134 L388 132 L438 164 Z" fill="#0f172a"/>
        <path d="M168 184 L290 176 L390 184" stroke="#fecaca" stroke-opacity=".5" stroke-width="3" fill="none"/>
        <!-- Headlight & intake -->
        <path d="M108 186 L152 178 L142 192 Z" fill="#fef9c3"/>
        <path d="M388 190 L432 176 L440 202 L386 204 Z" fill="#09090b"/>
        <!-- Alloy wheels -->
        <circle cx="192" cy="224" r="38" fill="#09090b" stroke="#9ca3af" stroke-width="5"/>
        <circle cx="192" cy="224" r="18" fill="#27272a" stroke="#e5e7eb" stroke-width="3"/>
        <circle cx="468" cy="224" r="38" fill="#09090b" stroke="#9ca3af" stroke-width="5"/>
        <circle cx="468" cy="224" r="18" fill="#27272a" stroke="#e5e7eb" stroke-width="3"/>
      </svg>`;
    },
    economy: () => {
      const id = uid("eco");
      return `
      <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065f46"/><stop offset="60%" stop-color="#064e3b"/><stop offset="100%" stop-color="#021f18"/></linearGradient></defs>
        <rect width="640" height="320" fill="url(#${id}a)"/>
        <g stroke="#34d399" stroke-opacity=".14" stroke-width="1">
          <line x1="0" y1="80" x2="640" y2="80"/><line x1="0" y1="160" x2="640" y2="160"/><line x1="0" y1="240" x2="640" y2="240"/>
        </g>
        <!-- Candlestick bars -->
        <g fill="#10b981" opacity=".28">
          <rect x="82" y="210" width="22" height="110"/><rect x="148" y="182" width="22" height="138"/>
          <rect x="214" y="196" width="22" height="124"/><rect x="280" y="150" width="22" height="170"/>
          <rect x="346" y="128" width="22" height="192"/><rect x="412" y="142" width="22" height="178"/>
          <rect x="478" y="96" width="22" height="224"/><rect x="544" y="72" width="22" height="248"/>
        </g>
        <!-- Ascending chart line -->
        <path d="M40 264 L130 218 L224 234 L334 148 L428 164 L578 58 L578 320 L40 320 Z" fill="#10b981" opacity=".18"/>
        <path d="M40 264 L130 218 L224 234 L334 148 L428 164 L578 58" fill="none" stroke="#6ee7b7" stroke-width="6" stroke-linecap="round"/>
        <circle cx="578" cy="58" r="9" fill="#d1fae5"/>
        <text x="64" y="138" font-family="Inter,sans-serif" font-size="112" font-weight="900" fill="#a7f3d0" opacity=".24">₹</text>
      </svg>`;
    },
    space: () => {
      const id = uid("spc");
      return `
      <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${id}a" cx="50%" cy="50%" r="58%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="22%" stop-color="#60a5fa"/><stop offset="56%" stop-color="#312e81"/><stop offset="100%" stop-color="#020617"/></radialGradient>
        </defs>
        <rect width="640" height="320" fill="url(#${id}a)"/>
        <g fill="#ffffff" opacity=".65">
          <circle cx="84" cy="48" r="1.5"/><circle cx="192" cy="84" r="1.2"/><circle cx="512" cy="60" r="1.8"/>
          <circle cx="564" cy="212" r="1.4"/><circle cx="122" cy="252" r="1.6"/><circle cx="430" cy="28" r="1.2"/>
        </g>
        <!-- Hall-effect xenon plasma ring & exhaust plume -->
        <ellipse cx="320" cy="160" rx="190" ry="52" fill="none" stroke="#93c5fd" stroke-opacity=".35" stroke-width="3"/>
        <ellipse cx="320" cy="160" rx="132" ry="36" fill="none" stroke="#bfdbfe" stroke-opacity=".65" stroke-width="7"/>
        <circle cx="320" cy="160" r="46" fill="#1e3a8a"/>
        <circle cx="320" cy="160" r="32" fill="#dbeafe"/>
        <circle cx="320" cy="160" r="16" fill="#ffffff"/>
      </svg>`;
    },
    aurora: () => {
      const id = uid("aur");
      return `
      <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2e0249"/><stop offset="44%" stop-color="#be185d"/><stop offset="76%" stop-color="#4c0519"/><stop offset="100%" stop-color="#050507"/></linearGradient>
          <radialGradient id="${id}b" cx="50%" cy="44%" r="48%"><stop offset="0%" stop-color="#f9a8d4" stop-opacity=".68"/><stop offset="100%" stop-color="transparent"/></radialGradient>
        </defs>
        <rect width="640" height="320" fill="url(#${id}a)"/>
        <rect width="640" height="320" fill="url(#${id}b)"/>
        <ellipse cx="320" cy="138" rx="260" ry="62" fill="#f472b6" opacity=".32"/>
        <g fill="#fce7f3" opacity=".6"><circle cx="96" cy="54" r="1.4"/><circle cx="240" cy="34" r="1.2"/><circle cx="480" cy="48" r="1.6"/><circle cx="570" cy="86" r="1.3"/></g>
        <!-- Horizon ridge & tiny town lights -->
        <path d="M0 246 L112 222 L248 238 L374 214 L518 232 L640 218 L640 320 L0 320 Z" fill="#09070c"/>
        <g fill="#fef08a" opacity=".8"><circle cx="182" cy="252" r="2"/><circle cx="196" cy="254" r="1.5"/><circle cx="316" cy="248" r="2.2"/><circle cx="332" cy="250" r="1.6"/><circle cx="442" cy="251" r="2"/></g>
      </svg>`;
    },
    city: () => {
      const id = uid("cty");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="65%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <circle cx="520" cy="84" r="46" fill="#475569" opacity=".24"/>
        <g fill="#1f2937">
          <rect x="24" y="150" width="66" height="210"/><rect x="104" y="96" width="82" height="264"/>
          <rect x="202" y="138" width="76" height="222"/><rect x="294" y="56" width="96" height="304"/>
          <rect x="406" y="114" width="84" height="246"/><rect x="506" y="158" width="110" height="202"/>
        </g>
        <!-- Warm window specks -->
        <g fill="#fde68a" opacity=".48">
          <rect x="122" y="120" width="6" height="10"/><rect x="148" y="148" width="6" height="10"/>
          <rect x="316" y="92" width="7" height="11"/><rect x="342" y="134" width="7" height="11"/>
          <rect x="362" y="176" width="7" height="11"/><rect x="428" y="146" width="6" height="10"/>
        </g>
        <g fill="#ef4444" opacity=".8"><circle cx="342" cy="48" r="4"/><circle cx="144" cy="88" r="3.5"/></g>
      </svg>`;
    },
    travel: () => {
      const id = uid("trv");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0d9488"/><stop offset="48%" stop-color="#115e59"/><stop offset="100%" stop-color="#042f2e"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <!-- Sun glow behind palms -->
        <circle cx="495" cy="96" r="56" fill="#fef08a" opacity=".28"/>
        <!-- Palm trees left & right -->
        <path d="M90 250 Q76 160 118 82" stroke="#022c22" stroke-width="10" fill="none"/>
        <path d="M118 82 Q60 66 28 96 M118 82 Q158 58 198 86 M118 82 Q100 32 146 38" stroke="#064e3b" stroke-width="12" fill="none" stroke-linecap="round"/>
        <!-- Calm backwater ripples -->
        <path d="M0 248 Q160 226 320 248 T640 248 L640 360 L0 360 Z" fill="#064e3b"/>
        <g stroke="#5eead4" stroke-opacity=".22" stroke-width="2"><line x1="80" y1="286" x2="210" y2="286"/><line x1="360" y1="306" x2="540" y2="306"/><line x1="160" y1="328" x2="310" y2="328"/></g>
        <!-- Kerala kettuvallam houseboat -->
        <path d="M170 236 Q320 158 470 236 Z" fill="#d97706"/>
        <path d="M210 236 Q320 176 430 236" fill="none" stroke="#92400e" stroke-width="4"/>
        <path d="M150 236 L490 236 L456 266 L184 266 Z" fill="#78350f"/>
        <rect x="278" y="210" width="84" height="22" rx="4" fill="#fef3c7" opacity=".7"/>
      </svg>`;
    },
    bank: () => {
      const id = uid("bnk");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e40af"/><stop offset="55%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0b1120"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <!-- Modern glass tower perspective -->
        <polygon points="90,360 150,48 490,48 550,360" fill="#1d4ed8" opacity=".32" stroke="#93c5fd" stroke-opacity=".4"/>
        <g stroke="#bfdbfe" stroke-opacity=".22" stroke-width="2">
          <line x1="190" y1="48" x2="170" y2="360"/><line x1="276" y1="48" x2="270" y2="360"/>
          <line x1="364" y1="48" x2="370" y2="360"/><line x1="450" y1="48" x2="470" y2="360"/>
          <line x1="130" y1="120" x2="510" y2="120"/><line x1="112" y1="220" x2="528" y2="220"/>
        </g>
        <rect x="190" y="138" width="260" height="82" rx="6" fill="#0f172a" opacity=".78" stroke="#60a5fa" stroke-opacity=".6"/>
        <text x="320" y="191" text-anchor="middle" font-family="Inter,sans-serif" font-size="38" font-weight="900" fill="#f8fafc" letter-spacing="4">YES BANK</text>
      </svg>`;
    },
    fashion: () => {
      const id = uid("fas");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="52%" stop-color="#52525b"/><stop offset="100%" stop-color="#18181b"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <circle cx="320" cy="128" r="96" fill="#fafafa" opacity=".1"/>
        <path d="M242 360 L292 174 L348 174 L398 360 Z" fill="#f8fafc" opacity=".9"/>
        <path d="M292 174 L320 232 L348 174" fill="#d4d4d8"/>
        <circle cx="320" cy="128" r="34" fill="#27272a"/>
        <rect x="294" y="116" width="52" height="14" rx="7" fill="#09090b"/>
      </svg>`;
    },
    global: () => {
      const id = uid("glb");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><radialGradient id="${id}a" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0b1120"/></radialGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <circle cx="320" cy="180" r="120" fill="#1e293b" stroke="#60a5fa" stroke-opacity=".55" stroke-width="2.5"/>
        <ellipse cx="320" cy="180" rx="60" ry="120" fill="none" stroke="#93c5fd" stroke-opacity=".35" stroke-width="2"/>
        <line x1="200" y1="180" x2="440" y2="180" stroke="#93c5fd" stroke-opacity=".35" stroke-width="2"/>
        <ellipse cx="320" cy="130" rx="102" ry="18" fill="none" stroke="#93c5fd" stroke-opacity=".28" stroke-width="1.5"/>
        <ellipse cx="320" cy="230" rx="102" ry="18" fill="none" stroke="#93c5fd" stroke-opacity=".28" stroke-width="1.5"/>
        <circle cx="384" cy="148" r="7" fill="#ef4444"/><circle cx="384" cy="148" r="16" fill="none" stroke="#ef4444" stroke-opacity=".45" stroke-width="2"/>
      </svg>`;
    },
    wellness: () => {
      const id = uid("wel");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="58%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <circle cx="248" cy="175" r="76" fill="#fde68a" opacity=".5"/>
        <circle cx="392" cy="175" r="76" fill="#f8fafc" opacity=".4"/>
        <path d="M248 250 Q320 190 392 250" stroke="#fef9c3" stroke-width="4" fill="none" stroke-linecap="round"/>
      </svg>`;
    },
    brain: () => {
      const id = uid("brn");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><radialGradient id="${id}a" cx="50%" cy="50%" r="58%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#0369a1"/><stop offset="100%" stop-color="#041527"/></radialGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <ellipse cx="282" cy="180" rx="76" ry="96" fill="#0ea5e9" opacity=".22" stroke="#bae6fd" stroke-width="3" stroke-dasharray="10 6"/>
        <ellipse cx="358" cy="180" rx="76" ry="96" fill="#0ea5e9" opacity=".22" stroke="#bae6fd" stroke-width="3" stroke-dasharray="10 6"/>
        <g fill="#e0f2fe">
          <circle cx="270" cy="140" r="5"/><circle cx="310" cy="168" r="6"/><circle cx="364" cy="138" r="5"/><circle cx="348" cy="216" r="5"/><circle cx="268" cy="210" r="4"/>
        </g>
        <g stroke="#bae6fd" stroke-opacity=".65" stroke-width="1.8">
          <line x1="270" y1="140" x2="310" y2="168"/><line x1="310" y1="168" x2="364" y2="138"/>
          <line x1="310" y1="168" x2="348" y2="216"/><line x1="268" y1="210" x2="310" y2="168"/>
        </g>
      </svg>`;
    },
    medical: () => {
      const id = uid("med");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#312e81"/><stop offset="100%" stop-color="#881337"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <rect x="292" y="96" width="56" height="168" rx="10" fill="#ffffff" opacity=".88"/>
        <rect x="236" y="152" width="168" height="56" rx="10" fill="#ffffff" opacity=".88"/>
        <rect x="292" y="96" width="56" height="168" rx="10" fill="none" stroke="#93c5fd" stroke-width="2" opacity=".4"/>
      </svg>`;
    },
    wildlife: () => {
      const id = uid("wld");
      return `
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" class="art-svg" aria-hidden="true">
        <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#${id}a)"/>
        <circle cx="480" cy="112" r="56" fill="#fef3c7" opacity=".72"/>
        <path d="M0 264 Q190 218 380 258 T640 248 L640 360 L0 360 Z" fill="#291202"/>
        <ellipse cx="260" cy="244" rx="54" ry="20" fill="#1c0d02"/>
        <circle cx="310" cy="232" r="14" fill="#1c0d02"/>
        <path d="M214 252 L202 288 M240 254 L236 288 M284 254 L290 288 M304 252 L318 288" stroke="#1c0d02" stroke-width="7" stroke-linecap="round"/>
      </svg>`;
    }
  };

  const WEATHER_SVGS = {
    partly: `<svg viewBox="0 0 64 64" fill="none"><circle cx="24" cy="24" r="11" fill="#FBBF24"/><path d="M22 46h24a10 10 0 001.5-19.88A13 13 0 0023 23a9 9 0 00-1 23z" fill="#E2E8F0"/></svg>`,
    cloud: `<svg viewBox="0 0 64 64" fill="none"><path d="M18 44h28a10 10 0 001.2-19.93A13 13 0 0022 22a9 9 0 00-4 22z" fill="#CBD5E1"/></svg>`,
    rain: `<svg viewBox="0 0 64 64" fill="none"><path d="M18 38h28a9.5 9.5 0 001.2-18.93A12 12 0 0022 17a8.5 8.5 0 00-4 21z" fill="#94A3B8"/><g stroke="#38BDF8" stroke-width="3" stroke-linecap="round"><line x1="22" y1="44" x2="19" y2="52"/><line x1="32" y1="44" x2="29" y2="52"/><line x1="42" y1="44" x2="39" y2="52"/></g></svg>`,
    sun: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="13" fill="#FBBF24"/><g stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/><line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/></g></svg>`
  };

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTemp(celsius) {
    return state.unit === "F" ? Math.round((celsius * 9) / 5 + 32) : celsius;
  }

  function renderMedia(item, extraClass = "") {
    if (item.image) {
      return `<img src="${item.image}" alt="${escapeHtml(item.title || item.category)}" loading="lazy" referrerpolicy="no-referrer" class="${extraClass}" data-fallback-art="${item.art || "city"}" />`;
    }
    const artFn = EDITORIAL_ART[item.art] || EDITORIAL_ART.city;
    return artFn();
  }

  function getFallbackClass(category) {
    return FALLBACK_BY_CATEGORY[category] || "media-box--cyber";
  }

  function getBadgeClass(article) {
    if (article.badgeClass) return article.badgeClass;
    const slug = (article.category || "science").toLowerCase().replace(/\s+/g, "-");
    const valid = new Set(["entertainment", "technology", "national", "science", "pets", "automobiles", "economy", "climate", "travel", "business", "politics"]);
    return `badge--${valid.has(slug) ? slug : "business"}`;
  }

  function bookmarkBtnHtml(id) {
    const saved = state.bookmarks.has(id);
    return `<button class="bookmark-fab" type="button" data-bookmark-toggle="${id}" aria-pressed="${saved}" aria-label="${saved ? "Remove from" : "Save to"} Reading List" title="${saved ? "Saved" : "Save story"}">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2"><path d="M6 4h12a1 1 0 011 1v16l-7-4-7 4V5a1 1 0 011-1z"/></svg>
    </button>`;
  }

  /* Toast */
  let toastTimer;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2500);
  }

  /* Sync Bookmark UI everywhere */
  function syncBookmarksUI() {
    const badge = document.getElementById("savedCountBadge");
    if (badge) {
      badge.textContent = String(state.bookmarks.size);
      badge.hidden = state.bookmarks.size === 0;
    }
    document.querySelectorAll("[data-bookmark-toggle]").forEach(btn => {
      const id = btn.dataset.bookmarkToggle;
      const saved = state.bookmarks.has(id);
      btn.setAttribute("aria-pressed", String(saved));
      btn.setAttribute("aria-label", `${saved ? "Remove from" : "Save to"} Reading List`);
      btn.title = saved ? "Saved" : "Save story";
      const path = btn.querySelector("svg path");
      if (path) btn.querySelector("svg").setAttribute("fill", saved ? "currentColor" : "none");
    });
  }

  function toggleBookmark(id) {
    if (!id) return;
    if (state.bookmarks.has(id)) {
      state.bookmarks.delete(id);
      showToast("Removed from Reading List");
    } else {
      state.bookmarks.add(id);
      showToast("Saved to Reading List");
    }
    writeJSON("dd-bookmarks", [...state.bookmarks]);
    syncBookmarksUI();
  }

  /* Renderers */
  function renderNav() {
    document.getElementById("navLinksList").innerHTML = NAV_CATEGORIES.map((cat, idx) => {
      if (cat === "Climate") return `<li><a class="nav-link" href="climate.html" target="_blank" rel="noopener noreferrer" title="Open Live Climate Observatory in a new tab">${cat} ↗</a></li>`;
      /* Phones only: on wider screens the header has its own Dashboard button */
      if (cat === "Dashboard") return `<li class="nav-item--dash"><a class="nav-link" href="dashboard.html"><span class="i3d" data-i3d="overview">📊</span>${cat}</a></li>`;
      return `<li><a class="nav-link" href="#main-content" data-category-filter="${cat}" ${idx === 0 ? 'aria-current="true"' : ""}>${cat}</a></li>`;
    }).join("");
  }

  function syncTickerSpeed() {
    const track = document.getElementById("tickerTrack");
    if (!track) return;
    /* Calm, easy-to-read broadcast crawl (~18 px/sec, min 120s per loop) */
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth > 100) {
      const durSec = Math.max(120, Math.round(halfWidth / 18));
      track.style.animationDuration = `${durSec}s`;
    } else {
      track.style.animationDuration = "140s";
    }
  }

  function renderTicker() {
    const raw = BREAKING_STORIES || BREAKING_TICKER.map((t, i) => ({ id: `br-${i}`, title: t }));
    /* Strictly Top 5 important stories scrolling in the ticker */
    const items = raw.slice(0, 5);
    const doubled = [...items, ...items];
    const track = document.getElementById("tickerTrack");
    track.innerHTML = doubled
      .map((item, idx) => {
        const rank = (idx % items.length) + 1;
        return `<button class="ticker__item" type="button" data-breaking-id="${item.id}"><span class="ticker__dot" aria-hidden="true"></span><span class="ticker__rank">#${rank}</span>${escapeHtml(item.title)}</button>`;
      })
      .join("");
    requestAnimationFrame(syncTickerSpeed);
    /* Re-sync speed whenever live Google News replaces ticker items */
    if (!track.dataset.speedObs && window.MutationObserver) {
      track.dataset.speedObs = "1";
      new MutationObserver(() => requestAnimationFrame(syncTickerSpeed)).observe(track, { childList: true });
    }
  }

  function renderHero() {
    const lead = ARTICLES.heroLead;
    const side = ARTICLES.heroSide;

    document.getElementById("heroMainGrid").innerHTML = `
      <article class="hero-card hero-card--lead" data-article-id="${lead.id}" data-category="${lead.category}" tabindex="0">
        ${bookmarkBtnHtml(lead.id)}
        <div class="media-box ${getFallbackClass(lead.category)}">${renderMedia(lead).replace('loading="lazy"', 'loading="eager" fetchpriority="high"')}</div>
        <div class="hero-card__content">
          <span class="badge ${getBadgeClass(lead)}">${lead.category}</span>
          <h1 class="hero-card__title">${escapeHtml(lead.title)}</h1>
          <p class="hero-card__excerpt">${escapeHtml(lead.excerpt)}</p>
          <time class="hero-card__date">${lead.date}</time>
        </div>
      </article>
      <div class="hero-side">
        ${side.map(item => `
          <article class="hero-card hero-card--medium" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
            ${bookmarkBtnHtml(item.id)}
            <div class="media-box ${getFallbackClass(item.category)}">${renderMedia(item)}</div>
            <div class="hero-card__content">
              <span class="badge ${getBadgeClass(item)}">${item.category}</span>
              <h2 class="hero-card__title">${escapeHtml(item.title)}</h2>
              <time class="hero-card__date">${item.date}</time>
            </div>
          </article>
        `).join("")}
      </div>
    `;

    document.getElementById("heroSmallGrid").innerHTML = ARTICLES.heroSmall.map(item => `
      <article class="hero-card hero-card--small" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        ${bookmarkBtnHtml(item.id)}
        <div class="media-box ${getFallbackClass(item.category)}">${renderMedia(item)}</div>
        <span class="badge ${getBadgeClass(item)}">${item.category}</span>
        <div class="hero-card__content">
          <h2 class="hero-card__title">${escapeHtml(item.title)}</h2>
          <time class="hero-card__date">${item.date}</time>
        </div>
      </article>
    `).join("");
  }

  function renderEditorsPick() {
    document.getElementById("editorsRow1").innerHTML = ARTICLES.editorsPickRow1.map(item => `
      <article class="editors-feature story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        <div class="editors-feature__media media-box ${getFallbackClass(item.category)}">
          ${bookmarkBtnHtml(item.id)}
          ${renderMedia(item)}
          <span class="badge ${getBadgeClass(item)}">${item.category}</span>
        </div>
        <div class="editors-feature__body">
          <h3 class="editors-feature__title">${escapeHtml(item.title)}</h3>
          <p class="editors-feature__excerpt">${escapeHtml(item.excerpt)}</p>
          <time class="editors-feature__date">${item.date}</time>
        </div>
      </article>
    `).join("");

    document.getElementById("editorsRow2").innerHTML = ARTICLES.editorsPickRow2.map(item => `
      <article class="vertical-card story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        <div class="vertical-card__media-wrap">
          <div class="vertical-card__media media-box ${getFallbackClass(item.category)}">
            ${bookmarkBtnHtml(item.id)}
            ${renderMedia(item)}
          </div>
          <span class="badge vertical-card__badge ${getBadgeClass(item)}">${item.category}</span>
        </div>
        <h3 class="vertical-card__title">${escapeHtml(item.title)}</h3>
        <time class="vertical-card__date">${item.date}</time>
      </article>
    `).join("");
  }

  /* Multi-City Interactive Weather Widget (fixed d.temp bug + °C/°F) */
  function renderWeatherUI() {
    const cityData = CITY_WEATHER[state.city] || CITY_WEATHER.Chennai;
    const day = cityData.days[state.selectedDayIdx] || cityData.days[3];
    const unitLabel = state.unit === "F" ? "°f" : "°c";

    document.getElementById("weatherCitySelect").value = state.city;
    document.getElementById("subbarCityLabel").textContent = state.city;
    document.getElementById("subbarCondLabel").textContent = cityData.shortCondition;
    document.getElementById("weatherLocation").textContent = cityData.location;
    document.getElementById("weatherMainIcon").innerHTML = WEATHER_SVGS[day.icon] || WEATHER_SVGS.partly;
    document.getElementById("weatherTemp").textContent = formatTemp(day.temp);
    document.querySelector(".climate-temp__unit").textContent = unitLabel;
    /* The card's live sky follows the chosen day (js/weather-fx.js) */
    window.DD_WEATHER_STATE = { day, city: state.city };
    window.DD_WEATHER_FX?.setSky?.(day, state.city);
    document.getElementById("weatherCondition").textContent = `${day.day} · ${day.condition}`;
    document.getElementById("weatherHigh").textContent = `${formatTemp(day.high)}°`;
    document.getElementById("weatherLow").textContent = `${formatTemp(day.low)}°`;
    document.getElementById("weatherHumidity").textContent = day.humidity;
    document.getElementById("weatherWind").textContent = day.wind;

    document.querySelectorAll("[data-unit]").forEach(btn => {
      btn.setAttribute("aria-pressed", btn.dataset.unit === state.unit ? "true" : "false");
    });

    const container = document.getElementById("weatherDays");
    const sig = `${state.city}:${state.unit}`;
    if (container.dataset.sig !== sig || container.children.length !== cityData.days.length) {
      container.dataset.sig = sig;
      container.innerHTML = cityData.days.map((d, idx) => `
        <button class="day-tile" type="button" data-day-index="${idx}" aria-pressed="${idx === state.selectedDayIdx ? "true" : "false"}" aria-label="${d.day}: ${escapeHtml(d.condition)}, ${formatTemp(d.temp)}°" title="${escapeHtml(d.condition)} — tap to play it across the page">
          <span>${d.day}</span>
          <span class="day-tile__icon" aria-hidden="true">${WEATHER_SVGS[d.icon]}</span>
          <span>${formatTemp(d.temp)}°</span>
        </button>
      `).join("");
    } else {
      container.querySelectorAll(".day-tile").forEach((b, idx) => {
        b.setAttribute("aria-pressed", idx === state.selectedDayIdx ? "true" : "false");
      });
    }
  }

  function initWeather() {
    renderWeatherUI();
    const dayAt = (idx) => (CITY_WEATHER[state.city] || CITY_WEATHER.Chennai).days[idx];
    /* Tapping a day selects it and plays its weather across the page */
    const triggerDay = (idx) => {
      state.selectedDayIdx = idx;
      renderWeatherUI();
      const day = dayAt(idx);
      if (day) window.DD_WEATHER_FX?.play?.(day, state.city);
    };

    const daysWrap = document.getElementById("weatherDays");
    daysWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".day-tile");
      if (!btn) return;
      triggerDay(Number(btn.dataset.dayIndex));
    });

    /* Hovering or tabbing across the days previews each sky inside the card
       only; it does not change the chosen day or play anything on the page */
    const previewTile = (btn) => window.DD_WEATHER_FX?.preview?.(btn ? dayAt(Number(btn.dataset.dayIndex)) : null);
    daysWrap.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const btn = e.target.closest?.(".day-tile");
      if (btn) previewTile(btn);
    });
    daysWrap.addEventListener("pointerleave", () => previewTile(null));
    daysWrap.addEventListener("focusin", (e) => {
      const btn = e.target.closest?.(".day-tile");
      if (btn) previewTile(btn);
    });
    daysWrap.addEventListener("focusout", (e) => {
      if (!daysWrap.contains(e.relatedTarget)) previewTile(null);
    });

    /* Clicking the main weather icon replays the current day's effect with sound */
    document.getElementById("weatherMainIcon")?.addEventListener("click", () => {
      triggerDay(state.selectedDayIdx);
    });

    document.getElementById("weatherCitySelect").addEventListener("change", (e) => {
      state.city = e.target.value;
      writeJSON("dd-city", state.city);
      renderWeatherUI();
      showToast(`Weather updated for ${state.city}`);
    });

    document.getElementById("subbarCityBtn").addEventListener("click", () => {
      const cities = Object.keys(CITY_WEATHER);
      const nextIdx = (cities.indexOf(state.city) + 1) % cities.length;
      state.city = cities[nextIdx];
      writeJSON("dd-city", state.city);
      renderWeatherUI();
      showToast(`Switched forecast to ${state.city}`);
    });

    document.querySelectorAll("[data-unit]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.unit = btn.dataset.unit;
        writeJSON("dd-unit", state.unit);
        renderWeatherUI();
      });
    });
  }

  function renderDarkBand() {
    const { lead, cards, small } = ARTICLES.darkFeatured;
    document.getElementById("darkTopGrid").innerHTML = `
      <article class="dark-card dark-card--lead story-card" data-article-id="${lead.id}" data-category="${lead.category}" tabindex="0">
        <div class="dark-card__media media-box ${getFallbackClass(lead.category)}">
          ${bookmarkBtnHtml(lead.id)}
          ${renderMedia(lead)}
          <span class="badge ${getBadgeClass(lead)}">${lead.category}</span>
        </div>
        <h3 class="dark-card__title">${escapeHtml(lead.title)}</h3>
        <time class="dark-card__date">${lead.date}</time>
      </article>
      ${cards.map(item => `
        <article class="dark-card story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
          <div class="dark-card__media media-box ${getFallbackClass(item.category)}">
            ${bookmarkBtnHtml(item.id)}
            ${renderMedia(item)}
            <span class="badge ${getBadgeClass(item)}">${item.category}</span>
          </div>
          <h3 class="dark-card__title">${escapeHtml(item.title)}</h3>
          <time class="dark-card__date">${item.date}</time>
        </article>
      `).join("")}
    `;

    document.getElementById("darkSmallGrid").innerHTML = small.map(item => `
      <article class="dark-small-card story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        <div class="dark-small-card__media media-box ${getFallbackClass(item.category)}">
          ${renderMedia(item)}
        </div>
        <div>
          <h4 class="dark-small-card__title">${escapeHtml(item.title)}</h4>
          <time class="dark-small-card__date">${item.date}</time>
        </div>
      </article>
    `).join("");
  }

  function renderCategories() {
    document.getElementById("categoryGrid").innerHTML = ARTICLES.categoryCards.map(cat => `
      <article class="category-card" data-category-jump="${cat.label || cat.category}" tabindex="0">
        <div class="category-card__media media-box ${getFallbackClass(cat.category)}">
          ${renderMedia(cat)}
        </div>
        <div class="category-card__footer">
          <div>
            <h3 class="category-card__title">${cat.category}</h3>
            <p class="category-card__count">${cat.count}</p>
          </div>
          <span class="round-plus" aria-hidden="true">+</span>
        </div>
      </article>
    `).join("");
  }

  function renderEditorialFeed() {
    document.getElementById("editorialFeed").innerHTML = ARTICLES.editorialFeed.map(item => `
      <article class="editorial-item story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        <div>
          <h3 class="editorial-item__title">${escapeHtml(item.title)}</h3>
          <p class="editorial-item__excerpt">
            <span class="drop-cap" aria-hidden="true">${item.dropCap}</span>
            <span>${escapeHtml(item.excerpt)}</span>
          </p>
          <time class="editorial-item__date">${item.date}</time>
        </div>
        <div class="editorial-item__media media-box ${getFallbackClass(item.category)}">
          ${bookmarkBtnHtml(item.id)}
          ${renderMedia(item)}
        </div>
      </article>
    `).join("");

    document.getElementById("sidebarBriefs").innerHTML = ARTICLES.sidebarBriefs.map(item => `
      <article class="brief-card story-card" data-article-id="${item.id}" data-category="${item.category}" tabindex="0">
        <div class="brief-card__media media-box ${getFallbackClass(item.category)}">
          ${renderMedia(item)}
        </div>
        <div>
          <h4 class="brief-card__title">${escapeHtml(item.title)}</h4>
          <time class="brief-card__date">${item.date}</time>
        </div>
      </article>
    `).join("");
  }

  function renderFooter() {
    document.getElementById("footerSitemap").innerHTML = FOOTER_COLUMNS.map(col => `
      <div>
        <h3 class="footer-col__title"><a href="#section/${col.heading.toLowerCase().replace(/\s+/g, "-")}" data-category-filter="${col.heading}">${col.heading}</a></h3>
        <ul class="footer-col__list">
          ${col.links.map(link => `<li><a class="footer-col__link" href="#main-content" data-toast="Opening ${col.heading} · ${link}">${link}</a></li>`).join("")}
        </ul>
      </div>
    `).join("");
  }

  /* Dedicated Section Page Renderer (#section/<slug>) */
  function showHome() {
    document.getElementById("homeEditionContainer").hidden = false;
    const secContainer = document.getElementById("sectionPageContainer");
    secContainer.hidden = true;
    secContainer.innerHTML = "";
    document.querySelectorAll("[data-category-filter]").forEach(el => {
      el.setAttribute("aria-current", el.dataset.categoryFilter === "Home" ? "true" : "false");
    });
    if (/^#(section|article)\//.test(location.hash)) {
      history.replaceState(null, "", "#top");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSectionPage(categoryOrSlug, pushHash = true) {
    const sections = window.DD_SECTIONS || {};
    const slug = String(categoryOrSlug || "").trim().toLowerCase().replace(/\s+/g, "-");
    const aliasMap = {
      world: "world-news",
      style: "entertainment",
      travel: "world-news",
      ai: "artificial-intelligence"
    };
    if (["dashboard", "study-dashboard", "edu-dashboard"].includes(slug)) {
      location.replace("dashboard.html");
      return;
    }
    const section = sections[slug] || sections[aliasMap[slug]];
    if (!section) {
      showHome();
      return;
    }

    document.getElementById("homeEditionContainer").hidden = true;
    const container = document.getElementById("sectionPageContainer");
    container.hidden = false;
    container.style.setProperty("--sec-accent", section.accent || "#1d4ed8");

    const [lead, ...rest] = section.articles;
    const allSectionList = Object.values(sections);
    const secBannerImg = section.articles.find(a => a.image)?.image || ({
      business: "assets/images/banner-cybertruck.jpg",
      education: "assets/images/hero-streaming.jpg",
      entertainment: "assets/images/hero-dhanush.jpg",
      science: "assets/images/card-tesla.jpg",
      sports: "assets/images/banner-thar.jpg",
      "world-news": "assets/images/banner-cybertruck.jpg",
      climate: "assets/images/banner-thar.jpg"
    })[section.slug];

    /* Education tab (3rd tab): dedicated Student & Exam Hub instead of repeating Home news layout */
    if (section.slug === "education" && window.DD_EDU_LANDING?.mount) {
      const secGnewsEl = window.DD_EDU_LANDING.mount(container, {
        onBackHome: showHome,
        onAskBrief: () => window.DD_GEMINI?.briefSection?.(section),
        onRefreshNews: (target) => window.DD_GNEWS?.syncSectionLive?.("education", target)
      });
      document.querySelectorAll("[data-category-filter]").forEach(el => {
        el.setAttribute("aria-current", el.dataset.categoryFilter.toLowerCase() === section.name.toLowerCase() ? "true" : "false");
      });
      if (pushHash) history.replaceState(null, "", `#section/${section.slug}`);
      if (window.DD_GNEWS?.syncSectionLive && secGnewsEl) {
        window.DD_GNEWS.syncSectionLive("education", secGnewsEl);
      }
      window.DD_KALAM_INTRO?.play();
      syncBookmarksUI();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    container.innerHTML = `
      <header class="section-hero">
        ${secBannerImg ? `<img class="section-hero__bg" src="${secBannerImg}" alt="" aria-hidden="true" />` : ""}
        <div class="section-hero__top">
          <button class="section-back-btn" type="button" id="secBackHomeBtn">← Back to Front Page</button>
          <span class="section-verified-pill">● ${escapeHtml(section.editionNote)}</span>
        </div>
        <div>
          <span class="badge ${section.badgeClass}" style="margin-bottom:0.65rem">${escapeHtml(section.name)}</span>
          <h1 class="section-hero__title">${escapeHtml(section.name)} Desk</h1>
          <p class="section-hero__tagline">${escapeHtml(section.tagline)}</p>
        </div>
        <div class="section-hero__actions">
          ${section.slug === "education" ? `<a class="tool-chip tool-chip--gemini" id="secOpenDashBtn" href="dashboard.html"><span class="i3d i3d--glyph" data-i3d="overview">📊</span> Open Study Dashboard →</a>` : ""}
          <button class="tool-chip tool-chip--gemini" type="button" id="secGeminiBriefBtn">✦ Brief ${escapeHtml(section.name)} with AskAzmuth</button>
          <button class="deck-btn" type="button" id="secGnewsSyncBtn">↻ Refresh Live News</button>
          <span style="font-size:0.82rem;color:var(--text-muted);font-weight:600">${section.articles.length} verified stories + live feed</span>
        </div>
      </header>

      <div class="section-layout">
        <div>
          <article class="section-lead-card" data-article-id="${lead.id}" tabindex="0">
            <div class="section-lead-card__media media-box ${getFallbackClass(lead.category)}">
              ${bookmarkBtnHtml(lead.id)}
              ${renderMedia(lead)}
            </div>
            <div class="section-lead-card__body">
              <span class="badge ${lead.badgeClass}">${escapeHtml(lead.category)} · Lead Story</span>
              <h2 class="section-lead-card__title">${escapeHtml(lead.title)}</h2>
              <p class="section-lead-card__excerpt">${escapeHtml(lead.excerpt)}</p>
              <div class="sec-meta-row">
                <span>${escapeHtml(lead.author)} · ${escapeHtml(lead.date)} · ${escapeHtml(lead.readTime)}</span>
                ${lead.source ? `<span class="source-tag">Source: ${escapeHtml(lead.source)}</span>` : ""}
              </div>
            </div>
          </article>

          <div class="section-grid">
            ${rest.map(item => `
              <article class="sec-card" data-article-id="${item.id}" tabindex="0">
                <div class="sec-card__media media-box ${getFallbackClass(item.category)}">
                  ${bookmarkBtnHtml(item.id)}
                  ${renderMedia(item)}
                </div>
                <div class="sec-card__body">
                  <h3 class="sec-card__title">${escapeHtml(item.title)}</h3>
                  <p class="sec-card__excerpt">${escapeHtml(item.excerpt)}</p>
                  <div class="sec-meta-row">
                    <span>${escapeHtml(item.date)} · ${escapeHtml(item.readTime)}</span>
                    ${item.source ? `<span class="source-tag">${escapeHtml(item.source)}</span>` : ""}
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
          <div class="gnews-sec-wrap" id="secGnewsResults"></div>
        </div>

        <aside class="section-sidebar" aria-label="${escapeHtml(section.name)} key figures and sections">
          <div class="metrics-panel">
            <h3 class="metrics-panel__heading">Key Facts · ${escapeHtml(section.name)}</h3>
            ${section.metrics.map(m => `
              <div class="metric-row">
                <div class="metric-row__value">${escapeHtml(m.value)}</div>
                <div class="metric-row__label">${escapeHtml(m.label)}</div>
              </div>
            `).join("")}
          </div>

          <div class="section-switcher">
            <h3 class="section-switcher__title">All Daily Dose Sections</h3>
            <div class="section-pills">
              <button class="section-pill" type="button" data-open-home>Front Page</button>
              ${allSectionList.map(s =>
                s.slug === "climate"
                  ? `<a class="section-pill" href="climate.html" target="_blank" rel="noopener noreferrer">${escapeHtml(s.name)} ↗</a>`
                  : `<button class="section-pill" type="button" data-section-switch="${s.slug}" aria-current="${s.slug === section.slug ? "true" : "false"}">${escapeHtml(s.name)}</button>`
              ).join("")}
            </div>
          </div>
        </aside>
      </div>
    `;

    document.querySelectorAll("[data-category-filter]").forEach(el => {
      el.setAttribute("aria-current", el.dataset.categoryFilter.toLowerCase() === section.name.toLowerCase() ? "true" : "false");
    });

    if (pushHash) {
      history.replaceState(null, "", `#section/${section.slug}`);
    }

    document.getElementById("secBackHomeBtn")?.addEventListener("click", showHome);
    document.getElementById("secGeminiBriefBtn")?.addEventListener("click", () => {
      window.DD_GEMINI?.briefSection?.(section);
    });
    const secGnewsEl = document.getElementById("secGnewsResults");
    document.getElementById("secGnewsSyncBtn")?.addEventListener("click", () => {
      window.DD_GNEWS?.syncSectionLive?.(section.slug, secGnewsEl);
    });
    /* Auto-load real live Google News whenever a section page opens */
    if (window.DD_GNEWS?.syncSectionLive && secGnewsEl) {
      window.DD_GNEWS.syncSectionLive(section.slug, secGnewsEl);
    }
    if (section.slug === "education") window.DD_KALAM_INTRO?.play();
    container.querySelectorAll("[data-open-home]").forEach(b => b.addEventListener("click", showHome));
    container.querySelectorAll("[data-section-switch]").forEach(b => b.addEventListener("click", () => openSectionPage(b.dataset.sectionSwitch)));
    /* Exam tags, practice and revision for UPSC and TNPSC aspirants (js/politics-exam.js) */
    window.DD_POL_EXAM?.decorateSection?.(container, section);
    /* Science tab bar: Overview, Physics, Chemistry, Biology (js/science-desk.js) */
    window.DD_SCIENCE?.decorateSection?.(container, section);
    syncBookmarksUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* Enhanced Article Reader Modal */
  function stopSpeech() {
    try {
      window.speechSynthesis?.cancel();
    } catch (_) { }
  }

  function openArticle(article) {
    if (!article) return;
    stopSpeech();
    state.readIds.add(article.id);
    writeJSON("dd-read", [...state.readIds]);

    const dialog = document.getElementById("readerDialog");
    const badge = document.getElementById("readerBadge");
    badge.className = `badge ${getBadgeClass(article)}`;
    badge.textContent = article.category;

    const saved = state.bookmarks.has(article.id);
    const related = ALL_ARTICLES.filter(a => a.id !== article.id && a.category === article.category).slice(0, 3);
    const bodyParagraphs = article.body || [article.excerpt || ""];

    const bodyEl = document.getElementById("readerBody");
    bodyEl.innerHTML = `
      <div class="media-box ${getFallbackClass(article.category)}" style="border-radius:4px;aspect-ratio:16/9">
        ${renderMedia(article, "reader-img")}
      </div>
      <div class="reader-toolbar" role="toolbar" aria-label="Reading tools">
        <div class="reader-toolbar__group">
          <button class="tool-chip" type="button" data-font-size="sm" aria-pressed="${state.readerSize === "sm"}">A-</button>
          <button class="tool-chip" type="button" data-font-size="md" aria-pressed="${state.readerSize === "md"}">A</button>
          <button class="tool-chip" type="button" data-font-size="lg" aria-pressed="${state.readerSize === "lg"}">A+</button>
        </div>
        <div class="reader-toolbar__group">
          <button class="tool-chip tool-chip--gemini" type="button" id="readerGeminiBtn" title="Summarize with AskAzmuth">✦ Summarize</button>
          <button class="tool-chip" type="button" id="readerListenBtn" aria-pressed="false">♪ Listen</button>
          <button class="tool-chip" type="button" id="readerBookmarkBtn" aria-pressed="${saved}">${saved ? "★ Saved" : "☆ Save"}</button>
          <button class="tool-chip" type="button" id="readerShareBtn">↗ Share</button>
        </div>
      </div>
      <h2 class="reader-title" id="readerTitle">${escapeHtml(article.title)}</h2>
      <div class="reader-meta">
        <span>By <strong>${escapeHtml(article.author || "Daily Dose Staff")}</strong></span>
        <span>•</span>
        <time>${escapeHtml(article.date)}</time>
        <span>•</span>
        <span>${article.readTime || "4 min read"}</span>
        ${article.source ? `<span class="source-tag">Source: ${escapeHtml(article.source)}</span>` : ""}
      </div>
      ${bodyParagraphs.map(p => `<p class="reader-copy" data-size="${state.readerSize}">${escapeHtml(p)}</p>`).join("")}
      ${article.url ? `<div style="padding-top:0.25rem"><a class="deck-btn deck-btn--yt" style="display:inline-flex;padding:0.5rem 0.95rem" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">Read Original Article ↗</a></div>` : ""}
      ${related.length ? `
        <div class="related-stories">
          <h3 class="related-stories__heading">More in ${escapeHtml(article.category)}</h3>
          <div class="related-stories__grid">
            ${related.map(r => `
              <button class="related-card" type="button" data-related-id="${r.id}">
                <span class="badge ${getBadgeClass(r)}" style="padding:0.2rem 0.5rem;font-size:0.68rem">${escapeHtml(r.category)}</span>
                <div class="related-card__title">${escapeHtml(r.title)}</div>
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;

    window.DD_POL_EXAM?.decorateReader?.(article, bodyEl);
    bodyEl.scrollTop = 0;
    document.getElementById("readerProgressBar").style.width = "0%";

    bodyEl.querySelectorAll("[data-font-size]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.readerSize = btn.dataset.fontSize;
        writeJSON("dd-reader-size", state.readerSize);
        bodyEl.querySelectorAll(".reader-copy").forEach(p => { p.dataset.size = state.readerSize; });
        bodyEl.querySelectorAll("[data-font-size]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });

    const bookmarkBtn = document.getElementById("readerBookmarkBtn");
    bookmarkBtn.addEventListener("click", () => {
      toggleBookmark(article.id);
      const isNowSaved = state.bookmarks.has(article.id);
      bookmarkBtn.setAttribute("aria-pressed", String(isNowSaved));
      bookmarkBtn.textContent = isNowSaved ? "★ Saved" : "☆ Save";
    });

    document.getElementById("readerGeminiBtn").addEventListener("click", () => {
      dialog.close();
      window.DD_GEMINI?.summarizeArticle(article);
    });

    document.getElementById("readerShareBtn").addEventListener("click", () => {
      const shareText = `${article.title} — Daily Dose`;
      navigator.clipboard?.writeText(shareText).catch(() => { });
      showToast("Headline link copied to clipboard!");
    });

    const listenBtn = document.getElementById("readerListenBtn");
    listenBtn.addEventListener("click", () => {
      if (!("speechSynthesis" in window)) {
        showToast("Audio narration unavailable in this browser");
        return;
      }
      if (listenBtn.getAttribute("aria-pressed") === "true") {
        stopSpeech();
        listenBtn.setAttribute("aria-pressed", "false");
        listenBtn.textContent = "♪ Listen";
        return;
      }
      stopSpeech();
      const utter = new SpeechSynthesisUtterance(`${article.title}. ${bodyParagraphs.join(" ")}`);
      utter.rate = 1.02;
      utter.onend = () => {
        listenBtn.setAttribute("aria-pressed", "false");
        listenBtn.textContent = "♪ Listen";
      };
      listenBtn.setAttribute("aria-pressed", "true");
      listenBtn.textContent = "■ Stop";
      window.speechSynthesis.speak(utter);
    });

    bodyEl.querySelectorAll("[data-related-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const next = ALL_ARTICLES.find(a => a.id === btn.dataset.relatedId);
        if (next) openArticle(next);
      });
    });

    if (!dialog.open) dialog.showModal();
  }

  /* Smart Category Filter (fixes Artificial Intelligence -> Science/Tech/AI matches) */
  function matchesCategory(card, category) {
    const normalized = category.toLowerCase();
    if (normalized === "home" || normalized === "all") return true;
    const cardCat = (card.dataset.category || "").toLowerCase();
    const cardTitle = (card.textContent || "").toLowerCase();

    if (normalized.includes("artificial intelligence") || normalized === "ai") {
      return cardCat === "science" || cardCat === "technology" || /\b(ai|robot|nvidia|tesla|driver)\b/.test(cardTitle);
    }
    if (normalized === "world news") {
      return cardCat === "national" || cardCat === "world news" || cardCat === "politics";
    }
    if (normalized === "education") {
      return cardCat === "national" || /\b(neet|school|college|study|student)\b/.test(cardTitle);
    }
    if (normalized === "sports") {
      return /\b(match|team|win|sport|race|ferrari)\b/.test(cardTitle) || cardCat === "automobiles";
    }
    return cardCat === normalized || cardCat.includes(normalized) || normalized.includes(cardCat);
  }

  function applyCategoryFilter(category) {
    const filterBar = document.getElementById("filterBar");
    const filterText = document.getElementById("filterBarText");

    document.querySelectorAll("[data-category-filter]").forEach(el => {
      el.setAttribute("aria-current", el.dataset.categoryFilter === category ? "true" : "false");
    });

    const isAll = category.toLowerCase() === "home" || category.toLowerCase() === "all";
    let visibleCount = 0;

    document.querySelectorAll("[data-article-id]").forEach(card => {
      const match = isAll || matchesCategory(card, category);
      card.classList.toggle("is-filtered-out", !match);
      if (match) visibleCount++;
    });

    if (isAll) {
      filterBar.classList.remove("is-active");
    } else {
      filterBar.classList.add("is-active");
      filterText.textContent = visibleCount
        ? `Filtering by "${category}" — ${visibleCount} matching ${visibleCount === 1 ? "story" : "stories"}`
        : `No exact matches for "${category}" in this edition. Click "Show All Stories" to reset.`;
    }
  }

  /* Saved Reading List Dialog */
  function openSavedDialog() {
    const body = document.getElementById("savedBody");
    const savedItems = ALL_ARTICLES.filter(a => state.bookmarks.has(a.id));

    body.innerHTML = savedItems.length
      ? savedItems.map(a => `
          <div class="saved-row">
            <button class="saved-row__btn" type="button" data-open-saved="${a.id}">
              <div class="search-hit__title">${escapeHtml(a.title)}</div>
              <div class="search-hit__meta">${escapeHtml(a.category)} · ${escapeHtml(a.date)}</div>
            </button>
            <button class="saved-row__remove" type="button" data-remove-saved="${a.id}">Remove</button>
          </div>
        `).join("")
      : `<div class="saved-empty">No saved stories yet.<br />Hover any story card or click <strong>Save</strong> inside the reader to build your reading list.</div>`;

    document.getElementById("savedDialog").showModal();
  }

  /* E-Paper Broadsheet Preview */
  function openEpaperDialog() {
    const lead = ARTICLES.heroLead;
    const list = [
      ...ARTICLES.heroSide,
      ...ARTICLES.heroSmall.slice(0, 2),
      ARTICLES.editorsPickRow1[1]
    ];
    document.getElementById("epaperPreview").innerHTML = `
      <div class="epaper-sheet__mast">
        <div class="epaper-sheet__title">Daily Dose</div>
        <div class="epaper-sheet__meta">
          <span>${escapeHtml(state.city)} Morning Edition</span>
          <span>${document.getElementById("todayDateLabel").textContent}</span>
          <span>Vol. XIV · No. 235</span>
        </div>
      </div>
      <div class="epaper-sheet__cols">
        <div class="epaper-sheet__lead">
          <h3>${escapeHtml(lead.title)}</h3>
          <p>${escapeHtml(lead.excerpt)}</p>
        </div>
        <ul class="epaper-sheet__side">
          ${list.map(i => `<li>${escapeHtml(i.title)}</li>`).join("")}
        </ul>
      </div>
    `;
    document.getElementById("epaperDialog").showModal();
  }

  /* Floating Audio Newsroom Briefing Player */
  function initAudioBriefing() {
    const bar = document.getElementById("audioBar");
    const playBtn = document.getElementById("audioPlayBtn");
    const titleEl = document.getElementById("audioTitle");
    const kickerEl = document.getElementById("audioKicker");
    const queue = [
      ARTICLES.heroLead,
      ...BREAKING_STORIES,
      ...ARTICLES.editorsPickRow1
    ];
    let idx = 0;
    let speaking = false;

    const speakCurrent = () => {
      const item = queue[idx];
      titleEl.textContent = item.title;
      kickerEl.textContent = `Audio Briefing · Story ${idx + 1} of ${queue.length} · ${item.category}`;
      if (!("speechSynthesis" in window)) {
        showToast("Speech synthesis unavailable — displaying headline");
        return;
      }
      stopSpeech();
      const utter = new SpeechSynthesisUtterance(`${item.category}. ${item.title}. ${(item.body || [item.excerpt || ""])[0]}`);
      utter.rate = 1.02;
      utter.onend = () => {
        if (!speaking) return;
        idx = (idx + 1) % queue.length;
        speakCurrent();
      };
      window.speechSynthesis.speak(utter);
    };

    const openBar = (autoStart = true) => {
      bar.classList.add("is-open");
      if (autoStart) {
        speaking = true;
        playBtn.textContent = "❚❚";
        speakCurrent();
      }
    };

    document.getElementById("audioOpenBtn")?.addEventListener("click", () => openBar(true));
    document.getElementById("footerListenLink")?.addEventListener("click", (e) => {
      e.preventDefault();
      openBar(true);
    });

    playBtn.addEventListener("click", () => {
      if (speaking) {
        speaking = false;
        stopSpeech();
        playBtn.textContent = "▶";
      } else {
        speaking = true;
        playBtn.textContent = "❚❚";
        speakCurrent();
      }
    });

    document.getElementById("audioNextBtn").addEventListener("click", () => {
      idx = (idx + 1) % queue.length;
      if (speaking) speakCurrent();
      else {
        const item = queue[idx];
        titleEl.textContent = item.title;
        kickerEl.textContent = `Audio Briefing · Story ${idx + 1} of ${queue.length} · ${item.category}`;
      }
    });

    document.getElementById("audioCloseBtn").addEventListener("click", () => {
      speaking = false;
      stopSpeech();
      playBtn.textContent = "▶";
      bar.classList.remove("is-open");
    });
  }

  /* Dark / Light Theme */
  function initTheme() {
    const root = document.documentElement;
    const toggle = document.getElementById("themeToggleBtn");
    let saved = "light";
    try {
      saved = localStorage.getItem("dd-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    } catch (_) { }

    const setTheme = (next) => {
      root.dataset.theme = next;
      toggle.setAttribute("aria-checked", next === "dark" ? "true" : "false");
      try { localStorage.setItem("dd-theme", next); } catch (_) { }
    };

    setTheme(saved);
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      if (document.startViewTransition) {
        document.startViewTransition(() => setTheme(next));
      } else {
        setTheme(next);
      }
      showToast(`${next === "dark" ? "Dark" : "Light"} reading mode enabled`);
    });
    /* Back button from the dashboard: the browser may bring this page back exactly as it was left */
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) setTheme(localStorage.getItem("dd-theme") || root.dataset.theme);
    });
  }

  /* Real YouTube Cinema Media Player — Sundar Pichai Interviews */
  function initVideoPlayer() {
    const VIDEO_PLAYLIST = [
      {
        id: "j9qGmO8Yy-Y",
        tag: "Stanford GSB",
        badge: "FEATURED INTERVIEW · STANFORD GSB",
        meta: "Stanford Graduate School of Business · View From The Top · 32:00",
        title: "When Google CEO Sundar Pichai debunked myths about his schooling...",
        durLabel: "32:00",
        durationSec: 1920,
        chapters: [
          { t: 0, label: "Intro & Welcome" },
          { t: 135, label: "Early Life & Schooling" },
          { t: 400, label: "Wikipedia Myths & Vana Vani" },
          { t: 860, label: "Building Products at Google" },
          { t: 1380, label: "Leadership & Advice" }
        ],
        summary: {
          id: "video-pichai-stanford",
          category: "Technology",
          badgeClass: "badge--technology",
          title: "Sundar Pichai at Stanford GSB: Schooling Myths, Leadership & Google's Vision",
          author: "Stanford GSB / Daily Dose Video",
          source: "YouTube · Stanford Graduate School of Business",
          date: "Featured Interview",
          readTime: "3 min notes",
          art: "robot",
          image: "https://i.ytimg.com/vi/j9qGmO8Yy-Y/hqdefault.jpg",
          body: [
            "During his View From The Top interview at Stanford Graduate School of Business, Google and Alphabet CEO Sundar Pichai laughed off viral internet rumors and hundreds of Wikipedia edits claiming he attended various schools across India.",
            "He clarified that he completed his school education at Vana Vani on the IIT Madras campus in Chennai, and joked about exaggerated claims regarding his early academic life.",
            "The wide-ranging conversation also covers humble leadership, empowering engineering teams, building products for billions of users, and staying optimistic about emerging technology."
          ]
        }
      },
      {
        id: "-yLlMk41sro",
        tag: "IIT Kharagpur",
        badge: "BACK ON CAMPUS · IIT KHARAGPUR",
        meta: "IIT Kharagpur · Full Speech & Student Q&A · 57:00",
        title: "Sundar Pichai Full Speech & Student Q&A at IIT Kharagpur",
        durLabel: "57:00",
        durationSec: 3420,
        chapters: [
          { t: 0, label: "Return to Campus" },
          { t: 240, label: "Hostel & College Memories" },
          { t: 780, label: "India's Tech Momentum" },
          { t: 1500, label: "AI & Future Skills" },
          { t: 2220, label: "Student Q&A Session" }
        ],
        summary: {
          id: "video-pichai-iitkgp",
          category: "Education",
          badgeClass: "badge--pets",
          title: "Back on Campus: Sundar Pichai's Candid Speech & Q&A at IIT Kharagpur",
          author: "IIT Kharagpur / Daily Dose Video",
          source: "YouTube · Back on Campus",
          date: "Featured Talk",
          readTime: "3 min notes",
          art: "court",
          image: "https://i.ytimg.com/vi/-yLlMk41sro/hqdefault.jpg",
          body: [
            "Returning to his alma mater IIT Kharagpur, Sundar Pichai sat down for an open-air conversation revisiting Nehru Hall hostel memories, missed morning classes, and formative friendships.",
            "He encouraged students to take thoughtful risks, focus on solving real problems, and embrace India's rapidly growing digital and AI ecosystem."
          ]
        }
      },
      {
        id: "9V6tWC4CdFQ",
        tag: "Lex Fridman #471",
        badge: "DEEP DIVE · LEX FRIDMAN #471",
        meta: "Lex Fridman Podcast #471 · AI, Gemini & Future · 1:18:00",
        title: "Sundar Pichai: Future of AI, Gemini, Search & Computing",
        durLabel: "1:18:00",
        durationSec: 4680,
        chapters: [
          { t: 0, label: "Opening & Origins" },
          { t: 420, label: "Scaling Gemini Models" },
          { t: 1260, label: "Search in the AI Era" },
          { t: 2400, label: "Safety & AGI Timeline" },
          { t: 3600, label: "Advice for Builders" }
        ],
        summary: {
          id: "video-pichai-lex",
          category: "Technology",
          badgeClass: "badge--technology",
          title: "Sundar Pichai on Lex Fridman #471: Gemini, AI Search & Computing's Next Decade",
          author: "Lex Fridman Podcast / Daily Dose Video",
          source: "YouTube · Lex Fridman Podcast",
          date: "Deep-Dive Interview",
          readTime: "4 min notes",
          art: "robot",
          image: "https://i.ytimg.com/vi/9V6tWC4CdFQ/hqdefault.jpg",
          body: [
            "In a long-form conversation on the Lex Fridman Podcast (#471), Sundar Pichai explores how multimodal foundation models like Gemini are transforming Search, coding, scientific research, and everyday computing.",
            "He discusses balancing rapid AI innovation with safety and reliability, Google's infrastructure investments, and the skills builders need for the decade ahead."
          ]
        }
      }
    ];

    const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
    const stageWrap = document.getElementById("videoStageWrap");
    const card = document.getElementById("featuredVideo");
    const host = document.getElementById("videoIframeHost");
    const titleEl = document.getElementById("videoCardTitle");
    const metaEl = document.getElementById("videoCardMeta");
    const badgeEl = document.getElementById("videoBadgeText");
    const miniDockTitle = document.getElementById("miniDockTitle");
    const centerPlay = document.getElementById("videoCenterPlay");
    const deckPlayBtn = document.getElementById("deckPlayPauseBtn");
    const deckPlayLabel = document.getElementById("deckPlayLabel");
    const playIcon = document.getElementById("videoPlayIcon");
    const scrub = document.getElementById("videoScrub");
    const progress = document.getElementById("videoProgress");
    const timeEl = document.getElementById("videoTime");
    const chaptersWrap = document.getElementById("mediaChapters");
    const playlistWrap = document.getElementById("mediaPlaylist");
    const ytLinkTop = document.getElementById("videoExternalTop");
    const ytLinkDeck = document.getElementById("deckYouTubeLink");
    const watchBtn = document.getElementById("deckWatchLaterBtn");
    const speedBtn = document.getElementById("deckSpeedBtn");
    const muteBtn = document.getElementById("deckMuteBtn");
    const miniBtn = document.getElementById("deckMiniBtn");
    const miniRestoreBtn = document.getElementById("miniRestoreBtn");
    const theaterBtn = document.getElementById("deckTheaterBtn");
    const mediaHub = card?.closest(".media-hub");

    if (!card || !host || !deckPlayBtn || !scrub || !chaptersWrap || !playlistWrap) return;

    let activeIdx = 0;
    let currentSec = 0;
    let speedIdx = 1;
    let muted = false;
    let isLoaded = false;
    let isPlaying = false;
    let ytPlayer = null;
    let ytApiReady = false;
    let pollTimer = null;
    const watchLater = new Set(readJSON("dd-watch-later", []));

    const fmt = (s) => {
      const n = Math.max(0, Math.floor(s || 0));
      const h = Math.floor(n / 3600);
      const m = Math.floor((n % 3600) / 60);
      const sec = String(n % 60).padStart(2, "0");
      return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
    };

    const currentVideo = () => VIDEO_PLAYLIST[activeIdx];
    const ytUrl = (startSec = 0) =>
      `https://www.youtube.com/watch?v=${currentVideo().id}${startSec > 0 ? `&t=${Math.floor(startSec)}s` : ""}`;

    const syncWatchLaterUI = () => {
      const saved = watchLater.has(currentVideo().id);
      watchBtn.setAttribute("aria-pressed", String(saved));
      watchBtn.textContent = saved ? "★" : "☆";
      watchBtn.title = saved ? "Saved to Watch Later" : "Save to Watch Later";
    };

    const syncPlayButtons = () => {
      if (deckPlayLabel) deckPlayLabel.textContent = isPlaying ? "Pause" : "Play";
      if (playIcon) {
        playIcon.innerHTML = isPlaying
          ? `<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>`
          : `<path d="M8 5v14l11-7z"/>`;
      }
      card.classList.toggle("is-playing", isPlaying);
    };

    const syncLinks = () => {
      const href = ytUrl(currentSec);
      if (ytLinkTop) ytLinkTop.href = href;
      if (ytLinkDeck) ytLinkDeck.href = href;
    };

    const updateProgressUI = (cur, dur) => {
      const total = dur || currentVideo().durationSec || 1;
      const pct = Math.min(100, Math.max(0, (cur / total) * 100));
      progress.style.width = `${pct}%`;
      scrub.setAttribute("aria-valuenow", String(Math.round(pct)));
      timeEl.textContent = `${fmt(cur)} / ${fmt(total)}`;
      syncLinks();

      const chaps = currentVideo().chapters;
      let activeChapIdx = 0;
      for (let i = 0; i < chaps.length; i++) {
        if (cur >= chaps[i].t) activeChapIdx = i;
      }
      chaptersWrap.querySelectorAll(".chapter-chip").forEach((b, i) => {
        b.classList.toggle("is-active", i === activeChapIdx);
      });
    };

    const renderDeck = () => {
      const v = currentVideo();
      if (titleEl) titleEl.textContent = v.title;
      if (metaEl) metaEl.textContent = v.meta;
      if (badgeEl) badgeEl.textContent = v.badge;
      if (miniDockTitle) miniDockTitle.textContent = `${v.tag} · Sundar Pichai`;
      const posterImg = document.getElementById("videoPosterImg");
      if (posterImg && posterImg.tagName === "IMG") {
        delete posterImg.dataset.triedHq;
        posterImg.src = `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`;
        posterImg.alt = v.title;
      }
      syncLinks();
      syncWatchLaterUI();

      chaptersWrap.innerHTML =
        `<span class="media-deck__label">Chapters</span>` +
        v.chapters
          .map(
            (c, i) =>
              `<button class="chapter-chip${i === 0 ? " is-active" : ""}" type="button" data-seek-sec="${c.t}"><time>${fmt(c.t)}</time>${escapeHtml(c.label)}</button>`
          )
          .join("");

      playlistWrap.innerHTML = VIDEO_PLAYLIST.map(
        (item, i) =>
          `<button class="v-thumb-card" type="button" role="listitem" data-playlist-idx="${i}" aria-current="${i === activeIdx ? "true" : "false"}">
            <span class="v-thumb-card__media">
              <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="${escapeHtml(item.tag)}" loading="lazy" referrerpolicy="no-referrer" data-fallback-art="${escapeHtml(item.summary.art)}" />
              <span class="v-thumb-card__eq" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="v-thumb-card__dur">${escapeHtml(item.durLabel)}</span>
            </span>
            <span class="v-thumb-card__body">
              <span class="v-thumb-card__tag">${escapeHtml(item.tag)}</span>
              <span class="v-thumb-card__title">${escapeHtml(item.title)}</span>
            </span>
          </button>`
      ).join("");

      updateProgressUI(currentSec, v.durationSec);
    };

    const startPolling = () => {
      clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (ytPlayer && typeof ytPlayer.getCurrentTime === "function") {
          try {
            currentSec = ytPlayer.getCurrentTime() || currentSec;
            const dur = ytPlayer.getDuration() || currentVideo().durationSec;
            updateProgressUI(currentSec, dur);
          } catch (_) { }
        }
      }, 1000);
    };

    const mountEmbed = (startSec = 0) => {
      const v = currentVideo();
      currentSec = startSec;
      isLoaded = true;
      isPlaying = true;
      card.classList.add("is-loaded");
      syncPlayButtons();

      const originParam =
        location.protocol.startsWith("http") ? `&origin=${encodeURIComponent(location.origin)}` : "";
      const src = `https://www.youtube.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&playsinline=1&start=${Math.floor(startSec)}${originParam}`;

      host.innerHTML = `<iframe id="ddYtFrame" src="${src}" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

      /* Try connecting YouTube IFrame API for live control (speed, seek, pause, time) */
      const attachApi = () => {
        if (!window.YT || !window.YT.Player) return;
        try {
          ytPlayer = new window.YT.Player("ddYtFrame", {
            events: {
              onReady: (ev) => {
                if (muted) ev.target.mute();
                ev.target.setPlaybackRate?.(SPEEDS[speedIdx]);
                startPolling();
              },
              onStateChange: (ev) => {
                isPlaying = ev.data === 1;
                syncPlayButtons();
              },
              onError: () => {
                showToast("Embed restricted — click YT ↗ to watch directly");
              }
            }
          });
        } catch (_) { }
      };

      if (ytApiReady && window.YT?.Player) {
        attachApi();
      } else if (!document.getElementById("ytIframeApiScript")) {
        const prevReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          ytApiReady = true;
          if (typeof prevReady === "function") prevReady();
          attachApi();
        };
        const tag = document.createElement("script");
        tag.id = "ytIframeApiScript";
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        document.head.appendChild(tag);
      }
    };

    const togglePlay = () => {
      if (!isLoaded) {
        mountEmbed(currentSec);
        return;
      }
      if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
        if (isPlaying) ytPlayer.pauseVideo();
        else ytPlayer.playVideo();
      } else {
        mountEmbed(currentSec);
      }
    };

    const seekTo = (sec) => {
      const target = Math.max(0, Math.min(currentVideo().durationSec, Math.floor(sec)));
      currentSec = target;
      if (!isLoaded) {
        mountEmbed(target);
        return;
      }
      if (ytPlayer && typeof ytPlayer.seekTo === "function") {
        ytPlayer.seekTo(target, true);
        updateProgressUI(target, ytPlayer.getDuration() || currentVideo().durationSec);
      } else {
        mountEmbed(target);
      }
    };

    const toggleMute = () => {
      muted = !muted;
      muteBtn.textContent = muted ? "🔇" : "🔊";
      muteBtn.title = muted ? "Unmute (M)" : "Mute (M)";
      if (ytPlayer && typeof ytPlayer.mute === "function") {
        if (muted) ytPlayer.mute();
        else ytPlayer.unMute();
      } else {
        showToast(muted ? "Audio muted" : "Audio unmuted");
      }
    };

    const toggleWatchLater = () => {
      const id = currentVideo().id;
      if (watchLater.has(id)) {
        watchLater.delete(id);
        showToast("Removed video from Watch Later");
      } else {
        watchLater.add(id);
        showToast("Saved interview to Watch Later");
      }
      writeJSON("dd-watch-later", [...watchLater]);
      syncWatchLaterUI();
    };

    const shareVideo = () => {
      const url = ytUrl(currentSec);
      navigator.clipboard?.writeText(url).catch(() => { });
      showToast(`Copied YouTube link (${fmt(currentSec)})`);
    };

    const toggleMini = (forceOff = false) => {
      const wantMini = forceOff ? false : !card.classList.contains("is-mini");
      if (wantMini && !isLoaded) mountEmbed(currentSec);
      card.classList.toggle("is-mini", wantMini);
      stageWrap?.classList.toggle("is-docked", wantMini);
      miniBtn?.setAttribute("aria-pressed", String(wantMini));
      if (wantMini) {
        showToast("Mini-Player docked — scroll freely while watching");
      }
    };

    centerPlay?.addEventListener("click", () => mountEmbed(currentSec));
    deckPlayBtn.addEventListener("click", togglePlay);

    document.getElementById("deckBack10Btn")?.addEventListener("click", () => seekTo(currentSec - 10));
    document.getElementById("deckFwd10Btn")?.addEventListener("click", () => seekTo(currentSec + 10));

    speedBtn?.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const spd = SPEEDS[speedIdx];
      speedBtn.textContent = `${spd}×`;
      if (ytPlayer && typeof ytPlayer.setPlaybackRate === "function") {
        ytPlayer.setPlaybackRate(spd);
      }
      showToast(`Playback speed set to ${spd}×`);
    });

    muteBtn?.addEventListener("click", toggleMute);
    watchBtn?.addEventListener("click", toggleWatchLater);
    document.getElementById("videoWatchLaterTop")?.addEventListener("click", toggleWatchLater);
    document.getElementById("videoShareTop")?.addEventListener("click", shareVideo);

    miniBtn?.addEventListener("click", () => toggleMini(false));
    miniRestoreBtn?.addEventListener("click", () => toggleMini(true));

    theaterBtn?.addEventListener("click", () => {
      toggleMini(true);
      const active = mediaHub?.classList.toggle("is-theater");
      theaterBtn.setAttribute("aria-pressed", String(Boolean(active)));
      theaterBtn.textContent = active ? "▣" : "▭";
      theaterBtn.title = active ? "Exit Theater Mode" : "Theater Mode";
    });

    document.getElementById("deckGeminiBtn")?.addEventListener("click", () => {
      window.DD_GEMINI?.summarizeArticle?.(currentVideo().summary);
    });

    document.getElementById("videoFullscreenBtn")?.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else card.requestFullscreen?.().catch(() => showToast("Use the player's fullscreen button"));
    });

    scrub.addEventListener("click", (e) => {
      const rect = scrub.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      seekTo(ratio * currentVideo().durationSec);
    });

    scrub.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekTo(currentSec - 10);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekTo(currentSec + 10);
      }
    });

    chaptersWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-seek-sec]");
      if (!btn) return;
      seekTo(Number(btn.dataset.seekSec));
      showToast(`Jumping to ${fmt(Number(btn.dataset.seekSec))}`);
    });

    playlistWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-playlist-idx]");
      if (!btn) return;
      activeIdx = Number(btn.dataset.playlistIdx);
      currentSec = 0;
      ytPlayer = null;
      clearInterval(pollTimer);
      renderDeck();
      mountEmbed(0);
    });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
      if (e.key === "Escape" && card.classList.contains("is-mini")) {
        toggleMini(true);
        return;
      }
      if (inInput || !isLoaded) return;
      if (e.key === "ArrowLeft") {
        seekTo(currentSec - 10);
      } else if (e.key === "ArrowRight") {
        seekTo(currentSec + 10);
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      }
    });

    renderDeck();
  }

  /* Smart Search with Category Chips & Highlight */
  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(`(${escaped})`, "ig"), "<mark>$1</mark>");
  }

  function initSearch() {
    const dialog = document.getElementById("searchDialog");
    const input = document.getElementById("searchInput");
    const results = document.getElementById("searchResults");
    const chipsWrap = document.getElementById("searchChips");
    const topicDefs = [
      { key: "All", label: "All Topics", art: "global", fallbackImg: "assets/images/banner-cybertruck.jpg" },
      { key: "Entertainment", label: "Entertainment", art: "cinema", fallbackImg: "assets/images/hero-dhanush.jpg" },
      { key: "Science", label: "Science", art: "space", fallbackImg: "assets/images/hero-streaming.jpg" },
      { key: "Technology", label: "Technology", art: "ev", fallbackImg: "assets/images/card-tesla.jpg" },
      { key: "Artificial Intelligence", label: "AI & Tech", art: "robot", fallbackImg: "assets/images/hero-streaming.jpg" },
      { key: "Politics", label: "Politics", art: "court", fallbackImg: "assets/images/banner-thar.jpg" },
      { key: "Business", label: "Business", art: "economy", fallbackImg: "assets/images/banner-cybertruck.jpg" },
      { key: "Sports", label: "Sports", art: "wildlife", fallbackImg: "assets/images/banner-thar.jpg" },
      { key: "National", label: "India / World", art: "city", fallbackImg: "assets/images/hero-dhanush.jpg" },
      { key: "Climate", label: "Climate", art: "aurora", fallbackImg: "assets/images/card-tesla.jpg" }
    ];

    const pickTopicImage = (def) => {
      if (def.key === "All") {
        return def.fallbackImg;
      }
      const match = ALL_ARTICLES.find(
        (a) =>
          a.image &&
          ((a.category || "").toLowerCase() === def.key.toLowerCase() ||
            (def.key === "National" && /world/i.test(a.category || "")))
      );
      if (match?.image) return match.image;
      return def.fallbackImg;
    };

    const countForTopic = (key) => {
      if (key === "All") return ALL_ARTICLES.length;
      return ALL_ARTICLES.filter((a) => (a.category || "").toLowerCase() === key.toLowerCase()).length;
    };

    const renderChips = () => {
      chipsWrap.innerHTML = topicDefs
        .map((def) => {
          const imgSrc = pickTopicImage(def);
          const count = countForTopic(def.key);
          return `<button class="search-topic-banner" type="button" data-search-chip="${def.key}" aria-pressed="${def.key === state.searchCategory}">
            <img class="search-topic-banner__img" src="${imgSrc}" alt="${escapeHtml(def.label)}" loading="eager" referrerpolicy="no-referrer" data-fallback-art="${def.art}" />
            <span class="search-topic-banner__label">${escapeHtml(def.label)}</span>
            <span class="search-topic-banner__count">${count} stories</span>
          </button>`;
        })
        .join("");
    };

    const resolveHitThumb = (a) => {
      if (a.image) {
        return `<img src="${a.image}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fallback-art="${a.art || "global"}" />`;
      }
      const def = topicDefs.find((d) => d.key.toLowerCase() === (a.category || "").toLowerCase()) || topicDefs[0];
      return `<img src="${def.fallbackImg}" alt="" loading="lazy" data-fallback-art="${a.art || def.art}" />`;
    };

    const renderHits = (query = "") => {
      const q = query.trim().toLowerCase();
      const hits = ALL_ARTICLES.filter((a) => {
        const catOk =
          state.searchCategory === "All" ||
          (a.category || "").toLowerCase() === state.searchCategory.toLowerCase() ||
          (state.searchCategory === "National" && /world/i.test(a.category || ""));
        const textOk =
          !q ||
          a.title.toLowerCase().includes(q) ||
          (a.category || "").toLowerCase().includes(q) ||
          (a.excerpt || "").toLowerCase().includes(q);
        return catOk && textOk;
      }).slice(0, 10);

      results.innerHTML = hits.length
        ? hits
            .map(
              (a) => `
            <button class="search-hit" type="button" data-search-article="${a.id}">
              <span class="search-hit__thumb">${resolveHitThumb(a)}</span>
              <span class="search-hit__content">
                <span class="search-hit__title">${highlightText(a.title, query.trim())}${state.readIds.has(a.id) ? '<span class="search-hit__read-tag">Read</span>' : ""}</span>
                <span class="search-hit__meta">${escapeHtml(a.category)} · ${escapeHtml(a.author || "Daily Dose")} · ${escapeHtml(a.date)}</span>
              </span>
            </button>
          `
            )
            .join("")
        : `<p style="color:var(--text-muted);font-size:0.9rem">No stories found for "${escapeHtml(query)}".</p>`;
    };

    document.getElementById("searchOpenBtn").addEventListener("click", () => {
      renderChips();
      renderHits(input.value);
      dialog.showModal();
      setTimeout(() => input.focus(), 60);
    });

    chipsWrap.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-search-chip]");
      if (!chip) return;
      state.searchCategory = chip.dataset.searchChip;
      renderChips();
      renderHits(input.value);
    });

    input.addEventListener("input", () => renderHits(input.value));
    results.addEventListener("click", (e) => {
      const hit = e.target.closest("[data-search-article]");
      if (!hit) return;
      dialog.close();
      openArticle(ALL_ARTICLES.find((a) => a.id === hit.dataset.searchArticle));
    });

    if (location.hash === "#search") {
      setTimeout(() => {
        renderChips();
        renderHits("");
        if (!dialog.open) dialog.showModal();
      }, 650);
    }
  }

  /* Scroll Progress Ring & Back-to-Top */
  function initScrollUI() {
    const btn = document.getElementById("backToTopBtn");
    const ring = document.getElementById("scrollRingFg");
    const circumference = 128.8;

    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollTop / max));
      ring.style.strokeDashoffset = String(circumference * (1 - pct));
      btn.classList.toggle("is-visible", scrollTop > 420);
    };

    window.addEventListener("scroll", update, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    update();

    const readerBody = document.getElementById("readerBody");
    const readerBar = document.getElementById("readerProgressBar");
    readerBody.addEventListener("scroll", () => {
      const max = Math.max(1, readerBody.scrollHeight - readerBody.clientHeight);
      readerBar.style.width = `${Math.min(100, (readerBody.scrollTop / max) * 100)}%`;
    }, { passive: true });
  }

  function bindEvents() {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinksList");
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("savedOpenBtn").addEventListener("click", openSavedDialog);
    document.getElementById("epaperOpenBtn").addEventListener("click", openEpaperDialog);
    document.getElementById("printEpaperBtn").addEventListener("click", () => window.print());
    document.getElementById("openNewsletterFromEpaper").addEventListener("click", () => {
      document.getElementById("epaperDialog").close();
      document.getElementById("newsletterDialog").showModal();
    });
    document.getElementById("footerNewsletterLink")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("newsletterDialog").showModal();
    });
    document.getElementById("newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("newsletterEmail").value.trim();
      const topics = [...e.currentTarget.querySelectorAll("input:checked")].map(i => i.value);
      writeJSON("dd-newsletter", { email, topics, ts: Date.now() });
      document.getElementById("newsletterDialog").close();
      showToast(`Subscribed ${email} (${topics.length} topics)!`);
    });

    /* Ticker pause/resume */
    document.getElementById("tickerToggleBtn").addEventListener("click", (e) => {
      state.tickerPaused = !state.tickerPaused;
      document.getElementById("breakingTicker").classList.toggle("is-paused", state.tickerPaused);
      e.currentTarget.textContent = state.tickerPaused ? "▶" : "❚❚";
      e.currentTarget.setAttribute("aria-label", state.tickerPaused ? "Resume breaking news ticker" : "Pause breaking news ticker");
    });

    /* Live Edition Date toggle */
    document.getElementById("editionToggleBtn").addEventListener("click", () => {
      state.liveDateMode = !state.liveDateMode;
      const el = document.getElementById("todayDateLabel");
      const now = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
      if (state.liveDateMode) {
        el.textContent = `Today (${now})`;
        showToast("Showing today's live high-value edition");
      } else {
        el.textContent = `Edition (${now})`;
        showToast("Refreshing daily live headlines");
        window.DD_GNEWS?.openLivePanel?.("top");
      }
    });

    document.getElementById("filterResetBtn").addEventListener("click", () => {
      applyCategoryFilter("Home");
      showHome();
    });
    document.querySelector("[data-filter-reset]")?.addEventListener("click", (e) => {
      e.preventDefault();
      applyCategoryFilter("Home");
      showHome();
    });

    document.getElementById("kalamFeature").addEventListener("click", () => {
      openArticle({
        id: "kalam-special",
        category: "Science",
        title: "Remembering Dr. A.P.J. Abdul Kalam: Lessons in Innovation & Youth Leadership",
        author: "Editorial Board",
        date: "Editorial Special",
        readTime: "6 min read",
        image: null,
        art: "space",
        body: [
          "Dr. A.P.J. Abdul Kalam inspired generations of Indian engineers, scientists, and students with his unwavering belief in curiosity, perseverance, and humble service.",
          "From pioneering indigenous launch vehicles to spending his final years teaching in university lecture halls, his legacy endures as a blueprint for principled technological progress."
        ]
      });
    });

    document.getElementById("viewAllBriefsBtn").addEventListener("click", () => {
      document.getElementById("searchOpenBtn").click();
    });

    document.addEventListener("click", (e) => {
      const bm = e.target.closest("[data-bookmark-toggle]");
      if (bm) {
        e.stopPropagation();
        toggleBookmark(bm.dataset.bookmarkToggle);
        return;
      }

      const breakingBtn = e.target.closest("[data-breaking-id]");
      if (breakingBtn) {
        const story = BREAKING_STORIES?.find(b => b.id === breakingBtn.dataset.breakingId);
        if (story) openArticle(story);
        return;
      }

      const openSaved = e.target.closest("[data-open-saved]");
      if (openSaved) {
        document.getElementById("savedDialog").close();
        openArticle(ALL_ARTICLES.find(a => a.id === openSaved.dataset.openSaved));
        return;
      }

      const remSaved = e.target.closest("[data-remove-saved]");
      if (remSaved) {
        toggleBookmark(remSaved.dataset.removeSaved);
        openSavedDialog();
        return;
      }

      const catLink = e.target.closest("[data-category-filter]");
      if (catLink) {
        /* Ctrl/Cmd/Shift+click on a real page link opens it in a new browser tab as usual */
        if ((e.ctrlKey || e.metaKey || e.shiftKey) && catLink.getAttribute("href") !== "#main-content") return;
        e.preventDefault();
        const cat = catLink.dataset.categoryFilter;
        navLinks.classList.remove("is-open");
        if (cat.toLowerCase() === "climate") {
          window.open("climate.html", "_blank", "noopener,noreferrer");
        } else if (cat.toLowerCase() === "home") {
          showHome();
        } else {
          openSectionPage(cat);
        }
        return;
      }

      const catJump = e.target.closest("[data-category-jump]");
      if (catJump) {
        openSectionPage(catJump.dataset.categoryJump);
        return;
      }

      const closeBtn = e.target.closest("[data-close-dialog]");
      if (closeBtn) {
        stopSpeech();
        document.getElementById(closeBtn.dataset.closeDialog)?.close();
        return;
      }

      const social = e.target.closest("[data-social]");
      if (social) {
        e.preventDefault();
        showToast(`Following Daily Dose on ${social.dataset.social}`);
        return;
      }

      const toastTrigger = e.target.closest("[data-toast]");
      if (toastTrigger) {
        e.preventDefault();
        showToast(toastTrigger.dataset.toast);
        return;
      }

      if (e.target.closest('[data-action="open-ad-info"]')) {
        showToast("Advertising inquiries: ads@dailydose.example");
        return;
      }

      const card = e.target.closest("[data-article-id]");
      if (card) {
        openArticle(ALL_ARTICLES.find(a => a.id === card.dataset.articleId));
      }
    });

    document.addEventListener("keydown", (e) => {
      const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest?.("[data-article-id], [data-category-jump]");
        if (card) {
          e.preventDefault();
          card.click();
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("searchOpenBtn").click();
      }
      if (!inInput && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "b") {
        openSavedDialog();
      }
      if (!inInput && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "t") {
        document.getElementById("themeToggleBtn").click();
      }
    });

    document.querySelectorAll("dialog.dd-dialog").forEach(dialog => {
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) {
          stopSpeech();
          dialog.close();
        }
      });
      dialog.addEventListener("close", () => stopSpeech());
    });
  }

  /* Global image error fallback -> tries YouTube hqdefault before SVG artwork */
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img && img.tagName === "IMG" && img.dataset?.fallbackArt) {
      if (img.src.includes("i.ytimg.com") && img.src.includes("maxresdefault.jpg") && !img.dataset.triedHq) {
        img.dataset.triedHq = "1";
        img.src = img.src.replace("maxresdefault.jpg", "hqdefault.jpg");
        return;
      }
      const artFn = EDITORIAL_ART[img.dataset.fallbackArt] || EDITORIAL_ART.city;
      const tmp = document.createElement("div");
      tmp.innerHTML = artFn();
      const svg = tmp.firstElementChild;
      if (svg) img.replaceWith(svg);
    }
  }, true);

  window.DD_OPEN_ARTICLE = openArticle;
  window.DD_OPEN_SECTION = openSectionPage;
  window.DD_OPEN_HOME = showHome;

  renderNav();
  renderTicker();
  renderHero();
  renderEditorsPick();
  initWeather();
  renderDarkBand();
  renderCategories();
  renderEditorialFeed();
  renderFooter();
  syncBookmarksUI();
  initTheme();
  initVideoPlayer();
  initSearch();
  initAudioBriefing();
  initScrollUI();
  bindEvents();

  /* Addresses that open something: index.html#section/education, index.html#article/<id> */
  function openFromAddress() {
    const { hash } = location;
    /* #section/science/physics opens a section on one of its own tabs (js/science-desk.js) */
    if (hash.startsWith("#section/")) openSectionPage(hash.replace("#section/", "").split("/")[0], false);
    else if (hash.startsWith("#article/")) openArticle(ALL_ARTICLES.find(a => a.id === hash.replace("#article/", "")));
    else if (hash === "#dashboard") location.replace("dashboard.html"); /* where the dashboard was before it had its own page */
  }
  openFromAddress();
  window.addEventListener("hashchange", () => {
    if (location.hash === "#top" || location.hash === "") showHome();
    else openFromAddress();
  });
})();
