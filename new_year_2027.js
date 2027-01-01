/* Focus Board - New Year 2027 Golden Student Card + Auto-Expiry Ribbon (v1)
 * - Does NOT touch the top-left Focus Board logo (./logo.png).
 * - Applies Golden Pass 2027 style, shine sweep & 20s flip directly on #fbStudentFlipWrap.
 * - Shows Happy New Year 2027 ribbon ONLY on 1 Jan 2027 (auto-hides after midnight).
 * - Keeps curved glowing Power button (#fbPowerFloatBtn & #fbPowerSweepArcGlow) untouched.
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
    if (document.getElementById("fbNY2027Styles")) return;
    var st = document.createElement("style");
    st.id = "fbNY2027Styles";
    st.textContent = [
      /* Golden Metallic Finish for Student Pass Card */
      "#fbStudentFlipWrap .fb-sc-face {",
      "  background: radial-gradient(125% 100% at 18% 8%, rgba(254, 240, 138, 0.34) 0%, rgba(217, 119, 6, 0.24) 36%, rgba(15, 23, 42, 0.96) 78%) !important;",
      "  border: 2px solid rgba(250, 204, 21, 0.88) !important;",
      "  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.48), 0 0 18px rgba(245, 158, 11, 0.22), inset 0 0 0 1px rgba(254, 249, 195, 0.25) !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-face::after {",
      "  animation: fbScShimmer 4.8s ease-in-out infinite !important;",
      "}",
      "#fbStudentFlipWrap .fb-sc-title {",
      "  color: #fef08a !important;",
      "  text-shadow: 0 1px 6px rgba(234, 179, 8, 0.38);",
      "}",
      /* Auto-expiring New Year 2027 Ribbon */
      ".fb-ny-ribbon {",
      "  position: relative;",
      "  z-index: 4;",
      "  display: block;",
      "  width: 100%;",
      "  margin-top: 6px;",
      "  padding: 5px 10px;",
      "  border-radius: 8px;",
      "  text-align: center;",
      "  background: linear-gradient(90deg, #b45309, #fde047, #f59e0b, #fde047, #b45309);",
      "  color: #3b1d00;",
      "  font-size: 11px;",
      "  font-weight: 900;",
      "  letter-spacing: 0.25px;",
      "  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.32);",
      "}",
      ".fb-ny-ribbon.hidden { display: none !important; }"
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

    /* Update card title to Focus Board Pass 2027 */
    var titleEl = wrap.querySelector(".fb-sc-front .fb-sc-title");
    if (titleEl && titleEl.textContent.indexOf("2027") === -1) {
      titleEl.textContent = "Focus Board Pass 2027";
    }

    /* Optional: If you upload bseb_logo.png to your folder, it automatically shows in medal */
    var medal = wrap.querySelector(".fb-sc-front .fb-sc-medal");
    if (medal && !medal.dataset.nyLogoDone) {
      medal.dataset.nyLogoDone = "1";
      var img = new Image();
      img.onload = function () {
        medal.style.background = "#ffffff";
        medal.style.padding = "2px";
        medal.style.overflow = "hidden";
        medal.innerHTML = '<img src="./bseb_logo.png" alt="BSEB" style="width:100%;height:100%;object-fit:contain;border-radius:50%;display:block;" />';
      };
      img.src = "./bseb_logo.png";
    }

    /* New Year 2027 Ribbon — ONLY on 1 Jan 2027 */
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

    /* Re-apply if student_card.js re-renders the card */
    setInterval(applyNewYear2027, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
