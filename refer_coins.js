/* Focus Board — Refer & Earn + Header Gold Coin Badge + Coin Store (refer_coins.js v7)
 * - PW-style Gold Coin pill placed right to the LEFT of the Notification Bell (.bell-btn).
 * - Earn Rule: When a referred friend plays quizzes continuously for 10 minutes (600s) inside #quizScreen,
 *   the referrer earns +10 Gold Coins (one reward per unique friend device/account).
 * - Spend Store:
 *   #3 VIP 3D ID Card Themes (Royal Gold / Neon Cyber) & Topper Crown Badge (30–80 Coins)
 *   #4 2027 Bihar Board "Super-50 VVI Guess Mock Test" unlock per subject (40 Coins)
 *   #5 Mega Coin Store (~60 items: Frames, Titles, Boosters, Packs, Perks) with filter & search
 * - Custom App Modal Confirm (no browser confirm() popup)
 * - Added: window.fbAddGoldCoins(amount, reason) for Battle Rewards, Lucky Wheel & Mystery Cards
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var APP_URL = "https://bawankumar-cyber.github.io/Focus-Board/";
  var REWARD_COINS = 10;
  var REQUIRED_SEC = 600; // 10 continuous minutes inside #quizScreen
  var IDLE_LIMIT_MS = 90000;
  var MAX_RELOAD_GAP_MS = 45000;

  var COINS_KEY = "fb_gold_coins_v1";
  var UNLOCKED_KEY = "fb_unlocked_items_v1";
  var THEME_KEY = "fb_vip_card_theme_v1";
  var PENDING_REF_KEY = "fb_pending_ref_v1";
  var REWARD_SENT_KEY = "fb_ref_reward_sent_v1";
  var REF_SESSION_KEY = "fb_ref_quiz_session_v1";
  var ACCT_FBID_KEY = "fb_account_fbid_v1";
  var PERM_ID_KEY = "fb_permanent_id_v1";

  var STORE_VIP = [
    { id: "badge_crown", name: "👑 Topper Crown Badge", desc: "प्रोफ़ाइल व साइड मेन्यू में चमकता Crown बैज", price: 30, type: "badge" },
    { id: "theme_gold", name: "✨ Royal Gold 3D ID Pass", desc: "Student ID Card के लिए प्रीमियम गोल्डन 3D थीम", price: 50, type: "theme", themeClass: "fb-vip-gold" },
    { id: "theme_cyber", name: "⚡ Neon Cyber 3D ID Pass", desc: "Student ID Card के लिए फ्यूचरिस्टिक नियॉन थीम", price: 80, type: "theme", themeClass: "fb-vip-cyber" }
  ];

  var STORE_MOCKS = [
    { id: "mock_History", subject: "History", name: "🏛️ History Super-50 (2027)", desc: "सभी अध्यायों से चुने 50 VVI गेस प्रश्नों का मॉक टेस्ट", price: 40 },
    { id: "mock_Geography", subject: "Geography", name: "🌍 Geography Super-50 (2027)", desc: "2027 बोर्ड पैटर्न पर आधारित Super-50 मॉक टेस्ट", price: 40 },
    { id: "mock_Political Science", subject: "Political Science", name: "⚖️ Pol. Science Super-50 (2027)", desc: "2027 बोर्ड पैटर्न पर आधारित Super-50 मॉक टेस्ट", price: 40 },
    { id: "mock_Hindi", subject: "Hindi", name: "📖 Hindi Super-50 (2027)", desc: "2027 बोर्ड पैटर्न पर आधारित Super-50 मॉक टेस्ट", price: 40 }
  ];

  function buildMegaCatalog() {
    var items = [];
    var cats = [
      { key: "frames", prefix: "frame_", label: "🖼️ ID Frames", base: 25, names: ["Gold Ring", "Neon Pulse", "Emerald Crest", "Ruby Flame", "Diamond Edge", "Royal Lotus", "Cyber Grid", "Solar Flare", "Frost Aura", "Board Ace", "Master Seal", "Zenith Halo"] },
      { key: "titles", prefix: "title_", label: "🏷️ Titles", base: 20, names: ["MCQ Slayer", "History Hawk", "Geo Explorer", "Pol Strategist", "Sahitya Star", "Streak King", "Night Owl", "Speedster", "Board Warrior", "Rank Hunter", "VVI Master", "Focus Legend"] },
      { key: "boosters", prefix: "boost_", label: "🚀 Boosters", base: 15, names: ["2x XP 15m", "Shield Pack", "Time Freeze", "50-50 Kit", "Boss Radar", "Combo Lock", "Double Coin", "Retry Pass", "Focus Surge", "Streak Guard", "Turbo Hint", "Arena Key"] },
      { key: "packs", prefix: "pack_", label: "📚 Study Packs", base: 35, names: ["Harappa Notes", "Mughal Map", "Samvidhan Kit", "Kavya Digest", "Dates Sheet", "PYQ Vault", "1-Mark Bank", "2-Mark Key", "5-Mark Guide", "Revision Deck", "Board Cheat", "Topper Pack"] },
      { key: "perks", prefix: "perk_", label: "⭐ Perks", base: 45, names: ["VIP Queue", "Custom Banner", "Sound Pack", "Dark Pro", "Spark Trail", "Badge Slot+", "Squad Tag", "Zero Ads 1d", "Mentor Note", "Rank Glow", "Hall Pass", "Grand Crest"] }
    ];
    cats.forEach(function (c, ci) {
      c.names.forEach(function (nm, idx) {
        items.push({
          id: c.prefix + (idx + 1),
          cat: c.key,
          name: c.label.split(" ")[0] + " " + nm,
          desc: c.label + " • Focus Board Store #" + (ci * 12 + idx + 1),
          price: c.base + (idx % 5) * 5
        });
      });
    });
    return items;
  }

  var STORE_MEGA = buildMegaCatalog();

  var lastActiveMs = Date.now();
  var timerHandle = null;
  var rewardInFlight = false;
  var cachedCoins = 0;
  var unlockedMap = {};
  var activeTab = "refer";
  var storeCat = "all";
  var storeSearch = "";

  try { cachedCoins = Math.max(0, parseInt(localStorage.getItem(COINS_KEY) || "0", 10) || 0); } catch (e) {}
  try { unlockedMap = JSON.parse(localStorage.getItem(UNLOCKED_KEY) || "{}") || {}; } catch (e) { unlockedMap = {}; }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normCode(raw) {
    var s = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!s) return "";
    if (/^\d{4,10}$/.test(s)) return "FB-" + s;
    if (/^FB\d{4,10}$/.test(s)) return "FB-" + s.slice(2);
    return s;
  }

  function getMyUid() {
    var uid = "";
    try { uid = localStorage.getItem("focusBoardStudentId") || localStorage.getItem("focusBoardUserKey") || ""; } catch (e) {}
    if (!uid) {
      uid = "stu_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
      try { localStorage.setItem("focusBoardStudentId", uid); } catch (e) {}
    }
    return String(uid).replace(/[.#$\[\]/]/g, "_");
  }

  function getMyName() {
    try {
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (prof && prof.name && String(prof.name).trim()) return String(prof.name).trim();
    } catch (e) {}
    var el = document.getElementById("profileDisplay");
    if (el && el.textContent && el.textContent.trim()) return el.textContent.trim();
    return "Focus Board Student";
  }

  function getMyRefCode() {
    var code = "";
    try {
      code = localStorage.getItem(ACCT_FBID_KEY) || "";
      if (!code) {
        var perm = localStorage.getItem(PERM_ID_KEY) || "";
        if (perm) code = "FB-" + perm;
      }
      if (!code) {
        var uid = getMyUid();
        var hash = 0;
        for (var i = 0; i < uid.length; i++) hash = ((hash << 5) - hash + uid.charCodeAt(i)) | 0;
        var six = String(Math.abs(hash) % 900000 + 100000);
        localStorage.setItem(PERM_ID_KEY, six);
        code = "FB-" + six;
      }
    } catch (e) {}
    return normCode(code);
  }

  function getPendingRef() {
    try { return normCode(localStorage.getItem(PENDING_REF_KEY) || ""); } catch (e) { return ""; }
  }

  function isRewardAlreadySent() {
    try { return localStorage.getItem(REWARD_SENT_KEY) === "1"; } catch (e) { return false; }
  }

  function saveUnlockedLocal() {
    try { localStorage.setItem(UNLOCKED_KEY, JSON.stringify(unlockedMap)); } catch (e) {}
  }

  function getActiveVipTheme() {
    try { return localStorage.getItem(THEME_KEY) || ""; } catch (e) { return ""; }
  }

  function applyVipClassesToBody() {
    if (!document.body) return;
    document.body.classList.remove("fb-vip-gold", "fb-vip-cyber", "fb-vip-crown");
    var th = getActiveVipTheme();
    if (th === "theme_gold" && unlockedMap.theme_gold) document.body.classList.add("fb-vip-gold");
    if (th === "theme_cyber" && unlockedMap.theme_cyber) document.body.classList.add("fb-vip-cyber");
    if (unlockedMap.badge_crown) document.body.classList.add("fb-vip-crown");
  }

  function captureUrlReferral() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var raw = params.get("ref") || params.get("invite") || "";
      if (!raw) return;
      var code = normCode(raw);
      var myCode = getMyRefCode();
      if (!code || code === myCode || isRewardAlreadySent()) return;
      if (!getPendingRef()) {
        localStorage.setItem(PENDING_REF_KEY, code);
        showToast("🎁 रेफरल कोड जुड़ गया: " + code + " — लगातार 10 मिनट क्विज़ खेलने पर उन्हें +10 Gold Coin मिलेंगे!");
      }
    } catch (e) {}
  }

  function loadSession() {
    try {
      var s = JSON.parse(localStorage.getItem(REF_SESSION_KEY) || "null");
      if (s && typeof s.sec === "number" && typeof s.lastTick === "number") {
        if (Date.now() - s.lastTick <= MAX_RELOAD_GAP_MS) return s;
      }
    } catch (e) {}
    return { sec: 0, lastTick: Date.now() };
  }

  function saveSession(s) {
    try { localStorage.setItem(REF_SESSION_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function resetSession() {
    try { localStorage.removeItem(REF_SESSION_KEY); } catch (e) {}
  }

  function formatMMSS(sec) {
    var s = Math.max(0, Math.min(REQUIRED_SEC, Math.floor(sec || 0)));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function isQuizActive() {
    if (document.hidden) return false;
    var q = document.getElementById("quizScreen");
    if (!q || q.classList.contains("hidden")) return false;
    var st = window.getComputedStyle(q);
    return st && st.display !== "none" && st.visibility !== "hidden";
  }

  function coinSvg(size) {
    var sz = size || 18;
    return (
      '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="fbGoldGrad" cx="35%" cy="30%" r="70%">' +
            '<stop offset="0%" stop-color="#fef08a"/>' +
            '<stop offset="55%" stop-color="#f59e0b"/>' +
            '<stop offset="100%" stop-color="#b45309"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<circle cx="12" cy="12" r="10.5" fill="url(#fbGoldGrad)" stroke="#92400e" stroke-width="1.4"/>' +
        '<circle cx="12" cy="12" r="7.4" fill="none" stroke="#fef3c7" stroke-width="1" opacity="0.7"/>' +
        '<text x="12" y="15.8" text-anchor="middle" font-size="11" font-weight="900" fill="#78350f" font-family="sans-serif">₹</text>' +
      '</svg>'
    );
  }

  function askConfirmDialog(title, message, okText, cancelText) {
    if (typeof window.fbConfirm === "function") {
      return window.fbConfirm(message, {
        title: title || "पुष्टि करें",
        okText: okText || "हाँ, आगे बढ़ें",
        cancelText: cancelText || "रद्द करें"
      });
    }
    return new Promise(function (resolve) {
      var old = document.getElementById("fbRefConfirmModal");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var ov = document.createElement("div");
      ov.id = "fbRefConfirmModal";
      ov.style.cssText =
        "position:fixed;inset:0;z-index:999999;background:rgba(2,6,23,0.78);" +
        "backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px;";
      ov.innerHTML =
        '<div style="width:100%;max-width:360px;background:#0f172a;color:#f8fafc;' +
        'border:1.5px solid rgba(245,158,11,0.65);border-radius:18px;padding:18px 16px;' +
        'box-shadow:0 18px 42px rgba(0,0,0,0.65);text-align:center;">' +
          '<div style="font-size:16px;font-weight:900;color:#fde047;margin-bottom:8px;">' + escHtml(title || "पुष्टि करें") + '</div>' +
          '<div style="font-size:13px;line-height:1.5;color:#e2e8f0;margin-bottom:16px;">' + message + '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
            '<button type="button" id="fbRefDlgCancel" style="height:40px;border-radius:11px;' +
            'border:1px solid rgba(148,163,184,0.4);background:#1e293b;color:#e2e8f0;font-weight:800;cursor:pointer;">' + escHtml(cancelText || "रद्द करें") + '</button>' +
            '<button type="button" id="fbRefDlgOk" style="height:40px;border:none;border-radius:11px;' +
            'background:linear-gradient(135deg,#fde047,#f59e0b);color:#0f172a;font-weight:900;cursor:pointer;">' + escHtml(okText || "हाँ, अनलॉक करें") + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(ov);
      function done(val) {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        resolve(val);
      }
      document.getElementById("fbRefDlgCancel").onclick = function () { done(false); };
      document.getElementById("fbRefDlgOk").onclick = function () { done(true); };
      ov.addEventListener("click", function (e) { if (e.target === ov) done(false); });
    });
  }

  function injectStyles() {
    if (document.getElementById("fbReferCoinsCss")) return;
    var css = [
      ".app-header .header-actions .share-btn { display: none !important; }",
      ".app-header .header-actions .fb-gold-btn {",
      "  height: 36px !important;",
      "  padding: 0 10px 0 7px !important;",
      "  border-radius: 999px !important;",
      "  border: 1px solid rgba(245, 158, 11, 0.55) !important;",
      "  background: linear-gradient(135deg, rgba(120, 53, 15, 0.42), rgba(15, 23, 42, 0.92)) !important;",
      "  color: #fde68a !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  gap: 5px !important;",
      "  font-size: 13px !important;",
      "  font-weight: 800 !important;",
      "  cursor: pointer !important;",
      "  flex-shrink: 0 !important;",
      "  line-height: 1 !important;",
      "  box-shadow: 0 2px 10px rgba(245, 158, 11, 0.18) !important;",
      "  -webkit-tap-highlight-color: transparent !important;",
      "}",
      "body.light-mode .app-header .header-actions .fb-gold-btn {",
      "  background: linear-gradient(135deg, #fef3c7, #fde68a) !important;",
      "  border-color: #f59e0b !important;",
      "  color: #78350f !important;",
      "}",
      /* VIP 3D ID Card Themes & Topper Crown */
      "body.fb-vip-gold .fb-sc-front, body.fb-vip-gold .fb-sc-back {",
      "  background: linear-gradient(145deg, #3b2400 0%, #8c5a00 32%, #f59e0b 52%, #5c3a00 78%, #1c1200 100%) !important;",
      "  border: 2px solid #fde68a !important;",
      "  box-shadow: 0 12px 34px rgba(245, 158, 11, 0.45) !important;",
      "}",
      "body.fb-vip-cyber .fb-sc-front, body.fb-vip-cyber .fb-sc-back {",
      "  background: linear-gradient(145deg, #050816 0%, #0f172a 35%, #1e1b4b 65%, #083344 100%) !important;",
      "  border: 2px solid #22d3ee !important;",
      "  box-shadow: 0 12px 34px rgba(34, 211, 238, 0.42), inset 0 0 18px rgba(168, 85, 247, 0.25) !important;",
      "}",
      "body.fb-vip-crown #drawerXpCard strong::after { content: ' 👑'; }",
      /* Refer & Store Modal */
      "#fbReferModal {",
      "  position: fixed; inset: 0; z-index: 99995;",
      "  background: rgba(2, 6, 23, 0.74);",
      "  display: flex; align-items: flex-end; justify-content: center;",
      "  padding: 12px; box-sizing: border-box;",
      "}",
      "#fbReferModal.hidden { display: none !important; }",
      ".fb-ref-sheet {",
      "  width: 100%; max-width: 440px; max-height: 88vh; overflow-y: auto;",
      "  background: #0f172a; color: #f1f5f9;",
      "  border: 1px solid rgba(245, 158, 11, 0.38);",
      "  border-radius: 20px; padding: 16px; box-sizing: border-box;",
      "  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);",
      "}",
      "body.light-mode .fb-ref-sheet { background: #ffffff; color: #0f172a; border-color: #fbbf24; }",
      ".fb-ref-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }",
      ".fb-ref-close { border: none; background: rgba(148,163,184,0.18); color: inherit; width: 32px; height: 32px; border-radius: 50%; font-size: 16px; cursor: pointer; }",
      ".fb-ref-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px; background: rgba(30,41,59,0.6); padding: 4px; border-radius: 12px; }",
      "body.light-mode .fb-ref-tabs { background: #f1f5f9; }",
      ".fb-ref-tab { border: none; border-radius: 9px; padding: 9px 10px; font-size: 12.5px; font-weight: 800; cursor: pointer; background: transparent; color: #94a3b8; }",
      ".fb-ref-tab.active { background: linear-gradient(135deg, #f59e0b, #d97706); color: #0f172a; }",
      ".fb-ref-hero {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px;",
      "  padding: 13px 14px; border-radius: 16px; margin-bottom: 12px;",
      "  background: linear-gradient(135deg, rgba(245,158,11,0.2), rgba(234,88,12,0.14));",
      "  border: 1px solid rgba(245,158,11,0.4);",
      "}",
      ".fb-ref-bal { font-size: 27px; font-weight: 900; color: #fbbf24; line-height: 1.1; }",
      "body.light-mode .fb-ref-bal { color: #b45309; }",
      ".fb-ref-rule { font-size: 11.5px; opacity: 0.9; line-height: 1.4; margin-top: 3px; }",
      ".fb-ref-card { padding: 12px; border-radius: 14px; background: rgba(30,41,59,0.65); border: 1px solid rgba(148,163,184,0.18); margin-bottom: 10px; }",
      "body.light-mode .fb-ref-card { background: #f8fafc; border-color: #e2e8f0; }",
      ".fb-ref-code { font-size: 19px; font-weight: 900; letter-spacing: 1px; color: #fde68a; }",
      "body.light-mode .fb-ref-code { color: #92400e; }",
      ".fb-ref-btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }",
      ".fb-ref-btn {",
      "  border: none; border-radius: 11px; padding: 10px 12px; font-size: 12.5px; font-weight: 800;",
      "  cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "}",
      ".fb-ref-btn.wa { background: #16a34a; color: #fff; }",
      ".fb-ref-btn.copy { background: #2563eb; color: #fff; }",
      ".fb-ref-btn.apply { background: #f59e0b; color: #0f172a; width: 100%; margin-top: 8px; }",
      ".fb-ref-inp { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.35); background: rgba(15,23,42,0.8); color: #f8fafc; font-size: 14px; margin-top: 6px; }",
      "body.light-mode .fb-ref-inp { background: #fff; color: #0f172a; border-color: #cbd5e1; }",
      ".fb-ref-prog-bg { height: 8px; background: rgba(148,163,184,0.22); border-radius: 99px; overflow: hidden; margin-top: 6px; }",
      ".fb-ref-prog-bar { height: 100%; background: linear-gradient(90deg, #f59e0b, #22c55e); width: 0%; transition: width 0.3s ease; }",
      ".fb-ref-hist-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(148,163,184,0.14); font-size: 12.5px; }",
      ".fb-ref-hist-item:last-child { border-bottom: none; }",
      ".fb-st-cats { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; }",
      ".fb-st-cat { border: 1px solid rgba(148,163,184,0.3); background: rgba(15,23,42,0.7); color: #cbd5e1; border-radius: 999px; padding: 5px 10px; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }",
      ".fb-st-cat.active { background: #fbbf24; color: #0f172a; border-color: #fbbf24; }",
      ".fb-st-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.18); margin-bottom: 8px; }",
      "body.light-mode .fb-st-item { background: #fff; border-color: #e2e8f0; }",
      ".fb-st-title { font-size: 13px; font-weight: 800; }",
      ".fb-st-desc { font-size: 11px; opacity: 0.78; margin-top: 2px; line-height: 1.3; }",
      ".fb-st-btn { border: none; border-radius: 10px; padding: 8px 11px; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; flex-shrink: 0; background: #f59e0b; color: #0f172a; }",
      ".fb-st-btn.owned { background: #16a34a; color: #fff; }",
      ".fb-st-btn.equip { background: #38bdf8; color: #0f172a; }",
      "#fbRefToast {",
      "  position: fixed; left: 50%; bottom: 78px; transform: translateX(-50%);",
      "  z-index: 99999; max-width: 92vw; background: #0f172a; color: #fef3c7;",
      "  border: 1px solid rgba(245,158,11,0.7); padding: 10px 14px; border-radius: 12px;",
      "  font-size: 12.5px; font-weight: 700; box-shadow: 0 8px 24px rgba(0,0,0,0.45); text-align: center;",
      "}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "fbReferCoinsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function showToast(msg) {
    var old = document.getElementById("fbRefToast");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement("div");
    t.id = "fbRefToast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t && t.parentNode) t.parentNode.removeChild(t); }, 3800);
  }

  function updateHeaderCoinUI() {
    var numEl = document.getElementById("fbGoldCoinVal");
    if (numEl) numEl.textContent = String(cachedCoins);
    var modalBal = document.getElementById("fbRefModalCoins");
    if (modalBal) modalBal.textContent = String(cachedCoins);
  }

  function ensureHeaderButton() {
    var actions = document.querySelector(".app-header .header-actions");
    if (!actions) return;
    var existing = document.getElementById("fbGoldCoinBtn");
    var bell = actions.querySelector(".bell-btn");
    if (existing) {
      if (bell && existing.nextSibling !== bell) actions.insertBefore(existing, bell);
      updateHeaderCoinUI();
      return;
    }
    var btn = document.createElement("button");
    btn.id = "fbGoldCoinBtn";
    btn.type = "button";
    btn.className = "fb-gold-btn";
    btn.setAttribute("aria-label", "Gold Coins & Refer and Earn");
    btn.innerHTML = coinSvg(19) + '<span id="fbGoldCoinVal">' + cachedCoins + '</span>';
    btn.onclick = function () { openReferModal("refer"); };
    if (bell) actions.insertBefore(btn, bell);
    else actions.appendChild(btn);
  }

  async function syncMyCoinsAndUnlocks() {
    var myCode = getMyRefCode();
    if (!myCode) return;
    try {
      var res = await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + ".json");
      if (!res.ok) return;
      var data = await res.json();
      if (data && typeof data === "object") {
        if (typeof data.coins === "number" && data.coins >= 0) {
          cachedCoins = Math.floor(data.coins);
          try { localStorage.setItem(COINS_KEY, String(cachedCoins)); } catch (e) {}
          updateHeaderCoinUI();
        }
        if (data.unlocked && typeof data.unlocked === "object") {
          Object.keys(data.unlocked).forEach(function (k) {
            if (data.unlocked[k]) unlockedMap[k] = true;
          });
          saveUnlockedLocal();
          applyVipClassesToBody();
        }
      }
    } catch (e) {}
  }

  function getMyXp() {
    try { return Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0); } catch (e) { return 0; }
  }

  async function exchangeXpForCoins(xpCost) {
    var coinsGain = Math.floor(xpCost / 10);
    if (xpCost <= 0 || coinsGain <= 0) return;
    var curXp = getMyXp();
    if (curXp < xpCost) {
      showToast("⚠️ पर्याप्त XP नहीं है! आपको " + xpCost + " XP चाहिए (अभी " + curXp + " XP हैं)।");
      return;
    }
    var okExch = await askConfirmDialog(
      "⚡ XP → 🪙 Coin Exchange",
      "क्या आप <b>" + xpCost + " XP</b> को <b>" + coinsGain + " Gold Coins</b> में बदलना चाहते हैं?<br><span style='font-size:11.5px;color:#94a3b8;'>Leaderboard रैंक से " + xpCost + " XP कम होंगे।</span>",
      "एक्सचेंज करें",
      "रद्द करें"
    );
    if (!okExch) return;

    var nextXp = Math.max(0, curXp - xpCost);
    var nextCoins = cachedCoins + coinsGain;
    cachedCoins = nextCoins;

    try {
      localStorage.setItem("studentXP", String(nextXp));
      localStorage.setItem(COINS_KEY, String(nextCoins));
    } catch (e) {}

    updateHeaderCoinUI();

    var myCode = getMyRefCode();
    var userKey = "";
    try { userKey = localStorage.getItem("focusBoardUserKey") || localStorage.getItem("focusBoardStudentId") || ""; } catch (e) {}

    try {
      await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/coins.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextCoins)
      });
      if (userKey) {
        await fetch(DB_URL + "/users/" + encodeURIComponent(userKey) + "/xp.json", {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextXp)
        });
        await fetch(DB_URL + "/xp_leaderboard/" + encodeURIComponent(userKey) + "/xp.json", {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextXp)
        });
      }
      if (myCode) {
        await fetch(DB_URL + "/student_ids/" + encodeURIComponent(myCode) + "/xp.json", {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextXp)
        });
      }
    } catch (e) {}

    if (typeof window.fbSyncStudentCard === "function") {
      try { window.fbSyncStudentCard(); } catch (e) {}
    }
    showToast("✅ एक्सचेंज सफल! -" + xpCost + " XP → +" + coinsGain + " 🪙 Gold Coins");
    buildModal();
  }

  async function buyStoreItem(item) {
    if (unlockedMap[item.id]) return;
    if (cachedCoins < item.price) {
      showToast("⚠️ इस आइटम के लिए " + item.price + " Gold Coins चाहिए (आपके पास " + cachedCoins + " हैं)। दोस्त को Refer करें!");
      return;
    }
    var okBuy = await askConfirmDialog(
      "🪙 Coin Store Unlock",
      "क्या आप <b>" + item.price + " Gold Coins</b> से <b>\"" + escHtml(item.name) + "\"</b> अनलॉक करना चाहते हैं?",
      "अनलॉक करें",
      "रद्द करें"
    );
    if (!okBuy) return;

    var myCode = getMyRefCode();
    var nextCoins = Math.max(0, cachedCoins - item.price);
    cachedCoins = nextCoins;
    unlockedMap[item.id] = true;
    try { localStorage.setItem(COINS_KEY, String(nextCoins)); } catch (e) {}
    saveUnlockedLocal();
    if (item.type === "theme") {
      try { localStorage.setItem(THEME_KEY, item.id); } catch (e) {}
    }
    applyVipClassesToBody();
    updateHeaderCoinUI();

    try {
      await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/coins.json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextCoins)
      });
      await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/unlocked/" + encodeURIComponent(item.id) + ".json", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: "true"
      });
    } catch (e) {}

    showToast("🎉 अनलॉक हो गया: " + item.name);
    buildModal();
  }

  function launchSuper50Mock(subject) {
    if (typeof allQuestions === "undefined" || !allQuestions || !allQuestions[subject]) {
      showToast("⚠️ इस विषय के प्रश्न अभी लोड नहीं हैं।");
      return;
    }
    var pool = [];
    var seen = {};
    var chMap = allQuestions[subject];
    var mockName = "Super-50 VVI Guess Test (2027)";
    Object.keys(chMap).forEach(function (ch) {
      if (ch === mockName) return;
      var arr = chMap[ch];
      if (!Array.isArray(arr)) return;
      arr.forEach(function (item) {
        if (!item || !item.q || !Array.isArray(item.options) || item.options.length !== 4) return;
        var k = String(item.q).trim().toLowerCase();
        if (!seen[k]) {
          seen[k] = true;
          pool.push(item);
        }
      });
    });

    if (!pool.length) {
      showToast("⚠️ " + subject + " में अभी प्रश्न उपलब्ध नहीं हैं।");
      return;
    }

    // Fisher-Yates shuffle
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    var picked = pool.slice(0, Math.min(50, pool.length));
    allQuestions[subject][mockName] = picked;

    var modal = document.getElementById("fbReferModal");
    if (modal) modal.classList.add("hidden");

    if (typeof window.startQuiz === "function") {
      window.startQuiz(subject, mockName);
      showToast("🔥 " + subject + " Super-50 (2027) शुरू हो गया! (" + picked.length + " प्रश्न)");
    }
  }

  async function creditReferrerIfQualified(refCode) {
    if (!refCode || rewardInFlight || isRewardAlreadySent()) return;
    var myCode = getMyRefCode();
    if (refCode === myCode) return;

    rewardInFlight = true;
    try {
      var myUid = getMyUid();
      var histUrl = DB_URL + "/referrals/" + encodeURIComponent(refCode) + "/history/" + encodeURIComponent(myUid) + ".json";
      var checkRes = await fetch(histUrl);
      var existingEntry = checkRes.ok ? await checkRes.json() : null;
      if (existingEntry) {
        localStorage.setItem(REWARD_SENT_KEY, "1");
        rewardInFlight = false;
        return;
      }

      var coinsUrl = DB_URL + "/referrals/" + encodeURIComponent(refCode) + "/coins.json";
      var coinsRes = await fetch(coinsUrl);
      var curCoins = coinsRes.ok ? await coinsRes.json() : 0;
      var nextCoins = (typeof curCoins === "number" && curCoins > 0 ? Math.floor(curCoins) : 0) + REWARD_COINS;

      await fetch(histUrl, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendName: getMyName(), friendUid: myUid, friendCode: myCode, coins: REWARD_COINS, at: Date.now() })
      });
      await fetch(coinsUrl, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextCoins)
      });

      localStorage.setItem(REWARD_SENT_KEY, "1");
      resetSession();
      showToast("🎉 बधाई हो! लगातार 10 मिनट क्विज़ पूरा हुआ — " + refCode + " को +10 Gold Coins मिल गए!");
      updateModalProgressUI(REQUIRED_SEC);
    } catch (e) {}
    finally { rewardInFlight = false; }
  }

  function updateModalProgressUI(sec) {
    var txt = document.getElementById("fbRefProgTxt");
    var bar = document.getElementById("fbRefProgBar");
    if (isRewardAlreadySent()) {
      if (txt) txt.textContent = "✅ 10:00 / 10:00 — +10 Gold Coins भेज दिए गए!";
      if (bar) bar.style.width = "100%";
      return;
    }
    var s = Math.min(REQUIRED_SEC, Math.max(0, Math.floor(sec || 0)));
    if (txt) txt.textContent = "⏱️ क्विज़ समय: " + formatMMSS(s) + " / 10:00 मिनट";
    if (bar) bar.style.width = Math.round((s / REQUIRED_SEC) * 100) + "%";
  }

  function tick() {
    var pending = getPendingRef();
    if (!pending || isRewardAlreadySent()) return;
    if (!isQuizActive()) {
      var prev = loadSession();
      if (prev.sec > 0 && Date.now() - prev.lastTick > MAX_RELOAD_GAP_MS) resetSession();
      return;
    }
    if (Date.now() - lastActiveMs > IDLE_LIMIT_MS) return;
    var sess = loadSession();
    sess.sec = Math.min(REQUIRED_SEC, (sess.sec || 0) + 1);
    sess.lastTick = Date.now();
    saveSession(sess);
    updateModalProgressUI(sess.sec);
    if (sess.sec >= REQUIRED_SEC) creditReferrerIfQualified(pending);
  }

  function markActive() { lastActiveMs = Date.now(); }

  async function loadHistoryIntoModal() {
    var box = document.getElementById("fbRefHistoryList");
    if (!box) return;
    box.innerHTML = '<div style="font-size:12px;opacity:0.7;">लोड हो रहा है...</div>';
    var myCode = getMyRefCode();
    try {
      var res = await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/history.json");
      var data = res.ok ? await res.json() : null;
      if (!data || typeof data !== "object") {
        box.innerHTML = '<div style="font-size:12px;opacity:0.75;">अभी कोई सफल रेफरल नहीं हुआ है। दोस्त को लिंक शेयर करें!</div>';
        return;
      }
      var items = Object.keys(data).map(function (k) { return data[k]; }).filter(Boolean);
      items.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
      box.innerHTML = "";
      items.slice(0, 20).forEach(function (it) {
        var row = document.createElement("div");
        row.className = "fb-ref-hist-item";
        var dt = it.at ? new Date(it.at).toLocaleDateString("hi-IN") : "";
        var left = document.createElement("div");
        left.innerHTML = "<strong></strong><div style='font-size:11px;opacity:0.7;'>" + dt + "</div>";
        left.querySelector("strong").textContent = it.friendName || "Student";
        var right = document.createElement("div");
        right.style.fontWeight = "800";
        right.style.color = "#fbbf24";
        right.textContent = "+" + (it.coins || REWARD_COINS) + " 🪙";
        row.appendChild(left);
        row.appendChild(right);
        box.appendChild(row);
      });
    } catch (e) {
      box.innerHTML = '<div style="font-size:12px;opacity:0.75;">इंटरनेट उपलब्ध नहीं है।</div>';
    }
  }

  function renderStoreHtml() {
    var curTheme = getActiveVipTheme();
    var vipHtml = STORE_VIP.map(function (it) {
      var owned = !!unlockedMap[it.id];
      var btnHtml = "";
      if (!owned) {
        btnHtml = '<button type="button" class="fb-st-btn" data-buy="' + it.id + '">🪙 ' + it.price + '</button>';
      } else if (it.type === "theme") {
        var isOn = curTheme === it.id;
        btnHtml = '<button type="button" class="fb-st-btn ' + (isOn ? "owned" : "equip") + '" data-equip="' + it.id + '">' + (isOn ? "✓ लागू है" : "लागू करें") + '</button>';
      } else {
        btnHtml = '<button type="button" class="fb-st-btn owned" disabled>✓ अनलॉक</button>';
      }
      return (
        '<div class="fb-st-item">' +
          '<div><div class="fb-st-title">' + it.name + '</div><div class="fb-st-desc">' + it.desc + '</div></div>' +
          btnHtml +
        '</div>'
      );
    }).join("");

    var mockHtml = STORE_MOCKS.map(function (it) {
      var owned = !!unlockedMap[it.id];
      var btnHtml = owned
        ? '<button type="button" class="fb-st-btn owned" data-mock="' + it.subject + '">▶ शुरू करें</button>'
        : '<button type="button" class="fb-st-btn" data-buy="' + it.id + '">🪙 ' + it.price + '</button>';
      return (
        '<div class="fb-st-item">' +
          '<div><div class="fb-st-title">' + it.name + '</div><div class="fb-st-desc">' + it.desc + '</div></div>' +
          btnHtml +
        '</div>'
      );
    }).join("");

    var q = storeSearch.trim().toLowerCase();
    var megaFiltered = STORE_MEGA.filter(function (it) {
      if (storeCat !== "all" && it.cat !== storeCat) return false;
      if (q && it.name.toLowerCase().indexOf(q) === -1 && it.desc.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var megaHtml = megaFiltered.map(function (it) {
      var owned = !!unlockedMap[it.id];
      var btnHtml = owned
        ? '<button type="button" class="fb-st-btn owned" disabled>✓ अनलॉक</button>'
        : '<button type="button" class="fb-st-btn" data-buy="' + it.id + '">🪙 ' + it.price + '</button>';
      return (
        '<div class="fb-st-item">' +
          '<div><div class="fb-st-title">' + escHtml(it.name) + '</div><div class="fb-st-desc">' + escHtml(it.desc) + '</div></div>' +
          btnHtml +
        '</div>'
      );
    }).join("");

    var curXp = getMyXp();
    var totalItems = STORE_VIP.length + STORE_MOCKS.length + STORE_MEGA.length;
    var exchHtml =
      '<div class="fb-ref-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<div style="font-size:13px;font-weight:900;color:#7dd3fc;">⚡ XP → 🪙 Gold Coin Exchange</div>' +
          '<div style="font-size:11.5px;font-weight:800;color:#facc15;">आपके पास: ' + curXp + ' XP</div>' +
        '</div>' +
        '<div style="font-size:11px;opacity:0.82;margin-bottom:8px;">संतुलित रेट: <b>10 XP = 1 Gold Coin</b> (Leaderboard रैंक से XP कटेंगे)</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">' +
          '<button type="button" class="fb-st-btn" style="padding:8px 6px;font-size:11.5px;text-align:center;" data-exch="10">10 XP<br>+1 🪙</button>' +
          '<button type="button" class="fb-st-btn" style="padding:8px 6px;font-size:11.5px;text-align:center;" data-exch="50">50 XP<br>+5 🪙</button>' +
          '<button type="button" class="fb-st-btn" style="padding:8px 6px;font-size:11.5px;text-align:center;" data-exch="100">100 XP<br>+10 🪙</button>' +
        '</div>' +
      '</div>';

    var catDefs = [
      { k: "all", l: "Sab (" + totalItems + ")" },
      { k: "frames", l: "Frames" },
      { k: "titles", l: "Titles" },
      { k: "boosters", l: "Boosters" },
      { k: "packs", l: "Notes Packs" },
      { k: "perks", l: "Perks" }
    ];

    return (
      exchHtml +
      '<div class="fb-ref-card">' +
        '<div style="font-size:13px;font-weight:900;margin-bottom:8px;color:#fde68a;">🎨 VIP 3D ID Card &amp; Crown Badge</div>' +
        vipHtml +
      '</div>' +
      '<div class="fb-ref-card">' +
        '<div style="font-size:13px;font-weight:900;margin-bottom:8px;color:#38bdf8;">🎯 2027 Super-50 VVI Guess Tests</div>' +
        mockHtml +
      '</div>' +
      '<div class="fb-ref-card" style="margin-bottom:0;">' +
        '<div style="font-size:13px;font-weight:900;margin-bottom:6px;color:#fbbf24;">🛍️ Mega Coin Store (' + STORE_MEGA.length + ' Items)</div>' +
        '<input type="text" id="fbStoreSearchInp" class="fb-ref-inp" placeholder="Item search karein..." value="' + escHtml(storeSearch) + '" style="margin-bottom:8px;" />' +
        '<div class="fb-st-cats">' + catDefs.map(function (cd) {
          return '<button type="button" class="fb-st-cat ' + (storeCat === cd.k ? "active" : "") + '" data-cat="' + cd.k + '">' + cd.l + '</button>';
        }).join("") + '</div>' +
        (megaHtml || '<div style="font-size:12px;opacity:0.75;padding:8px 0;">Koi item nahi mila.</div>') +
      '</div>'
    );
  }

  function buildModal() {
    var old = document.getElementById("fbReferModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var myCode = getMyRefCode();
    var shareUrl = APP_URL + "?ref=" + encodeURIComponent(myCode);
    var shareText = "Focus Board (Bihar Board Class 10 & 12 Arts) ऐप डाउनलोड/ओपन करो और VVI Quiz खेलो!\nमेरा Referral Code: " + myCode + "\n" + shareUrl;
    var pending = getPendingRef();
    var sess = loadSession();

    var referPaneHtml =
      '<div class="fb-ref-card">' +
        '<div style="font-size:11.5px;opacity:0.75;">आपका रेफरल कोड</div>' +
        '<div class="fb-ref-code">' + myCode + '</div>' +
        '<div class="fb-ref-btn-row">' +
          '<button type="button" class="fb-ref-btn copy" id="fbCopyRefBtn">📋 लिंक कॉपी</button>' +
          '<button type="button" class="fb-ref-btn wa" id="fbWaRefBtn">💬 WhatsApp शेयर</button>' +
        '</div>' +
      '</div>' +
      '<div class="fb-ref-card">' +
        '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">दोस्त का रेफरल कोड लगाएँ</div>' +
        (pending
          ? '<div style="font-size:12px;color:#4ade80;font-weight:700;">✅ जुड़ा हुआ कोड: ' + pending + '</div>' +
            '<div id="fbRefProgTxt" style="font-size:12px;margin-top:6px;"></div>' +
            '<div class="fb-ref-prog-bg"><div class="fb-ref-prog-bar" id="fbRefProgBar"></div></div>'
          : '<input type="text" id="fbFriendRefInp" class="fb-ref-inp" placeholder="उदाहरण: FB-123456" />' +
            '<button type="button" class="fb-ref-btn apply" id="fbApplyRefBtn">कोड लागू करें</button>' +
            '<div id="fbRefApplyMsg" style="font-size:11.5px;margin-top:6px;"></div>'
        ) +
      '</div>' +
      '<div class="fb-ref-card" style="margin-bottom:0;">' +
        '<div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">🏆 आपके सफल रेफरल (+10 🪙)</div>' +
        '<div id="fbRefHistoryList"></div>' +
      '</div>';

    var modal = document.createElement("div");
    modal.id = "fbReferModal";
    modal.innerHTML =
      '<div class="fb-ref-sheet" role="dialog" aria-modal="true" aria-label="Refer and Coin Store">' +
        '<div class="fb-ref-hdr">' +
          '<div style="display:flex;align-items:center;gap:8px;font-size:17px;font-weight:900;">' + coinSvg(22) + '<span>Gold Coins</span></div>' +
          '<button type="button" class="fb-ref-close" id="fbRefCloseBtn" aria-label="Close">✕</button>' +
        '</div>' +
        '<div class="fb-ref-hero">' +
          '<div>' +
            '<div style="font-size:11.5px;font-weight:700;opacity:0.85;">कुल Gold Coins</div>' +
            '<div class="fb-ref-bal"><span id="fbRefModalCoins">' + cachedCoins + '</span></div>' +
            '<div class="fb-ref-rule">हर दोस्त के लगातार <b>10 मिनट क्विज़</b> पर <b>+10 Gold Coins</b> कमाएँ और VIP थीम व Super-50 टेस्ट खोलें!</div>' +
          '</div>' +
          coinSvg(46) +
        '</div>' +
        '<div class="fb-ref-tabs">' +
          '<button type="button" class="fb-ref-tab ' + (activeTab === "refer" ? "active" : "") + '" id="fbTabReferBtn">🎁 Refer &amp; Earn</button>' +
          '<button type="button" class="fb-ref-tab ' + (activeTab === "store" ? "active" : "") + '" id="fbTabStoreBtn">👑 Coin Store</button>' +
        '</div>' +
        (activeTab === "refer" ? referPaneHtml : renderStoreHtml()) +
      '</div>';

    document.body.appendChild(modal);

    modal.addEventListener("click", function (e) { if (e.target === modal) modal.classList.add("hidden"); });
    document.getElementById("fbRefCloseBtn").onclick = function () { modal.classList.add("hidden"); };
    document.getElementById("fbTabReferBtn").onclick = function () { activeTab = "refer"; buildModal(); };
    document.getElementById("fbTabStoreBtn").onclick = function () { activeTab = "store"; buildModal(); };

    if (activeTab === "refer") {
      document.getElementById("fbCopyRefBtn").onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () { showToast("✅ रेफरल लिंक कॉपी हो गया!"); }).catch(function () { showToast("लिंक: " + shareUrl); });
        } else { showToast("लिंक: " + shareUrl); }
      };
      document.getElementById("fbWaRefBtn").onclick = function () {
        window.open("https://wa.me/?text=" + encodeURIComponent(shareText), "_blank");
      };
      var applyBtn = document.getElementById("fbApplyRefBtn");
      if (applyBtn) {
        applyBtn.onclick = function () {
          var inp = document.getElementById("fbFriendRefInp");
          var msg = document.getElementById("fbRefApplyMsg");
          var code = normCode(inp ? inp.value : "");
          if (!code || code.length < 5) { msg.style.color = "#f87171"; msg.textContent = "सही रेफरल कोड डालें (जैसे FB-123456)।"; return; }
          if (code === myCode) { msg.style.color = "#f87171"; msg.textContent = "अपना ही रेफरल कोड नहीं लगा सकते।"; return; }
          if (isRewardAlreadySent()) { msg.style.color = "#fbbf24"; msg.textContent = "आपका रेफरल बोनस पहले ही भेजा जा चुका है।"; return; }
          try { localStorage.setItem(PENDING_REF_KEY, code); } catch (e) {}
          showToast("✅ रेफरल कोड जुड़ गया: " + code);
          buildModal();
        };
      }
      if (pending) updateModalProgressUI(sess.sec || 0);
      loadHistoryIntoModal();
    } else {
      var sInp = document.getElementById("fbStoreSearchInp");
      if (sInp) {
        sInp.oninput = function (e) {
          storeSearch = e.target.value;
          var pos = sInp.selectionStart;
          buildModal();
          var again = document.getElementById("fbStoreSearchInp");
          if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (er) {} }
        };
      }
      modal.querySelectorAll("[data-cat]").forEach(function (b) {
        b.onclick = function () { storeCat = b.dataset.cat; buildModal(); };
      });
      modal.querySelectorAll("[data-exch]").forEach(function (btn) {
        btn.onclick = function () {
          var cost = parseInt(btn.getAttribute("data-exch") || "0", 10);
          if (cost > 0) exchangeXpForCoins(cost);
        };
      });
      modal.querySelectorAll("[data-buy]").forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-buy");
          var found = STORE_VIP.concat(STORE_MOCKS, STORE_MEGA).filter(function (x) { return x.id === id; })[0];
          if (found) buyStoreItem(found);
        };
      });
      modal.querySelectorAll("[data-equip]").forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-equip");
          try { localStorage.setItem(THEME_KEY, id); } catch (e) {}
          applyVipClassesToBody();
          showToast("✨ नई VIP 3D ID Card थीम लागू हो गई!");
          buildModal();
        };
      });
      modal.querySelectorAll("[data-mock]").forEach(function (btn) {
        btn.onclick = function () { launchSuper50Mock(btn.getAttribute("data-mock")); };
      });
    }
  }

  function openReferModal(tab) {
    if (tab === "store" || tab === "refer") activeTab = tab;
    ensureHeaderButton();
    syncMyCoinsAndUnlocks();
    buildModal();
  }

  window.fbOpenReferModal = openReferModal;
  window.fbGetGoldCoins = function () { return cachedCoins; };

  window.fbAddGoldCoins = async function (amount, reason) {
    var add = Math.max(0, Math.floor(Number(amount) || 0));
    if (!add) return cachedCoins;
    cachedCoins += add;
    try { localStorage.setItem(COINS_KEY, String(cachedCoins)); } catch (e) {}
    updateHeaderCoinUI();
    var myCode = getMyRefCode();
    if (myCode) {
      try {
        await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/coins.json", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cachedCoins)
        });
      } catch (e) {}
    }
    showToast("🪙 +" + add + " Gold Coins mile" + (reason ? (" (" + reason + ")") : "") + "!");
    return cachedCoins;
  };

  function init() {
    injectStyles();
    applyVipClassesToBody();
    captureUrlReferral();
    ensureHeaderButton();
    syncMyCoinsAndUnlocks();

    setTimeout(ensureHeaderButton, 300);
    setTimeout(ensureHeaderButton, 1000);
    setTimeout(ensureHeaderButton, 2200);

    ["touchstart", "click", "keydown", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, markActive, { passive: true });
    });

    if (!timerHandle) timerHandle = setInterval(tick, 1000);
    setInterval(syncMyCoinsAndUnlocks, 30000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
