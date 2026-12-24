/* ==========================================================================
   Daily Dose — Syllabus lists for the Syllabus Tracker (js/syllabus-data.js)
   Topic headings follow the official syllabus documents:
     UPSC  — Civil Services Examination notice (Prelims GS I, CSAT, Mains GS I–IV)
     TNPSC — General Studies units for Group 1, 2, 2A and 4, and General Tamil
     NTA / NMC — JEE Main and NEET (UG) syllabus units, CUET (UG) General Test
   A topic's saved progress is keyed by its group id and position, so add new
   topics at the END of a list and never reorder or delete one in the middle.
   ========================================================================== */

window.DD_SYLLABUS = {
  upsc: {
    source: "Based on the official UPSC Civil Services syllabus. Check each year's notice on upsc.gov.in.",
    link: "https://upsc.gov.in",
    groups: [
      {
        id: "pre1",
        name: "Prelims · General Studies Paper I",
        topics: [
          "Current events of national and international importance",
          "History of India",
          "Indian National Movement",
          "Indian Geography — physical, social, economic",
          "World Geography — physical, social, economic",
          "Indian Polity and Governance — Constitution, political system, Panchayati Raj",
          "Public policy and rights issues",
          "Economic and social development — sustainable development, poverty, inclusion, demographics",
          "Social sector initiatives",
          "Environmental ecology, biodiversity and climate change",
          "General Science"
        ]
      },
      {
        id: "csat",
        name: "Prelims · CSAT (Paper II, qualifying)",
        topics: [
          "Comprehension",
          "Interpersonal skills, including communication skills",
          "Logical reasoning and analytical ability",
          "Decision making and problem solving",
          "General mental ability",
          "Basic numeracy (Class X level)",
          "Data interpretation — charts, graphs, tables (Class X level)"
        ]
      },
      {
        id: "gs1",
        name: "Mains GS-I · Heritage, History, Society, Geography",
        topics: [
          "Indian culture — art forms, literature and architecture, ancient to modern",
          "Modern Indian history — mid-18th century to the present",
          "The Freedom Struggle — stages, contributors and contributions",
          "Post-independence consolidation and reorganisation",
          "World history — industrial revolution, world wars, colonisation, decolonisation",
          "Political philosophies — communism, capitalism, socialism",
          "Salient features of Indian society and its diversity",
          "Role of women, population, poverty and urbanisation",
          "Effects of globalisation on Indian society",
          "Social empowerment, communalism, regionalism and secularism",
          "Salient features of world physical geography",
          "Distribution of key natural resources and location of industries",
          "Geophysical phenomena — earthquakes, tsunami, volcanoes, cyclones"
        ]
      },
      {
        id: "gs2",
        name: "Mains GS-II · Polity, Governance, Social Justice, IR",
        topics: [
          "Constitution — evolution, features, amendments, basic structure",
          "Union and States — federal structure and devolution to local levels",
          "Separation of powers and dispute redressal",
          "Comparing India's constitutional scheme with other countries",
          "Parliament and State Legislatures",
          "Executive and Judiciary; pressure groups",
          "Representation of People's Act",
          "Constitutional posts and bodies",
          "Statutory, regulatory and quasi-judicial bodies",
          "Government policies and interventions",
          "Development processes — NGOs, SHGs and civil society",
          "Welfare schemes for vulnerable sections",
          "Health, education and human resources",
          "Poverty and hunger",
          "Governance — transparency, accountability, e-governance, citizens' charters",
          "Role of civil services in a democracy",
          "India and its neighbourhood",
          "Bilateral, regional and global groupings",
          "Effect of other countries' policies on India; Indian diaspora",
          "Important international institutions and agencies"
        ]
      },
      {
        id: "gs3",
        name: "Mains GS-III · Economy, Agriculture, S&T, Environment, Security",
        topics: [
          "Indian economy — planning, resources, growth, development, employment",
          "Inclusive growth",
          "Government budgeting",
          "Major crops, cropping patterns, irrigation and farm marketing",
          "Farm subsidies, MSP, PDS, buffer stocks and food security",
          "Food processing industries",
          "Land reforms",
          "Effects of liberalisation; changes in industrial policy",
          "Infrastructure — energy, ports, roads, airports, railways",
          "Investment models",
          "Science and technology — developments and everyday applications",
          "Achievements of Indians in S&T; indigenisation of technology",
          "IT, space, computers, robotics, nano-technology, bio-technology and IPR",
          "Conservation, environmental pollution and degradation, EIA",
          "Disaster and disaster management",
          "Development and the spread of extremism",
          "Internal security — role of external state and non-state actors",
          "Communication networks, social media, cyber security, money-laundering",
          "Border areas; organised crime and terrorism",
          "Security forces and agencies and their mandate"
        ]
      },
      {
        id: "gs4",
        name: "Mains GS-IV · Ethics, Integrity and Aptitude",
        topics: [
          "Ethics and human interface",
          "Attitude",
          "Aptitude and foundational values for civil service",
          "Emotional intelligence",
          "Moral thinkers and philosophers of India and the world",
          "Public / civil service values and ethics in public administration",
          "Probity in governance",
          "Case studies"
        ]
      }
    ]
  },

  tnpsc: {
    source: "Based on the TNPSC General Studies syllabus for Group 1, 2, 2A and 4. Each group's notice on tnpsc.gov.in lists exactly which units it covers.",
    link: "https://www.tnpsc.gov.in",
    groups: [
      {
        id: "u1",
        name: "Unit I · General Science",
        ta: "அலகு I · பொது அறிவியல்",
        topics: [
          "Scientific knowledge and scientific temper",
          "Nature of the universe and general scientific laws",
          "Mechanics, properties of matter, force, motion and energy",
          "Electricity, magnetism, light, sound and heat",
          "Elements and compounds; acids, bases and salts",
          "Petroleum products, fertilisers and pesticides",
          "Life science — classification of living organisms, evolution, genetics",
          "Physiology, nutrition, health and hygiene, human diseases",
          "Environment and ecology"
        ]
      },
      {
        id: "u2",
        name: "Unit II · Current Events",
        ta: "அலகு II · நடப்பு நிகழ்வுகள்",
        topics: [
          "Latest diary of events — national and international",
          "National symbols and profiles of states",
          "Eminent persons and places in the news",
          "Welfare schemes and public awareness",
          "Geographical landmarks in the news",
          "Current socio-economic issues",
          "Latest inventions in science and technology",
          "Awards, books and authors, sports"
        ]
      },
      {
        id: "u3",
        name: "Unit III · Geography of India",
        ta: "அலகு III · இந்தியாவின் புவியியல்",
        topics: [
          "Location, physical features, monsoon, rainfall, weather and climate",
          "Water resources and rivers",
          "Soil, minerals and natural resources",
          "Forest and wildlife",
          "Agricultural pattern",
          "Transport and communication",
          "Population density and distribution in Tamil Nadu and India",
          "Calamities, disaster management, environment and climate change"
        ]
      },
      {
        id: "u4",
        name: "Unit IV · History and Culture of India",
        ta: "அலகு IV · இந்தியாவின் வரலாறும் பண்பாடும்",
        topics: [
          "Indus Valley Civilisation",
          "Guptas, Delhi Sultans, Mughals and Marathas",
          "South Indian history",
          "Characteristics of Indian culture",
          "Unity in diversity — race, language, custom",
          "India as a secular state"
        ]
      },
      {
        id: "u5",
        name: "Unit V · Indian Polity",
        ta: "அலகு V · இந்திய ஆட்சியியல்",
        topics: [
          "Constitution of India — preamble and salient features",
          "Union, states and union territories",
          "Citizenship, fundamental rights and fundamental duties",
          "Directive Principles of State Policy",
          "Union executive and legislature",
          "State executive and legislature",
          "Local governments and Panchayati Raj",
          "Spirit of federalism — centre–state relations",
          "Elections and the judiciary; rule of law",
          "Corruption in public life — Lokpal and Lokayukta",
          "Right to Information",
          "Empowerment of women; consumer protection; human rights"
        ]
      },
      {
        id: "u6",
        name: "Unit VI · Indian Economy",
        ta: "அலகு VI · இந்தியப் பொருளாதாரம்",
        topics: [
          "Nature of the Indian economy; five-year plans and NITI Aayog",
          "Sources of revenue; Reserve Bank of India; fiscal and monetary policy",
          "Finance Commission and GST",
          "Structure of the Indian economy and employment generation",
          "Land reforms and agriculture",
          "Science and technology in agriculture",
          "Industrial growth",
          "Rural welfare programmes",
          "Social problems — population, education, health, employment, poverty"
        ]
      },
      {
        id: "u7",
        name: "Unit VII · Indian National Movement",
        ta: "அலகு VII · இந்திய தேசிய இயக்கம்",
        topics: [
          "National renaissance",
          "Early uprisings against British rule",
          "Indian National Congress",
          "Leaders of the freedom movement — national and from Tamil Nadu",
          "Different modes of agitation",
          "Role of Tamil Nadu in the freedom struggle"
        ]
      },
      {
        id: "u8",
        name: "Unit VIII · History, Culture, Heritage and Socio-Political Movements in Tamil Nadu",
        ta: "அலகு VIII · தமிழ்நாட்டின் வரலாறு, பண்பாடு, மரபு, சமூக-அரசியல் இயக்கங்கள்",
        topics: [
          "History of Tamil society and archaeological discoveries",
          "Tamil literature from the Sangam age to contemporary times",
          "Thirukkural — significance, relevance and universality",
          "Social reform movements in Tamil Nadu",
          "Justice Party and the Self-Respect Movement",
          "Dravidian movement — principles of Thanthai Periyar and Perarignar Anna"
        ]
      },
      {
        id: "u9",
        name: "Unit IX · Development Administration in Tamil Nadu",
        ta: "அலகு IX · தமிழ்நாட்டில் வளர்ச்சி நிர்வாகம்",
        topics: [
          "Human development indicators in Tamil Nadu, compared with other states",
          "Social justice and social harmony; reservation policy",
          "Welfare schemes of Tamil Nadu",
          "Economic trends and achievements of Tamil Nadu",
          "Education and health systems in Tamil Nadu",
          "Geography of Tamil Nadu and its impact on economic growth",
          "E-governance in Tamil Nadu"
        ]
      },
      {
        id: "u10",
        name: "Unit X · Aptitude and Mental Ability",
        ta: "அலகு X · திறனறிவும் மனக்கணக்கு நுண்ணறிவும்",
        topics: [
          "Simplification and percentage",
          "HCF and LCM",
          "Ratio and proportion",
          "Simple and compound interest",
          "Area and volume",
          "Time and work",
          "Logical reasoning and puzzles",
          "Dice and visual reasoning",
          "Alpha-numeric reasoning and number series"
        ]
      },
      {
        id: "tamil",
        name: "General Tamil (Group 2, 2A and 4)",
        ta: "பொதுத் தமிழ்",
        topics: [
          "இலக்கணம் · Grammar",
          "இலக்கியம் · Literature",
          "தமிழ் அறிஞர்களும் தமிழ்த் தொண்டும் · Tamil scholars and their contributions"
        ]
      }
    ]
  },

  entrance: {
    source: "Based on the NTA JEE Main and NMC NEET (UG) syllabus units, and the CUET (UG) General Test. Check the current year's syllabus on nta.ac.in.",
    link: "https://www.nta.ac.in",
    groups: [
      {
        id: "phy",
        name: "Physics · JEE Main & NEET",
        topics: [
          "Units and measurements",
          "Kinematics",
          "Laws of motion",
          "Work, energy and power",
          "Rotational motion",
          "Gravitation",
          "Properties of solids and liquids",
          "Thermodynamics",
          "Kinetic theory of gases",
          "Oscillations and waves",
          "Electrostatics",
          "Current electricity",
          "Magnetic effects of current and magnetism",
          "Electromagnetic induction and alternating currents",
          "Electromagnetic waves",
          "Optics",
          "Dual nature of matter and radiation",
          "Atoms and nuclei",
          "Electronic devices",
          "Experimental skills"
        ]
      },
      {
        id: "chem",
        name: "Chemistry · JEE Main & NEET",
        topics: [
          "Some basic concepts in chemistry",
          "Atomic structure",
          "Chemical bonding and molecular structure",
          "Chemical thermodynamics",
          "Solutions",
          "Equilibrium",
          "Redox reactions and electrochemistry",
          "Chemical kinetics",
          "Classification of elements and periodicity in properties",
          "p-Block elements",
          "d- and f-Block elements",
          "Coordination compounds",
          "Purification and characterisation of organic compounds",
          "Some basic principles of organic chemistry",
          "Hydrocarbons",
          "Organic compounds containing halogens",
          "Organic compounds containing oxygen",
          "Organic compounds containing nitrogen",
          "Biomolecules",
          "Principles related to practical chemistry"
        ]
      },
      {
        id: "math",
        name: "Mathematics · JEE Main",
        topics: [
          "Sets, relations and functions",
          "Complex numbers and quadratic equations",
          "Matrices and determinants",
          "Permutations and combinations",
          "Binomial theorem and its simple applications",
          "Sequence and series",
          "Limit, continuity and differentiability",
          "Integral calculus",
          "Differential equations",
          "Coordinate geometry",
          "Three-dimensional geometry",
          "Vector algebra",
          "Statistics and probability",
          "Trigonometry"
        ]
      },
      {
        id: "bio",
        name: "Biology · NEET",
        topics: [
          "Diversity in the living world",
          "Structural organisation in animals and plants",
          "Cell structure and function",
          "Plant physiology",
          "Human physiology",
          "Reproduction",
          "Genetics and evolution",
          "Biology and human welfare",
          "Biotechnology and its applications",
          "Ecology and environment"
        ]
      },
      {
        id: "cuet",
        name: "CUET (UG) · General Test",
        topics: [
          "General knowledge and current affairs",
          "General mental ability",
          "Numerical ability",
          "Quantitative reasoning",
          "Logical and analytical reasoning"
        ]
      }
    ]
  }
};
