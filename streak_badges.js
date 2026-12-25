/* Focus Board — Premium 3D Streak Milestone Badges (v=3)
 * Exact match to the approved mockup:
 *  - Clean front-facing 3D metallic icons (no thin sideways spin!)
 *  - Mini pill tags: 7D, 15D, 30D, 100D, and winged crimson-red '1 YR' tag
 *  - Red ribbon '1 YEAR' seal SVG for the 1 Year Veteran card
 */
(function () {
  "use strict";

  var STYLE_ID = "fbStreakBadges3DCss";
  var _uidSeq = 0;

  function injectCss() {
    var old = document.getElementById(STYLE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var css = [
      ".fb-sb-wrap{display:inline-flex;align-items:center;justify-content:center;position:relative;vertical-align:middle;flex-shrink:0;overflow:visible;cursor:help;}",
      ".fb-sb-inner{display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;will-change:transform,filter;}",
      ".fb-sb-svg{width:100%;height:100%;display:block;overflow:visible;}",
      /* Gentle front-facing 3D float + glow (keeps icons wide & royal, never thin) */
      ".fb-sb-year1{isolation:isolate;}",
      ".fb-sb-year1::before{content:'';position:absolute;inset:-4px -6px;border-radius:999px;z-index:-1;background:radial-gradient(ellipse at center,rgba(239,68,68,0.62) 0%,rgba(185,28,28,0.24) 55%,transparent 80%);filter:blur(4px);animation:fbYrMist 2.6s ease-in-out infinite alternate;pointer-events:none;}",
      ".fb-sb-year1 .fb-sb-inner{animation:fbSbFloat 2.8s ease-in-out infinite, fbSbGlowYear1 2s ease-in-out infinite;}",
      ".fb-sb-legend .fb-sb-inner{animation:fbSbFloat 3s ease-in-out infinite, fbSbGlowLegend 2.1s ease-in-out infinite;}",
      ".fb-sb-monthly .fb-sb-inner{animation:fbSbFloat 3.2s ease-in-out infinite, fbSbGlowMonthly 2.3s ease-in-out infinite;}",
      ".fb-sb-fortnight .fb-sb-inner{animation:fbSbFloat 3.4s ease-in-out infinite, fbSbGlowSilver 2.5s ease-in-out infinite;}",
      ".fb-sb-week .fb-sb-inner{animation:fbSbFloat 3.6s ease-in-out infinite, fbSbGlowBronze 2.6s ease-in-out infinite;}",
      ".fb-sb-glint{position:absolute;top:-2px;right:-2px;width:34%;height:34%;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#ffffff 0%,rgba(255,255,255,0.85) 28%,rgba(254,240,138,0) 72%);opacity:0;animation:fbSbSparkle 2.4s ease-in-out infinite;}",
      ".fb-sb-year1 .fb-sb-glint{animation-duration:1.6s;background:radial-gradient(circle,#fef9c3 0%,rgba(248,113,113,0.9) 35%,transparent 75%);}",
      /* Mini title tags matching mockup: 7D, 15D, 30D, 100D */
      ".fb-ms-tag{display:inline-flex;align-items:center;justify-content:center;padding:1.5px 6px;border-radius:6px;font-size:10px;font-weight:900;letter-spacing:0.35px;line-height:1.2;margin-left:5px;vertical-align:middle;white-space:nowrap;}",
      ".fb-ms-tag.t-week{background:rgba(180,83,9,0.34);border:1px solid #fbbf24;color:#fde047;}",
      ".fb-ms-tag.t-fortnight{background:rgba(71,85,105,0.45);border:1px solid #cbd5e1;color:#f1f5f9;}",
      ".fb-ms-tag.t-monthly{background:rgba(14,116,144,0.38);border:1px solid #38bdf8;color:#bae6fd;}",
      ".fb-ms-tag.t-legend{background:rgba(107,33,168,0.42);border:1px solid #f59e0b;color:#fef08a;}",
      /* Winged Crimson-Red '1 YR' Tag */
      ".fb-yr-winged-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;isolation:isolate;margin-left:4px;}",
      ".fb-yr-winged-wrap::before{content:'';position:absolute;inset:-4px -8px;border-radius:999px;z-index:-1;background:radial-gradient(ellipse at center,rgba(239,68,68,0.58) 0%,rgba(153,27,27,0.22) 56%,transparent 80%);filter:blur(5px);animation:fbYrMist 2.6s ease-in-out infinite alternate;pointer-events:none;}",
      ".fb-yr-winged-svg{display:block;height:20px;width:auto;overflow:visible;}",
      ".fb-prof-badge.fb-yr-pill{position:relative;isolation:isolate;background:linear-gradient(135deg,#991b1b 0%,#dc2626 52%,#7f1d1d 100%)!important;border:1.5px solid #fde047!important;color:#fef9c3!important;padding:4px 10px!important;gap:4px!important;box-shadow:0 0 14px rgba(239,68,68,0.62),inset 0 1px 0 rgba(254,240,138,0.45);}",
      ".fb-prof-badge.fb-yr-pill::before{content:'';position:absolute;inset:-5px -9px;border-radius:999px;z-index:-1;background:radial-gradient(ellipse at center,rgba(239,68,68,0.58) 0%,rgba(153,27,27,0.24) 55%,transparent 80%);filter:blur(5px);animation:fbYrMist 2.6s ease-in-out infinite alternate;pointer-events:none;}",
      "@keyframes fbYrMist{0%{opacity:0.55;transform:scale(0.94) translateY(1px);}100%{opacity:0.96;transform:scale(1.1) translateY(-1px);}}",
      "@keyframes fbSbFloat{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-1.5px) scale(1.04);}}",
      "@keyframes fbSbGlowYear1{0%,100%{filter:drop-shadow(0 0 4px rgba(239,68,68,0.85)) drop-shadow(0 0 10px rgba(185,28,28,0.5));}50%{filter:drop-shadow(0 0 7px rgba(254,240,138,0.95)) drop-shadow(0 0 14px rgba(239,68,68,0.92));}}",
      "@keyframes fbSbGlowLegend{0%,100%{filter:drop-shadow(0 0 4px rgba(251,191,36,0.8)) drop-shadow(0 0 8px rgba(168,85,247,0.45));}50%{filter:drop-shadow(0 0 7px rgba(254,240,138,1)) drop-shadow(0 0 13px rgba(251,191,36,0.88));}}",
      "@keyframes fbSbGlowMonthly{0%,100%{filter:drop-shadow(0 0 4px rgba(56,189,248,0.75));}50%{filter:drop-shadow(0 0 8px rgba(125,211,252,1)) drop-shadow(0 0 12px rgba(14,165,233,0.7));}}",
      "@keyframes fbSbGlowSilver{0%,100%{filter:drop-shadow(0 0 3px rgba(203,213,225,0.7));}50%{filter:drop-shadow(0 0 7px rgba(248,250,252,0.95)) drop-shadow(0 0 10px rgba(148,163,184,0.6));}}",
      "@keyframes fbSbGlowBronze{0%,100%{filter:drop-shadow(0 0 3px rgba(245,158,11,0.7));}50%{filter:drop-shadow(0 0 6px rgba(253,224,71,0.95)) drop-shadow(0 0 10px rgba(217,119,6,0.6));}}",
      "@keyframes fbSbSparkle{0%,62%,100%{opacity:0;transform:scale(0.3);}78%{opacity:1;transform:scale(1.1);}}",
      "@media (prefers-reduced-motion:reduce){.fb-sb-inner,.fb-sb-glint,.fb-sb-year1::before,.fb-yr-winged-wrap::before,.fb-prof-badge.fb-yr-pill::before{animation:none!important;}}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  var TIERS = {
    week:      { id: "week",      code: "7D",   name: "Week Warrior",      hindi: "साप्ताहिक योद्धा", days: 7,   title: "Week Warrior • 7+ दिन" },
    fortnight: { id: "fortnight", code: "15D",  name: "Fortnight Fighter", hindi: "पखवाड़ा फाइटर",    days: 15,  title: "Fortnight Fighter • 15+ दिन" },
    monthly:   { id: "monthly",   code: "30D",  name: "Monthly Master",    hindi: "मंथली मास्टर",     days: 30,  title: "Monthly Master • 30+ दिन" },
    legend:    { id: "legend",    code: "100D", name: "Legend",            hindi: "लेजेंड",            days: 100, title: "Legend • 100+ दिन" },
    year1:     { id: "year1",     code: "1 YR", name: "1 Year Veteran",    hindi: "1 साल वेटरन",       days: 365, title: "1 Year Veteran • 365+ दिन" }
  };

  function getSvgMarkup(tierId) {
    if (tierId === "year1") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbYrG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#f87171"/><stop offset="48%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbYrRim" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M4 17 L13 21 L11 29 L3 25 Z M44 17 L35 21 L37 29 L45 25 Z" fill="url(#fbYrRim)" stroke="#7f1d1d" stroke-width="0.6"/>' +
          '<path d="M24 5 L39 11 L37.5 28 C36 36 30.8 41 24 44 C17.2 41 12 36 10.5 28 L9 11 Z" fill="url(#fbYrG)" stroke="url(#fbYrRim)" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<text x="24" y="23" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fef9c3" font-family="system-ui,sans-serif">1</text>' +
          '<text x="24" y="34" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fef08a" letter-spacing="0.5" font-family="system-ui,sans-serif">YR</text>' +
        '</svg>'
      );
    }
    if (tierId === "legend") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs><linearGradient id="fbCrG" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fef9c3"/><stop offset="38%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/>' +
          '</linearGradient></defs>' +
          '<path d="M7 33 L5 15 L15 23 L24 8 L33 23 L43 15 L41 33 Z" fill="url(#fbCrG)" stroke="#78350f" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<rect x="7" y="33" width="34" height="6.5" rx="3" fill="url(#fbCrG)" stroke="#78350f" stroke-width="1.2"/>' +
          '<circle cx="5" cy="14" r="2.6" fill="#fef9c3"/><circle cx="24" cy="7.5" r="3" fill="#fef9c3"/><circle cx="43" cy="14" r="2.6" fill="#fef9c3"/>' +
          '<polygon points="24,18 28.5,25 24,30 19.5,25" fill="#a855f7" stroke="#f3e8ff" stroke-width="0.9"/>' +
          '<circle cx="14.5" cy="27.5" r="2.2" fill="#f43f5e"/><circle cx="33.5" cy="27.5" r="2.2" fill="#f43f5e"/>' +
        '</svg>'
      );
    }
    if (tierId === "monthly") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbDiF" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#7dd3fc"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbDiCore" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="url(#fbDiF)" stroke="#bae6fd" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<polygon points="24,12 34,21 24,36 14,21" fill="url(#fbDiCore)" stroke="#0369a1" stroke-width="1"/>' +
          '<line x1="14" y1="21" x2="34" y2="21" stroke="#e0f2fe" stroke-width="1"/>' +
        '</svg>'
      );
    }
    if (tierId === "fortnight") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs><linearGradient id="fbSiW" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/>' +
          '</linearGradient></defs>' +
          '<path d="M4 17 L16 21 L14 28 L5 24 Z M44 17 L32 21 L34 28 L43 24 Z M7 26 L16 28 L15 34 L8 31 Z M41 26 L32 28 L33 34 L40 31 Z" fill="url(#fbSiW)" stroke="#334155" stroke-width="0.7"/>' +
          '<path d="M24 7 L38 13 L36.5 28 C35 35 30 40 24 42.5 C18 40 13 35 11.5 28 L10 13 Z" fill="url(#fbSiW)" stroke="#f8fafc" stroke-width="1.6"/>' +
          '<polygon points="24,15 26.8,21.8 34,22.3 28.5,27 30.2,34 24,30.2 17.8,34 19.5,27 14,22.3 21.2,21.8" fill="#1e293b"/>' +
        '</svg>'
      );
    }
    return (
      '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs><linearGradient id="fbBrS" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>' +
        '</linearGradient></defs>' +
        '<path d="M24 4 L40 10 V24 C40 34 32.5 40.5 24 44 C15.5 40.5 8 34 8 24 V10 Z" fill="url(#fbBrS)" stroke="#fef9c3" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M26 13 L17.5 25 H23.5 L21.5 35 L30.5 22.5 H24.2 Z" fill="#451a03"/>' +
      '</svg>'
    );
  }

  function resolveTier(daysOrId) {
    if (typeof daysOrId === "string" && TIERS[daysOrId]) return TIERS[daysOrId];
    var d = Math.max(0, parseInt(daysOrId, 10) || 0);
    if (d >= 365) return TIERS.year1;
    if (d >= 100) return TIERS.legend;
    if (d >= 30)  return TIERS.monthly;
    if (d >= 15)  return TIERS.fortnight;
    if (d >= 7)   return TIERS.week;
    return null;
  }

  window.fbGetStreakTier = resolveTier;

  window.fbRenderStreakBadge = function (daysOrId, sizePx) {
    injectCss();
    var tier = resolveTier(daysOrId);
    if (!tier) return "";
    var sz = Math.max(14, parseInt(sizePx, 10) || 20);
    var u = "_" + (++_uidSeq);
    var svg = getSvgMarkup(tier.id)
      .replace(/id="(fb[A-Za-z]+)"/g, 'id="$1' + u + '"')
      .replace(/url\(#(fb[A-Za-z]+)\)/g, 'url(#$1' + u + ')');
    return (
      '<span class="fb-sb-wrap fb-sb-' + tier.id + '" title="' + tier.title + '" style="width:' + sz + 'px;height:' + sz + 'px;">' +
        '<span class="fb-sb-inner">' + svg + '</span>' +
        '<span class="fb-sb-glint"></span>' +
      '</span>'
    );
  };

  /* Mini title tag (7D, 15D, 30D, 100D, or winged red '1 YR') */
  window.fbRenderStreakMiniTag = function (daysOrId) {
    injectCss();
    var tier = resolveTier(daysOrId);
    if (!tier) return "";
    if (tier.id === "year1") {
      return (
        '<span class="fb-yr-winged-wrap" title="1 Year Veteran • 365+ दिन">' +
          '<svg class="fb-yr-winged-svg" viewBox="0 0 76 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<defs><linearGradient id="fbWgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>' +
            '<path d="M2 8 L16 11 L15 16 L4 13 Z M74 8 L60 11 L61 16 L72 13 Z" fill="#f59e0b" stroke="#7f1d1d" stroke-width="0.6"/>' +
            '<rect x="14" y="3" width="48" height="18" rx="9" fill="url(#fbWgR)" stroke="#fde047" stroke-width="1.6"/>' +
            '<text x="38" y="15.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fef9c3" letter-spacing="0.7" font-family="system-ui,sans-serif">1 YR</text>' +
          '</svg>' +
        '</span>'
      );
    }
    return '<span class="fb-ms-tag t-' + tier.id + '">' + tier.code + '</span>';
  };

  /* Red '1 YEAR' Ribbon Seal (right side of the 1 Year Veteran card in Milestones modal) */
  window.fbRenderYearSeal = function () {
    return (
      '<svg viewBox="0 0 48 56" width="38" height="44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="flex-shrink:0;filter:drop-shadow(0 0 8px rgba(239,68,68,0.65));">' +
        '<defs><linearGradient id="fbSealG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>' +
        '<path d="M14 34 L10 53 L20 47 L24 53 L24 34 Z" fill="#b91c1c"/>' +
        '<path d="M34 34 L38 53 L28 47 L24 53 L24 34 Z" fill="#7f1d1d"/>' +
        '<circle cx="24" cy="22" r="17" fill="url(#fbSealG)" stroke="#fde047" stroke-width="2"/>' +
        '<circle cx="24" cy="22" r="13.5" fill="none" stroke="#fef08a" stroke-width="0.9" stroke-dasharray="2.5 1.5"/>' +
        '<text x="24" y="21" text-anchor="middle" font-size="13" font-weight="900" fill="#fef9c3" font-family="system-ui,sans-serif">1</text>' +
        '<text x="24" y="30" text-anchor="middle" font-size="7.2" font-weight="900" fill="#fef08a" letter-spacing="0.4" font-family="system-ui,sans-serif">YEAR</text>' +
      '</svg>'
    );
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectCss);
  } else {
    injectCss();
  }
})();
