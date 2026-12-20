/* Focus Board — Live Animated Header Logo (logo_anim.js v5)
 * - Launch splash screen lives inline at the very top of index.html for instant open.
 * - Header FB logo features:
 *   1) Crisp dual-arc comet ring spinning smoothly (Gold + Sky Blue)
 *   2) Every 10 seconds: glossy diagonal metallic SHINE sweep across the FB logo
 *   3) Every 10 seconds: smooth gentle 3D tilt/turn move (like the golden ID card)
 *   Pure CSS, GPU-accelerated, zero lag, offline-ready.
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
        width: 46px;
        height: 46px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        perspective: 420px;
      }
      .fb-live-logo-track {
        position: absolute;
        inset: -2px;
        border-radius: 50%;
        border: 1.5px solid rgba(148, 163, 184, 0.24);
        pointer-events: none;
      }
      .fb-live-logo-ring {
        position: absolute;
        inset: -3px;
        border-radius: 50%;
        padding: 2.6px;
        background: conic-gradient(
          from 0deg,
          transparent 0deg 55deg,
          rgba(251, 191, 36, 0.25) 70deg,
          #fbbf24 105deg,
          #fef08a 122deg,
          transparent 132deg 235deg,
          rgba(56, 189, 248, 0.25) 250deg,
          #38bdf8 285deg,
          #e0f2fe 302deg,
          transparent 312deg 360deg
        );
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        animation: fbLogoSpin 2.1s linear infinite;
        filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.55));
        pointer-events: none;
      }
      .fb-live-logo-disc {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        overflow: hidden;
        background: #ffffff;
        z-index: 1;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
        transform-style: preserve-3d;
        animation: fbLogoCardMove10s 10s ease-in-out infinite;
      }
      .fb-live-logo-disc::after {
        content: "";
        position: absolute;
        top: -25%;
        left: -95%;
        width: 55%;
        height: 150%;
        background: linear-gradient(
          110deg,
          transparent 0%,
          rgba(254, 240, 138, 0.25) 35%,
          rgba(255, 255, 255, 0.85) 50%,
          rgba(254, 240, 138, 0.25) 65%,
          transparent 100%
        );
        transform: skewX(-20deg);
        pointer-events: none;
        animation: fbLogoShine10s 10s ease-in-out infinite;
      }
      .fb-live-logo-disc .fb-logo {
        width: 100% !important;
        height: 100% !important;
        margin: 0 !important;
        border-radius: 50% !important;
        object-fit: cover !important;
        background: #ffffff !important;
        display: block;
      }
      @keyframes fbLogoSpin {
        to { transform: rotate(360deg); }
      }
      @keyframes fbLogoCardMove10s {
        0%, 84%, 100% {
          transform: rotateY(0deg) rotateZ(0deg) scale(1);
        }
        88% {
          transform: rotateY(18deg) rotateZ(-4deg) scale(1.06);
        }
        92% {
          transform: rotateY(-18deg) rotateZ(4deg) scale(1.07);
        }
        96% {
          transform: rotateY(8deg) rotateZ(-2deg) scale(1.03);
        }
      }
      @keyframes fbLogoShine10s {
        0%, 85% { left: -95%; opacity: 0; }
        86% { opacity: 1; }
        95% { left: 145%; opacity: 1; }
        96%, 100% { left: 145%; opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .fb-live-logo-ring,
        .fb-live-logo-disc,
        .fb-live-logo-disc::after {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function enhanceHeaderLogo() {
    var img = document.querySelector(".brand-row .fb-logo");
    if (!img) return;
    var parent = img.parentNode;
    if (parent && parent.classList && parent.classList.contains("fb-live-logo-disc")) return;
    if (parent && parent.classList && parent.classList.contains("fb-live-logo-wrap")) {
      var discOnly = document.createElement("span");
      discOnly.className = "fb-live-logo-disc";
      parent.insertBefore(discOnly, img);
      discOnly.appendChild(img);
      return;
    }
    var wrap = document.createElement("span");
    wrap.className = "fb-live-logo-wrap";
    var track = document.createElement("span");
    track.className = "fb-live-logo-track";
    var ring = document.createElement("span");
    ring.className = "fb-live-logo-ring";
    var disc = document.createElement("span");
    disc.className = "fb-live-logo-disc";
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(track);
    wrap.appendChild(ring);
    disc.appendChild(img);
    wrap.appendChild(disc);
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
