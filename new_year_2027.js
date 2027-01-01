/* Focus Board - New Year 2027 Compact & Balanced Golden Pass (v3)
 * - Slim 152px light golden metallic card (no bulky height).
 * - Clean subject buttons: text on left, subtle PNG on right (no overlap/cut).
 * - Keeps top-left Focus Board logo (./logo.png) and glowing Power button untouched.
 * - Auto-flips every 20 seconds + sweeps metallic shine.
 * - Shows Happy New Year 2027 ribbon ONLY on 1 Jan 2027 (auto-hides after midnight).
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
      /* 1) Compact & Sleek Light Golden Metallic Card */
      "#fbStudentFlipWrap {",
      "  margin: 4px 0 10px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-inner {",
      "  height: 152px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-face {",
      "  background: linear-gradient(135deg, #fbf0c9 0%, #f1d98c 42%, #e0ba5c 78%, #d2a43c 100%) !important;",
      "  border: 1.8px solid #b5892a !important;",
      "  border-radius: 15px !important;",
      "  padding: 11px 14px !important;",
      "  color: #3d2200 !important;",
      "  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.42), inset 0 0 0 3px rgba(255, 248, 220, 0.5), inset 0 0 0 4.5px rgba(146, 98, 12, 0.35) !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-notch-l,",
      "#fbStudentFlipWrap .fb-sc-notch-r {",
      "  display: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-face::after {",
      "  background: linear-gradient(110deg, transparent 0%, rgba(255,255,255,0.42) 48%, rgba(255,252,230,0.62) 52%, transparent 100%) !important;",
      "  animation: fbScShimmer 5s ease-in-out infinite !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-medal {",
      "  width: 44px !important;",
      "  height: 44px !important;",
      "  background: #ffffff !important;",
      "  border: 1.8px solid #8b1d1d !important;",
      "  padding: 2px !important;",
      "  overflow: hidden !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-title {",
      "  font-size: 16.5px !important;",
      "  font-weight: 800 !important;",
      "  color: #4a2c00 !important;",
      "  text-shadow: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-sub {",
      "  font-size: 9.5px !important;",
      "  font-weight: 800 !important;",
      "  color: #5c3a00 !important;",
      "  opacity: 1 !important;",
      "  text-transform: uppercase !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-label { display: none !important; }",
      "#fbStudentFlipWrap .fb-sc-name {",
      "  font-size: 17.5px !important;",
      "  font-weight: 900 !important;",
      "  color: #3d2200 !important;",
      "  text-shadow: none !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-badge {",
      "  background: rgba(255, 250, 230, 0.72) !important;",
      "  border: 1.2px solid #9a701e !important;",
      "  color: #4a2c00 !important;",
      "  font-size: 9.5px !important;",
      "  font-weight: 800 !important;",
      "  padding: 3px 8px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-chip { display: none !important; }",
      "#fbStudentFlipWrap .fb-sc-id {",
      "  color: #5c3a00 !important;",
      "  font-size: 10.5px !important;",
      "  font-weight: 800 !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-flip-btn {",
      "  width: 28px !important;",
      "  height: 28px !important;",
      "  font-size: 13px !important;",
      "  background: rgba(74, 44, 0, 0.14) !important;",
      "  border: 1.2px solid #8c6216 !important;",
      "  color: #4a2c00 !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-pill {",
      "  background: rgba(74, 44, 0, 0.12) !important;",
      "  border: 1px solid rgba(110, 72, 10, 0.4) !important;",
      "  color: #3d2200 !important;",
      "  font-size: 10px !important;",
      "  padding: 4px 3px !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-cta {",
      "  background: linear-gradient(90deg, #5c3a00, #8a5a00, #5c3a00) !important;",
      "  color: #fef3c7 !important;",
      "  padding: 8px 10px !important;",
      "  font-size: 11.5px !important;",
      "}",
      /* Compact Golden New Year Ribbon */
      ".fb-ny-ribbon {",
      "  position: relative;",
      "  z-index: 4;",
      "  display: block;",
      "  width: 100%;",
      "  margin-top: 4px;",
      "  padding: 3.5px 8px;",
      "  border-radius: 6px;",
      "  text-align: center;",
      "  background: linear-gradient(90deg, #c59b32 0%, #f5df94 25%, #e2bd56 50%, #f5df94 75%, #c59b32 100%);",
      "  border: 1px solid #9f751c;",
      "  color: #3d2200;",
      "  font-size: 10.5px;",
      "  font-weight: 800;",
      "  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);",
      "}",

      /* 2) Clean, Non-Overlapping Subject Cards */
      ".subject-grid {",
      "  gap: 8px !important;",
      "}",
      ".subject-btn {",
      "  position: relative !important;",
      "  overflow: hidden !important;",
      "  min-height: 62px !important;",
      "  padding: 10px 44px 10px 12px !important;",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  justify-content: flex-start !important;",
      "  text-align: left !important;",
      "  border-radius: 14px !important;",
      "}",
      ".subject-btn > span:not(.sub-icon) {",
      "  position: relative;",
      "  z-index: 2;",
      "  font-size: 13.5px !important;",
      "  font-weight: 800 !important;",
      "  line-height: 1.2 !important;",
      "  text-shadow: 0 1px 4px rgba(0,0,0,0.45);",
      "  white-space: normal !important;",
      "}",
      ".subject-btn .sub-icon {",
      "  display: none !important;",
      "}",
      ".subject-btn.hist { background: url('./hist_gate.png') right 6px bottom 4px / 40px auto no-repeat, linear-gradient(135deg, #4f46e5, #312e81) !important; }",
      ".subject-btn.geo  { background: url('./geo_globe.png') right 6px bottom 4px / 42px auto no-repeat, linear-gradient(135deg, #0d9488, #115e59) !important; }",
      ".subject-btn.pol  { background: url('./pol_scale.png') right 6px bottom 4px / 40px auto no-repeat, linear-gradient(135deg, #d97706, #92400e) !important; }",
      ".subject-btn.hin  { background: url('./hin_book.png')  right 6px bottom 4px / 44px auto no-repeat, linear-gradient(135deg, #e11d48, #881337) !important; }",
      ".subject-btn.eng  { background: url('./eng_note.png')  right 6px bottom 4px / 40px auto no-repeat, linear-gradient(135deg, #0284c7, #0c4a6e) !important; }",
      ".subject-btn.hsc  { background: url('./hsc_house.png') right 6px bottom 4px / 42px auto no-repeat, linear-gradient(135deg, #7c3aed, #4c1d95) !important; }"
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

    var titleEl = wrap.querySelector(".fb-sc-front .fb-sc-title");
    if (titleEl && titleEl.textContent.indexOf("2027") === -1) {
      titleEl.textContent = "Focus Board Pass 2027";
    }

    var subEl = wrap.querySelector(".fb-sc-front .fb-sc-sub");
    if (subEl && subEl.textContent.indexOf("TARGET") === -1) {
      subEl.textContent = "2027 BIHAR BOARD TARGET • 450 / 500 (90%)";
    }

    var badgeEl = wrap.querySelector(".fb-sc-front .fb-sc-badge");
    if (badgeEl && badgeEl.textContent !== "Verified Champion") {
      badgeEl.textContent = "Verified Champion";
    }

    var medal = wrap.querySelector(".fb-sc-front .fb-sc-medal");
    if (medal && !medal.dataset.nyLogoDone) {
      medal.dataset.nyLogoDone = "1";
      var img = new Image();
      img.onload = function () {
        medal.innerHTML = '<img src="./bseb_logo.png" alt="BSEB" style="width:100%;height:100%;object-fit:contain;border-radius:50%;display:block;" />';
      };
      img.src = "./bseb_logo.png";
    }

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
