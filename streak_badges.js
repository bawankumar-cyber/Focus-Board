/* Focus Board — Premium 3D Animated Streak Milestone Badges (v=2) */
(function () {
  "use strict";

  var STYLE_ID = "fbStreakBadges3DCss";
  var _uidSeq = 0;

  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      ".fb-sb-wrap{display:inline-flex;align-items:center;justify-content:center;position:relative;perspective:180px;vertical-align:middle;flex-shrink:0;overflow:visible;cursor:help;}",
      ".fb-sb-inner{display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;transform-style:preserve-3d;will-change:transform,filter;}",
      ".fb-sb-svg{width:100%;height:100%;display:block;overflow:visible;}",
      /* 1 Year Veteran: Crimson Red Winged Shield + Subtle Smoke/Mist Aura */
      ".fb-sb-year1{isolation:isolate;}",
      ".fb-sb-year1::before{content:'';position:absolute;inset:-4px -6px;border-radius:999px;z-index:-1;background:radial-gradient(ellipse at center,rgba(239,68,68,0.58) 0%,rgba(185,28,28,0.24) 55%,transparent 80%);filter:blur(4px);animation:fbYrMist 2.6s ease-in-out infinite alternate;pointer-events:none;}",
      ".fb-sb-year1 .fb-sb-inner{animation:fbSbSway3D 3.6s ease-in-out infinite, fbSbGlowYear1 2s ease-in-out infinite;}",
      /* Legend: Continuous 360° 3D Spin + Royal Golden Halo */
      ".fb-sb-legend .fb-sb-inner{animation:fbSbSpin360 3.2s linear infinite, fbSbGlowLegend 2.1s ease-in-out infinite;}",
      /* Monthly Master: 3D Diamond Spin + Bright Gold Pulse */
      ".fb-sb-monthly .fb-sb-inner{animation:fbSbSpin360 4.4s ease-in-out infinite, fbSbGlowGold 2.4s ease-in-out infinite;}",
      /* Fortnight Fighter: 3D Silver Swing/Spin + Ice Shimmer */
      ".fb-sb-fortnight .fb-sb-inner{animation:fbSbSway3D 3.8s ease-in-out infinite, fbSbGlowSilver 2.6s ease-in-out infinite;}",
      /* Week Warrior: 3D Bronze Tilt + Amber Spark */
      ".fb-sb-week .fb-sb-inner{animation:fbSbSway3D 4.2s ease-in-out infinite, fbSbGlowBronze 2.8s ease-in-out infinite;}",
      /* Sparkling glint star on top corner */
      ".fb-sb-glint{position:absolute;top:-2px;right:-2px;width:36%;height:36%;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#ffffff 0%,rgba(255,255,255,0.85) 28%,rgba(254,240,138,0) 72%);opacity:0;animation:fbSbSparkle 2.4s ease-in-out infinite;}",
      ".fb-sb-year1 .fb-sb-glint{animation-duration:1.6s;background:radial-gradient(circle,#fef9c3 0%,rgba(248,113,113,0.9) 35%,transparent 75%);}",
      ".fb-sb-legend .fb-sb-glint{animation-duration:1.7s;}",
      ".fb-sb-monthly .fb-sb-glint{animation-duration:2.1s;animation-delay:0.3s;}",
      ".fb-sb-fortnight .fb-sb-glint{animation-duration:2.5s;animation-delay:0.6s;}",
      ".fb-sb-week .fb-sb-glint{animation-duration:2.8s;animation-delay:0.9s;}",
      /* Profile Pill Tag for 1 Year Veteran (Red + Mist Glow) */
      ".fb-prof-badge.fb-yr-pill{position:relative;isolation:isolate;background:linear-gradient(135deg,#991b1b 0%,#dc2626 52%,#7f1d1d 100%)!important;border:1.4px solid #fde047!important;color:#fef9c3!important;box-shadow:0 0 12px rgba(239,68,68,0.58),inset 0 1px 0 rgba(254,240,138,0.45);}",
      ".fb-prof-badge.fb-yr-pill::before{content:'';position:absolute;inset:-5px -8px;border-radius:999px;z-index:-1;background:radial-gradient(ellipse at center,rgba(239,68,68,0.55) 0%,rgba(153,27,27,0.25) 55%,transparent 80%);filter:blur(5px);animation:fbYrMist 2.6s ease-in-out infinite alternate;pointer-events:none;}",
      "@keyframes fbYrMist{0%{opacity:0.55;transform:scale(0.94) translateY(1px);}100%{opacity:0.95;transform:scale(1.1) translateY(-1px);}}",
      "@keyframes fbSbSpin360{0%{transform:rotateX(10deg) rotateY(0deg);}50%{transform:rotateX(-6deg) rotateY(180deg);}100%{transform:rotateX(10deg) rotateY(360deg);}}",
      "@keyframes fbSbSway3D{0%{transform:rotateX(6deg) rotateY(-28deg) scale(1);}50%{transform:rotateX(-6deg) rotateY(28deg) scale(1.06);}100%{transform:rotateX(6deg) rotateY(-28deg) scale(1);}}",
      "@keyframes fbSbGlowYear1{0%,100%{filter:drop-shadow(0 0 3px rgba(239,68,68,0.8)) drop-shadow(0 0 9px rgba(185,28,28,0.5));}50%{filter:drop-shadow(0 0 6px rgba(254,240,138,0.95)) drop-shadow(0 0 14px rgba(239,68,68,0.9));}}",
      "@keyframes fbSbGlowLegend{0%,100%{filter:drop-shadow(0 0 3px rgba(251,191,36,0.75)) drop-shadow(0 0 8px rgba(245,158,11,0.45));}50%{filter:drop-shadow(0 0 6px rgba(254,240,138,1)) drop-shadow(0 0 13px rgba(251,191,36,0.85));}}",
      "@keyframes fbSbGlowGold{0%,100%{filter:drop-shadow(0 0 2px rgba(250,204,21,0.65));}50%{filter:drop-shadow(0 0 6px rgba(254,240,138,0.95)) drop-shadow(0 0 10px rgba(234,179,8,0.65));}}",
      "@keyframes fbSbGlowSilver{0%,100%{filter:drop-shadow(0 0 2px rgba(148,163,184,0.65));}50%{filter:drop-shadow(0 0 6px rgba(226,232,240,0.95)) drop-shadow(0 0 10px rgba(56,189,248,0.55));}}",
      "@keyframes fbSbGlowBronze{0%,100%{filter:drop-shadow(0 0 2px rgba(217,119,6,0.65));}50%{filter:drop-shadow(0 0 5px rgba(251,191,36,0.85)) drop-shadow(0 0 9px rgba(180,83,9,0.55));}}",
      "@keyframes fbSbSparkle{0%,62%,100%{opacity:0;transform:scale(0.3);}78%{opacity:1;transform:scale(1.15);}}",
      "@media (prefers-reduced-motion:reduce){.fb-sb-inner,.fb-sb-glint,.fb-sb-year1::before,.fb-prof-badge.fb-yr-pill::before{animation:none!important;}}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  var TIERS = {
    week: {
      id: "week",
      name: "Week Warrior",
      hindi: "साप्ताहिक योद्धा",
      days: 7,
      title: "Week Warrior • 7+ दिन"
    },
    fortnight: {
      id: "fortnight",
      name: "Fortnight Fighter",
      hindi: "पखवाड़ा फाइटर",
      days: 15,
      title: "Fortnight Fighter • 15+ दिन"
    },
    monthly: {
      id: "monthly",
      name: "Monthly Master",
      hindi: "मंथली मास्टर",
      days: 30,
      title: "Monthly Master • 30+ दिन"
    },
    legend: {
      id: "legend",
      name: "Legend",
      hindi: "लेजेंड",
      days: 100,
      title: "Legend • 100+ दिन"
    },
    year1: {
      id: "year1",
      name: "1 YR",
      hindi: "1 साल वेटरन",
      days: 365,
      title: "1 Year Veteran • 365+ दिन"
    }
  };

  function getSvgMarkup(tierId) {
    if (tierId === "year1") {
      // 3D Crimson-Red Winged 1 YR Veteran Shield
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbYrG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#f87171"/>' +
              '<stop offset="48%" stop-color="#dc2626"/>' +
              '<stop offset="100%" stop-color="#7f1d1d"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbYrRim" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fef08a"/>' +
              '<stop offset="50%" stop-color="#f59e0b"/>' +
              '<stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M5 17 L13 21 L11 29 L4 25 Z M43 17 L35 21 L37 29 L44 25 Z" fill="url(#fbYrRim)" opacity="0.92"/>' +
          '<path d="M24 5 L39 11 L37.5 28 C36 36 30.8 41 24 44 C17.2 41 12 36 10.5 28 L9 11 Z" fill="url(#fbYrG)" stroke="url(#fbYrRim)" stroke-width="2" stroke-linejoin="round"/>' +
          '<text x="24" y="23" text-anchor="middle" font-size="13" font-weight="900" fill="#fef9c3" font-family="system-ui,sans-serif">1</text>' +
          '<text x="24" y="34" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fef08a" letter-spacing="0.5" font-family="system-ui,sans-serif">YR</text>' +
        '</svg>'
      );
    }
    if (tierId === "legend") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbCrG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fef9c3"/>' +
              '<stop offset="35%" stop-color="#facc15"/>' +
              '<stop offset="72%" stop-color="#f59e0b"/>' +
              '<stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbCrBand" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" stop-color="#92400e"/>' +
              '<stop offset="50%" stop-color="#fde047"/>' +
              '<stop offset="100%" stop-color="#92400e"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M7 33 L4 15 L15 23 L24 9 L33 23 L44 15 L41 33 Z" fill="url(#fbCrG)" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<path d="M24 9 L33 23 L44 15 L41 33 L24 33 Z" fill="rgba(180,83,9,0.22)"/>' +
          '<rect x="7" y="33" width="34" height="6.5" rx="3" fill="url(#fbCrBand)" stroke="#fef08a" stroke-width="1.2"/>' +
          '<circle cx="4" cy="14" r="2.7" fill="#fef08a" stroke="#d97706" stroke-width="0.9"/>' +
          '<circle cx="24" cy="7.5" r="3.2" fill="#fef9c3" stroke="#d97706" stroke-width="1"/>' +
          '<circle cx="44" cy="14" r="2.7" fill="#fef08a" stroke="#d97706" stroke-width="0.9"/>' +
          '<polygon points="24,18 28,25 24,30 20,25" fill="#ef4444" stroke="#fecaca" stroke-width="0.8"/>' +
          '<circle cx="14.5" cy="27.5" r="2.2" fill="#10b981" stroke="#a7f3d0" stroke-width="0.7"/>' +
          '<circle cx="33.5" cy="27.5" r="2.2" fill="#3b82f6" stroke="#bfdbfe" stroke-width="0.7"/>' +
          '<circle cx="16" cy="36.2" r="1.4" fill="#fef08a"/>' +
          '<circle cx="24" cy="36.2" r="1.6" fill="#ef4444"/>' +
          '<circle cx="32" cy="36.2" r="1.4" fill="#fef08a"/>' +
        '</svg>'
      );
    }
    if (tierId === "monthly") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbDiF" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fef9c3"/>' +
              '<stop offset="40%" stop-color="#fbbf24"/>' +
              '<stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbDiCore" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#e0f2fe"/>' +
              '<stop offset="45%" stop-color="#38bdf8"/>' +
              '<stop offset="100%" stop-color="#0284c7"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="url(#fbDiF)" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<polygon points="24,7.5 38,15.5 38,32.5 24,40.5 10,32.5 10,15.5" fill="#1e293b" stroke="#f59e0b" stroke-width="1"/>' +
          '<polygon points="24,11 33,21 24,37 15,21" fill="url(#fbDiCore)" stroke="#f0f9ff" stroke-width="1"/>' +
          '<polygon points="24,11 28,21 24,37" fill="rgba(255,255,255,0.38)"/>' +
          '<line x1="15" y1="21" x2="33" y2="21" stroke="#e0f2fe" stroke-width="1"/>' +
        '</svg>'
      );
    }
    if (tierId === "fortnight") {
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbSiW" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#f8fafc"/>' +
              '<stop offset="50%" stop-color="#cbd5e1"/>' +
              '<stop offset="100%" stop-color="#64748b"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbSiC" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#ffffff"/>' +
              '<stop offset="55%" stop-color="#93c5fd"/>' +
              '<stop offset="100%" stop-color="#2563eb"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M4 17 Q11 16 17 22 L15 28 Q8 26 4 21 Z" fill="url(#fbSiW)" stroke="#e2e8f0" stroke-width="0.9"/>' +
          '<path d="M44 17 Q37 16 31 22 L33 28 Q40 26 44 21 Z" fill="url(#fbSiW)" stroke="#e2e8f0" stroke-width="0.9"/>' +
          '<path d="M6 25 Q12 24 18 28 L16 33 Q10 31 6 28 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="0.7"/>' +
          '<path d="M42 25 Q36 24 30 28 L32 33 Q38 31 42 28 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="0.7"/>' +
          '<polygon points="24,6 28.8,17.2 41,18.2 31.8,26 34.6,38 24,31.5 13.4,38 16.2,26 7,18.2 19.2,17.2" fill="url(#fbSiW)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<polygon points="24,12 27,20 35,20.5 28.8,25.5 30.6,33 24,28.8 17.4,33 19.2,25.5 13,20.5 21,20" fill="url(#fbSiC)" opacity="0.9"/>' +
        '</svg>'
      );
    }
    return (
      '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="fbBrS" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fde68a"/>' +
            '<stop offset="38%" stop-color="#d97706"/>' +
            '<stop offset="100%" stop-color="#78350f"/>' +
          '</linearGradient>' +
          '<linearGradient id="fbBrIn" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#451a03"/>' +
            '<stop offset="100%" stop-color="#1c1917"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path d="M24 4 L40 10 V24 C40 34 32.5 40.5 24 44 C15.5 40.5 8 34 8 24 V10 Z" fill="url(#fbBrS)" stroke="#fcd34d" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M24 8 L36 12.8 V23.5 C36 31.2 30.2 36.8 24 39.8 C17.8 36.8 12 31.2 12 23.5 V12.8 Z" fill="url(#fbBrIn)" stroke="#f59e0b" stroke-width="0.9"/>' +
        '<path d="M26 13 L17.5 25 H23.5 L21.5 35 L30.5 22.5 H24.2 Z" fill="#facc15" stroke="#fef9c3" stroke-width="0.8" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function resolveTier(daysOrId) {
    if (typeof daysOrId === "string" && TIERS[daysOrId]) return TIERS[daysOrId];
    var d = Math.max(0, parseInt(daysOrId, 10) || 0);
    if (d >= 365) return TIERS.year1;
    if (d >= 100) return TIERS.legend;
    if (d >= 30) return TIERS.monthly;
    if (d >= 15) return TIERS.fortnight;
    if (d >= 7) return TIERS.week;
    return null;
  }

  window.fbGetStreakTier = resolveTier;

  window.fbRenderStreakBadge = function (daysOrId, sizePx) {
    injectCss();
    var tier = resolveTier(daysOrId);
    if (!tier) return "";
    var sz = Math.max(14, parseInt(sizePx, 10) || 20);
    return (
      '<span class="fb-sb-wrap fb-sb-' + tier.id + '" title="' + tier.title + '" style="width:' + sz + 'px;height:' + sz + 'px;">' +
        '<span class="fb-sb-inner">' + (function () {
          var u = '_' + (++_uidSeq);
          return getSvgMarkup(tier.id)
            .replace(/id="(fb[A-Za-z]+)"/g, 'id="$1' + u + '"')
            .replace(/url\(#(fb[A-Za-z]+)\)/g, 'url(#$1' + u + ')');
        })() + '</span>' +
        '<span class="fb-sb-glint"></span>' +
      '</span>'
    );
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectCss);
  } else {
    injectCss();
  }
})();
