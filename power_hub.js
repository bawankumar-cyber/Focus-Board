/* Focus Board - Floating Gold Power Button + Power Hub (power_hub.js v6)
 * - Adds a gleaming center floating gold "Power" button inside #bottomNav with a left-to-right shine sweep.
 * - Opens Focus Power Hub (auto-works for BOTH Class 10th & Class 12th):
 *   1) Daily Scratch Card (HTML5 Canvas finger scratch-off, variable reward every 24h)
 *   2) 60-Second Rapid Fire Challenge (combo streaks + Daily Best + XP bonus)
 *   3) 3D Flip VVI Flashcards (tap to flip & learn 1 VVI question in 10s)
 * - Zero external dependencies, zero changes to existing quiz/login data.
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var SCRATCH_DATE_KEY = "fb_power_scratch_date_v1";
  var SCRATCH_REWARD_KEY = "fb_power_scratch_reward_v1";
  var RF_BEST_KEY = "fb_power_rf_best_v1";
  var COINS_KEY = "fb_gold_coins_v1";

  var CLASSES_10 = ["10_Science", "10_SocialScience", "10_Maths", "10_Hindi", "10_English", "10_Sanskrit"];
  var CLASSES_12 = ["History", "Geography", "Political Science", "Hindi", "English", "Home Science"];

  var rfTimer = null;
  var rfTimeLeft = 60;
  var rfScore = 0;
  var rfCombo = 0;
  var rfMaxCombo = 0;
  var rfIdx = 0;
  var rfPool = [];
  var rfLocked = false;
  var rfActive = false;
  var countdownInterval = null;
  var currentTab = "scratch";

  function todayStr() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function isScratchedToday() {
    try { return localStorage.getItem(SCRATCH_DATE_KEY) === todayStr(); } catch (e) { return false; }
  }

  function getActiveClassNum() {
    try {
      var c = String(localStorage.getItem("fb_selected_class") || window.fbSelectedClass || "").trim();
      if (c === "10" || c === "10th") return 10;
      if (c === "12" || c === "12th") return 12;
      var p = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (p && p.cls && /10/.test(String(p.cls))) return 10;
    } catch (e) {}
    return 12;
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getQuestionPool() {
    var cls = getActiveClassNum();
    var preferred = cls === 10 ? CLASSES_10 : CLASSES_12;
    var allQ = (typeof allQuestions !== "undefined" && allQuestions) ? allQuestions : (window.allQuestions || {});
    var pool = [];
    var seen = {};

    function collectFromSubjects(subList) {
      for (var i = 0; i < subList.length; i++) {
        var sub = subList[i];
        var chapters = allQ[sub];
        if (!chapters || typeof chapters !== "object") continue;
        var chNames = Object.keys(chapters);
        for (var j = 0; j < chNames.length; j++) {
          var ch = chNames[j];
          var arr = chapters[ch];
          if (!Array.isArray(arr)) continue;
          for (var k = 0; k < arr.length; k++) {
            var q = arr[k];
            if (!q || !q.q || !Array.isArray(q.options) || q.options.length < 2) continue;
            var key = String(q.q).trim().toLowerCase();
            if (seen[key]) continue;
            seen[key] = true;
            pool.push({
              subject: sub.replace(/^10_/, ""),
              chapter: ch,
              q: String(q.q),
              options: q.options.slice(0, 4).map(String),
              answer: (typeof q.answer === "number" ? q.answer : 0)
            });
          }
        }
      }
    }

    collectFromSubjects(preferred);
    if (pool.length < 8) {
      collectFromSubjects(Object.keys(allQ));
    }
    return pool;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function addXpSafe(delta) {
    if (!delta || delta <= 0) return;
    var cur = 0;
    try { cur = Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0); } catch (e) {}
    var next = cur + delta;
    try { localStorage.setItem("studentXP", String(next)); } catch (e) {}
    try {
      var xpEl = document.getElementById("drawerXpVal") || document.getElementById("profileXpVal");
      if (xpEl) xpEl.textContent = next + " XP";
    } catch (e) {}
    var uk = "";
    var fbId = "";
    try {
      uk = localStorage.getItem("focusBoardUserKey") || "";
      fbId = localStorage.getItem("fb_account_fbid_v1") || localStorage.getItem("fb_permanent_id_v1") || "";
    } catch (e) {}
    if (uk) {
      fetch(DB_URL + "/users/" + encodeURIComponent(uk) + "/xp.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next)
      }).catch(function () {});
      fetch(DB_URL + "/xp_leaderboard/" + encodeURIComponent(uk) + "/xp.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next)
      }).catch(function () {});
    }
    if (fbId) {
      fetch(DB_URL + "/student_ids/" + encodeURIComponent(fbId) + "/xp.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next)
      }).catch(function () {});
    }
  }

  function addCoinsSafe(delta) {
    if (!delta || delta <= 0) return;
    var cur = 0;
    try { cur = Math.max(0, parseInt(localStorage.getItem(COINS_KEY) || "0", 10) || 0); } catch (e) {}
    var next = cur + delta;
    try { localStorage.setItem(COINS_KEY, String(next)); } catch (e) {}
    try {
      var badge = document.getElementById("fbGoldCoinVal");
      if (badge) badge.textContent = String(next);
    } catch (e) {}
    if (typeof window.fbRefreshCoins === "function") {
      try { window.fbRefreshCoins(); } catch (e) {}
    }
    var fbId = "";
    try { fbId = localStorage.getItem("fb_account_fbid_v1") || localStorage.getItem("fb_permanent_id_v1") || ""; } catch (e) {}
    if (fbId) {
      fetch(DB_URL + "/referrals/" + encodeURIComponent(fbId) + "/coins.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next)
      }).catch(function () {});
    }
  }

  function showPowerToast(msg) {
    var old = document.getElementById("fbPowerToast");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement("div");
    t.id = "fbPowerToast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }

  function injectCss() {
    if (document.getElementById("fbPowerHubCss")) return;
    var st = document.createElement("style");
    st.id = "fbPowerHubCss";
    st.textContent = [
      /* 5-column bottom nav with TRUE transparent curved notch cutout (60% up / 40% down) */
      "#bottomNav, .bottom-nav {",
      "  position: fixed !important;",
      "  display: grid !important;",
      "  grid-template-columns: repeat(5, 1fr) !important;",
      "  align-items: center !important;",
      "  border-top: none !important;",
      "  border-top-left-radius: 16px !important;",
      "  border-top-right-radius: 16px !important;",
      "  -webkit-mask-image: radial-gradient(circle 38px at 50% -6px, transparent 0, transparent 36.5px, #000 37.5px) !important;",
      "  mask-image: radial-gradient(circle 38px at 50% -6px, transparent 0, transparent 36.5px, #000 37.5px) !important;",
      "  z-index: 950 !important;",
      "}",
      ".fb-pw-spacer {",
      "  display: block !important;",
      "  width: 100% !important;",
      "  height: 100% !important;",
      "  pointer-events: none !important;",
      "}",
      /* EXACT U-SHAPED CURVED SVG CONTOUR BEAM hugging the notch under the gold Power button */
      "#fbPowerSweepBar {",
      "  position: fixed !important;",
      "  left: 0 !important;",
      "  right: 0 !important;",
      "  width: 100% !important;",
      "  height: 48px !important;",
      "  pointer-events: none !important;",
      "  overflow: visible !important;",
      "  background: transparent !important;",
      "  z-index: 958 !important;",
      "}",
      "#fbPowerSweepSvg {",
      "  display: block !important;",
      "  width: 100% !important;",
      "  height: 48px !important;",
      "  overflow: visible !important;",
      "}",
      "#fbPowerSweepArcGlow {",
      "  stroke-dasharray: 220 1220;",
      "  stroke-dashoffset: 220;",
      "  animation: fbPowerContourSweep 3s linear infinite;",
      "}",
      "@keyframes fbPowerContourSweep {",
      "  0% { stroke-dashoffset: 220; }",
      "  100% { stroke-dashoffset: -1000; }",
      "}",
      /* Independent floating gold orb mounted directly on body: 60% above / 40% below */
      "#fbPowerFloatBtn {",
      "  position: fixed !important;",
      "  left: 50% !important;",
      "  transform: translateX(-50%) !important;",
      "  width: 60px !important;",
      "  height: 60px !important;",
      "  border-radius: 50% !important;",
      "  padding: 0 !important;",
      "  margin: 0 !important;",
      "  background: linear-gradient(160deg, #fde047 0%, #f59e0b 52%, #b45309 100%) !important;",
      "  border: 2.5px solid #ffffff !important;",
      "  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.52), 0 2px 8px rgba(0, 0, 0, 0.45) !important;",
      "  display: flex !important;",
      "  flex-direction: column !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  cursor: pointer !important;",
      "  z-index: 965 !important;",
      "  overflow: visible !important;",
      "  -webkit-tap-highlight-color: transparent !important;",
      "  transition: transform 0.14s ease !important;",
      "}",
      "#fbPowerFloatBtn:active { transform: translateX(-50%) scale(0.92) !important; }",
      "#fbPowerFloatBtn .fb-pw-orb-clip {",
      "  position: absolute !important;",
      "  inset: 0 !important;",
      "  border-radius: 50% !important;",
      "  overflow: hidden !important;",
      "  pointer-events: none !important;",
      "}",
      "#fbPowerFloatBtn .fb-pw-orb-clip::after {",
      "  content: '' !important;",
      "  position: absolute !important;",
      "  top: -25% !important;",
      "  left: -95% !important;",
      "  width: 48% !important;",
      "  height: 150% !important;",
      "  background: linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.0) 20%, rgba(255,255,255,0.72) 50%, rgba(255,255,255,0.0) 80%, transparent 100%) !important;",
      "  transform: skewX(-22deg) !important;",
      "  animation: fbPowerShine 3s ease-in-out infinite !important;",
      "}",
      "@keyframes fbPowerShine {",
      "  0% { left: -95%; }",
      "  40% { left: 145%; }",
      "  100% { left: 145%; }",
      "}",
      ".fb-pw-ico { font-size: 20px !important; line-height: 1 !important; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3)); position: relative; z-index: 2; }",
      ".fb-pw-txt { font-size: 10px !important; font-weight: 900 !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(120,53,15,0.75) !important; letter-spacing: 0.25px !important; margin-top: 1px !important; line-height: 1 !important; position: relative; z-index: 2; }",
      ".fb-pw-dot {",
      "  position: absolute !important;",
      "  top: 0px !important;",
      "  right: 1px !important;",
      "  width: 11px !important;",
      "  height: 11px !important;",
      "  border-radius: 50% !important;",
      "  background: #ef4444 !important;",
      "  border: 2px solid #0b1120 !important;",
      "  box-shadow: 0 0 8px rgba(239,68,68,0.85) !important;",
      "  z-index: 10 !important;",
      "  animation: fbPwPulse 1.6s infinite !important;",
      "}",
      ".fb-pw-dot.hidden { display: none !important; }",
      "@keyframes fbPwPulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.22);} }",

      /* Modal */
      "#fbPowerOverlay {",
      "  position: fixed; inset: 0; z-index: 99990;",
      "  background: rgba(2, 6, 23, 0.84);",
      "  backdrop-filter: blur(6px);",
      "  display: flex; align-items: center; justify-content: center;",
      "  padding: 12px; box-sizing: border-box;",
      "}",
      "#fbPowerOverlay.hidden { display: none !important; }",
      ".fb-ph-box {",
      "  width: 100%; max-width: 430px; max-height: 90vh; overflow-y: auto;",
      "  border-radius: 22px; padding: 14px; box-sizing: border-box;",
      "  background: linear-gradient(165deg, #0f172a 0%, #111827 55%, #1e1b4b 100%);",
      "  border: 1.5px solid rgba(251, 191, 36, 0.45);",
      "  box-shadow: 0 18px 46px rgba(0,0,0,0.6), 0 0 28px rgba(245, 158, 11, 0.16);",
      "  color: #f8fafc;",
      "}",
      ".fb-ph-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }",
      ".fb-ph-title { font-size: 16px; font-weight: 900; background: linear-gradient(90deg, #fde047, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }",
      ".fb-ph-close { border: none; background: rgba(148,163,184,0.18); color: #f8fafc; width: 32px; height: 32px; border-radius: 50%; font-size: 16px; cursor: pointer; }",
      ".fb-ph-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: rgba(30,41,59,0.65); padding: 4px; border-radius: 13px; margin-bottom: 12px; }",
      ".fb-ph-tab { border: none; border-radius: 10px; padding: 9px 6px; font-size: 12px; font-weight: 800; cursor: pointer; background: transparent; color: #94a3b8; }",
      ".fb-ph-tab.active { background: linear-gradient(135deg, #f59e0b, #d97706); color: #0f172a; box-shadow: 0 4px 12px rgba(245,158,11,0.35); }",
      ".fb-ph-card { padding: 13px; border-radius: 16px; background: rgba(30,41,59,0.62); border: 1px solid rgba(148,163,184,0.2); }",

      /* Scratch Card */
      ".fb-sc-stage { position: relative; width: 100%; height: 170px; border-radius: 16px; overflow: hidden; margin: 10px 0; border: 2px solid rgba(251,191,36,0.55); background: radial-gradient(circle at top, #422006, #0f172a); touch-action: none; user-select: none; }",
      ".fb-sc-prize { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 12px; box-sizing: border-box; }",
      ".fb-sc-canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; transition: opacity 0.35s ease; }",
      ".fb-sc-btn { width: 100%; border: none; border-radius: 12px; padding: 11px; font-size: 13.5px; font-weight: 900; cursor: pointer; background: linear-gradient(135deg, #fde047, #f59e0b); color: #451a03; }",

      /* Rapid Fire */
      ".fb-rf-bar-wrap { height: 9px; background: rgba(148,163,184,0.22); border-radius: 99px; overflow: hidden; margin: 8px 0 12px 0; }",
      ".fb-rf-bar { height: 100%; width: 100%; background: linear-gradient(90deg, #22c55e, #f59e0b, #ef4444); transition: width 0.25s linear; }",
      ".fb-rf-meta { display: flex; justify-content: space-between; font-size: 12px; font-weight: 800; color: #fde68a; }",
      ".fb-rf-q { font-size: 14.5px; font-weight: 700; line-height: 1.45; margin-bottom: 10px; color: #f8fafc; }",
      ".fb-rf-opt { width: 100%; text-align: left; border: 1px solid rgba(148,163,184,0.3); background: rgba(15,23,42,0.75); color: #f8fafc; border-radius: 11px; padding: 10px 12px; font-size: 13px; font-weight: 600; margin-bottom: 7px; cursor: pointer; }",
      ".fb-rf-opt.ok { background: rgba(34,197,94,0.28) !important; border-color: #22c55e !important; color: #bbf7d0 !important; }",
      ".fb-rf-opt.no { background: rgba(239,68,68,0.28) !important; border-color: #ef4444 !important; color: #fecaca !important; }",

      /* 3D Flashcard */
      ".fb-fc-wrap { perspective: 1000px; margin: 8px 0 12px 0; }",
      ".fb-fc-inner { position: relative; width: 100%; min-height: 185px; transform-style: preserve-3d; transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); cursor: pointer; }",
      ".fb-fc-inner.flipped { transform: rotateY(180deg); }",
      ".fb-fc-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 16px; padding: 16px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }",
      ".fb-fc-front { background: linear-gradient(145deg, #1e293b, #0f172a); border: 1.5px solid rgba(56,189,248,0.45); }",
      ".fb-fc-back { background: linear-gradient(145deg, #064e3b, #0f172a); border: 1.5px solid rgba(34,197,94,0.65); transform: rotateY(180deg); }",

      "#fbPowerChooserBackdrop { position: fixed; inset: 0; z-index: 97000; background: rgba(4, 8, 18, 0.62); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); opacity: 0; transition: opacity 0.2s ease; }",
      "#fbPowerChooserBackdrop.open { opacity: 1; }",
      "#fbPowerChooserBackdrop.hidden { display: none !important; }",
      "#fbPowerChooser {",
      "  position: fixed; left: 50%; bottom: 102px; transform: translateX(-50%) translateY(14px) scale(0.94);",
      "  width: min(312px, calc(100vw - 28px)); z-index: 97001;",
      "  background: rgba(15, 23, 42, 0.96); border: 1px solid rgba(148, 163, 184, 0.28);",
      "  border-radius: 22px; padding: 12px; display: flex; flex-direction: column; gap: 10px;",
      "  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(251, 191, 36, 0.14);",
      "  opacity: 0; transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;",
      "}",
      "#fbPowerChooser.open { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }",
      "#fbPowerChooser.hidden { display: none !important; }",
      "#fbPowerChooser::after {",
      "  content: ''; position: absolute; left: 50%; bottom: -8px; width: 14px; height: 14px;",
      "  background: rgba(15, 23, 42, 0.96); border-right: 1px solid rgba(148, 163, 184, 0.28);",
      "  border-bottom: 1px solid rgba(148, 163, 184, 0.28); transform: translateX(-50%) rotate(45deg);",
      "}",
      ".fb-pw-ch-card {",
      "  width: 100%; display: flex; align-items: center; gap: 12px; text-align: left;",
      "  padding: 13px 14px; border-radius: 16px; cursor: pointer;",
      "  transition: transform 0.14s, filter 0.14s;",
      "}",
      ".fb-pw-ch-card:active { transform: scale(0.97); }",
      ".fb-pw-ch-card.hub {",
      "  background: linear-gradient(135deg, rgba(245,158,11,0.16), rgba(30,41,59,0.92));",
      "  border: 1.5px solid rgba(251,191,36,0.58);",
      "}",
      ".fb-pw-ch-card.reels {",
      "  background: linear-gradient(135deg, rgba(168,85,247,0.22), rgba(30,41,59,0.92));",
      "  border: 1.5px solid rgba(192,132,252,0.68);",
      "}",
      ".fb-pw-ch-ico {",
      "  width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;",
      "  display: flex; align-items: center; justify-content: center; font-size: 20px;",
      "}",
      ".fb-pw-ch-card.hub .fb-pw-ch-ico { background: rgba(245,158,11,0.2); border: 1.5px solid rgba(251,191,36,0.75); }",
      ".fb-pw-ch-card.reels .fb-pw-ch-ico { background: rgba(168,85,247,0.24); border: 1.5px solid rgba(216,180,254,0.8); }",
      ".fb-pw-ch-info { flex: 1; min-width: 0; }",
      ".fb-pw-ch-title { font-size: 15px; font-weight: 800; color: #f8fafc; display: flex; align-items: center; gap: 7px; }",
      ".fb-pw-ch-sub { font-size: 11.5px; font-weight: 600; color: #94a3b8; margin-top: 2px; }",
      ".fb-pw-ch-new { font-size: 9.5px; font-weight: 800; padding: 2px 6px; border-radius: 99px; background: #ef4444; color: #fff; letter-spacing: 0.4px; }",
      ".fb-pw-ch-arr { font-size: 18px; font-weight: 800; color: #fbbf24; flex-shrink: 0; }",
      ".fb-pw-ch-card.reels .fb-pw-ch-arr { color: #d8b4fe; }",
      "#fbPowerToast { position: fixed; left: 50%; bottom: 86px; transform: translateX(-50%); z-index: 999999; background: #0f172a; color: #fef3c7; border: 1px solid rgba(251,191,36,0.75); padding: 9px 14px; border-radius: 12px; font-size: 12.5px; font-weight: 800; box-shadow: 0 8px 24px rgba(0,0,0,0.5); text-align: center; max-width: 90vw; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function updateDot() {
    var dot = document.getElementById("fbPowerDot");
    if (!dot) return;
    if (isScratchedToday()) dot.classList.add("hidden");
    else dot.classList.remove("hidden");
  }

  var lastSvgWidth = 0;
  function updateCurvedSvgPath() {
    var bar = document.getElementById("fbPowerSweepBar");
    if (!bar) return;
    var w = Math.max(280, Math.round(window.innerWidth || document.documentElement.clientWidth || 360));
    if (lastSvgWidth === w && document.getElementById("fbPowerSweepSvg")) return;
    lastSvgWidth = w;
    var cx = w / 2;
    var yTop = 8;        /* exact top edge of #bottomNav */
    var r = 37.5;        /* exact match to mask-image notch radius */
    var dy = 6;          /* circle center is 6px above top edge (y=2) */
    var dx = Math.sqrt(r * r - dy * dy);
    var x1 = (cx - dx).toFixed(2);
    var x2 = (cx + dx).toFixed(2);
    var d = "M 0 " + yTop + " L " + x1 + " " + yTop + " A " + r + " " + r + " 0 0 0 " + x2 + " " + yTop + " L " + w + " " + yTop;
    bar.innerHTML =
      '<svg id="fbPowerSweepSvg" viewBox="0 0 ' + w + ' 48" width="' + w + '" height="48" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="fbPwBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#f59e0b" stop-opacity="0.15"/>' +
            '<stop offset="35%" stop-color="#f59e0b" stop-opacity="0.95"/>' +
            '<stop offset="55%" stop-color="#ffffff" stop-opacity="1"/>' +
            '<stop offset="78%" stop-color="#fde047" stop-opacity="0.95"/>' +
            '<stop offset="100%" stop-color="#f59e0b" stop-opacity="0.15"/>' +
          '</linearGradient>' +
          '<filter id="fbPwGlow" x="-10%" y="-80%" width="120%" height="260%">' +
            '<feGaussianBlur stdDeviation="2.2" result="blur"/>' +
            '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        '<path d="' + d + '" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1.3"/>' +
        '<path id="fbPowerSweepArcGlow" d="' + d + '" pathLength="1000" fill="none" stroke="url(#fbPwBeamGrad)" stroke-width="3" stroke-linecap="round" filter="url(#fbPwGlow)"/>' +
      '</svg>';
  }

  function syncPowerPositions() {
    var nav = document.getElementById("bottomNav") || document.querySelector(".bottom-nav");
    if (!nav) return;
    var rect = nav.getBoundingClientRect();
    var navH = Math.round(rect.height || 64);
    if (navH < 44) navH = 64;
    var orb = document.getElementById("fbPowerFloatBtn");
    var bar = document.getElementById("fbPowerSweepBar");
    var isOffline = (navigator.onLine === false) || document.body.classList.contains("fb-offline-mode");
    var hideNav = isOffline || (nav.style.display === "none" || nav.classList.contains("hidden") || rect.height === 0);
    var sp = document.getElementById("fbPowerSpacer");
    if (sp) sp.style.display = isOffline ? "none" : "block";
    if (isOffline) { var ov = document.getElementById("fbPowerOverlay"); if (ov) ov.classList.add("hidden"); closePowerChooser(); }
    if (orb) {
      /* 60px orb: 24px (40%) inside nav, 36px (60%) above nav */
      orb.style.bottom = (navH - 24) + "px";
      orb.style.display = hideNav ? "none" : "flex";
    }
    if (bar) {
      /* SVG height = 48px, top edge line is at y=8 inside SVG -> bottom = navH - 40px */
      bar.style.bottom = (navH - 40) + "px";
      bar.style.display = hideNav ? "none" : "block";
      updateCurvedSvgPath();
    }
  }

  function mountCenterButton() {
    var nav = document.getElementById("bottomNav") || document.querySelector(".bottom-nav");
    if (!nav) return;

    /* 1) Empty center spacer inside #bottomNav so 4 tabs sit neatly on left & right */
    if (!document.getElementById("fbPowerSpacer")) {
      var sp = document.createElement("span");
      sp.id = "fbPowerSpacer";
      sp.className = "fb-pw-spacer";
      sp.setAttribute("aria-hidden", "true");
      var dlBtn = document.getElementById("navBtnDl");
      if (dlBtn && dlBtn.parentNode === nav) nav.insertBefore(sp, dlBtn);
      else nav.appendChild(sp);
    }

    /* 2) Remove old inside-nav button if cached */
    var oldBtn = document.getElementById("fbPowerNavBtn");
    if (oldBtn && oldBtn.parentNode) oldBtn.parentNode.removeChild(oldBtn);
    var oldLine = document.getElementById("fbPwTopLine");
    if (oldLine && oldLine.parentNode) oldLine.parentNode.removeChild(oldLine);

    /* 3) Separate glowing sweep line sitting along the exact top edge of #bottomNav */
    var bar = document.getElementById("fbPowerSweepBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "fbPowerSweepBar";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }
    updateCurvedSvgPath();

    /* 4) Separate floating 60x60 gold Power button on document.body (60% up / 40% down) */
    if (!document.getElementById("fbPowerFloatBtn")) {
      var btn = document.createElement("button");
      btn.id = "fbPowerFloatBtn";
      btn.type = "button";
      btn.setAttribute("aria-label", "Focus Power Hub");
      btn.innerHTML =
        '<span class="fb-pw-orb-clip"></span>' +
        '<span class="fb-pw-ico">⚡</span>' +
        '<span class="fb-pw-txt">Power</span>' +
        '<span id="fbPowerDot" class="fb-pw-dot hidden"></span>';
      btn.addEventListener("click", function () {
        togglePowerChooser();
      });
      document.body.appendChild(btn);
    }

    updateDot();
    syncPowerPositions();
  }

  function pickDailyReward() {
    try {
      var savedDate = localStorage.getItem(SCRATCH_DATE_KEY);
      var saved = JSON.parse(localStorage.getItem(SCRATCH_REWARD_KEY) || "null");
      if (savedDate === todayStr() && saved) return saved;
    } catch (e) {}

    var roll = Math.random();
    var reward;
    if (roll < 0.25) reward = { type: "xp", amount: 25, title: "+25 XP!", sub: "शानदार! तुम्हारी रैंक ऊपर जा रही है 🚀" };
    else if (roll < 0.48) reward = { type: "coin", amount: 5, title: "+5 Gold Coins!", sub: "Coin Store में VIP पास अनलॉक करो 👑" };
    else if (roll < 0.68) reward = { type: "xp", amount: 15, title: "+15 XP!", sub: "आज की तैयारी दमदार है ⚡" };
    else if (roll < 0.82) reward = { type: "coin", amount: 3, title: "+3 Gold Coins!", sub: "रोज़ लौटकर और कमाओ 🪙" };
    else if (roll < 0.93) {
      var pool = getQuestionPool();
      var q = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      if (q) {
        reward = {
          type: "vvi",
          amount: 10,
          title: "🎯 Secret VVI + 10 XP!",
          sub: q.q + " ✅ " + (q.options[q.answer] || "")
        };
      } else {
        reward = { type: "xp", amount: 20, title: "+20 XP!", sub: "लगातार पढ़ते रहो!" };
      }
    } else {
      reward = { type: "xp", amount: 40, title: "🎉 +40 XP जैकपॉट!", sub: "आज तुम्हारी किस्मत चमकी है — टॉप करो!" };
    }
    try { localStorage.setItem(SCRATCH_REWARD_KEY, JSON.stringify(reward)); } catch (e) {}
    return reward;
  }

  function applyRewardOnce(reward) {
    if (isScratchedToday()) return;
    try {
      localStorage.setItem(SCRATCH_DATE_KEY, todayStr());
      localStorage.setItem(SCRATCH_REWARD_KEY, JSON.stringify(reward));
    } catch (e) {}
    if (reward.type === "coin") addCoinsSafe(reward.amount);
    else addXpSafe(reward.amount || 10);
    updateDot();
    showPowerToast("🎁 रिवॉर्ड मिल गया: " + reward.title);
  }

  function startTomorrowCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);
    function tick() {
      var el = document.getElementById("fbScCountdown");
      if (!el) return;
      var now = new Date();
      var nxt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      var diff = Math.max(0, Math.floor((nxt - now) / 1000));
      var h = Math.floor(diff / 3600);
      var m = Math.floor((diff % 3600) / 60);
      var s = diff % 60;
      el.textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }
    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  function renderScratchTab(body) {
    var reward = pickDailyReward();
    var already = isScratchedToday();
    var cls = getActiveClassNum();

    body.innerHTML =
      '<div class="fb-ph-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span style="font-size:13px;font-weight:900;color:#fde047;">🎁 आज का सरप्राइज़ कार्ड</span>' +
          '<span style="font-size:10.5px;color:#94a3b8;">Class ' + cls + 'th</span>' +
        '</div>' +
        '<p style="font-size:11.5px;color:#cbd5e1;margin:4px 0 8px 0;">अंगूठे से रगड़कर अपना आज का गुप्त इनाम खोलें!</p>' +
        '<div class="fb-sc-stage" id="fbScStage">' +
          '<div class="fb-sc-prize">' +
            '<div style="font-size:24px;margin-bottom:4px;">' + (reward.type === "coin" ? "🪙" : reward.type === "vvi" ? "🎯" : "⚡") + '</div>' +
            '<div style="font-size:19px;font-weight:900;color:#fde047;">' + escHtml(reward.title) + '</div>' +
            '<div style="font-size:12px;color:#e2e8f0;margin-top:5px;line-height:1.4;">' + escHtml(reward.sub) + '</div>' +
          '</div>' +
          (already ? '' : '<canvas id="fbScCanvas" class="fb-sc-canvas"></canvas>') +
        '</div>' +
        (already
          ? '<div style="text-align:center;font-size:12px;color:#4ade80;font-weight:800;margin-top:6px;">✅ आज का इनाम ले चुके हैं! अगला कार्ड: <span id="fbScCountdown">--:--:--</span></div>'
          : '<button id="fbScRevealBtn" class="fb-sc-btn" type="button">✨ सीधे टैप करके खोलें</button>'
        ) +
      '</div>';

    if (already) {
      startTomorrowCountdown();
      return;
    }

    var canvas = document.getElementById("fbScCanvas");
    var stage = document.getElementById("fbScStage");
    if (!canvas || !stage) return;

    var rect = stage.getBoundingClientRect();
    var w = Math.max(260, Math.floor(rect.width || 320));
    var h = Math.max(150, Math.floor(rect.height || 170));
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext("2d");

    var grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#fbbf24");
    grad.addColorStop(0.5, "#d97706");
    grad.addColorStop(1, "#92400e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (var sx = -20; sx < w + 40; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(sx, 0); ctx.lineTo(sx + 10, 0); ctx.lineTo(sx - 30, h); ctx.lineTo(sx - 40, h);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#451a03";
    ctx.font = "900 17px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH HERE", w / 2, h / 2 - 4);
    ctx.font = "700 12px sans-serif";
    ctx.fillText("अंगूठे से रगड़कर इनाम खोलें", w / 2, h / 2 + 18);

    var revealed = false;
    var drawing = false;
    var checkTick = 0;

    function revealAll() {
      if (revealed) return;
      revealed = true;
      canvas.style.opacity = "0";
      setTimeout(function () { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); }, 360);
      applyRewardOnce(reward);
      var rb = document.getElementById("fbScRevealBtn");
      if (rb) {
        rb.outerHTML = '<div style="text-align:center;font-size:12px;color:#4ade80;font-weight:800;margin-top:6px;">✅ इनाम मिल गया! अगला कार्ड: <span id="fbScCountdown">--:--:--</span></div>';
        startTomorrowCountdown();
      }
    }

    function scratchAt(clientX, clientY) {
      if (revealed) return;
      var r = canvas.getBoundingClientRect();
      var x = (clientX - r.left) * (canvas.width / r.width);
      var y = (clientY - r.top) * (canvas.height / r.height);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
      checkTick++;
      if (checkTick % 6 === 0) {
        var data = ctx.getImageData(0, 0, w, h).data;
        var cleared = 0;
        var total = 0;
        for (var p = 3; p < data.length; p += 32) {
          total++;
          if (data[p] < 128) cleared++;
        }
        if (total && cleared / total > 0.36) revealAll();
      }
    }

    canvas.addEventListener("pointerdown", function (e) { drawing = true; scratchAt(e.clientX, e.clientY); });
    canvas.addEventListener("pointermove", function (e) { if (drawing) scratchAt(e.clientX, e.clientY); });
    window.addEventListener("pointerup", function () { drawing = false; });

    var rbBtn = document.getElementById("fbScRevealBtn");
    if (rbBtn) rbBtn.addEventListener("click", revealAll);
  }

  function stopRapidFire() {
    rfActive = false;
    if (rfTimer) { clearInterval(rfTimer); rfTimer = null; }
  }

  function renderRapidFireIntro(body) {
    stopRapidFire();
    var cls = getActiveClassNum();
    var best = 0;
    try { best = parseInt(localStorage.getItem(RF_BEST_KEY) || "0", 10) || 0; } catch (e) {}
    body.innerHTML =
      '<div class="fb-ph-card" style="text-align:center;">' +
        '<div style="font-size:38px;margin-bottom:4px;">⚡</div>' +
        '<div style="font-size:16px;font-weight:900;color:#fde047;">60-Second Rapid Fire</div>' +
        '<p style="font-size:12px;color:#cbd5e1;margin:6px 0 12px 0;">Class ' + cls + 'th के तेज़ MCQ! 60 सेकंड में जितने ज़्यादा सही जवाब दो, उतना ज़्यादा XP + कॉम्बो फायर 🔥</p>' +
        '<div style="display:flex;justify-content:center;gap:12px;margin-bottom:14px;font-size:12px;">' +
          '<span style="background:rgba(245,158,11,0.18);border:1px solid rgba(245,158,11,0.4);padding:6px 12px;border-radius:99px;font-weight:800;color:#fde68a;">🏆 Best: ' + best + '</span>' +
          '<span style="background:rgba(34,197,94,0.15);border:1px solid rgba(34,197,94,0.35);padding:6px 12px;border-radius:99px;font-weight:800;color:#86efac;">⚡ +2 XP / सही</span>' +
        '</div>' +
        '<button id="fbRfStartBtn" class="fb-sc-btn" type="button">🔥 चैलेंज शुरू करें!</button>' +
      '</div>';
    var sb = document.getElementById("fbRfStartBtn");
    if (sb) sb.addEventListener("click", function () { startRapidFire(body); });
  }

  function startRapidFire(body) {
    rfPool = shuffle(getQuestionPool());
    if (!rfPool.length) {
      body.innerHTML = '<div class="fb-ph-card" style="text-align:center;">अभी प्रश्न लोड नहीं हुए हैं। कृपया कुछ सेकंड बाद दोबारा कोशिश करें।</div>';
      return;
    }
    rfActive = true;
    rfTimeLeft = 60;
    rfScore = 0;
    rfCombo = 0;
    rfMaxCombo = 0;
    rfIdx = 0;
    rfLocked = false;
    renderRapidFireQuestion(body);

    rfTimer = setInterval(function () {
      rfTimeLeft--;
      var bar = document.getElementById("fbRfBar");
      var tm = document.getElementById("fbRfTime");
      if (bar) bar.style.width = Math.max(0, (rfTimeLeft / 60) * 100) + "%";
      if (tm) tm.textContent = rfTimeLeft + "s";
      if (rfTimeLeft <= 0) finishRapidFire(body);
    }, 1000);
  }

  function renderRapidFireQuestion(body) {
    if (!rfActive) return;
    if (rfIdx >= rfPool.length) { rfPool = shuffle(rfPool); rfIdx = 0; }
    var item = rfPool[rfIdx];
    var optsHtml = "";
    for (var i = 0; i < item.options.length; i++) {
      optsHtml += '<button type="button" class="fb-rf-opt" data-idx="' + i + '">' + escHtml(item.options[i]) + '</button>';
    }
    body.innerHTML =
      '<div class="fb-ph-card">' +
        '<div class="fb-rf-meta">' +
          '<span>⏱️ <span id="fbRfTime">' + rfTimeLeft + 's</span></span>' +
          '<span>' + (rfCombo >= 3 ? "🔥 x" + rfCombo + " COMBO" : "Score: " + rfScore) + '</span>' +
        '</div>' +
        '<div class="fb-rf-bar-wrap"><div id="fbRfBar" class="fb-rf-bar" style="width:' + Math.max(0, (rfTimeLeft / 60) * 100) + '%;"></div></div>' +
        '<div style="font-size:10.5px;color:#38bdf8;font-weight:700;margin-bottom:4px;">' + escHtml(item.subject) + '</div>' +
        '<div class="fb-rf-q">' + escHtml(item.q) + '</div>' +
        '<div id="fbRfOpts">' + optsHtml + '</div>' +
      '</div>';

    var btns = body.querySelectorAll(".fb-rf-opt");
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener("click", function () {
        if (rfLocked || !rfActive) return;
        rfLocked = true;
        var chosen = parseInt(this.getAttribute("data-idx"), 10);
        if (chosen === item.answer) {
          this.classList.add("ok");
          rfScore++;
          rfCombo++;
          if (rfCombo > rfMaxCombo) rfMaxCombo = rfCombo;
          if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
        } else {
          this.classList.add("no");
          rfCombo = 0;
          var rightBtn = body.querySelector('.fb-rf-opt[data-idx="' + item.answer + '"]');
          if (rightBtn) rightBtn.classList.add("ok");
          if (navigator.vibrate) try { navigator.vibrate([25, 30, 25]); } catch (e) {}
        }
        setTimeout(function () {
          rfIdx++;
          rfLocked = false;
          renderRapidFireQuestion(body);
        }, 380);
      });
    }
  }

  function finishRapidFire(body) {
    stopRapidFire();
    var best = 0;
    try { best = parseInt(localStorage.getItem(RF_BEST_KEY) || "0", 10) || 0; } catch (e) {}
    var isNewBest = rfScore > best;
    if (isNewBest) {
      best = rfScore;
      try { localStorage.setItem(RF_BEST_KEY, String(best)); } catch (e) {}
    }
    var xpEarned = Math.min(40, rfScore * 2);
    if (xpEarned > 0) addXpSafe(xpEarned);

    body.innerHTML =
      '<div class="fb-ph-card" style="text-align:center;">' +
        '<div style="font-size:36px;">' + (isNewBest ? "🏆" : "🔥") + '</div>' +
        '<div style="font-size:17px;font-weight:900;color:#fde047;margin:4px 0;">' + (isNewBest ? "नया रिकॉर्ड!" : "समय समाप्त!") + '</div>' +
        '<div style="font-size:32px;font-weight:900;color:#4ade80;margin:6px 0;">' + rfScore + ' सही</div>' +
        '<div style="font-size:12px;color:#cbd5e1;margin-bottom:12px;">मैक्स कॉम्बो: 🔥 ' + rfMaxCombo + ' &nbsp;•&nbsp; Best: ' + best + '<br/>इनाम: <b>+' + xpEarned + ' XP</b> जुड़ गया!</div>' +
        '<button id="fbRfAgainBtn" class="fb-sc-btn" type="button">🔄 फिर से खेलें</button>' +
      '</div>';
    var ab = document.getElementById("fbRfAgainBtn");
    if (ab) ab.addEventListener("click", function () { startRapidFire(body); });
  }

  function renderFlashcardTab(body) {
    stopRapidFire();
    var pool = getQuestionPool();
    if (!pool.length) {
      body.innerHTML = '<div class="fb-ph-card" style="text-align:center;">अभी प्रश्न लोड नहीं हुए हैं।</div>';
      return;
    }
    var item = pool[Math.floor(Math.random() * pool.length)];
    body.innerHTML =
      '<div class="fb-ph-card">' +
        '<div style="font-size:11px;font-weight:800;color:#38bdf8;margin-bottom:6px;text-align:center;">🎯 ' + escHtml(item.subject) + ' • कार्ड पर टैप करके पलटें</div>' +
        '<div class="fb-fc-wrap">' +
          '<div class="fb-fc-inner" id="fbFcInner">' +
            '<div class="fb-fc-face fb-fc-front">' +
              '<div style="font-size:10.5px;color:#94a3b8;margin-bottom:6px;">' + escHtml(item.chapter) + '</div>' +
              '<div style="font-size:15px;font-weight:800;line-height:1.45;color:#f8fafc;">' + escHtml(item.q) + '</div>' +
              '<div style="font-size:11px;color:#fde047;margin-top:12px;font-weight:700;">↻ जवाब देखने के लिए टैप करें</div>' +
            '</div>' +
            '<div class="fb-fc-face fb-fc-back">' +
              '<div style="font-size:11px;color:#86efac;font-weight:800;margin-bottom:6px;">✅ सही उत्तर</div>' +
              '<div style="font-size:18px;font-weight:900;color:#fde047;line-height:1.4;">' + escHtml(item.options[item.answer] || "") + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<button id="fbFcNextBtn" class="fb-sc-btn" type="button">अगला VVI सवाल →</button>' +
      '</div>';
    var inner = document.getElementById("fbFcInner");
    if (inner) inner.addEventListener("click", function () { inner.classList.toggle("flipped"); });
    var nb = document.getElementById("fbFcNextBtn");
    if (nb) nb.addEventListener("click", function () { renderFlashcardTab(body); });
  }

  function getActiveClassForPower() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        return String(window.fbGetActiveClassKey()) === "10" ? "10" : "12";
      }
      var ls = String(localStorage.getItem("fb_active_class_v1") || "");
      if (ls === "10") return "10";
    } catch (e) {}
    return "12";
  }

  function daysUntilDate(isoDate) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var parts = isoDate.split("-");
    var target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)).getTime();
    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  }

  function renderExamCountdownBanner() {
    var host = document.getElementById("fbPhExamBanner");
    if (!host) return;
    var cls = getActiveClassForPower();
    var is10 = cls === "10";

    var cfg = is10
      ? {
          label: "Bihar Board 10th (Matric) 2027",
          theoryStart: "2027-02-17",
          theoryRange: "17–26 Feb 2027",
          practicalText: "प्रैक्टिकल: 20–22 Jan 2027",
          subjects: [
            { name: "Hindi", hi: "हिंदी", date: "2027-02-17", dateLbl: "17 Feb" },
            { name: "Mathematics", hi: "गणित", date: "2027-02-18", dateLbl: "18 Feb" },
            { name: "Sanskrit", hi: "संस्कृत", date: "2027-02-19", dateLbl: "19 Feb" },
            { name: "Social Science", hi: "सामाजिक विज्ञान", date: "2027-02-22", dateLbl: "22 Feb" },
            { name: "Science", hi: "विज्ञान", date: "2027-02-23", dateLbl: "23 Feb" },
            { name: "English", hi: "अंग्रेज़ी", date: "2027-02-24", dateLbl: "24 Feb" }
          ]
        }
      : {
          label: "Bihar Board 12th Arts (Inter) 2027",
          theoryStart: "2027-02-01",
          theoryRange: "1–12 Feb 2027",
          practicalText: "प्रैक्टिकल: 11–21 Jan 2027",
          subjects: [
            { name: "Political Science", hi: "राजनीति विज्ञान", date: "2027-02-02", dateLbl: "2 Feb" },
            { name: "Geography", hi: "भूगोल", date: "2027-02-03", dateLbl: "3 Feb" },
            { name: "Hindi", hi: "हिंदी", date: "2027-02-04", dateLbl: "4 Feb" },
            { name: "English", hi: "अंग्रेज़ी", date: "2027-02-05", dateLbl: "5 Feb" },
            { name: "History", hi: "इतिहास", date: "2027-02-06", dateLbl: "6 Feb" },
            { name: "Home Science", hi: "गृह विज्ञान", date: "2027-02-09", dateLbl: "9 Feb" }
          ]
        };

    var dLeft = daysUntilDate(cfg.theoryStart);
    var countText = dLeft > 0 ? dLeft + " दिन बाकी" : (dLeft === 0 ? "आज परीक्षा है!" : "परीक्षा शुरू हो चुकी है");
    var urgencyColor = dLeft <= 15 ? "#f87171" : (dLeft <= 45 ? "#fbbf24" : "#4ade80");

    // Smart daily focus subject (rotates each day across subjects)
    var daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    var pick = cfg.subjects[daySeed % cfg.subjects.length];
    var pickDays = daysUntilDate(pick.date);
    var pickSub = pickDays > 0 ? pick.dateLbl + " (" + pickDays + " दिन बाकी)" : pick.dateLbl;

    host.innerHTML =
      '<div style="margin:0 0 11px;padding:11px 12px;border-radius:14px;' +
        'background:linear-gradient(135deg,rgba(15,23,42,0.92),rgba(30,41,59,0.85));' +
        'border:1px solid rgba(251,191,36,0.38);">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<div style="min-width:0;">' +
            '<div style="font-size:10.5px;font-weight:800;color:#fde047;letter-spacing:0.3px;">📅 ' + escHtml(cfg.label) + '</div>' +
            '<div style="font-size:11px;color:#cbd5e1;margin-top:2px;">' + escHtml(cfg.theoryRange) + ' • ' + escHtml(cfg.practicalText) + '</div>' +
          '</div>' +
          '<div style="flex-shrink:0;text-align:center;padding:5px 10px;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid ' + urgencyColor + ';">' +
            '<div style="font-size:13px;font-weight:900;color:' + urgencyColor + ';line-height:1.1;">' + escHtml(countText) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(148,163,184,0.22);display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<div style="font-size:11.5px;color:#e2e8f0;min-width:0;">' +
            '<span style="color:#94a3b8;">आज का फोकस:</span> <strong>' + escHtml(pick.hi) + '</strong> <span style="color:#93c5fd;">(' + escHtml(pickSub) + ')</span>' +
          '</div>' +
          '<button type="button" id="fbPhFocusGoBtn" style="flex-shrink:0;border:none;border-radius:9px;padding:6px 10px;' +
            'background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;font-size:11px;font-weight:900;cursor:pointer;">' +
            'पढ़ें →' +
          '</button>' +
        '</div>' +
      '</div>';

    var goBtn = document.getElementById("fbPhFocusGoBtn");
    if (goBtn) {
      goBtn.addEventListener("click", function () {
        closePowerHub();
        if (typeof window.openChapters === "function") {
          window.openChapters(pick.name);
        }
      });
    }
  }

  function switchTab(tab) {
    currentTab = tab;
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    stopRapidFire();
    var ov = document.getElementById("fbPowerOverlay");
    if (!ov) return;
    var tabs = ov.querySelectorAll(".fb-ph-tab");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === tab);
    }
    var body = document.getElementById("fbPhBody");
    if (!body) return;
    if (tab === "scratch") renderScratchTab(body);
    else if (tab === "fire") renderRapidFireIntro(body);
    else renderFlashcardTab(body);
  }

  function ensureModal() {
    var ov = document.getElementById("fbPowerOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "fbPowerOverlay";
    ov.className = "hidden";
    ov.innerHTML =
      '<div class="fb-ph-box">' +
        '<div class="fb-ph-hdr">' +
          '<div class="fb-ph-title">⚡ Focus Power Hub</div>' +
          '<button type="button" class="fb-ph-close" id="fbPhClose" aria-label="Close">✕</button>' +
        '</div>' +
        '<div id="fbPhExamBanner"></div>' +
        '<div class="fb-ph-tabs">' +
          '<button type="button" class="fb-ph-tab active" data-tab="scratch">🎁 Scratch</button>' +
          '<button type="button" class="fb-ph-tab" data-tab="fire">⚡ 60s Fire</button>' +
          '<button type="button" class="fb-ph-tab" data-tab="flash">🎯 Flashcard</button>' +
        '</div>' +
        '<div id="fbPhBody"></div>' +
      '</div>';
    document.body.appendChild(ov);

    ov.addEventListener("click", function (e) {
      if (e.target === ov) closePowerHub();
    });
    document.getElementById("fbPhClose").addEventListener("click", closePowerHub);
    var tBtns = ov.querySelectorAll(".fb-ph-tab");
    for (var i = 0; i < tBtns.length; i++) {
      tBtns[i].addEventListener("click", function () {
        switchTab(this.getAttribute("data-tab"));
      });
    }
    return ov;
  }

  function closePowerChooser() {
    var bd = document.getElementById("fbPowerChooserBackdrop");
    var ch = document.getElementById("fbPowerChooser");
    if (bd) { bd.classList.remove("open"); setTimeout(function () { if (!bd.classList.contains("open")) bd.classList.add("hidden"); }, 180); }
    if (ch) { ch.classList.remove("open"); setTimeout(function () { if (!ch.classList.contains("open")) ch.classList.add("hidden"); }, 180); }
  }

  function ensurePowerChooser() {
    if (document.getElementById("fbPowerChooser")) return;
    var bd = document.createElement("div");
    bd.id = "fbPowerChooserBackdrop";
    bd.className = "hidden";
    bd.addEventListener("click", closePowerChooser);
    document.body.appendChild(bd);

    var ch = document.createElement("div");
    ch.id = "fbPowerChooser";
    ch.className = "hidden";
    ch.innerHTML =
      '<button type="button" class="fb-pw-ch-card hub" id="fbPwChooseHub">' +
        '<span class="fb-pw-ch-ico">⚡</span>' +
        '<span class="fb-pw-ch-info">' +
          '<span class="fb-pw-ch-title">Focus Power Hub</span>' +
          '<span class="fb-pw-ch-sub">Revision • Battle • Tools</span>' +
        '</span>' +
        '<span class="fb-pw-ch-arr">→</span>' +
      '</button>' +
      '<button type="button" class="fb-pw-ch-card reels" id="fbPwChooseReels">' +
        '<span class="fb-pw-ch-ico">🎬</span>' +
        '<span class="fb-pw-ch-info">' +
          '<span class="fb-pw-ch-title">Reels Quiz <span class="fb-pw-ch-new">NEW</span></span>' +
          '<span class="fb-pw-ch-sub">Swipe 1-Sawal Feed</span>' +
        '</span>' +
        '<span class="fb-pw-ch-arr">→</span>' +
      '</button>';
    document.body.appendChild(ch);

    document.getElementById("fbPwChooseHub").addEventListener("click", function () {
      closePowerChooser();
      openPowerHub();
    });
    document.getElementById("fbPwChooseReels").addEventListener("click", function () {
      closePowerChooser();
      if (typeof window.fbOpenReelsQuiz === "function") {
        window.fbOpenReelsQuiz();
      } else {
        showPowerToast("Reels Quiz लोड हो रहा है, कृपया एक बार रिफ़्रेश करें!");
      }
    });
  }

  function togglePowerChooser() {
    ensurePowerChooser();
    var bd = document.getElementById("fbPowerChooserBackdrop");
    var ch = document.getElementById("fbPowerChooser");
    if (!bd || !ch) return;
    if (ch.classList.contains("open")) {
      closePowerChooser();
      return;
    }
    bd.classList.remove("hidden");
    ch.classList.remove("hidden");
    requestAnimationFrame(function () {
      bd.classList.add("open");
      ch.classList.add("open");
    });
  }
  window.fbClosePowerChooser = closePowerChooser;

  function openPowerHub() {
    var ov = ensureModal();
    ov.classList.remove("hidden");
    renderExamCountdownBanner();
    switchTab(currentTab || "scratch");
  }

  function closePowerHub() {
    stopRapidFire();
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    var ov = document.getElementById("fbPowerOverlay");
    if (ov) ov.classList.add("hidden");
  }

  window.fbOpenPowerHub = openPowerHub;
  window.fbClosePowerHub = closePowerHub;

  function boot() {
    injectCss();
    mountCenterButton();
    setTimeout(mountCenterButton, 800);
    setTimeout(mountCenterButton, 2200);
    window.addEventListener('resize', syncPowerPositions);
    window.addEventListener('offline', syncPowerPositions);
    window.addEventListener('online', syncPowerPositions);
    setInterval(syncPowerPositions, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
