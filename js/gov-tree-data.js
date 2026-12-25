/* ==========================================================================
   Daily Dose — "How India is governed" content (js/gov-tree-data.js)
   Used by js/gov-tree.js on how-india-is-governed.html.

   Each node: id, parent, level (core | union | state | district | local),
   kind (see KINDS), title, aka (other names, for search), short (one line in
   the tree), what, does[], chosen (how selected or appointed), answers (who it
   is accountable to), works (reports to / coordinates with), example, varies
   (shown with "Structure and title may vary by state."), note, upsc { pre,
   mains, syl }, src [[sourceId, detail]], ladder (children are typical levels,
   top to bottom).

   Facts are limited to the Constitution, central Acts and official manuals.
   Where an arrangement depends on a state, a department or a scheme, the
   node says so instead of giving one universal answer. Checked 25 Dec 2026.
   ========================================================================== */
(() => {
  const KINDS = {
    framework: { label: "Constitutional framework", icon: "▣" },
    const: { label: "Constitutional head or body", icon: "◆" },
    elected: { label: "Elected leadership or body", icon: "●" },
    appointed: { label: "Appointed public official", icon: "■" },
    citizens: { label: "Body of citizens", icon: "▲" },
    group: { label: "Group of offices", icon: "▢" }
  };

  const LEVELS = {
    core: { label: "Constitution", short: "Core" },
    union: { label: "Union Government", short: "Union" },
    state: { label: "State Government", short: "State" },
    district: { label: "District and field administration", short: "District" },
    local: { label: "Local Government", short: "Local" }
  };

  const SYL = {
    const: "GS-II · Indian Constitution: features, amendments, significant provisions and basic structure",
    exec: "GS-II · Structure, organisation and functioning of the Executive; Ministries and Departments",
    parl: "GS-II · Parliament and State legislatures: structure, functioning, conduct of business",
    fed: "GS-II · Functions and responsibilities of the Union and the States; issues of the federal structure",
    local: "GS-II · Devolution of powers and finances up to local levels and challenges therein",
    bodies: "GS-II · Appointment, powers, functions and responsibilities of constitutional bodies",
    civil: "GS-II · Role of civil services in a democracy",
    gov: "GS-II · Important aspects of governance, transparency and accountability",
    policy: "GS-II · Government policies and interventions; issues in their design and implementation",
    jud: "GS-II · Separation of powers; structure, organisation and functioning of the Judiciary",
    police: "GS-II · Separation of powers · GS-III · Security forces and their mandate"
  };

  const SOURCES = {
    coi: { short: "Constitution", label: "Constitution of India (Legislative Department, Ministry of Law and Justice)", url: "https://legislative.gov.in/constitution-of-india/" },
    indiacode: { short: "India Code", label: "India Code: official texts of central Acts", url: "https://indiacode.gov.in/" },
    bnss: { short: "BNSS 2023", label: "Bharatiya Nagarik Suraksha Sanhita, 2023 (search for it on India Code)", url: "https://indiacode.gov.in/" },
    dmact: { short: "DM Act 2005", label: "Disaster Management Act, 2005 (copy on the National Disaster Management Authority website)", url: "https://ndma.gov.in/sites/default/files/PDF/DM_act2005.pdf" },
    csmop: { short: "CSMOP", label: "Central Secretariat Manual of Office Procedure, issued by DARPG (copy on the Department of Revenue website)", url: "https://dor.gov.in/files/inline-documents/CSMOP.pdf" },
    cabsec: { short: "Cabinet Secretariat", label: "Cabinet Secretariat: Allocation of Business and Transaction of Business Rules", url: "https://cabsec.gov.in/" },
    sansad: { short: "Parliament", label: "Digital Sansad: Parliament of India", url: "https://sansad.in/" },
    ls: { short: "Lok Sabha", label: "Lok Sabha (sansad.in)", url: "https://sansad.in/ls" },
    rs: { short: "Rajya Sabha", label: "Rajya Sabha (sansad.in)", url: "https://sansad.in/rs" },
    president: { short: "President", label: "President of India: official website", url: "https://presidentofindia.gov.in/" },
    pmo: { short: "PMO", label: "Prime Minister's Office", url: "https://www.pmindia.gov.in/en/" },
    dopt: { short: "DoPT", label: "Department of Personnel and Training", url: "https://dopt.gov.in/" },
    darpg: { short: "DARPG", label: "Department of Administrative Reforms and Public Grievances", url: "https://darpg.gov.in/" },
    mha: { short: "MHA", label: "Ministry of Home Affairs", url: "https://www.mha.gov.in/" },
    panchayat: { short: "Panchayati Raj", label: "Ministry of Panchayati Raj", url: "https://panchayat.gov.in/" },
    mohua: { short: "MoHUA", label: "Ministry of Housing and Urban Affairs", url: "https://mohua.gov.in/" },
    upsc: { short: "UPSC", label: "UPSC: Civil Services Examination notification (syllabus appendix)", url: "https://upsc.gov.in/" },
    eci: { short: "ECI", label: "Election Commission of India", url: "https://www.eci.gov.in/" },
    cag: { short: "CAG", label: "Comptroller and Auditor General of India", url: "https://cag.gov.in/" },
    sci: { short: "Supreme Court", label: "Supreme Court of India", url: "https://www.sci.gov.in/" },
    nhm: { short: "NHM", label: "National Health Mission, Ministry of Health and Family Welfare", url: "https://nhm.gov.in/" },
    mohfw: { short: "MoHFW", label: "Ministry of Health and Family Welfare", url: "https://www.mohfw.gov.in/" },
    pg: { short: "CPGRAMS", label: "CPGRAMS: Centralised Public Grievance Redress and Monitoring System", url: "https://pgportal.gov.in/" },
    rti: { short: "RTI", label: "Right to Information portal (DoPT)", url: "https://rti.gov.in/" },
    passport: { short: "Passport Seva", label: "Passport Seva, Ministry of External Affairs", url: "https://www.passportindia.gov.in/" },
    tn: { short: "Tamil Nadu", label: "Government of Tamil Nadu", url: "https://www.tn.gov.in/" },
    tnrd: { short: "TN Rural Development", label: "Tamil Nadu Rural Development and Panchayat Raj Department", url: "https://tnrd.tn.gov.in/" },
    states: { short: "State websites", label: "National Portal of India: links to every state government's website and rules", url: "https://www.india.gov.in/" }
  };

  const N = [];
  const add = (node) => N.push(node);

  /* ---------------------------------------------------------------- Core */
  add({
    id: "constitution",
    parent: null,
    level: "core",
    kind: "framework",
    title: "Constitution of India",
    aka: "constitutional framework supreme law Seventh Schedule Union List State List Concurrent List Fundamental Rights",
    short: "The framework for every level: who holds power, the limits on it, and our rights.",
    what: "The supreme law of India. It sets up the Union and the States, divides power between them, creates bodies such as Parliament, the courts and the Election Commission, and protects Fundamental Rights. It was adopted on 26 November 1949 and came into force on 26 January 1950.",
    does: [
      "Divides law-making power between the Union and the States through the Union, State and Concurrent Lists of the Seventh Schedule (Article 246).",
      "Protects Fundamental Rights (Part III); a law that takes them away is void (Article 13).",
      "Sets limits on every public authority. No office in this tree is above it.",
      "Gives the framework for Panchayats (Part IX) and Municipalities (Part IXA)."
    ],
    chosen: "Framed by the Constituent Assembly. Parliament can amend it under Article 368; some amendments also need ratification by at least half of the State Legislatures. The Supreme Court has held that amendments cannot destroy its basic structure (Kesavananda Bharati case, 1973).",
    answers: "It is the source of authority, not an office. Courts interpret it; Parliament can amend it within the limits the courts have recognised.",
    example: "Police is in the State List, so each state runs its own police. Defence is in the Union List, so the armed forces are run by the Union.",
    upsc: {
      pre: "Seventh Schedule: List I (Union), List II (State), List III (Concurrent). Residuary powers lie with Parliament (Article 248).",
      mains: "How the division of powers shapes Centre–State relations and cooperative federalism.",
      syl: "const"
    },
    src: [["coi", "Art. 13, 246, 248, 368; Seventh Schedule"]]
  });

  add({
    id: "checks",
    parent: "constitution",
    level: "core",
    kind: "group",
    title: "Independent constitutional checks",
    aka: "independent bodies accountability audit elections judiciary",
    short: "Created by the Constitution and not under ministers: courts, the national auditor and the Election Commission.",
    what: "Bodies that check how power is used. They are outside the government's chain of command: ministers cannot direct their decisions.",
    does: [
      "Courts review whether laws and government actions follow the Constitution.",
      "The Comptroller and Auditor General (CAG) audits government spending.",
      "The Election Commission of India (ECI) conducts elections to Parliament, the State Legislatures and the offices of President and Vice-President."
    ],
    chosen: "Each has its own method of appointment and removal in the Constitution, designed to protect its independence.",
    answers: "To the Constitution and the law. Their reports and judgments are public.",
    example: "If an office spends scheme money without following the rules, a CAG audit can report it to the legislature.",
    upsc: {
      pre: "The CAG can be removed only in the same way and on the same grounds as a Supreme Court judge (Article 148(1)).",
      mains: "Role of independent institutions in holding governments accountable.",
      syl: "bodies"
    },
    src: [["coi", "Art. 124, 148, 324"]]
  });

  add({
    id: "courts",
    parent: "checks",
    level: "core",
    kind: "const",
    title: "Supreme Court and High Courts",
    aka: "judiciary judicial review writs Article 32 Article 226 judges collegium",
    short: "Interpret the Constitution and laws; can strike down unlawful laws and government actions.",
    what: "India has a single, integrated judiciary. The Supreme Court (Article 124) is the highest court. Each state, or group of states, has a High Court (Article 214), with subordinate courts in the districts. Courts are independent of the executive.",
    does: [
      "Decide disputes, including disputes between citizens and the government.",
      "Judicial review: strike down laws or orders that violate the Constitution.",
      "Issue writs to protect rights: the Supreme Court under Article 32, High Courts under Article 226.",
      "Decide disputes between the Union and the States (Article 131, Supreme Court)."
    ],
    chosen: "Judges are appointed by the President. Under the collegium system developed through Supreme Court judgments, senior judges recommend the names; the system has been widely debated.",
    answers: "Judges are independent in their decisions. A judge can be removed only by an order of the President after both Houses of Parliament pass an address by a special majority, for proved misbehaviour or incapacity (Article 124(4)).",
    example: "A citizen wrongly refused a ration card can file a writ petition in the High Court.",
    upsc: {
      pre: "The High Court's writ power (Article 226) is wider than the Supreme Court's (Article 32): it also covers 'any other purpose', not only Fundamental Rights.",
      mains: "Judicial review and judicial overreach; debates on judicial appointments.",
      syl: "jud"
    },
    src: [["coi", "Art. 32, 124, 131, 214, 226"], ["sci"]]
  });

  add({
    id: "cag",
    parent: "checks",
    level: "core",
    kind: "const",
    title: "Comptroller and Auditor General (CAG)",
    aka: "audit auditor accounts Public Accounts Committee",
    short: "Audits the accounts of the Union and the States, and reports to the legislature.",
    what: "A constitutional authority (Article 148) that audits government receipts and spending, independently of the government.",
    does: [
      "Audits the accounts of the Union and State governments and many public bodies.",
      "Sends Union audit reports to the President and state reports to the Governor, who have them laid before the legislature (Article 151).",
      "Its reports are examined by the legislature's Public Accounts Committee."
    ],
    chosen: "Appointed by the President (Article 148).",
    answers: "Reports to the legislature through the President or Governor; not under any minister. After leaving office, the CAG cannot hold any further office under the Union or a State (Article 148(4)).",
    example: "A CAG report can show that money for school toilets was released but the toilets were not built, leading to questions in the legislature.",
    upsc: {
      pre: "Union audit reports go to the President, who causes them to be laid before Parliament (Article 151(1)).",
      mains: "Performance audits and financial accountability.",
      syl: "bodies"
    },
    src: [["coi", "Art. 148–151"], ["cag"]]
  });

  add({
    id: "eci",
    parent: "checks",
    level: "core",
    kind: "const",
    title: "Election Commission of India (ECI)",
    aka: "elections Model Code of Conduct Chief Election Commissioner electoral rolls",
    short: "Conducts elections to Parliament, State Legislatures and the offices of President and Vice-President.",
    what: "A constitutional body with the superintendence, direction and control of these elections (Article 324).",
    does: [
      "Prepares electoral rolls and conducts elections to Parliament and the State Legislatures, and to the offices of President and Vice-President.",
      "Enforces the Model Code of Conduct during elections.",
      "Directs the election machinery. During elections, district officials doing election work, such as the District Election Officer, work under its control."
    ],
    chosen: "The Chief Election Commissioner and the other Election Commissioners are appointed by the President, under Article 324 and the law Parliament has made on their appointment.",
    answers: "Independent of the government. The Chief Election Commissioner can be removed only in the same way as a Supreme Court judge (Article 324(5)).",
    example: "Once elections are announced, the Model Code of Conduct limits new government announcements that could sway voters.",
    upsc: {
      pre: "Panchayat and municipal elections are conducted by State Election Commissions, not the ECI (Articles 243K, 243ZA).",
      mains: "Electoral reforms and the independence of the Election Commission.",
      syl: "bodies"
    },
    src: [["coi", "Art. 324–329"], ["eci"]]
  });

  /* --------------------------------------------------------------- Union */
  add({
    id: "union",
    parent: "constitution",
    level: "union",
    kind: "group",
    title: "Union Government",
    aka: "Central Government Centre Government of India",
    short: "Parliament makes national laws; the Council of Ministers led by the Prime Minister runs the government in the President's name.",
    what: "The government for the whole country. Executive power is vested in the President (Article 53), but it is generally exercised on the aid and advice of the Council of Ministers led by the Prime Minister (Article 74). Parliament makes laws on the Union List and the Concurrent List.",
    does: [
      "Makes and carries out laws on Union List subjects such as defence, foreign affairs, railways and currency.",
      "Shares Concurrent List subjects, such as education and forests, with the States.",
      "Designs and funds national schemes, many of which the States carry out."
    ],
    chosen: "The government is formed by the leader who has the confidence of the Lok Sabha.",
    answers: "The Council of Ministers is collectively responsible to the Lok Sabha. Parliament, the courts and the CAG check it.",
    example: "Passports, the railways and the armed forces are run by the Union.",
    upsc: {
      pre: "Executive power of the Union: Article 53. Council of Ministers: Articles 74–75.",
      mains: "Centre–State relations and centrally sponsored schemes.",
      syl: "fed"
    },
    src: [["coi", "Art. 53, 74–75, 246"]]
  });

  add({
    id: "president",
    parent: "union",
    level: "union",
    kind: "const",
    title: "President of India",
    aka: "Rashtrapati head of state constitutional head ordinance pardon assent",
    short: "Constitutional head of the Union. Acts on the advice of the Council of Ministers; does not run ministries.",
    what: "The head of the Indian State and the constitutional head of the Union executive. All executive action of the Government of India is expressed to be taken in the President's name (Article 77), but the President does not personally run ministries.",
    does: [
      "Appoints the Prime Minister and, on the Prime Minister's advice, the other ministers (Article 75).",
      "Summons and prorogues Parliament and can dissolve the Lok Sabha (Article 85).",
      "Gives assent to bills passed by Parliament, withholds it, or returns a bill (other than a Money Bill) for reconsideration once (Article 111).",
      "Can issue ordinances when Parliament is not in session (Article 123).",
      "Is the Supreme Commander of the armed forces (Article 53(2)) and can grant pardons (Article 72)."
    ],
    chosen: "Elected indirectly for five years by an electoral college of the elected members of both Houses of Parliament and of the Legislative Assemblies of the States, including Delhi and Puducherry (Articles 54–56). Voting is by proportional representation through the single transferable vote.",
    answers: "Acts on the aid and advice of the Council of Ministers (Article 74). The President can ask the Council to reconsider its advice once, but must then act on the advice given. Parliament can remove the President by impeachment for violating the Constitution (Article 61).",
    example: "A bill passed by Parliament becomes an Act only after the President gives assent.",
    upsc: {
      pre: "Nominated members of Parliament and of the State Assemblies do not vote in the presidential election.",
      mains: "Constitutional head versus real executive; the President's role when no party has a majority; the ordinance power.",
      syl: "exec"
    },
    src: [["coi", "Art. 52–62, 72, 74, 77, 85, 111, 123"], ["president"]]
  });

  add({
    id: "parliament",
    parent: "union",
    level: "union",
    kind: "elected",
    title: "Parliament",
    aka: "Sansad legislature MPs budget Question Hour committees Public Accounts Committee",
    short: "Makes national laws, approves the Union budget and holds the government accountable.",
    what: "The Union legislature. It consists of the President and two Houses: the Rajya Sabha (Council of States) and the Lok Sabha (House of the People) (Article 79).",
    does: [
      "Makes laws on matters within its authority: the Union List, the Concurrent List and residuary matters.",
      "Approves the Union budget and taxation as provided by law: no tax can be levied except by authority of law (Article 265), and money is spent from the Consolidated Fund only under an Appropriation Act (Article 114).",
      "Debates national issues.",
      "Holds the government accountable through Question Hour, debates, motions and committees such as the Public Accounts Committee."
    ],
    chosen: "Members of the Lok Sabha are directly elected. Members of the Rajya Sabha are mostly elected by the State Legislative Assemblies; 12 are nominated.",
    answers: "Members answer to the people (or the legislatures) who elect them. Each House runs under its own rules, with a presiding officer.",
    example: "A new criminal law is debated in both Houses, may be examined by a committee, and needs the President's assent to become law.",
    upsc: {
      pre: "Parliament = President + Lok Sabha + Rajya Sabha (Article 79).",
      mains: "Fewer sitting days, committee scrutiny of bills and the quality of debate.",
      syl: "parl"
    },
    src: [["coi", "Art. 79–122, 265"], ["sansad"]]
  });

  add({
    id: "lok-sabha",
    parent: "parliament",
    level: "union",
    kind: "elected",
    title: "Lok Sabha (House of the People)",
    aka: "lower house Speaker no-confidence Money Bill",
    short: "Directly elected House. The government needs its confidence.",
    what: "The lower House of Parliament, made up of members directly elected from territorial constituencies (Article 81).",
    does: [
      "Passes bills together with the Rajya Sabha.",
      "Has the final say on Money Bills: the Rajya Sabha can only recommend changes, within 14 days (Articles 109–110).",
      "Votes on the demands for grants in the budget (Article 113).",
      "Can remove the government by a vote of no confidence, because the Council of Ministers is collectively responsible to it (Article 75(3))."
    ],
    chosen: "Elected directly by voters for five years, unless dissolved earlier (Article 83(2)). Article 81 sets the maximum number of members; the number of seats for each state follows delimitation. Check sansad.in for the current strength.",
    answers: "To voters at the next election. The Speaker, elected by the members (Article 93), presides.",
    example: "If the Lok Sabha passes a no-confidence motion, the Council of Ministers must resign.",
    upsc: {
      pre: "The Speaker decides whether a bill is a Money Bill, and that decision is final (Article 110(3)).",
      mains: "The anti-defection law (Tenth Schedule) and the Speaker's role.",
      syl: "parl"
    },
    src: [["coi", "Art. 75(3), 81, 83, 93, 109–110, 113"], ["ls"]]
  });

  add({
    id: "rajya-sabha",
    parent: "parliament",
    level: "union",
    kind: "elected",
    title: "Rajya Sabha (Council of States)",
    aka: "upper house Chairman Vice-President nominated members",
    short: "Represents the States. A permanent House that is never dissolved.",
    what: "The upper House of Parliament, representing the States and Union Territories (Article 80).",
    does: [
      "Passes bills together with the Lok Sabha; a deadlock on an ordinary bill can lead to a joint sitting (Article 108).",
      "Has special powers, such as allowing Parliament to legislate on a State List matter in the national interest (Article 249) and to create new All India Services (Article 312).",
      "Reviews and debates legislation."
    ],
    chosen: "Up to 250 members (Article 80). Up to 238 represent the States and Union Territories, elected by the elected members of the Legislative Assemblies through the single transferable vote. The President nominates 12 for expertise in literature, science, art and social service. Members serve six years; about one-third retire every second year.",
    answers: "Members answer to the legislatures that elect them. The Vice-President of India is its ex officio Chairman (Article 89).",
    example: "A Rajya Sabha resolution under Article 249 lets Parliament make a law on a State List subject for a limited period.",
    upsc: {
      pre: "The Rajya Sabha is not subject to dissolution (Article 83(1)).",
      mains: "The role of the Rajya Sabha in a federal system.",
      syl: "parl"
    },
    src: [["coi", "Art. 80, 83, 89, 108, 249, 312"], ["rs"]]
  });

  add({
    id: "union-com",
    parent: "union",
    level: "union",
    kind: "group",
    title: "Prime Minister and Union Council of Ministers",
    aka: "Cabinet Council of Ministers collective responsibility ministers",
    short: "The real executive: decides policy and runs ministries, answerable to the Lok Sabha.",
    what: "The Council of Ministers, with the Prime Minister at its head, aids and advises the President (Article 74). The levels of ministers come from practice: the Constitution speaks of the 'Council of Ministers', and the word 'Cabinet' appears only in Article 352.",
    does: [
      "Decides government policy and proposes laws and the budget to Parliament.",
      "Runs the ministries and departments through the ministers in charge.",
      "Answers to Parliament, collectively and individually."
    ],
    chosen: "The President appoints the Prime Minister and, on the Prime Minister's advice, the other ministers (Article 75). A minister who is not a Member of Parliament (MP) must become one within six months. The total number of ministers, including the Prime Minister, cannot exceed 15% of the strength of the Lok Sabha (Article 75(1A), added by the 91st Amendment, 2003).",
    answers: "Collectively responsible to the Lok Sabha (Article 75(3)). Ministers hold office during the pleasure of the President, which in practice depends on the Prime Minister's confidence.",
    note: "A minister's exact portfolio and authority are set by the Government of India (Allocation of Business) Rules and (Transaction of Business) Rules, made by the President under Article 77(3).",
    example: "A Cabinet decision to launch a national scheme still needs Parliament to approve the money in the budget.",
    upsc: {
      pre: "The three levels of ministers (Cabinet Ministers, Ministers of State with Independent Charge, Ministers of State) are not listed in the Constitution.",
      mains: "Collective responsibility and coalition government.",
      syl: "exec"
    },
    src: [["coi", "Art. 74–75, 77, 352"], ["cabsec"]]
  });

  add({
    id: "pm",
    parent: "union-com",
    level: "union",
    kind: "elected",
    title: "Prime Minister",
    aka: "PM head of government PMO",
    short: "Leads the Council of Ministers and coordinates the government's overall direction.",
    what: "The head of the Union Council of Ministers (Article 74) and the leader of the government in Parliament.",
    does: [
      "Recommends who becomes a minister and which portfolios they hold.",
      "Chairs the Cabinet and coordinates between ministries.",
      "Communicates the Council of Ministers' decisions to the President (Article 78).",
      "Sets the government's overall direction and leads it in Parliament."
    ],
    chosen: "Appointed by the President (Article 75(1)). By convention, the President appoints the person who can command a majority in the Lok Sabha. The Prime Minister must be an MP or become one within six months.",
    answers: "To the Lok Sabha, which can remove the whole Council of Ministers by a vote of no confidence, and to voters at elections.",
    example: "If the Prime Minister resigns, the whole Council of Ministers goes out of office with them.",
    upsc: {
      pre: "Article 78 sets out the Prime Minister's duties towards the President, such as sharing the Council of Ministers' decisions.",
      mains: "Prime Ministerial versus Cabinet government; the role of the Prime Minister's Office.",
      syl: "exec"
    },
    src: [["coi", "Art. 74–75, 78"], ["pmo"]]
  });

  add({
    id: "cabinet-ministers",
    parent: "union-com",
    level: "union",
    kind: "elected",
    title: "Cabinet Ministers",
    aka: "Union Cabinet senior ministers Cabinet committees",
    short: "Lead assigned ministries and take part in Cabinet decisions.",
    what: "Senior ministers who head important ministries and are members of the Cabinet, the smaller body within the Council of Ministers that takes major decisions.",
    does: [
      "Lead their assigned ministries and set their policy direction.",
      "Take part in Cabinet decisions on policy, bills and the budget.",
      "Answer in Parliament for their ministries."
    ],
    chosen: "Appointed by the President on the Prime Minister's advice (Article 75(1)). Portfolios are allocated under the Allocation of Business Rules.",
    answers: "Collectively to the Lok Sabha with the rest of the Council, and to the Prime Minister. Each answers in Parliament for their own ministry.",
    example: "The Health Minister answers questions in Parliament about shortages in government hospitals.",
    upsc: {
      pre: "Cabinet committees, such as the Appointments Committee of the Cabinet, take some decisions on the Cabinet's behalf.",
      mains: "Collective versus individual ministerial responsibility.",
      syl: "exec"
    },
    src: [["cabsec"], ["coi", "Art. 75"]]
  });

  add({
    id: "mos-ic",
    parent: "union-com",
    level: "union",
    kind: "elected",
    title: "Ministers of State (Independent Charge)",
    aka: "MoS IC junior minister independent charge",
    short: "Lead an assigned ministry or department on their own, where one is allocated.",
    what: "Ministers of State (MoS) given independent charge of a ministry or department, without a Cabinet Minister above them for that portfolio.",
    does: [
      "Lead their assigned portfolio and exercise the authority given to them.",
      "Answer in Parliament for their ministry or department."
    ],
    chosen: "Appointed by the President on the Prime Minister's advice. Whether a portfolio has an independent-charge minister is decided when portfolios are allocated.",
    answers: "To the Prime Minister and, collectively, to the Lok Sabha.",
    note: "They are not members of the Cabinet, though they may be invited when matters of their ministry are discussed.",
    example: "Answering questions in Parliament about their own ministry's schemes.",
    upsc: {
      pre: "Ministers of State (Independent Charge) are not members of the Cabinet.",
      mains: "",
      syl: "exec"
    },
    src: [["cabsec"]]
  });

  add({
    id: "mos",
    parent: "union-com",
    level: "union",
    kind: "elected",
    title: "Ministers of State",
    aka: "MoS junior minister deputy",
    short: "Assist a Cabinet Minister or handle responsibilities assigned to them.",
    what: "Ministers attached to a ministry led by a Cabinet Minister.",
    does: [
      "Assist the Cabinet Minister, or handle specific subjects or departments assigned to them.",
      "Answer in Parliament on the matters assigned to them."
    ],
    chosen: "Appointed by the President on the Prime Minister's advice. Their work within the ministry is assigned as the government decides.",
    answers: "To the Cabinet Minister they assist, to the Prime Minister and, collectively, to the Lok Sabha.",
    example: "In a large ministry, a Minister of State may handle one department while the Cabinet Minister leads the whole ministry.",
    upsc: {
      pre: "Some governments have also had Deputy Ministers, a level below Ministers of State.",
      mains: "",
      syl: "exec"
    },
    src: [["cabsec"]]
  });

  add({
    id: "cabinet-secretary",
    parent: "union",
    level: "union",
    kind: "appointed",
    title: "Cabinet Secretary",
    aka: "Cabinet Secretariat senior-most civil servant Committee of Secretaries",
    short: "Senior-most civil servant: supports the Cabinet and coordinates between ministries.",
    what: "The head of the Cabinet Secretariat, which works under the Prime Minister and supports the Cabinet and its committees.",
    does: [
      "Prepares Cabinet meetings, keeps the record and follows up decisions.",
      "Coordinates between ministries, including through the Committee of Secretaries.",
      "Is regarded as the head of the civil services."
    ],
    chosen: "A senior civil servant, usually from the Indian Administrative Service (IAS), appointed by the Union Government.",
    answers: "To the Prime Minister and the Cabinet.",
    works: "Works with the Secretaries of all ministries.",
    example: "In a major disaster, the National Crisis Management Committee, chaired by the Cabinet Secretary, brings the ministries concerned together.",
    upsc: {
      pre: "The Cabinet Secretariat functions directly under the Prime Minister.",
      mains: "Coordination across ministries and the role of the civil services.",
      syl: "civil"
    },
    src: [["cabsec"]]
  });

  add({
    id: "union-ministries",
    parent: "union",
    level: "union",
    kind: "group",
    ladder: true,
    title: "Union ministries and departments",
    aka: "ministry department secretariat wing division branch section bureaucracy",
    short: "Turn policy into action. Typical levels below; titles and structures differ between ministries.",
    what: "Each ministry has one or more departments. A department is usually divided into wings, divisions, branches and sections, as described in the Central Secretariat Manual of Office Procedure (CSMOP). Not every ministry uses the same titles or structure.",
    does: [
      "Prepare policies, bills and budget proposals for the minister.",
      "Issue guidelines and release funds for schemes.",
      "Supervise the attached and subordinate offices and agencies that carry out the work."
    ],
    chosen: "Ministers are political leaders. Officers come from the All India Services (such as the IAS), the Central Services and the Central Secretariat Service; most are recruited through the Union Public Service Commission (UPSC).",
    answers: "The ministry answers to Parliament through its minister. Officers answer to their seniors and to the minister.",
    note: "Typical levels, top to bottom. Not every department uses every level or title.",
    example: "The Department of Health and Family Welfare issues the guidelines that states follow for national health programmes.",
    upsc: {
      pre: "Attached offices give executive direction for carrying out a ministry's policies; subordinate offices are field establishments that do the detailed work (CSMOP).",
      mains: "Generalist versus specialist civil servants; lateral entry.",
      syl: "exec"
    },
    src: [["csmop", "Chapter on the machinery of government"], ["dopt"], ["cabsec"]]
  });

  add({
    id: "u-minister",
    parent: "union-ministries",
    level: "union",
    kind: "elected",
    title: "Minister",
    aka: "minister in charge political head portfolio",
    short: "Political leadership: sets policy direction and answers to Parliament for the portfolio.",
    what: "The minister in charge of the ministry or department.",
    does: [
      "Gives policy direction and takes the decisions the Business Rules leave to the minister.",
      "Takes major proposals to the Cabinet.",
      "Answers to Parliament for the work of the whole portfolio."
    ],
    chosen: "Appointed by the President on the Prime Minister's advice; the portfolio is allocated under the Allocation of Business Rules.",
    answers: "To Parliament and to the Prime Minister.",
    works: "Advised by the Secretary.",
    example: "Announcing a new scheme and defending its budget in Parliament.",
    upsc: { pre: "", mains: "Ministerial responsibility for the actions of officials.", syl: "exec" },
    src: [["cabsec"]]
  });

  add({
    id: "u-secretary",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Secretary to the Government of India",
    aka: "Secretary administrative head principal adviser",
    short: "Administrative head of the ministry or department; the minister's principal adviser.",
    what: "The senior-most officer of a department. The CSMOP describes the Secretary as the administrative head of the ministry or department and the principal adviser to the minister on matters of policy and administration.",
    does: [
      "Advises the minister on policy and administration.",
      "Oversees the department's administration and the implementation of its programmes.",
      "Coordinates with other ministries and with the States."
    ],
    chosen: "A senior civil servant, often from the IAS or another service, appointed by the Union Government.",
    answers: "To the minister. Secretaries also appear before parliamentary committees, such as the Public Accounts Committee, to explain their department's work and spending.",
    works: "Reports to the minister; coordinates with the Cabinet Secretary.",
    example: "Writing to state governments with detailed guidelines for a new scheme.",
    upsc: { pre: "", mains: "Minister–civil servant relations: political direction and neutral advice.", syl: "civil" },
    src: [["csmop"]]
  });

  add({
    id: "u-as",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Special Secretary / Additional Secretary",
    aka: "Additional Secretary Special Secretary",
    short: "Senior officers below the Secretary, where a department uses these posts.",
    what: "Senior posts used in some departments, often to lead a large wing.",
    does: ["Lead a large wing or a group of divisions.", "Handle work the Secretary assigns."],
    chosen: "Senior civil servants appointed by the Union Government.",
    answers: "To the Secretary.",
    example: "Leading the wing that runs a major national programme.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["csmop"]]
  });

  add({
    id: "u-js",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Joint Secretary",
    aka: "JS wing head",
    short: "Leads a wing of the department and decides much of its business.",
    what: "The CSMOP describes a department as divided into wings, normally each under a Special, Additional or Joint Secretary with wide independent responsibility for the wing's work.",
    does: ["Leads a wing and decides much of its business.", "Prepares policy proposals and supervises the divisions in the wing."],
    chosen: "A senior civil servant appointed by the Union Government.",
    answers: "To the Secretary (or the Special or Additional Secretary).",
    example: "Leading the wing that drafts a new bill for the ministry.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["csmop"]]
  });

  add({
    id: "u-director",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Director / Deputy Secretary",
    aka: "Director Deputy Secretary division",
    short: "Leads a division within a wing.",
    what: "A wing has divisions, each normally under a Director, Joint Director or Deputy Secretary.",
    does: ["Supervises the branches in the division.", "Examines and decides cases at the division level."],
    chosen: "A civil servant appointed by the Union Government.",
    answers: "To the Joint Secretary.",
    example: "Checking the files on a state's request for scheme funds.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["csmop"]]
  });

  add({
    id: "u-us",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Under Secretary",
    aka: "Under Secretary branch officer",
    short: "Leads a branch, made up of one or more sections.",
    what: "A division may have several branches, each normally under an Under Secretary or an officer of equal rank.",
    does: ["Supervises the sections in the branch.", "Disposes of routine cases and puts others up for decision."],
    chosen: "A civil servant appointed by the Union Government.",
    answers: "To the Director or Deputy Secretary.",
    example: "Approving the draft reply to a citizen's letter.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["csmop"]]
  });

  add({
    id: "u-so",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Section Officers and staff",
    aka: "Section Officer Assistant Section Officer clerks section",
    short: "The section: the basic working unit that handles files and records.",
    what: "A section is generally the lowest unit with a defined area of work. It is staffed by assistants and clerks under a Section Officer.",
    does: ["Keep records and examine cases on file.", "Draft letters, orders and replies, including answers to questions asked in Parliament."],
    chosen: "Staff of the Central Secretariat Service and related services.",
    answers: "To the Under Secretary.",
    example: "Drafting the reply to a Lok Sabha question for the minister.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["csmop"]]
  });

  add({
    id: "u-offices",
    parent: "union-ministries",
    level: "union",
    kind: "appointed",
    title: "Attached and subordinate offices, agencies and regulators",
    aka: "attached office subordinate office field organisation regulator statutory body public sector",
    short: "Carry out the work in the field, where applicable. Some have their own legal powers.",
    what: "Bodies outside the secretariat that carry out the ministry's policies: attached offices, subordinate (field) offices, statutory bodies, regulators and public sector enterprises. Many have their own powers under the Acts that created them.",
    does: [
      "Attached offices give executive direction for carrying out the ministry's policies.",
      "Subordinate offices work as field establishments and do the detailed work.",
      "Statutory bodies and regulators act under their own Acts, and some decide matters independently of the ministry."
    ],
    chosen: "Officers and staff appointed under each body's own rules.",
    answers: "To the ministry, as their rules provide. Statutory bodies also answer to the law that created them and often report to Parliament.",
    varies: "Which offices exist, and what powers they have, differs from ministry to ministry.",
    example: "The Ministry of External Affairs' passport offices issue passports directly to citizens.",
    upsc: { pre: "", mains: "Independence and accountability of regulators.", syl: "exec" },
    src: [["csmop"], ["passport"]]
  });

  /* --------------------------------------------------------------- State */
  add({
    id: "state",
    parent: "constitution",
    level: "state",
    kind: "group",
    title: "State Government",
    aka: "state government Vidhan Sabha state legislature",
    short: "The State Legislature makes state laws; the Council of Ministers led by the Chief Minister runs the state in the Governor's name.",
    what: "Each state has its own executive and legislature. Executive power is vested in the Governor (Article 154), but it is generally exercised on the aid and advice of the Council of Ministers led by the Chief Minister (Article 163).",
    does: [
      "Makes and carries out laws on State List subjects such as police, public order, public health, agriculture and land.",
      "Shares Concurrent List subjects with the Union.",
      "Carries out many Union schemes through its departments and districts."
    ],
    chosen: "The government is formed by the leader who has the confidence of the Legislative Assembly.",
    answers: "The Council of Ministers is collectively responsible to the Legislative Assembly (Article 164(2)).",
    example: "Most government school teachers are recruited and posted by the state government.",
    upsc: {
      pre: "'Public health and sanitation; hospitals and dispensaries' is Entry 6 of the State List.",
      mains: "Fiscal federalism and Governor–State relations.",
      syl: "fed"
    },
    src: [["coi", "Art. 154, 163–164; Seventh Schedule, List II"]]
  });

  add({
    id: "governor",
    parent: "state",
    level: "state",
    kind: "const",
    title: "Governor",
    aka: "Rajyapal constitutional head of state assent ordinance discretion",
    short: "Constitutional head of the state. Acts on the advice of the Council of Ministers, except where the Constitution provides for discretion.",
    what: "The constitutional head of the state. All executive action of the state government is expressed to be taken in the Governor's name (Article 166), but the Governor does not personally run state departments.",
    does: [
      "Appoints the Chief Minister and, on the Chief Minister's advice, the other ministers (Article 164).",
      "Summons and prorogues the State Legislature and can dissolve the Legislative Assembly (Article 174).",
      "Gives assent to bills, withholds it, returns a bill for reconsideration, or reserves it for the President (Article 200).",
      "Can issue ordinances when the legislature is not in session (Article 213).",
      "Can report to the President if the state's government cannot be carried on under the Constitution (Article 356)."
    ],
    chosen: "Appointed by the President (Article 155). Holds office during the pleasure of the President, normally for five years (Article 156). One person can be Governor of two or more states (Article 153).",
    answers: "Acts on the aid and advice of the Council of Ministers, except in functions the Constitution requires the Governor to exercise in their discretion (Article 163). Holds office during the President's pleasure.",
    example: "After an Assembly election, the Governor invites the leader who can command a majority to form the government.",
    upsc: {
      pre: "Unlike the President, the Governor has functions the Constitution allows to be exercised in their discretion (Article 163).",
      mains: "The Governor's role in Centre–State relations, including delays in assent to bills.",
      syl: "fed"
    },
    src: [["coi", "Art. 153–167, 174, 200, 213, 356"]]
  });

  add({
    id: "state-legislature",
    parent: "state",
    level: "state",
    kind: "elected",
    title: "State Legislature",
    aka: "Vidhan Sabha Vidhan Parishad MLA assembly",
    short: "Makes state laws, approves the state budget and holds the state government accountable.",
    what: "Made up of the Governor and either one House (the Legislative Assembly) or two Houses (the Assembly and a Legislative Council) (Article 168).",
    does: [
      "Makes laws on matters within the state's authority: the State List and the Concurrent List.",
      "Approves the state budget and taxation as provided by law (Articles 202–204).",
      "Debates state issues.",
      "Holds the state government accountable through questions, debates, motions and committees."
    ],
    chosen: "See the Legislative Assembly and the Legislative Council below.",
    answers: "Members answer to the voters (or bodies) who elect them.",
    varies: "Only some states have a Legislative Council.",
    example: "A state law on rent control is passed by the State Legislature.",
    upsc: {
      pre: "If a state law on a Concurrent List matter conflicts with a Union law, the Union law generally prevails, unless the state law was reserved for and received the President's assent (Article 254).",
      mains: "The working of state legislatures, such as the number of sitting days.",
      syl: "parl"
    },
    src: [["coi", "Art. 168–212, 254"], ["states"]]
  });

  add({
    id: "assembly",
    parent: "state-legislature",
    level: "state",
    kind: "elected",
    title: "Legislative Assembly (Vidhan Sabha)",
    aka: "MLA Speaker state assembly",
    short: "Directly elected House. The state government needs its confidence.",
    what: "The directly elected House of the State Legislature. Every state has one.",
    does: [
      "Passes state laws.",
      "Has the final say on state Money Bills: a Legislative Council can only hold one for up to 14 days (Article 198).",
      "Votes on the state's demands for grants (Article 203).",
      "Can remove the state government by a vote of no confidence, because the Council of Ministers is collectively responsible to it (Article 164(2))."
    ],
    chosen: "Members of the Legislative Assembly (MLAs) are elected directly for five years unless it is dissolved earlier. Article 170 sets its size between 60 and 500 members, with exceptions for some small states.",
    answers: "To voters at elections. The Speaker, elected by the members, presides.",
    example: "Tamil Nadu's Legislative Assembly passes the state budget every year.",
    upsc: { pre: "An Assembly has not more than 500 and not less than 60 members (Article 170), with exceptions for small states.", mains: "", syl: "parl" },
    src: [["coi", "Art. 164(2), 170, 172, 198, 203"]]
  });

  add({
    id: "council",
    parent: "state-legislature",
    level: "state",
    kind: "elected",
    title: "Legislative Council (Vidhan Parishad)",
    aka: "MLC upper house state council",
    short: "Upper House that exists only in some states.",
    what: "The upper House of the State Legislature, in states that have one.",
    does: [
      "Reviews and debates bills passed by the Assembly; its power to hold them up is limited.",
      "Brings in members chosen by local bodies, graduates and teachers."
    ],
    chosen: "Members are partly elected by the Assembly, local bodies, graduates and teachers, and partly nominated by the Governor (Article 171). Its size cannot be more than one-third of the Assembly's and not less than 40.",
    answers: "Members answer to the bodies that elect them.",
    varies: "Only some states have a Legislative Council. Parliament can create or abolish a state's Council by law if the Assembly passes a resolution by a special majority (Article 169). Tamil Nadu's Council was abolished in 1986.",
    example: "In states such as Bihar, Karnataka, Maharashtra and Uttar Pradesh, bills also go to a Legislative Council.",
    upsc: { pre: "Article 169: creation and abolition of Legislative Councils.", mains: "", syl: "parl" },
    src: [["coi", "Art. 169, 171"], ["states"]]
  });

  add({
    id: "state-com",
    parent: "state",
    level: "state",
    kind: "group",
    title: "Chief Minister and State Council of Ministers",
    aka: "state cabinet ministers council of ministers",
    short: "Runs the state government, answerable to the Legislative Assembly.",
    what: "The Council of Ministers with the Chief Minister at its head aids and advises the Governor (Article 163).",
    does: [
      "Decides state policy and proposes state laws and the state budget.",
      "Runs state departments through the ministers in charge."
    ],
    chosen: "The Governor appoints the Chief Minister and, on the Chief Minister's advice, the other ministers (Article 164). The total number of ministers cannot exceed 15% of the Assembly's strength, and cannot be fewer than 12 (Article 164(1A)).",
    answers: "Collectively responsible to the Legislative Assembly (Article 164(2)).",
    varies: "The exact allocation of portfolios varies by state and government, under each state's Rules of Business (Article 166(3)).",
    example: "The state Cabinet approves a new state scheme before it goes into the state budget.",
    upsc: { pre: "A state must have at least 12 ministers, including the Chief Minister (Article 164(1A)).", mains: "", syl: "exec" },
    src: [["coi", "Art. 163–164, 166"]]
  });

  add({
    id: "cm",
    parent: "state-com",
    level: "state",
    kind: "elected",
    title: "Chief Minister",
    aka: "CM head of state government",
    short: "Leads the state Council of Ministers and coordinates the state government.",
    what: "The head of the state Council of Ministers and the leader of the state government in the Legislature.",
    does: [
      "Recommends ministers and their portfolios to the Governor.",
      "Chairs the state Cabinet and coordinates departments.",
      "Communicates the Council of Ministers' decisions to the Governor (Article 167)."
    ],
    chosen: "Appointed by the Governor (Article 164). By convention, the Governor appoints the leader who can command a majority in the Assembly. The Chief Minister must be a member of the State Legislature or become one within six months.",
    answers: "To the Legislative Assembly and to voters.",
    example: "Chairing the state Cabinet meeting that approves a new scheme.",
    upsc: {
      pre: "Article 167 sets out the Chief Minister's duties towards the Governor.",
      mains: "Chief Ministers in cooperative federalism, for example in the Inter-State Council (Article 263).",
      syl: "exec"
    },
    src: [["coi", "Art. 163–164, 167, 263"]]
  });

  add({
    id: "state-cabinet",
    parent: "state-com",
    level: "state",
    kind: "elected",
    title: "Cabinet Ministers (state)",
    aka: "state minister department minister",
    short: "Lead assigned state departments and take part in Cabinet decisions.",
    what: "Senior ministers of the state government who head departments.",
    does: ["Lead their assigned departments.", "Take part in state Cabinet decisions.", "Answer in the Legislature for their departments."],
    chosen: "Appointed by the Governor on the Chief Minister's advice.",
    answers: "Collectively to the Legislative Assembly, and to the Chief Minister.",
    varies: "The exact allocation of portfolios varies by state and government.",
    example: "The state Health Minister answers questions in the Assembly about a district hospital.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["coi", "Art. 164"]]
  });

  add({
    id: "state-mos",
    parent: "state-com",
    level: "state",
    kind: "elected",
    title: "Ministers of State and other ministerial roles",
    aka: "junior minister deputy minister",
    short: "Junior ministerial roles, used only in some states.",
    what: "Some states appoint Ministers of State or Deputy Ministers to assist Cabinet Ministers. Others do not.",
    does: ["Assist a Cabinet Minister or handle subjects assigned to them, where these roles are used."],
    chosen: "Appointed by the Governor on the Chief Minister's advice, where used.",
    answers: "To the Chief Minister and, collectively, to the Legislative Assembly.",
    varies: "Whether these roles exist, and what they do, depends on the state and the government.",
    example: "A Minister of State helping the Cabinet Minister handle one wing of a large department.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["coi", "Art. 164"]]
  });

  add({
    id: "chief-secretary",
    parent: "state",
    level: "state",
    kind: "appointed",
    title: "Chief Secretary",
    aka: "head of state civil service state secretariat",
    short: "The state's senior-most civil servant; coordinates across departments.",
    what: "The administrative head of the state secretariat and the senior-most civil servant in the state.",
    does: [
      "Acts as secretary to the state Cabinet.",
      "Coordinates between departments, and between the state and the Union Government.",
      "Oversees administration, including district administration, as the state's rules provide."
    ],
    chosen: "A senior IAS officer appointed by the state government.",
    answers: "To the Chief Minister and the state Cabinet.",
    works: "Works with the Secretaries of all state departments and with District Collectors.",
    varies: "The exact duties are set by each state's Rules of Business.",
    example: "Holding a video meeting with all District Collectors before a cyclone reaches the coast.",
    upsc: { pre: "", mains: "The role of the civil services in a democracy.", syl: "civil" },
    src: [["dopt"], ["states"]]
  });

  add({
    id: "state-admin",
    parent: "state",
    level: "state",
    kind: "group",
    ladder: true,
    title: "State departments",
    aka: "state administration department secretariat directorate commissionerate",
    short: "Typical department structure. Each state's official rules decide the actual titles and reporting lines.",
    what: "A state department usually has a secretariat level, which advises the minister, and a field level, such as a Commissionerate or Directorate, which runs services. The state's official rules determine the actual titles and reporting structure.",
    does: [
      "Turn state policy into rules, orders and budgets.",
      "Run services through regional and district offices.",
      "Carry out the Union schemes the state takes part in."
    ],
    chosen: "Officers come from the IAS, the state civil services and departmental services.",
    answers: "To the minister in charge and, through the minister, to the Legislature.",
    note: "Typical levels, top to bottom.",
    varies: "Titles, levels and reporting lines are decided by each state's rules.",
    example: "A state's School Education Department sets the academic calendar for government schools.",
    upsc: { pre: "", mains: "Coordination between the secretariat and field departments.", syl: "exec" },
    src: [["states"], ["tn"]]
  });

  add({
    id: "s-minister",
    parent: "state-admin",
    level: "state",
    kind: "elected",
    title: "Minister in charge",
    aka: "state minister",
    short: "Sets the department's policy direction and answers for it in the Legislature.",
    what: "The minister to whom the department is allocated.",
    does: ["Gives policy direction to the department.", "Takes major proposals to the state Cabinet.", "Answers in the Legislature for the department."],
    chosen: "Appointed by the Governor on the Chief Minister's advice.",
    answers: "To the Legislative Assembly and the Chief Minister.",
    example: "Announcing a new state scholarship in the Assembly.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["coi", "Art. 164, 166"]]
  });

  add({
    id: "s-secretary",
    parent: "state-admin",
    level: "state",
    kind: "appointed",
    title: "Additional Chief Secretary / Principal Secretary / Secretary",
    aka: "ACS Principal Secretary Secretary department head",
    short: "Administrative head of the department in the state secretariat; advises the minister.",
    what: "The senior officer heading the department in the secretariat. The title depends on the officer's seniority and the state.",
    does: ["Advises the minister on policy.", "Oversees the department, its budget and its field offices.", "Coordinates with other departments and with the Chief Secretary."],
    chosen: "Usually a senior IAS officer, posted by the state government.",
    answers: "To the minister in charge; coordinates with the Chief Secretary.",
    varies: "The title depends on the state and the officer's seniority.",
    example: "Issuing a government order that sets the rules for a new scheme.",
    upsc: { pre: "", mains: "", syl: "civil" },
    src: [["states"]]
  });

  add({
    id: "s-hod",
    parent: "state-admin",
    level: "state",
    kind: "appointed",
    title: "Commissioner or Director of the department",
    aka: "head of department directorate commissionerate",
    short: "Heads the department's field organisation, where one exists.",
    what: "The head of department who runs services across the state, such as a Director of Public Health or a Commissioner of School Education.",
    does: ["Runs the department's services and staff across the state.", "Monitors regional and district offices."],
    chosen: "A senior officer appointed by the state government; sometimes an IAS officer, sometimes a specialist.",
    answers: "To the department's Secretary.",
    varies: "Whether the head is called a Commissioner or a Director, and what they control, depends on the state and the department.",
    example: "A Directorate of Public Health running vaccination campaigns through district health officers.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["states"], ["tn"]]
  });

  add({
    id: "s-regional",
    parent: "state-admin",
    level: "state",
    kind: "appointed",
    title: "Regional and district offices",
    aka: "regional office district office",
    short: "Carry the department's work to regions and districts.",
    what: "The department's offices below the state level.",
    does: ["Supervise field staff and institutions such as schools or health centres.", "Report progress to the head of department."],
    chosen: "Officers appointed by the state government.",
    answers: "Through the department's own chain to the head of department.",
    works: "Coordinate with the District Collector in district reviews.",
    varies: "Some departments have regional offices; others go straight to districts.",
    example: "A district education office approving the transfer of a teacher.",
    upsc: { pre: "", mains: "", syl: "exec" },
    src: [["states"]]
  });

  add({
    id: "s-field",
    parent: "state-admin",
    level: "state",
    kind: "appointed",
    title: "Field officers and public-service staff",
    aka: "teachers nurses agricultural officers engineers staff",
    short: "Deliver the department's services directly to people.",
    what: "Teachers, nurses, agricultural officers, engineers and other staff of the department.",
    does: ["Deliver services to people.", "Keep the records programmes depend on."],
    chosen: "Recruited by the state, often through the state Public Service Commission or a recruitment board.",
    answers: "To their department's local and district officers.",
    varies: "Titles, cadres and recruitment rules vary by state.",
    example: "An agricultural officer advising farmers on a new seed variety.",
    upsc: { pre: "", mains: "", syl: "policy" },
    src: [["states"]]
  });

  /* ------------------------------------------------------------ District */
  add({
    id: "district",
    parent: "constitution",
    level: "district",
    kind: "group",
    title: "District and field administration",
    aka: "district administration field administration Collectorate",
    short: "Where state and Union programmes meet citizens. A coordination and service-delivery layer, not one chain of command.",
    what: "Each state is divided into districts. In a district, several officers work side by side: the District Magistrate or Collector, the officers of each department, and the police. Each reports through their own structure; the District Magistrate coordinates many of them.",
    does: [
      "Deliver services and run government programmes.",
      "Maintain law and order, with the police.",
      "Respond to disasters and conduct elections."
    ],
    chosen: "Officers are posted by the state government; elected local bodies also work at this level.",
    answers: "Officers answer to their own departments and the state government.",
    varies: "Structure and title may vary by state.",
    example: "A flood relief camp may involve the Collector, the police, the health department and the local panchayat together.",
    upsc: {
      pre: "",
      mains: "The district as the cutting edge of administration; the Second Administrative Reforms Commission's recommendations on local governance.",
      syl: "gov"
    },
    src: [["states"], ["dopt"]]
  });

  add({
    id: "div-commissioner",
    parent: "district",
    level: "district",
    kind: "appointed",
    title: "Divisional Commissioner",
    aka: "Regional Commissioner division",
    short: "Regional coordination and oversight over a group of districts, where the state uses this role.",
    what: "A senior officer in charge of a division, a group of districts, in states that use divisions.",
    does: [
      "Reviews and coordinates the work of the District Collectors in the division, as state rules assign.",
      "Hears certain revenue appeals, where state law provides."
    ],
    chosen: "A senior IAS officer posted by the state government.",
    answers: "To the state government.",
    works: "Reports to the state government; coordinates and reviews the District Collectors of the division.",
    varies: "Not every state uses divisions or this role, and its powers come from each state's rules.",
    example: "Reviewing flood preparedness across all the districts in the division.",
    upsc: { pre: "", mains: "", syl: "gov" },
    src: [["states"]]
  });

  add({
    id: "dm",
    parent: "district",
    level: "district",
    kind: "appointed",
    title: "District Magistrate / District Collector / Deputy Commissioner",
    aka: "DM Collector DC District Collector Deputy Commissioner district head Section 163 prohibitory orders disaster",
    short: "Leads district administration: revenue, coordination of programmes and specific legal duties.",
    what: "The head of district administration. The title depends on the state: for example District Collector in Tamil Nadu, District Magistrate in Uttar Pradesh and Deputy Commissioner in Karnataka.",
    does: [
      "Revenue: land records, land revenue and related work.",
      "Coordinates government programmes in the district and reviews the work of department officers.",
      "Holds executive magistrate powers under the Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, which replaced the Code of Criminal Procedure (CrPC) from 1 July 2024. For example, prohibitory orders are now issued under Section 163 (formerly Section 144 of the CrPC).",
      "Chairs the District Disaster Management Authority (Disaster Management Act, 2005, Section 25).",
      "Usually serves as the District Election Officer, working under the Election Commission during elections."
    ],
    chosen: "Usually an IAS officer, posted by the state government.",
    answers: "To the state government; to the Election Commission for election work; to the courts for the legality of their orders.",
    works: "Reports to the state government, through the Revenue Department, the Chief Secretary and, where used, the Divisional Commissioner. Coordinates with the Superintendent of Police on law and order, but does not command police operations.",
    varies: "The DM's exact powers come from state laws and rules as well as central Acts.",
    example: "Ordering schools to close and opening relief camps when very heavy rain is forecast.",
    upsc: {
      pre: "The Collector, District Magistrate or Deputy Commissioner chairs the District Disaster Management Authority; where a Zilla Parishad exists, its chairperson is co-chairperson (Disaster Management Act, 2005, Section 25).",
      mains: "The changing role of the Collector: from revenue collection to development and coordination.",
      syl: "civil"
    },
    src: [["bnss", "Section 163"], ["dmact", "Section 25"], ["eci"], ["states"]]
  });

  add({
    id: "district-officers",
    parent: "district",
    level: "district",
    kind: "appointed",
    title: "District officers of departments",
    aka: "district health officer district education officer agriculture officer social welfare officer public works engineer",
    short: "Run their own department's programmes in the district and report through that department.",
    what: "Each department posts officers in the district, such as the district health officer, the district education officer, the agriculture officer, the social welfare officer and the public works engineers.",
    does: [
      "Run their department's schemes and institutions in the district.",
      "Supervise frontline staff such as teachers, health workers and engineers.",
      "Report progress at district review meetings chaired by the Collector."
    ],
    chosen: "Appointed by the state government, through the state Public Service Commission or departmental promotion.",
    answers: "To their own department's head office.",
    works: "Report through their own department (for example, to the state's Directorate of Public Health). Coordinate with the District Collector, who reviews programmes across departments.",
    varies: "Titles differ: for example, the head of school education in a district is the Chief Educational Officer in Tamil Nadu and the District Education Officer in many other states.",
    example: "The district health officer organises a vaccination campaign at primary health centres.",
    upsc: { pre: "", mains: "Coordination problems between departments at the district level.", syl: "policy" },
    src: [["states"], ["tn"]]
  });

  add({
    id: "sp",
    parent: "district",
    level: "district",
    kind: "appointed",
    title: "Superintendent of Police / Commissioner of Police",
    aka: "SP SSP Commissioner of Police CP police IPS commissionerate law and order",
    short: "Leads the police organisation under the state's police structure and law: a separate chain of command.",
    what: "The head of police in a district is the Superintendent of Police (SP), called Senior Superintendent (SSP) in some states. Many large cities have a Commissioner of Police instead, under a police commissionerate system.",
    does: [
      "Commands the district police: preventing and investigating crime and keeping public order.",
      "Supervises police stations through Deputy Superintendents and station officers.",
      "Coordinates with the District Magistrate on law and order."
    ],
    chosen: "Usually an officer of the Indian Police Service (IPS), posted by the state government.",
    answers: "To senior police officers and the state government; to the courts for investigations and arrests; to bodies such as human rights commissions.",
    works: "Police command runs through the police chain: SP → Deputy Inspector General (DIG) or Inspector General (IG) of the range → Director General of Police (DGP) → the state's Home Department. The SP coordinates with the District Magistrate, but police operations follow the police chain of command.",
    varies: "Police is a State List subject, so each state's police law decides how the district police relate to the District Magistrate. Under a commissionerate, the Commissioner of Police also holds some magisterial powers that elsewhere sit with the District Magistrate.",
    example: "When a theft is reported, the local police station registers and investigates the case under the SP's supervision.",
    upsc: {
      pre: "Public order and police are Entries 1 and 2 of the State List.",
      mains: "Police reform, including the Supreme Court's directions in the Prakash Singh case (2006).",
      syl: "police"
    },
    src: [["coi", "Seventh Schedule, List II, Entries 1–2"], ["mha"]]
  });

  add({
    id: "subdivision",
    parent: "district",
    level: "district",
    kind: "group",
    title: "Sub-division, taluk and block",
    aka: "sub-division taluk tehsil block mandal",
    short: "Smaller units inside a district for revenue, magisterial and development work.",
    what: "Districts are divided into sub-divisions and taluks (tehsils) for revenue and magisterial work, and into development blocks for rural development. These boundaries do not always match.",
    does: ["Bring revenue offices and development programmes closer to people."],
    chosen: "Officers are posted by the state government.",
    answers: "Through the revenue or rural development chain to the district.",
    works: "Revenue officers report to the Collector; block officers report through the rural development set-up.",
    varies: "The units, their names and their number vary by state.",
    example: "A villager goes to the taluk office for a land record and to the block office about a housing scheme.",
    upsc: { pre: "", mains: "", syl: "gov" },
    src: [["states"], ["tnrd"]]
  });

  add({
    id: "sdm",
    parent: "subdivision",
    level: "district",
    kind: "appointed",
    title: "Sub-Divisional Magistrate / Revenue Divisional Officer",
    aka: "SDM RDO Sub-Collector Assistant Collector",
    short: "Runs revenue and magisterial work in a sub-division.",
    what: "The officer in charge of a sub-division of a district.",
    does: [
      "Revenue administration in the sub-division.",
      "Executive magistrate powers under the BNSS, such as prohibitory orders, where empowered.",
      "Coordinates relief work and elections in the sub-division."
    ],
    chosen: "An IAS officer early in their career or a senior state civil service officer, posted by the state government.",
    answers: "To the Collector and the state government.",
    works: "Reports to the District Collector or Magistrate; supervises the Tahsildars.",
    varies: "Called Revenue Divisional Officer (RDO) or Sub-Collector in Tamil Nadu, and Sub-Divisional Magistrate (SDM) in many other states.",
    example: "Hearing a dispute about an entry in the land records.",
    upsc: { pre: "", mains: "", syl: "gov" },
    src: [["bnss", "Section 163"], ["tn"]]
  });

  add({
    id: "tehsildar",
    parent: "subdivision",
    level: "district",
    kind: "appointed",
    title: "Tahsildar / Tehsildar",
    aka: "Tehsildar Tahsildar Mamlatdar taluk office VAO Patwari Lekhpal village revenue officer",
    short: "Heads the taluk or tehsil office: land records, certificates and revenue.",
    what: "The revenue officer in charge of a taluk or tehsil.",
    does: [
      "Maintains land records and collects land revenue.",
      "Issues certificates, such as income certificates, as state rules provide.",
      "Supervises village-level revenue officials."
    ],
    chosen: "An officer of the state government.",
    answers: "To the Sub-Divisional Magistrate or Revenue Divisional Officer, and the Collector.",
    works: "Reports to the SDM or RDO; supervises village revenue officials.",
    varies: "Called Mamlatdar in Gujarat. Village revenue officials go by many names, such as Village Administrative Officer (VAO) in Tamil Nadu, Lekhpal in Uttar Pradesh and Patwari in several states.",
    example: "Issuing an income certificate a student needs to apply for a scholarship, where state rules give the taluk office this task.",
    upsc: { pre: "", mains: "", syl: "gov" },
    src: [["states"], ["tn"]]
  });

  add({
    id: "bdo",
    parent: "subdivision",
    level: "district",
    kind: "appointed",
    title: "Block Development Officer (BDO)",
    aka: "BDO block office rural development",
    short: "Runs rural development programmes in a block and supports the panchayats.",
    what: "The officer in charge of a development block.",
    does: [
      "Carries out rural development schemes in the block, such as rural employment and housing.",
      "Supports the block-level panchayat body and the village panchayats, as state law provides."
    ],
    chosen: "An officer of the state government.",
    answers: "To the district's rural development office or Zilla Parishad, and the state Rural Development Department.",
    works: "Reports through the rural development set-up; works with the block-level panchayat and the Collector.",
    varies: "How BDOs relate to panchayats depends on the state. In Tamil Nadu, BDOs work with the Panchayat Unions.",
    example: "Inspecting work sites under the rural employment programme.",
    upsc: { pre: "Development blocks began with the Community Development Programme of 1952.", mains: "", syl: "local" },
    src: [["panchayat"], ["tnrd"]]
  });

  add({
    id: "frontline",
    parent: "district",
    level: "district",
    kind: "appointed",
    title: "Frontline public servants",
    aka: "teachers ASHA Anganwadi workers nurses VAO village revenue officials junior engineers sanitation workers",
    short: "The people citizens actually meet: teachers, health workers, revenue staff and engineers.",
    what: "The staff who deliver services face to face: government school teachers, nurses, Accredited Social Health Activists (ASHAs), Anganwadi workers, village revenue officials, junior engineers and sanitation workers.",
    does: [
      "Deliver services: teaching, vaccination, nutrition, certificates and repairs.",
      "Collect the information that programmes depend on.",
      "Are often the first people citizens tell about a problem."
    ],
    chosen: "Recruited by state governments, local bodies or under scheme rules. Some, such as ASHAs and Anganwadi workers, are scheme-based workers paid honoraria or incentives rather than regular government employees.",
    answers: "To their supervisors; to citizens through grievance systems and social audits.",
    works: "Report to their own department's local officers, for example a health worker to the medical officer of the primary health centre.",
    varies: "Titles, terms of service and duties vary by state and scheme.",
    example: "An ASHA visits a pregnant woman to remind her about health check-ups.",
    upsc: { pre: "", mains: "Last-mile delivery and the workload and pay of frontline workers.", syl: "policy" },
    src: [["nhm"], ["states"]]
  });

  /* --------------------------------------------------------------- Local */
  add({
    id: "local",
    parent: "constitution",
    level: "local",
    kind: "group",
    title: "Local Government",
    aka: "local bodies panchayats municipalities 73rd 74th amendment third tier",
    short: "Elected panchayats in villages and municipalities in towns and cities, under the 73rd and 74th Amendments and state laws.",
    what: "The third tier of government. The 73rd and 74th Constitutional Amendments (1992) gave panchayats and municipalities constitutional status, but state laws decide most details, including which powers and funds they get.",
    does: [
      "Plan and provide local services such as water, sanitation, local roads and street lights.",
      "Carry out schemes for economic development and social justice, as state law allows.",
      "Give citizens a direct say through the Gram Sabha and ward committees."
    ],
    chosen: "Members are elected in elections held by the State Election Commission.",
    answers: "To local voters, and to the state government under state laws.",
    varies: "Structure and title may vary by state.",
    example: "Your Gram Panchayat or municipality decides where a new street light or water tap goes.",
    upsc: {
      pre: "The 73rd Amendment came into force on 24 April 1993 (marked as National Panchayati Raj Day); the 74th on 1 June 1993.",
      mains: "Devolution of the '3 Fs': funds, functions and functionaries.",
      syl: "local"
    },
    src: [["coi", "Parts IX and IXA"], ["panchayat"], ["mohua"]]
  });

  add({
    id: "rural",
    parent: "local",
    level: "local",
    kind: "group",
    title: "Rural local government (Panchayati Raj)",
    aka: "panchayat Panchayati Raj three-tier Eleventh Schedule",
    short: "Gram Sabha, village panchayat, block-level panchayat and district panchayat.",
    what: "Under Part IX of the Constitution, added by the 73rd Amendment, states set up panchayats at the village, intermediate (block) and district levels (Article 243B). The Eleventh Schedule lists 29 subjects states may give them. The 73rd Amendment provides the framework; state Panchayat Acts shape many details.",
    does: [
      "Plan for economic development and social justice in their area (Article 243G).",
      "Run local services and carry out schemes the state entrusts to them.",
      "Raise some taxes and fees where state law allows (Article 243H)."
    ],
    chosen: "Members are directly elected for five years (Article 243E).",
    answers: "To voters and the Gram Sabha, and to the state government under the state's Panchayat Act.",
    varies: "Structure and title may vary by state. A state with a population of 20 lakh or less need not have the intermediate level (Article 243B).",
    example: "A Gram Panchayat prepares its yearly development plan with the Gram Sabha.",
    upsc: {
      pre: "At least one-third of seats, and of chairperson posts, are reserved for women (Article 243D); many states reserve half by their own laws.",
      mains: "Panchayat finances, and elected women being represented by male relatives.",
      syl: "local"
    },
    src: [["coi", "Part IX, Art. 243–243O; Eleventh Schedule"], ["panchayat"]]
  });

  add({
    id: "gram-sabha",
    parent: "rural",
    level: "local",
    kind: "citizens",
    title: "Gram Sabha",
    aka: "village assembly voters social audit PESA",
    short: "All registered voters of a village: the base of local accountability.",
    what: "A body made up of all persons registered on the electoral roll of a village within the area of a village-level panchayat (Article 243(b)).",
    does: [
      "Discusses the panchayat's plans, budget and accounts, as state law provides (Article 243A).",
      "Helps choose beneficiaries for schemes and conduct social audits, where laws and scheme rules provide.",
      "In Scheduled Areas, has stronger powers under the Panchayats (Extension to Scheduled Areas) Act, 1996 (PESA)."
    ],
    chosen: "Not elected: every registered voter of the village is a member.",
    answers: "It is the body the elected panchayat answers to locally.",
    varies: "How often it meets and what it decides are set by state law.",
    example: "At a Gram Sabha meeting, villagers ask why a planned road has not been built.",
    upsc: {
      pre: "The Gram Sabha is defined in Article 243(b); its powers come from state law (Article 243A).",
      mains: "The Gram Sabha as an instrument of direct democracy.",
      syl: "local"
    },
    src: [["coi", "Art. 243(b), 243A"], ["panchayat"]]
  });

  add({
    id: "gram-panchayat",
    parent: "rural",
    level: "local",
    kind: "elected",
    title: "Gram Panchayat (village panchayat)",
    aka: "village panchayat ward members village council",
    short: "The elected village council: local planning and services.",
    what: "The elected body for a village or a group of villages.",
    does: [
      "Provides local services such as drinking water, street lights, village roads and sanitation, as state law assigns.",
      "Prepares the village development plan and carries out schemes entrusted to it.",
      "Keeps records and accounts, and collects local taxes where allowed."
    ],
    chosen: "Members are elected directly for five years (Articles 243C, 243E), in elections conducted by the State Election Commission (Article 243K).",
    answers: "To the Gram Sabha and voters, and to the state government under the state's Panchayat Act. Its accounts are audited as state law provides.",
    varies: "In Tamil Nadu it is called a Village Panchayat.",
    example: "Repairing a broken drinking-water pipeline in the village.",
    upsc: { pre: "If a panchayat is dissolved early, elections must be held within six months (Article 243E).", mains: "The capacity and finances of panchayats.", syl: "local" },
    src: [["coi", "Art. 243C, 243E, 243G, 243K"], ["tnrd"]]
  });

  add({
    id: "sarpanch",
    parent: "rural",
    level: "local",
    kind: "elected",
    title: "Sarpanch / Pradhan / Panchayat President",
    aka: "Mukhiya village president panchayat head",
    short: "Elected head of the village panchayat; the title varies by state.",
    what: "The chairperson of the village panchayat.",
    does: [
      "Presides over panchayat meetings.",
      "Leads the panchayat's work, including its use of funds, as state law provides.",
      "Represents the village to block and district officials."
    ],
    chosen: "Elected in the manner state law provides: directly by voters in many states, by the elected members in others (Article 243C(5)).",
    answers: "To the Gram Sabha and voters. State laws provide for removal, for example by a no-confidence motion.",
    varies: "Called Sarpanch, Pradhan, Mukhiya or Panchayat President, depending on the state.",
    example: "Calling a Gram Sabha meeting to discuss a new school building.",
    upsc: { pre: "The way village panchayat chairpersons are elected is left to state law (Article 243C(5)).", mains: "", syl: "local" },
    src: [["coi", "Art. 243C"], ["panchayat"]]
  });

  add({
    id: "panchayat-secretary",
    parent: "rural",
    level: "local",
    kind: "appointed",
    title: "Panchayat Secretary and local staff",
    aka: "Panchayat Secretary Panchayat Development Officer village staff",
    short: "Administrative support: records, accounts and meetings.",
    what: "The official who runs the panchayat's office.",
    does: [
      "Keeps records, minutes and accounts.",
      "Helps carry out the panchayat's decisions and schemes.",
      "Handles tasks such as registering births and deaths, where state rules assign them."
    ],
    chosen: "Appointed by the state government or the panchayat, depending on the state.",
    answers: "To the panchayat and to block-level officials, as state rules provide.",
    works: "Works for the panchayat and, depending on the state, reports to block officials.",
    varies: "Called Village Panchayat Secretary in Tamil Nadu and Panchayat Development Officer in Karnataka, among other titles.",
    example: "Recording a Gram Sabha's decisions in the minutes book.",
    upsc: { pre: "", mains: "Shortage of staff ('functionaries') in panchayats.", syl: "local" },
    src: [["panchayat"], ["tnrd"]]
  });

  add({
    id: "block-panchayat",
    parent: "rural",
    level: "local",
    kind: "elected",
    title: "Panchayat Samiti / Block Panchayat (intermediate level)",
    aka: "Panchayat Samiti Panchayat Union Mandal Parishad Taluk Panchayat Kshetra Panchayat block level",
    short: "The middle tier, covering a block of villages, where used.",
    what: "The intermediate level of panchayats, covering a block.",
    does: ["Plans and coordinates development across the block's villages.", "Carries out schemes entrusted by the state."],
    chosen: "Members are directly elected; the chairperson is elected by and from among the elected members (Article 243C(5)).",
    answers: "To voters and to the state government under its Panchayat Act.",
    varies: "Called Panchayat Union in Tamil Nadu, Mandal Parishad in Andhra Pradesh, Taluk Panchayat in Karnataka and Kshetra Panchayat in Uttar Pradesh. States with a population of 20 lakh or less need not have this level.",
    example: "Deciding which villages in the block get new school buildings first.",
    upsc: { pre: "The intermediate level is optional for states with a population of 20 lakh or less (Article 243B(2)).", mains: "", syl: "local" },
    src: [["coi", "Art. 243B, 243C"], ["panchayat"]]
  });

  add({
    id: "zilla-parishad",
    parent: "rural",
    level: "local",
    kind: "elected",
    title: "Zilla Parishad / District Panchayat",
    aka: "Zilla Parishad Zila Panchayat District Panchayat district level",
    short: "The district tier of panchayats: plans for rural areas across the district.",
    what: "The district level of panchayats.",
    does: ["Plans and coordinates development across the district's rural areas.", "Carries out schemes and supervises lower tiers, as state law provides."],
    chosen: "Members are directly elected; the chairperson is elected by and from among the elected members (Article 243C(5)). Many states post a Chief Executive Officer to run its administration.",
    answers: "To voters and to the state government under its Panchayat Act.",
    varies: "Called District Panchayat in Tamil Nadu and Zila Panchayat in Uttar Pradesh.",
    example: "Its chairperson is co-chairperson of the District Disaster Management Authority.",
    upsc: { pre: "The Zilla Parishad chairperson is co-chairperson of the District Disaster Management Authority (Disaster Management Act, 2005).", mains: "", syl: "local" },
    src: [["dmact", "Section 25"], ["panchayat"]]
  });

  add({
    id: "urban",
    parent: "local",
    level: "local",
    kind: "group",
    title: "Urban local government",
    aka: "municipality corporation Twelfth Schedule urban local bodies",
    short: "Municipal Corporations, Municipalities and Nagar Panchayats.",
    what: "Under Part IXA of the Constitution, added by the 74th Amendment, states set up three kinds of urban local bodies (Article 243Q). The Twelfth Schedule lists 18 subjects states may give them, such as urban planning, water supply, public health and solid waste management. The 74th Amendment provides the framework; state municipal laws shape many details.",
    does: [
      "Provide civic services: water, sanitation, solid waste, local roads, street lights and building regulation.",
      "Plan for the economic and social development of the town or city, as state law allows."
    ],
    chosen: "Councillors are elected in elections held by the State Election Commission (Article 243ZA).",
    answers: "To voters, and to the state government under its municipal laws.",
    varies: "Structure and title may vary by state.",
    example: "Your city corporation approves building plans and collects property tax.",
    upsc: {
      pre: "Wards Committees are required in municipalities with a population of three lakh or more (Article 243S); Metropolitan Planning Committees in metropolitan areas of 10 lakh or more (Article 243ZE).",
      mains: "Urban governance: weak mayors and municipal finances.",
      syl: "local"
    },
    src: [["coi", "Part IXA, Art. 243P–243ZG; Twelfth Schedule"], ["mohua"]]
  });

  add({
    id: "municipal-bodies",
    parent: "urban",
    level: "local",
    kind: "elected",
    title: "Municipal Corporation, Municipality or Nagar Panchayat",
    aka: "corporation municipal council municipality nagar panchayat town panchayat",
    short: "The type depends on the size and character of the area, as the state decides.",
    what: "Article 243Q provides for a Nagar Panchayat for an area in transition from rural to urban, a Municipal Council for a smaller urban area and a Municipal Corporation for a larger urban area. The Governor specifies the type, considering factors such as population, density and revenue.",
    does: ["Take local decisions through the elected council.", "Approve the local budget and levy the taxes and fees state law allows."],
    chosen: "Ward councillors are elected directly for five years (Articles 243R, 243U).",
    answers: "To voters, and to the state government under its municipal laws.",
    varies: "Names differ: for example, a Nagar Panchayat is called a Town Panchayat in Tamil Nadu.",
    example: "A fast-growing town may be upgraded from a Nagar Panchayat to a Municipality.",
    upsc: { pre: "Article 243Q: three types of urban local bodies.", mains: "", syl: "local" },
    src: [["coi", "Art. 243Q, 243R, 243U"], ["mohua"]]
  });

  add({
    id: "mayor",
    parent: "urban",
    level: "local",
    kind: "elected",
    title: "Mayor / Chairperson",
    aka: "Mayor Chairperson Chairman city head",
    short: "Elected head of the urban local body; role and powers vary.",
    what: "The elected head of a Municipal Corporation (Mayor) or of a Municipality or Nagar Panchayat (Chairperson).",
    does: [
      "Presides over council meetings.",
      "Represents the city and leads the council's agenda.",
      "Holds the executive powers the state law gives; in many corporations, these rest mainly with the Municipal Commissioner."
    ],
    chosen: "Elected directly by voters in some states and by the councillors in others, as state law provides.",
    answers: "To the council and to voters.",
    varies: "How the Mayor is chosen, the term and the powers all depend on the state's municipal law.",
    example: "Chairing the council meeting that passes the city budget.",
    upsc: { pre: "", mains: "Directly elected mayors versus the commissioner system.", syl: "local" },
    src: [["mohua"], ["states"]]
  });

  add({
    id: "councillors",
    parent: "urban",
    level: "local",
    kind: "elected",
    title: "Councillors (ward members)",
    aka: "councillor ward member corporator",
    short: "Represent wards and take part in the council's decisions.",
    what: "Members of the municipal council, each elected from a ward.",
    does: [
      "Raise their ward's needs in the council.",
      "Vote on the budget, bye-laws and plans.",
      "Serve on committees, including Wards Committees in larger cities."
    ],
    chosen: "Elected directly from wards for five years (Articles 243R, 243U). Seats are reserved for Scheduled Castes, Scheduled Tribes and women (Article 243T).",
    answers: "To the voters of their ward.",
    example: "Raising blocked drains in the ward at a council meeting.",
    upsc: { pre: "At least one-third of seats are reserved for women (Article 243T).", mains: "", syl: "local" },
    src: [["coi", "Art. 243R–243U"]]
  });

  add({
    id: "municipal-commissioner",
    parent: "urban",
    level: "local",
    kind: "appointed",
    title: "Municipal Commissioner / Chief Officer",
    aka: "Commissioner Chief Officer Executive Officer administrative head",
    short: "Administrative head of the urban body, where the applicable law provides for the role.",
    what: "The appointed officer who runs the urban body's administration.",
    does: [
      "Runs the administration and its staff.",
      "Carries out the council's decisions and prepares the budget.",
      "In many corporations, holds the executive powers the state's municipal law gives the Commissioner."
    ],
    chosen: "Appointed by the state government; in large cities, usually an IAS officer.",
    answers: "To the council for carrying out its decisions, and to the state government, as the state law provides.",
    varies: "Commissioner in corporations; Commissioner or Chief Officer in municipalities; Executive Officer in some Nagar Panchayats.",
    example: "Ordering the removal of a building put up against the building rules.",
    upsc: { pre: "", mains: "The balance of power between elected councils and appointed commissioners.", syl: "local" },
    src: [["mohua"], ["states"]]
  });

  add({
    id: "municipal-staff",
    parent: "urban",
    level: "local",
    kind: "appointed",
    title: "Municipal departments and frontline staff",
    aka: "sanitation workers health officer city engineer water supply building regulation",
    short: "Sanitation, local roads, water, public health and building regulation, subject to law and the body's powers.",
    what: "The departments and staff that run civic services.",
    does: [
      "Collect and process solid waste and keep streets clean.",
      "Maintain local roads, drains and street lights.",
      "Supply water and handle public health tasks such as registering births and deaths.",
      "Check building plans against the rules."
    ],
    chosen: "Recruited by the local body or the state, as state law provides.",
    answers: "To their department heads and the Commissioner; to citizens through grievance systems.",
    works: "Work under the Commissioner or Chief Officer, through heads such as the health officer and the city engineer.",
    varies: "Which services a body runs depends on state law. In some cities a separate board runs water supply, for example the Chennai Metropolitan Water Supply and Sewerage Board.",
    example: "A sanitation worker's daily route decides when garbage is picked up from your street.",
    upsc: { pre: "Registration of births and deaths ('vital statistics') is one of the Twelfth Schedule subjects.", mains: "", syl: "local" },
    src: [["mohua"], ["coi", "Twelfth Schedule"]]
  });

  add({
    id: "local-commissions",
    parent: "local",
    level: "local",
    kind: "const",
    title: "State Election Commission and State Finance Commission",
    aka: "State Election Commission State Finance Commission SEC SFC local elections",
    short: "Conduct local body elections, and recommend how money is shared with local bodies.",
    what: "Two bodies created by the 73rd and 74th Amendments. The State Election Commission conducts panchayat and municipal elections (Articles 243K, 243ZA). The State Finance Commission reviews the finances of local bodies every five years (Articles 243I, 243Y).",
    does: [
      "Prepare electoral rolls for and conduct panchayat and municipal elections.",
      "Recommend how state taxes and grants are shared with local bodies."
    ],
    chosen: "The State Election Commissioner is appointed by the Governor. The State Finance Commission is constituted by the Governor.",
    answers: "The State Election Commissioner can be removed only in the same way as a High Court judge (Article 243K(2)). The Finance Commission's recommendations are laid before the State Legislature.",
    example: "Announcing the schedule for panchayat elections across the state.",
    upsc: { pre: "Panchayat and municipal elections are run by the State Election Commission, not the Election Commission of India.", mains: "", syl: "bodies" },
    src: [["coi", "Art. 243I, 243K, 243Y, 243ZA"]]
  });

  /* --------------------------------------------------------- Comparisons */
  const COMPARE = [
    { a: "president", b: "pm", key: "The President is the constitutional head in whose name the Union acts. The Prime Minister leads the Council of Ministers, which decides and runs government business and answers to the Lok Sabha." },
    { a: "governor", b: "cm", key: "The Governor is the state's constitutional head, appointed by the President. The Chief Minister leads the elected state government and answers to the Legislative Assembly." },
    { a: "u-minister", b: "u-secretary", key: "The Minister is the political leader who sets policy and answers to Parliament. The Secretary is the senior civil servant who advises the Minister and runs the department's administration." },
    { a: "dm", b: "sp", key: "The District Magistrate coordinates district administration and holds specific magisterial and statutory powers. The Superintendent of Police commands the district police through the police chain of command." },
    { a: "gram-sabha", b: "gram-panchayat", key: "The Gram Sabha is every registered voter of the village. The Gram Panchayat is the smaller elected body that answers to them." },
    { a: "mayor", b: "municipal-commissioner", key: "The Mayor is the elected head of the council. The Municipal Commissioner is the appointed administrative head who, in many corporations, holds the executive powers." }
  ];

  /* ----------------------------------------- How a decision reaches people */
  const FLOW = {
    example: "Example: a public health scheme, such as free screening for high blood pressure at local health centres.",
    steps: [
      { title: "Public need or issue", text: "Health data, citizens, the media or legislators show that many adults have undiagnosed high blood pressure.", nodes: [] },
      { title: "Policy proposal", text: "The ministry concerned drafts a proposal, consults other ministries and often the states.", nodes: ["u-secretary"] },
      { title: "Cabinet or competent authority decision", text: "Major schemes go to the Union Cabinet or one of its committees; smaller decisions can be taken by a minister or officer, as the Business Rules allow.", nodes: ["union-com"] },
      { title: "Budget and legal authority", text: "Money can be spent only after Parliament approves the budget and passes the Appropriation Act. Some schemes also need a new law.", nodes: ["parliament"] },
      { title: "Ministry or department instructions", text: "The ministry issues guidelines and releases funds.", nodes: ["union-ministries"] },
      { title: "State or local implementation (if applicable)", text: "Public health is a State List subject, so the state health department runs the scheme, often adding its own money and rules.", nodes: ["state-admin"] },
      { title: "District and frontline delivery", text: "District health officers and health-centre staff deliver it, with the Collector reviewing progress.", nodes: ["district-officers", "frontline"] },
      { title: "Citizen receives the service", text: "A person is screened free at a nearby health centre.", nodes: ["frontline"] },
      { title: "Checks", text: "Monitoring and reviews; audit by the CAG; questions and committees in the legislature; grievance systems such as CPGRAMS; Right to Information (RTI) requests; and court review where rights or laws are at stake.", nodes: ["cag", "parliament", "courts"] }
    ],
    routes: [
      { title: "The Union runs the service itself", text: "Passports are issued by the Ministry of External Affairs' own passport offices. No state or district step is involved.", node: "u-offices" },
      { title: "A state's own scheme", text: "Decided by the state Cabinet, funded in the state budget and delivered by state departments. No Union step is involved.", node: "state-com" },
      { title: "A local body's own decision", text: "A Gram Panchayat or municipality can act on matters state law gives it, using its own funds, after its own council decides.", node: "gram-panchayat" },
      { title: "A body with its own legal powers", text: "Some decisions are taken by statutory bodies and regulators under their own Acts, not by ministries.", node: "u-offices" }
    ],
    note: "The exact route differs by policy and scheme. Not every Union decision is carried out through the same state or local chain."
  };

  /* ------------------------------------------------------ Trace a scheme */
  const TRACE = {
    title: "Sample scheme: free screening for diabetes and high blood pressure at local health centres",
    caveat: "An illustrative example of how a Union health scheme carried out by the states often works. It is not a description of one particular real scheme.",
    steps: [
      { stage: "Proposal", q: "Health data show many adults have undiagnosed diabetes. Who prepares a scheme proposal at the Union level?", opts: ["The President's Secretariat", "The Union Ministry of Health and Family Welfare", "The Election Commission of India"], ans: 1, exp: "Ministries prepare proposals on the subjects allocated to them. The President acts on the advice of ministers and does not draft schemes.", node: "u-secretary" },
      { stage: "Decision", q: "It is a large new national scheme. Who approves it?", opts: ["The Comptroller and Auditor General", "The Supreme Court", "The Union Cabinet, or a Cabinet committee, as the Business Rules require"], ans: 2, exp: "Major policy decisions are taken by the Cabinet. The CAG audits the spending later, and courts review legality only if someone challenges it.", node: "union-com" },
      { stage: "Money", q: "Where does the legal authority to spend the money come from?", opts: ["Parliament's approval of the budget and the Appropriation Act", "An order of the District Collector", "A Gram Sabha resolution"], ans: 0, exp: "No money can be spent from the Consolidated Fund of India without an Appropriation Act passed by Parliament (Article 114).", node: "parliament" },
      { stage: "State", q: "Public health is in the State List. Who runs the screening in each state?", opts: ["The state's Legislative Council", "The state health department, under the state government", "The Union Health Ministry directly, in every village"], ans: 1, exp: "Union health schemes are usually carried out by state health departments, using Union guidelines and funds, often with a state share.", node: "state-admin" },
      { stage: "District", q: "In the district, who organises the screening at health centres?", opts: ["The district health officer, through the health department, with the Collector reviewing progress", "The Superintendent of Police", "The Divisional Commissioner, alone"], ans: 0, exp: "Department officers run their own programmes and report through their own department. The Collector coordinates and reviews; the police have no role here.", node: "district-officers" },
      { stage: "Delivery", q: "Who actually reaches the citizen?", opts: ["Members of Parliament", "The Cabinet Secretary", "Health-centre staff and community health workers such as ASHAs"], ans: 2, exp: "Frontline staff deliver the service: they screen people, keep records and follow up.", node: "frontline" },
      { stage: "Grievance", q: "A citizen was turned away without being screened. What is a proper way to complain?", opts: ["File a grievance on the state's grievance system or CPGRAMS, or seek information under the Right to Information Act", "Write to the Election Commission", "Ask the Governor to run the health centre"], ans: 0, exp: "Grievance systems and RTI requests help hold officials to account; the courts remain open if rights are violated. The Governor does not run state departments.", node: "frontline" },
      { stage: "Audit", q: "Who checks whether the scheme's money was spent properly?", opts: ["The Panchayat Secretary", "The Comptroller and Auditor General, whose reports go to the legislature", "The Lok Sabha Speaker, personally"], ans: 1, exp: "The CAG audits government spending and reports to the legislature, where the Public Accounts Committee examines the findings.", node: "cag" }
    ]
  };

  const GLOSSARY = [
    ["ACS", "Additional Chief Secretary"],
    ["ASHA", "Accredited Social Health Activist"],
    ["BDO", "Block Development Officer"],
    ["BNSS", "Bharatiya Nagarik Suraksha Sanhita, 2023 (replaced the CrPC)"],
    ["CAG", "Comptroller and Auditor General"],
    ["CPGRAMS", "Centralised Public Grievance Redress and Monitoring System"],
    ["CrPC", "Code of Criminal Procedure"],
    ["CSMOP", "Central Secretariat Manual of Office Procedure"],
    ["DARPG", "Department of Administrative Reforms and Public Grievances"],
    ["DC", "Deputy Commissioner"],
    ["DGP", "Director General of Police"],
    ["DIG", "Deputy Inspector General of Police"],
    ["DM", "District Magistrate"],
    ["DoPT", "Department of Personnel and Training"],
    ["ECI", "Election Commission of India"],
    ["IAS", "Indian Administrative Service"],
    ["IG", "Inspector General of Police"],
    ["IPS", "Indian Police Service"],
    ["MLA", "Member of the Legislative Assembly"],
    ["MP", "Member of Parliament"],
    ["MoS", "Minister of State"],
    ["PESA", "Panchayats (Extension to Scheduled Areas) Act, 1996"],
    ["RDO", "Revenue Divisional Officer"],
    ["RTI", "Right to Information"],
    ["SDM", "Sub-Divisional Magistrate"],
    ["SP", "Superintendent of Police"],
    ["SSP", "Senior Superintendent of Police"],
    ["UPSC", "Union Public Service Commission"],
    ["VAO", "Village Administrative Officer"]
  ];

  window.DD_GOV_TREE = { KINDS, LEVELS, SYL, SOURCES, NODES: N, COMPARE, FLOW, TRACE, GLOSSARY, CHECKED: "25 December 2026" };
})();
