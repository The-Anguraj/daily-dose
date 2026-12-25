/* ==========================================================================
   Daily Dose — content for the 3D model (how-india-is-governed-3d.html)
   The offices themselves come from js/gov-tree-data.js. This file adds:
     ICON_OF  which icon each office shows (js/gov-3d-icons.js),
     VOTERS   the voters, drawn at the base of the model,
     LINKS    relationships drawn as arrows, each with its Article where the
              Constitution sets it. Every one restates what the office's own
              entry in js/gov-tree-data.js says ("chosen" and "answers").
     TOUR     the guided tour, FIND the "Find it" questions.
   Educational overview, not legal advice.
   ========================================================================== */
window.DD_GOV_3D = {
  ICON_OF: {
    constitution: "scroll-text",
    checks: "shield-check",
    courts: "scale",
    cag: "file-search",
    eci: "vote",
    union: "landmark",
    president: "stamp",
    parliament: "landmark",
    "lok-sabha": "users-round",
    "rajya-sabha": "map",
    "union-com": "users",
    pm: "user-round",
    "cabinet-ministers": "briefcase",
    "mos-ic": "briefcase",
    mos: "briefcase",
    "cabinet-secretary": "clipboard-list",
    "union-ministries": "building-2",
    "u-minister": "briefcase",
    "u-secretary": "clipboard-list",
    "u-as": "file-text",
    "u-js": "file-text",
    "u-director": "file-text",
    "u-us": "file-text",
    "u-so": "file-text",
    "u-offices": "building",
    state: "map",
    governor: "stamp",
    "state-legislature": "users-round",
    assembly: "users-round",
    council: "users",
    "state-com": "users",
    cm: "user-round",
    "state-cabinet": "briefcase",
    "state-mos": "briefcase",
    "chief-secretary": "clipboard-list",
    "state-admin": "building-2",
    "s-minister": "briefcase",
    "s-secretary": "clipboard-list",
    "s-hod": "id-card",
    "s-regional": "building",
    "s-field": "wrench",
    district: "map-pin",
    "div-commissioner": "map",
    dm: "clipboard-check",
    "district-officers": "stethoscope",
    sp: "shield",
    subdivision: "map",
    sdm: "clipboard-check",
    tehsildar: "file-text",
    bdo: "sprout",
    frontline: "heart-handshake",
    local: "house",
    rural: "trees",
    "gram-sabha": "users-round",
    "gram-panchayat": "house",
    sarpanch: "user-round",
    "panchayat-secretary": "clipboard-list",
    "block-panchayat": "building",
    "zilla-parishad": "building-2",
    urban: "building",
    "municipal-bodies": "building-2",
    mayor: "user-round",
    councillors: "users",
    "municipal-commissioner": "clipboard-list",
    "municipal-staff": "hard-hat",
    "local-commissions": "vote",
    voters: "vote"
  },

  /* The voters are not an office, so they are not in the tree data. */
  VOTERS: {
    id: "voters",
    parent: null,
    level: "people",
    kind: "citizens",
    title: "Voters (you)",
    aka: "citizens electors people voter you",
    short: "Citizens who elect the Lok Sabha, the Legislative Assemblies, panchayats and municipalities.",
    what: "Every citizen of India who is at least 18 years old and not otherwise disqualified can be registered as a voter (Article 326). Elections to the Lok Sabha and the State Legislative Assemblies are held on this basis of adult suffrage.",
    does: [
      "Elect the members of the Lok Sabha and of their State's Legislative Assembly.",
      "Elect the members of their panchayat or the councillor for their municipal ward.",
      "Take part in the Gram Sabha, where every registered voter of the village is a member."
    ],
    chosen: "Not chosen: every eligible citizen can register on the electoral roll.",
    answers: "Elected representatives answer to voters at the next election.",
    example: "At a general election, the voters of each Lok Sabha constituency elect one member of the Lok Sabha.",
    upsc: {
      pre: "Article 326: elections to the Lok Sabha and the Legislative Assemblies are on the basis of adult suffrage; the voting age is 18.",
      mains: "Electoral participation and accountability: how voters hold governments to account between and at elections.",
      syl: "gov"
    },
    src: [["coi", "Art. 326, 243(b)"], ["eci"]]
  },

  LENSES: {
    elects: { label: "Who elects whom", verb: "elect", key: "E" },
    appoints: { label: "Who appoints whom", verb: "appoints", key: "A" },
    answers: { label: "Who answers to whom", verb: "answers to", key: "R" }
  },

  /* from → to. For "answers", the arrow points from the office that answers to the one it answers to. */
  LINKS: [
    { id: "e-ls", type: "elects", from: "voters", to: "lok-sabha", text: "Voters elect the Lok Sabha directly", cite: "Article 81" },
    { id: "e-assembly", type: "elects", from: "voters", to: "assembly", text: "Voters elect the Legislative Assembly (MLAs) directly", cite: "Article 170" },
    { id: "e-gp", type: "elects", from: "voters", to: "gram-panchayat", text: "Voters elect the members of the Gram Panchayat", cite: "Article 243C" },
    { id: "e-bp", type: "elects", from: "voters", to: "block-panchayat", text: "Voters elect the members of the Panchayat Samiti, where it exists", cite: "Article 243C" },
    { id: "e-zp", type: "elects", from: "voters", to: "zilla-parishad", text: "Voters elect the members of the Zilla Parishad", cite: "Article 243C" },
    { id: "e-wards", type: "elects", from: "voters", to: "councillors", text: "Voters of each ward elect its councillor", cite: "Article 243R" },
    { id: "e-rs", type: "elects", from: "assembly", to: "rajya-sabha", text: "Elected MLAs elect the Rajya Sabha members from their State", cite: "Article 80(4)" },
    { id: "e-pres-mp", type: "elects", from: "parliament", to: "president", text: "Elected MPs vote in the electoral college that elects the President", cite: "Article 54" },
    { id: "e-pres-mla", type: "elects", from: "assembly", to: "president", text: "Elected MLAs also vote in the President's electoral college", cite: "Article 54" },

    { id: "a-pm", type: "appoints", from: "president", to: "pm", text: "The President appoints the Prime Minister", cite: "Article 75(1)" },
    { id: "a-ministers", type: "appoints", from: "president", to: "cabinet-ministers", text: "The President appoints the other ministers on the Prime Minister's advice", cite: "Article 75(1)" },
    { id: "a-governor", type: "appoints", from: "president", to: "governor", text: "The President appoints the Governor", cite: "Article 155" },
    { id: "a-judges", type: "appoints", from: "president", to: "courts", text: "The President appoints the judges of the Supreme Court and High Courts", cite: "Articles 124, 217" },
    { id: "a-cag", type: "appoints", from: "president", to: "cag", text: "The President appoints the CAG", cite: "Article 148" },
    { id: "a-eci", type: "appoints", from: "president", to: "eci", text: "The President appoints the Chief Election Commissioner and the Election Commissioners", cite: "Article 324" },
    { id: "a-cabsec", type: "appoints", from: "union-com", to: "cabinet-secretary", text: "The Union Government appoints the Cabinet Secretary", cite: "" },
    { id: "a-cm", type: "appoints", from: "governor", to: "cm", text: "The Governor appoints the Chief Minister", cite: "Article 164(1)" },
    { id: "a-sministers", type: "appoints", from: "governor", to: "state-cabinet", text: "The Governor appoints the other state ministers on the Chief Minister's advice", cite: "Article 164(1)" },
    { id: "a-sec", type: "appoints", from: "governor", to: "local-commissions", text: "The Governor appoints the State Election Commissioner", cite: "Article 243K" },
    { id: "a-cs", type: "appoints", from: "state-com", to: "chief-secretary", text: "The state government appoints the Chief Secretary", cite: "" },
    { id: "a-dm", type: "appoints", from: "state-com", to: "dm", text: "The state government posts the District Magistrate", cite: "" },
    { id: "a-sp", type: "appoints", from: "state-com", to: "sp", text: "The state government posts the Superintendent of Police", cite: "" },
    { id: "a-mc", type: "appoints", from: "state-com", to: "municipal-commissioner", text: "The state government appoints the Municipal Commissioner", cite: "" },

    { id: "r-com", type: "answers", from: "union-com", to: "lok-sabha", text: "The Union Council of Ministers is collectively responsible to the Lok Sabha", cite: "Article 75(3)" },
    { id: "r-scom", type: "answers", from: "state-com", to: "assembly", text: "The state Council of Ministers is collectively responsible to the Legislative Assembly", cite: "Article 164(2)" },
    { id: "r-ls", type: "answers", from: "lok-sabha", to: "voters", text: "Lok Sabha members answer to voters at the next election", cite: "" },
    { id: "r-assembly", type: "answers", from: "assembly", to: "voters", text: "MLAs answer to voters at the next election", cite: "" },
    { id: "r-wards", type: "answers", from: "councillors", to: "voters", text: "Councillors answer to the voters of their ward", cite: "" },
    { id: "r-gp", type: "answers", from: "gram-panchayat", to: "gram-sabha", text: "The Gram Panchayat answers to the Gram Sabha, as state law provides", cite: "" },
    { id: "r-cabsec", type: "answers", from: "cabinet-secretary", to: "pm", text: "The Cabinet Secretary answers to the Prime Minister and the Cabinet", cite: "" },
    { id: "r-usec", type: "answers", from: "u-secretary", to: "u-minister", text: "A ministry's Secretary answers to its minister", cite: "" },
    { id: "r-cs", type: "answers", from: "chief-secretary", to: "cm", text: "The Chief Secretary answers to the Chief Minister and the state Cabinet", cite: "" },
    { id: "r-dm", type: "answers", from: "dm", to: "state-com", text: "The District Magistrate answers to the state government", cite: "" },
    { id: "r-dm-eci", type: "answers", from: "dm", to: "eci", text: "The District Magistrate answers to the Election Commission for election work", cite: "" },
    { id: "r-dm-courts", type: "answers", from: "dm", to: "courts", text: "The courts can review the legality of the District Magistrate's orders", cite: "" },
    { id: "r-sp", type: "answers", from: "sp", to: "state-com", text: "The Superintendent of Police answers to senior police officers and the state government", cite: "" },
    { id: "r-sp-courts", type: "answers", from: "sp", to: "courts", text: "Police answer to the courts for investigations and arrests", cite: "" },
    { id: "r-mc", type: "answers", from: "municipal-commissioner", to: "municipal-bodies", text: "The Municipal Commissioner carries out the council's decisions and answers to it, as state law provides", cite: "" },
    { id: "r-cag", type: "answers", from: "cag", to: "parliament", text: "The CAG's reports on the Union's accounts are laid before Parliament", cite: "Article 151(1)" },
    { id: "r-cag-state", type: "answers", from: "cag", to: "state-legislature", text: "The CAG's reports on a State's accounts are laid before its Legislature", cite: "Article 151(2)" }
  ],

  TOUR: [
    {
      title: "Everything starts with the Constitution",
      text: "The gold pillar is the Constitution of India. It sets up every office in this model, divides powers between the Union and the States, and protects citizens' rights. Every level works under it.",
      ids: ["constitution"],
      view: "core"
    },
    {
      title: "Independent checks",
      text: "The ring around the pillar holds bodies the Constitution keeps independent of the government of the day: the Supreme Court and High Courts, the Comptroller and Auditor General (CAG), and the Election Commission of India (ECI).",
      ids: ["checks", "courts", "cag", "eci"],
      view: "core"
    },
    {
      title: "Union: Parliament makes national laws",
      text: "Parliament has two Houses. Voters elect the Lok Sabha directly; the elected members of the State Legislative Assemblies elect most of the Rajya Sabha. Parliament passes laws, approves the Union budget and questions the government.",
      ids: ["parliament", "lok-sabha", "rajya-sabha"],
      view: "union",
      links: ["e-rs"]
    },
    {
      title: "The President is the head; the Prime Minister leads the government",
      text: "The President is the constitutional head of the Union and appoints the Prime Minister. The Prime Minister leads the Council of Ministers, which runs the government and is collectively responsible to the Lok Sabha. The President acts on its advice (Article 74).",
      ids: ["president", "union-com", "pm"],
      view: "union",
      links: ["a-pm", "r-com"]
    },
    {
      title: "Ministries: ministers decide, civil servants carry out",
      text: "The tower is a typical ministry: a minister gives political direction, and the Secretary to the Government of India is its administrative head, with officers below. Exact titles and levels vary by ministry.",
      ids: ["union-ministries", "u-minister", "u-secretary"],
      view: "union",
      links: ["r-usec"]
    },
    {
      title: "State: the same pattern, closer to you",
      text: "The President appoints the Governor, the constitutional head of the State. The Governor appoints the Chief Minister, whose Council of Ministers answers to the Legislative Assembly. States make laws on subjects in the State List, such as police and public health.",
      ids: ["governor", "state-legislature", "state-com", "cm"],
      view: "state",
      links: ["a-cm", "r-scom"]
    },
    {
      title: "District: coordination on the ground",
      text: "The dashed floor works alongside rather than as one chain of command. The District Magistrate (Collector) leads district administration and coordinates programmes. The police work through their own chain under the Superintendent of Police; the District Magistrate is not their operational superior. Structure and titles vary by state.",
      ids: ["dm", "sp", "district-officers"],
      view: "district"
    },
    {
      title: "Local: panchayats and municipalities",
      text: "The 73rd and 74th Constitutional Amendments (1992) gave panchayats and municipalities a place in the Constitution. Their members are elected directly; state laws decide many of the details.",
      ids: ["rural", "gram-sabha", "gram-panchayat", "urban", "municipal-bodies"],
      view: "local",
      links: ["r-gp"]
    },
    {
      title: "You are part of it",
      text: "As a voter you elect the Lok Sabha, your Legislative Assembly, and your panchayat or ward councillor. They answer to you at the next election.",
      ids: ["voters"],
      view: "whole",
      links: ["e-ls", "e-assembly", "e-gp", "e-wards"]
    }
  ],

  FIND: [
    { q: "Who appoints the Prime Minister?", a: "president", why: "Article 75(1): the President appoints the Prime Minister. By convention, it is the person who can command a majority in the Lok Sabha.", link: "a-pm" },
    { q: "Which House can remove the Union Council of Ministers with a vote of no confidence?", a: "lok-sabha", why: "The Council of Ministers is collectively responsible to the Lok Sabha (Article 75(3)).", link: "r-com" },
    { q: "Who appoints the Chief Minister of a State?", a: "governor", why: "Article 164(1): the Governor appoints the Chief Minister.", link: "a-cm" },
    { q: "Which body audits the accounts of the Union and the States?", a: "cag", why: "The Comptroller and Auditor General audits them; the reports are laid before Parliament and the State Legislatures (Articles 148–151).", link: "r-cag" },
    { q: "Who elects the Rajya Sabha members who represent a State?", a: "assembly", why: "The elected members of the State's Legislative Assembly elect them (Article 80(4)).", link: "e-rs" },
    { q: "Which body has every registered voter of a village as a member?", a: "gram-sabha", why: "The Gram Sabha is made up of everyone on the village's electoral roll (Article 243(b)).", link: "" },
    { q: "Which body conducts panchayat and municipal elections?", a: "local-commissions", why: "The State Election Commission does (Articles 243K and 243ZA), not the Election Commission of India.", link: "" },
    { q: "Which body conducts elections to Parliament and the State Legislatures?", a: "eci", why: "Article 324 gives the Election Commission of India the superintendence, direction and control of these elections.", link: "" },
    { q: "Who leads the police in a district?", a: "sp", why: "The Superintendent of Police, or the Commissioner of Police in a commissionerate. The District Magistrate coordinates but is not the police's operational superior.", link: "" },
    { q: "Who is the administrative head of a Union ministry?", a: "u-secretary", why: "The Secretary to the Government of India heads the ministry's administration and advises the minister.", link: "r-usec" },
    { q: "Who represents a city ward on the municipal council?", a: "councillors", why: "Each ward's voters elect its councillor directly (Article 243R).", link: "e-wards" },
    { q: "Who appoints the Governor of a State?", a: "president", why: "Article 155: the President appoints the Governor.", link: "a-governor" }
  ]
};
