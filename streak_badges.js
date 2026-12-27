/* Focus Board — Premium 3D Animated Streak Milestone Badges (v=5: Mirror Fix + 1Y to 10Y Mythic King) */
(function () {
  "use strict";

  var STYLE_ID = "fbStreakBadges3DCss";
  var _uidSeq = 0;

  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      ".fb-sb-wrap{display:inline-flex;align-items:center;justify-content:center;position:relative;perspective:180px;vertical-align:middle;flex-shrink:0;overflow:visible;cursor:help;}",
      ".fb-sb-inner{display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;transform-style:preserve-3d;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform,filter;}",
      ".fb-sb-svg{width:100%;height:100%;display:block;overflow:visible;}",
      /* Legend: Continuous 360° 3D Spin + Royal Golden Halo */
      ".fb-sb-legend .fb-sb-inner{animation:fbSbSway3D 3.2s ease-in-out infinite, fbSbGlowLegend 2.1s ease-in-out infinite;}",
      /* Monthly Master: 3D Diamond Spin + Bright Gold Pulse */
      ".fb-sb-monthly .fb-sb-inner{animation:fbSbSway3D 3.8s ease-in-out infinite, fbSbGlowGold 2.4s ease-in-out infinite;}",
      /* Fortnight Fighter: 3D Silver Swing/Spin + Ice Shimmer */
      ".fb-sb-fortnight .fb-sb-inner{animation:fbSbSway3D 3.8s ease-in-out infinite, fbSbGlowSilver 2.6s ease-in-out infinite;}",
      /* Week Warrior: 3D Bronze Tilt + Amber Spark */
      ".fb-sb-week .fb-sb-inner{animation:fbSbSway3D 4.2s ease-in-out infinite, fbSbGlowBronze 2.8s ease-in-out infinite;}",
      /* 1Y to 9Y Veteran Badges: 3D Spin + Glowing Aura */
      ".fb-sb-y1 .fb-sb-inner,.fb-sb-y2 .fb-sb-inner,.fb-sb-y3 .fb-sb-inner,.fb-sb-y4 .fb-sb-inner,.fb-sb-y5 .fb-sb-inner,.fb-sb-y6 .fb-sb-inner,.fb-sb-y7 .fb-sb-inner,.fb-sb-y8 .fb-sb-inner,.fb-sb-y9 .fb-sb-inner{animation:fbSbSway3D 3.4s ease-in-out infinite, fbSbPulseYear 2s ease-in-out infinite;}",
      /* 10Y Mythic King: Fast 3D Spin + Intense Golden-Fire Halo */
      ".fb-sb-y10 .fb-sb-inner{animation:fbSbSway3D 2.4s ease-in-out infinite, fbSbGlowKing 1.5s ease-in-out infinite;}",
      /* Sparkling glint star on top corner */
      ".fb-sb-glint{position:absolute;top:-2px;right:-2px;width:36%;height:36%;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#ffffff 0%,rgba(255,255,255,0.85) 28%,rgba(254,240,138,0) 72%);opacity:0;animation:fbSbSparkle 2.4s ease-in-out infinite;}",
      ".fb-sb-legend .fb-sb-glint{animation-duration:1.7s;}",
      ".fb-sb-monthly .fb-sb-glint{animation-duration:2.1s;animation-delay:0.3s;}",
      ".fb-sb-fortnight .fb-sb-glint{animation-duration:2.5s;animation-delay:0.6s;}",
      ".fb-sb-week .fb-sb-glint{animation-duration:2.8s;animation-delay:0.9s;}",
      ".fb-sb-y10 .fb-sb-glint{width:46%;height:46%;animation-duration:1.1s;}",
      "@keyframes fbSbSpin360{0%{transform:rotateX(10deg) rotateY(0deg);}50%{transform:rotateX(-6deg) rotateY(180deg);}100%{transform:rotateX(10deg) rotateY(360deg);}}",
      "@keyframes fbSbSway3D{0%{transform:rotateX(6deg) rotateY(-20deg) scale(1);}50%{transform:rotateX(-6deg) rotateY(20deg) scale(1.06);}100%{transform:rotateX(6deg) rotateY(-20deg) scale(1);}}",
      "@keyframes fbSbPulseYear{0%,100%{filter:drop-shadow(0 0 4px rgba(255,255,255,0.45));}50%{filter:drop-shadow(0 0 9px rgba(255,255,255,0.9));}}",
      "@keyframes fbSbGlowKing{0%,100%{filter:drop-shadow(0 0 5px #facc15) drop-shadow(0 0 12px #f59e0b);}50%{filter:drop-shadow(0 0 10px #fef08a) drop-shadow(0 0 20px #ea580c);}}",
      "@keyframes fbSbGlowLegend{0%,100%{filter:drop-shadow(0 0 3px rgba(251,191,36,0.75)) drop-shadow(0 0 8px rgba(245,158,11,0.45));}50%{filter:drop-shadow(0 0 6px rgba(254,240,138,1)) drop-shadow(0 0 13px rgba(251,191,36,0.85));}}",
      "@keyframes fbSbGlowGold{0%,100%{filter:drop-shadow(0 0 2px rgba(250,204,21,0.65));}50%{filter:drop-shadow(0 0 6px rgba(254,240,138,0.95)) drop-shadow(0 0 10px rgba(234,179,8,0.65));}}",
      "@keyframes fbSbGlowSilver{0%,100%{filter:drop-shadow(0 0 2px rgba(148,163,184,0.65));}50%{filter:drop-shadow(0 0 6px rgba(226,232,240,0.95)) drop-shadow(0 0 10px rgba(56,189,248,0.55));}}",
      "@keyframes fbSbGlowBronze{0%,100%{filter:drop-shadow(0 0 2px rgba(217,119,6,0.65));}50%{filter:drop-shadow(0 0 5px rgba(251,191,36,0.85)) drop-shadow(0 0 9px rgba(180,83,9,0.55));}}",
      "@keyframes fbSbSparkle{0%,62%,100%{opacity:0;transform:scale(0.3);}78%{opacity:1;transform:scale(1.15);}}",
      "@media (prefers-reduced-motion:reduce){.fb-sb-inner,.fb-sb-glint{animation:none!important;}}"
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
    y1: {
      id: "y1",
      name: "1 Year Veteran",
      hindi: "1 साल",
      days: 365,
      title: "1 Year Veteran • 365 दिन",
      c1: "#fca5a5", c2: "#ef4444", c3: "#991b1b", txt: "1YR"
    },
    y2: {
      id: "y2",
      name: "2 Years Veteran",
      hindi: "2 साल",
      days: 730,
      title: "2 Years Veteran • 730 दिन",
      c1: "#d8b4fe", c2: "#a855f7", c3: "#581c87", txt: "2YR"
    },
    y3: {
      id: "y3",
      name: "3 Years Veteran",
      hindi: "3 साल",
      days: 1095,
      title: "3 Years Veteran • 1095 दिन",
      c1: "#6ee7b7", c2: "#10b981", c3: "#065f46", txt: "3YR"
    },
    y4: {
      id: "y4",
      name: "4 Years Veteran",
      hindi: "4 साल",
      days: 1460,
      title: "4 Years Veteran • 1460 दिन",
      c1: "#7dd3fc", c2: "#0ea5e9", c3: "#075985", txt: "4YR"
    },
    y5: {
      id: "y5",
      name: "5 Years Veteran",
      hindi: "5 साल",
      days: 1825,
      title: "5 Years Veteran • 1825 दिन",
      c1: "#fbcfe8", c2: "#ec4899", c3: "#9d174d", txt: "5YR"
    },
    y6: {
      id: "y6",
      name: "6 Years Veteran",
      hindi: "6 साल",
      days: 2190,
      title: "6 Years Veteran • 2190 दिन",
      c1: "#fdba74", c2: "#f97316", c3: "#9a3412", txt: "6YR"
    },
    y7: {
      id: "y7",
      name: "7 Years Veteran",
      hindi: "7 साल",
      days: 2555,
      title: "7 Years Veteran • 2555 दिन",
      c1: "#a5f3fc", c2: "#06b6d4", c3: "#155e75", txt: "7YR"
    },
    y8: {
      id: "y8",
      name: "8 Years Veteran",
      hindi: "8 साल",
      days: 2920,
      title: "8 Years Veteran • 2920 दिन",
      c1: "#f9a8d4", c2: "#e11d48", c3: "#881337", txt: "8YR"
    },
    y9: {
      id: "y9",
      name: "9 Years Veteran",
      hindi: "9 साल",
      days: 3285,
      title: "9 Years Veteran • 3285 दिन",
      c1: "#fef08a", c2: "#eab308", c3: "#1e293b", txt: "9YR"
    },
    y10: {
      id: "y10",
      name: "10 Years Mythic King",
      hindi: "10 साल राजा",
      days: 3650,
      title: "10 Years Mythic King • 3650 दिन",
      c1: "#fef9c3", c2: "#f59e0b", c3: "#78350f", txt: "10Y"
    }
  };

  function getSvgMarkup(tierId) {
    var t = TIERS[tierId] || TIERS.week;
    if (tierId === "y10") {
      // 10 Years Mythic King: Ultra 3D Golden Crown with Jewels & 10Y Emblem
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbKCr" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fef9c3"/>' +
              '<stop offset="40%" stop-color="#facc15"/>' +
              '<stop offset="75%" stop-color="#f59e0b"/>' +
              '<stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
            '<linearGradient id="fbKCrBand" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" stop-color="#78350f"/>' +
              '<stop offset="50%" stop-color="#fde047"/>' +
              '<stop offset="100%" stop-color="#78350f"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M6 34 L3 14 L14 23 L24 7 L34 23 L45 14 L42 34 Z" fill="url(#fbKCr)" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M24 7 L34 23 L45 14 L42 34 L24 34 Z" fill="rgba(180,83,9,0.22)"/>' +
          '<rect x="6" y="34" width="36" height="7" rx="3.5" fill="url(#fbKCrBand)" stroke="#fef08a" stroke-width="1.2"/>' +
          '<circle cx="24" cy="7" r="3" fill="#fffbeb" stroke="#d97706" stroke-width="0.9"/>' +
          '<circle cx="3" cy="13" r="2.3" fill="#fde047" stroke="#d97706" stroke-width="0.8"/>' +
          '<circle cx="45" cy="13" r="2.3" fill="#fde047" stroke="#d97706" stroke-width="0.8"/>' +
          '<text x="24" y="30.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#451a03" font-family="system-ui,sans-serif">10Y</text>' +
        '</svg>'
      );
    }
    if (tierId.charAt(0) === "y") {
      // 1Y to 9Y Veteran 3D Shield Crest
      return (
        '<svg class="fb-sb-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="fbYrG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="' + t.c1 + '"/>' +
              '<stop offset="50%" stop-color="' + t.c2 + '"/>' +
              '<stop offset="100%" stop-color="' + t.c3 + '"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M24 3 L41 11 V25 C41 35 33 42 24 45 C15 42 7 35 7 25 V11 Z" fill="url(#fbYrG)" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<path d="M24 8 L36 14 V24.5 C36 32 30 37.5 24 40 C18 37.5 12 32 12 24.5 V14 Z" fill="rgba(15,23,42,0.55)" stroke="' + t.c1 + '" stroke-width="0.9"/>' +
          '<text x="24" y="28.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="#ffffff" font-family="system-ui,sans-serif">' + t.txt + '</text>' +
        '</svg>'
      );
    }
    if (tierId === "legend") {
      // 3D Royal King Crown with Ruby, Emerald, Sapphire Jewels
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
      // 3D Gold Hex Diamond Emblem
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
      // 3D Silver Winged Star Crest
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
    // Week Warrior: 3D Bronze Spark Shield Crest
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
    if (d >= 3650) return TIERS.y10;
    if (d >= 3285) return TIERS.y9;
    if (d >= 2920) return TIERS.y8;
    if (d >= 2555) return TIERS.y7;
    if (d >= 2190) return TIERS.y6;
    if (d >= 1825) return TIERS.y5;
    if (d >= 1460) return TIERS.y4;
    if (d >= 1095) return TIERS.y3;
    if (d >= 730) return TIERS.y2;
    if (d >= 365) return TIERS.y1;
    if (d >= 100) return TIERS.legend;
    if (d >= 30) return TIERS.monthly;
    if (d >= 15) return TIERS.fortnight;
    if (d >= 7) return TIERS.week;
    return null;
  }

  window.fbGetStreakTier = resolveTier;
  window.fbGetAllStreakTiers = function () {
    return Object.keys(TIERS).map(function (k) { return TIERS[k]; });
  };

  window.fbRenderStreakBadge = function (daysOrId, sizePx) {
    injectCss();
    var tier = resolveTier(daysOrId);
    if (!tier) return "";
    var sz = Math.max(14, parseInt(sizePx, 10) || 20);
    return (
      '<span class="fb-sb-wrap fb-sb-' + tier.id + '" title="' + tier.title + '" style="width:' + sz + 'px;height:' + sz + 'px;">' +
        '<span class="fb-sb-inner">' + (function(){ var u = '_' + (++_uidSeq); return getSvgMarkup(tier.id).replace(/id="(fb[A-Za-z]+)"/g, 'id="$1' + u + '"').replace(/url\(#(fb[A-Za-z]+)\)/g, 'url(#$1' + u + ')'); })() + '</span>' +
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
