/* Focus Board — PW-Style Fixed App Shell (header_fix.js v3)
 * Top header (.app-header) & Bottom bar (#bottomNav) stay 100% fixed on top layer.
 * Only the middle content (.app-container) scrolls smoothly behind/between them.
 */
(function () {
  "use strict";

  function injectStyles() {
    if (document.getElementById("fbFixedHeaderStyles")) return;
    var css = [
      /* Lock outer page so only the middle app area scrolls (no rubber-band wiggle) */
      "html, body {",
      "  margin: 0 !important;",
      "  padding: 0 !important;",
      "  height: 100% !important;",
      "  height: 100dvh !important;",
      "  overflow: hidden !important;",
      "  overscroll-behavior: none !important;",
      "}",

      /* Edge-to-edge fixed header flush to Top, Left & Right */
      ".app-header {",
      "  position: fixed !important;",
      "  top: 0 !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  width: 100% !important;",
      "  max-width: 100% !important;",
      "  margin: 0 !important;",
      "  border-radius: 0 !important;",
      "  box-sizing: border-box !important;",
      "  z-index: 950 !important;",
      "  background: #0d1323 !important;",
      "  padding: calc(env(safe-area-inset-top, 0px) + 10px) 14px 9px 14px !important;",
      "  border: none !important;",
      "  border-bottom: 1px solid rgba(148, 163, 184, 0.18) !important;",
      "  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35) !important;",
      "}",
      "body.light-mode .app-header {",
      "  background: #ffffff !important;",
      "  border-bottom: 1px solid #e2e8f0 !important;",
      "  box-shadow: 0 3px 14px rgba(15, 23, 42, 0.08) !important;",
      "}",

      /* Fixed bottom nav bar always on top layer */
      "#bottomNav, .bottom-nav {",
      "  position: fixed !important;",
      "  bottom: 0 !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  width: 100% !important;",
      "  z-index: 950 !important;",
      "}",

      /* Middle scrollable viewport strictly between header and bottom bar */
      ".app-container {",
      "  position: fixed !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  top: 106px;",
      "  bottom: 64px;",
      "  width: 100% !important;",
      "  max-width: 100% !important;",
      "  margin: 0 !important;",
      "  padding: 12px 14px 22px 14px !important;",
      "  box-sizing: border-box !important;",
      "  overflow-y: auto !important;",
      "  overflow-x: hidden !important;",
      "  -webkit-overflow-scrolling: touch !important;",
      "  overscroll-behavior-y: contain !important;",
      "  border-radius: 0 !important;",
      "  border: none !important;",
      "  box-shadow: none !important;",
      "  scrollbar-width: none !important;",
      "  -ms-overflow-style: none !important;",
      "  z-index: 10 !important;",
      "}",
      ".app-container::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }",

      /* 2-row flex layout inside header */
      ".app-header .header-flex {",
      "  display: flex !important;",
      "  flex-direction: column !important;",
      "  align-items: stretch !important;",
      "  gap: 8px !important;",
      "  width: 100% !important;",
      "  margin: 0 !important;",
      "}",
      ".app-header .fb-hdr-top {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  justify-content: flex-start !important;",
      "  gap: 10px !important;",
      "  width: 100% !important;",
      "}",
      ".app-header .brand-row {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  gap: 10px !important;",
      "  min-width: 0 !important;",
      "}",
      ".app-header .fb-logo {",
      "  width: 38px !important;",
      "  height: 38px !important;",
      "  min-width: 38px !important;",
      "  flex-shrink: 0 !important;",
      "}",
      ".app-header .brand-text h1,",
      ".app-header #appTitle {",
      "  font-size: 18px !important;",
      "  line-height: 1.15 !important;",
      "  margin: 0 !important;",
      "  letter-spacing: 0.2px !important;",
      "}",
      ".app-header .subtitle {",
      "  font-size: 11px !important;",
      "  line-height: 1.2 !important;",
      "  margin: 2px 0 0 0 !important;",
      "  opacity: 0.85 !important;",
      "}",
      ".app-header .fb-hdr-bar {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  justify-content: space-between !important;",
      "  gap: 8px !important;",
      "  padding-top: 7px !important;",
      "  border-top: 1px solid rgba(148, 163, 184, 0.14) !important;",
      "  width: 100% !important;",
      "}",
      "body.light-mode .app-header .fb-hdr-bar {",
      "  border-top: 1px solid #e2e8f0 !important;",
      "}",
      ".app-header .pw-menu-btn {",
      "  width: 36px !important;",
      "  height: 36px !important;",
      "  min-width: 36px !important;",
      "  padding: 0 !important;",
      "  border-radius: 10px !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  background: rgba(30, 41, 59, 0.8) !important;",
      "  border: 1px solid rgba(148, 163, 184, 0.22) !important;",
      "  flex-shrink: 0 !important;",
      "}",
      "body.light-mode .app-header .pw-menu-btn {",
      "  background: #f1f5f9 !important;",
      "  border-color: #cbd5e1 !important;",
      "}",
      "body.light-mode .app-header .pw-menu-btn svg {",
      "  stroke: #0f172a !important;",
      "}",
      ".app-header .header-actions {",
      "  display: flex !important;",
      "  align-items: center !important;",
      "  justify-content: flex-end !important;",
      "  gap: 8px !important;",
      "  flex-wrap: nowrap !important;",
      "}",
      ".app-header .header-actions .fb-theme-btn,",
      ".app-header .header-actions .share-btn,",
      ".app-header .header-actions .bell-btn {",
      "  width: 36px !important;",
      "  height: 36px !important;",
      "  min-width: 36px !important;",
      "  padding: 0 !important;",
      "  border-radius: 10px !important;",
      "  font-size: 16px !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  flex-shrink: 0 !important;",
      "  background: rgba(30, 41, 59, 0.8) !important;",
      "  border: 1px solid rgba(148, 163, 184, 0.22) !important;",
      "}",
      "body.light-mode .app-header .header-actions .fb-theme-btn,",
      "body.light-mode .app-header .header-actions .share-btn,",
      "body.light-mode .app-header .header-actions .bell-btn {",
      "  background: #f1f5f9 !important;",
      "  border-color: #cbd5e1 !important;",
      "}",
      ".app-header .header-actions .fb-streak-btn {",
      "  height: 36px !important;",
      "  padding: 0 11px !important;",
      "  border-radius: 999px !important;",
      "  font-size: 13px !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  gap: 5px !important;",
      "  flex-shrink: 0 !important;",
      "}",
      "body.light-mode .app-header .header-actions .fb-streak-btn:not(.active) {",
      "  background: #f1f5f9 !important;",
      "  border-color: #cbd5e1 !important;",
      "  color: #334155 !important;",
      "}",
      "body.light-mode .app-header .header-actions .fb-streak-btn.active {",
      "  background: linear-gradient(135deg, #fef3c7, #ffedd5) !important;",
      "  border-color: #f59e0b !important;",
      "  color: #9a3412 !important;",
      "}"
    ].join("\n");

    var st = document.createElement("style");
    st.id = "fbFixedHeaderStyles";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function arrangeHeader() {
    var hdr = document.querySelector(".app-header");
    if (!hdr) return;

    /* Move .app-header directly onto <body> so fixed positioning never gets clipped by .app-container */
    if (hdr.parentNode !== document.body) {
      document.body.insertBefore(hdr, document.body.firstChild);
    }

    var flex = hdr.querySelector(".header-flex");
    if (!flex || document.getElementById("fbHdrBarRow")) return;

    var menuBtn = flex.querySelector(".pw-menu-btn");
    var brandRow = flex.querySelector(".brand-row");
    var actions = flex.querySelector(".header-actions");
    if (!brandRow || !actions) return;

    var topRow = document.createElement("div");
    topRow.id = "fbHdrTopRow";
    topRow.className = "fb-hdr-top";
    topRow.appendChild(brandRow);

    var barRow = document.createElement("div");
    barRow.id = "fbHdrBarRow";
    barRow.className = "fb-hdr-bar";
    if (menuBtn) barRow.appendChild(menuBtn);
    barRow.appendChild(actions);

    flex.innerHTML = "";
    flex.appendChild(topRow);
    flex.appendChild(barRow);
  }

  function syncViewportBounds() {
    var hdr = document.querySelector(".app-header");
    var nav = document.getElementById("bottomNav") || document.querySelector(".bottom-nav");
    var app = document.querySelector(".app-container");
    if (!app) return;

    var topH = hdr ? Math.ceil(hdr.getBoundingClientRect().height || 106) : 0;
    var botH = (nav && window.getComputedStyle(nav).display !== "none")
      ? Math.ceil(nav.getBoundingClientRect().height || 64)
      : 0;

    app.style.top = topH + "px";
    app.style.bottom = botH + "px";
  }

  function init() {
    injectStyles();
    arrangeHeader();
    syncViewportBounds();
    setTimeout(syncViewportBounds, 120);
    setTimeout(syncViewportBounds, 450);
    window.addEventListener("resize", syncViewportBounds);
    window.addEventListener("orientationchange", syncViewportBounds);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
