/* Focus Board - New Year 2027 EXACT Light Golden Metallic Pass (v2)
 * - Replaces the dark card look with the exact light golden metallic design.
 * - Keeps top-left Focus Board logo (./logo.png) and curved glowing Power button untouched.
 * - Auto-flips every 20 seconds + sweeps metallic shine.
 * - Shows Happy New Year 2027 ribbon ONLY on 1 Jan 2027 (auto-hides after midnight).
 * - Applies all 6 subject PNGs + Bihar Board logo (./bseb_logo.png).
 */
(function () {
  "use strict";

  function isNewYearDay2027() {
    var now = new Date();
    return (
      now.getFullYear() === 2027 &&
      now.getMonth() === 0 && // 0 = January
      now.getDate() === 1
    );
  }

  function injectStyles() {
    var old = document.getElementById("fbNY2027Styles");
    if (old) old.remove();
    var st = document.createElement("style");
    st.id = "fbNY2027Styles";
    st.textContent = [
      /* EXACT Light Golden Metallic Card (replaces old dark card) */
      "#fbStudentFlipWrap .fb-sc-inner {",
      "  height: 192px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-face {",
      "  background: linear-gradient(135deg, #fbf0c9 0%, #f1d98c 42%, #e0ba5c 78%, #d2a43c 100%) !important;",
      "  border: 2px solid #b5892a !important;",
      "  border-radius: 16px !important;",
      "  padding: 14px 16px !important;",
      "  color: #3d2200 !important;",
      "  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 248, 220, 0.55), inset 0 0 0 5.5px rgba(146, 98, 12, 0.42) !important;",
      "}",
      /* Remove side notches for clean flat metallic border */
      "#fbStudentFlipWrap .fb-sc-notch-l,",
      "#fbStudentFlipWrap .fb-sc-notch-r {",
      "  display: none !important;",
      "}",
      /* Metallic Shine Sweep */
      "#fbStudentFlipWrap .fb-sc-face::after {",
      "  background: linear-gradient(110deg, transparent 0%, rgba(255,255,255,0.45) 48%, rgba(255,252,230,0.65) 52%, transparent 100%) !important;",
      "  animation: fbScShimmer 5s ease-in-out infinite !important;",
      "}",
      /* Bihar Board Emblem / Medal on Left */
      "#fbStudentFlipWrap .fb-sc-medal {",
      "  width: 54px !important;",
      "  height: 54px !important;",
      "  background: #ffffff !important;",
      "  border: 2px solid #8b1d1d !important;",
      "  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.25) !important;",
      "  padding: 2px !important;",
      "  overflow: hidden !important;",
      "}",
      /* Card Title & Subtitle in Dark Brown */
      "#fbStudentFlipWrap .fb-sc-title {",
      "  font-size: 19px !important;",
      "  font-weight: 800 !important;",
      "  color: #4a2c00 !important;",
      "  text-shadow: none !important;",
      "  letter-spacing: -0.2px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-sub {",
      "  font-size: 10.5px !important;",
      "  font-weight: 800 !important;",
      "  color: #5c3a00 !important;",
      "  opacity: 1 !important;",
      "  text-transform: uppercase !important;",
      "  letter-spacing: 0.3px !important;",
      "}",
      /* Student Name & Verified Champion Pill */
      "#fbStudentFlipWrap .fb-sc-label {",
      "  display: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-name {",
      "  font-size: 20px !important;",
      "  font-weight: 900 !important;",
      "  color: #3d2200 !important;",
      "  text-shadow: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-badge {",
      "  background: rgba(255, 250, 230, 0.65) !important;",
      "  border: 1.5px solid #9a701e !important;",
      "  color: #4a2c00 !important;",
      "  font-size: 10.5px !important;",
      "  font-weight: 800 !important;",
      "  padding: 4px 10px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-chip {",
      "  display: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-id {",
      "  color: #5c3a00 !important;",
      "  font-size: 11px !important;",
      "  font-weight: 800 !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-flip-btn {",
      "  background: rgba(74, 44, 0, 0.14) !important;",
      "  border: 1.4px solid #8c6216 !important;",
      "  color: #4a2c00 !important;",
      "}",
      /* Back side pills */
      "#fbStudentFlipWrap .fb-sc-pill {",
      "  background: rgba(74, 44, 0, 0.12) !important;",
      "  border: 1px solid rgba(110, 72, 10, 0.45) !important;",
      "  color: #3d2200 !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-cta {",
      "  background: linear-gradient(90deg, #5c3a00, #8a5a00, #5c3a00) !important;",
      "  color: #fef3c7 !important;",
      "}",
      /* Golden New Year 2027 Ribbon Banner (Only 1 Jan 2027) */
      ".fb-ny-ribbon {",
      "  position: relative;",
      "  z-index: 4;",
      "  display: block;",
      "  width: 100%;",
      "  margin-top: 6px;",
      "  padding: 6px 10px;",
      "  border-radius: 6px;",
      "  text-align: center;",
      "  background: linear-gradient(90deg, #c59b32 0%, #f5df94 25%, #e2bd56 50%, #f5df94 75%, #c59b32 100%);",
      "  border: 1px solid #9f751c;",
      "  color: #3d2200;",
      "  font-size: 11.5px;",
      "  font-weight: 800;",
      "  letter-spacing: 0.2px;",
      "  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.22);",
      "}",
      /* Subject cards PNG support */
      ".subject-btn.hist { position: relative !important; overflow: hidden !important; background: url('./hist_gate.png') right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #4f46e5, #312e81) !important; }",
      ".subject-btn.geo  { position: relative !important; overflow: hidden !important; background: url('./geo_globe.png') right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #0d9488, #115e59) !important; }",
      ".subject-btn.pol  { position: relative !important; overflow: hidden !important; background: url('./pol_scale.png') right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #d97706, #92400e) !important; }",
      ".subject-btn.hin  { position: relative !important; overflow: hidden !important; background: url('./hin_book.png')  right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #e11d48, #881337) !important; }",
      ".subject-btn.eng  { position: relative !important; overflow: hidden !important; background: url('./eng_note.png')  right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #0284c7, #0c4a6e) !important; }",
      ".subject-btn.hsc  { position: relative !important; overflow: hidden !important; background: url('./hsc_house.png') right 6px bottom 2px / 58px auto no-repeat, linear-gradient(135deg, #7c3aed, #4c1d95) !important; }",
      ".subject-btn > * { position: relative; z-index: 2; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  var flipTimer = null;
  function start20sFlip() {
    if (flipTimer) clearInterval(flipTimer);
    flipTimer = setInterval(function () {
      if (document.hidden) return;
      var md = document.getElementById("fbIdCardModal");
      if (md && md.classList.contains("open")) return;
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      var inner = document.querySelector("#fbStudentFlipWrap .fb-sc-inner");
      if (inner) inner.classList.toggle("is-flipped");
    }, 20000);
  }

  function applyNewYear2027() {
    var wrap = document.getElementById("fbStudentFlipWrap");
    if (!wrap) return;

    /* 1) Title -> Focus Board Pass 2027 */
    var titleEl = wrap.querySelector(".fb-sc-front .fb-sc-title");
    if (titleEl && titleEl.textContent.indexOf("2027") === -1) {
      titleEl.textContent = "Focus Board Pass 2027";
    }

    /* 2) Subtitle -> 2027 Bihar Board Target */
    var subEl = wrap.querySelector(".fb-sc-front .fb-sc-sub");
    if (subEl && subEl.textContent.indexOf("TARGET") === -1) {
      subEl.textContent = "2027 BIHAR BOARD TARGET • 450 / 500 (90%)";
    }

    /* 3) Verified badge -> Verified Champion */
    var badgeEl = wrap.querySelector(".fb-sc-front .fb-sc-badge");
    if (badgeEl && badgeEl.textContent !== "Verified Champion") {
      badgeEl.textContent = "Verified Champion";
    }

    /* 4) Bihar Board Logo inside medal */
    var medal = wrap.querySelector(".fb-sc-front .fb-sc-medal");
    if (medal && !medal.dataset.nyLogoDone) {
      medal.dataset.nyLogoDone = "1";
      var img = new Image();
      img.onload = function () {
        medal.innerHTML = '<img src="./bseb_logo.png" alt="BSEB" style="width:100%;height:100%;object-fit:contain;border-radius:50%;display:block;" />';
      };
      img.src = "./bseb_logo.png";
    }

    /* 5) New Year 2027 Ribbon Banner — ONLY on 1 Jan 2027 */
    var front = wrap.querySelector(".fb-sc-front");
    var existingRib = wrap.querySelector(".fb-ny-ribbon");
    if (isNewYearDay2027()) {
      if (front && !existingRib) {
        var rib = document.createElement("div");
        rib.className = "fb-ny-ribbon fb-ny-only";
        rib.textContent = "✨ Happy New Year 2027! Naya Saal, Naya Sankalp ✨";
        front.appendChild(rib);
      }
    } else {
      if (existingRib) existingRib.remove();
      document.querySelectorAll(".fb-ny-only").forEach(function (el) { el.remove(); });
    }
  }

  function startMidnightWatcher() {
    setInterval(function () {
      if (!isNewYearDay2027()) {
        document.querySelectorAll(".fb-ny-ribbon, .fb-ny-only").forEach(function (el) {
          el.remove();
        });
      }
    }, 60000);
  }

  function boot() {
    injectStyles();
    applyNewYear2027();
    start20sFlip();
    startMidnightWatcher();
    setInterval(applyNewYear2027, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
