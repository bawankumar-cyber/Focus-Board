/* Focus Board — Permanent Animated Launch Splash Screen & Live Header Logo (logo_anim.js v2)
 * - Plays ~2.2s animated launch splash screen EVERY time the app opens (permanent, no tap-to-skip)
 * - Always-live rotating glow ring + gentle breathe animation on header FB logo
 * - Pure lightweight CSS animations (zero video files, zero lag, offline-ready)
 */
(function () {
  "use strict";

  function injectAnimStyles() {
    if (document.getElementById("fbLogoAnimStyles")) return;
    var st = document.createElement("style");
    st.id = "fbLogoAnimStyles";
    st.textContent = `
      /* ---------- LAUNCH SPLASH SCREEN ---------- */
      #fbSplashOverlay {
        position: fixed;
        inset: 0;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at 50% 42%, #131c36 0%, #070b14 68%);
        opacity: 1;
        transition: opacity 0.45s ease, transform 0.45s ease;
        user-select: none;
        -webkit-user-select: none;
        pointer-events: auto;
      }
      body.light-mode #fbSplashOverlay {
        background: radial-gradient(circle at 50% 42%, #e0e7ff 0%, #f8fafc 70%);
      }
      #fbSplashOverlay.fb-splash-hide {
        opacity: 0;
        transform: scale(1.04);
        pointer-events: none;
      }
      .fb-sp-ring-wrap {
        position: relative;
        width: 132px;
        height: 132px;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fbSpPopIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .fb-sp-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        padding: 4px;
        background: conic-gradient(from 0deg, #f59e0b, #38bdf8, #6366f1, #fbbf24, #f59e0b);
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        animation: fbLogoSpin 2.2s linear infinite;
        filter: drop-shadow(0 0 16px rgba(251, 191, 36, 0.45));
      }
      .fb-sp-glow {
        position: absolute;
        inset: -14px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(99, 102, 241, 0.35), rgba(245, 158, 11, 0.12) 55%, transparent 72%);
        animation: fbSpPulse 1.6s ease-in-out infinite;
      }
      .fb-sp-logo {
        position: relative;
        width: 112px;
        height: 112px;
        border-radius: 50%;
        object-fit: cover;
        background: #ffffff;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
        z-index: 2;
      }
      .fb-sp-title {
        margin-top: 22px;
        font-size: 28px;
        font-weight: 800;
        letter-spacing: 0.4px;
        background: linear-gradient(90deg, #fbbf24, #4ade80, #38bdf8);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        opacity: 0;
        transform: translateY(14px);
        animation: fbSpFadeUp 0.55s ease 0.35s forwards;
      }
      .fb-sp-sub {
        margin-top: 6px;
        font-size: 13px;
        font-weight: 600;
        color: #94a3b8;
        letter-spacing: 0.3px;
        opacity: 0;
        transform: translateY(10px);
        animation: fbSpFadeUp 0.5s ease 0.55s forwards;
      }
      body.light-mode .fb-sp-sub {
        color: #475569;
      }
      .fb-sp-bar {
        margin-top: 24px;
        width: 148px;
        height: 3.5px;
        border-radius: 99px;
        background: rgba(148, 163, 184, 0.22);
        overflow: hidden;
        opacity: 0;
        animation: fbSpFadeUp 0.4s ease 0.45s forwards;
      }
      .fb-sp-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 99px;
        background: linear-gradient(90deg, #f59e0b, #6366f1, #38bdf8);
        animation: fbSpBarFill 1.85s ease-out 0.25s forwards;
      }

      /* ---------- LIVE ANIMATED HEADER LOGO ---------- */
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

      /* ---------- KEYFRAMES ---------- */
      @keyframes fbLogoSpin {
        to { transform: rotate(360deg); }
      }
      @keyframes fbSpPopIn {
        0% { opacity: 0; transform: scale(0.45) rotate(-18deg); }
        65% { opacity: 1; transform: scale(1.06) rotate(3deg); }
        100% { opacity: 1; transform: scale(1) rotate(0deg); }
      }
      @keyframes fbSpPulse {
        0%, 100% { transform: scale(0.95); opacity: 0.7; }
        50% { transform: scale(1.1); opacity: 1; }
      }
      @keyframes fbSpFadeUp {
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes fbSpBarFill {
        to { width: 100%; }
      }
      @keyframes fbLogoBreathe {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.045); }
      }

      @media (prefers-reduced-motion: reduce) {
        .fb-sp-ring, .fb-sp-glow, .fb-live-logo-ring, .fb-live-logo-wrap .fb-logo {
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

  function showLaunchSplash() {
    if (document.getElementById("fbSplashOverlay")) return;

    var ov = document.createElement("div");
    ov.id = "fbSplashOverlay";
    ov.innerHTML =
      '<div class="fb-sp-ring-wrap">' +
      '  <div class="fb-sp-glow"></div>' +
      '  <div class="fb-sp-ring"></div>' +
      '  <img src="./logo.png?v=2" alt="Focus Board" class="fb-sp-logo" />' +
      '</div>' +
      '<div class="fb-sp-title">Focus Board</div>' +
      '<div class="fb-sp-sub">Bihar Board • Class 10 &amp; 12 Arts</div>' +
      '<div class="fb-sp-bar"><div class="fb-sp-bar-fill"></div></div>';

    document.body.appendChild(ov);

    setTimeout(function () {
      ov.classList.add("fb-splash-hide");
      setTimeout(function () {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      }, 480);
    }, 2200);
  }

  function init() {
    injectAnimStyles();
    enhanceHeaderLogo();
    showLaunchSplash();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
