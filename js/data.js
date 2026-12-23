/* ==========================================================================
   Daily Dose — High-Value Editorial Data Store (Dec 2026 Live Edition)
   - Zero stale 2022 archive articles or low-value gossip fluff.
   - Curated verified December 2026 stories (PIB, The Hindu, RBI, ISRO,
     NASA, Indian Express, Business Standard, NDTV, WHO, ICC).
   - Live auto-sync (js/google-news.js) continuously refreshes every day &
     hour with strictly fresh (< 48h), high-value reporting.
   ========================================================================== */

window.DD_DATA = {
  BREAKING_TICKER: [
    "India finalizes landmark 'Hat-Trick' of Free Trade Agreements with EU, United States & Canada covering nearly half of global GDP.",
    "RBI hikes policy repo rate by 50 bps to 6.00% under calibrated tightening; mandates T+1 settlement for secondary G-Sec trades.",
    "ISRO fully restores NavIC regional PNT services after NVS-03 launch and validates Gaganyaan two-stage reefing parachute trials.",
    "Supreme Court extends interim stay on UGC Equity Regulations 2026 while reviewing Rule 3(1)(c); 2012 framework remains active.",
    "HSBC Flash India Composite PMI hits 7-month high of 58.2 in December 2026 on resilient manufacturing and services demand."
  ],

  NAV_CATEGORIES: [
    "Home",
    "Politics",
    "Education",
    "Dashboard",
    "Entertainment",
    "Science",
    "Business",
    "Sports",
    "World news",
    "Climate",
    "Artificial Intelligence"
  ],

  WEATHER_DATA: {
    location: "Tamil Nadu",
    city: "Chennai",
    condition: "Few clouds",
    temp: 25,
    high: 29,
    low: 22,
    humidity: "68%",
    wind: "12 Km/h",
    days: [
      { day: "Sun", temp: 26, icon: "partly", condition: "Partly cloudy", humidity: "64%", wind: "10 Km/h", high: 29, low: 22 },
      { day: "Mon", temp: 25, icon: "cloud", condition: "Scattered clouds", humidity: "70%", wind: "12 Km/h", high: 28, low: 22 },
      { day: "Tue", temp: 24, icon: "rain", condition: "NE monsoon showers", humidity: "80%", wind: "16 Km/h", high: 27, low: 21 },
      { day: "Wed", temp: 25, icon: "partly", condition: "Few clouds", humidity: "66%", wind: "11 Km/h", high: 29, low: 22 },
      { day: "Thu", temp: 27, icon: "sun", condition: "Mostly sunny", humidity: "58%", wind: "9 Km/h", high: 30, low: 22 },
      { day: "Fri", temp: 24, icon: "rain", condition: "Heavy rain", humidity: "84%", wind: "18 Km/h", high: 26, low: 21 },
      { day: "Sat", temp: 25, icon: "cloud", condition: "Overcast breeze", humidity: "68%", wind: "14 Km/h", high: 28, low: 22 }
    ]
  },

  CITY_WEATHER: {
    Chennai: {
      location: "Tamil Nadu",
      shortCondition: "Heavy Rain",
      condition: "NE monsoon showers",
      temp: 25, high: 29, low: 22, humidity: "78%", wind: "14 Km/h",
      days: [
        { day: "Sun", temp: 26, icon: "partly", condition: "Partly cloudy", humidity: "64%", wind: "10 Km/h", high: 29, low: 22 },
        { day: "Mon", temp: 25, icon: "cloud", condition: "Scattered clouds", humidity: "70%", wind: "12 Km/h", high: 28, low: 22 },
        { day: "Tue", temp: 24, icon: "rain", condition: "Light showers", humidity: "80%", wind: "16 Km/h", high: 27, low: 21 },
        { day: "Wed", temp: 25, icon: "partly", condition: "Few clouds", humidity: "66%", wind: "11 Km/h", high: 29, low: 22 },
        { day: "Thu", temp: 27, icon: "sun", condition: "Mostly sunny", humidity: "58%", wind: "9 Km/h", high: 30, low: 22 },
        { day: "Fri", temp: 24, icon: "rain", condition: "Heavy rain", humidity: "84%", wind: "18 Km/h", high: 26, low: 21 },
        { day: "Sat", temp: 25, icon: "cloud", condition: "Overcast breeze", humidity: "68%", wind: "14 Km/h", high: 28, low: 22 }
      ]
    },
    Mumbai: {
      location: "Maharashtra",
      shortCondition: "Sunny Haze",
      condition: "Warm coastal breeze",
      temp: 28, high: 31, low: 21, humidity: "56%", wind: "11 Km/h",
      days: [
        { day: "Sun", temp: 28, icon: "sun", condition: "Sunny & pleasant", humidity: "54%", wind: "10 Km/h", high: 31, low: 21 },
        { day: "Mon", temp: 27, icon: "partly", condition: "Coastal breeze", humidity: "58%", wind: "12 Km/h", high: 30, low: 21 },
        { day: "Tue", temp: 28, icon: "sun", condition: "Clear skies", humidity: "52%", wind: "9 Km/h", high: 31, low: 20 },
        { day: "Wed", temp: 27, icon: "partly", condition: "Light haze", humidity: "60%", wind: "11 Km/h", high: 30, low: 21 },
        { day: "Thu", temp: 29, icon: "sun", condition: "Bright sunshine", humidity: "50%", wind: "10 Km/h", high: 32, low: 22 },
        { day: "Fri", temp: 27, icon: "cloud", condition: "Scattered clouds", humidity: "62%", wind: "13 Km/h", high: 30, low: 21 },
        { day: "Sat", temp: 28, icon: "sun", condition: "Sunny", humidity: "55%", wind: "10 Km/h", high: 31, low: 21 }
      ]
    },
    Bengaluru: {
      location: "Karnataka",
      shortCondition: "Pleasant",
      condition: "Cool & partly cloudy",
      temp: 21, high: 26, low: 15, humidity: "58%", wind: "9 Km/h",
      days: [
        { day: "Sun", temp: 22, icon: "partly", condition: "Pleasant breeze", humidity: "56%", wind: "8 Km/h", high: 26, low: 15 },
        { day: "Mon", temp: 21, icon: "cloud", condition: "Cool morning mist", humidity: "62%", wind: "10 Km/h", high: 25, low: 15 },
        { day: "Tue", temp: 20, icon: "rain", condition: "Light drizzle", humidity: "72%", wind: "12 Km/h", high: 24, low: 14 },
        { day: "Wed", temp: 21, icon: "partly", condition: "Few clouds", humidity: "58%", wind: "9 Km/h", high: 26, low: 15 },
        { day: "Thu", temp: 23, icon: "sun", condition: "Bright & crisp", humidity: "50%", wind: "7 Km/h", high: 27, low: 15 },
        { day: "Fri", temp: 21, icon: "cloud", condition: "Mild overcast", humidity: "64%", wind: "11 Km/h", high: 25, low: 15 },
        { day: "Sat", temp: 22, icon: "partly", condition: "Pleasant", humidity: "56%", wind: "9 Km/h", high: 26, low: 15 }
      ]
    },
    Delhi: {
      location: "NCR",
      shortCondition: "Winter Fog",
      condition: "Crisp winter haze",
      temp: 14, high: 21, low: 8, humidity: "66%", wind: "7 Km/h",
      days: [
        { day: "Sun", temp: 15, icon: "cloud", condition: "Morning fog", humidity: "68%", wind: "6 Km/h", high: 21, low: 8 },
        { day: "Mon", temp: 14, icon: "cloud", condition: "Shallow fog", humidity: "70%", wind: "7 Km/h", high: 20, low: 8 },
        { day: "Tue", temp: 15, icon: "partly", condition: "Afternoon sun", humidity: "60%", wind: "8 Km/h", high: 22, low: 9 },
        { day: "Wed", temp: 14, icon: "cloud", condition: "Mist & chill", humidity: "68%", wind: "6 Km/h", high: 20, low: 8 },
        { day: "Thu", temp: 16, icon: "sun", condition: "Clear winter sky", humidity: "54%", wind: "9 Km/h", high: 22, low: 8 },
        { day: "Fri", temp: 15, icon: "partly", condition: "Hazy sun", humidity: "62%", wind: "7 Km/h", high: 21, low: 9 },
        { day: "Sat", temp: 14, icon: "cloud", condition: "Cool mist", humidity: "66%", wind: "8 Km/h", high: 20, low: 8 }
      ]
    },
    London: {
      location: "United Kingdom",
      shortCondition: "Showers",
      condition: "Chilly winter rain",
      temp: 6, high: 9, low: 3, humidity: "82%", wind: "18 Km/h",
      days: [
        { day: "Sun", temp: 7, icon: "rain", condition: "Passing rain", humidity: "84%", wind: "19 Km/h", high: 9, low: 4 },
        { day: "Mon", temp: 6, icon: "cloud", condition: "Overcast", humidity: "78%", wind: "16 Km/h", high: 8, low: 3 },
        { day: "Tue", temp: 5, icon: "rain", condition: "Winter drizzle", humidity: "86%", wind: "21 Km/h", high: 8, low: 2 },
        { day: "Wed", temp: 6, icon: "cloud", condition: "Breezy chill", humidity: "80%", wind: "18 Km/h", high: 9, low: 3 },
        { day: "Thu", temp: 7, icon: "partly", condition: "Bright spells", humidity: "74%", wind: "15 Km/h", high: 9, low: 4 },
        { day: "Fri", temp: 6, icon: "rain", condition: "Light rain", humidity: "84%", wind: "20 Km/h", high: 8, low: 3 },
        { day: "Sat", temp: 7, icon: "partly", condition: "Crisp clouds", humidity: "76%", wind: "14 Km/h", high: 9, low: 3 }
      ]
    }
  },

  BREAKING_STORIES: [
    {
      id: "breaking-india-ftas-2026",
      category: "Business",
      badgeClass: "badge--business",
      title: "India seals 'Hat-Trick' of FTAs with EU, US & Canada covering nearly half of global GDP",
      date: "Breaking · Dec 2026",
      author: "Trade & Economy Desk",
      readTime: "4 min read",
      art: "economy",
      body: [
        "India finalized legal documentation for a landmark Free Trade Agreement with the European Union alongside a bilateral trade pact with the United States and a Comprehensive Economic Partnership with Canada.",
        "Commerce Minister Piyush Goyal noted the agreements expand preferential market access across economies representing roughly 45–50% of global GDP, boosting manufacturing exports, services mobility, and supply-chain resilience."
      ]
    },
    {
      id: "breaking-rbi-repo-2026",
      category: "Business",
      badgeClass: "badge--business",
      title: "RBI lifts repo rate 50 bps to 6.00%; mandates T+1 settlement for secondary G-Secs",
      date: "Breaking · Dec 2026",
      author: "Markets & Banking Desk",
      readTime: "3 min read",
      art: "bank",
      body: [
        "Following its December 2026 Monetary Policy Committee review, the Reserve Bank of India raised the policy repo rate by 50 basis points to 6.00% under a calibrated tightening stance while projecting ~7.5% real GDP growth for FY2027.",
        "In parallel, updated secondary-market directions formally mandate T+1 settlement for government securities alongside tightened norms for short-selling transparency."
      ]
    },
    {
      id: "breaking-isro-navic-2026",
      category: "Science",
      badgeClass: "badge--science",
      title: "ISRO restores NavIC constellation via NVS-03 and completes Gaganyaan parachute trials",
      date: "Breaking · Dec 2026",
      author: "Aerospace Bureau",
      readTime: "4 min read",
      art: "space",
      body: [
        "ISRO restored full NavIC regional Position, Navigation, and Timing (PNT) services following the operationalization of the NVS-03 satellite launched aboard GSLV-F18.",
        "Jointly with DRDO and the Indian Air Force, scientists also validated Gaganyaan's two-stage reefing parachute deceleration system and Crew Module Uprighting trials alongside 200-tonne semi-cryogenic propulsion testing."
      ]
    },
    {
      id: "breaking-sc-ugc-2026",
      category: "Education",
      badgeClass: "badge--national",
      title: "Supreme Court extends stay on UGC Equity Regulations 2026; 2012 framework stays active",
      date: "Breaking · Dec 2026",
      author: "Legal & Education Desk",
      readTime: "3 min read",
      art: "court",
      body: [
        "The Supreme Court extended its interim stay on the UGC (Promotion of Equity in Higher Education Institutions) Regulations, 2026, while agreeing to hear challenges to the review committee's terms of reference regarding Rule 3(1)(c).",
        "The bench emphasized that substantial constitutional questions must be settled judicially; the existing 2012 equity framework remains in force pending final adjudication."
      ]
    }
  ],

  ARTICLES: {
    heroLead: {
      id: "thalapathy-67",
      category: "Entertainment",
      badgeClass: "badge--entertainment",
      title: "Thalapathy Spotlight: Pan-India Box Office Surge & Tamil Cinema's Global Reach in 2026",
      excerpt: "High-budget Tamil theatrical releases continue setting overseas pre-sales benchmarks as audiences embrace large-format sound, brisk action storytelling, and global day-and-date premieres.",
      date: "Dec 2026 · Feature",
      author: "Karthik Subramanian",
      readTime: "4 min read",
      image: "assets/images/hero-thalapathy.png?v=20261219b",
      art: "cinema",
      body: [
        "Tamil cinema closed 2026 with sustained box-office momentum across domestic and diaspora markets, driven by ambitious IMAX/Dolby productions and multi-language simultaneous releases.",
        "Industry trackers highlight growing overseas theatrical revenues across Southeast Asia, the Gulf, Europe, and North America alongside tightly integrated digital streaming windows."
      ]
    },
    heroSide: [
      {
        id: "india-pmi-2026",
        category: "Business",
        badgeClass: "badge--business",
        title: "India private-sector PMI hits 7-month high of 58.2 on strong domestic demand",
        excerpt: "Manufacturing and services expansion outpace global peers even as core infrastructure growth moderates to 4.5% YoY.",
        date: "Dec 2026",
        author: "Markets Desk",
        readTime: "3 min read",
        image: null,
        art: "economy",
        body: [
          "The HSBC Flash India Composite PMI output index climbed to 58.2 in December 2026 — its strongest reading in seven months — supported by steady new orders across services and manufacturing.",
          "Meanwhile, India's eight core industries grew 4.5% year-on-year with electricity generation remaining a leading positive contributor."
        ]
      },
      {
        id: "streaming-fantasy",
        category: "Entertainment",
        badgeClass: "badge--entertainment",
        title: "Global Streaming & Theatrical Windows Reshape Franchise Economics Heading Into 2027",
        excerpt: "Studios balance premium theatrical spectacles with regional-language originals and AI-assisted post-production workflows.",
        date: "Dec 2026",
        author: "Rohan Kulkarni",
        readTime: "5 min read",
        image: "assets/images/hero-streaming.jpg",
        art: "streaming",
        body: [
          "As global media groups recalibrate production budgets entering 2027, marquee theatrical events and regional-language storytelling continue delivering the strongest audience retention.",
          "Analysts expect tighter theatrical-to-streaming exclusivity windows and wider investment in multilingual dubbing and localized originals."
        ]
      }
    ],
    heroSmall: [
      {
        id: "tesla-driver-assist",
        category: "Technology",
        badgeClass: "badge--technology",
        title: "Global EV & Autonomous Software Makers Face Tighter Safety Benchmarks in 2027",
        excerpt: "Regulators prioritize transparent driver-monitoring standards and real-world edge-case testing for autonomous assistance.",
        date: "Dec 2026",
        author: "Vikramaditya Rao",
        readTime: "3 min read",
        image: "assets/images/card-tesla.jpg",
        art: "ev",
        body: [
          "Electric vehicle manufacturers worldwide are updating driver-assistance transparency and over-the-air telemetry ahead of stricter 2027 road-safety evaluations.",
          "Mobility analysts note that clear human-in-the-loop monitoring remains essential as consumer fleets adopt next-generation vision-based software."
        ]
      },
      {
        id: "iisc-ai-dialogue-2026",
        category: "Artificial Intelligence",
        badgeClass: "badge--technology",
        title: "IISc Bengaluru Technology Dialogue: Frontier AI Meets Biotech & Climate Modeling",
        excerpt: "Global researchers highlight edge AI on satellites and sovereign multilingual models for real-time earth analytics.",
        date: "Dec 2026",
        author: "Ananya Iyer",
        readTime: "4 min read",
        image: null,
        art: "robot",
        body: [
          "At the Technology Dialogue hosted at IISc Bengaluru, policymakers and scientists examined how frontier AI accelerates materials discovery, genomics, and high-resolution climate forecasting.",
          "Experts stressed deploying low-power AI edge chips directly aboard Earth-observation satellites to speed up agricultural and disaster-response insights."
        ]
      },
      {
        id: "nasa-excite-2026",
        category: "Science",
        badgeClass: "badge--science",
        title: "NASA Launches EXCITE Antarctic Balloon & Completes Europa Clipper Earth Flyby",
        excerpt: "Infrared telescope floats at 127,000 feet to inspect exoplanet atmospheres as Europa Clipper speeds toward Jupiter.",
        date: "Dec 2026",
        author: "Dr. Nandini Menon",
        readTime: "4 min read",
        image: null,
        art: "space",
        body: [
          "NASA opened its 2026–2027 Antarctic long-duration balloon campaign by launching the Exoplanet Climate Infrared Telescope (EXCITE) payload to roughly 127,000 feet above the stratosphere.",
          "In deep space, the Europa Clipper mission completed a crucial December Earth gravity-assist flyby on its journey to investigate Jupiter's icy ocean moon."
        ]
      }
    ],
    editorsPickRow1: [
      {
        id: "india-trade-parliament-2026",
        category: "Politics",
        badgeClass: "badge--national",
        title: "Parliament Winter Session: Strategic Trade & Diplomatic Gains Take Center Stage",
        excerpt: "External Affairs Minister S. Jaishankar and Commerce Minister Piyush Goyal briefed Parliament on India's new trade framework with the EU, US, and Canada alongside opposition demands on tribal rights and electoral rolls.",
        date: "Dec 2026",
        author: "Parliament Bureau",
        readTime: "5 min read",
        image: null,
        art: "court",
        body: [
          "During the December 2026 Winter Session of Parliament, the government outlined long-term export, technology-transfer, and diaspora gains arising from India's finalized EU, US, and Canada trade agreements.",
          "Opposition benches simultaneously sought structured debates on tribal/Adivasi protections and electoral roll revisions, underscoring heightened legislative focus ahead of 2027."
        ]
      },
      {
        id: "sc-ugc-equity-2026",
        category: "Education",
        badgeClass: "badge--national",
        title: "UGC Equity Regulations 2026 Stayed by Supreme Court: Key Takeaways for Universities",
        excerpt: "The Supreme Court kept the 2026 campus equity rules in abeyance while scrutinizing Rule 3(1)(c) and panel terms of reference. The 2012 equity regulations remain legally enforceable across Indian higher-education campuses.",
        date: "Dec 2026",
        author: "Education & Legal Desk",
        readTime: "4 min read",
        image: null,
        art: "court",
        body: [
          "The Supreme Court extended its interim stay on the UGC (Promotion of Equity in Higher Education Institutions) Regulations, 2026, noting that core constitutional definitions cannot be settled solely by executive committees.",
          "For students, administrators, and UPSC/Law aspirants, the 2012 UGC equity framework remains operational until final judicial resolution."
        ]
      }
    ],
    editorsPickRow2: [
      {
        id: "kkr-stokes-ipl-2027",
        category: "Sports",
        badgeClass: "badge--sports",
        title: "IPL 2027 Build-Up: KKR names Ben Stokes captain; Vijay Hazare Trophy lights up",
        date: "Dec 2026",
        author: "Sports Desk",
        readTime: "3 min read",
        image: null,
        art: "wildlife",
        excerpt: "Following the December mini-auction, Ben Stokes (₹14 Cr) takes the KKR helm while Jaiswal and Jurel post centuries.",
        body: [
          "Kolkata Knight Riders named England all-rounder Ben Stokes as captain for IPL 2027 following his ₹14 crore mini-auction signing, while KL Rahul prepares to lead Delhi Capitals.",
          "On the domestic circuit, Yashasvi Jaiswal and Dhruv Jurel scored commanding centuries in the Vijay Hazare Trophy ahead of India's white-ball series against Sri Lanka."
        ]
      },
      {
        id: "indian-markets-outperform-2026",
        category: "Economy",
        badgeClass: "badge--economy",
        title: "Indian equities show resilience as global AI stock rally cools from autumn peaks",
        date: "Dec 2026",
        author: "Kavitha Ramesh",
        readTime: "4 min read",
        image: null,
        art: "economy",
        excerpt: "Domestic institutional inflows and 7.5% FY27 GDP projections anchor Dalal Street relative to global peers.",
        body: [
          "Institutional strategists note Indian equities outperformed several major global markets late in 2026 as speculative valuations in overseas AI mega-caps moderated.",
          "Balanced banking fundamentals, trade-pact tailwinds, and steady retail SIP flows remain key market cushions entering 2027."
        ]
      },
      {
        id: "eu-physical-ai-2026",
        category: "Artificial Intelligence",
        badgeClass: "badge--technology",
        title: "Global 'Physical AI' Race Accelerates Across Robotics & Advanced Manufacturing",
        date: "Dec 2026",
        author: "Dr. Arvind Krishnan",
        readTime: "4 min read",
        image: null,
        art: "robot",
        excerpt: "New EU research highlights fierce US–China–Europe competition to deploy embodied AI on factory floors.",
        body: [
          "Policy briefs from the European Commission's Joint Research Centre emphasize that 'physical AI' — combining multimodal reasoning with robotics and industrial sensors — is becoming the next strategic manufacturing frontier.",
          "India, the US, China, and Europe are expanding R&D incentives to localize semiconductors, actuators, and industrial training datasets."
        ]
      },
      {
        id: "nasa-cyber-defense-2026",
        category: "World news",
        badgeClass: "badge--national",
        title: "Federal Science Agencies Tighten Defenses Amid AI-Augmented Cyber Threats",
        date: "Dec 2026",
        author: "Cybersecurity Desk",
        readTime: "3 min read",
        image: null,
        art: "global",
        body: [
          "NASA and the U.S. Department of Energy moved swiftly to patch targeted software vulnerabilities amid heightened AI-augmented cyber probing reported in mid-December 2026.",
          "Security researchers urge critical infrastructure teams worldwide to enforce automated patch cycles and zero-trust verification across research networks."
        ]
      }
    ],
    darkFeatured: {
      lead: {
        id: "isro-nglv-year-review-2026",
        category: "Science",
        badgeClass: "badge--science",
        title: "ISRO 2026 Year in Review: NavIC Restored, Gaganyaan Milestones & Next-Gen Engines",
        date: "Dec 2026 · Deep Dive",
        author: "Aerospace Bureau",
        readTime: "5 min read",
        image: null,
        art: "space",
        excerpt: "From NVS-03 operationalization to 200-tonne semi-cryogenic propulsion and LOX-Methane tests, India readies for heavy-lift missions.",
        body: [
          "India's space program marked a decisive 2026 with NVS-03 restoring core NavIC PNT availability across four operational satellites, enabling precision timing and navigation for civilian and strategic users.",
          "Hardware validation for the Next-Generation Launch Vehicle (NGLV) progressed via semi-cryogenic and LOX-Methane engine tests alongside successful Gaganyaan parachute recovery trials."
        ]
      },
      cards: [
        {
          id: "wtc-standings-2026",
          category: "Sports",
          badgeClass: "badge--sports",
          title: "World Test Championship Shake-Up: Australia Drops to 3rd After New Zealand Loss",
          date: "Dec 2026",
          author: "Cricket Desk",
          readTime: "3 min read",
          image: null,
          art: "wildlife",
          excerpt: "Updated ICC WTC points percentage tightens the race for the final ahead of early 2027 Test fixtures.",
          body: [
            "Australia slipped to third in the ICC World Test Championship table following a tough series setback against New Zealand, opening room for rivals heading into the final stretch of the cycle."
          ]
        },
        {
          id: "rbi-gsec-t1-2026",
          category: "Business",
          badgeClass: "badge--business",
          title: "What RBI's T+1 Settlement Rule Means for India's Bond & Debt Investors",
          date: "Dec 2026",
          author: "Finance Desk",
          readTime: "3 min read",
          image: null,
          art: "bank",
          excerpt: "Faster settlement cuts counterparty risk and improves secondary-market liquidity in government securities.",
          body: [
            "Transitioning secondary government securities transactions formally onto a T+1 settlement cycle streamlines institutional treasury operations and deepens India's sovereign debt market."
          ]
        }
      ],
      small: [
        {
          id: "who-mers-watch-2026",
          category: "World news",
          badgeClass: "badge--national",
          title: "WHO & UN Issue Late-2026 Global Health & Food-Security Advisories",
          date: "Dec 2026",
          author: "Global Health Desk",
          readTime: "3 min read",
          image: null,
          art: "medical",
          body: ["WHO continues localized MERS-CoV surveillance alongside UN emergency food-security appeals supporting vulnerable populations in South Sudan and Afghanistan."]
        },
        {
          id: "core-sector-2026",
          category: "Economy",
          badgeClass: "badge--economy",
          title: "India Core Sector Growth Prints 4.5% YoY; Electricity Leads Gains",
          date: "Dec 2026",
          author: "Economy Desk",
          readTime: "3 min read",
          image: null,
          art: "economy",
          body: ["Electricity generation offset softer cement, crude oil, and fertilizer numbers to keep India's eight core infrastructure industries expanding at 4.5% year-on-year."]
        },
        {
          id: "climate-adaptation-2026",
          category: "Climate",
          badgeClass: "badge--climate",
          title: "Coastal Resilience & Loss-and-Damage Finance Lead 2026 Climate Priorities",
          date: "Dec 2026",
          author: "Climate Desk",
          readTime: "4 min read",
          image: null,
          art: "aurora",
          body: ["Scientists and urban planners emphasize heat-adaptation grids, flood drainage modernization, and predictable adaptation finance for vulnerable regions."]
        }
      ]
    },
    categoryCards: [
      { category: "Science", count: "Live Feed", image: null, art: "space" },
      { category: "Entertainment", count: "Live Feed", image: null, art: "spotlight" },
      { category: "Business", count: "Live Feed", image: null, art: "economy" },
      { category: "Artificial Intelligence", count: "Live Feed", image: null, art: "robot", label: "Artificial Intelligence" }
    ],
    editorialFeed: [
      {
        id: "india-eu-us-canada-ftas-editorial",
        category: "Business",
        dropCap: "I",
        title: "India's Trade 'Hat-Trick': Why the EU, US & Canada Pacts Reshape Manufacturing",
        excerpt: "ndia's synchronized completion of trade agreements with the European Union, the United States, and Canada lowers tariff friction across markets accounting for nearly half of global GDP...",
        date: "Dec 2026 · Analysis",
        author: "Trade & Policy Desk",
        readTime: "5 min read",
        image: null,
        art: "economy",
        body: [
          "India's synchronized completion of trade agreements with the European Union, the United States, and Canada lowers tariff friction across markets accounting for nearly half of global GDP.",
          "Exporters in textiles, pharmaceuticals, precision engineering, and IT services stand to gain long-term predictability while domestic supply chains adapt to stricter sustainability and IP rules."
        ]
      },
      {
        id: "rbi-rate-growth-editorial",
        category: "Politics",
        dropCap: "W",
        title: "Balancing Inflation & 7.5% Growth: Decoding RBI's Calibrated 6.00% Repo Stance",
        excerpt: "ith the Reserve Bank of India lifting its benchmark repo rate to 6.00%, households, borrowers, and corporate treasuries are watching credit transmission and bond yields closely entering 2027...",
        date: "Dec 2026 · Analysis",
        author: "Macro Desk",
        readTime: "4 min read",
        image: null,
        art: "bank",
        body: [
          "With the Reserve Bank of India lifting its benchmark repo rate to 6.00%, households, borrowers, and corporate treasuries are watching credit transmission and bond yields closely entering 2027.",
          "Economists highlight strong PMI expansion (58.2) as evidence that domestic demand remains resilient enough to absorb tighter monetary policy."
        ]
      },
      {
        id: "ugc-2026-editorial",
        category: "Education",
        dropCap: "T",
        title: "Inside the Supreme Court's Stay on UGC Equity Regulations 2026",
        excerpt: "he court's emphasis on judicially settled definitions underscores how campus governance intersects with fundamental constitutional rights and higher-education accountability...",
        date: "Dec 2026 · Analysis",
        author: "Legal Desk",
        readTime: "4 min read",
        image: null,
        art: "court",
        body: [
          "The court's emphasis on judicially settled definitions underscores how campus governance intersects with fundamental constitutional rights and higher-education accountability.",
          "Universities continue enforcing the 2012 equity regulations until the bench completes its review of Rule 3(1)(c)."
        ]
      },
      {
        id: "isro-gaganyaan-editorial",
        category: "Science",
        dropCap: "B",
        title: "Beyond NavIC: How Gaganyaan & NGLV Set Up India's Next Space Decade",
        excerpt: "y combining operational satellite navigation recovery with 200-tonne semi-cryogenic engine milestones, ISRO is building the backbone for human spaceflight and heavier commercial launches...",
        date: "Dec 2026 · Analysis",
        author: "Aerospace Bureau",
        readTime: "5 min read",
        image: null,
        art: "space",
        body: [
          "By combining operational satellite navigation recovery with 200-tonne semi-cryogenic engine milestones, ISRO is building the backbone for human spaceflight and heavier commercial launches.",
          "Dual-stage reefing parachute and crew-module uprighting trials bring India closer to uncrewed and crewed orbital missions."
        ]
      },
      {
        id: "physical-ai-editorial",
        category: "Artificial Intelligence",
        dropCap: "F",
        title: "From Chatbots to 'Physical AI': Why 2027 Belongs to Robotics & Edge Intelligence",
        excerpt: "rom Bengaluru's IISc Technology Dialogue to European industrial policy briefs, experts agree the next wave of AI value flows into real-world manufacturing, biotech, and climate modeling...",
        date: "Dec 2026 · Analysis",
        author: "Tech Policy Desk",
        readTime: "4 min read",
        image: null,
        art: "robot",
        body: [
          "From Bengaluru's IISc Technology Dialogue to European industrial policy briefs, experts agree the next wave of AI value flows into real-world manufacturing, biotech, and climate modeling.",
          "Onboard edge AI processing in satellites and factory sensors drastically cuts latency while protecting sensitive operational data."
        ]
      }
    ],
    sidebarBriefs: [
      {
        id: "sidebar-parliament-dec2026",
        category: "Politics",
        title: "Parliament Winter Session opens with trade briefings & policy debates",
        date: "Dec 2026",
        image: null,
        art: "court",
        body: ["Cabinet ministers tabled updates on finalized international trade pacts as opposition parties pressed debates on tribal welfare and electoral roll revisions."]
      },
      {
        id: "sidebar-nasa-excite-dec2026",
        category: "Science",
        title: "NASA EXCITE balloon & Europa Clipper hit key December science milestones",
        date: "Dec 2026",
        image: null,
        art: "space",
        body: ["NASA's stratospheric exoplanet telescope lifted off over Antarctica while Europa Clipper completed a key Earth gravity-assist flyby."]
      },
      {
        id: "sidebar-vijay-hazare-dec2026",
        category: "Sports",
        title: "Vijay Hazare Trophy: Jaiswal & Jurel hit tons; Ben Stokes to captain KKR in IPL 2027",
        date: "Dec 2026",
        image: null,
        art: "wildlife",
        body: ["Strong domestic batting displays headline India's December cricket calendar alongside franchise captaincy announcements for IPL 2027."]
      }
    ]
  },

  FOOTER_COLUMNS: [
    { heading: "World", links: ["Africa", "Americas", "Asia", "Australia", "China", "Europe", "India", "Middle East", "United Kingdom"] },
    { heading: "Business", links: ["Tech", "Media", "Calculators", "Videos"] },
    { heading: "Style", links: ["Arts", "Design", "Fashion", "Architecture", "Luxury", "Beauty"] },
    { heading: "Travel", links: ["Destinations", "Food & Drink", "Stay", "News", "Videos"] },
    { heading: "Entertainment", links: ["Movies", "Television", "Celebrity"] },
    { heading: "Science", links: ["Space", "Life", "Unearthed"] }
  ]
};

window.DD_DATA.ALL_ARTICLES = [
  window.DD_DATA.ARTICLES.heroLead,
  ...window.DD_DATA.ARTICLES.heroSide,
  ...window.DD_DATA.ARTICLES.heroSmall,
  ...window.DD_DATA.ARTICLES.editorsPickRow1,
  ...window.DD_DATA.ARTICLES.editorsPickRow2,
  window.DD_DATA.ARTICLES.darkFeatured.lead,
  ...window.DD_DATA.ARTICLES.darkFeatured.cards,
  ...window.DD_DATA.ARTICLES.darkFeatured.small,
  ...window.DD_DATA.ARTICLES.editorialFeed,
  ...window.DD_DATA.ARTICLES.sidebarBriefs,
  ...window.DD_DATA.BREAKING_STORIES
];
