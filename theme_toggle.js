/* Focus Board - 1-Click Light / Dark Mode Toggle (v1) */
(function () {
  var THEME_KEY = "focusBoardTheme_v1";

  function ensureStyles() {
    if (document.getElementById("fbThemeStyles")) return;
    var st = document.createElement("style");
    st.id = "fbThemeStyles";
    st.textContent = `
      /* Compact header so 3 right buttons NEVER overlap Focus Board / Bihar Board (Dark & Light) */
      .header-flex {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        flex-wrap: nowrap !important;
      }
      .header-left {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        min-width: 0 !important;
        flex: 1 1 auto !important;
      }
      .brand-row {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        min-width: 0 !important;
        flex: 1 1 auto !important;
      }
      .fb-logo {
        width: 34px !important;
        height: 34px !important;
        flex-shrink: 0 !important;
      }
      .brand-text {
        min-width: 0 !important;
        overflow: hidden !important;
      }
      #appTitle {
        font-size: 16px !important;
        line-height: 1.15 !important;
        white-space: nowrap !important;
        margin: 0 !important;
      }
      .subtitle {
        font-size: 9.6px !important;
        line-height: 1.2 !important;
        white-space: nowrap !important;
        margin: 1px 0 0 0 !important;
      }
      .pw-menu-btn {
        padding: 2px !important;
        flex-shrink: 0 !important;
      }
      .header-actions {
        display: flex !important;
        align-items: center !important;
        gap: 4px !important;
        flex-shrink: 0 !important;
      }
      .header-actions .fb-theme-btn,
      .header-actions .share-btn,
      .header-actions .bell-btn {
        width: 30px !important;
        height: 30px !important;
        min-width: 30px !important;
        padding: 0 !important;
        border-radius: 9px !important;
        font-size: 14px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
      }
      body.light-mode #installBanner p,
      body.light-mode .install-sub {
        color: #334155 !important;
      }

      /* Toggle button in header */
      .fb-theme-btn {
        width: 38px; height: 38px; border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(30, 41, 59, 0.85);
        color: #f8fafc; font-size: 17px; line-height: 1;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; padding: 0; flex-shrink: 0;
        transition: background 0.18s, transform 0.12s, border-color 0.18s;
      }
      .fb-theme-btn:active { transform: scale(0.92); }

      /* ---------- LIGHT MODE THEME ---------- */
      body.light-mode,
      body.light-mode .app-container {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      body.light-mode .app-header {
        background: #ffffff !important;
        border-bottom: 1px solid #e2e8f0 !important;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05) !important;
      }
      body.light-mode #appTitle,
      body.light-mode h2,
      body.light-mode h3,
      body.light-mode strong {
        color: #0f172a !important;
      }
      body.light-mode .subtitle,
      body.light-mode .profile-label,
      body.light-mode .section-label,
      body.light-mode .study-sub-meta,
      body.light-mode .res-meta,
      body.light-mode .res-stat-label,
      body.light-mode .perf-label {
        color: #475569 !important;
      }
      body.light-mode .pw-menu-btn svg line {
        stroke: #0f172a !important;
      }
      body.light-mode .share-btn,
      body.light-mode .bell-btn,
      body.light-mode .fb-theme-btn {
        background: #f8fafc !important;
        border: 1px solid #cbd5e1 !important;
        color: #0f172a !important;
      }

      /* Cards, bars, inputs */
      body.light-mode .profile-bar,
      body.light-mode .card,
      body.light-mode .study-sub-card,
      body.light-mode .res-header-card,
      body.light-mode .res-stat-box,
      body.light-mode .prog-card,
      body.light-mode .perf-card,
      body.light-mode .doubt-main-btn,
      body.light-mode .perf-main-btn,
      body.light-mode .back-btn,
      body.light-mode .res-btn-outline,
      body.light-mode .chapter-card,
      body.light-mode .note-card,
      body.light-mode .doubt-card,
      body.light-mode .notif-card {
        background: #ffffff !important;
        color: #0f172a !important;
        border-color: #cbd5e1 !important;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05) !important;
      }
      body.light-mode .study-sub-title { color: #0f172a !important; }
      body.light-mode input,
      body.light-mode select,
      body.light-mode textarea {
        background: #f8fafc !important;
        color: #0f172a !important;
        border: 1px solid #cbd5e1 !important;
      }
      body.light-mode input::placeholder,
      body.light-mode textarea::placeholder {
        color: #64748b !important;
      }
      body.light-mode table,
      body.light-mode td,
      body.light-mode th {
        color: #0f172a !important;
        border-color: #e2e8f0 !important;
      }

      /* Bottom Navigation */
      body.light-mode #bottomNav,
      body.light-mode .bottom-nav {
        background: #ffffff !important;
        border-top: 1px solid #e2e8f0 !important;
        box-shadow: 0 -2px 12px rgba(15, 23, 42, 0.06) !important;
      }
      body.light-mode .bnav-btn { color: #475569 !important; }
      body.light-mode .bnav-btn.active { color: #4f46e5 !important; }

      /* Quiz & Result screens */
      body.light-mode #quizScreen,
      body.light-mode #resultSummaryScreen,
      body.light-mode .exam-top-bar,
      body.light-mode .exam-nav-row,
      body.light-mode .res-tabs {
        background: #f8fafc !important;
        color: #0f172a !important;
        border-color: #e2e8f0 !important;
      }
      body.light-mode .exam-q-text,
      body.light-mode .exam-sub-name,
      body.light-mode .mark-review-row,
      body.light-mode .res-title,
      body.light-mode .res-stat-num {
        color: #0f172a !important;
      }
      body.light-mode .exam-option,
      body.light-mode .res-tab {
        background: #ffffff !important;
        color: #0f172a !important;
        border-color: #cbd5e1 !important;
      }
      body.light-mode .res-tab.active {
        background: #4f46e5 !important;
        color: #ffffff !important;
      }
      body.light-mode #notePdfBox {
        background: #f8fafc !important;
        border-color: #0284c7 !important;
      }

      /* AI Guru screen in Light Mode */
      body.light-mode #aiGuruScreen {
        background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%) !important;
      }
      body.light-mode .aig-header,
      body.light-mode .aig-input-bar,
      body.light-mode .aig-img-preview-bar {
        background: #ffffff !important;
        border-color: #e2e8f0 !important;
      }
      body.light-mode .aig-chips {
        background: #f1f5f9 !important;
        border-color: #e2e8f0 !important;
      }
      body.light-mode .aig-title,
      body.light-mode .aig-welcome-title,
      body.light-mode .aig-drawer-head h3,
      body.light-mode .aig-hist-title,
      body.light-mode .aig-attach-opt,
      body.light-mode .aig-preview-title {
        color: #0f172a !important;
      }
      body.light-mode .aig-status,
      body.light-mode .aig-welcome-sub,
      body.light-mode .aig-meta,
      body.light-mode .aig-hist-meta,
      body.light-mode .aig-preview-sub {
        color: #475569 !important;
      }
      body.light-mode .aig-icon-btn,
      body.light-mode .aig-photo-btn,
      body.light-mode .aig-chip,
      body.light-mode #aiGuruInput.aig-input {
        background: #f8fafc !important;
        border-color: #cbd5e1 !important;
        color: #0f172a !important;
      }
      body.light-mode .aig-new-btn {
        background: rgba(79, 70, 229, 0.12) !important;
        border-color: rgba(79, 70, 229, 0.4) !important;
        color: #3730a3 !important;
      }
      body.light-mode .aig-msg-row.bot .aig-bubble {
        background: #ffffff !important;
        color: #0f172a !important;
        border-color: #cbd5e1 !important;
      }
      body.light-mode .aig-msg-row.bot .aig-bubble strong {
        color: #0f172a !important;
      }
      body.light-mode .aig-thinking { color: #334155 !important; }
      body.light-mode .aig-welcome {
        background: #ffffff !important;
        border-color: #cbd5e1 !important;
      }
      body.light-mode .aig-drawer,
      body.light-mode .aig-attach-menu {
        background: #ffffff !important;
        border-color: #cbd5e1 !important;
      }
      body.light-mode .aig-hist-item {
        background: #f8fafc !important;
        border-color: #e2e8f0 !important;
      }
      body.light-mode .aig-hist-item.active {
        background: #eef2ff !important;
        border-color: #6366f1 !important;
      }
      body.light-mode .aig-file-badge {
        background: rgba(255, 255, 255, 0.2) !important;
        color: #ffffff !important;
      }
    `;
    document.head.appendChild(st);
  }

  function applyTheme(mode) {
    var isLight = mode === "light";
    document.body.classList.toggle("light-mode", isLight);
    try { localStorage.setItem(THEME_KEY, isLight ? "light" : "dark"); } catch (e) {}

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isLight ? "#ffffff" : "#0b1120");

    var btn = document.getElementById("fbThemeToggleBtn");
    if (btn) {
      btn.textContent = isLight ? "🌙" : "☀️";
      btn.setAttribute("title", isLight ? "Dark Mode" : "Light Mode");
      btn.setAttribute("aria-label", isLight ? "Switch to Dark Mode" : "Switch to Light Mode");
    }
  }

  window.toggleFocusBoardTheme = function () {
    var isCurrentlyLight = document.body.classList.contains("light-mode");
    applyTheme(isCurrentlyLight ? "dark" : "light");
  };

  function injectButton() {
    var actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("fbThemeToggleBtn")) return;

    var btn = document.createElement("button");
    btn.id = "fbThemeToggleBtn";
    btn.type = "button";
    btn.className = "fb-theme-btn";
    btn.onclick = window.toggleFocusBoardTheme;
    actions.insertBefore(btn, actions.firstChild);
  }

  function init() {
    ensureStyles();
    injectButton();
    var saved = "dark";
    try { saved = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
    applyTheme(saved);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
