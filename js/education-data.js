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
    { track: "entrance", level: "topic", topic: "CUET · General Test", q: "If 15% of a number is 45, what is the number?", qTa: "ஒரு எண்ணின் 15% என்பது 45 எனில், அந்த எண் என்ன?", opts: ["250", "300", "315", "450"], ans: 1, exp: "0.15 × x = 45 → x = 45 / 0.15 = 300." },
    /* Politics desk practice (js/politics-exam.js). Each question tests a settled fact
       behind a story in js/sections.js; "story" is that story's id. Keep new questions at the end. */
    { track: "upsc", level: "topic", topic: "GS-II · Polity", story: "pol-delimitation-2026", q: "Consider the following statements about delimitation in India:\n1. Article 82 provides for readjusting Lok Sabha seats among the States after every census.\n2. The 42nd Amendment Act, 1976 froze the allocation of Lok Sabha seats among the States on the basis of the 1971 census.\n3. The Lok Sabha can modify the orders of the Delimitation Commission when they are laid before it.\nWhich of the statements given above are correct?", qTa: "இந்தியாவில் தொகுதி மறுவரையறை பற்றிய கூற்றுகளைக் கவனிக்கவும்:\n1. ஒவ்வொரு மக்கள்தொகைக் கணக்கெடுப்புக்குப் பிறகும் மாநிலங்களுக்கு இடையே மக்களவை இடங்களை மறுசீரமைக்க சட்டப்பிரிவு 82 வழிவகுக்கிறது.\n2. 42-வது திருத்தச் சட்டம், 1976 மாநிலங்களுக்கான மக்களவை இடப் பங்கீட்டை 1971 மக்கள்தொகைக் கணக்கெடுப்பின் அடிப்படையில் முடக்கியது.\n3. தொகுதி மறுவரையறை ஆணையத்தின் ஆணைகள் மக்களவையில் வைக்கப்படும்போது, மக்களவை அவற்றைத் திருத்தலாம்.\nஇவற்றில் சரியானவை எவை?", opts: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], ans: 0, exp: "Article 82 requires a readjustment after each census, and the 42nd Amendment (1976) froze seat shares on the 1971 census; the 84th Amendment (2001) extended the freeze to the first census after 2026. The Commission's orders are laid before the Lok Sabha and the State Assemblies, but they cannot modify them." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", story: "pol-delimitation-2026", q: "As enacted in 2023, Article 334A says the women's reservation added by the 106th Amendment lasts for how long from its commencement, unless Parliament extends it by law?", qTa: "2023-ல் இயற்றப்பட்டபடி, 106-வது திருத்தம் வழங்கிய பெண்கள் இட ஒதுக்கீடு, நாடாளுமன்றம் சட்டம் மூலம் நீட்டிக்காவிட்டால், நடைமுறைக்கு வந்ததிலிருந்து எவ்வளவு காலம் அமலில் இருக்கும் என சட்டப்பிரிவு 334A கூறுகிறது?", opts: ["10 years", "15 years", "20 years", "25 years"], ans: 1, exp: "Article 334A fixes 15 years, which Parliament can extend by law. As enacted, the reservation starts after the delimitation that follows the first census after the Act. Check PRS India for any later change to that link." },
    { track: "tnpsc", level: "topic", topic: "Unit V · Indian Polity", story: "pol-delimitation-2026", q: "The Constitution (106th Amendment) Act, 2023 reserved one-third of Lok Sabha seats for women by inserting which Article?", qTa: "அரசியலமைப்பு (106-வது திருத்தம்) சட்டம், 2023 எந்தச் சட்டப்பிரிவைச் சேர்த்து மக்களவையில் மூன்றில் ஒரு பங்கு இடங்களைப் பெண்களுக்கு ஒதுக்கியது?", opts: ["Article 332A", "Article 330A", "Article 334A", "Article 243D"], ans: 1, exp: "Article 330A covers the Lok Sabha. Article 332A covers the State Legislative Assemblies, and Article 334A sets when the reservation starts and how long it lasts. Article 243D is reservation in Panchayats." },
    { track: "tnpsc", level: "topic", topic: "Unit V · Indian Polity", story: "pol-delimitation-2026", q: "The allocation of Lok Sabha seats among the States has been frozen on the basis of which census?", qTa: "மாநிலங்களுக்கு இடையிலான மக்களவை இடப் பங்கீடு எந்த ஆண்டு மக்கள்தொகைக் கணக்கெடுப்பின் அடிப்படையில் முடக்கப்பட்டுள்ளது?", opts: ["1951", "1961", "1971", "2001"], ans: 2, exp: "The 42nd Amendment (1976) froze seat shares on the 1971 census, and the 84th Amendment (2001) extended the freeze to the first census after 2026. The 87th Amendment (2003) let constituency boundaries inside each State be redrawn on the 2001 census." },
    { track: "upsc", level: "topic", topic: "GS-III · Economy", story: "pol-winter-session-2026", q: "Consider the following statements about the GST Council:\n1. It is a constitutional body under Article 279A.\n2. It is chaired by the Union Finance Minister.\n3. It was created by the 101st Constitutional Amendment Act, 2016.\nWhich of the statements given above are correct?", qTa: "சரக்கு மற்றும் சேவை வரி (GST) மன்றம் பற்றிய கூற்றுகளைக் கவனிக்கவும்:\n1. இது சட்டப்பிரிவு 279A-ன் கீழ் அமைந்த அரசியலமைப்பு அமைப்பு.\n2. இதன் தலைவர் மத்திய நிதி அமைச்சர்.\n3. இது 101-வது அரசியலமைப்புத் திருத்தச் சட்டம், 2016 மூலம் உருவாக்கப்பட்டது.\nஇவற்றில் சரியானவை எவை?", opts: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], ans: 3, exp: "All three are correct. The 101st Amendment (2016) inserted Article 279A, and the Council is chaired by the Union Finance Minister, with a minister from each State as a member." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", story: "pol-winter-session-2026", q: "Who presides over a joint sitting of the two Houses of Parliament?", qTa: "நாடாளுமன்றத்தின் இரு அவைகளின் கூட்டு அமர்வுக்குத் தலைமை தாங்குபவர் யார்?", opts: ["The President", "The Vice-President", "The Speaker of the Lok Sabha", "The Prime Minister"], ans: 2, exp: "Under Article 118(4), the Speaker presides over a joint sitting called under Article 108. In the Speaker's absence the Deputy Speaker presides, and if both are away, the Deputy Chairman of the Rajya Sabha." },
    { track: "tnpsc", level: "topic", topic: "Unit V · Indian Polity", story: "pol-winter-session-2026", q: "Under Article 85, the gap between two sessions of Parliament must not be more than:", qTa: "சட்டப்பிரிவு 85-ன்படி, நாடாளுமன்றத்தின் இரண்டு கூட்டத்தொடர்களுக்கு இடையிலான இடைவெளி எவ்வளவு காலத்தைத் தாண்டக்கூடாது?", opts: ["Six months", "Three months", "Four months", "Nine months"], ans: 0, exp: "Article 85 lets the President summon each House from time to time, but no more than six months may pass between the last sitting of one session and the first sitting of the next. By convention there are three sessions a year: Budget, Monsoon and Winter." },
    { track: "tnpsc", level: "topic", topic: "Unit VI · Indian Economy", story: "pol-winter-session-2026", q: "From which date did the Goods and Services Tax (GST) come into force in India?", qTa: "இந்தியாவில் சரக்கு மற்றும் சேவை வரி (GST) எந்தத் தேதியிலிருந்து நடைமுறைக்கு வந்தது?", opts: ["1 April 2017", "8 November 2016", "1 July 2017", "1 January 2018"], ans: 2, exp: "GST came into force on 1 July 2017, after the 101st Amendment Act, 2016 created the GST Council under Article 279A." },
    { track: "upsc", level: "topic", topic: "GS-III · Economy", story: "pol-banking-reforms-2026", q: "Consider the following statements:\n1. Fourteen major commercial banks were nationalised in 1969.\n2. The State Bank of India was formed in 1955 from the Imperial Bank of India.\n3. The Banking Regulation Act was passed in 1969.\nWhich of the statements given above are correct?", qTa: "கூற்றுகளைக் கவனிக்கவும்:\n1. 1969-ல் 14 பெரிய வணிக வங்கிகள் நாட்டுடைமையாக்கப்பட்டன.\n2. பாரத ஸ்டேட் வங்கி 1955-ல் இம்பீரியல் வங்கியிலிருந்து (Imperial Bank of India) உருவாக்கப்பட்டது.\n3. வங்கி ஒழுங்குமுறைச் சட்டம் 1969-ல் இயற்றப்பட்டது.\nஇவற்றில் சரியானவை எவை?", opts: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], ans: 1, exp: "Fourteen banks were nationalised in July 1969, and the State Bank of India Act, 1955 turned the Imperial Bank of India into SBI. The Banking Regulation Act is from 1949, so statement 3 is wrong." },
    { track: "upsc", level: "topic", topic: "GS-III · Economy", story: "pol-banking-reforms-2026", q: "In which year were six more commercial banks nationalised, in India's second round of bank nationalisation?", qTa: "இரண்டாம் கட்ட வங்கி நாட்டுடைமையாக்கத்தில், மேலும் ஆறு வணிக வங்கிகள் எந்த ஆண்டு நாட்டுடைமையாக்கப்பட்டன?", opts: ["1975", "1991", "1980", "1993"], ans: 2, exp: "The second round, in April 1980, took over six more banks. The first, in July 1969, took over fourteen." },
    { track: "tnpsc", level: "topic", topic: "Unit VI · Indian Economy", story: "pol-banking-reforms-2026", q: "The State Bank of India was formed in 1955 by taking over which bank?", qTa: "1955-ல் எந்த வங்கியை ஏற்று பாரத ஸ்டேட் வங்கி உருவாக்கப்பட்டது?", opts: ["Reserve Bank of India", "Imperial Bank of India", "Presidency Bank of Madras", "Punjab National Bank"], ans: 1, exp: "The State Bank of India Act, 1955 turned the Imperial Bank of India into SBI. The Imperial Bank itself was formed in 1921 by merging the three Presidency Banks of Bengal, Bombay and Madras." },
    { track: "tnpsc", level: "topic", topic: "Unit VI · Indian Economy", story: "pol-banking-reforms-2026", q: "In which year was the Reserve Bank of India nationalised?", qTa: "இந்திய ரிசர்வ் வங்கி எந்த ஆண்டு நாட்டுடைமையாக்கப்பட்டது?", opts: ["1949", "1935", "1955", "1969"], ans: 0, exp: "The RBI was set up on 1 April 1935 under the RBI Act, 1934, and nationalised on 1 January 1949." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", story: "pol-delhi-laws-2026", q: "With reference to the National Capital Territory of Delhi, consider the following statements:\n1. Article 239AA was inserted by the 69th Amendment Act, 1991.\n2. The Delhi Legislative Assembly can make laws on public order, police and land.\nWhich of the statements given above is/are correct?", qTa: "டெல்லி தேசிய தலைநகரப் பகுதி பற்றிய கூற்றுகளைக் கவனிக்கவும்:\n1. சட்டப்பிரிவு 239AA, 69-வது திருத்தச் சட்டம், 1991 மூலம் சேர்க்கப்பட்டது.\n2. பொது ஒழுங்கு, காவல், நிலம் ஆகியவை குறித்து டெல்லி சட்டமன்றம் சட்டம் இயற்றலாம்.\nஇவற்றில் சரியானது எது?", opts: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], ans: 0, exp: "The 69th Amendment (1991) added Articles 239AA and 239AB. Public order, police and land are kept outside the Delhi Assembly's law-making power and stay with the Union." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", story: "pol-delhi-laws-2026", q: "Under Article 239, every Union Territory is administered by:", qTa: "சட்டப்பிரிவு 239-ன்படி ஒவ்வொரு ஒன்றியப் பிரதேசத்தையும் நிர்வகிப்பவர் யார்?", opts: ["The Prime Minister", "The Union Home Minister, without any administrator", "The President, acting through an administrator", "The Chief Justice of India"], ans: 2, exp: "Article 239 says each Union Territory is administered by the President, acting through an administrator the President appoints. In Delhi that administrator is the Lieutenant Governor." },
    { track: "tnpsc", level: "topic", topic: "Unit V · Indian Polity", story: "pol-delhi-laws-2026", q: "Which Constitutional Amendment Act inserted Article 239AA, giving Delhi its own Legislative Assembly?", qTa: "டெல்லிக்குச் சட்டமன்றம் வழங்கும் சட்டப்பிரிவு 239AA-வை எந்த அரசியலமைப்புத் திருத்தச் சட்டம் சேர்த்தது?", opts: ["74th Amendment Act, 1992", "69th Amendment Act, 1991", "42nd Amendment Act, 1976", "7th Amendment Act, 1956"], ans: 1, exp: "The 69th Amendment Act, 1991 added Articles 239AA and 239AB. The 74th Amendment (1992) is about municipalities." },
    { track: "tnpsc", level: "topic", topic: "Unit V · Indian Polity", story: "pol-delhi-laws-2026", q: "The administrator of the National Capital Territory of Delhi is called the:", qTa: "டெல்லி தேசிய தலைநகரப் பகுதியின் நிர்வாகி எவ்வாறு அழைக்கப்படுகிறார்?", opts: ["Governor", "Chief Commissioner", "Lieutenant Governor", "Administrator General"], ans: 2, exp: "Article 239AA calls Delhi's administrator the Lieutenant Governor, who is appointed by the President." },
    { track: "upsc", level: "topic", topic: "GS-III · Disaster Management", story: "pol-asansol-mine-2026", q: "Consider the following statements:\n1. 'Regulation of labour and safety in mines and oilfields' is an entry in the Union List.\n2. The National Disaster Management Authority is chaired by the Prime Minister.\nWhich of the statements given above is/are correct?", qTa: "கூற்றுகளைக் கவனிக்கவும்:\n1. 'சுரங்கங்கள் மற்றும் எண்ணெய் வயல்களில் தொழிலாளர் மற்றும் பாதுகாப்பு ஒழுங்குமுறை' ஒன்றியப் பட்டியலில் உள்ளது.\n2. தேசியப் பேரிடர் மேலாண்மை ஆணையத்தின் (NDMA) தலைவர் பிரதமர்.\nஇவற்றில் சரியானது எது?", opts: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], ans: 2, exp: "Entry 55 of the Union List covers labour and safety in mines and oilfields, which is why the Centre's Mines Act, 1952 applies in every State. Under the Disaster Management Act, 2005, the Prime Minister chairs the NDMA." },
    { track: "upsc", level: "topic", topic: "GS-III · Economy", story: "pol-asansol-mine-2026", q: "Coal mines in India were nationalised mainly in:", qTa: "இந்தியாவில் நிலக்கரிச் சுரங்கங்கள் முக்கியமாக எப்போது நாட்டுடைமையாக்கப்பட்டன?", opts: ["1956", "1991", "2015", "1971–73"], ans: 3, exp: "Coking coal mines were taken over in 1971–72 and non-coking coal mines in 1973, under the Coal Mines (Nationalisation) Act, 1973." },
    { track: "tnpsc", level: "topic", topic: "Unit II · Current Events", story: "pol-asansol-mine-2026", q: "Which body enforces the Mines Act, 1952 to keep mine workers safe?", qTa: "சுரங்கத் தொழிலாளர்களின் பாதுகாப்புக்காக சுரங்கச் சட்டம், 1952-ஐ நடைமுறைப்படுத்தும் அமைப்பு எது?", opts: ["Geological Survey of India", "Directorate General of Mines Safety (DGMS)", "Coal India Limited", "Indian Bureau of Mines"], ans: 1, exp: "DGMS, under the Union Ministry of Labour and Employment and headquartered in Dhanbad, enforces the Mines Act, 1952. The Indian Bureau of Mines deals with mineral conservation and development, not worker safety." },
    { track: "tnpsc", level: "topic", topic: "Unit III · Geography", story: "pol-asansol-mine-2026", q: "Asansol in West Bengal lies in which coalfield?", qTa: "மேற்கு வங்கத்தில் உள்ள அசன்சோல் எந்த நிலக்கரி வயலில் அமைந்துள்ளது?", opts: ["Raniganj", "Jharia", "Singrauli", "Neyveli"], ans: 0, exp: "Asansol sits in the Raniganj coalfield, one of India's oldest coal-mining areas. Jharia is in Jharkhand, Singrauli spans Madhya Pradesh and Uttar Pradesh, and Neyveli in Tamil Nadu is known for lignite." },
    /* How India is governed (how-india-is-governed.html): 'tree' is the node the question belongs to */
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "pm", q: "Who appoints the Prime Minister of India?", opts: ["The Lok Sabha Speaker", "The President", "The Chief Justice of India", "The Vice-President"], ans: 1, exp: "Article 75(1): the President appoints the Prime Minister and, on the Prime Minister's advice, the other ministers. By convention, the President appoints the leader who can command a majority in the Lok Sabha." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "union-com", q: "The Union Council of Ministers is collectively responsible to:", opts: ["The President", "The Rajya Sabha", "The Lok Sabha", "Both Houses of Parliament equally"], ans: 2, exp: "Article 75(3). Only the Lok Sabha can remove the government through a vote of no confidence." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "union-com", q: "In which Article of the Constitution does the word 'Cabinet' appear?", opts: ["Article 74", "Article 352", "Article 75", "Article 356"], ans: 1, exp: "It was inserted into Article 352 by the 44th Amendment (1978). Elsewhere the Constitution speaks of the 'Council of Ministers'; the levels of ministers come from practice." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "u-secretary", q: "Who is the administrative head of a department of the Government of India?", opts: ["The Minister of State", "The Joint Secretary", "The Cabinet Secretary", "The Secretary to the Government of India"], ans: 3, exp: "The Central Secretariat Manual of Office Procedure describes the Secretary as the administrative head of the ministry or department and the principal adviser to the minister. The Cabinet Secretary coordinates across ministries." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "president", q: "Who among the following does NOT vote in the election of the President?", opts: ["Elected members of the Rajya Sabha", "Nominated members of the Rajya Sabha", "Elected members of the State Legislative Assemblies", "Elected members of the Legislative Assembly of Delhi"], ans: 1, exp: "Article 54: the electoral college has only the elected members of both Houses of Parliament and of the State Legislative Assemblies, including Delhi and Puducherry. Nominated members do not vote." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "president", q: "How many times can the President ask the Council of Ministers to reconsider its advice?", opts: ["Never", "Once; the President must then act on the advice given after reconsideration", "Any number of times", "Only during a national emergency"], ans: 1, exp: "Article 74(1). The proviso allowing one reconsideration was added by the 44th Amendment (1978), after the 42nd Amendment made the advice binding." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "lok-sabha", q: "Within how many days must the Rajya Sabha return a Money Bill to the Lok Sabha?", opts: ["7 days", "14 days", "30 days", "60 days"], ans: 1, exp: "Article 109. The Lok Sabha may accept or reject the Rajya Sabha's recommendations. The Speaker certifies whether a bill is a Money Bill (Article 110(3))." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "cag", q: "To whom does the CAG submit its reports on the accounts of the Union?", opts: ["The Prime Minister", "The Finance Minister", "The President, who has them laid before Parliament", "The Supreme Court"], ans: 2, exp: "Article 151(1). Parliament's Public Accounts Committee then examines the reports." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "governor", q: "Which statement about the Governor of a state is correct?", opts: ["The Governor is elected by the state's MLAs", "The Governor runs the state departments personally", "The Governor is appointed by the President and holds office during the President's pleasure", "The Governor must be a member of the Legislative Assembly"], ans: 2, exp: "Articles 155 and 156. The Governor is the constitutional head; executive work is generally done by the Council of Ministers led by the Chief Minister (Article 163). A Governor cannot be a member of the legislature (Article 158)." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "state-com", q: "What is the minimum number of ministers, including the Chief Minister, in a state?", opts: ["7", "10", "12", "15"], ans: 2, exp: "Article 164(1A), added by the 91st Amendment (2003): the total cannot exceed 15% of the Assembly's strength and cannot be less than 12." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "council", q: "A State Legislative Council can be created or abolished by:", opts: ["The Governor, by order", "Parliament by law, after the Legislative Assembly passes a resolution by a special majority", "The President, on the advice of the Chief Minister", "A referendum in the state"], ans: 1, exp: "Article 169. Tamil Nadu's Legislative Council was abolished in 1986." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "assembly", q: "For how long can a Legislative Council hold up a state Money Bill?", opts: ["7 days", "14 days", "3 months", "6 months"], ans: 1, exp: "Article 198: the Council must return a Money Bill within 14 days, with or without recommendations, which the Assembly may accept or reject." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "sp", q: "'Police' falls in which list of the Seventh Schedule?", opts: ["Union List", "State List", "Concurrent List", "None; it is a residuary power"], ans: 1, exp: "Police and public order are Entries 2 and 1 of the State List, so each state organises its own police under its own police law." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "dm", q: "Under the Disaster Management Act, 2005, who chairs the District Disaster Management Authority?", opts: ["The Superintendent of Police", "The Collector, District Magistrate or Deputy Commissioner", "The Divisional Commissioner", "The Member of Parliament for the area"], ans: 1, exp: "Section 25 of the Act. Where a Zilla Parishad exists, its chairperson is the co-chairperson." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "dm", q: "Prohibitory orders that used to be issued under Section 144 of the CrPC are now issued under:", opts: ["Section 144 of the BNSS", "Section 163 of the BNSS", "Article 352 of the Constitution", "Section 25 of the Disaster Management Act"], ans: 1, exp: "The Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 replaced the CrPC from 1 July 2024. The power is now in Section 163; Section 144 of the BNSS deals with maintenance." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "district-officers", q: "Which statement best describes district officers of departments such as health and education?", opts: ["They report to the Superintendent of Police", "They run their department's programmes and report through their own department, while the Collector coordinates", "They are elected by the Zilla Parishad", "They are appointed by the Election Commission"], ans: 1, exp: "District administration is a coordination layer: each department has its own reporting line, and the Collector reviews and coordinates programmes across departments." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "gram-sabha", q: "A Gram Sabha consists of:", opts: ["The elected members of the Gram Panchayat", "All persons registered on the electoral roll of the village", "All residents of the village, including children", "The officials of the block office"], ans: 1, exp: "Article 243(b). Its powers and functions are set by state law (Article 243A)." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "block-panchayat", q: "Under Article 243B, the intermediate level of panchayats need not be set up in a state whose population does not exceed:", opts: ["10 lakh", "20 lakh", "25 lakh", "50 lakh"], ans: 1, exp: "Article 243B(2)." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "local-commissions", q: "Who conducts elections to panchayats and municipalities?", opts: ["The Election Commission of India", "The State Election Commission", "The District Collector", "The state's Chief Secretary"], ans: 1, exp: "Articles 243K and 243ZA. The State Election Commissioner is appointed by the Governor." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "urban", q: "Wards Committees must be set up in municipalities with a population of:", opts: ["One lakh or more", "Three lakh or more", "Five lakh or more", "Ten lakh or more"], ans: 1, exp: "Article 243S. Metropolitan areas of 10 lakh or more get a Metropolitan Planning Committee (Article 243ZE)." },
    { track: "upsc", level: "topic", topic: "GS-II · Polity", tree: "urban", q: "The Twelfth Schedule of the Constitution lists the subjects for:", opts: ["Panchayats", "Municipalities", "Anti-defection", "Official languages"], ans: 1, exp: "The Twelfth Schedule (74th Amendment) lists 18 subjects for municipalities; the Eleventh Schedule lists 29 for panchayats." },
    /* Artificial Intelligence desk practice (js/politics-exam.js): settled facts behind each AI story. Keep new questions at the end. */
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-science-breakthrough-2026", q: "Who proposed the 'imitation game', now known as the Turing test, in a 1950 paper?", qTa: "இன்று டூரிங் சோதனை என அழைக்கப்படும் 'imitation game'-ஐ 1950-ஆம் ஆண்டுக் கட்டுரையில் முன்மொழிந்தவர் யார்?", opts: ["Alan Turing","John McCarthy","Marvin Minsky","Geoffrey Hinton"], ans: 0, exp: "Alan Turing described the imitation game in 'Computing Machinery and Intelligence' (1950): a machine passes if a person cannot reliably tell its answers from a human's." },
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-science-breakthrough-2026", q: "The term 'artificial intelligence' was coined for a 1956 summer workshop held at:", qTa: "'செயற்கை நுண்ணறிவு' என்ற சொல் 1956-ல் நடந்த கோடைகாலப் பயிலரங்குக்காக உருவாக்கப்பட்டது. அது எங்கு நடந்தது?", opts: ["Dartmouth College","MIT","Stanford University","University of Cambridge"], ans: 0, exp: "John McCarthy and colleagues proposed the Dartmouth Summer Research Project on Artificial Intelligence (1956). It is usually called the founding event of AI as a field." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-science-breakthrough-2026", q: "In 1997, IBM's computer Deep Blue defeated which world chess champion?", qTa: "1997-ல் IBM-இன் டீப் ப்ளூ கணினி எந்த உலக சதுரங்க சாம்பியனைத் தோற்கடித்தது?", opts: ["Viswanathan Anand","Garry Kasparov","Magnus Carlsen","Anatoly Karpov"], ans: 1, exp: "Deep Blue beat Garry Kasparov in a six-game match in May 1997, the first time a computer beat a reigning world champion in a match." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-science-breakthrough-2026", q: "AlphaGo, the program that defeated Go champion Lee Sedol in 2016, was developed by:", qTa: "2016-ல் 'கோ' சாம்பியன் லீ செடோலைத் தோற்கடித்த AlphaGo நிரலை உருவாக்கியது எது?", opts: ["IBM","OpenAI","DeepMind","Microsoft"], ans: 2, exp: "AlphaGo was built by DeepMind (owned by Google). It beat Lee Sedol 4–1 in Seoul in March 2016." },
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-agentic-workflows-2026", q: "Consider the following statements:\n1. Machine learning is a branch of AI in which systems learn patterns from data instead of following only hand-written rules.\n2. A large language model is trained on large amounts of text to predict the next word or token.\n3. Generative AI can only produce text, not images or audio.\nWhich of the statements given above are correct?", qTa: "கீழ்க்கண்ட கூற்றுகளைக் கவனிக்கவும்:\n1. இயந்திரக் கற்றல் என்பது AI-இன் ஒரு பிரிவு; இதில் அமைப்புகள் கையால் எழுதிய விதிகளை மட்டும் பின்பற்றாமல் தரவிலிருந்து வடிவங்களைக் கற்கின்றன.\n2. பெரிய மொழி மாதிரி, அடுத்த சொல்லை (டோக்கனை) ஊகிக்க பெரும் அளவு உரையில் பயிற்றுவிக்கப்படுகிறது.\n3. உருவாக்கும் AI உரையை மட்டுமே உருவாக்கும்; படங்கள் அல்லது ஒலியை உருவாக்காது.\nஇவற்றில் சரியானவை எவை?", opts: ["1 and 2 only","2 and 3 only","1 and 3 only","1, 2 and 3"], ans: 0, exp: "Statements 1 and 2 are correct. Statement 3 is wrong: generative AI also makes images, audio, video and code." },
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-agentic-workflows-2026", q: "In the name GPT, used for several AI language models, what does 'T' stand for?", qTa: "பல AI மொழி மாதிரிகளுக்குப் பயன்படும் GPT என்ற பெயரில் 'T' எதைக் குறிக்கிறது?", opts: ["Technology","Transformer","Training","Translation"], ans: 1, exp: "GPT means Generative Pre-trained Transformer. The transformer is a neural-network design introduced by Google researchers in 2017 in the paper 'Attention Is All You Need'." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-agentic-workflows-2026", q: "In computing and AI, NLP stands for:", qTa: "கணினி மற்றும் AI துறையில் NLP என்பதன் விரிவாக்கம்:", opts: ["Natural Language Processing","Neural Learning Program","Network Layer Protocol","New Logic Processing"], ans: 0, exp: "Natural Language Processing is the part of AI that deals with understanding and producing human language, as in chatbots, translation and voice assistants." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-agentic-workflows-2026", q: "Who coined the term 'artificial intelligence' and is often called the father of AI?", qTa: "'செயற்கை நுண்ணறிவு' என்ற சொல்லை உருவாக்கியவரும், AI-இன் தந்தை என அழைக்கப்படுபவரும் யார்?", opts: ["Charles Babbage","Alan Turing","John McCarthy","Tim Berners-Lee"], ans: 2, exp: "John McCarthy used the term in the 1955 proposal for the 1956 Dartmouth workshop. Babbage designed early mechanical computers; Berners-Lee invented the World Wide Web." },
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-turboquant-infra-2026", q: "Consider the following statements:\n1. GPUs are widely used to train AI models because they can perform many calculations in parallel.\n2. A model's 'context window' is the amount of text it can take into account at one time.\nWhich of the statements given above is/are correct?", qTa: "கீழ்க்கண்ட கூற்றுகளைக் கவனிக்கவும்:\n1. பல கணக்கீடுகளை ஒரே நேரத்தில் செய்ய முடிவதால் AI மாதிரிகளைப் பயிற்றுவிக்க GPU-கள் பரவலாகப் பயன்படுகின்றன.\n2. ஒரு மாதிரியின் 'சூழல் சாளரம்' என்பது அது ஒரே நேரத்தில் கணக்கில் எடுக்கக்கூடிய உரையின் அளவு.\nஇவற்றில் சரியானது / சரியானவை எது / எவை?", opts: ["1 only","2 only","Both 1 and 2","Neither 1 nor 2"], ans: 2, exp: "Both are correct. GPUs (Graphics Processing Units) run thousands of simple operations at once, which suits the matrix maths inside neural networks." },
    { track:"upsc", level: "topic", topic: "GS-III · Science & Tech", story: "ai-turboquant-infra-2026", q: "The IndiaAI Mission, approved by the Union Cabinet in March 2024, is implemented under which ministry?", qTa: "2024 மார்ச்சில் மத்திய அமைச்சரவை ஒப்புதல் அளித்த IndiaAI இயக்கம் எந்த அமைச்சகத்தின் கீழ் செயல்படுத்தப்படுகிறது?", opts: ["Ministry of Science and Technology","Ministry of Electronics and Information Technology","Ministry of Education","Ministry of Skill Development and Entrepreneurship"], ans: 1, exp: "The IndiaAI Mission is run by MeitY through the IndiaAI Independent Business Division. Its parts include computing capacity, datasets, startups and skills." },
    { track:"tnpsc", level: "topic", topic: "Unit I · General Science", story: "ai-turboquant-infra-2026", q: "In computer memory, 1 gigabyte (GB) is traditionally equal to how many megabytes (MB)?", qTa: "கணினி நினைவகத்தில் 1 ஜிகாபைட் (GB) என்பது மரபாக எத்தனை மெகாபைட்டுகளுக்கு (MB) சமம்?", opts: ["100","512","1000","1024"], ans: 3, exp: "In the binary system used for computer memory, 1 GB = 1024 MB and 1 MB = 1024 KB. (Storage makers often use 1 GB = 1000 MB.)" },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-turboquant-infra-2026", q: "Which Government of India platform uses AI to translate between Indian languages?", qTa: "இந்திய மொழிகளுக்கு இடையே AI மூலம் மொழிபெயர்க்கும் இந்திய அரசின் தளம் எது?", opts: ["DigiLocker","Bhashini","UMANG","e-Sanjeevani"], ans: 1, exp: "Bhashini, under MeitY's National Language Translation Mission, offers AI translation and speech tools for Indian languages. DigiLocker stores documents, UMANG is a services app and e-Sanjeevani is telemedicine." },
    { track:"upsc", level: "topic", topic: "GS-III · Cyber Security", story: "ai-safety-regulation-2026", q: "The Digital Personal Data Protection Act, which sets rules for handling people's digital personal data in India, was enacted in:", qTa: "இந்தியாவில் மக்களின் டிஜிட்டல் தனிநபர் தரவைக் கையாள்வதற்கான விதிகளை வகுக்கும் டிஜிட்டல் தனிநபர் தரவுப் பாதுகாப்புச் சட்டம் எந்த ஆண்டு இயற்றப்பட்டது?", opts: ["2019","2021","2023","2025"], ans: 2, exp: "The DPDP Act was passed by Parliament in August 2023. It sets duties for those who process personal data and creates the Data Protection Board of India." },
    { track:"upsc", level: "topic", topic: "GS-III · Cyber Security", story: "ai-safety-regulation-2026", q: "Which body is India's national agency for responding to cyber security incidents?", qTa: "இணையப் பாதுகாப்புச் சம்பவங்களுக்குப் பதிலளிக்கும் இந்தியாவின் தேசிய அமைப்பு எது?", opts: ["CERT-In","NIC","C-DAC","TRAI"], ans: 0, exp: "CERT-In (Indian Computer Emergency Response Team), under MeitY, is the national agency named in Section 70B of the IT Act, 2000. NIC runs government IT services, C-DAC builds supercomputers and TRAI regulates telecom." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-safety-regulation-2026", q: "What is the national helpline number for reporting cyber financial fraud in India?", qTa: "இந்தியாவில் இணைய நிதி மோசடியைப் புகாரளிக்கும் தேசிய உதவி எண் எது?", opts: ["100","112","1098","1930"], ans: 3, exp: "Call 1930 or report on cybercrime.gov.in, as fast as possible. 112 is the emergency number and 1098 is Childline." },
    { track:"tnpsc", level: "topic", topic: "Unit II · Current Events", story: "ai-safety-regulation-2026", q: "In which year was India's Information Technology Act passed?", qTa: "இந்தியாவின் தகவல் தொழில்நுட்பச் சட்டம் எந்த ஆண்டு இயற்றப்பட்டது?", opts: ["1996","2000","2005","2008"], ans: 1, exp: "The IT Act, 2000 gave legal recognition to electronic records and dealt with cyber crimes. It was significantly amended in 2008." },
    /* AI & Tech Lab Computer Science corner (ai-tech-lab.html, js/tech-lab.js). Keep new questions at the end. */
    {"track":"entrance","level":"topic","topic":"Computer Science · Number systems","lab":"cs","q":"The binary number 1010 is equal to which decimal number?","opts":["8","10","12","5"],"ans":1,"exp":"1010 = 1×8 + 0×4 + 1×2 + 0×1 = 10."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Number systems","lab":"cs","q":"The decimal number 25 in binary is:","opts":["11001","10101","11010","10011"],"ans":0,"exp":"25 = 16 + 8 + 1 = 11001."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Number systems","lab":"cs","q":"How many bits make one byte?","opts":["4","8","16","32"],"ans":1,"exp":"1 byte = 8 bits; 4 bits are called a nibble."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Number systems","lab":"cs","q":"Hexadecimal uses base:","opts":["2","8","10","16"],"ans":3,"exp":"Hexadecimal uses 16 symbols: 0–9 and A–F."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Logic gates","lab":"cs","q":"Which logic gate gives output 1 only when all its inputs are 1?","opts":["OR","AND","NOT","XOR"],"ans":1,"exp":"AND outputs 1 only if every input is 1."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Logic gates","lab":"cs","q":"Which two gates are called universal gates?","opts":["AND and OR","NAND and NOR","XOR and XNOR","NOT and AND"],"ans":1,"exp":"Any logic circuit can be built using only NAND gates, or only NOR gates."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Logic gates","lab":"cs","q":"An XOR gate with inputs 1 and 1 gives:","opts":["0","1","2","Undefined"],"ans":0,"exp":"XOR outputs 1 only when the inputs are different."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Computer basics","lab":"cs","q":"Which memory loses its contents when power is switched off?","opts":["ROM","RAM","Hard disk","Flash drive"],"ans":1,"exp":"RAM is volatile. ROM, hard disks and flash storage keep data without power."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Computer basics","lab":"cs","q":"The full form of CPU is:","opts":["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing Unit"],"ans":0,"exp":"The CPU is the main processor that carries out instructions."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Computer basics","lab":"cs","q":"Which of these is an operating system?","opts":["Google Chrome","Linux","MS Word","Python"],"ans":1,"exp":"Linux is an operating system. Chrome is a browser, Word an application, Python a programming language."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Computer basics","lab":"cs","q":"1 kilobyte (KB) is traditionally equal to:","opts":["1000 bytes","1024 bytes","1024 bits","100 bytes"],"ans":1,"exp":"In the binary count used for memory, 1 KB = 1024 bytes."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Python","lab":"cs","q":"What is the output of print(type(3.0)) in Python?","opts":["<class 'int'>","<class 'float'>","<class 'str'>","<class 'double'>"],"ans":1,"exp":"3.0 has a decimal point, so it is a float."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Python","lab":"cs","q":"Which of these is a valid Python variable name?","opts":["2marks","total-marks","total_marks","class"],"ans":2,"exp":"Names can't start with a digit, can't contain '-', and can't be keywords like class."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Python","lab":"cs","q":"In Python, which data type is immutable (cannot be changed after creation)?","opts":["list","dictionary","tuple","set"],"ans":2,"exp":"Tuples cannot be changed after they are made. Lists, dictionaries and sets can."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Python","lab":"cs","q":"What does len(\"India\") return?","opts":["4","5","6","Error"],"ans":1,"exp":"\"India\" has 5 characters."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Internet","lab":"cs","q":"HTTP stands for:","opts":["HyperText Transfer Protocol","High Transfer Text Protocol","HyperText Transmission Program","Host Transfer Text Protocol"],"ans":0,"exp":"HTTP is the protocol browsers use to fetch web pages. HTTPS is its secure, encrypted version."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Internet","lab":"cs","q":"Which device connects different networks and directs data between them?","opts":["Monitor","Router","Keyboard","Printer"],"ans":1,"exp":"A router forwards data packets between networks, such as your home Wi-Fi and the internet."},
    {"track":"entrance","level":"topic","topic":"Computer Science · Internet","lab":"cs","q":"Who invented the World Wide Web?","opts":["Bill Gates","Tim Berners-Lee","Charles Babbage","Vint Cerf"],"ans":1,"exp":"Tim Berners-Lee proposed the web at CERN in 1989. Vint Cerf co-designed TCP/IP."},
    /* Science tab labs: Physics, Chemistry, Biology (js/science-lab.js). Keep new questions at the end. */
    {"track":"entrance","level":"topic","topic":"Physics · Forces","lab":"sci","sci":"physics","q":"What is the SI unit of force?","opts":["Joule","Newton","Watt","Pascal"],"ans":1,"exp":"Force is measured in newtons (N). 1 N = 1 kg·m/s²."},
    {"track":"entrance","level":"topic","topic":"Physics · Electricity","lab":"sci","sci":"physics","q":"A 12 V battery is connected to a 4 Ω resistor. What current flows?","opts":["48 A","0.33 A","3 A","16 A"],"ans":2,"exp":"Ohm's law: I = V / R = 12 / 4 = 3 A."},
    {"track":"entrance","level":"topic","topic":"Physics · Light","lab":"sci","sci":"physics","q":"When white light passes through a glass prism, which colour bends the most?","opts":["Red","Yellow","Green","Violet"],"ans":3,"exp":"Violet has the shortest wavelength, so glass slows and bends it the most. Red bends the least."},
    {"track":"entrance","level":"topic","topic":"Physics · Oscillations","lab":"sci","sci":"physics","q":"If the mass of a simple pendulum's bob is doubled, its time period:","opts":["Doubles","Halves","Stays the same","Becomes four times"],"ans":2,"exp":"T = 2π√(L/g). The time period depends on length and gravity, not on the bob's mass."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"physics","q":"Sound cannot travel through:","opts":["Water","Steel","Air","Vacuum"],"ans":3,"exp":"Sound needs a medium (solid, liquid or gas) to travel. A vacuum has no particles to carry it."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"physics","q":"The image formed by a plane mirror is:","opts":["Real and inverted","Virtual and erect","Real and erect","Virtual and inverted"],"ans":1,"exp":"A plane mirror forms a virtual, erect image of the same size, as far behind the mirror as the object is in front."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"physics","q":"The acceleration due to gravity near the Earth's surface is about:","opts":["9.8 m/s²","98 m/s²","1.6 m/s²","3 × 10⁸ m/s²"],"ans":0,"exp":"g ≈ 9.8 m/s² on Earth. On the Moon it is about 1.6 m/s²."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"physics","q":"The sky appears blue mainly because of:","opts":["Reflection of light from oceans","Scattering of light by air molecules","Refraction of light by clouds","Absorption of red light by ozone"],"ans":1,"exp":"Air molecules scatter short-wavelength blue light much more than red light (Rayleigh scattering)."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"physics","q":"One 'unit' of electricity on a power bill (1 kilowatt-hour) is equal to:","opts":["1000 J","3600 J","3.6 × 10⁶ J","3.6 × 10⁹ J"],"ans":2,"exp":"1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ joules."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"physics","q":"The upward motion of a rocket is best explained by:","opts":["Newton's first law","Newton's third law","Archimedes' principle","Bernoulli's principle"],"ans":1,"exp":"The rocket pushes hot gases down; the gases push the rocket up with an equal and opposite force (Newton's third law)."},
    {"track":"entrance","level":"topic","topic":"Chemistry · Atomic structure","lab":"sci","sci":"chemistry","q":"The atomic number of an element is equal to the number of:","opts":["Neutrons","Protons","Protons + neutrons","Molecules"],"ans":1,"exp":"Atomic number (Z) = number of protons. In a neutral atom it also equals the number of electrons."},
    {"track":"entrance","level":"topic","topic":"Chemistry · Acids and bases","lab":"sci","sci":"chemistry","q":"The pH of pure water at 25 °C is:","opts":["0","5","7","14"],"ans":2,"exp":"Pure water is neutral, pH 7. Below 7 is acidic, above 7 is basic."},
    {"track":"entrance","level":"topic","topic":"Chemistry · Chemical equations","lab":"sci","sci":"chemistry","q":"To balance H₂ + O₂ → H₂O, the coefficients should be:","opts":["1, 1, 1","2, 1, 2","1, 2, 2","2, 2, 1"],"ans":1,"exp":"2H₂ + O₂ → 2H₂O gives 4 hydrogen and 2 oxygen atoms on each side."},
    {"track":"entrance","level":"topic","topic":"Chemistry · Atomic structure","lab":"sci","sci":"chemistry","q":"The electronic configuration of sodium (atomic number 11) is:","opts":["2, 9","2, 8, 1","8, 2, 1","2, 7, 2"],"ans":1,"exp":"Shells fill 2, then 8, then the rest: sodium is 2, 8, 1, with one outer electron."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"chemistry","q":"The chemical formula of baking soda is:","opts":["Na₂CO₃","NaCl","NaHCO₃","NaOH"],"ans":2,"exp":"Baking soda is sodium hydrogen carbonate, NaHCO₃. Washing soda is Na₂CO₃·10H₂O."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"chemistry","q":"Brass is an alloy of:","opts":["Copper and tin","Copper and zinc","Iron and carbon","Lead and tin"],"ans":1,"exp":"Brass = copper + zinc. Bronze = copper + tin."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"chemistry","q":"Bauxite is the main ore of:","opts":["Iron","Copper","Aluminium","Zinc"],"ans":2,"exp":"Aluminium is extracted from bauxite. Haematite is an iron ore."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"chemistry","q":"Plaster of Paris is obtained by heating:","opts":["Limestone","Gypsum","Bauxite","Common salt"],"ans":1,"exp":"Heating gypsum (CaSO₄·2H₂O) to about 373 K gives plaster of Paris (CaSO₄·½H₂O)."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"chemistry","q":"The most abundant gas in the Earth's atmosphere is:","opts":["Oxygen","Carbon dioxide","Argon","Nitrogen"],"ans":3,"exp":"Dry air is about 78% nitrogen and 21% oxygen."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"chemistry","q":"Stainless steel resists rusting mainly because it contains:","opts":["Chromium","Copper","Lead","Sulphur"],"ans":0,"exp":"Chromium forms a thin protective oxide layer on the surface. Stainless steel usually also contains nickel."},
    {"track":"entrance","level":"topic","topic":"Biology · Cell","lab":"sci","sci":"biology","q":"Which organelle is called the 'powerhouse of the cell'?","opts":["Nucleus","Ribosome","Mitochondrion","Golgi body"],"ans":2,"exp":"Mitochondria release energy from food as ATP during cellular respiration."},
    {"track":"entrance","level":"topic","topic":"Biology · Cell","lab":"sci","sci":"biology","q":"Photosynthesis takes place in the:","opts":["Mitochondria","Chloroplasts","Nucleus","Vacuole"],"ans":1,"exp":"Chloroplasts contain chlorophyll, which captures light energy to make food."},
    {"track":"entrance","level":"topic","topic":"Biology · Genetics","lab":"sci","sci":"biology","q":"In Mendel's cross of two hybrid tall pea plants (Tt × Tt), the ratio of tall to dwarf plants is:","opts":["1 : 1","2 : 1","3 : 1","9 : 3 : 3 : 1"],"ans":2,"exp":"TT, Tt, Tt are tall and tt is dwarf, so tall : dwarf = 3 : 1."},
    {"track":"entrance","level":"topic","topic":"Biology · Cell","lab":"sci","sci":"biology","q":"The plant cell wall is made mainly of:","opts":["Cellulose","Chitin","Protein","Starch"],"ans":0,"exp":"Plant cell walls are made mostly of cellulose. Fungal cell walls contain chitin."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"biology","q":"Deficiency of vitamin C causes:","opts":["Rickets","Scurvy","Beriberi","Night blindness"],"ans":1,"exp":"Vitamin C deficiency causes scurvy (bleeding gums). Rickets is from vitamin D deficiency."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"biology","q":"How many bones are there in an adult human body?","opts":["206","212","300","186"],"ans":0,"exp":"An adult has 206 bones. A newborn has about 300, and some fuse as the body grows."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"biology","q":"The largest gland in the human body is the:","opts":["Pancreas","Thyroid","Liver","Pituitary"],"ans":2,"exp":"The liver is the largest gland. The skin is the largest organ."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"biology","q":"In a DNA molecule, adenine (A) always pairs with:","opts":["Guanine","Cytosine","Uracil","Thymine"],"ans":3,"exp":"In DNA, A pairs with T and G pairs with C. In RNA, uracil replaces thymine."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"biology","q":"Oxygen-rich blood is pumped to the whole body by the heart's:","opts":["Right atrium","Right ventricle","Left atrium","Left ventricle"],"ans":3,"exp":"The left ventricle has the thickest wall and pumps oxygen-rich blood into the aorta."},
    {"track":"upsc","level":"topic","topic":"Prelims · General Science","lab":"sci","sci":"biology","q":"Roughly how much energy passes from one level of a food chain to the next?","opts":["About 1%","About 10%","About 50%","About 90%"],"ans":1,"exp":"By the 10% law (Lindeman), only about a tenth of the energy reaches the next level; the rest is lost, mostly as heat."},
    /* Science tab: Space (js/science-lab.js) */
    {"track":"entrance","level":"topic","topic":"Space · The Moon","lab":"sci","sci":"space","q":"The phases of the Moon happen because:","opts":["The Earth's shadow falls on the Moon","We see different amounts of the Moon's sunlit half","Clouds cover parts of the Moon","The Moon changes its shape"],"ans":1,"exp":"The Sun always lights half of the Moon. As it goes round the Earth, we see more or less of that lit half. The Earth's shadow causes only lunar eclipses."},
    {"track":"entrance","level":"topic","topic":"Space · Gravitation","lab":"sci","sci":"space","q":"Escape velocity from the Earth's surface is about:","opts":["7.8 km/s","11.2 km/s","3.1 km/s","30 km/s"],"ans":1,"exp":"About 11.2 km/s is needed to break free of the Earth's gravity. About 7.8 km/s sideways is enough to stay in low orbit."},
    {"track":"entrance","level":"topic","topic":"Space · Satellites","lab":"sci","sci":"space","q":"A geostationary satellite orbits about how high above the equator?","opts":["400 km","2,000 km","20,200 km","35,786 km"],"ans":3,"exp":"At about 35,786 km, one orbit takes as long as one turn of the Earth, so the satellite stays above the same spot."},
    {"track":"entrance","level":"topic","topic":"Space · Planets","lab":"sci","sci":"space","q":"Which planet is the hottest?","opts":["Mercury, the closest to the Sun","Venus","Mars","Jupiter"],"ans":1,"exp":"Venus, at about 465 °C. Its thick carbon dioxide atmosphere traps heat (a runaway greenhouse effect), making it hotter than Mercury."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"space","q":"India's first satellite, Aryabhata, was launched in:","opts":["1969","1975","1980","1984"],"ans":1,"exp":"Aryabhata was launched on 19 April 1975 by a Soviet rocket. ISRO itself was founded in 1969."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"space","q":"The ISRO Propulsion Complex, where rocket engines are tested, is at:","opts":["Sriharikota","Thumba","Mahendragiri","Bengaluru"],"ans":2,"exp":"The ISRO Propulsion Complex is at Mahendragiri in Tirunelveli district, Tamil Nadu. Sriharikota is the launch site."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · General Science","lab":"sci","sci":"space","q":"A light-year is a unit of:","opts":["Time","Distance","Speed","Brightness"],"ans":1,"exp":"It is the distance light travels in one year, about 9.46 trillion km."},
    {"track":"upsc","level":"topic","topic":"Prelims · Science & Technology","lab":"sci","sci":"space","q":"Aditya-L1 observes the Sun from near the L1 Lagrange point. Roughly how far is L1 from the Earth?","opts":["3.84 lakh km","15 lakh km","1.5 crore km","15 crore km"],"ans":1,"exp":"L1 is about 1.5 million (15 lakh) km from the Earth towards the Sun, about 1% of the Earth–Sun distance. The Moon is 3.84 lakh km away."},
    {"track":"upsc","level":"topic","topic":"Prelims · Science & Technology","lab":"sci","sci":"space","q":"Why don't eclipses happen at every new moon and full moon?","opts":["The Moon's orbit is tilted about 5° to the Earth's orbit","The Moon has no fixed orbit","The Sun is too far away","The Earth's atmosphere blocks them"],"ans":0,"exp":"Because of the tilt, the Moon usually passes just above or below the line joining the Sun and the Earth, so its shadow, or the Earth's, misses."},
    {"track":"upsc","level":"topic","topic":"Prelims · Science & Technology","lab":"sci","sci":"space","q":"Sun-synchronous orbits are mainly used for:","opts":["Communication satellites that stay over one spot","Earth-observation satellites that pass over places at the same local time","Probes going to Mars","Navigation satellites only"],"ans":1,"exp":"Crossing each place at the same local time keeps the lighting similar, which makes photos easy to compare. India's Cartosat and Resourcesat use such orbits."},
    /* Climate page practice (climate.html, js/climate-lab.js). Keep new questions at the end. */
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"monsoon","q":"The south-west monsoon normally reaches the Kerala coast around:","opts":["1 May","1 June","1 July","15 August"],"ans":1,"exp":"IMD's normal onset date for Kerala is about 1 June (give or take about a week). It then covers the whole country by about 8 July."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"monsoon","q":"Why does the leeward (eastern) side of the Western Ghats get much less rain than the coast?","opts":["It is closer to the sea","Air sinks and warms after crossing the hills, so clouds dry up","The wind blows from the east there","It lies at a higher latitude"],"ans":1,"exp":"Moist air rises and rains on the windward slope. After crossing the crest it sinks and warms, so its relative humidity falls: that is the rain-shadow area (for example around Pune)."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Geography of India","lab":"climate","cl":"monsoon","q":"Tamil Nadu gets most of its yearly rain from:","opts":["The south-west monsoon (June–September)","The north-east monsoon (October–December)","Western disturbances in winter","Mango showers in April"],"ans":1,"exp":"The Western Ghats block much of the south-west monsoon, so Tamil Nadu's main rainy season is the north-east monsoon, from about October to December."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Geography of India","lab":"climate","cl":"monsoon","q":"Mawsynram, one of the wettest places on Earth, is in which state?","opts":["Assam","Meghalaya","Sikkim","Kerala"],"ans":1,"exp":"Mawsynram and Cherrapunji (Sohra) are on the southern slopes of the Khasi Hills in Meghalaya, where moist Bay of Bengal air is forced up steeply."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"monsoon","q":"The Inter-Tropical Convergence Zone (ITCZ) is best described as:","opts":["A belt of high pressure over the poles","A low-pressure belt near the equator where the trade winds meet","A cold ocean current","The boundary between the troposphere and stratosphere"],"ans":1,"exp":"The ITCZ is where the north-east and south-east trade winds meet and air rises. In summer it shifts north over the Indo-Gangetic plain as the monsoon trough."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Geography of India","lab":"climate","cl":"monsoon","q":"'Mango showers' are:","opts":["Winter rains in Punjab","Pre-monsoon showers in Kerala and Karnataka that help mangoes ripen","Cyclone rains in Odisha","Rains brought by the north-east monsoon"],"ans":1,"exp":"Mango showers are pre-monsoon thunderstorms in April–May along the Kerala and Karnataka coast. In Karnataka, similar showers are called cherry blossoms (for coffee)."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Geography of India","lab":"climate","cl":"monsoon","q":"The 'Loo' is:","opts":["A cold wind in Kashmir","A hot, dry wind over north India in May–June","A local name for a cyclone","A sea breeze in Chennai"],"ans":1,"exp":"The Loo is a hot, dry, dusty wind that blows from the west over the northern plains in the summer afternoons of May and June."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"cyclone","q":"In the North Indian Ocean, tropical cyclones spin:","opts":["Clockwise","Anticlockwise","Not at all","Clockwise in summer and anticlockwise in winter"],"ans":1,"exp":"The Coriolis effect turns winds to the right in the Northern Hemisphere, so air spiralling into a low turns anticlockwise. In the Southern Hemisphere cyclones spin clockwise."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"cyclone","q":"A tropical cyclone usually needs a sea-surface temperature of at least about:","opts":["16°C","20°C","26.5°C","35°C"],"ans":2,"exp":"Warm water of about 26.5°C or more, to a depth of about 50 m, supplies the heat and moisture that power the storm."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"cyclone","q":"Why are tropical cyclones rare right on the Equator?","opts":["The sea is too cold there","The Coriolis force is almost zero there","There is no moisture there","Winds are too strong there"],"ans":1,"exp":"The Coriolis force is nearly zero at the Equator, so the air cannot start spinning. Most cyclones form at least about 5° away from it."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Environment & ecology","lab":"climate","cl":"cyclone","q":"The calm, clear centre of a tropical cyclone is called the:","opts":["Eyewall","Eye","Rain band","Front"],"ans":1,"exp":"The eye is a calm area of sinking air. The strongest winds and heaviest rain are just around it, in the eyewall."},
    {"track":"upsc","level":"topic","topic":"GS-III · Environment","lab":"climate","cl":"cyclone","q":"During landfall, the biggest killer in coastal areas is usually:","opts":["Hail","Storm surge — sea water pushed onto land","Lightning","Snowfall"],"ans":1,"exp":"Strong winds pile sea water against the coast. This storm surge floods low-lying land and has caused the most deaths in past cyclones."},
    {"track":"upsc","level":"topic","topic":"GS-III · Environment","lab":"climate","cl":"greenhouse","q":"Which is the most abundant greenhouse gas in Earth's atmosphere?","opts":["Carbon dioxide","Methane","Water vapour","Nitrous oxide"],"ans":2,"exp":"Water vapour is the most abundant greenhouse gas, but its amount depends on temperature. CO₂ and other long-lived gases set the level that water vapour then amplifies."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Environment & ecology","lab":"climate","cl":"greenhouse","q":"Greenhouse gases trap heat mainly by absorbing:","opts":["Ultraviolet rays from the Sun","Infrared (heat) radiation given off by Earth's surface","Visible light","X-rays"],"ans":1,"exp":"Sunlight warms the ground; the ground gives off infrared. Greenhouse gases absorb this infrared and send part of it back down, keeping the surface warmer."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Environment & ecology","lab":"climate","cl":"greenhouse","q":"Albedo means:","opts":["The heat stored in the ocean","The fraction of sunlight a surface reflects","The amount of CO₂ in the air","The height of the troposphere"],"ans":1,"exp":"Albedo is reflectivity. Fresh snow and ice reflect most sunlight (high albedo); oceans and forests absorb most of it (low albedo)."},
    {"track":"upsc","level":"topic","topic":"GS-III · Environment","lab":"climate","cl":"greenhouse","q":"The Paris Agreement (2015) aims to hold global warming to:","opts":["Below 4°C","Well below 2°C, and pursue 1.5°C, above pre-industrial levels","Exactly 3°C","Zero warming by 2030"],"ans":1,"exp":"Article 2 of the Paris Agreement: well below 2°C above pre-industrial levels, while pursuing efforts to limit warming to 1.5°C."},
    {"track":"upsc","level":"topic","topic":"GS-III · Environment","lab":"climate","cl":"greenhouse","q":"India announced its target year for net-zero emissions at COP26 (Glasgow, 2021) as:","opts":["2040","2050","2060","2070"],"ans":3,"exp":"At COP26 India announced the 'Panchamrit' goals, including net zero by 2070."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Environment & ecology","lab":"climate","cl":"greenhouse","q":"The ozone layer, which absorbs harmful UV rays, lies mainly in the:","opts":["Troposphere","Stratosphere","Mesosphere","Thermosphere"],"ans":1,"exp":"Most ozone is in the stratosphere, roughly 15–35 km up. Weather happens below it, in the troposphere."},
    {"track":"upsc","level":"topic","topic":"GS-I · Geography (climate)","lab":"climate","cl":"india","q":"El Niño refers to:","opts":["Unusual cooling of the eastern Pacific","Unusual warming of the central and eastern Pacific Ocean","A cold wind over the Himalayas","Heavy snowfall in Kashmir"],"ans":1,"exp":"During El Niño the central and eastern tropical Pacific becomes warmer than usual. It is often (not always) linked with a weaker Indian monsoon."},
    {"track":"tnpsc","level":"topic","topic":"Unit I · Geography of India","lab":"climate","cl":"india","q":"The India Meteorological Department (IMD) was set up in:","opts":["1857","1875","1947","1975"],"ans":1,"exp":"IMD was established in 1875. It works under the Ministry of Earth Sciences."}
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
