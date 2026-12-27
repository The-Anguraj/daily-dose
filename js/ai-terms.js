/* ==========================================================================
   Daily Dose — "AI explained simply" cards (js/ai-terms.js)

   Shown in the study strip on index.html#section/artificial-intelligence
   (js/politics-exam.js calls DD_AI_TERMS.html()). Each card opens to show an
   everyday Indian example and the exam angle, in English with the Tamil term.
   "Ask AskAzmuth" sends the term to the chatbot; with no AI key connected it
   answers from this card.
   ========================================================================== */

(() => {
  const TERMS = [
    {
      id: "ai",
      en: "Artificial Intelligence (AI)",
      ta: "செயற்கை நுண்ணறிவு",
      icon: "🧠",
      means: "Computer systems that do tasks which normally need human thinking, such as understanding language, recognising images or making decisions.",
      example: "Google Maps predicting traffic on your route, or a bank app flagging an unusual UPI payment.",
      exam: "The term was coined for a 1956 workshop at Dartmouth College. Alan Turing proposed his 'imitation game' test in 1950."
    },
    {
      id: "ml",
      en: "Machine learning (ML)",
      ta: "இயந்திரக் கற்றல்",
      icon: "📈",
      means: "A part of AI where a system learns patterns from examples (data) instead of following only rules a person wrote.",
      example: "A crop app that learns to spot leaf disease after seeing thousands of photos of healthy and sick leaves.",
      exam: "Know the difference: AI is the broad goal; ML is one way to reach it; deep learning is ML with many-layered neural networks."
    },
    {
      id: "llm",
      en: "Large language model (LLM)",
      ta: "பெரிய மொழி மாதிரி",
      icon: "💬",
      means: "An AI model trained on huge amounts of text to predict the next word, which lets it answer questions, summarise and translate.",
      example: "Chatbots like ChatGPT, Gemini and Claude, including AskAzmuth on this site.",
      exam: "GPT stands for Generative Pre-trained Transformer. NLP means Natural Language Processing."
    },
    {
      id: "genai",
      en: "Generative AI",
      ta: "உருவாக்கும் செயற்கை நுண்ணறிவு",
      icon: "✨",
      means: "AI that creates new content, such as text, images, audio or video, from a written request (a prompt).",
      example: "Making a poster image from a one-line description, or drafting a letter in Tamil.",
      exam: "Mains angle: copyright of AI-made content, misuse for fake news, and its use in education."
    },
    {
      id: "agent",
      en: "AI agent",
      ta: "AI முகவர்",
      icon: "🤖",
      means: "An AI system that does several steps on its own to finish a task, using tools such as a browser or an app, ideally with a person checking.",
      example: "An assistant that finds train options, compares fares and fills the booking form for you to approve.",
      exam: "Mains angle: jobs and skilling, accountability when an agent makes a mistake, and the need for human oversight."
    },
    {
      id: "deepfake",
      en: "Deepfake",
      ta: "போலி காணொளி (டீப்ஃபேக்)",
      icon: "🎭",
      means: "Fake video, photo or voice made with AI to look like a real person saying or doing something they never did.",
      example: "A cloned voice of a relative asking for money urgently. Report cyber fraud on 1930 or cybercrime.gov.in.",
      exam: "Laws to know: IT Act, 2000 and the DPDP Act, 2023. CERT-In is India's agency for cyber security incidents."
    },
    {
      id: "gpu",
      en: "GPU",
      ta: "வரைகலைச் செயலி",
      icon: "🔲",
      means: "Graphics Processing Unit: a chip that does many simple calculations at the same time, which is why it is used to train and run AI.",
      example: "Large data centres with thousands of GPUs power the chatbots you use on your phone.",
      exam: "Prelims angle: the IndiaAI Mission (approved March 2024, under MeitY) includes building shared AI computing capacity."
    },
    {
      id: "context",
      en: "Context window",
      ta: "சூழல் சாளரம்",
      icon: "🪟",
      means: "How much text an AI model can take into account at one time, such as a whole conversation or a long document.",
      example: "A bigger context window lets a chatbot read your full 40-page notes and answer questions from them.",
      exam: "Linked news idea: memory-saving methods let models handle longer context at lower cost."
    }
  ];

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function html() {
    return `
      <div class="ai-terms" aria-labelledby="aiTermsTitle">
        <div class="ai-terms__head">
          <h3 class="ai-terms__title" id="aiTermsTitle">AI explained simply</h3>
          <p class="ai-terms__sub">${TERMS.length} words every aspirant should know. Open a card for an everyday example and the exam angle.</p>
        </div>
        <div class="ai-terms__grid">
          ${TERMS.map((t) => `
            <details class="ai-term" data-ai-term="${t.id}">
              <summary class="ai-term__sum">
                <span class="ai-term__icon" aria-hidden="true">${t.icon}</span>
                <span class="ai-term__names"><strong>${esc(t.en)}</strong><span lang="ta">${esc(t.ta)}</span></span>
                <span class="ai-term__chev" aria-hidden="true"></span>
              </summary>
              <div class="ai-term__body">
                <p>${esc(t.means)}</p>
                <p><b>In daily life:</b> ${esc(t.example)}</p>
                <p><b>For the exam:</b> ${esc(t.exam)}</p>
                <button type="button" class="pe-btn pe-btn--ghost ai-term__ask" data-ai-ask="${t.id}">Ask AskAzmuth to explain more</button>
              </div>
            </details>`).join("")}
        </div>
      </div>`;
  }

  function ask(id) {
    const t = TERMS.find((x) => x.id === id);
    if (!t || !window.DD_GEMINI?.askTutor) return;
    window.DD_GEMINI.askTutor({
      label: `Explain "${t.en}" simply for a UPSC/TNPSC aspirant`,
      apiPrompt: `Explain the term "${t.en}" (Tamil: ${t.ta}) for an Indian UPSC and TNPSC aspirant in simple English. Give: a two-line meaning, one everyday Indian example, its Prelims facts, and one Mains angle with both sides. Keep it under 180 words. Do not invent dates or numbers; say so if unsure.`,
      offline: async () => ({
        text: `**${t.en}** (${t.ta})\n\n${t.means}\n\n- **In daily life:** ${t.example}\n- **For the exam:** ${t.exam}\n\nConnect Gemini, ChatGPT or Claude in AskAzmuth settings for a longer explanation.`,
        sourceLabel: "Daily Dose AI cards"
      })
    });
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-ai-ask]");
    if (!b) return;
    e.stopPropagation();
    ask(b.dataset.aiAsk);
  }, true);

  window.DD_AI_TERMS = { html, terms: TERMS };
})();
