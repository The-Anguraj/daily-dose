/* ==========================================================================
   Daily Dose — AI & Tech Lab content (js/tech-lab-data.js)
   Used by js/tech-lab.js and js/tech-lab-3d.js on ai-tech-lab.html.
   Facts here are long-settled ones (dates of inventions, laws, standard
   definitions). Keep news-dependent claims out of this file.
   ========================================================================== */

window.DD_TECH_LAB = {
  /* ---------- 3D step stories (js/tech-lab-3d.js) ---------- */
  SCENES: {
    chatbot: {
      title: "How a chatbot answers you",
      steps: [
        { label: "Your question", color: "#6d28d9", shape: "box", text: "You type: \"What is the capital of Tamil Nadu?\" The chatbot only ever sees this as text." },
        { label: "Tokens", color: "#7c3aed", shape: "cubes", text: "The text is cut into small pieces called tokens, roughly words or parts of words: \"What\", \" is\", \" the\", \" capital\"…" },
        { label: "Numbers", color: "#2563eb", shape: "grid", text: "Each token becomes a long list of numbers (an embedding). Words with similar meaning get similar numbers." },
        { label: "Transformer layers", color: "#0e7490", shape: "stack", text: "The numbers pass through many layers. In each, 'attention' lets every word look at the other words to understand context: capital + Tamil Nadu." },
        { label: "Next-word chances", color: "#047857", shape: "bars", text: "The model gives a chance to every possible next token: \"Chennai\" 92%, \"Madurai\" 3%… It picks one, adds it, and repeats." },
        { label: "Answer", color: "#b45309", shape: "box", text: "Word by word, the answer appears: \"The capital of Tamil Nadu is Chennai.\" It is a very good guess, not a looked-up fact, which is why chatbots can be wrong." }
      ]
    },
    internet: {
      title: "How your WhatsApp message travels",
      steps: [
        { label: "Your phone", color: "#6d28d9", shape: "phone", text: "You press send. The app locks the message with end-to-end encryption, so only your friend's phone can unlock it." },
        { label: "Mobile tower", color: "#7c3aed", shape: "tower", text: "Radio waves carry it to the nearest tower using 4G or 5G. 5G uses more radio bands, so it can carry more data faster." },
        { label: "Fibre network", color: "#2563eb", shape: "tube", text: "From the tower, light pulses in optical fibre carry the data across the city and country at very high speed." },
        { label: "Undersea cable", color: "#0e7490", shape: "tube", text: "To reach servers abroad, data travels through cables on the sea floor. Most international internet traffic goes this way, not by satellite." },
        { label: "Data centre", color: "#047857", shape: "stack", text: "A building full of servers receives the locked message and forwards it. With end-to-end encryption, the server cannot read it." },
        { label: "Friend's phone", color: "#b45309", shape: "phone", text: "It comes back through cables and a tower near your friend. Their phone unlocks it and shows the two blue ticks when it is read." }
      ]
    },
    code: {
      title: "From your code to the screen",
      steps: [
        { label: "Your code", color: "#6d28d9", shape: "box", text: "You write instructions in a language people can read, like Python: print(\"Vanakkam\")." },
        { label: "Translator", color: "#2563eb", shape: "stack", text: "A compiler (C, C++) translates the whole program before it runs. An interpreter (Python, JavaScript) translates and runs it step by step." },
        { label: "Machine code", color: "#0e7490", shape: "grid", text: "The computer only understands binary: patterns of 0s and 1s that stand for simple instructions." },
        { label: "Processor (CPU)", color: "#047857", shape: "chip", text: "The CPU does billions of these simple steps every second: fetch an instruction, decode it, execute it." },
        { label: "Output", color: "#b45309", shape: "box", text: "The result appears: \"Vanakkam\" on your screen. Every app you use works this way." }
      ]
    },
    phone: {
      title: "Inside your phone",
      parts: [
        { id: "screen", label: "Touch screen", color: "#2563eb", pos: [0, 0, 0.16], size: [1.5, 2.9, 0.04], text: "A capacitive touch screen senses the tiny electric charge of your finger. It is a grid of sensors under the glass." },
        { id: "chip", label: "Main chip (SoC)", color: "#6d28d9", pos: [0.25, 0.65, 0.02], size: [0.55, 0.55, 0.12], text: "The 'system on a chip' holds the CPU, the graphics processor and often an NPU, a part built to run AI tasks like face unlock and photo improvement on the phone itself." },
        { id: "battery", label: "Battery", color: "#047857", pos: [0, -0.55, 0], size: [1.2, 1.3, 0.1], text: "A lithium-ion battery. The 2019 Nobel Prize in Chemistry was awarded for developing lithium-ion batteries." },
        { id: "camera", label: "Camera", color: "#b45309", pos: [-0.45, 1.15, -0.06], size: [0.32, 0.32, 0.12], text: "A sensor turns light into numbers. AI then combines several quick shots to reduce blur and noise (computational photography)." },
        { id: "gps", label: "GPS / NavIC receiver", color: "#0e7490", pos: [0.5, 1.2, 0], size: [0.3, 0.2, 0.06], text: "Listens to navigation satellites to find your location. India's own system is NavIC, built by ISRO." },
        { id: "modem", label: "Modem and SIM", color: "#be185d", pos: [-0.3, 0.6, 0.02], size: [0.35, 0.3, 0.08], text: "Talks to mobile towers over 4G or 5G. The SIM stores the identity that links the phone to your mobile number." },
        { id: "sensors", label: "Sensors", color: "#4d7c0f", pos: [0.45, -1.25, 0.02], size: [0.35, 0.18, 0.06], text: "An accelerometer and gyroscope sense movement and tilt, which rotates the screen and counts steps." },
        { id: "fingerprint", label: "Fingerprint sensor", color: "#9333ea", pos: [-0.45, -1.25, 0.02], size: [0.3, 0.18, 0.06], text: "Reads the ridges of your finger and compares them with the saved pattern, stored securely on the phone." }
      ]
    }
  },

  /* ---------- 1. Train your own AI ---------- */
  MANGO_TRUTH_CUT: 0.55,

  /* ---------- 3. Prompt practice lab ---------- */
  PROMPTS: [
    {
      task: "Learn about GST",
      weak: "explain gst",
      strong: "Explain GST to a Class 10 student in 5 short points. Include one example from buying a phone, and end with one line on why it matters for India.",
      weakOut: "GST (Goods and Services Tax) is an indirect tax levied on the supply of goods and services in India. It subsumed many indirect taxes such as excise duty, VAT and service tax, and is administered by…",
      strongOut: "1. GST is one tax on goods and services across India.\n2. It replaced many older taxes like VAT and service tax.\n3. Example: when you buy a phone, the shop adds GST to the price.\n4. It started on 1 July 2017.\n5. The GST Council, with Centre and States, decides the rates.\nWhy it matters: one national market, fewer tax barriers.",
      tips: ["Say who it is for (Class 10)", "Say the format (5 points)", "Ask for an example", "Say how to end"]
    },
    {
      task: "Revise a topic before the exam",
      weak: "photosynthesis notes",
      strong: "Make a 1-page revision note on photosynthesis for NEET: the equation, where it happens, light and dark reactions in 3 lines each, and 3 likely MCQ traps.",
      weakOut: "Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesise foods from carbon dioxide and water. Photosynthesis in plants generally involves the green pigment chlorophyll…",
      strongOut: "Equation: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (light, chlorophyll)\nWhere: chloroplasts. Light reactions in thylakoids; dark reactions (Calvin cycle) in stroma.\nLight reactions: water splits, O₂ released, ATP and NADPH made.\nDark reactions: CO₂ fixed into sugar using ATP and NADPH.\nMCQ traps: O₂ comes from water, not CO₂ · Calvin cycle needs no direct light but needs products of light reactions · RuBisCO fixes CO₂.",
      tips: ["Name the exam", "Ask for structure", "Ask for traps and mistakes"]
    },
    {
      task: "Write a leave letter",
      weak: "write leave letter",
      strong: "Write a short, polite leave letter to my class teacher for 2 days (12–13 March) because of fever. Use simple English, my name is Priya, Class 9 B.",
      weakOut: "Dear Sir/Madam, I am writing to request leave for [number] days due to [reason]. I will be grateful if you grant me leave from [date] to [date]…",
      strongOut: "Respected Ma'am,\nI am Priya of Class 9 B. I have fever and the doctor has advised rest, so I request leave for two days, 12 and 13 March. I will complete the missed work.\nThank you.\nYours obediently,\nPriya",
      tips: ["Give the real details", "Say the tone (polite, simple)", "Give names and dates so there are no blanks"]
    },
    {
      task: "Check a fact",
      weak: "is it true 5g causes corona",
      strong: "A WhatsApp message says 5G towers spread COVID-19. Explain in 4 simple lines whether this is true, what the science says, and which official sources I can check.",
      weakOut: "No.",
      strongOut: "This is false. COVID-19 is caused by a virus that spreads between people, mostly through droplets in the air.\n5G uses radio waves, which cannot carry or create viruses.\nThe virus also spread in places with no 5G at all.\nCheck: WHO myth-busters and PIB Fact Check.",
      tips: ["Give the claim's source", "Ask for the reasoning, not just yes or no", "Ask where to verify"]
    }
  ],

  /* ---------- 4. Spot the deepfake ---------- */
  FAKES: [
    { kind: "call", who: "Unknown number · +92…", body: "Voice sounds exactly like your uncle: \"I've been arrested, send ₹50,000 by UPI right now, don't tell anyone.\"", fake: true, signs: ["Urgent money request", "Asks for secrecy", "Unknown number even though it's 'family'", "Voice cloning needs only a few seconds of someone's audio"], tip: "Hang up and call your uncle back on the number you already have." },
    { kind: "sms", who: "VK-SBIINF", body: "Dear customer your KYC is expired, account will be blocked today. Update now: sbi-kyc-update.co/in", fake: true, signs: ["Fake-looking link, not the bank's official site", "Threat of blocking today", "Banks do not ask for KYC through links"], tip: "Never click. Open your bank's official app or visit the branch." },
    { kind: "sms", who: "AD-IRCTCi", body: "Your PNR 4512xxxx: Coach S4, Berth 32 confirmed. Have a happy journey. -IRCTC", fake: false, signs: ["No link, no request for money or details", "Just information about a booking you made"], tip: "Real alerts give information. Fakes push you to click, pay or share an OTP." },
    { kind: "video", who: "Forwarded many times", body: "Video of a famous cricketer 'recommending' a betting app. His lips don't quite match the words and he blinks oddly.", fake: true, signs: ["Lips out of sync with speech", "Odd blinking or stiff face", "Celebrity selling a betting or investment app", "Forwarded many times, no news source"], tip: "Search the claim on a trusted news site or PIB Fact Check before sharing." },
    { kind: "image", who: "News site", body: "Photo of a flooded street in Chennai, published by a major newspaper with the photographer's name, date and place.", fake: false, signs: ["Named source and photographer", "Date and place given", "Other outlets report the same flood"], tip: "Real news can be traced back to a source. Reverse image search shows where a photo first appeared." },
    { kind: "image", who: "Instagram reel", body: "Picture of a 'new ₹1000 note launched today'. The text on the note is slightly blurry and one hand in the photo has six fingers.", fake: true, signs: ["Blurry or garbled text", "Extra fingers: a common AI image mistake", "Big announcement with no RBI or news source"], tip: "New notes are announced by the RBI. Check rbi.org.in or PIB." }
  ],

  /* ---------- 6. Tech family tree ---------- */
  FAMILY: [
    { id: "computing", label: "Computing", parent: null, text: "Machines that follow instructions to process data. Everything below grows from here." },
    { id: "internet", label: "Internet", parent: "computing", text: "A worldwide network of computers that talk using shared rules (TCP/IP)." },
    { id: "web", label: "World Wide Web", parent: "internet", text: "Pages linked by hyperlinks, viewed in a browser. Invented by Tim Berners-Lee at CERN (proposed 1989)." },
    { id: "cloud", label: "Cloud computing", parent: "internet", text: "Using computers in big data centres over the internet instead of your own machine." },
    { id: "iot", label: "Internet of Things", parent: "internet", text: "Everyday objects with sensors that connect online: smart meters, FASTag, fitness bands." },
    { id: "ai", label: "Artificial Intelligence", parent: "computing", text: "Computers doing tasks that normally need human thinking." },
    { id: "ml", label: "Machine learning", parent: "ai", text: "AI that learns patterns from data instead of only following written rules." },
    { id: "dl", label: "Deep learning", parent: "ml", text: "Machine learning with many-layered neural networks. Powers image and speech recognition." },
    { id: "llm", label: "Large language models", parent: "dl", text: "Deep learning models trained on huge text to predict the next word. Behind chatbots." },
    { id: "genai", label: "Generative AI", parent: "dl", text: "Models that create new text, images, audio or video." },
    { id: "robotics", label: "Robotics", parent: "ai", text: "Machines that sense and move in the real world, often using AI to see and plan." },
    { id: "crypto", label: "Cryptography", parent: "computing", text: "Maths that locks data so only the right people can read it. Protects UPI and WhatsApp." },
    { id: "blockchain", label: "Blockchain", parent: "crypto", text: "A shared record copied across many computers, very hard to change secretly." }
  ],

  /* ---------- 7. Timeline ---------- */
  TIMELINE: [
    { y: 1947, t: "Transistor invented", d: "Bardeen, Brattain and Shockley at Bell Labs built the transistor, the tiny switch inside every chip." },
    { y: 1950, t: "Turing's 'imitation game'", d: "Alan Turing asked 'Can machines think?' and proposed a test, now called the Turing test." },
    { y: 1956, t: "'Artificial intelligence' named", d: "The Dartmouth workshop, proposed by John McCarthy and others, gave the field its name." },
    { y: 1958, t: "Integrated circuit", d: "Jack Kilby showed the first working integrated circuit: many parts on one piece of semiconductor." },
    { y: 1969, t: "ARPANET's first message", d: "Two US university computers exchanged a message over ARPANET, the network that grew into the internet." },
    { y: 1971, t: "First microprocessor", d: "Intel 4004: a whole processor on one chip." },
    { y: 1975, t: "Aryabhata launched", d: "India's first satellite, built by ISRO, launched on 19 April 1975 from the Soviet Union." },
    { y: 1983, t: "Internet switches to TCP/IP", d: "On 1 January 1983 ARPANET adopted TCP/IP, the rules the internet still uses." },
    { y: 1989, t: "World Wide Web proposed", d: "Tim Berners-Lee proposed the web at CERN. It opened to the public in 1991." },
    { y: 1995, t: "Public internet in India", d: "VSNL started public internet access in India on 15 August 1995." },
    { y: 1997, t: "Deep Blue beats Kasparov", d: "IBM's computer defeated the reigning world chess champion in a match." },
    { y: 2007, t: "iPhone and the touch era", d: "The first iPhone made the touch-screen smartphone mainstream." },
    { y: 2012, t: "Deep learning takes off", d: "A neural network called AlexNet won the ImageNet challenge by a wide margin, starting the deep-learning boom." },
    { y: 2016, t: "UPI and AlphaGo", d: "NPCI launched UPI in India. DeepMind's AlphaGo beat Go champion Lee Sedol 4–1." },
    { y: 2017, t: "The Transformer", d: "Google researchers published 'Attention Is All You Need', the design behind today's chatbots." },
    { y: 2022, t: "ChatGPT and 5G in India", d: "ChatGPT was released in November. 5G services launched in India in October." },
    { y: 2023, t: "DPDP Act", d: "India passed the Digital Personal Data Protection Act. Chandrayaan-3 landed near the Moon's south pole." },
    { y: 2024, t: "IndiaAI Mission", d: "The Union Cabinet approved the IndiaAI Mission in March, for computing capacity, datasets, startups and skills." }
  ],

  /* ---------- 10. India tech stack ---------- */
  STACK: [
    { name: "Aadhaar", icon: "🪪", who: "UIDAI", year: "2009 (UIDAI set up)", what: "A 12-digit identity number linked to fingerprints, iris and face. Used to verify who you are for subsidies, SIMs and bank accounts.", exam: "The Aadhaar Act was passed in 2016. In the Puttaswamy case (2017) the Supreme Court held privacy to be a fundamental right." },
    { name: "UPI", icon: "💸", who: "NPCI", year: "2016", what: "Instant bank-to-bank payments with a phone number or QR code, any time.", exam: "NPCI is promoted by RBI and the Indian Banks' Association. UPI runs on the idea of interoperability: any app, any bank." },
    { name: "DigiLocker", icon: "📁", who: "MeitY", year: "2015", what: "A government cloud locker for official documents: mark sheets, licence, Aadhaar, PAN.", exam: "Documents issued through DigiLocker are legally valid like originals, under the IT rules." },
    { name: "Bhashini", icon: "🗣️", who: "MeitY", year: "2022", what: "AI translation, speech-to-text and text-to-speech for Indian languages.", exam: "Part of the National Language Translation Mission. Aims to bring the internet to people in their own language." },
    { name: "ONDC", icon: "🛒", who: "DPIIT (Commerce)", year: "2021", what: "An open network so any buyer app can reach any seller, instead of one platform controlling both.", exam: "Example of 'digital public infrastructure' applied to e-commerce." },
    { name: "FASTag", icon: "🚗", who: "NHAI / NPCI", year: "Mandatory from 2021", what: "An RFID sticker on the windscreen that pays tolls automatically without stopping.", exam: "RFID = Radio Frequency Identification. An everyday Internet of Things example." },
    { name: "e-Sanjeevani", icon: "🩺", who: "Ministry of Health", year: "2019", what: "Free online doctor consultations, connecting village health centres with specialists.", exam: "Telemedicine example for GS-II health and GS-III technology answers." },
    { name: "IndiaAI Mission", icon: "🤖", who: "MeitY", year: "2024", what: "A national programme for shared AI computing, datasets, Indian AI models, startups and skills.", exam: "Approved by the Union Cabinet in March 2024." }
  ],

  /* ---------- 11. Tech in daily India ---------- */
  DAILY: [
    { t: "Crop disease from a photo", tech: "Image recognition (deep learning)", d: "A farmer photographs a sick leaf; an app trained on thousands of leaves suggests the likely disease and treatment." },
    { t: "UPI fraud alerts", tech: "Machine learning on payment patterns", d: "Banks flag payments that look unusual for you, such as a big transfer at 3 a.m. to a new account." },
    { t: "Village telemedicine", tech: "Video calls, cloud records", d: "A health worker connects a patient with a doctor in a city hospital through e-Sanjeevani." },
    { t: "Traffic on Maps", tech: "Location data and prediction", d: "Phones share anonymous speed data; the app predicts jams and suggests faster routes." },
    { t: "Weather and cyclone warnings", tech: "Satellites and supercomputers", d: "IMD combines satellite images and computer models to warn coastal districts days ahead." },
    { t: "Talking to apps in Tamil", tech: "Speech recognition and translation", d: "Voice typing and tools like Bhashini turn speech into text and translate it." }
  ],

  /* ---------- 12. Word bank ---------- */
  WORDS: [
    ["Algorithm", "படிமுறை", "Step-by-step instructions to solve a problem."],
    ["Artificial Intelligence", "செயற்கை நுண்ணறிவு", "Computers doing tasks that need human-like thinking."],
    ["Machine learning", "இயந்திரக் கற்றல்", "AI that learns patterns from data."],
    ["Deep learning", "ஆழ்ந்த கற்றல்", "Machine learning with many-layered neural networks."],
    ["Neural network", "நரம்பியல் வலையமைப்பு", "Layers of simple maths units, loosely inspired by brain cells."],
    ["Large language model", "பெரிய மொழி மாதிரி", "AI trained on huge text to predict the next word."],
    ["Generative AI", "உருவாக்கும் AI", "AI that creates new text, images, audio or video."],
    ["Prompt", "தூண்டுகை", "The instruction you give an AI tool."],
    ["Token", "டோக்கன்", "A small piece of text an AI model reads, about a word."],
    ["Training data", "பயிற்சித் தரவு", "Examples an AI learns from."],
    ["Bias", "சார்புநிலை", "Unfair results caused by one-sided data or design."],
    ["Deepfake", "டீப்ஃபேக் (போலிக் காணொளி)", "AI-made fake video, image or voice of a real person."],
    ["Chatbot", "அரட்டை இயந்திரம்", "A program you talk to in everyday language."],
    ["Computer vision", "கணினிப் பார்வை", "AI that understands images and video."],
    ["Natural language processing", "இயல் மொழி செயலாக்கம்", "AI that understands and produces human language."],
    ["Robotics", "இயந்திரனியல்", "Machines that sense and act in the physical world."],
    ["Automation", "தானியக்கம்", "Machines doing tasks without a person at each step."],
    ["CPU", "மையச் செயலகம்", "Central Processing Unit: the computer's main processor."],
    ["GPU", "வரைகலைச் செயலி", "Processor that does many calculations at once; used for AI."],
    ["Semiconductor", "குறைக்கடத்தி", "Material like silicon used to make chips."],
    ["Transistor", "திரிதடையம்", "A tiny electronic switch; chips hold billions."],
    ["RAM", "தற்காலிக நினைவகம்", "Fast short-term memory that clears when power goes off."],
    ["Storage", "சேமிப்பகம்", "Long-term memory such as SSD or hard disk."],
    ["Binary", "இருநிலை எண்முறை", "Number system with only 0 and 1."],
    ["Byte", "பைட்", "8 bits. 1 KB = 1024 bytes in the traditional binary count."],
    ["Operating system", "இயக்க முறைமை", "Software that runs the device: Android, Windows, Linux."],
    ["Software", "மென்பொருள்", "Programs and apps that run on hardware."],
    ["Hardware", "வன்பொருள்", "The physical parts of a computer."],
    ["Internet", "இணையம்", "The worldwide network of connected computers."],
    ["IP address", "IP முகவரி", "A number that identifies a device on a network."],
    ["Browser", "உலாவி", "App to open websites: Chrome, Firefox."],
    ["Cloud computing", "மேகக் கணிமை", "Using computers in data centres over the internet."],
    ["Data centre", "தரவு மையம்", "A building full of servers."],
    ["Server", "சேவையகம்", "A computer that serves data to other devices."],
    ["Bandwidth", "அலைக்கற்றை அகலம்", "How much data a connection can carry per second."],
    ["5G", "ஐந்தாம் தலைமுறை", "Fifth-generation mobile network: faster, lower delay."],
    ["Optical fibre", "ஒளியிழை", "Glass cable that carries data as light."],
    ["Internet of Things", "பொருட்களின் இணையம்", "Everyday objects connected online with sensors."],
    ["RFID", "RFID", "Radio Frequency Identification, as in FASTag."],
    ["Cyber security", "இணையப் பாதுகாப்பு", "Protecting systems and data from attacks."],
    ["Phishing", "ஃபிஷிங் மோசடி", "Fake messages that trick you into giving details."],
    ["Malware", "தீம்பொருள்", "Harmful software such as viruses and ransomware."],
    ["Encryption", "மறையாக்கம்", "Locking data so only the right person can read it."],
    ["Two-factor authentication", "இரு-காரணி அங்கீகாரம்", "Login needing two proofs, like password + OTP."],
    ["Blockchain", "தொடர்சங்கிலி", "A shared, tamper-resistant digital record."],
    ["Cryptocurrency", "மறைகுறியீட்டு நாணயம்", "Digital money on a blockchain, not issued by a central bank."],
    ["Quantum computing", "குவாண்டம் கணிமை", "Computing with qubits that can hold 0 and 1 together."],
    ["Augmented reality", "மேம்படுத்திய மெய்ம்மை", "Digital objects shown over the real world through a camera."],
    ["Virtual reality", "மெய்நிகர் உண்மை", "A fully computer-made world seen through a headset."],
    ["Open source", "திறந்த மூலம்", "Software whose code anyone can see, use and improve."]
  ],

  /* ---------- 13. Mains debates ---------- */
  DEBATES: [
    { q: "Will AI take away more jobs than it creates in India?", for: ["Routine work in IT services, BPOs and data entry can be automated quickly.", "India's large young workforce depends on these entry-level jobs.", "Benefits may go mostly to firms that own AI, widening inequality."], against: ["New roles appear: AI trainers, data annotators, AI-assisted services.", "AI can raise productivity of small businesses and farmers.", "History: computers and the internet created more jobs than they removed."], way: "Skilling at scale (school AI literacy, reskilling through SWAYAM and Skill India), social protection for displaced workers, and human-in-the-loop rules in sensitive jobs." },
    { q: "Should deepfakes be banned outright?", for: ["They spread fake news and can sway elections.", "They are used for harassment and non-consensual images.", "Victims find it hard to remove content once it spreads."], against: ["The same tools help film, education and accessibility (dubbing, voice for the speech-impaired).", "A full ban is hard to enforce and may hurt free speech.", "Better to target harmful use than the technology."], way: "Punish harmful use under the IT Act and criminal law, require labels on AI-made media, fast takedown, and digital literacy." },
    { q: "Is data the 'new oil' that India must protect?", for: ["Data trains AI and creates economic value.", "Personal data can be misused for fraud or profiling.", "Data of Indians stored abroad raises sovereignty questions."], against: ["Unlike oil, data can be reused and shared without running out.", "Too many restrictions may slow startups and research.", "Open data can serve the public good, e.g. weather and maps."], way: "The DPDP Act 2023 sets consent and duties; build public datasets for research; balance privacy with innovation." },
    { q: "Should social media platforms be responsible for what users post?", for: ["Platforms profit from viral content, including harmful posts.", "They have the tools to detect and remove illegal content.", "Victims need quick remedies."], against: ["Too much liability makes platforms over-censor lawful speech.", "Billions of posts make perfect checking impossible.", "Free speech under Article 19(1)(a) must be protected."], way: "Safe-harbour protection with duties (grievance officers, quick takedown of unlawful content), transparency reports, and judicial oversight." },
    { q: "Should children's screen time and AI use be limited by law?", for: ["Too much screen time affects sleep, eyes and attention.", "AI homework tools can stop real learning.", "Children are more open to online harms."], against: ["Families and schools are better placed than laws.", "Digital skills are essential for the future.", "Hard to enforce; may widen the gap for poorer children who study online."], way: "Age-appropriate design rules, parental consent for children's data (as the DPDP Act requires), and digital wellbeing lessons in schools." }
  ],

  /* ---------- 14. Myth or fact (one a day) ---------- */
  MYTHS: [
    { s: "5G towers spread viruses.", fact: false, e: "Radio waves cannot carry or create viruses. Viruses spread between living hosts." },
    { s: "AI chatbots can make up facts that sound true.", fact: true, e: "This is called 'hallucination'. Always check important facts in a trusted source." },
    { s: "Incognito mode makes you invisible online.", fact: false, e: "It only stops your browser saving history on the device. Websites and your network can still see you." },
    { s: "Charging your phone overnight ruins the battery immediately.", fact: false, e: "Modern phones stop or slow charging when full. Heat is the bigger enemy of batteries." },
    { s: "A strong password plus OTP is safer than a password alone.", fact: true, e: "Two-factor authentication means a stolen password alone is not enough." },
    { s: "Bank staff may ask for your OTP to 'verify' your account.", fact: false, e: "No real bank asks for your OTP, PIN or CVV. Anyone asking is a fraudster. Report on 1930." },
    { s: "AI understands the world exactly the way humans do.", fact: false, e: "Today's AI finds patterns in data; it has no feelings or lived experience." },
    { s: "Most international internet traffic travels through undersea cables.", fact: true, e: "Satellites carry only a small share; sea-floor fibre cables carry most of it." },
    { s: "Deleting a WhatsApp message for everyone guarantees no one saw it.", fact: false, e: "People may have read it, taken a screenshot or seen it in a notification already." },
    { s: "Computers store everything as 0s and 1s.", fact: true, e: "Text, photos, songs and videos are all stored as binary patterns." },
    { s: "Public Wi-Fi is always safe for banking.", fact: false, e: "Open networks can be watched. Use mobile data or a trusted network for payments." },
    { s: "Learning to code needs very advanced maths.", fact: false, e: "Most beginner programming needs only school-level logic and arithmetic." },
    { s: "A photo can be checked with reverse image search.", fact: true, e: "Tools like Google Lens show where an image appeared before, catching old photos passed off as new." },
    { s: "More megapixels always mean a better camera.", fact: false, e: "Sensor size, lens and processing matter as much as megapixels." }
  ],

  /* ---------- 15 + coding careers ---------- */
  CAREERS: [
    { role: "Data analyst", does: "Turns data into charts and answers for businesses and government.", learn: "Excel, SQL, Python, statistics", path: "Any degree + analytics courses" },
    { role: "Machine learning engineer", does: "Builds and trains AI models and puts them into apps.", learn: "Python, maths (linear algebra, probability), ML libraries", path: "B.E./B.Tech CS or maths/stats degree" },
    { role: "AI ethics and policy", does: "Checks AI for fairness, privacy and law; writes rules.", learn: "Law or public policy + AI basics", path: "Law, public policy, social science" },
    { role: "Data annotator / AI trainer", does: "Labels data and rates AI answers so models learn.", learn: "Careful reading, language skills, domain knowledge", path: "Entry-level; good for language experts" },
    { role: "Cyber security analyst", does: "Protects systems from attacks and investigates incidents.", learn: "Networking, Linux, security basics", path: "Degree + certifications" },
    { role: "Web developer", does: "Builds websites and web apps like this one.", learn: "HTML, CSS, JavaScript", path: "Self-learning, diploma or degree" },
    { role: "App developer", does: "Makes Android and iPhone apps.", learn: "Kotlin (Android), Swift (iPhone), or Flutter/Dart", path: "Self-learning or CS degree" },
    { role: "Cloud engineer", does: "Runs apps on cloud servers so they stay fast and online.", learn: "Linux, networking, a cloud platform", path: "Degree + cloud certifications" }
  ],
  COURSES: [
    { name: "SWAYAM", url: "https://swayam.gov.in/", d: "Free online courses from Indian universities and IITs, with optional certificates." },
    { name: "NPTEL", url: "https://nptel.ac.in/", d: "Free engineering and science courses from IITs and IISc, including programming and AI." },
    { name: "freeCodeCamp", url: "https://www.freecodecamp.org/", d: "Free self-paced coding lessons and projects: web, Python, data." },
    { name: "Python.org tutorial", url: "https://docs.python.org/3/tutorial/", d: "The official beginner tutorial for Python." },
    { name: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Learn", d: "Free guides to HTML, CSS and JavaScript." }
  ],

  /* ---------- Learn to code: language map ---------- */
  LANGUAGES: [
    { name: "Python", icon: "🐍", ease: 1, use: "AI, data, automation, school CS (CBSE)", app: "Instagram's backend, many AI tools", sample: "print(\"Vanakkam\")" },
    { name: "JavaScript", icon: "🌐", ease: 2, use: "Websites and web apps", app: "Every interactive website, including Daily Dose", sample: "console.log(\"Vanakkam\");" },
    { name: "HTML & CSS", icon: "🎨", ease: 1, use: "Structure and style of web pages (markup, not full programming)", app: "Every web page", sample: "<h1>Vanakkam</h1>" },
    { name: "Java", icon: "☕", ease: 3, use: "Banking systems, big company software, older Android apps", app: "Many bank and government back-end systems", sample: "System.out.println(\"Vanakkam\");" },
    { name: "C", icon: "⚙️", ease: 4, use: "Operating systems, embedded devices, engineering basics", app: "Parts of Linux and Windows, microcontrollers", sample: "printf(\"Vanakkam\\n\");" },
    { name: "C++", icon: "🚀", ease: 4, use: "Games, fast software, competitive programming", app: "Game engines, browsers", sample: "std::cout << \"Vanakkam\";" },
    { name: "SQL", icon: "🗃️", ease: 2, use: "Asking questions of databases", app: "Every app that stores data", sample: "SELECT name FROM students;" },
    { name: "Kotlin", icon: "📱", ease: 3, use: "Android apps", app: "Modern Android apps", sample: "println(\"Vanakkam\")" },
    { name: "Swift", icon: "🍎", ease: 3, use: "iPhone and Mac apps", app: "iOS apps", sample: "print(\"Vanakkam\")" },
    { name: "R", icon: "📊", ease: 3, use: "Statistics and research data", app: "Research papers, data reports", sample: "print(\"Vanakkam\")" }
  ],

  /* ---------- Which language first? quiz ---------- */
  WHICH: [
    { q: "What do you most want to build?", opts: [["A website or web app", { JavaScript: 3 }], ["AI or data projects", { Python: 3 }], ["Android apps", { Kotlin: 3 }], ["Games", { "C++": 3 }]] },
    { q: "Do you have an exam coming that tests a language?", opts: [["Class 11–12 CBSE Computer Science", { Python: 3 }], ["Engineering first year", { C: 2, Python: 1 }], ["No, I'm learning for myself", { Python: 1, JavaScript: 1 }]] },
    { q: "How do you like to learn?", opts: [["See results on screen quickly", { JavaScript: 2, Python: 1 }], ["Understand how computers work deep down", { C: 2 }], ["Simple, readable code", { Python: 2 }]] },
    { q: "Which device do you mostly use?", opts: [["Only a phone", { JavaScript: 2, Python: 1 }], ["A laptop or desktop", { Python: 1, C: 1 }]] },
    { q: "How much time can you give each day?", opts: [["15–30 minutes", { Python: 1, JavaScript: 1 }], ["1 hour or more", { C: 1, "C++": 1, Kotlin: 1 }]] }
  ],
  PLANS: {
    Python: ["Week 1: print, variables, input, maths", "Week 2: if/else and loops; a marks-grade program", "Week 3: lists and functions; a quiz game", "Week 4: a small project: a to-do list or a simple data chart"],
    JavaScript: ["Week 1: console.log, variables, maths in the playground below", "Week 2: if/else and loops; a times-table maker", "Week 3: functions and arrays; a quiz", "Week 4: make a small web page with a button that does something"],
    C: ["Week 1: printf, variables, scanf", "Week 2: if/else, loops; a number pattern", "Week 3: arrays and functions", "Week 4: a small menu-driven program, e.g. a calculator"],
    "C++": ["Week 1: cout, variables, cin", "Week 2: conditions and loops", "Week 3: arrays, functions, then classes", "Week 4: a simple text game"],
    Kotlin: ["Week 1: Kotlin basics: println, val/var", "Week 2: conditions, loops, functions", "Week 3: install Android Studio and make 'Hello' on screen", "Week 4: a one-screen app with a button and a counter"]
  },

  /* ---------- Same program, many languages ---------- */
  SAME: [
    { task: "Say hello", code: { Python: "print(\"Vanakkam, Priya!\")", JavaScript: "console.log(\"Vanakkam, Priya!\");", C: "#include <stdio.h>\nint main() {\n  printf(\"Vanakkam, Priya!\\n\");\n  return 0;\n}", Java: "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Vanakkam, Priya!\");\n  }\n}" } },
    { task: "Add two numbers", code: { Python: "a = 45\nb = 30\nprint(\"Total:\", a + b)", JavaScript: "const a = 45;\nconst b = 30;\nconsole.log(\"Total:\", a + b);", C: "#include <stdio.h>\nint main() {\n  int a = 45, b = 30;\n  printf(\"Total: %d\\n\", a + b);\n  return 0;\n}", Java: "public class Main {\n  public static void main(String[] args) {\n    int a = 45, b = 30;\n    System.out.println(\"Total: \" + (a + b));\n  }\n}" } },
    { task: "Pass or fail", code: { Python: "marks = 72\nif marks >= 35:\n    print(\"Pass\")\nelse:\n    print(\"Fail\")", JavaScript: "const marks = 72;\nif (marks >= 35) {\n  console.log(\"Pass\");\n} else {\n  console.log(\"Fail\");\n}", C: "#include <stdio.h>\nint main() {\n  int marks = 72;\n  if (marks >= 35) printf(\"Pass\\n\");\n  else printf(\"Fail\\n\");\n  return 0;\n}", Java: "public class Main {\n  public static void main(String[] args) {\n    int marks = 72;\n    if (marks >= 35) System.out.println(\"Pass\");\n    else System.out.println(\"Fail\");\n  }\n}" } },
    { task: "Count 1 to 5", code: { Python: "for i in range(1, 6):\n    print(i)", JavaScript: "for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}", C: "#include <stdio.h>\nint main() {\n  for (int i = 1; i <= 5; i++) printf(\"%d\\n\", i);\n  return 0;\n}", Java: "public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 5; i++) System.out.println(i);\n  }\n}" } }
  ],

  /* ---------- Fix the bug ---------- */
  BUGS: [
    { lang: "Python", code: "marks = 80\nif marks >= 35\n    print(\"Pass\")", opts: ["Line 1: marks needs quotes", "Line 2: missing colon after the condition", "Line 3: print should be Print"], ans: 1, e: "In Python, if, for, while and def lines end with a colon: if marks >= 35:" },
    { lang: "Python", code: "name = \"Arun\"\nprint(\"Hello \" + Name)", opts: ["Python is case-sensitive: Name is not name", "Strings can't be added", "print needs two brackets"], ans: 0, e: "name and Name are different variables. Use the same spelling and case: + name" },
    { lang: "Python", code: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)  # should print 1+2+3+4+5 = 15", opts: ["range(1, 5) stops at 4, so 5 is never added", "total should start at 1", "print must be inside the loop"], ans: 0, e: "range(1, 5) gives 1, 2, 3, 4. Use range(1, 6) to include 5. This 'off-by-one' bug is very common." },
    { lang: "JavaScript", code: "let price = \"50\";\nlet qty = 2;\nconsole.log(price + qty); // expected 52", opts: ["qty should be a string", "price is text, so + joins them into \"502\"", "console.log can't print numbers"], ans: 1, e: "\"50\" in quotes is text. Use let price = 50; or Number(price) + qty." },
    { lang: "JavaScript", code: "const marks = [60, 75, 90];\nconsole.log(marks[3]); // expected 90", opts: ["Arrays start at index 0, so 90 is marks[2]", "Arrays can't hold numbers", "Use marks(3)"], ans: 0, e: "Indexes are 0, 1, 2. marks[3] doesn't exist, so it prints undefined." },
    { lang: "JavaScript", code: "let count = 0;\nwhile (count < 3) {\n  console.log(count);\n}", opts: ["count must start at 1", "count never changes, so the loop runs forever", "while needs a semicolon"], ans: 1, e: "Add count++ inside the loop. A loop whose condition never becomes false is an 'infinite loop'." }
  ],

  /* ---------- Guess the output (one a day) ---------- */
  OUTPUTS: [
    { lang: "Python", code: "print(7 // 2)", opts: ["3.5", "3", "4"], ans: 1, e: "// is floor division: it drops the decimal part." },
    { lang: "Python", code: "print(\"ab\" * 3)", opts: ["ababab", "ab3", "Error"], ans: 0, e: "Multiplying a string repeats it." },
    { lang: "JavaScript", code: "console.log(2 + \"2\");", opts: ["4", "22", "Error"], ans: 1, e: "With a string involved, + joins text: \"22\"." },
    { lang: "Python", code: "x = [1, 2, 3]\nprint(len(x))", opts: ["2", "3", "6"], ans: 1, e: "len gives the number of items in the list." },
    { lang: "JavaScript", code: "console.log(10 % 3);", opts: ["3", "1", "0.33"], ans: 1, e: "% gives the remainder: 10 = 3×3 + 1." },
    { lang: "Python", code: "print(2 ** 3)", opts: ["6", "8", "9"], ans: 1, e: "** means power: 2 × 2 × 2 = 8." },
    { lang: "JavaScript", code: "let a = 5;\na += 3;\nconsole.log(a);", opts: ["5", "3", "8"], ans: 2, e: "a += 3 is short for a = a + 3." },
    { lang: "Python", code: "for i in range(3):\n    print(i, end=\" \")", opts: ["1 2 3", "0 1 2", "0 1 2 3"], ans: 1, e: "range(3) gives 0, 1, 2. end=\" \" prints them on one line." },
    { lang: "JavaScript", code: "console.log(\"Daily\".length);", opts: ["4", "5", "6"], ans: 1, e: "D-a-i-l-y has 5 characters." },
    { lang: "Python", code: "print(10 > 5 and 2 > 3)", opts: ["True", "False", "Error"], ans: 1, e: "and is True only if both sides are True; 2 > 3 is False." },
    { lang: "JavaScript", code: "console.log([1, 2, 3].map(n => n * 2));", opts: ["[1, 2, 3]", "[2, 4, 6]", "12"], ans: 1, e: "map runs the function on each item and returns a new list." },
    { lang: "Python", code: "s = \"chennai\"\nprint(s.upper())", opts: ["chennai", "CHENNAI", "Chennai"], ans: 1, e: "upper() returns the text in capital letters." }
  ],

  /* ---------- Core ideas ---------- */
  IDEAS: [
    { en: "Variable", ta: "மாறி", d: "A named box that stores a value.", life: "Like a labelled tiffin box: 'marks' holds 72 today, 85 tomorrow.", code: "marks = 72" },
    { en: "Data type", ta: "தரவு வகை", d: "The kind of value: number, text (string), true/false.", life: "A phone number and a person's name are stored differently.", code: "age = 16      # number\nname = \"Priya\" # text" },
    { en: "If / else", ta: "நிபந்தனை", d: "Do one thing or another depending on a condition.", life: "If it rains, take an umbrella; else wear a cap.", code: "if rain:\n    print(\"Umbrella\")\nelse:\n    print(\"Cap\")" },
    { en: "Loop", ta: "மடக்கு", d: "Repeat steps many times.", life: "Like running 5 laps around the ground: same action, counted.", code: "for lap in range(5):\n    print(\"Lap\", lap + 1)" },
    { en: "Function", ta: "செயற்கூறு", d: "A named set of steps you can reuse.", life: "A recipe: write it once, cook it any day.", code: "def greet(name):\n    print(\"Vanakkam\", name)\n\ngreet(\"Arun\")" },
    { en: "List / array", ta: "பட்டியல்", d: "Many values in order under one name.", life: "Your class attendance register.", code: "marks = [72, 85, 64]" },
    { en: "Algorithm", ta: "படிமுறை", d: "Clear steps to solve a problem.", life: "Directions to your friend's house, turn by turn.", code: "# find the biggest mark\nbiggest = max(marks)" },
    { en: "Debugging", ta: "பிழை நீக்கம்", d: "Finding and fixing mistakes in code.", life: "Checking your maths answer step by step to find where it went wrong.", code: "print(total)  # print values to see where it goes wrong" }
  ],

  /* ---------- Mini projects (JavaScript, open in the playground) ---------- */
  PROJECTS: [
    { t: "Marks percentage calculator", mins: 15, steps: ["Store five subject marks in a list", "Add them with a loop", "Divide by 500 and multiply by 100", "Print the percentage and a grade"], code: "const marks = [78, 85, 69, 92, 74];\nlet total = 0;\nfor (const m of marks) total += m;\nconst percent = (total / 500) * 100;\nconsole.log(\"Total:\", total);\nconsole.log(\"Percentage:\", percent.toFixed(1) + \"%\");\nif (percent >= 90) console.log(\"Grade: A+\");\nelse if (percent >= 75) console.log(\"Grade: A\");\nelse if (percent >= 60) console.log(\"Grade: B\");\nelse console.log(\"Grade: C\");" },
    { t: "Times-table maker", mins: 10, steps: ["Pick a number", "Loop from 1 to 10", "Print number × i = answer"], code: "const n = 7;\nfor (let i = 1; i <= 10; i++) {\n  console.log(n + \" × \" + i + \" = \" + n * i);\n}" },
    { t: "Simple interest calculator", mins: 10, steps: ["Store principal, rate and years", "Use SI = P × R × T / 100", "Print interest and total amount"], code: "const P = 10000; // rupees\nconst R = 7;     // % per year\nconst T = 3;     // years\nconst SI = (P * R * T) / 100;\nconsole.log(\"Interest: ₹\" + SI);\nconsole.log(\"Total: ₹\" + (P + SI));" },
    { t: "Mini quiz game", mins: 20, steps: ["Make a list of questions and answers", "Loop through them", "Compare the student's answer", "Count the score"], code: "const quiz = [\n  { q: \"Capital of Tamil Nadu?\", a: \"Chennai\", given: \"Chennai\" },\n  { q: \"2 + 2 × 3?\", a: \"8\", given: \"12\" },\n  { q: \"India's first satellite?\", a: \"Aryabhata\", given: \"Aryabhata\" }\n];\nlet score = 0;\nfor (const item of quiz) {\n  const ok = item.given === item.a;\n  if (ok) score++;\n  console.log(item.q, ok ? \"✓\" : \"✗ (answer: \" + item.a + \")\");\n}\nconsole.log(\"Score:\", score + \"/\" + quiz.length);\n// Try: change the 'given' answers and run again" }
  ]
};
