/* Focus Board - Pro Balanced UI Polish (ui_polish.js v1)
 * - Balances header row-2 action buttons to uniform crisp 40px height.
 * - Cleans Student + ADMIN + XP bar spacing.
 * - Redesigns tall chunky Subject cards into sleek horizontal 2-column cards
 *   with frosted icon boxes so all 6 subjects fit cleanly above the Power button.
 * - Works automatically for BOTH Class 10th and Class 12th, Dark & Light modes.
 * - Pure CSS injection, zero changes to existing logic, data, or offline mode.
 */
(function () {
  "use strict";

  function injectPolishCss() {
    if (document.getElementById("fbUiPolishCss")) return;
    var st = document.createElement("style");
    st.id = "fbUiPolishCss";
    st.textContent = [
      /* 1) Balanced uniform 40px header action row */
      "#fbHeaderRow2, .fb-header-row2 {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  gap: 8px !important;",
      "}",
      "#fbHeaderRow2 .pw-menu-btn, .fb-header-row2 .pw-menu-btn,",
      "#fbHeaderRow2 .bell-btn, .fb-header-row2 .bell-btn,",
      "#fbHeaderRow2 #themeToggleBtn, .fb-header-row2 #themeToggleBtn {",
      "  height: 40px !important;",
      "  min-width: 40px !important;",
      "  border-radius: 12px !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  box-sizing: border-box !important;",
      "}",
      "#fbHeaderRow2 #fbStreakBtn, .fb-header-row2 #fbStreakBtn,",
      "#fbHeaderRow2 #fbGoldCoinBtn, .fb-header-row2 #fbGoldCoinBtn {",
      "  height: 40px !important;",
      "  min-height: 40px !important;",
      "  padding: 0 12px !important;",
      "  border-radius: 999px !important;",
      "  font-size: 14px !important;",
      "  font-weight: 800 !important;",
      "  box-sizing: border-box !important;",
      "}",

      /* 2) Clean Student + ADMIN + XP bar spacing */
      "#homeScreen .profile-bar {",
      "  padding: 9px 12px !important;",
      "  border-radius: 14px !important;",
      "  margin-bottom: 10px !important;",
      "  gap: 8px !important;",
      "}",
      "#homeScreen .profile-bar strong {",
      "  font-size: 13.5px !important;",
      "  letter-spacing: 0.1px !important;",
      "}",
      "#homeScreen .profile-bar .admin-badge, #homeScreen .profile-bar [class*='admin'] {",
      "  margin-top: 3px !important;",
      "  display: inline-flex !important;",
      "}",

      /* 3) Harmonized spacing for Smart ID card & Countdown bar */
      "#fbStudentFlipWrap {",
      "  margin-bottom: 10px !important;",
      "}",
      "#fbHomeCountdownBar {",
      "  margin-bottom: 11px !important;",
      "}",
      "#homeScreen .section-label {",
      "  margin: 4px 0 8px 2px !important;",
      "  font-size: 11.5px !important;",
      "  letter-spacing: 0.8px !important;",
      "  font-weight: 800 !important;",
      "}",

      /* 4) Sleek horizontal 2-column Subject Cards (fits all 6 cleanly!) */
      "#homeScreen .subject-grid {",
      "  display: grid !important;",
      "  grid-template-columns: repeat(2, 1fr) !important;",
      "  gap: 9px !important;",
      "  margin-bottom: 12px !important;",
      "}",
      "#homeScreen .subject-grid .subject-btn {",
      "  display: flex !important;",
      "  flex-direction: row !important;",
      "  align-items: center !important;",
      "  justify-content: flex-start !important;",
      "  gap: 9px !important;",
      "  min-height: 52px !important;",
      "  height: auto !important;",
      "  padding: 8px 10px !important;",
      "  border-radius: 13px !important;",
      "  border: 1px solid rgba(255, 255, 255, 0.18) !important;",
      "  box-shadow: 0 5px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;",
      "  text-align: left !important;",
      "  transition: transform 0.14s ease, filter 0.14s ease !important;",
      "}",
      "#homeScreen .subject-grid .subject-btn:active {",
      "  transform: scale(0.97) !important;",
      "  filter: brightness(1.06) !important;",
      "}",
      "#homeScreen .subject-grid .subject-btn .sub-icon {",
      "  width: 34px !important;",
      "  height: 34px !important;",
      "  min-width: 34px !important;",
      "  border-radius: 9px !important;",
      "  background: rgba(255, 255, 255, 0.2) !important;",
      "  border: 1px solid rgba(255, 255, 255, 0.18) !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  font-size: 18px !important;",
      "  line-height: 1 !important;",
      "  margin: 0 !important;",
      "  flex-shrink: 0 !important;",
      "}",
      "#homeScreen .subject-grid .subject-btn > span:not(.sub-icon) {",
      "  font-size: 13px !important;",
      "  font-weight: 800 !important;",
      "  line-height: 1.18 !important;",
      "  color: #ffffff !important;",
      "  text-align: left !important;",
      "  word-break: break-word !important;",
      "}",

      /* 5) Sleek action buttons below grid + safe breathing room above floating Power orb */
      "#homeScreen .doubt-main-btn, #homeScreen .perf-main-btn {",
      "  padding: 11px 14px !important;",
      "  border-radius: 13px !important;",
      "  font-size: 13.5px !important;",
      "  margin-top: 8px !important;",
      "}",
      ".app-container {",
      "  padding-bottom: 58px !important;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectPolishCss);
  else injectPolishCss();
})();
