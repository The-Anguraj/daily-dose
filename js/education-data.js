/* ==========================================================================
   Daily Dose — Dual-Track Education Data (js/education-data.js)
   Tracks: UPSC · TNPSC (Group 1, 2, 2A, 4) · 11th & 12th Entrance (JEE/NEET/CUET)
   Includes native Bilingual (English + தமிழ்) Current Affairs, textbook links
   (NCERT & Samacheer Kalvi), Tiered Tests, PYQ Archive, Mains & Mind Map,
   Quick Notes/Formulas, Study Planner templates, Exams & Official Portals.
   ========================================================================== */

window.DD_EDU_DATA = (() => {
  const CURRENT_AFFAIRS = [
    {
      id: "ca-nep-cbse-2x",
      wiki: "National Education Policy 2020",
      tracks: ["upsc", "tnpsc", "entrance"],
      gs: "GS-II",
      gsClass: "gs-pill--gs2",
      tnpscUnit: "Unit IX · TN Admin & Education",
      topic: "Education Policy & Governance",
      textbook: "NCERT Class 11 Indian Constitution · Samacheer 10th Civics Ch. 1",
      title: "CBSE Twice-a-Year Class 10 Board Exams Under NEP 2020",
      titleTa: "தேசிய கல்விக் கொள்கை 2020-ன் கீழ் ஆண்டிற்கு இருமுறை சிபிஎஸ்இ 10-ஆம் வகுப்பு பொதுத்தேர்வு",
      points: [
        "Implements NEP 2020 recommendation for low-stakes, flexible board assessments.",
        "Students retain the best score across two sittings to reduce single-exam pressure."
      ],
      pointsTa: [
        "மாணவர்களின் தேர்வு அழுத்தத்தை குறைக்க NEP 2020 பரிந்துரையின்படி நெகிழ்வான மதிப்பீட்டு முறை.",
        "இரண்டு தேர்வுகளில் சிறப்பான மதிப்பெண்ணை தக்கவைத்துக் கொள்ளும் வாய்ப்பு வழங்கப்படுகிறது."
      ],
      angle: "Mains Angle: Link with RTE Act reforms, Holistic Progress Card & mental health outcomes.",
      source: "Education Times / MoE"
    },
    {
      id: "ca-india-eu-trade",
      wiki: "Carbon tariff",
      tracks: ["upsc", "tnpsc"],
      gs: "GS-II",
      gsClass: "gs-pill--gs2",
      tnpscUnit: "Unit VI · Indian Economy",
      topic: "International Relations & Trade",
      textbook: "NCERT Class 12 Contemporary World Politics · Samacheer 12th Economics",
      title: "India–EU Trade Negotiations & Global Tariff Shifts",
      titleTa: "இந்தியா–ஐரோப்பிய ஒன்றிய வர்த்தகப் பேச்சுவார்த்தை மற்றும் உலகளாவிய வரி மாற்றங்கள்",
      points: [
        "Strategic diversification of export corridors amidst shifting global tariff frameworks.",
        "Key friction areas include CBAM (Carbon Border Adjustment Mechanism), dairy & IP rules."
      ],
      pointsTa: [
        "மாறிவரும் உலக வர்த்தக வரிகளுக்கு இடையே ஏற்றுமதி வாய்ப்புகளை விரிவாக்கும் முயற்சி.",
        "கார்பன் வரி (CBAM), பால்வளம் மற்றும் அறிவுசார் சொத்துரிமை முக்கிய விவாதக் கூறுகளாக உள்ளன."
      ],
      angle: "Prelims Angle: EU institutions, India's top export partners & CBAM timeline.",
      source: "BBC News / MEA"
    },
    {
      id: "ca-foreign-univ",
      wiki: "University Grants Commission (India)",
      tracks: ["upsc", "tnpsc"],
      gs: "GS-III",
      gsClass: "gs-pill--gs3",
      tnpscUnit: "Unit IX · Development Admin in TN",
      topic: "Higher Education & Economy",
      textbook: "NCERT Class 11 Indian Economic Development · Economic Survey",
      title: "Foreign University Campuses Expanding Across India",
      titleTa: "இந்தியாவில் வெளிநாட்டு பல்கலைக்கழக வளாகங்கள் விரிவாக்கம்",
      points: [
        "Enabled under UGC Regulations for Foreign Higher Educational Institutions.",
        "Aims to reduce outward forex drain while boosting R&D partnerships & faculty exchange."
      ],
      pointsTa: [
        "UGC விதிமுறைகளின் கீழ் வெளிநாட்டு உயர் கல்வி நிறுவனங்கள் இந்தியாவில் வளாகங்களை அமைக்க அனுமதி.",
        "அந்நியச் செலாவணி வெளியேற்றத்தை குறைத்து, ஆராய்ச்சி மற்றும் உலகளாவிய தரத்தை உயர்த்துகிறது."
      ],
      angle: "Mains Angle: Balancing global quality with domestic equity & fee affordability.",
      source: "UGC / PIB"
    },
    {
      id: "ca-wmo-climate",
      wiki: "Loss and damage (climate change)",
      tracks: ["upsc", "tnpsc", "entrance"],
      gs: "GS-III",
      gsClass: "gs-pill--gs3",
      tnpscUnit: "Unit III · Geography of India",
      topic: "Environment & Climate",
      textbook: "NCERT Class 11 Physical Geography · Samacheer 10th Geography",
      title: "Global Extreme Heat Records & Climate Adaptation Finance",
      titleTa: "உலகளாவிய கடும் வெப்பப் பதிவுகள் மற்றும் காலநிலை தகவமைப்பு நிதி",
      points: [
        "Highlights Loss & Damage Fund operationalization for climate-vulnerable developing nations.",
        "Connects with India's NDC targets, Mission LiFE, and National Green Hydrogen Mission."
      ],
      pointsTa: [
        "காலநிலை மாற்றத்தால் பாதிக்கப்படும் வளரும் நாடுகளுக்கு இழப்பு மற்றும் சேத நிதி (Loss & Damage Fund) முக்கியம்.",
        "இந்தியாவின் NDC இலக்குகள், Mission LiFE மற்றும் பசுமை ஹைட்ரஜன் திட்டத்துடன் இணைக்கப்பட்டுள்ளது."
      ],
      angle: "Prelims Angle: UNFCCC COP decisions, Loss & Damage Fund host & WMO reports.",
      source: "WMO / BBC Climate"
    },
    {
      id: "ca-ai-governance",
      wiki: "Artificial intelligence industry in India",
      tracks: ["upsc", "tnpsc", "entrance"],
      gs: "GS-III",
      gsClass: "gs-pill--gs3",
      tnpscUnit: "Unit I · General Science & Tech",
      topic: "Science & Technology",
      textbook: "NCERT Class 12 CS Basics · PIB IndiaAI Mission Dossier",
      title: "Agentic AI Systems & National AI Literacy Push",
      titleTa: "ஏஜென்டிக் செயற்கை நுண்ணறிவு (AI) அமைப்புகள் மற்றும் தேசிய AI கல்வியறிவு இயக்கம்",
      points: [
        "IndiaAI Mission backs indigenous compute, datasets & multilingual foundation models.",
        "Schools and engineering institutes integrating AI safety, data privacy & verification."
      ],
      pointsTa: [
        "இந்தியாAI இயக்கம் உள்நாட்டு கணினித் திறன், தரவுத்தொகுப்புகள் மற்றும் பன்மொழி AI மாதிரிகளை ஊக்குவிக்கிறது.",
        "பள்ளிகள் மற்றும் கல்லூரிகளில் AI பாதுகாப்பு, தரவுத் தனியுரிமை குறித்து விழிப்புணர்வு வழங்கப்படுகிறது."
      ],
      angle: "Mains Angle: Deepfakes, algorithmic bias, DPDP Act 2023 & future of employment.",
      source: "IndiaAI / PIB"
    },
    {
      id: "ca-tn-welfare-infra",
      wiki: "Keezhadi excavation site",
      tracks: ["tnpsc", "upsc"],
      gs: "GS-I",
      gsClass: "gs-pill--gs1",
      tnpscUnit: "Unit VIII · History & Culture of TN",
      topic: "Regional Heritage & Welfare",
      textbook: "Samacheer Kalvi 10th Social Sci · Tamil Heritage & Sangam Lit",
      title: "Tamil Nadu Heritage Preservation & Urban Mobility Corridors",
      titleTa: "தமிழ்நாடு பாரம்பரியப் பாதுகாப்பு மற்றும் நகர்ப்புற போக்குவரத்து மேம்பாட்டுத் திட்டங்கள்",
      points: [
        "Highlights excavation documentation, Sangam-era heritage conservation & green transit links.",
        "Directly relevant to TNPSC Group 1/2/4 Unit VIII (Heritage, Literature) & Unit IX (Welfare)."
      ],
      pointsTa: [
        "சங்க கால அகழாய்வு ஆவணப்படுத்தல், பாரம்பரியப் பாதுகாப்பு மற்றும் பசுமைப் போக்குவரத்து விரிவாக்கம்.",
        "TNPSC குரூப் 1, 2, 4 அலகு VIII (தமிழ் மரபு) மற்றும் அலகு IX (தமிழக வளர்ச்சி)க்கு மிக முக்கியமானது."
      ],
      angle: "TNPSC Angle: Link Keezhadi / Porunai excavations with Sangam literary timelines.",
      source: "TN Dept. of Archaeology / PIB"
    },
    {
      id: "ca-ethics-public",
      wiki: "Public Examinations (Prevention of Unfair Means) Act, 2024",
      tracks: ["upsc", "tnpsc"],
      gs: "GS-IV",
      gsClass: "gs-pill--gs4",
      tnpscUnit: "Unit V · Indian Polity & Ethics",
      topic: "Ethics & Integrity",
      textbook: "Laxmikanth Polity · 2nd ARC Report on Ethics in Governance",
      title: "Transparency in Public Examinations & Digital Proctoring",
      titleTa: "பொதுத் தேர்வுகளில் வெளிப்படைத்தன்மை மற்றும் டிஜிட்டல் கண்காணிப்பு",
      points: [
        "Public Examinations (Prevention of Unfair Means) Act aims to safeguard meritocracy.",
        "Case study focus: Balancing surveillance technology with student dignity and trust."
      ],
      pointsTa: [
        "பொதுத் தேர்வுகளில் முறைகேடுகளைத் தடுக்கும் சட்டம் தகுதியையும் நேர்மையையும் பாதுகாக்கிறது.",
        "டிஜிட்டல் கண்காணிப்புக்கும் மாணவர்களின் நம்பிக்கைக்கும் இடையிலான சமநிலை முக்கிய வழக்கு ஆய்வு."
      ],
      angle: "Case Study: Ethical dilemmas in exam administration, fairness & accountability.",
      source: "PRS Legislative Research"
    }
  ];

  const EXAMS = [
    { id: "ex-upsc", tracks: ["upsc"], name: "UPSC Civil Services (CSE)", body: "UPSC", cycle: "Prelims: May/Jun · Mains: Sep", eligibility: "Any Graduate (21–32 yrs, relaxations apply)", pattern: "Prelims + Mains + Interview", url: "https://upsc.gov.in" },
    { id: "ex-tnpsc-g1", tracks: ["tnpsc"], name: "TNPSC Group 1", body: "TNPSC", cycle: "Annual · Check Notification", eligibility: "Any Degree (Deputy Collector, DSP, etc.)", pattern: "Prelims + Mains + Interview", url: "https://www.tnpsc.gov.in" },
    { id: "ex-tnpsc-g2", tracks: ["tnpsc"], name: "TNPSC Group 2 & 2A", body: "TNPSC", cycle: "Annual · Notification Watch", eligibility: "Any Degree (OT & Non-OT posts)", pattern: "Prelims (Tamil/GS) + Mains", url: "https://www.tnpsc.gov.in" },
    { id: "ex-tnpsc-g4", tracks: ["tnpsc"], name: "TNPSC Group 4 (VAO / JA)", body: "TNPSC", cycle: "Annual · High Vacancy", eligibility: "10th / SSLC pass (min 18 yrs)", pattern: "Single Objective Paper (Tamil + GS + Maths)", url: "https://www.tnpsc.gov.in" },
    { id: "ex-jee", tracks: ["entrance"], name: "JEE Main & Advanced", body: "NTA / IIT", cycle: "Jan & Apr (Main) · May (Adv)", eligibility: "Class 12 PCM", pattern: "MCQ + Numerical CBT", url: "https://jeemain.nta.nic.in" },
    { id: "ex-neet", tracks: ["entrance"], name: "NEET UG", body: "NTA", cycle: "May (Annual)", eligibility: "Class 12 PCB", pattern: "Pen-paper MCQ (PCB · 720 marks)", url: "https://neet.nta.nic.in" },
    { id: "ex-cuet", tracks: ["entrance"], name: "CUET UG", body: "NTA", cycle: "May–Jun (Annual)", eligibility: "Class 12 Any Stream", pattern: "Languages + Domain + General Test", url: "https://cuet.nta.nic.in" },
    { id: "ex-ssc", tracks: ["upsc", "tnpsc"], name: "SSC CGL", body: "SSC", cycle: "Tier-I: Sep · Tier-II: Dec", eligibility: "Any Graduate", pattern: "Tier-I + Tier-II CBT", url: "https://ssc.gov.in" },
    { id: "ex-nda", tracks: ["entrance", "upsc"], name: "NDA & NA Examination", body: "UPSC", cycle: "Twice yearly (Apr & Sep)", eligibility: "Class 12 (age 16.5–19.5)", pattern: "Written + SSB Interview", url: "https://upsc.gov.in" }
  ];

  /* Tiered Quiz / Test Bank across Tracks & Levels (Topic / Unit / Subject / Full Mock) */
  const QUIZ_BANK = [
    /* UPSC */
    { track: "upsc", level: "topic", topic: "GS-II · Education", q: "Which NEP 2020 change is directly reflected in offering Class 10 board exams twice a year?", qTa: "ஆண்டிற்கு இருமுறை 10-ஆம் வகுப்பு பொதுத்தேர்வு நடத்துவது NEP 2020-ன் எந்த நோக்கத்தை பிரதிபலிக்கிறது?", opts: ["Single high-stakes exam elimination", "Mandatory boarding schools", "Abolition of languages", "10+2 stream lock-in"], ans: 0, exp: "NEP 2020 encourages low-stakes, flexible board assessments where students can keep their best score." },
    { track: "upsc", level: "unit", topic: "GS-III · Climate", q: "The UNFCCC Loss & Damage Fund primarily supports which countries?", qTa: "UNFCCC இழப்பு மற்றும் சேத நிதி முதன்மையாக எந்த நாடுகளுக்கு உதவுகிறது?", opts: ["Only oil-exporting nations", "Climate-vulnerable developing nations", "Only OECD nations", "Landlocked European states"], ans: 1, exp: "Operationalized at COP28, it assists developing nations facing irreversible climate impacts." },
    { track: "upsc", level: "subject", topic: "GS-II · Polity", q: "Under which Article of the Indian Constitution is the Right to Education (Article 21A) inserted via the 86th Amendment?", qTa: "86-வது திருத்தச் சட்டத்தின் மூலம் கல்வி உரிமை எந்த பிரிவில் சேர்க்கப்பட்டது?", opts: ["Fundamental Duties only", "Part III — Fundamental Rights (21A)", "Part IX — Panchayats", "Part XVIII — Emergency"], ans: 1, exp: "The 86th Constitutional Amendment (2002) added Article 21A ensuring free and compulsory education for ages 6–14." },
    { track: "upsc", level: "mock", topic: "GS-III · Science & Tech", q: "The IndiaAI Mission primarily aims to strengthen which of the following?", qTa: "இந்தியாAI இயக்கம் முதன்மையாக எதை வலுப்படுத்துகிறது?", opts: ["Coal thermal capacity", "Indigenous compute, datasets & multilingual AI", "Foreign satellite rentals", "Import tariffs on chips"], ans: 1, exp: "IndiaAI builds public GPU compute, curated datasets, and responsible AI applications for India." },
    { track: "upsc", level: "topic", topic: "GS-IV · Governance", q: "Public Examinations (Prevention of Unfair Means) Act primarily safeguards:", qTa: "பொதுத் தேர்வு முறைகேடு தடுப்புச் சட்டம் முதன்மையாக எதைப் பாதுகாக்கிறது?", opts: ["Private coaching fees", "Meritocracy & credibility of public exams", "Exam paper outsourcing", "State GST quotas"], ans: 1, exp: "It penalizes paper leaks and organized cheating to protect merit-based public recruitment." },

    /* TNPSC */
    { track: "tnpsc", level: "topic", topic: "Unit VIII · Tamil Heritage", q: "Which Sangam-era excavation site on the Vaigai river basin drew global attention for urban literacy artifacts?", qTa: "வைகை ஆற்றங்கரையில் உள்ள எந்த அகழாய்வு தளம் சங்க கால நகர்ப்புற எழுத்தறிவுக்கு பெயர்பெற்றது?", opts: ["Harappa", "Keezhadi (கீழடி)", "Kalibangan", "Lothal"], ans: 1, exp: "Keezhadi near Madurai revealed urban brick structures, Tamil-Brahmi script sherds & advanced trade artifacts." },
    { track: "tnpsc", level: "unit", topic: "Unit V · Polity", q: "Who is the constitutional head of the state government in Tamil Nadu?", qTa: "தமிழ்நாடு மாநில அரசின் அரசியலமைப்புத் தலைவர் யார்?", opts: ["Chief Minister", "Governor (ஆளுநர்)", "High Court Chief Justice", "Speaker"], ans: 1, exp: "Under Article 154, executive power of the State vests in the Governor acting on the advice of the Council of Ministers." },
    { track: "tnpsc", level: "subject", topic: "Unit IX · TN Development", q: "Which index frequently places Tamil Nadu among India's leading states in Higher Education Gross Enrolment Ratio (GER)?", qTa: "உயர்கல்வி மொத்த சேர்க்கை விகிதத்தில் (GER) தமிழ்நாடு முன்னிலை வகிப்பதை காட்டும் அறிக்கை எது?", opts: ["AISHE Report", "RBI Repo Notice", "WMO Ozone Report", "WTO Tariff Brief"], ans: 0, exp: "AISHE (All India Survey on Higher Education) consistently highlights TN's strong GER above the national average." },
    { track: "tnpsc", level: "mock", topic: "General Tamil · இலக்கியம்", q: "திருக்குறளில் எத்தனை அதிகாரங்கள் உள்ளன? (How many chapters/adhikarams are in Thirukkural?)", qTa: "திருக்குறளில் மொத்தம் எத்தனை அதிகாரங்கள் உள்ளன?", opts: ["100", "133", "108", "120"], ans: 1, exp: "Thirukkural has 133 Adhikarams (chapters) across 3 sections (Aram, Porul, Inbam) totaling 1,330 couplets." },
    { track: "tnpsc", level: "topic", topic: "Unit III · Geography", q: "Which monsoon brings the highest rainfall to the coastal districts of Tamil Nadu?", qTa: "தமிழக கடலோர மாவட்டங்களுக்கு அதிக மழையைத் தரும் பருவக்காற்று எது?", opts: ["South-West Monsoon", "North-East Monsoon (வடகிழக்கு பருவக்காற்று)", "Western Disturbances", "Local Cyclones only"], ans: 1, exp: "Tamil Nadu lies in the rain-shadow during SW monsoon and receives most coastal rain from NE monsoon (Oct–Dec)." },

    /* 11th & 12th Entrance (JEE / NEET / CUET) */
    { track: "entrance", level: "topic", topic: "Physics · Kinematics", q: "If a particle moves with constant acceleration a starting from rest, displacement s after time t is:", qTa: "ஓய்வு நிலையில் இருந்து மாறாத முடுக்கம் a உடன் நகரும் துகளின் இடப்பெயர்ச்சி s = ?", opts: ["at", "½at²", "2at²", "v²t"], ans: 1, exp: "From s = ut + ½at², setting initial velocity u = 0 yields s = ½at²." },
    { track: "entrance", level: "unit", topic: "Chemistry · Solutions", q: "Which quantity is temperature-independent?", qTa: "கீழ்க்கண்டவற்றுள் வெப்பநிலையை சாராத அளவு எது?", opts: ["Molarity (M)", "Normality (N)", "Molality (m)", "Volume %"], ans: 2, exp: "Molality (moles of solute per kg of solvent) depends only on mass, so it is unaffected by temperature changes." },
    { track: "entrance", level: "subject", topic: "Biology · NEET", q: "Which organelle is known as the powerhouse of the eukaryotic cell?", qTa: "யூகாரியோடிக் செல்லின் ஆற்றல் மையம் (Powerhouse) எனப்படுவது எது?", opts: ["Golgi apparatus", "Mitochondria", "Ribosome", "Lysosome"], ans: 1, exp: "Mitochondria generate most cellular ATP through oxidative phosphorylation." },
    { track: "entrance", level: "mock", topic: "Maths · Calculus", q: "The derivative d/dx (sin x) equals:", qTa: "d/dx (sin x) இன் வகைக்கெழு என்ன?", opts: ["-cos x", "cos x", "tan x", "-sin x"], ans: 1, exp: "Standard derivative formula: d/dx(sin x) = cos x (for x in radians)." },
    { track: "entrance", level: "topic", topic: "CUET · General Test", q: "If 15% of a number is 45, what is the number?", qTa: "ஒரு எண்ணின் 15% என்பது 45 எனில், அந்த எண் என்ன?", opts: ["250", "300", "315", "450"], ans: 1, exp: "0.15 × x = 45 → x = 45 / 0.15 = 300." }
  ];

  const PYQ_ARCHIVE = [
    { id: "pyq-1", track: "upsc", year: "2023", paper: "UPSC Prelims GS-I", topic: "Polity", q: "In essence, what does 'Due Process of Law' mean?", a: "Fair application of law — checking both procedure and substantive fairness.", exp: "Unlike 'Procedure Established by Law', Due Process empowers courts to examine whether a law itself is just and non-arbitrary." },
    { id: "pyq-2", track: "upsc", year: "2022", paper: "UPSC Prelims GS-I", topic: "Environment", q: "What is 'Greenwashing' in environmental policy?", a: "Conveying a false impression that a company's products are eco-friendly.", exp: "It misleads consumers/investors without backing claims with verified emissions or sustainability data." },
    { id: "pyq-3", track: "tnpsc", year: "2024", paper: "TNPSC Group 4", topic: "Unit VIII · Tamil", q: "Who authored the classic Tamil text 'Thirukkural'?", a: "Thiruvalluvar (திருவள்ளுவர்).", exp: "Considered a universal ethical treatise organized into 133 Adhikarams across Aram, Porul, and Inbam." },
    { id: "pyq-4", track: "tnpsc", year: "2023", paper: "TNPSC Group 2", topic: "Unit VI · Economy", q: "Which five-year plan in India emphasized 'Faster, Sustainable and More Inclusive Growth'?", a: "12th Five-Year Plan (2012–2017).", exp: "India's last Five-Year Plan before NITI Aayog replaced the Planning Commission in 2015." },
    { id: "pyq-5", track: "entrance", year: "2024", paper: "NEET UG", topic: "Biology", q: "What is the functional unit of the human kidney?", a: "Nephron.", exp: "Each human kidney contains roughly one million nephrons responsible for filtration and urine formation." },
    { id: "pyq-6", track: "entrance", year: "2023", paper: "JEE Main", topic: "Physics", q: "What is the SI unit of magnetic flux?", a: "Weber (Wb).", exp: "1 Weber = 1 Tesla · m² = 1 Volt · second." }
  ];

  const QUICK_NOTES = [
    { id: "n1", track: "upsc", board: "NCERT", subject: "Polity", title: "Key Constitutional Amendments", formula: "42nd (1976) Mini-Constitution · 44th (1978) Property→Legal Right · 73rd/74th (1992) PRIs · 86th (2002) Art. 21A · 101st (2016) GST." },
    { id: "n2", track: "upsc", board: "NCERT", subject: "Geography", title: "Major Indian Ocean Currents", formula: "Warm: Agulhas, Mozambique · Cold: West Australian · Monsoon drift reverses seasonally between SW and NE winds." },
    { id: "n3", track: "tnpsc", board: "Samacheer Kalvi", subject: "Unit VIII · History", title: "Major TN Excavations (Quick Revision)", formula: "Keezhadi (Vaigai) · Adichanallur & Sivagalai (Thamirabarani) · Kodumanal (Noyyal) · Korkai (Port)." },
    { id: "n4", track: "tnpsc", board: "Samacheer Kalvi", subject: "General Tamil", title: "திருக்குறள் முப்பால் (3 Divisions)", formula: "அறத்துப்பால்: 38 அதிகாரங்கள் · பொருட்பால்: 70 அதிகாரங்கள் · இன்பத்துப்பால்: 25 அதிகாரங்கள் = மொத்தம் 133 (1,330 குறள்கள்)." },
    { id: "n5", track: "entrance", board: "NCERT", subject: "Physics", title: "Kinematics & Newton's Laws", formula: "v = u + at  |  s = ut + ½at²  |  v² − u² = 2as  |  F = dp/dt = ma" },
    { id: "n6", track: "entrance", board: "NCERT", subject: "Chemistry", title: "Ideal Gas & Thermodynamics", formula: "PV = nRT  |  ΔU = q + w  |  ΔG = ΔH − TΔS (Spontaneous when ΔG < 0)" },
    { id: "n7", track: "entrance", board: "Samacheer Kalvi", subject: "Mathematics", title: "Essential Trigonometry & Derivatives", formula: "sin²θ + cos²θ = 1  |  d/dx(xⁿ) = nxⁿ⁻¹  |  d/dx(eˣ) = eˣ  |  ∫(1/x)dx = ln|x| + C" }
  ];

  const PLANNER_TEMPLATES = {
    upsc: ["Read Daily Current Affairs (GS-I–IV)", "Revise 1 chapter of Laxmikanth Polity", "Solve 5 Prelims MCQs + review notes", "Practice 1 Mains answer (150 words)", "NCERT Geography / Economy revision"],
    tnpsc: ["Revise Samacheer Kalvi Tamil (20 pages)", "Unit VIII / IX Current Affairs (Bilingual)", "Practice 10 Aptitude / Maths problems", "Solve 5 TNPSC Group 2/4 PYQs", "Quick Polity Articles & Schemes recap"],
    entrance: ["Physics Concept + 15 Numerical problems", "Chemistry Formula Sheet + Reactions", "Maths / Biology NCERT Line-by-Line", "1 Tiered Topic Test + Error Log", "Revise incorrect questions before sleep"]
  };

  const MAINS_PROMPT = {
    upsc: {
      badge: "UPSC GS-II / GS-III Daily Mains Question",
      question: "“Flexible board examinations and national AI literacy missions can reduce student stress while preparing India’s youth for a dynamic economy.” Critically examine the opportunities and implementation challenges. (150 words · 10 marks)",
      blueprint: [
        "Intro (2 lines): Mention NEP 2020 + IndiaAI Mission goals in building future-ready human capital.",
        "Body — Opportunities: Lower exam anxiety, competency-based testing, regional-language AI tools, equity.",
        "Body — Challenges: Digital divide, teacher training, assessment standardization & privacy (DPDP Act).",
        "Conclusion: Balanced phased rollout with public-school infrastructure investment."
      ],
      check: [
        ["NEP 2020 / IndiaAI context", /\bnep\b|education policy|indiaai|ai mission/i],
        ["Opportunities (stress, competency, access)", /stress|anxiety|competenc|flexib|equity|regional language|mother tongue/i],
        ["Challenges (digital divide, teachers, privacy)", /digital divide|teacher|training|privacy|dpdp|standardi[sz]/i],
        ["Conclusion / way forward", /way forward|conclu|phased|therefore|thus|in sum/i]
      ]
    },
    tnpsc: {
      badge: "TNPSC Group 1 / 2 Mains Descriptive Practice",
      question: "Explain the role of Tamil Nadu’s welfare schemes and higher education investments in achieving a leading Gross Enrolment Ratio (GER) in India. (150–250 words)",
      blueprint: [
        "Intro: Quote TN's GER performance from AISHE relative to the national average.",
        "Body: Access to colleges, scholarships, school nutrition/retention programs & skill-development hubs.",
        "Way Forward: Industry-aligned R&D, employability skills & rural digital classrooms."
      ],
      check: [
        ["GER data / AISHE reference", /\bger\b|gross enrol|aishe|சேர்க்கை/i],
        ["Welfare schemes & scholarships", /scheme|scholarship|breakfast|midday|mid-day|nutrition|welfare|திட்ட|உதவித்தொகை/i],
        ["Access to colleges & skills", /college|universit|skill|naan mudhalvan|கல்லூரி|திறன்/i],
        ["Way forward", /way forward|conclu|industry|employab|rural|therefore|thus|முடிவு/i]
      ]
    },
    entrance: {
      badge: "Board / CUET Long-Answer Concept Practice",
      question: "Derive the relation s = ut + ½at² for uniformly accelerated motion and explain two real-life applications where constant acceleration is assumed.",
      blueprint: [
        "Start from velocity-time graph area under the curve (rectangle + triangle).",
        "Area = u·t + ½·t·(v − u), substitute v − u = at → s = ut + ½at².",
        "Applications: Free fall near Earth's surface (g ≈ 9.8 m/s²) and constant-braking stopping distance."
      ],
      check: [
        ["Velocity–time graph / area under curve", /graph|area|integrat|∫|வரைபட/i],
        ["Uses v = u + at (or v − u = at)", /v\s*=\s*u\s*\+\s*at|v\s*[-−]\s*u\s*=\s*at/i],
        ["Reaches s = ut + ½at²", /s\s*=\s*ut\s*\+\s*(½|1\/2|0\.5)/i],
        ["Real-life applications", /free fall|gravity|brak|stopping|vehicle|train|projectile/i]
      ]
    }
  };

  const MIND_MAP = {
    center: "NEP 2020 & Modern India",
    branches: [
      { title: "School Reforms", color: "#38bdf8", items: ["Twice-a-year Boards", "Holistic Progress Card", "Mother-tongue basics"] },
      { title: "Tech & IndiaAI", color: "#a78bfa", items: ["Multilingual AI Models", "DPDP Privacy Act", "AI Literacy & Ethics"] },
      { title: "TN Heritage & GER", color: "#34d399", items: ["Keezhadi Excavations", "High GER (AISHE)", "Samacheer Kalvi Strength"] },
      { title: "Climate & Exams", color: "#fbbf24", items: ["Loss & Damage Fund", "Mission LiFE", "Exam Transparency Act"] }
    ]
  };

  /* start/end = confirmed dates; months = usual opening month(s), used for calendar reminders */
  const EVENTS = [
    { id: "ev-ndf", type: "Expos", title: "World Book Fair & Education Pavilion", when: "16–24 Jan 2027", start: "2027-01-16", end: "2027-01-24", months: [1], where: "Bharat Mandapam, New Delhi", desc: "Largest academic publishers, NCERT/UPSC booths & author sessions.", url: "https://www.nbtindia.gov.in" },
    { id: "ev-sih", type: "Hackathons", title: "Smart India Hackathon (SIH)", when: "Aug–Dec (Annual)", months: [8], where: "National Nodal Centers", desc: "Government & industry problem statements for college students.", url: "https://www.sih.gov.in" },
    { id: "ev-nsp", type: "Scholarships", title: "National Scholarship Portal (NSP)", when: "Jul–Oct (Typical)", months: [7], where: "Online (Pan-India)", desc: "Central & State merit/means scholarships for school & college.", url: "https://scholarships.gov.in" },
    { id: "ev-swayam", type: "Expos", title: "SWAYAM / NPTEL Free Credit Courses", when: "Jan & Jul Cycles", months: [1, 7], where: "Online (IIT / IISc)", desc: "Free university-level courses with optional proctored certification.", url: "https://swayam.gov.in" },
    { id: "ev-cbse-sci", type: "Fairs", title: "INSPIRE & Science Exhibition", when: "Oct–Jan (Annual)", months: [10], where: "State & National Centers", desc: "Innovation awards for school students across India.", url: "https://www.inspireawards-dst.gov.in" }
  ];

  const PORTALS = [
    { name: "UPSC Official", sub: "Notifications & PYQs", url: "https://upsc.gov.in" },
    { name: "TNPSC Official", sub: "Group 1/2/2A/4 & Syllabus", url: "https://www.tnpsc.gov.in" },
    { name: "NCERT Books", sub: "Free PDF Textbooks", url: "https://ncert.nic.in/textbook.php" },
    { name: "Samacheer Kalvi", sub: "TN School Textbooks", url: "https://www.textbooksonline.tn.nic.in" },
    { name: "PIB India", sub: "Official Govt Releases", url: "https://pib.gov.in" },
    { name: "NTA Exams", sub: "JEE · NEET · CUET", url: "https://www.nta.ac.in" },
    { name: "SWAYAM", sub: "Free IIT/IIM Courses", url: "https://swayam.gov.in" },
    { name: "NSP Portal", sub: "Govt Scholarships", url: "https://scholarships.gov.in" },
    { name: "DIKSHA", sub: "National Study Hub", url: "https://diksha.gov.in" }
  ];

  const SEED_DOUBTS = [
    { id: "d1", track: "upsc", subject: "Polity", q: "Difference between Procedure Established by Law and Due Process of Law?", a: "Procedure Established by Law checks only if Parliament followed valid enactment steps; Due Process also checks whether the law is fair and just (expanded in Maneka Gandhi case, 1978).", time: "Sample Q&A" },
    { id: "d2", track: "tnpsc", subject: "General Tamil", q: "How to remember Unit VIII (Tamil Heritage) dates quickly?", a: "Group by timeline: Sangam Era → Excavations (Keezhadi, Korkai, Adichanallur) → Pallava/Chola architecture → 19th–20th century social reform movements.", time: "Sample Q&A" },
    { id: "d3", track: "entrance", subject: "Physics", q: "Why does projectile motion follow a parabolic path?", a: "Horizontal velocity stays constant (zero acceleration) while vertical velocity undergoes constant downward acceleration g — eliminating t gives y as a quadratic in x.", time: "Sample Q&A" }
  ];

  const WEEKLY_TESTS = {
    upsc: [
      { id: "wk-upsc-1", week: "Week 1", title: "Foundation Topic Drill", level: "topic", minutes: 10, focus: "GS-II Education & Governance" },
      { id: "wk-upsc-2", week: "Week 2", title: "Unit Assessment", level: "unit", minutes: 20, focus: "GS-III Climate & Environment" },
      { id: "wk-upsc-3", week: "Week 3", title: "Subject Revision Test", level: "subject", minutes: 30, focus: "Indian Polity & Constitution" },
      { id: "wk-upsc-4", week: "Week 4", title: "Full-Length Prelims Mock", level: "all", minutes: 60, focus: "Mixed GS-I to GS-IV Simulation" }
    ],
    tnpsc: [
      { id: "wk-tnpsc-1", week: "Week 1", title: "Tamil Heritage Topic Test", level: "topic", minutes: 10, focus: "Unit VIII & TN Geography" },
      { id: "wk-tnpsc-2", week: "Week 2", title: "State Polity Unit Test", level: "unit", minutes: 20, focus: "Unit V Constitution & Admin" },
      { id: "wk-tnpsc-3", week: "Week 3", title: "TN Development Test", level: "subject", minutes: 30, focus: "Unit IX Welfare & GER" },
      { id: "wk-tnpsc-4", week: "Week 4", title: "Group 1/2/4 Full Mock", level: "all", minutes: 60, focus: "Tamil + GS + Aptitude" }
    ],
    entrance: [
      { id: "wk-ent-1", week: "Week 1", title: "Kinematics & General Drill", level: "topic", minutes: 10, focus: "Physics + CUET Quant" },
      { id: "wk-ent-2", week: "Week 2", title: "Chemistry Unit Test", level: "unit", minutes: 20, focus: "Solutions & Properties" },
      { id: "wk-ent-3", week: "Week 3", title: "Biology / Core Subject Test", level: "subject", minutes: 30, focus: "NCERT High-Weightage Chapters" },
      { id: "wk-ent-4", week: "Week 4", title: "Full Timed Entrance Mock", level: "all", minutes: 60, focus: "JEE / NEET / CUET Timed Run" }
    ]
  };

  /* General Application Upload Documents Checklist (verify exact KB/dimensions in official notification) */
  const EXAM_DOCUMENTS = [
    { id: "doc-photo", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "Recent Passport-Size Photograph", req: "Mandatory", format: "JPG / JPEG", tip: "Plain white/light background, clear face, no cap or tinted glasses. Keep digital copy matching printed copies." },
    { id: "doc-sign", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "Scanned Signature", req: "Mandatory", format: "JPG / JPEG", tip: "Sign with black/dark blue ink on clean white paper; crop tightly with good lighting and no shadows." },
    { id: "doc-id", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "Valid Govt Photo ID Proof", req: "Mandatory", format: "PDF / JPG", tip: "Aadhaar Card, PAN, Passport, Voter ID, or Driving Licence — name & DOB must match your application exactly." },
    { id: "doc-10th", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "Class 10 / SSLC Certificate & Marksheet", req: "Mandatory (DOB Proof)", format: "PDF / JPG", tip: "Primary proof of Date of Birth and exact parent/student name spelling across nearly all Indian exams." },
    { id: "doc-12th", exams: ["all", "jee", "neet", "cuet", "tnpsc"], name: "Class 12 / HSC Marksheet or Passing Cert", req: "Mandatory (Entrance/Grad)", format: "PDF / JPG", tip: "If currently appearing in Class 12, keep school bonafide / registration details ready until results publish." },
    { id: "doc-degree", exams: ["upsc", "tnpsc"], name: "Bachelor's Degree / Provisional Certificate", req: "Graduate Posts", format: "PDF", tip: "Final degree or provisional certificate (final-year students verify exact eligibility window before applying)." },
    { id: "doc-community", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "Category / Community Certificate", req: "If Applicable", format: "PDF", tip: "SC / ST / OBC-NCL / BC / MBC certificate in the prescribed Central (for UPSC/NTA) or State (for TNPSC) format." },
    { id: "doc-ews", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "EWS / Income & Asset Certificate", req: "If Applicable", format: "PDF", tip: "Must be issued for the current valid financial year by the competent revenue authority." },
    { id: "doc-pwbd", exams: ["all", "upsc", "tnpsc", "jee", "neet", "cuet"], name: "PwBD / UDID Disability Certificate", req: "If Applicable", format: "PDF", tip: "Valid government medical board certificate / UDID card for reservation, extra time, or scribe option." },
    { id: "doc-pstm", exams: ["tnpsc"], name: "PSTM Certificate (Tamil Medium Study)", req: "TNPSC Reservation", format: "PDF", tip: "Required to claim 20% horizontal reservation for candidates who studied prescribed qualification in Tamil medium." },
    { id: "doc-thumb", exams: ["neet", "all"], name: "Left-Hand Thumb / Finger Impressions", req: "NEET / Select Forms", format: "JPG / JPEG", tip: "Use clean blue/black ink pad on white paper without smudging (check NEET bulletin for all-finger rule)." },
    { id: "doc-addr", exams: ["all", "tnpsc", "upsc", "cuet"], name: "Domicile / Nativity & Bank Details", req: "Where Required", format: "PDF / Ref", tip: "State nativity proof if claiming state quota; keep UPI / Debit Card / NetBanking details ready for exam fee." }
  ];

  return {
    CURRENT_AFFAIRS,
    EXAMS,
    QUIZ_BANK,
    PYQ_ARCHIVE,
    QUICK_NOTES,
    PLANNER_TEMPLATES,
    MAINS_PROMPT,
    MIND_MAP,
    EVENTS,
    PORTALS,
    SEED_DOUBTS,
    WEEKLY_TESTS,
    EXAM_DOCUMENTS
  };
})();
