/* ==========================================================================
   Daily Dose — Google AdSense Integration (js/adsense.js)
   To activate LIVE Google Ads on your approved GitHub Pages / custom domain:
   1. Sign up / sign in at https://www.google.com/adsense
   2. Paste your real Publisher ID & Ad Unit Slot IDs below
   3. Update ads.txt at the site root with the same numeric pub-... ID
   4. Commit and push your changes to GitHub (The-Anguraj/daily-dose)
   Note: Live ads only serve over HTTP/HTTPS after Google approves your site.
   ========================================================================== */

window.DD_ADSENSE_CONFIG = {
  publisherId: "ca-pub-6099954071297402",
  bannerSlotId: "",    // Paste Display Ad Slot ID once created in AdSense
  sidebarSlotId: "",   // Paste Sidebar Ad Slot ID once created in AdSense
  autoAds: true        // Enable Google Auto Ads once approved
};

(() => {
  const cfg = window.DD_ADSENSE_CONFIG || {};
  const pubId = String(cfg.publisherId || "").trim();
  const isValidPub = /^ca-pub-\d{10,20}$/.test(pubId);
  const isHttp = location.protocol === "https:" || location.protocol === "http:";

  /* Keep clean sponsor placeholder cards until a real Publisher ID is added */
  if (!isValidPub || !isHttp) {
    window.DD_ADSENSE_STATUS = !isValidPub
      ? "awaiting-publisher-id"
      : "local-preview";
    return;
  }

  /* Inject Google AdSense script once (skip if already in <head>) */
  if (!document.getElementById("dd-adsense-script") && !document.querySelector('script[src*="adsbygoogle.js"]')) {
    const script = document.createElement("script");
    script.id = "dd-adsense-script";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
    document.head.appendChild(script);
  }

  const mountSlot = (container, slotId) => {
    if (!container || !/^\d{6,20}$/.test(String(slotId || "").trim())) return;
    const card = container.querySelector(".ad-card");
    if (!card) return;

    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.style.width = "100%";
    ins.dataset.adClient = pubId;
    ins.dataset.adSlot = String(slotId).trim();
    ins.dataset.adFormat = "auto";
    ins.dataset.fullWidthResponsive = "true";

    card.replaceWith(ins);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (_) {}
  };

  const initSlots = () => {
    const banner = document.querySelector('[data-ad-slot-name="banner"]');
    const sidebar = document.querySelector('[data-ad-slot-name="sidebar"]');
    mountSlot(banner, cfg.bannerSlotId);
    mountSlot(sidebar, cfg.sidebarSlotId);
    window.DD_ADSENSE_STATUS = "active";
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSlots, { once: true });
  } else {
    initSlots();
  }
})();
