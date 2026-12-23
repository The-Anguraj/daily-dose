/* ==========================================================================
   Daily Dose — Education opening: Dr. A.P.J. Abdul Kalam (js/kalam-intro.js)
   Thousands of coloured points fly in, form his portrait, then dissolve again
   after 5 seconds. Two short quotes are shown each time, in rotation.

   Photo: Government of India, under the Government Open Data License - India
   https://commons.wikimedia.org/wiki/File:A._P._J._Abdul_Kalam.jpg
   (background removed). The licence requires the credit line to stay visible.
   ========================================================================== */

(() => {
  const DURATION_MS = 5000;
  const FADE_MS = 450;
  const NEXT_QUOTE_KEY = "dd-kalam-next-quote-v1";
  const PHOTO = "assets/images/abdul-kalam.webp";
  const PHOTO_PAGE = "https://commons.wikimedia.org/wiki/File:A._P._J._Abdul_Kalam.jpg";

  /* All from his autobiography, Wings of Fire (1999). Keep additions short: each
     quote is on screen for about two and a half seconds. */
  const QUOTES = [
    "You have to dream before your dreams can come true.",
    "Man needs his difficulties because they are necessary to enjoy success.",
    "Great dreams of great dreamers are always transcended.",
    "Total commitment is the common denominator among all successful men and women.",
    "Through difficulties and problems God gives us the opportunity to grow."
  ];

  /* The portrait as a grid of points: one letter per point = its colour, "." = empty */
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const COLS = 88;
  const ROWS = 109;
  const PALETTE = "21295d 16285e 162862 152865 142767 14276b 142968 14276a 142b67 1c3067 14296b 14276d 132a6d 132b6b 2a4173 152e6e 132b73 2e2b59 173c83 2e5c96 383057 482f53 702e45 423f58 533f51 545360 922c3d b53d45 64616f 8f6167 ac5057 75747f c65553 7e8191 ca6a64 ab898b 8e91a0 d47f72 da9080 9fa2b3 b7b3be e19f8b e1aa9a e7b5a4 cbc7d1 eac0b1 e9cac2 e2d8e1".split(" ");
  const GRID = "....................................................................................................................................................................................................................................................................................................................................................................................................fcZ.fhhhnkhk...........................................................................cZZYXYYXZhkkf.h.......................................................................ccfZXUXUXXYZnkZcZfh...................................................................hfcZXXXXXZcccYfkZXZhhf..................................................................fffYUXXXZcZZZZZnnccXXZcf.............................................................ccfZZXXZZfcZXXZZfZoscUXXXZ.k............................................................ZffcZXXcfXRRXccZZccoscXUXUXZ...........................................................ZhfZcXfcXUXcfZZZffffnohXXXXXZf..........................................................ZfhZZZhfXXZcchhkhkkdfonkYXXXUff........................................................ZchfXhkfcZchkkfknoojjosokcXXXUZhk......................................................ZZZcfZhfcccchhkossssojjssnkfYXYXXkn....................................................ZZZXXhhcffZfkovsssssosoovvokkYUXcZnh....................................................cZccZkkfkcZkosssvvsssoqqosvskkXXXcXn...................................................hZhchknhkcfnssssosssssqmmssvvkkXXXfZo...................................................kZkcnkohkcfosssfcddjurrmlqledvnfYXXhfn................................................snchXnknnkZkosvkonjjmlrqplligaasofYXZkns................................................soccXnnokkZnssvosojmmppqmmllibbavncYXZnss...............................................ofZXnhonhZnsvvssjeilppppppmigbbjvcZfXcos...............................................ookZcnZnnoZksvvvoeiilppqqrqmligbeosYZhZcvvs.............................................okYchZfnnZkvvvuibglprrrrrqpmlggbovfYZkZhsv..............................................skZhcXconcksvvubbgqttttrrrpmligginsZYZkcnvvo...........................................okckccZkocnovvobgmtuuttttrqpmliggjvfdYYnhssso............................................kckfkXhofohvvqegmuuuuttttrppmiiggooYdcZsnsos...........................................khkhnUhnkojvvoegptuuuuttttrpmliggivcWdffkkoos..........................................oknnnkZhnoknsvseiqtttuutttttqpliiggmoYdYhffhnvs.........................................onknZkcooksjvvibmuttuuttttrrpmliiggqcVWYfhffkvs.........................................ookhZffonZsdosoaittrttttrqrqppliiiigmcVVcZZccos........................................oncZXXkhhkhodosebmtrrrrtrqqqqpmllggggidVUYXXcfkv........................................okfZUXnZZkfkdfoqbitttuttrqrrrqmmliggggadVZYRYZoh.......................................onkhUXfYXXkhdWjnbgrtuuutttttrqppmliggggaWYYUUcZknv......................................osokcUZVYYhckddjiluuuuuuttuttrrqpppmieebaVYURYcnfs......................................snkfUUYVVUhcdYdetuuuuuuttuuuttrqpqsvodeaWVYRUZnvko.......................................onhURUYVYcYcZdquuuuttttrrttrtrqsssnjjdaaWYUUYfvso......................................nkhYURXYYXccnsvvvvutrrqrprrqtvsojddaaaaaaUVUYYsvsvs......................................kfZURURfVYdjooooooqrqqqrppmmjWWabaaWaaaaVUURfcssvv.....................................hcfURAUXdWjWaiiieaeilmprpmigaWaidaeaWaaaWVURUfcsnsv.....................................fhYXRRURkWimiiimjdebgglppmgaaabjVVWaWaabaWVURUYhoko....................................hfYZRRRUcjdlpggedVVeabilrqlaaabqudligbbbbaVUURUXZkXf.....................................cfYURRUXndlmmmlpjdligmmprpgabqrpmmlggggbbaVRURUUUZXc....................................fYYURUVfhimpqrttqmmmqpmqrlbblpmllliiiggbbWUUURURRZXc.....................................fYURUYZYjlqpqrrrmlmpplprmgbgmpmmlilllggbaVYUUUURRXX.....................................YYURRYcflpqqqqqmlmppmmqpibbimpmmmlmliggbWWdcURRRAU.......................................YYURVYkjlprrrqpprtrpmpqlgbgimpppmmmligbaWWYYUUURY.......................................XXUUUcnjpqqrrrrrtrqpprpigbbipqqqqpmligbaaWUUVYRZ.........................................ZYVUUsdmprrrrrtttqppqrmibabmrrrrqpmigbbaWYVUXXZ..........................................fZYcdjmqqrrrtttqmqrtrmgbbbiqrrrpmlggbbaVVURUX............................................nkXkdlpqqrqrtrpqqquurlbiiagmpmmligbbbbWAAXUX............................................hkYfimpqqqqrqpprrrvupggmgbbilllggbbbbeVAXX................................................ZXdlmpqpqqpqqqtruvumglbbbbgggggbbbbeWURRX................................................VdmpppppmpqrqqtvurlbbbbbgbbbbbbbbeeRAX....................................................lmmmmmmpprrrprrrlbbbgggbabggbbbbiYBZ....................................................lmmmlmmpqrrrpmpiabbgggbaaiiggbbidJT.....................................................jmmmmlmmqrrttqllbbgiigaaaglgggbgdOTTo...................................................jmmmmmmmpqruurqrliigaaaabigbgggWOSTko....................................................jlmmppmpimmllliiiliibgebggbbbgYASSSk....................................................jlmmpmprmmrvuuqumlgiigeiibbbbVAJSSTnns...................................................jilmmmprrqtqqqqmmmmleellbaaaUACPSSTTcss.................................................jillmmqrrrrqrtrrpmieeilgaaaUACCQQSOJOns..s...............................................ZeilmpqqprrrrqqmigbeiigaaWABBCDMPPJAJOThhkos..........................................JIAWelmqqqmmmiggiigbglieaWVACCCBIMCCCCJJIIPO.no........................................JIIICRWemqqqqplilmmllmlgaWVABBBCCCDCCCCCCCDIIIPOTk....................................JJIIGCCCUWlqqrqqrqqqpmmlbaWRBBBBBCCBCBCCCCCIIDDIJPPOOhn..............................OJJJCDKGDDCCCVdmqrrtrqqqpmiaWRBBBBBCBCCBCCBCCDDIIIJJJPJPPQO.n..........................JJCDCDGIIGECCDAYipqrqpppmibWVBBBBBBCBBBBCBCCCCIIIIIJPPPPPPPPQST......................IICCCCDDDGKINKDCEEDAYdllliggaWVABBBBBBCCBBCBBBCDDGGNINGKNPNPPPPPPPQ...................NIIDDDDDDGGLIGGKDDHDECAVWaaWWWVABBBBBBBCDCBBCCCCDDKGNKNNMIINMPP.PPPPP................JIIIIIIIDDDDIKHGMKNIDEHDEEDDAaaaaVABBBBBBBBDCBCBCCCDGININKMNNKINNQPPP...P............Z.INIIIIGIIGDGGGKGIGNNGDEDHEEDDAaaaWUABBBBBBBCCBBCCDIDKKGKNINNNMMNMPPPP.PP..............JIIINKNNKGIKGGKGGGKINMNGDDDEEDHHsoWdsnCBBBBBBBBBBCDGGGGNKNMNNNNNNNMMPPPPP............cJINNMNNNKNKIGNIKNGGGNMMNNGDEHDEHHZvvvvvXBBBBCBBBCCCDGGIKGNNKMNKNNMMNPPPPP..Q..........cOPPNNNNNNNNNGGNKNNKKKGNMNNKGEEEEHFHovvvvoCBBCCDBCDCDHGIGIIGKNMMNNNMMMNMPPPPPPQP......f..P.NMNNNNGNKKGKKNMKKGKNNPPNKFEEEEHGkvvvvvcBCCCDCDDDGGKGKGGGINKNNNNKMMNMMPPP.PQ........PQ..NMNNNMNGGNMGGKNKKKGGGNPPPMKFEDDDEMvvvvvvCCCCDDGEDGEGGGKIKNGNNNNMNNMKNNPPQ....Q.......M.MMQMNMMNMKNGKGGKNKGGGGNPPNNNFHDDBDfvsdsvnCCDGGDDDDGGGKGGGKGGNNKMNKMNKNPPQ.QQ.........QQ.QQQQMMMMMLKKGKKGLKGKEHGMMMMKKGKKGDEsvdsvvODDGEEEGEHGGKGHGKKKIGKMKMNMNMMPP..P.........Q...Q.QMNKKKG.KKKGFHKKHGGKNMM.KLL.KKGPhvvncPDDCHHGGHGGGGKKKGKKIK..NMMM.NMQQQQQ..........Q.Q.QQQQMMLKKG.GLKK.HKGDHHKKMLGLKLFK.EHLPLDCC.CEHG.KKGGGGD.KKGKGGKKKMMNMMMPQQQ............QQ..QMMMLKKLHGKK.LGGGHFHK.LLLLKKFFHEG.DDDDDDEKGGHG.GKGGHGKGLGKKKMMMMMMMQQQQPQ.Q.........QQQQQQMMKL.LLHK.KL.HF.FHLLFKL.LFFHFFLCB.CCDDEGHKGEGH.GEHGKKK.KK.MNMMMMMQPQQQQQ...........QQ.QMMN.KKKGK.FLLFFLFFLLLHHHLFLH.H.CBBCD.EGHFH.G.HDH.HG.KKKKK..MNM.MM.PPQ.............QQQQ.QQM..MMKK.GLKFH.FFLH.FHFHHFFHGEED..DCHEE.L.HE.EGG..HGGG.HGNKM.MMKN.MQ.QQ...........Q.....QMMMM.N..K.HLFHHF..FHK.FLF.FHEE.QSSCEHHHLGHFG.GEGGG..KGKNNK.INNM....PQQ.............QQQ...M...MKKKLFFF.H.HHFKF.L.HFLHD.GQ.SS.FDF..GH.GHE.E.H.GD.GKNKNMMMK..QP....Q..........Q.QQ.ML..LLLL.F.FFFLL.FL.LLLFHFFE.JQSSTDEFD.FHG..HEHEHHHHGK..ML..M.MM.MM.PQQQ..........Q..QQ.QM..KKF.KH..HFH.FLFL.LFH.FFH.E.MSSF.HEE.FEHHHH.E..HF.HHKK.KNM.NNMMNM..Q...............QQMQLLLF.H.HFHFFHHLL..F.L....FHHDD.E.EEEFHE.EH.H..HEH..KGKKKK.M..NMMMQPQQ...........Q.Q...MLKLLL..LF.F..F.H....HFLHF...H.HE.DE.E...EEHHH.H..EFE.HGKL.K..NMMMQ...Q...........Q..M..QMLFLLF..FHFF..F.FF.H.LH.HHF.E.H.D...EH.....H.H.EH.GH.KF.K...NN..MQ.QQ..................QML.LK..K.HHHH.H..HHF.L..F.H.HE..E..DD.EE.F.HE..E.....L.KK.K..MM.MM..QM..............QQQ...ML.F.FFHF..F..FF..HH.F.FHFFF..EEEE...F.E.EG.E.F.H..KK.LLK..M.QMMQ.M...............QM.LLLM......H...FFLF.FF....FHELFHHEEEE..FH..H.H......DFH.K.K..M....MQQ..................M......L...HFL.F.L....LHHFL..HLFF.......H.H.H...G..H....LK.KM.NM.MQMP.Q................Q...M...L.F....LFLL.L.LF..HH.H......HH..E.F.H.....FH.....L....M....M....................Q.........L.L..L...L.H....H....LF..F..H..F..H..H.F.......LK.MK.LM...........................LL.LL..LL.F.FL...L............L.H........H...F.FH...K.L.NN.L....Q.Q.........................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................";

  const clamp = (v) => Math.max(0, Math.min(1, v));
  let current = null;

  function nextQuotes() {
    let i = 0;
    try {
      i = (Number(localStorage.getItem(NEXT_QUOTE_KEY)) || 0) % QUOTES.length;
      localStorage.setItem(NEXT_QUOTE_KEY, String((i + 2) % QUOTES.length));
    } catch (_) {}
    return [QUOTES[i], QUOTES[(i + 1) % QUOTES.length]];
  }

  /* Points grouped by colour, so each frame only changes colour once per group */
  function buildPoints(w, h) {
    const groups = PALETTE.map((hex) => {
      const [r, g, b] = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16));
      return { color: `#${hex}`, size: 0.26 + (0.26 * (0.3 * r + 0.59 * g + 0.11 * b)) / 255, points: [] };
    });
    [...GRID].forEach((letter, i) => {
      if (letter === ".") return;
      const row = Math.floor(i / COLS);
      const angle = Math.random() * Math.PI * 2;
      const reach = Math.max(w, h) * (0.25 + Math.random() * 0.45);
      groups[LETTERS.indexOf(letter)].points.push({
        u: ((i % COLS) + (row % 2 ? 1 : 0.5)) / COLS, /* position inside the portrait, 0 to 1 */
        v: (row + 0.5) / ROWS,
        x0: w / 2 + Math.cos(angle) * reach, /* where it flies in from */
        y0: h / 2 + Math.sin(angle) * reach,
        delay: Math.random() * 450,
        drift: (Math.random() - 0.5) * 220,
        lift: -60 - Math.random() * 260
      });
    });
    return groups;
  }

  function play() {
    if (current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quotes = nextQuotes();
    const returnFocus = document.activeElement;

    const overlay = document.createElement("div");
    overlay.className = "kalam-intro";
    overlay.id = "ddKalamIntro";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Words from Dr. A.P.J. Abdul Kalam");
    overlay.innerHTML = `
      <canvas class="kalam-intro__canvas" aria-hidden="true"></canvas>
      <button type="button" class="kalam-intro__skip">Skip ›</button>
      <div class="kalam-intro__stage">
        <div class="kalam-intro__portrait"><img src="${PHOTO}" alt="Dr. A.P.J. Abdul Kalam, smiling" width="640" height="693" fetchpriority="high" /></div>
        <div class="kalam-intro__copy">
          <div class="kalam-intro__quotes">
            ${quotes.map((q, i) => `<blockquote class="kalam-intro__quote kalam-intro__quote--${i + 1}">“${q}”</blockquote>`).join("")}
          </div>
          <p class="kalam-intro__name">Dr. A.P.J. Abdul Kalam</p>
          <p class="kalam-intro__role">11th President of India · Wings of Fire</p>
        </div>
      </div>
      <a class="kalam-intro__credit" href="${PHOTO_PAGE}" target="_blank" rel="noopener noreferrer">Photo: Government of India · GODL-India</a>
      <div class="kalam-intro__progress" aria-hidden="true"><span></span></div>`;
    overlay.style.setProperty("--kalam-ms", `${DURATION_MS}ms`);
    document.body.appendChild(overlay);
    document.documentElement.classList.add("kalam-intro-open");

    const canvas = overlay.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const portrait = overlay.querySelector(".kalam-intro__portrait");
    const photo = portrait.querySelector("img");
    let w = 0, h = 0, box = null, groups = null, frame = 0, photoAt = null;

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      box = portrait.getBoundingClientRect();
    };

    const startedAt = performance.now();
    let lastFrame = startedAt, slowFrames = 0, step = 1;
    const draw = (now) => {
      const t = now - startedAt;
      /* Slow phone? Draw half, then a quarter of the points, as larger squares */
      slowFrames = now - lastFrame > 34 ? slowFrames + 1 : 0;
      lastFrame = now;
      if (slowFrames === 3 && step < 4) { step *= 2; slowFrames = 0; }
      const cell = box.width / COLS;
      /* The points keep holding his face until the photo has really arrived */
      if (photoAt === null && t > 1400 && photo.complete && photo.naturalWidth) photoAt = t;
      const settle = photoAt === null ? 0 : clamp((t - photoAt) / 600);
      const leave = clamp((t - 4250) / 300);
      photo.style.opacity = settle * (1 - leave);
      ctx.clearRect(0, 0, w, h);
      /* Bright while flying, a soft shimmer over the photo, bright again as it breaks up */
      ctx.globalAlpha = 1 - 0.78 * settle * (1 - leave);
      for (const group of groups) {
        ctx.fillStyle = group.color;
        ctx.beginPath();
        for (let i = 0; i < group.points.length; i += step) {
          const p = group.points[i];
          const arrive = 1 - (1 - clamp((t - p.delay) / 1100)) ** 3;
          const go = clamp((t - 4250 - p.delay * 0.6) / 750) ** 2;
          const ripple = settle * (1 - leave) * 0.45 * Math.max(0, Math.sin(p.v * 9 + p.u * 4 - t / 170));
          const x = p.x0 + (box.left + p.u * box.width - p.x0) * arrive + p.drift * go;
          const y = p.y0 + (box.top + p.v * box.height - p.y0) * arrive + p.lift * go;
          const r = cell * group.size * (0.55 + 0.45 * arrive + ripple) * (1 - go);
          if (r < 0.15) continue;
          if (step > 1) {
            const side = r * (step === 2 ? 2.3 : 3);
            ctx.fillRect(x - side / 2, y - side / 2, side, side);
          } else {
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
        }
        if (step === 1) ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "Tab") {
        /* Keep keyboard focus on the two controls in here while the page is covered */
        const [first, last] = [overlay.querySelector(".kalam-intro__skip"), overlay.querySelector(".kalam-intro__credit")];
        e.preventDefault();
        (document.activeElement === first ? last : first).focus();
      }
    };

    const close = () => {
      if (current !== close) return;
      current = null;
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", layout);
      document.documentElement.classList.remove("kalam-intro-open");
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      overlay.classList.add("is-leaving");
      setTimeout(() => {
        cancelAnimationFrame(frame);
        overlay.remove();
      }, FADE_MS);
    };

    current = close;
    const timer = setTimeout(close, DURATION_MS);
    document.addEventListener("keydown", onKey, true);
    overlay.querySelector(".kalam-intro__skip").addEventListener("click", close);
    overlay.querySelector(".kalam-intro__skip").focus({ preventScroll: true });

    layout();
    window.addEventListener("resize", layout);
    if (still) overlay.classList.add("is-still"); /* photo and quotes only, no movement */
    else {
      groups = buildPoints(w, h);
      frame = requestAnimationFrame(draw);
    }
  }

  /* Have the photo ready before Education is first opened */
  window.addEventListener("load", () => { new Image().src = PHOTO; }, { once: true });

  window.DD_KALAM_INTRO = { play, close: () => current?.() };
})();
