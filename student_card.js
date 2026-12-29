/* Focus Board — 3D Flip Student ID Pass & Smart ID Hub (student_card.js v21)
 * 1) Verify Student ID (?verify=FB-...)
 * 2) 1v1 Friend Quiz Challenge (via FB-ID + Subject + WhatsApp share)
 * 3) Live QR Code on ID Card & downloadable PNG Certificate
 * 4) Daily Mystery Mission (10-20 Qs) + Board Target & Exam Countdown
 * 5) Auto Special Badge (Rank / Streak / XP / Accuracy) + Live Home Countdown Bar
 * 6) Fix: PATCH sync + /users/<uid>/stats fallback + safe solved/questionsSolved/acc sync & display
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var APP_URL = "https://bawankumar-cyber.github.io/Focus-Board/";
  var STREAK_KEY = "fb_study_streak_v1";
  var INVITE_USED_KEY = "fb_invite_used_v1";
  var PERM_ID_KEY = "fb_permanent_id_v1";
  var ACCT_FBID_KEY = "fb_account_fbid_v1";
  var MY_BADGE_KEY = "fb_my_badge_v1";
  var MISSION_KEY = "fb_daily_mission_v1";
  var GOAL_KEY = "fb_board_goal_v1";
  var lastRenderSig = "";
  var CARD_ID = "fbStudentFlipWrap";
  var MODAL_ID = "fbIdCardModal";
  var autoTimer = null;
  var isFlipped = false;
  var pausedByUser = false;
  var cachedBadge = "";
  var cachedInvites = 0;

  var VERIFIED_TICK_SVG = '<svg width="17" height="17" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;margin-left:4px;flex-shrink:0;" title="Focus Board Verified Student" aria-label="Verified"><defs><linearGradient id="fbScVTickBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><path d="M 24.00,2.60 L 25.75,3.98 L 27.04,6.77 L 28.19,8.35 L 29.99,7.56 L 32.49,5.78 L 34.70,5.47 L 35.53,7.54 L 35.25,10.59 L 35.46,12.54 L 37.41,12.75 L 40.46,12.47 L 42.53,13.30 L 42.22,15.51 L 40.44,18.01 L 39.65,19.81 L 41.23,20.96 L 44.02,22.25 L 45.40,24.00 L 44.02,25.75 L 41.23,27.04 L 39.65,28.19 L 40.44,29.99 L 42.22,32.49 L 42.53,34.70 L 40.46,35.53 L 37.41,35.25 L 35.46,35.46 L 35.25,37.41 L 35.53,40.46 L 34.70,42.53 L 32.49,42.22 L 29.99,40.44 L 28.19,39.65 L 27.04,41.23 L 25.75,44.02 L 24.00,45.40 L 22.25,44.02 L 20.96,41.23 L 19.81,39.65 L 18.01,40.44 L 15.51,42.22 L 13.30,42.53 L 12.47,40.46 L 12.75,37.41 L 12.54,35.46 L 10.59,35.25 L 7.54,35.53 L 5.47,34.70 L 5.78,32.49 L 7.56,29.99 L 8.35,28.19 L 6.77,27.04 L 3.98,25.75 L 2.60,24.00 L 3.98,22.25 L 6.77,20.96 L 8.35,19.81 L 7.56,18.01 L 5.78,15.51 L 5.47,13.30 L 7.54,12.47 L 10.59,12.75 L 12.54,12.54 L 12.75,10.59 L 12.47,7.54 L 13.30,5.47 L 15.51,5.78 L 18.01,7.56 L 19.81,8.35 L 20.96,6.77 L 22.25,3.98 Z" fill="url(#fbScVTickBlue)" stroke="#bae6fd" stroke-width="1.4"/><path d="M16 24.5 L21.6 30.2 L32.8 18.4" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normId(raw) {
    return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9\-]/g, "");
  }

  function hashCode(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function isAdmin() {
    try {
      if (window.fbIsAdmin === true) return true;
      var email = String(localStorage.getItem("fbAdminEmail") || localStorage.getItem("focusBoardAdminEmail") || "").toLowerCase();
      if (email === "bawanroy200902@gmail.com") return true;
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (prof && String(prof.email || "").toLowerCase() === "bawanroy200902@gmail.com") return true;
      if (localStorage.getItem("isAdmin") === "true" || localStorage.getItem("adminUnlocked") === "true") return true;
      var badge = document.querySelector(".admin-badge, #adminBadge");
      if (badge && badge.offsetParent !== null) return true;
      var txt = (document.querySelector(".profile-bar") || {}).textContent || "";
      if (txt.indexOf("ADMIN") !== -1) return true;
    } catch (e) {}
    return false;
  }

  function getStudentData() {
    var name = "Guest Student";
    var cls = "Class 12 Arts";
    try {
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (prof && prof.name && String(prof.name).trim()) name = String(prof.name).trim();
      if (prof && prof.cls && String(prof.cls).trim()) cls = String(prof.cls).trim();
    } catch (e) {}

    var xp = 0;
    try { xp = Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0); } catch (e) {}

    var streak = 0, bestStreak = 0;
    try {
      var scRawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
      var scKey = String(cls || "").indexOf("10") !== -1 ? (STREAK_KEY + "__c10") : STREAK_KEY;
      var sr = JSON.parse(scRawGet(scKey) || "null");
      if (sr && (sr.streak != null || sr.count != null)) streak = Math.max(0, parseInt(sr.streak != null ? sr.streak : sr.count, 10) || 0);
      if (sr && sr.bestStreak != null) bestStreak = Math.max(0, parseInt(sr.bestStreak, 10) || 0);
      if (streak > bestStreak) bestStreak = streak;
    } catch (e) {}

    var acc = 0, solved = 0;
    try {
      var rawRead = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
      var clsKey = String(cls || "").indexOf("10") !== -1 ? "10" : "12";
      var st = JSON.parse(
        localStorage.getItem("studentStats") ||
        rawRead(clsKey === "10" ? "studentStats__c10" : "studentStats") ||
        rawRead(clsKey === "10" ? "fb_student_stats_v1__c10" : "fb_student_stats_v1") ||
        "null"
      );
      if (st) {
        var c = parseInt(st.correct || 0, 10) || 0;
        var w = parseInt(st.wrong || 0, 10) || 0;
        var sk = parseInt(st.skipped || 0, 10) || 0;
        solved = c + w;
        var tot = solved + sk;
        acc = tot > 0 ? Math.round((c / tot) * 100) : 0;
      }
    } catch (e) {}

    var uid = "";
    try {
      uid = localStorage.getItem("focusBoardStudentId") || localStorage.getItem("focusBoardUserKey") || "";
    } catch (e) {}

    var clsCode = cls.indexOf("10") !== -1 ? "10" : "12A";
    var numPart = "";
    try {
      var savedCode = localStorage.getItem(PERM_ID_KEY) || "";
      if (/^\d{6}$/.test(savedCode)) {
        numPart = savedCode;
      } else {
        var randVal = 0;
        if (window.crypto && window.crypto.getRandomValues) {
          var arr = new Uint32Array(1);
          window.crypto.getRandomValues(arr);
          randVal = arr[0];
        } else {
          randVal = Math.floor(Math.random() * 4294967295) ^ Date.now();
        }
        var mixed = (randVal ^ hashCode((uid || "") + "|" + Date.now() + "|" + Math.random())) >>> 0;
        numPart = String((mixed % 900000) + 100000);
        localStorage.setItem(PERM_ID_KEY, numPart);
      }
    } catch (e) {
      var fallbackSeed = hashCode((uid || name) + "|" + clsCode);
      numPart = String((fallbackSeed % 900000) + 100000);
    }
    var acctFbId = "";
    try { acctFbId = normId(localStorage.getItem(ACCT_FBID_KEY) || ""); } catch (e) {}
    var fbId = acctFbId && acctFbId.indexOf("FB-") === 0
      ? acctFbId
      : ("FB-" + clsCode + "-" + numPart.slice(0, 3) + "-" + numPart.slice(3));

    return {
      name: name,
      cls: cls,
      xp: xp,
      streak: streak,
      bestStreak: bestStreak,
      acc: acc,
      solved: solved,
      fbId: fbId,
      uid: uid,
      badge: cachedBadge || (localStorage.getItem(MY_BADGE_KEY) || ''),
      invites: cachedInvites
    };
  }

  function qrUrl(fbId) {
    var verifyLink = APP_URL + "?verify=" + encodeURIComponent(fbId);
    return "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=" + encodeURIComponent(verifyLink);
  }

  async function fetchMyXpRank(myUid) {
    if (!myUid) return 0;
    try {
      var all = await fetch(DB_URL + "/xp_leaderboard.json").then(function (r) { return r.json(); });
      if (!all || typeof all !== "object") return 0;
      var arr = Object.keys(all).map(function (k) {
        var row = all[k] || {};
        return { id: row.id || k, xp: parseInt(row.xp || 0, 10) || 0 };
      }).sort(function (a, b) { return b.xp - a.xp; });
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].id === myUid) return i + 1;
      }
    } catch (e) {}
    return 0;
  }

  function computeAutoBadge(d, rank, savedLocalBadge) {
    if (rank === 1 && d.xp > 0) return "👑 Topper of the Week";
    if (rank >= 2 && rank <= 3 && d.xp > 0) return "🏆 Quiz Champion";
    if (d.streak >= 7) return "🔥 Streak Master";
    if ((d.acc >= 85 && d.solved >= 20) || d.xp >= 300) return "⭐ Star Member";
    if (savedLocalBadge) return savedLocalBadge;
    return "";
  }

  async function syncMyIdCard() {
    var d = getStudentData();
    try {
      // 1 Account = 1 Permanent FB ID synced across all devices
      if (d.uid && String(d.uid).indexOf("u_") === 0) {
        var uRes = await fetch(DB_URL + "/users/" + encodeURIComponent(d.uid) + "/fbId.json").catch(function () { return null; });
        var remoteFbId = uRes && uRes.ok ? await uRes.json().catch(function () { return null; }) : null;
        if (remoteFbId && typeof remoteFbId === "string" && normId(remoteFbId).indexOf("FB-") === 0) {
          d.fbId = normId(remoteFbId);
          try {
            localStorage.setItem(ACCT_FBID_KEY, d.fbId);
            var digs = d.fbId.replace(/[^0-9]/g, "");
            if (digs.length >= 6) localStorage.setItem(PERM_ID_KEY, digs.slice(-6));
          } catch (e) {}
        } else {
          try {
            localStorage.setItem(ACCT_FBID_KEY, d.fbId);
            await fetch(DB_URL + "/users/" + encodeURIComponent(d.uid) + "/fbId.json", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(d.fbId)
            });
          } catch (e) {}
        }
      }
      var existing = await fetch(DB_URL + "/student_ids/" + encodeURIComponent(d.fbId) + ".json")
        .then(function (r) { return r.json(); }).catch(function () { return null; });
      if (existing && typeof existing === "object") {
        cachedInvites = parseInt(existing.invites || 0, 10) || 0;
        if ((existing.xp || 0) > d.xp && existing.inviteBonusApplied) {
          d.xp = existing.xp;
          try { localStorage.setItem("studentXP", String(d.xp)); } catch (e) {}
        }
      }
      var existingBadge = (existing && existing.badge) ? existing.badge : "";
      var localBadge = "";
      try { localBadge = localStorage.getItem(MY_BADGE_KEY) || ""; } catch (e) {}
      var myRank = await fetchMyXpRank(d.uid);
      var autoBadge = computeAutoBadge(d, myRank, existingBadge || localBadge);
      cachedBadge = autoBadge;
      if (autoBadge) {
        try { localStorage.setItem(MY_BADGE_KEY, autoBadge); } catch (e) {}
      }

      var rawStats = {};
      try {
        var rawRead = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
        var clsKey = String(d.cls || "").indexOf("10") !== -1 ? "10" : "12";
        rawStats = JSON.parse(
          localStorage.getItem("studentStats") ||
          rawRead(clsKey === "10" ? "studentStats__c10" : "studentStats") ||
          rawRead(clsKey === "10" ? "fb_student_stats_v1__c10" : "fb_student_stats_v1") ||
          "{}"
        ) || {};
      } catch (e) {}

      var cN = Math.max(0, Number(rawStats.correct) || 0);
      var wN = Math.max(0, Number(rawStats.wrong) || 0);
      var sN = Math.max(0, Number(rawStats.skipped) || 0);

      // Fallback: if localStorage stats are empty, read from /users/<uid>/stats.json
      if ((cN + wN) === 0 && d.uid) {
        try {
          var uStRes = await fetch(DB_URL + "/users/" + encodeURIComponent(d.uid) + "/stats.json").catch(function () { return null; });
          var uSt = uStRes && uStRes.ok ? await uStRes.json().catch(function () { return null; }) : null;
          if (uSt && typeof uSt === "object") {
            cN = Math.max(cN, Number(uSt.correct) || 0);
            wN = Math.max(wN, Number(uSt.wrong) || 0);
            sN = Math.max(sN, Number(uSt.skipped) || 0);
          }
        } catch (e) {}
      }

      var calcSolved = cN + wN;
      var calcTot = calcSolved + sN;
      var calcAcc = calcTot > 0 ? Math.round((cN / calcTot) * 100) : 0;

      var existingSolved = existing && (existing.solved || existing.questionsSolved)
        ? (parseInt(existing.solved || existing.questionsSolved, 10) || 0)
        : 0;
      var existingAcc = existing && (existing.acc != null || existing.accuracy != null)
        ? (parseInt(String(existing.acc != null ? existing.acc : existing.accuracy).replace(/[^\d]/g, ""), 10) || 0)
        : 0;

      var safeSolved = Math.max(d.solved || 0, calcSolved, existingSolved);
      var safeAcc = (d.solved > 0 || calcSolved > 0) ? (calcSolved > 0 ? calcAcc : d.acc) : existingAcc;

      var payload = {
        fbId: d.fbId,
        uid: d.uid,
        name: d.name,
        cls: d.cls,
        xp: d.xp,
        streak: d.streak,
        bestStreak: d.bestStreak,
        acc: safeAcc,
        solved: safeSolved,
        questionsSolved: safeSolved,
        correct: Math.max(cN, Number(existing && existing.correct) || 0),
        wrong: Math.max(wN, Number(existing && existing.wrong) || 0),
        skipped: Math.max(sN, Number(existing && existing.skipped) || 0),
        badge: cachedBadge,
        invites: cachedInvites,
        updatedAt: Date.now()
      };
      await fetch(DB_URL + "/student_ids/" + encodeURIComponent(d.fbId) + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("fbStudentCardCss")) return;
    var css = [
      ".fb-sc-wrap{perspective:1200px;width:100%;margin:6px 0 14px;position:relative;}",
      ".fb-sc-inner{position:relative;width:100%;height:168px;transform-style:preserve-3d;transition:transform 0.85s cubic-bezier(0.22,0.9,0.28,1);}",
      ".fb-sc-inner.is-flipped{transform:rotateY(180deg);}",
      ".fb-sc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;overflow:hidden;box-sizing:border-box;",
      "  padding:14px 18px;display:flex;flex-direction:column;justify-content:space-between;",
      "  background:radial-gradient(120% 95% at 15% 10%, rgba(251,191,36,0.22) 0%, rgba(120,76,12,0.20) 32%, rgba(15,23,42,0.97) 75%);",
      "  border:1.8px solid rgba(250,204,21,0.72);box-shadow:0 10px 26px rgba(0,0,0,0.42), inset 0 0 0 1px rgba(253,224,71,0.16);}",
      ".fb-sc-front{transform:rotateY(0deg) translateZ(1px);pointer-events:auto;z-index:2;}",
      ".fb-sc-back{transform:rotateY(180deg) translateZ(1px);pointer-events:none;z-index:1;}",
      ".fb-sc-inner.is-flipped .fb-sc-front{pointer-events:none;z-index:1;}",
      ".fb-sc-inner.is-flipped .fb-sc-back{pointer-events:auto;z-index:2;}",
      ".fb-sc-face::after{content:'';position:absolute;top:-20%;left:-60%;width:44%;height:140%;pointer-events:none;",
      "  background:linear-gradient(110deg,transparent 0%,rgba(254,240,138,0.16) 48%,rgba(255,255,255,0.22) 52%,transparent 100%);",
      "  transform:skewX(-18deg);animation:fbScShimmer 7.5s ease-in-out infinite;}",
      "@keyframes fbScShimmer{0%{left:-70%;}72%{left:145%;}100%{left:145%;}}",
      ".fb-sc-notch-l,.fb-sc-notch-r{position:absolute;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#070b14;border:1.8px solid rgba(250,204,21,0.72);z-index:3;pointer-events:none;}",
      ".fb-sc-notch-l{left:-11px;}.fb-sc-notch-r{right:-11px;}",
      "body.light-mode .fb-sc-notch-l,body.light-mode .fb-sc-notch-r{background:#f1f5f9;}",
      "body.light-mode .fb-sc-face{background:radial-gradient(120% 95% at 15% 10%, #fef3c7 0%, #fde68a 34%, #1e293b 100%);border-color:#d97706;}",
      ".fb-sc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2;}",
      ".fb-sc-brand{display:flex;align-items:center;gap:10px;min-width:0;}",
      ".fb-sc-medal{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;",
      "  background:radial-gradient(circle at 30% 30%,#fde047,#eab308 55%,#a16207 100%);color:#451a03;font-size:18px;box-shadow:0 3px 12px rgba(234,179,8,0.45);}",
      ".fb-sc-title{font-size:14.5px;font-weight:800;color:#fef9c3;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sc-sub{font-size:10.5px;font-weight:600;color:#e2e8f0;opacity:0.86;margin-top:2px;}",
      ".fb-sc-badge{font-size:10px;font-weight:800;color:#86efac;border:1px solid rgba(74,222,128,0.65);background:rgba(20,83,45,0.48);padding:4px 9px;border-radius:999px;white-space:nowrap;flex-shrink:0;}",
      ".fb-sc-mid{position:relative;z-index:2;margin-top:2px;}",
      ".fb-sc-label{font-size:9.5px;font-weight:800;letter-spacing:1px;color:#fbbf24;text-transform:uppercase;}",
      ".fb-sc-name{font-size:19px;font-weight:900;color:#ffffff;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 8px rgba(0,0,0,0.45);}",
      ".fb-sc-special{display:inline-block;margin-left:6px;font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(250,204,21,0.25);border:1px solid #facc15;color:#fef08a;vertical-align:middle;}",
      ".fb-sc-bot{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2;}",
      ".fb-sc-chip-row{display:flex;align-items:center;gap:9px;min-width:0;}",
      ".fb-sc-chip{width:34px;height:24px;border-radius:6px;flex-shrink:0;background:linear-gradient(135deg,#fde047,#ca8a04);border:1px solid #fef08a;position:relative;box-shadow:0 2px 6px rgba(0,0,0,0.35);}",
      ".fb-sc-chip::before{content:'';position:absolute;inset:4px 5px;border:1px solid rgba(113,63,18,0.55);border-radius:2px;}",
      ".fb-sc-chip::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(113,63,18,0.45);}",
      ".fb-sc-id{font-size:11px;font-weight:700;color:#fef3c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sc-flip-btn{position:relative;z-index:10;width:32px;height:32px;border-radius:50%;flex-shrink:0;border:1px solid rgba(250,204,21,0.65);background:rgba(15,23,42,0.58);color:#fde047;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}",
      ".fb-sc-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;position:relative;z-index:2;}",
      ".fb-sc-pill{background:rgba(15,23,42,0.66);border:1px solid rgba(250,204,21,0.38);border-radius:999px;padding:5px 4px;text-align:center;font-size:10.5px;font-weight:800;color:#fef9c3;white-space:nowrap;}",
      ".fb-sc-cta{position:relative;z-index:10;width:100%;border:none;border-radius:12px;padding:10px 12px;cursor:pointer;font-size:12.5px;font-weight:900;color:#451a03;touch-action:manipulation;-webkit-tap-highlight-color:transparent;",
      "  background:linear-gradient(90deg,#f59e0b,#facc15,#eab308);box-shadow:0 4px 14px rgba(234,179,8,0.38);}",
      /* Modal Smart ID Hub */
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:99950;background:rgba(2,6,23,0.86);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;}",
      "#" + MODAL_ID + ".open{display:flex;}",
      ".fb-idm-box{width:100%;max-width:400px;max-height:92vh;overflow-y:auto;background:#0f172a;color:#f8fafc;border:1.5px solid rgba(250,204,21,0.55);border-radius:22px;padding:14px;box-shadow:0 22px 50px rgba(0,0,0,0.65);}",
      ".fb-idm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}",
      ".fb-idm-head h3{margin:0;font-size:15.5px;font-weight:900;color:#fef08a;}",
      ".fb-idm-close{width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#fff;font-size:18px;cursor:pointer;}",
      ".fb-idm-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:12px;}",
      ".fb-idm-tab{border:1px solid rgba(148,163,184,0.22);background:#1e293b;color:#cbd5e1;border-radius:10px;padding:7px 2px;font-size:11px;font-weight:800;cursor:pointer;text-align:center;}",
      ".fb-idm-tab.active{background:linear-gradient(135deg,#f59e0b,#eab308);color:#451a03;border-color:#fde047;}",
      ".fb-idm-pane{display:none;}.fb-idm-pane.active{display:block;}",
      ".fb-idm-canvas{width:100%;border-radius:14px;display:block;border:1px solid rgba(250,204,21,0.45);}",
      ".fb-idm-actions{display:flex;gap:8px;margin-top:10px;}",
      ".fb-idm-btn{flex:1;border:none;border-radius:11px;padding:10px;background:linear-gradient(135deg,#f59e0b,#eab308);color:#451a03;font-size:12.5px;font-weight:900;cursor:pointer;}",
      ".fb-idm-btn2{flex:1;border:1px solid rgba(148,163,184,0.35);border-radius:11px;padding:10px;background:#1e293b;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;}",
      ".fb-idm-input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:11px;border:1px solid rgba(148,163,184,0.32);background:#1e293b;color:#fff;font-size:13px;font-weight:700;margin-bottom:8px;}",
      ".fb-idm-card{background:#111c32;border:1px solid rgba(250,204,21,0.35);border-radius:14px;padding:12px;margin-top:10px;font-size:12.5px;line-height:1.5;}",
      ".fb-idm-msg{font-size:12px;font-weight:700;margin:6px 0;min-height:16px;}",
      ".fb-idm-admin{margin-top:12px;padding-top:10px;border-top:1px dashed rgba(250,204,21,0.35);}",
      ".fb-qr-row{display:flex;align-items:center;gap:10px;background:#111c32;border:1px solid rgba(250,204,21,0.3);border-radius:12px;padding:9px;margin-top:10px;}",
      ".fb-qr-img{width:72px;height:72px;border-radius:8px;background:#fff;flex-shrink:0;}",
      ".fb-home-cd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-4px 0 12px;padding:9px 12px;border-radius:14px;cursor:pointer;",
      "  background:linear-gradient(90deg,rgba(15,23,42,0.96),rgba(30,41,59,0.92));border:1.4px solid rgba(250,204,21,0.52);box-shadow:0 6px 16px rgba(0,0,0,0.32);}",
      "body.light-mode .fb-home-cd{background:linear-gradient(90deg,#fffbeb,#fef3c7);border-color:#d97706;}",
      ".fb-home-cd-l{font-size:11.5px;font-weight:800;color:#fef08a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      "body.light-mode .fb-home-cd-l{color:#92400e;}",
      ".fb-home-cd-r{font-size:11.5px;font-weight:900;font-family:monospace;color:#38bdf8;white-space:nowrap;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);padding:4px 8px;border-radius:999px;flex-shrink:0;}",
      "body.light-mode .fb-home-cd-r{color:#0369a1;background:rgba(3,105,161,0.10);border-color:rgba(3,105,161,0.35);}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "fbStudentCardCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function flipCard(forceState) {
    var inner = document.querySelector("#" + CARD_ID + " .fb-sc-inner");
    if (!inner) return;
    isFlipped = typeof forceState === "boolean" ? forceState : !isFlipped;
    inner.classList.toggle("is-flipped", isFlipped);
  }

  function startAutoFlip() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(function () {
      if (pausedByUser || document.hidden) return;
      var md = document.getElementById(MODAL_ID);
      if (md && md.classList.contains("open")) return;
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      flipCard();
    }, 30000);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCertificateCanvas(canvas, d) {
    var W = 900, H = 560;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1e1b0d");
    bg.addColorStop(0.45, "#0f172a");
    bg.addColorStop(1, "#090f1d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var rad = ctx.createRadialGradient(160, 120, 20, 160, 120, 420);
    rad.addColorStop(0, "rgba(251,191,36,0.28)");
    rad.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    roundRect(ctx, 22, 22, W - 44, H - 44, 28);
    ctx.stroke();

    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(102, 108, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#451a03";
    ctx.font = "900 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FB", 102, 110);

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 36px sans-serif";
    ctx.fillText("FOCUS BOARD", 158, 95);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 19px sans-serif";
    ctx.fillText("Official Student Identity Card • Bihar Board", 158, 127);

    ctx.fillStyle = "rgba(22,163,74,0.24)";
    roundRect(ctx, 648, 80, 184, 46, 23);
    ctx.fill();
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2;
    roundRect(ctx, 648, 80, 184, 46, 23);
    ctx.stroke();
    ctx.fillStyle = "#86efac";
    ctx.font = "800 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VERIFIED ✓", 740, 104);

    ctx.strokeStyle = "rgba(250,204,21,0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(62, 168);
    ctx.lineTo(W - 62, 168);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 17px sans-serif";
    ctx.fillText("STUDENT NAME", 64, 210);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px sans-serif";
    ctx.fillText(d.name.slice(0, 22), 64, 256);

    if (d.badge) {
      ctx.fillStyle = "rgba(250,204,21,0.22)";
      roundRect(ctx, 64, 286, 360, 40, 20);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1.6;
      roundRect(ctx, 64, 286, 360, 40, 20);
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 18px sans-serif";
      ctx.fillText(d.badge, 84, 307);
    }

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 16px sans-serif";
    ctx.fillText("CLASS / STREAM", 64, 362);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 25px sans-serif";
    ctx.fillText(d.cls, 64, 392);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 16px sans-serif";
    ctx.fillText("STUDENT ID NUMBER", 350, 362);
    ctx.fillStyle = "#fde047";
    ctx.font = "800 25px monospace";
    ctx.fillText(d.fbId, 350, 392);

    // Stats strip
    var stats = [
      { label: "XP", val: "⚡ " + d.xp },
      { label: "STREAK", val: "🔥 " + d.streak + "d" },
      { label: "ACCURACY", val: "🎯 " + d.acc + "%" }
    ];
    stats.forEach(function (st, i) {
      var bx = 64 + i * 190;
      ctx.fillStyle = "rgba(30,41,59,0.9)";
      roundRect(ctx, bx, 428, 174, 82, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(250,204,21,0.35)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, bx, 428, 174, 82, 14);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "800 14px sans-serif";
      ctx.fillText(st.label, bx + 16, 454);
      ctx.fillStyle = "#fef9c3";
      ctx.font = "900 24px sans-serif";
      ctx.fillText(st.val, bx + 16, 486);
    });

    // QR Code on right
    var qrBoxX = 656, qrBoxY = 212, qrSize = 180;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, qrBoxX, qrBoxY, qrSize, qrSize, 16);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Scan to Verify ID", qrBoxX + qrSize / 2, qrBoxY + qrSize + 22);

    var img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      try { ctx.drawImage(img, qrBoxX + 10, qrBoxY + 10, qrSize - 20, qrSize - 20); } catch (e) {}
    };
    img.src = qrUrl(d.fbId);
  }

  function renderVerifiedResult(box, data) {
    if (!data || !data.fbId) {
      box.innerHTML = '<div class="fb-idm-card" style="color:#fca5a5;">⚠️ यह ID नंबर Focus Board में नहीं मिला। सही ID डालकर दोबारा चेक करें।</div>';
      return;
    }
    var cR = parseInt(data.correct || (data.stats && data.stats.correct) || 0, 10) || 0;
    var wR = parseInt(data.wrong || (data.stats && data.stats.wrong) || 0, 10) || 0;
    var sR = parseInt(data.skipped || (data.stats && data.stats.skipped) || 0, 10) || 0;
    var solvedVal = parseInt(data.solved || data.questionsSolved || (cR + wR) || 0, 10) || 0;
    var totR = cR + wR + sR;
    var rawAcc = data.acc != null ? data.acc : data.accuracy;
    var accVal = rawAcc != null
      ? (parseInt(String(rawAcc).replace(/[^\d]/g, ""), 10) || 0)
      : (totR > 0 ? Math.round((cR / totR) * 100) : 0);
    var accText = solvedVal > 0 || accVal > 0 ? (accVal + "%") : "—";
    box.innerHTML =
      '<div class="fb-idm-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<strong style="font-size:15px;color:#fff;display:inline-flex;align-items:center;">' + esc(data.name || "Student") + VERIFIED_TICK_SVG + '</strong>' +
          '<span style="font-size:10px;font-weight:800;color:#86efac;border:1px solid #4ade80;padding:2px 8px;border-radius:999px;">VERIFIED ✓</span>' +
        '</div>' +
        (data.badge ? '<div style="margin-bottom:6px;color:#fef08a;font-weight:800;">' + esc(data.badge) + '</div>' : '') +
        '<div><strong>FB ID:</strong> <span style="color:#fde047;font-family:monospace;font-weight:800;">' + esc(data.fbId) + '</span></div>' +
        '<div><strong>Class:</strong> ' + esc(data.cls || "12th Arts") + '</div>' +
        '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
          '<div style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.22);border-radius:10px;padding:7px 9px;"><div style="font-size:10px;color:#94a3b8;font-weight:700;">Total XP</div><strong style="color:#fde047;">⚡ ' + (data.xp || 0) + '</strong></div>' +
          '<div style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.22);border-radius:10px;padding:7px 9px;"><div style="font-size:10px;color:#94a3b8;font-weight:700;">Current Streak</div><strong style="color:#fb923c;">🔥 ' + (data.streak || 0) + ' दिन</strong></div>' +
          '<div style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.22);border-radius:10px;padding:7px 9px;"><div style="font-size:10px;color:#94a3b8;font-weight:700;">Questions Solved</div><strong style="color:#f8fafc;">📝 ' + solvedVal + '</strong></div>' +
          '<div style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.22);border-radius:10px;padding:7px 9px;"><div style="font-size:10px;color:#94a3b8;font-weight:700;">Accuracy</div><strong style="color:#38bdf8;">🎯 ' + accText + '</strong></div>' +
        '</div>' +
      '</div>';
  }

  async function lookupStudentById(rawId, box) {
    var id = normId(rawId);
    if (!id) {
      box.innerHTML = '<div class="fb-idm-card" style="color:#fde047;">पहले Student ID लिखें (जैसे FB-12A-482-910)</div>';
      return;
    }
    box.innerHTML = '<div class="fb-idm-card">जाँच हो रही है...</div>';
    try {
      var resp = await fetch(DB_URL + "/student_ids/" + encodeURIComponent(id) + ".json");
      var data = await resp.json().catch(function () { return null; });
      if (!resp.ok || (data && data.error)) {
        var errTxt = (data && data.error) ? String(data.error) : ("HTTP " + resp.status);
        box.innerHTML = '<div class="fb-idm-card" style="color:#fde047;">⚠️ Firebase Rules से डेटा ब्लॉक है (' + esc(errTxt) + ')। Firebase Console → Realtime Database → Rules में <strong>student_ids</strong> पर read/write चालू करें।</div>';
        return;
      }
      renderVerifiedResult(box, data);
    } catch (e) {
      box.innerHTML = '<div class="fb-idm-card" style="color:#fca5a5;">इंटरनेट कनेक्शन जाँचें।</div>';
    }
  }

  function isBattleClass10() {
    try {
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      return String(prof.cls || prof.studentClass || "").toLowerCase().indexOf("10") !== -1;
    } catch (e) {
      return false;
    }
  }

  function getBattleSubjectsForActiveClass() {
    if (isBattleClass10()) {
      return [
        { value: "10_Science", label: "Science (विज्ञान)" },
        { value: "10_SocialScience", label: "Social Science (सामाजिक विज्ञान)" },
        { value: "10_Maths", label: "Maths (गणित)" },
        { value: "10_Hindi", label: "Hindi (हिंदी)" },
        { value: "10_English", label: "English (अंग्रेजी)" },
        { value: "10_Sanskrit", label: "Sanskrit (संस्कृत)" }
      ];
    }
    return [
      { value: "History", label: "History" },
      { value: "Geography", label: "Geography" },
      { value: "Political Science", label: "Political Science" },
      { value: "Hindi", label: "Hindi" },
      { value: "English", label: "English" },
      { value: "Home Science", label: "Home Science" }
    ];
  }

  function populateBattleSubjects() {
    var subSel = document.getElementById("fbChSub");
    if (!subSel) return;
    var list = getBattleSubjectsForActiveClass();
    var prev = subSel.value;
    subSel.innerHTML = list.map(function (s) {
      return '<option value="' + esc(s.value) + '">' + esc(s.label) + '</option>';
    }).join("");
    if (list.some(function (s) { return s.value === prev; })) {
      subSel.value = prev;
    }
    var lbl = document.getElementById("fbChClassTag");
    if (lbl) {
      lbl.textContent = isBattleClass10() ? "Class 10th" : "Class 12th Arts";
    }
    populateBattleChapters();
  }

  function populateBattleChapters() {
    var subSel = document.getElementById("fbChSub");
    var chSel = document.getElementById("fbChChapter");
    if (!subSel || !chSel) return;
    var sub = subSel.value || (isBattleClass10() ? "10_Science" : "History");
    var list = (typeof window.fbBattleLoadChapters === "function") ? window.fbBattleLoadChapters(sub) : [];
    if (!list.length) {
      chSel.innerHTML = '<option value="">(इस Subject में Chapter नहीं मिला)</option>';
      return;
    }
    chSel.innerHTML = list.map(function (c) {
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + ' (' + c.count + ' Qs)</option>';
    }).join("");
  }

  function battleStatusBtnLabel(ch, role) {
    var ps = ch.players || {};
    var meP = ps[role];
    var oppP = ps[role === "from" ? "to" : "from"];
    if (meP && meP.status === "finished" && oppP && oppP.status === "finished") return "📊 Result";
    if (meP && meP.status === "finished") return "⏳ Waiting";
    return role === "to" ? "⚔️ Accept" : "⚔️ Battle";
  }

  async function loadIncomingChallenges(myId, box) {
    if (!box) return;
    populateBattleSubjects();
    box.innerHTML = '<div style="font-size:12px;color:#94a3b8;">Challenges लोड हो रहे हैं...</div>';
    try {
      var all = await fetch(DB_URL + "/id_challenges.json").then(function (r) { return r.json(); });
      var incoming = [], sent = [];
      if (all && typeof all === "object") {
        Object.keys(all).forEach(function (k) {
          var ch = all[k];
          if (!ch || typeof ch !== "object") return;
          var copy = Object.assign({ _key: k }, ch);
          if (ch.toId === myId) incoming.push(copy);
          else if (ch.fromId === myId) sent.push(copy);
        });
      }
      incoming.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      sent.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });

      function renderList(items, role) {
        if (!items.length) {
          return '<div class="fb-idm-card" style="color:#94a3b8;font-size:11.5px;">' +
            (role === "to" ? "अभी आपके लिए कोई Battle Challenge नहीं है।" : "आपने अभी कोई Challenge नहीं भेजा है।") +
          '</div>';
        }
        return "";
      }

      function appendRows(items, role, parent) {
        items.slice(0, 6).forEach(function (ch) {
          var row = document.createElement("div");
          row.className = "fb-idm-card";
          var oppLabel = role === "to" ? (ch.fromName || "Friend") : (ch.toName || ch.toId || "Friend");
          var qMeta = ch.totalQuestions ? (" • " + ch.totalQuestions + " Qs") : "";
          var chMeta = ch.chapter ? (" → " + ch.chapter) : "";
          var btnTxt = battleStatusBtnLabel(ch, role);
          row.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<div style="min-width:0;">' +
                '<strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⚔️ ' + esc(oppLabel) + '</strong>' +
                '<div style="font-size:10.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc((String(ch.subject || "History").replace(/^10_/, "").replace("SocialScience", "Social Science")) + chMeta + qMeta) + '</div>' +
              '</div>' +
              '<button type="button" class="fb-idm-btn" style="flex:0 0 auto;padding:7px 11px;font-size:11.5px;">' + btnTxt + '</button>' +
            '</div>';
          row.querySelector("button").onclick = function () {
            if (typeof window.fbBattleOpen === "function") {
              window.fbBattleOpen(ch._key);
            } else {
              var modal = document.getElementById(MODAL_ID);
              if (modal) modal.classList.remove("open");
              if (typeof window.openChapters === "function") window.openChapters(ch.subject || "History");
            }
          };
          parent.appendChild(row);
        });
      }

      box.innerHTML = "";
      if (!incoming.length) {
        var emptyIn = document.createElement("div");
        emptyIn.innerHTML = renderList(incoming, "to");
        box.appendChild(emptyIn.firstChild);
      } else {
        appendRows(incoming, "to", box);
      }

      var sentHdr = document.createElement("div");
      sentHdr.style.cssText = "font-size:12px;font-weight:800;color:#93c5fd;margin-top:10px;";
      sentHdr.textContent = "मेरे भेजे 1v1 Battles:";
      box.appendChild(sentHdr);

      if (!sent.length) {
        var emptyOut = document.createElement("div");
        emptyOut.innerHTML = renderList(sent, "from");
        box.appendChild(emptyOut.firstChild);
      } else {
        appendRows(sent, "from", box);
      }
    } catch (e) {
      box.innerHTML = '<div class="fb-idm-card" style="color:#fca5a5;">Challenge लोड नहीं हो पाए।</div>';
    }
  }

  var DAILY_MISSIONS = [
    { q: 10, type: "solved", reward: 15, title: "🎯 आज 10 Quiz सवाल हल करें" },
    { q: 12, type: "correct", reward: 20, title: "🔥 आज 12 सही जवाब दें" },
    { q: 15, type: "solved", reward: 20, title: "⚡ आज 15 Quiz सवाल हल करें" },
    { q: 18, type: "solved", reward: 25, title: "🚀 आज 18 Quiz सवाल हल करें" },
    { q: 20, type: "solved", reward: 30, title: "👑 महा मिशन: आज 20 सवाल हल करें" }
  ];

  function getTodayKey() {
    var dt = new Date();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var d = String(dt.getDate()).padStart(2, "0");
    return dt.getFullYear() + "-" + m + "-" + d;
  }

  function getTodayStatsSnapshot() {
    var solved = 0, correct = 0;
    try {
      var st = JSON.parse(localStorage.getItem("studentStats") || "null");
      if (st) {
        correct = parseInt(st.correct || 0, 10) || 0;
        solved = correct + (parseInt(st.wrong || 0, 10) || 0);
      }
    } catch (e) {}
    return { solved: solved, correct: correct };
  }

  function getDailyMissionState(fbId) {
    var today = getTodayKey();
    var snap = getTodayStatsSnapshot();
    var state = null;
    try { state = JSON.parse(localStorage.getItem(MISSION_KEY) || "null"); } catch (e) {}
    if (!state || state.date !== today) {
      var idx = hashCode(today + "|" + fbId) % DAILY_MISSIONS.length;
      state = {
        date: today,
        missionIdx: idx,
        startSolved: snap.solved,
        startCorrect: snap.correct,
        claimed: false
      };
      try { localStorage.setItem(MISSION_KEY, JSON.stringify(state)); } catch (e) {}
    }
    var m = DAILY_MISSIONS[state.missionIdx] || DAILY_MISSIONS[0];
    var doneCount = m.type === "correct"
      ? Math.max(0, snap.correct - (state.startCorrect || 0))
      : Math.max(0, snap.solved - (state.startSolved || 0));
    var pct = Math.min(100, Math.round((doneCount / m.q) * 100));
    return { state: state, mission: m, done: doneCount, pct: pct, completed: doneCount >= m.q };
  }

  function getBoardGoal(cls) {
    var defDate = String(cls || "").indexOf("10") !== -1 ? "2027-02-17" : "2027-02-01";
    var g = null;
    try { g = JSON.parse(localStorage.getItem(GOAL_KEY) || "null"); } catch (e) {}
    if (!g || !g.examDate) g = { examDate: defDate, targetPct: 90 };
    return g;
  }

  function calcDaysLeft(dateStr) {
    try {
      var now = new Date();
      var todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var parts = String(dateStr || "").split("-");
      if (parts.length !== 3) return null;
      var target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      var diff = Math.ceil((target.getTime() - todayMid.getTime()) / 86400000);
      return diff;
    } catch (e) {
      return null;
    }
  }

  function renderMissionAndGoalPane() {
    var d = getStudentData();
    var ms = getDailyMissionState(d.fbId);
    var mTitle = document.getElementById("fbMsTitle");
    var mProgTxt = document.getElementById("fbMsProgTxt");
    var mBar = document.getElementById("fbMsBar");
    var mBtn = document.getElementById("fbMsClaimBtn");
    var mMsg = document.getElementById("fbMsMsg");
    if (mTitle) mTitle.textContent = ms.mission.title;
    if (mProgTxt) mProgTxt.textContent = Math.min(ms.done, ms.mission.q) + " / " + ms.mission.q + " सवाल (" + ms.pct + "%)";
    if (mBar) mBar.style.width = ms.pct + "%";
    if (mBtn) {
      if (ms.state.claimed) {
        mBtn.disabled = true;
        mBtn.textContent = "✅ आज का Mission पूरा हुआ (+" + ms.mission.reward + " XP)";
        mBtn.style.opacity = "0.7";
      } else if (ms.completed) {
        mBtn.disabled = false;
        mBtn.textContent = "🎁 Claim +" + ms.mission.reward + " Bonus XP";
        mBtn.style.opacity = "1";
      } else {
        mBtn.disabled = true;
        mBtn.textContent = "🎯 " + (ms.mission.q - ms.done) + " सवाल और हल करें (+" + ms.mission.reward + " XP)";
        mBtn.style.opacity = "0.65";
      }
    }
    if (mMsg) mMsg.textContent = ms.state.claimed ? "🏅 शानदार! कल नया Mystery Mission खुलेगा।" : "";

    var g = getBoardGoal(d.cls);
    var days = calcDaysLeft(g.examDate);
    var gDays = document.getElementById("fbGoalDaysVal");
    var gMarks = document.getElementById("fbGoalMarksTxt");
    var gDateInp = document.getElementById("fbGoalDateInp");
    var gPctSel = document.getElementById("fbGoalPctSel");
    var targetMarks = Math.round((g.targetPct / 100) * 500);
    if (gDays) {
      if (days === null) gDays.textContent = "तारीख चुनें";
      else if (days > 0) gDays.textContent = "⏳ " + days + " दिन बाकी";
      else if (days === 0) gDays.textContent = "🔥 आज Exam है — All The Best!";
      else gDays.textContent = "🎉 Exam पूरा हुआ!";
    }
    if (gMarks) gMarks.textContent = "लक्ष्य: " + targetMarks + " / 500 (" + g.targetPct + "%)";
    if (gDateInp && gDateInp.value !== g.examDate) gDateInp.value = g.examDate;
    if (gPctSel && String(gPctSel.value) !== String(g.targetPct)) gPctSel.value = String(g.targetPct);
  }

  function switchModalTab(tabName) {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    if (tabName === "challenge" && typeof window.fbOpenSquadClash === "function") {
      window.fbOpenSquadClash();
      return;
    }
    modal.querySelectorAll(".fb-idm-tab").forEach(function (t) {
      t.classList.toggle("active", t.dataset.tab === tabName);
    });
    modal.querySelectorAll(".fb-idm-pane").forEach(function (p) {
      p.classList.toggle("active", p.dataset.pane === tabName);
    });
    if (tabName === "challenge") {
      loadIncomingChallenges(getStudentData().fbId, document.getElementById("fbChIncoming"));
    } else if (tabName === "mission") {
      renderMissionAndGoalPane();
    }
  }

  window.fbOpenStudentIdModal = function (initialTab, prefillVerifyId) {
    injectStyles();
    var d = getStudentData();
    var modal = document.getElementById(MODAL_ID);
    if (!modal) {
      modal = document.createElement("div");
      modal.id = MODAL_ID;
      var adminHtml =
        '<div class="fb-idm-admin">' +
          '<div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:4px;">✨ Automatic Special Badges</div>' +
          '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;">' +
            '👑 <strong>Topper of the Week:</strong> XP Rank #1<br/>' +
            '🏆 <strong>Quiz Champion:</strong> XP Rank #2–#3<br/>' +
            '🔥 <strong>Streak Master:</strong> 7+ दिन लगातार पढ़ाई<br/>' +
            '⭐ <strong>Star Member:</strong> 300+ XP या 85%+ Acc (20+ सवाल)' +
          '</div>' +
        '</div>';

      modal.innerHTML =
        '<div class="fb-idm-box">' +
          '<div class="fb-idm-head">' +
            '<h3>🪪 Focus Board Student ID</h3>' +
            '<button type="button" class="fb-idm-close" id="fbIdmClose">×</button>' +
          '</div>' +
          '<div class="fb-idm-tabs">' +
            '<button type="button" class="fb-idm-tab active" data-tab="card">🪪 Card</button>' +
            '<button type="button" class="fb-idm-tab" data-tab="verify">🔍 Verify</button>' +
            '<button type="button" class="fb-idm-tab" data-tab="challenge">⚔️ Battle</button>' +
            '<button type="button" class="fb-idm-tab" data-tab="mission">🎯 Mission</button>' +
          '</div>' +
          /* TAB 1: ID CARD + QR + DOWNLOAD */
          '<div class="fb-idm-pane active" data-pane="card">' +
            '<canvas id="fbIdmCanvas" class="fb-idm-canvas"></canvas>' +
            '<div class="fb-qr-row">' +
              '<img id="fbIdmQrImg" class="fb-qr-img" alt="QR" />' +
              '<div style="font-size:11.5px;line-height:1.45;">' +
                '<div style="font-weight:800;color:#fef08a;">📲 स्कैन करके Verify करें</div>' +
                '<div style="color:#cbd5e1;">ID: <strong id="fbIdmMyIdTxt"></strong></div>' +
                '<button type="button" id="fbIdmCopyBtn" class="fb-idm-btn2" style="margin-top:5px;padding:5px 10px;font-size:11px;">📋 Copy ID</button>' +
              '</div>' +
            '</div>' +
            '<div class="fb-idm-actions">' +
              '<button type="button" class="fb-idm-btn" id="fbIdmDl">📥 Download PNG</button>' +
              '<button type="button" class="fb-idm-btn2" id="fbIdmShareWa">📤 Share</button>' +
            '</div>' +
          '</div>' +
          /* TAB 2: VERIFY ID + ADMIN BADGE */
          '<div class="fb-idm-pane" data-pane="verify">' +
            '<div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">किसी भी छात्र का Focus Board ID डालकर असली रिकॉर्ड देखें:</div>' +
            '<input id="fbVerifyInput" class="fb-idm-input" placeholder="FB-12A-482-910" />' +
            '<button type="button" id="fbVerifyBtn" class="fb-idm-btn" style="width:100%;">🔍 Verify Student</button>' +
            '<div id="fbVerifyResult"></div>' +
            adminHtml +
          '</div>' +
          /* TAB 3: 1v1 QUIZ CHALLENGE */
          '<div class="fb-idm-pane" data-pane="challenge">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
              '<span style="font-size:12px;color:#cbd5e1;">दोस्त का ID डालकर Live Battle भेजें:</span>' +
              '<span id="fbChClassTag" style="font-size:10px;font-weight:900;color:#fef08a;background:rgba(245,158,11,0.18);border:1px solid rgba(251,191,36,0.35);padding:2px 7px;border-radius:99px;">Class 12th Arts</span>' +
            '</div>' +
            '<input id="fbChToId" class="fb-idm-input" placeholder="दोस्त का ID (FB-12A-XXXXXX)" />' +
            '<select id="fbChSub" class="fb-idm-input">' +
              '<option value="History">History</option>' +
              '<option value="Geography">Geography</option>' +
              '<option value="Political Science">Political Science</option>' +
              '<option value="Hindi">Hindi</option>' +
              '<option value="English">English</option>' +
              '<option value="Home Science">Home Science</option>' +
            '</select>' +
            '<select id="fbChChapter" class="fb-idm-input"></select>' +
            '<button type="button" id="fbChSendBtn" class="fb-idm-btn" style="width:100%;">⚔️ Create &amp; Enter 1v1 Battle</button>' +
            '<div id="fbChMsg" class="fb-idm-msg"></div>' +
            '<div style="font-size:12px;font-weight:800;color:#fef08a;margin-top:10px;">मेरे लिए आए Challenges:</div>' +
            '<div id="fbChIncoming"></div>' +
          '</div>' +
          /* TAB 4: DAILY MYSTERY MISSION (10-20 Qs) + BOARD TARGET & COUNTDOWN */
          '<div class="fb-idm-pane" data-pane="mission">' +
            '<div class="fb-idm-card" style="margin-top:0;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<strong style="color:#fef08a;">🎯 Daily Mystery Mission</strong>' +
                '<span style="font-size:10.5px;color:#86efac;font-weight:800;">10-20 Qs</span>' +
              '</div>' +
              '<div id="fbMsTitle" style="margin-top:6px;font-size:13.5px;font-weight:900;color:#fff;">🎯 आज 10 Quiz सवाल हल करें</div>' +
              '<div id="fbMsProgTxt" style="margin-top:4px;font-size:11.5px;color:#cbd5e1;">0 / 10 सवाल (0%)</div>' +
              '<div style="height:8px;background:rgba(148,163,184,0.22);border-radius:99px;overflow:hidden;margin:8px 0 10px;">' +
                '<div id="fbMsBar" style="height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#4ade80);transition:width 0.35s;"></div>' +
              '</div>' +
              '<button type="button" id="fbMsClaimBtn" class="fb-idm-btn" style="width:100%;">🎯 Mission चालू करें</button>' +
              '<div id="fbMsMsg" class="fb-idm-msg" style="color:#86efac;"></div>' +
            '</div>' +
            '<div class="fb-idm-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<strong style="color:#fef08a;">⏳ Board Target &amp; Countdown</strong>' +
                '<span id="fbGoalMarksTxt" style="font-size:11px;font-weight:800;color:#38bdf8;">लक्ष्य: 450 / 500 (90%)</span>' +
              '</div>' +
              '<div id="fbGoalDaysVal" style="margin:6px 0 8px;font-size:18px;font-weight:900;color:#fde047;">⏳ -- दिन बाकी</div>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
                '<input id="fbGoalDateInp" type="date" class="fb-idm-input" style="margin-bottom:0;font-size:12px;" />' +
                '<select id="fbGoalPctSel" class="fb-idm-input" style="margin-bottom:0;font-size:12px;">' +
                  '<option value="75">Target: 75% (375)</option>' +
                  '<option value="80">Target: 80% (400)</option>' +
                  '<option value="85">Target: 85% (425)</option>' +
                  '<option value="90">Target: 90% (450)</option>' +
                  '<option value="95">Target: 95% (475)</option>' +
                '</select>' +
              '</div>' +
              '<button type="button" id="fbGoalSaveBtn" class="fb-idm-btn2" style="width:100%;margin-top:8px;">💾 Target Save करें</button>' +
              '<div id="fbGoalMsg" class="fb-idm-msg" style="color:#86efac;"></div>' +
            '</div>' +
            '<div style="margin-top:8px;font-size:11px;color:#94a3b8;text-align:center;">🎁 नया दोस्त पहली बार Login पर आपका FB ID डाले → दोनों को +10 XP व 🔥 Monster Badge!</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);

      modal.onclick = function (e) { if (e.target === modal) modal.classList.remove("open"); };
      document.getElementById("fbIdmClose").onclick = function () { modal.classList.remove("open"); };
      modal.querySelectorAll(".fb-idm-tab").forEach(function (t) {
        t.onclick = function () { switchModalTab(t.dataset.tab); };
      });

      document.getElementById("fbIdmCopyBtn").onclick = function () {
        var cur = getStudentData().fbId;
        if (navigator.clipboard) navigator.clipboard.writeText(cur).catch(function () {});
        this.textContent = "✓ Copied!";
        var self = this;
        setTimeout(function () { self.textContent = "📋 Copy ID"; }, 1600);
      };

      document.getElementById("fbIdmDl").onclick = function () {
        var cv = document.getElementById("fbIdmCanvas");
        var cur = getStudentData();
        if (!cv) return;
        try {
          var a = document.createElement("a");
          a.download = "Focus-Board-ID-" + cur.name.replace(/[^a-zA-Z0-9_-]/g, "_") + ".png";
          a.href = cv.toDataURL("image/png");
          document.body.appendChild(a);
          a.click();
          a.remove();
        } catch (err) {
          alert("Screenshot lekar ID card save kar sakte hain.");
        }
      };

      document.getElementById("fbIdmShareWa").onclick = function () {
        var cur = getStudentData();
        var link = APP_URL + "?verify=" + encodeURIComponent(cur.fbId);
        var txt = "मेरा Focus Board Verified Student ID:\n👤 " + cur.name + " (" + cur.cls + ")\n🪪 ID: " + cur.fbId + "\n⚡ " + cur.xp + " XP\nCheck & Join: " + link;
        if (navigator.share) navigator.share({ title: "Focus Board Student ID", text: txt, url: link }).catch(function () {});
        else window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
      };

      document.getElementById("fbVerifyBtn").onclick = function () {
        lookupStudentById(document.getElementById("fbVerifyInput").value, document.getElementById("fbVerifyResult"));
      };

      var chSubEl = document.getElementById("fbChSub");
      if (chSubEl) {
        chSubEl.onchange = populateBattleChapters;
        populateBattleSubjects();
      }

      document.getElementById("fbChSendBtn").onclick = async function () {
        var cur = getStudentData();
        var toId = normId(document.getElementById("fbChToId").value);
        var sub = document.getElementById("fbChSub").value;
        var chSel = document.getElementById("fbChChapter");
        var chapter = chSel ? chSel.value : "";
        var msg = document.getElementById("fbChMsg");
        if (!toId || toId === cur.fbId) {
          msg.style.color = "#fca5a5";
          msg.textContent = "कृपया किसी दोस्त का सही ID डालें।";
          return;
        }
        msg.style.color = "#fde047";
        msg.textContent = "Chapter के सवाल लोड कर Battle Room बन रहा है...";
        try {
          if (typeof window.fbBattleCreate === "function") {
            var created = await window.fbBattleCreate({
              toId: toId,
              subject: sub,
              chapter: chapter
            });
            msg.style.color = "#86efac";
            msg.textContent = "✅ Battle Ready (" + created.totalQuestions + " Qs)! अब Battleground खुल रहा है...";
            var txt = "⚔️ " + cur.name + " ने आपको Focus Board पर 1v1 Live Battle दिया है!\n" + sub + (chapter ? (" → " + chapter) : "") + " (" + created.totalQuestions + " सवाल)\nID Card → 1v1 में Accept करें: " + APP_URL;
            try { window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank"); } catch (we) {}
            setTimeout(function () {
              if (typeof window.fbBattleOpen === "function") window.fbBattleOpen(created.battleId);
            }, 350);
          } else {
            throw new Error("Battleground मॉड्यूल लोड नहीं हुआ।");
          }
        } catch (e) {
          msg.style.color = "#fca5a5";
          msg.textContent = (e && e.message) ? e.message : "Challenge नहीं भेजा जा सका।";
        }
      };

      document.getElementById("fbMsClaimBtn").onclick = async function () {
        var cur = getStudentData();
        var ms = getDailyMissionState(cur.fbId);
        if (ms.state.claimed || !ms.completed) return;
        ms.state.claimed = true;
        try {
          localStorage.setItem(MISSION_KEY, JSON.stringify(ms.state));
          var newXp = cur.xp + ms.mission.reward;
          localStorage.setItem("studentXP", String(newXp));
          var xpBadge = document.getElementById("homeXpBadge");
          if (xpBadge) xpBadge.textContent = "⚡ " + newXp + " XP 🏆";
        } catch (e) {}
        await syncMyIdCard();
        lastRenderSig = "";
        renderCard();
        renderMissionAndGoalPane();
        renderHomeCountdownBar();
      };

      document.getElementById("fbGoalSaveBtn").onclick = function () {
        var dateInp = document.getElementById("fbGoalDateInp");
        var pctSel = document.getElementById("fbGoalPctSel");
        var gMsg = document.getElementById("fbGoalMsg");
        var exDate = dateInp && dateInp.value ? dateInp.value : "2027-02-01";
        var tPct = pctSel ? (parseInt(pctSel.value, 10) || 90) : 90;
        try {
          localStorage.setItem(GOAL_KEY, JSON.stringify({ examDate: exDate, targetPct: tPct }));
        } catch (e) {}
        renderMissionAndGoalPane();
        if (gMsg) {
          gMsg.textContent = "✅ लक्ष्य सेव हो गया: " + Math.round((tPct / 100) * 500) + "/500 (" + tPct + "%)";
          setTimeout(function () { if (gMsg) gMsg.textContent = ""; }, 2500);
        }
      };
    }

    var idTxt = document.getElementById("fbIdmMyIdTxt");
    if (idTxt) idTxt.textContent = d.fbId;
    var qrEl = document.getElementById("fbIdmQrImg");
    if (qrEl) qrEl.src = qrUrl(d.fbId);
    var canvas = document.getElementById("fbIdmCanvas");
    if (canvas) drawCertificateCanvas(canvas, d);

    modal.classList.add("open");
    switchModalTab(initialTab || "card");
    if (prefillVerifyId) {
      var vInp = document.getElementById("fbVerifyInput");
      if (vInp) vInp.value = prefillVerifyId;
      lookupStudentById(prefillVerifyId, document.getElementById("fbVerifyResult"));
    }
  };

  function renderCard() {
    injectStyles();
    var home = document.getElementById("homeScreen");
    if (!home) return;
    var d = getStudentData();

    var sig = [d.name, d.cls, d.fbId, d.xp, d.streak, d.bestStreak, d.acc, d.badge].join("|");
    var wrap = document.getElementById(CARD_ID);
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = CARD_ID;
      wrap.className = "fb-sc-wrap";
      wrap.addEventListener("click", function (e) {
        var flipEl = e.target && e.target.closest ? e.target.closest("[data-flip]") : null;
        if (flipEl) {
          e.preventDefault();
          e.stopPropagation();
          pausedByUser = true;
          flipCard();
          setTimeout(function () { pausedByUser = false; }, 6000);
          return;
        }
        var openEl = e.target && e.target.closest ? e.target.closest("#fbScOpenCertBtn, .fb-sc-cta") : null;
        if (openEl) {
          e.preventDefault();
          e.stopPropagation();
          window.fbOpenStudentIdModal("card");
          return;
        }
      });
      var profBar = home.querySelector(".profile-bar");
      if (profBar && profBar.nextSibling) home.insertBefore(wrap, profBar.nextSibling);
      else home.insertBefore(wrap, home.firstChild);
      lastRenderSig = "";
    } else if (sig === lastRenderSig) {
      return;
    }
    lastRenderSig = sig;

    wrap.innerHTML =
      '<div class="fb-sc-inner' + (isFlipped ? " is-flipped" : "") + '">' +
        '<div class="fb-sc-face fb-sc-front">' +
          '<span class="fb-sc-notch-l"></span><span class="fb-sc-notch-r"></span>' +
          '<div class="fb-sc-top">' +
            '<div class="fb-sc-brand">' +
              '<div class="fb-sc-medal">🏅</div>' +
              '<div style="min-width:0;">' +
                '<div class="fb-sc-title">Focus Board Pass</div>' +
                '<div class="fb-sc-sub">Official Student Identity Card</div>' +
              '</div>' +
            '</div>' +
            '<span class="fb-sc-badge">Verified ✓</span>' +
          '</div>' +
          '<div class="fb-sc-mid">' +
            '<div class="fb-sc-label">Student Name' + (d.badge ? '<span class="fb-sc-special">' + esc(d.badge) + '</span>' : '') + '</div>' +
            '<div class="fb-sc-name" style="display:flex;align-items:center;gap:6px;">' + esc(d.name) + VERIFIED_TICK_SVG + (typeof window.fbRenderStreakBadge === "function" ? window.fbRenderStreakBadge(Math.max(d.streak || 0, d.bestStreak || 0), 24) : '') + '</div>' +
          '</div>' +
          '<div class="fb-sc-bot">' +
            '<div class="fb-sc-chip-row">' +
              '<div class="fb-sc-chip"></div>' +
              '<div class="fb-sc-id">' + esc(d.cls) + ' • ' + esc(d.fbId) + '</div>' +
            '</div>' +
            '<button type="button" class="fb-sc-flip-btn" data-flip="1" aria-label="Flip Card">↻</button>' +
          '</div>' +
        '</div>' +
        '<div class="fb-sc-face fb-sc-back">' +
          '<span class="fb-sc-notch-l"></span><span class="fb-sc-notch-r"></span>' +
          '<div class="fb-sc-top">' +
            '<div class="fb-sc-brand">' +
              '<div class="fb-sc-medal">🎓</div>' +
              '<div style="min-width:0;">' +
                '<div class="fb-sc-title">Focus Board Smart ID</div>' +
                '<div class="fb-sc-sub">Verify • 1v1 • Mission • Target</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="fb-sc-flip-btn" data-flip="1" aria-label="Flip Card">↻</button>' +
          '</div>' +
          '<div class="fb-sc-pills">' +
            '<div class="fb-sc-pill">⚡ ' + d.xp + ' XP</div>' +
            '<div class="fb-sc-pill">🔥 ' + d.streak + (d.streak === 1 ? ' Day' : ' Days') + '</div>' +
            '<div class="fb-sc-pill">🎯 ' + d.acc + '% Acc</div>' +
          '</div>' +
          '<button type="button" class="fb-sc-cta" id="fbScOpenCertBtn">🪪 Open Smart ID Hub →</button>' +
        '</div>' +
      '</div>';
  }

  window.fbSyncStudentCard = function () {
    lastRenderSig = '';
    return syncMyIdCard().then(function () { lastRenderSig = ''; renderCard(); renderHomeCountdownBar(); });
  };

  function checkVerifyDeepLink() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var vId = normId(params.get("verify") || "");
      if (vId) {
        setTimeout(function () {
          window.fbOpenStudentIdModal("verify", vId);
        }, 900);
      }
    } catch (e) {}
  }

  var homeCdTimer = null;

  function formatCountdownParts(dateStr) {
    try {
      var parts = String(dateStr || "").split("-");
      if (parts.length !== 3) return null;
      var target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 9, 0, 0);
      var diff = target.getTime() - Date.now();
      if (diff <= 0) return { done: true, text: "🔥 Exam Day!" };
      var totalSec = Math.floor(diff / 1000);
      var days = Math.floor(totalSec / 86400);
      var hrs = Math.floor((totalSec % 86400) / 3600);
      var mins = Math.floor((totalSec % 3600) / 60);
      var secs = totalSec % 60;
      return {
        done: false,
        text: days + "d : " + String(hrs).padStart(2, "0") + "h : " + String(mins).padStart(2, "0") + "m : " + String(secs).padStart(2, "0") + "s"
      };
    } catch (e) {
      return null;
    }
  }

  function renderHomeCountdownBar() {
    var home = document.getElementById("homeScreen");
    var wrap = document.getElementById(CARD_ID);
    if (!home || !wrap) return;
    var bar = document.getElementById("fbHomeCountdownBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "fbHomeCountdownBar";
      bar.className = "fb-home-cd";
      bar.innerHTML = '<div class="fb-home-cd-l" id="fbHomeCdLabel"></div><div class="fb-home-cd-r" id="fbHomeCdClock"></div>';
      bar.onclick = function () { window.fbOpenStudentIdModal("mission"); };
      if (wrap.nextSibling) home.insertBefore(bar, wrap.nextSibling);
      else home.appendChild(bar);
    }
    var d = getStudentData();
    var g = getBoardGoal(d.cls);
    var marks = Math.round((g.targetPct / 100) * 500);
    var lbl = document.getElementById("fbHomeCdLabel");
    var clk = document.getElementById("fbHomeCdClock");
    if (lbl) lbl.textContent = "🎯 लक्ष्य: " + marks + "/500 (" + g.targetPct + "%)";
    var cd = formatCountdownParts(g.examDate);
    if (clk) clk.textContent = cd ? ("⏳ " + cd.text) : "⏳ सेट करें";
  }

  function startHomeCountdownTick() {
    if (homeCdTimer) clearInterval(homeCdTimer);
    homeCdTimer = setInterval(function () {
      if (document.hidden) return;
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      renderHomeCountdownBar();
    }, 1000);
  }

  function init() {
    renderCard();
    renderHomeCountdownBar();
    startHomeCountdownTick();
    startAutoFlip();
    syncMyIdCard().then(renderCard);
    checkVerifyDeepLink();
    setTimeout(renderCard, 1200);
    setInterval(function () {
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      var wrap = document.getElementById(CARD_ID);
      if (!wrap) { renderCard(); return; }
      var d = getStudentData();
      var nm = wrap.querySelector(".fb-sc-name");
      if (nm && nm.textContent !== d.name) { renderCard(); syncMyIdCard(); }
    }, 3500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
