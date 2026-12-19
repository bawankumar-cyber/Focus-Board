/* Focus Board — Live Animated Header Logo (logo_anim.js v3)
 * - Launch splash screen is now placed inline at the very top of index.html
 *   so it plays INSTANTLY on app open with zero Home page flash.
 * - This script keeps the always-live rotating multicolor ring + gentle breathe
 *   animation on the header FB logo (pure CSS, zero lag, offline-ready).
 */
(function () {
  "use strict";

  function injectHeaderLogoStyles() {
    if (document.getElementById("fbLogoAnimStyles")) return;
    var st = document.createElement("style");
    st.id = "fbLogoAnimStyles";
    st.textContent = `
      .fb-live-logo-wrap {
        position: relative;
        width: 44px;
        height: 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .fb-live-logo-ring {
        position: absolute;
        inset: -2.5px;
        border-radius: 50%;
        padding: 2.2px;
        background: conic-gradient(from 0deg, #fbbf24, #38bdf8, #818cf8, #34d399, #fbbf24);
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        animation: fbLogoSpin 4.8s linear infinite;
        pointer-events: none;
      }
      .fb-live-logo-wrap .fb-logo {
        width: 38px !important;
        height: 38px !important;
        margin: 0 !important;
        border-radius: 50% !important;
        object-fit: cover !important;
        background: #ffffff !important;
        position: relative;
        z-index: 1;
        animation: fbLogoBreathe 3.2s ease-in-out infinite;
      }
      @keyframes fbLogoSpin {
        to { transform: rotate(360deg); }
      }
      @keyframes fbLogoBreathe {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.045); }
      }
      @media (prefers-reduced-motion: reduce) {
        .fb-live-logo-ring, .fb-live-logo-wrap .fb-logo {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function enhanceHeaderLogo() {
    var img = document.querySelector(".brand-row .fb-logo");
    if (!img || (img.parentNode && img.parentNode.classList && img.parentNode.classList.contains("fb-live-logo-wrap"))) {
      return;
    }
    var wrap = document.createElement("span");
    wrap.className = "fb-live-logo-wrap";
    var ring = document.createElement("span");
    ring.className = "fb-live-logo-ring";
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(ring);
    wrap.appendChild(img);
  }

  function init() {
    injectHeaderLogoStyles();
    enhanceHeaderLogo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
