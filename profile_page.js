/* Focus Board — PW-Style My Profile & Character Avatar Picker (profile_page.js v2)
 * - Places a circular Profile Avatar button on the right corner of Row 1 (opposite Focus Board logo/name)
 * - Removes/hides the old "Edit Profile" card inside the 3-line side menu
 * - Tapping the avatar/camera badge opens Boys & Girls illustrated SVG character picker (NO gallery upload)
 * - Displays real XP, Level, Streak, Solved Questions & Accuracy in a clean 2x2 PW-style grid
 * - Works seamlessly in both Dark Mode and Light Mode
 */
(function () {
  "use strict";

  var AVATAR_KEY = "fb_profile_avatar_v1";

  function makeBoySvg(id, bg, skin, hair, shirt, acc) {
    var extra = "";
    if (acc === "glasses") {
      extra = '<rect x="33" y="45" width="14" height="10" rx="4" fill="none" stroke="#1e293b" stroke-width="2.4"/>' +
              '<rect x="53" y="45" width="14" height="10" rx="4" fill="none" stroke="#1e293b" stroke-width="2.4"/>' +
              '<line x1="47" y1="50" x2="53" y2="50" stroke="#1e293b" stroke-width="2.2"/>';
    } else if (acc === "cap") {
      extra = '<path d="M26 38 Q50 18 74 38 Z" fill="#ef4444"/><rect x="24" y="34" width="54" height="6" rx="3" fill="#b91c1c"/>';
    } else if (acc === "headband") {
      extra = '<rect x="27" y="31" width="46" height="6" rx="3" fill="#f59e0b"/>';
    } else if (acc === "collar") {
      extra = '<path d="M38 72 L50 86 L62 72" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>';
    } else if (acc === "hood") {
      extra = '<path d="M24 96 Q24 68 50 68 Q76 68 76 96" fill="none" stroke="#f8fafc" stroke-width="3"/>';
    }
    var hairPath = (acc === "cap")
      ? '<path d="M28 44 Q28 34 36 32 L64 32 Q72 34 72 44 L72 38 L28 38 Z" fill="' + hair + '"/>'
      : '<path d="M26 48 Q24 22 50 20 Q76 22 74 48 Q68 32 50 32 Q32 32 26 48 Z" fill="' + hair + '"/>';
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="50" cy="50" r="50" fill="' + bg + '"/>' +
      '<path d="M18 100 Q22 70 50 70 Q78 70 82 100 Z" fill="' + shirt + '"/>' +
      '<rect x="43" y="61" width="14" height="14" rx="6" fill="' + skin + '"/>' +
      '<circle cx="50" cy="48" r="22" fill="' + skin + '"/>' +
      '<circle cx="28" cy="49" r="4" fill="' + skin + '"/>' +
      '<circle cx="72" cy="49" r="4" fill="' + skin + '"/>' +
      hairPath +
      '<circle cx="41" cy="50" r="2.7" fill="#0f172a"/>' +
      '<circle cx="59" cy="50" r="2.7" fill="#0f172a"/>' +
      '<path d="M42 59 Q50 65 58 59" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round"/>' +
      extra +
    '</svg>';
  }

  function makeGirlSvg(id, bg, skin, hair, dress, acc) {
    var hairBack = "";
    if (acc === "ponytail") {
      hairBack = '<ellipse cx="75" cy="58" rx="9" ry="18" transform="rotate(14 75 58)" fill="' + hair + '"/>';
    } else if (acc === "bun") {
      hairBack = '<circle cx="50" cy="18" r="11" fill="' + hair + '"/>';
    } else if (acc === "braid") {
      hairBack = '<path d="M72 48 Q80 68 74 88" fill="none" stroke="' + hair + '" stroke-width="10" stroke-linecap="round"/>';
    } else {
      hairBack = '<path d="M23 48 Q22 80 34 86 L66 86 Q78 80 77 48 Z" fill="' + hair + '"/>';
    }
    var extra = "";
    if (acc === "glasses") {
      extra = '<rect x="33" y="45" width="14" height="10" rx="4" fill="none" stroke="#1e293b" stroke-width="2.2"/>' +
              '<rect x="53" y="45" width="14" height="10" rx="4" fill="none" stroke="#1e293b" stroke-width="2.2"/>' +
              '<line x1="47" y1="50" x2="53" y2="50" stroke="#1e293b" stroke-width="2"/>';
    } else if (acc === "scarf") {
      extra = '<path d="M20 96 Q24 68 50 66 Q76 68 80 96" fill="none" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>';
    } else if (acc === "bindi") {
      extra = '<circle cx="50" cy="41" r="2.2" fill="#dc2626"/>';
    } else if (acc === "flower") {
      extra = '<circle cx="67" cy="31" r="5" fill="#fb7185"/><circle cx="67" cy="31" r="2" fill="#fde047"/>';
    }
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="50" cy="50" r="50" fill="' + bg + '"/>' +
      hairBack +
      '<path d="M18 100 Q22 70 50 70 Q78 70 82 100 Z" fill="' + dress + '"/>' +
      '<rect x="43" y="61" width="14" height="14" rx="6" fill="' + skin + '"/>' +
      '<circle cx="50" cy="48" r="21.5" fill="' + skin + '"/>' +
      '<path d="M27 46 Q27 22 50 22 Q73 22 73 46 Q62 32 50 34 Q36 32 27 46 Z" fill="' + hair + '"/>' +
      '<circle cx="41" cy="50" r="2.6" fill="#0f172a"/>' +
      '<circle cx="59" cy="50" r="2.6" fill="#0f172a"/>' +
      '<circle cx="35" cy="55" r="2.5" fill="#fda4af" opacity="0.6"/>' +
      '<circle cx="65" cy="55" r="2.5" fill="#fda4af" opacity="0.6"/>' +
      '<path d="M43 59 Q50 64 57 59" fill="none" stroke="#9f1239" stroke-width="2.3" stroke-linecap="round"/>' +
      extra +
    '</svg>';
  }

  var AVATARS = {
    boys: [
      { id: "b1", label: "स्कॉलर", svg: makeBoySvg("b1", "#dbeafe", "#f1c27d", "#1e293b", "#4f46e5", "glasses") },
      { id: "b2", label: "कैप हीरो", svg: makeBoySvg("b2", "#fef3c7", "#e0ac69", "#1c1917", "#0284c7", "cap") },
      { id: "b3", label: "हुडी स्टाइल", svg: makeBoySvg("b3", "#dcfce7", "#f1c27d", "#3f2e21", "#16a34a", "hood") },
      { id: "b4", label: "टॉपर", svg: makeBoySvg("b4", "#ede9fe", "#c68642", "#0f172a", "#7c3aed", "collar") },
      { id: "b5", label: "स्पोर्टी", svg: makeBoySvg("b5", "#ffedd5", "#e0ac69", "#27272a", "#ea580c", "headband") },
      { id: "b6", label: "क्लासिक", svg: makeBoySvg("b6", "#cffafe", "#f1c27d", "#1e1b4b", "#0f766e", "none") }
    ],
    girls: [
      { id: "g1", label: "स्कॉलर", svg: makeGirlSvg("g1", "#fce7f3", "#f1c27d", "#1e293b", "#db2777", "glasses") },
      { id: "g2", label: "पोनीटेल", svg: makeGirlSvg("g2", "#dbeafe", "#e0ac69", "#27272a", "#2563eb", "ponytail") },
      { id: "g3", label: "बन स्टाइल", svg: makeGirlSvg("g3", "#fef3c7", "#f1c27d", "#1c1917", "#d97706", "bun") },
      { id: "g4", label: "दुपट्टा", svg: makeGirlSvg("g4", "#dcfce7", "#e0ac69", "#3f2e21", "#059669", "scarf") },
      { id: "g5", label: "ट्रेडिशनल", svg: makeGirlSvg("g5", "#ede9fe", "#c68642", "#0f172a", "#7c3aed", "bindi") },
      { id: "g6", label: "फ़्लावर", svg: makeGirlSvg("g6", "#ffedd5", "#f1c27d", "#1e1b4b", "#e11d48", "flower") }
    ]
  };

  function getSavedAvatarId() {
    try {
      return localStorage.getItem(AVATAR_KEY) || "b1";
    } catch (e) {
      return "b1";
    }
  }

  function findAvatar(id) {
    var all = AVATARS.boys.concat(AVATARS.girls);
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return AVATARS.boys[0];
  }

  function getActiveClassKey() {
    try {
      if (typeof window.fbGetActiveClass === "function") return String(window.fbGetActiveClass()) === "10" ? "10" : "12";
      var c = String(localStorage.getItem("fb_active_class_v1") || "");
      if (c === "10") return "10";
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (prof && String(prof.cls || "").indexOf("10") !== -1) return "10";
    } catch (e) {}
    return "12";
  }

  function todayIso() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function getDailyGoalState(stats) {
    var clsKey = getActiveClassKey();
    var gKey = clsKey === "10" ? "fb_daily_goal_v1__c10" : "fb_daily_goal_v1";
    var rawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
    var rawSet = window.__fbOrigLsSet ? window.__fbOrigLsSet.bind(localStorage) : localStorage.setItem.bind(localStorage);
    var today = todayIso();
    var curSolved = Math.max(0, Number(stats && stats.solved) || 0);
    var curXp = Math.max(0, Number(stats && stats.xp) || 0);
    var st = {
      target: 15,
      date: today,
      baseSolved: curSolved,
      baseXp: curXp,
      lastSolved: curSolved,
      lastXp: curXp
    };
    try {
      var saved = JSON.parse(rawGet(gKey) || "null");
      if (saved && typeof saved === "object") {
        var tgt = parseInt(saved.target, 10);
        if (tgt >= 5 && tgt <= 200) st.target = tgt;
        if (saved.date === today) {
          st.baseSolved = Number(saved.baseSolved);
          st.baseXp = Number(saved.baseXp);
          if (isNaN(st.baseSolved) || curSolved < st.baseSolved) st.baseSolved = curSolved;
          if (isNaN(st.baseXp) || curXp < st.baseXp) st.baseXp = curXp;
        } else {
          // New day: start from yesterday's closing total (never lose questions solved before opening Profile!)
          var prevSolved = Number(saved.lastSolved);
          var prevXp = Number(saved.lastXp);
          if (!isNaN(prevSolved) && prevSolved >= 0 && prevSolved <= curSolved) {
            st.baseSolved = prevSolved;
          }
          if (!isNaN(prevXp) && prevXp >= 0 && prevXp <= curXp) {
            st.baseXp = prevXp;
          }
        }
      }
      st.lastSolved = curSolved;
      st.lastXp = curXp;
      rawSet(gKey, JSON.stringify(st));
    } catch (e) {}
    var doneToday = Math.max(0, curSolved - st.baseSolved);
    var xpToday = Math.max(0, curXp - st.baseXp);
    var pct = Math.min(100, Math.round((doneToday / Math.max(1, st.target)) * 100));
    return { target: st.target, doneToday: doneToday, xpToday: xpToday, pct: pct, gKey: gKey, st: st };
  }

  function syncDailyGoalInBackground() {
    try {
      var stats = getRealStats();
      getDailyGoalState(stats);
    } catch (e) {}
  }

  var STREAK_MILESTONES = [
    { id: "week", name: "Week Warrior", hindi: "साप्ताहिक योद्धा", days: 7, icon: "🥉", desc: "लगातार 7 दिन पढ़ाई" },
    { id: "fortnight", name: "Fortnight Fighter", hindi: "पखवाड़ा फाइटर", days: 15, icon: "🥈", desc: "लगातार 15 दिन पढ़ाई" },
    { id: "monthly", name: "Monthly Master", hindi: "मंथली मास्टर", days: 30, icon: "🥇", desc: "लगातार 30 दिन पढ़ाई" },
    { id: "legend", name: "Legend", hindi: "लेजेंड", days: 100, icon: "👑", desc: "लगातार 100 दिन पढ़ाई" }
  ];

  function getWeekDaysData(history) {
    var now = new Date();
    var dayIdx = (now.getDay() + 6) % 7; // Mon=0 ... Sun=6
    var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayIdx);
    var labels = ["सोम", "मं", "बु", "गु", "शु", "श", "र"];
    var todayStr = todayIso();
    var out = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      var m = d.getMonth() + 1;
      var dd = d.getDate();
      var iso = d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
      out.push({
        label: labels[i],
        iso: iso,
        done: Boolean(history && history[iso]),
        isToday: iso === todayStr
      });
    }
    return out;
  }

  function openMilestonesModal(streakVal, bestVal) {
    var old = document.getElementById("fbMilestonesModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var progressDays = Math.max(streakVal || 0, bestVal || 0);

    var itemsHtml = STREAK_MILESTONES.map(function (ms) {
      var achieved = progressDays >= ms.days;
      var pct = Math.min(100, Math.round((progressDays / ms.days) * 100));
      var left = Math.max(0, ms.days - progressDays);
      return (
        '<div class="fb-ms-item' + (achieved ? ' done' : '') + '">' +
          '<div class="fb-ms-ico">' + (typeof window.fbRenderStreakBadge === "function" ? window.fbRenderStreakBadge(ms.id, 32) : ms.icon) + '</div>' +
          '<div class="fb-ms-info">' +
            '<div class="fb-ms-name-row">' +
              '<strong>' + ms.name + '</strong>' +
              '<span class="fb-ms-chip ' + (achieved ? 'ok' : 'lock') + '">' + (achieved ? '✓ हासिल' : (left + ' दिन बाकी')) + '</span>' +
            '</div>' +
            '<div class="fb-ms-sub">' + ms.desc + ' (' + ms.days + ' दिन)</div>' +
            '<div class="fb-ms-bar"><div class="fb-ms-bar-fill" style="width:' + pct + '%;"></div></div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    var ov = document.createElement("div");
    ov.id = "fbMilestonesModal";
    ov.className = "fb-ms-backdrop";
    ov.innerHTML =
      '<div class="fb-ms-sheet">' +
        '<div class="fb-ms-head">' +
          '<div><h3>🏆 Streak Milestones</h3><p>तुम्हारी बेस्ट स्ट्रीक: <b>' + progressDays + ' दिन</b> • अभी: <b>' + (streakVal || 0) + ' दिन</b></p></div>' +
          '<button type="button" class="fb-ms-close" id="fbMsCloseBtn">×</button>' +
        '</div>' +
        '<div class="fb-ms-list">' + itemsHtml + '</div>' +
      '</div>';
    ov.onclick = function (e) { if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov); };
    document.body.appendChild(ov);
    document.getElementById("fbMsCloseBtn").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
  }

  function openEditGoalPrompt(stats) {
    var g = getDailyGoalState(stats);
    var old = document.getElementById("fbGoalEditModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = document.createElement("div");
    ov.id = "fbGoalEditModal";
    ov.className = "fb-ms-backdrop";
    ov.innerHTML =
      '<div class="fb-ms-sheet" style="max-width:360px;">' +
        '<div class="fb-ms-head">' +
          '<div><h3>🎯 Today&rsquo;s Goal बदलें</h3><p>रोज़ कितने सवाल हल करने हैं? (5 से 200)</p></div>' +
          '<button type="button" class="fb-ms-close" id="fbGeCloseBtn">×</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 12px;">' +
          [10, 15, 25, 50].map(function (n) {
            return '<button type="button" class="fb-ge-chip' + (g.target === n ? ' active' : '') + '" data-n="' + n + '">' + n + ' Qs</button>';
          }).join("") +
        '</div>' +
        '<input type="number" id="fbGeInp" class="fb-prof-inp" min="5" max="200" value="' + g.target + '" placeholder="जैसे: 15" />' +
        '<button type="button" class="fb-prof-save-btn" id="fbGeSaveBtn">✓ Goal Save करें</button>' +
      '</div>';
    ov.onclick = function (e) { if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov); };
    document.body.appendChild(ov);
    document.getElementById("fbGeCloseBtn").onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    ov.querySelectorAll(".fb-ge-chip").forEach(function (b) {
      b.onclick = function () {
        document.getElementById("fbGeInp").value = b.getAttribute("data-n");
        ov.querySelectorAll(".fb-ge-chip").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      };
    });
    document.getElementById("fbGeSaveBtn").onclick = function () {
      var val = parseInt(document.getElementById("fbGeInp").value, 10);
      if (!val || val < 5) val = 5;
      if (val > 200) val = 200;
      g.st.target = val;
      try {
        var rawSet = window.__fbOrigLsSet ? window.__fbOrigLsSet.bind(localStorage) : localStorage.setItem.bind(localStorage);
        rawSet(g.gKey, JSON.stringify(g.st));
      } catch (e) {}
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      renderProfileBody();
    };
  }

  function getProfileData() {
    var name = "Guest Student";
    var cls = "12th Arts";
    var contact = "";
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (saved && saved.name) name = String(saved.name).trim();
      if (saved && saved.cls) cls = String(saved.cls).trim();
      if (saved && saved.contact) contact = String(saved.contact).trim();
    } catch (e) {}
    return { name: name, cls: cls, contact: contact };
  }

  function getRealStats() {
    var xp = 0;
    try {
      var xpEl = document.querySelector(".xp-pill, #homeXpVal, #fbHomeXpPill");
      if (xpEl) {
        var m = String(xpEl.textContent || "").match(/\d+/);
        if (m) xp = parseInt(m[0], 10) || 0;
      }
      if (!xp) {
        var lsXp = parseInt(localStorage.getItem("fb_xp") || localStorage.getItem("userXP") || "0", 10);
        if (lsXp > 0) xp = lsXp;
      }
    } catch (e) {}

    var clsKey = getActiveClassKey();
    var streak = 0;
    var bestStreak = 0;
    var streakHistory = {};
    try {
      var rawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
      var skey = clsKey === "10" ? "fb_study_streak_v1__c10" : "fb_study_streak_v1";
      var st = JSON.parse(rawGet(skey) || "{}");
      if (st && typeof st.streak === "number") streak = st.streak;
      if (st && typeof st.bestStreak === "number") bestStreak = st.bestStreak;
      if (st && st.history && typeof st.history === "object") streakHistory = st.history;
      if (streak > bestStreak) bestStreak = streak;
    } catch (e) {}

    var solved = 0;
    var acc = "0%";
    try {
      var ss = JSON.parse(localStorage.getItem("studentStats") || "null");
      if (ss && typeof ss === "object") {
        var sc = Number(ss.correct) || 0;
        var sw = Number(ss.wrong) || 0;
        var sk = Number(ss.skipped) || 0;
        var sv = sc + sw;
        var tot = sv + sk;
        if (sv > 0 || tot > 0) {
          solved = sv;
          acc = (tot > 0 ? Math.round((sc / tot) * 100) : 0) + "%";
        }
      }
      if (!solved) {
        var sEl = document.getElementById("perfSolved");
        var aEl = document.getElementById("perfAccuracy");
        if (sEl && sEl.textContent) solved = parseInt(sEl.textContent, 10) || 0;
        if (aEl && aEl.textContent && solved > 0) acc = aEl.textContent.trim();
      }
      if (!solved) {
        var perf = JSON.parse(localStorage.getItem("quizPerf") || localStorage.getItem("performance") || "{}");
        if (perf && perf.solved) solved = parseInt(perf.solved, 10) || 0;
        if (perf && perf.solved > 0 && typeof perf.correct === "number") {
          acc = Math.round((perf.correct / perf.solved) * 100) + "%";
        }
      }
    } catch (e) {}

    var level = 1;
    try {
      var lbLvl = parseInt(window.fbLeaderboardLevel || localStorage.getItem("fb_leaderboard_level_v1") || "1", 10);
      if (lbLvl >= 1) level = lbLvl;
    } catch (e) {}
    return { xp: xp, level: level, streak: streak, bestStreak: bestStreak, streakHistory: streakHistory, solved: solved, acc: acc };
  }

  function injectStyles() {
    if (document.getElementById("fbProfilePageStyles")) return;
    var css = [
      /* Always hide old Edit Profile card inside 3-line side drawer */
      '#sideDrawer .card:has(#drawerStudentName), #sideDrawer .card:has(button[onclick*="saveProfileFromDrawer"]) { display: none !important; }',
      /* Top-right Profile Icon in Row 1 (opposite Focus Board) */
      ".fb-hdr-top { display:flex !important; align-items:center !important; justify-content:space-between !important; }",
      ".fb-hdr-right-actions { display:inline-flex !important; align-items:center !important; gap:8px !important; flex-shrink:0 !important; margin-left:auto !important; }",
      ".fb-hdr-refresh-btn { width:34px; height:34px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; background:rgba(30,41,59,0.78); border:1px solid rgba(148,163,184,0.28); color:#e2e8f0; cursor:pointer; padding:0; flex-shrink:0; transition:transform 0.45s ease, background 0.2s ease, border-color 0.2s ease; }",
      ".fb-hdr-refresh-btn:active { transform:scale(0.92); background:rgba(59,130,246,0.28); border-color:rgba(96,165,250,0.6); }",
      ".fb-hdr-refresh-btn.spinning svg { animation:fbHdrRefreshSpin 0.65s linear infinite; }",
      "@keyframes fbHdrRefreshSpin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }",
      ".fb-refresh-toast { position:fixed; top:18px; left:50%; transform:translateX(-50%); z-index:100050; background:rgba(15,23,42,0.96); color:#f8fafc; border:1px solid rgba(96,165,250,0.45); border-radius:999px; padding:8px 16px; font-size:12.5px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.45); pointer-events:none; }",
      ".fb-hdr-prof-btn { margin-left:auto !important; width:38px; height:38px; min-width:38px; border-radius:50%; padding:0; border:2px solid rgba(129,140,248,0.85); background:#1e293b; cursor:pointer; overflow:hidden; display:inline-flex; align-items:center; justify-content:center; box-shadow:0 2px 10px rgba(79,70,229,0.35); flex-shrink:0; }",
      ".fb-hdr-prof-btn svg { width:100%; height:100%; display:block; }",
      ".fb-hdr-prof-btn:active { transform:scale(0.93); }",

      /* Fullscreen My Profile overlay */
      ".fb-prof-screen { position:fixed; inset:0; z-index:99900; background:#0b1120; color:#f8fafc; overflow-y:auto; -webkit-overflow-scrolling:touch; display:none; flex-direction:column; }",
      ".fb-prof-screen.open { display:flex; }",
      "body.light-mode .fb-prof-screen { background:#f8fafc; color:#0f172a; }",

      /* Motion-Style Daily Goal, Streak, Week Effort & Milestones */,
      ".fb-mot-card{width:100%;max-width:440px;box-sizing:border-box;background:rgba(17,24,39,0.92);border:1px solid rgba(148,163,184,0.2);border-radius:18px;padding:15px 15px 14px;margin:0 0 12px;text-align:left;box-shadow:0 8px 24px rgba(0,0,0,0.25);}",
      "body.light-mode .fb-mot-card{background:#ffffff;border-color:#e2e8f0;box-shadow:0 6px 18px rgba(15,23,42,0.06);}",
      ".fb-mot-goal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;}",
      ".fb-mot-goal-lbl{font-size:11.5px;font-weight:700;color:#94a3b8;margin-bottom:2px;}",
      "body.light-mode .fb-mot-goal-lbl{color:#64748b;}",
      ".fb-mot-goal-big{font-size:21px;font-weight:900;color:#f8fafc;line-height:1.1;}",
      "body.light-mode .fb-mot-goal-big{color:#0f172a;}",
      ".fb-mot-edit-btn{border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.7);color:#e2e8f0;border-radius:9px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;}",
      "body.light-mode .fb-mot-edit-btn{background:#f1f5f9;border-color:#cbd5e1;color:#334155;}",
      ".fb-mot-seg-row{display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:700;color:#94a3b8;margin:4px 0 6px;}",
      ".fb-mot-segs{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:9px;}",
      ".fb-mot-seg{height:7px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;}",
      ".fb-mot-seg-fill{height:100%;background:linear-gradient(90deg,#f59e0b,#f97316);border-radius:999px;}",
      ".fb-mot-pts{font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:8px;}",
      "body.light-mode .fb-mot-pts{color:#334155;}",
      ".fb-mot-nudge{font-size:11.5px;color:#fda4af;background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.24);border-radius:10px;padding:7px 10px;font-weight:600;}",
      "body.light-mode .fb-mot-nudge{color:#be123c;background:#fff1f2;border-color:#fecdd3;}",
      ".fb-mot-nudge.done{color:#86efac;background:rgba(34,197,94,0.14);border-color:rgba(34,197,94,0.3);}",
      "body.light-mode .fb-mot-nudge.done{color:#15803d;background:#ecfdf5;border-color:#a7f3d0;}",
      ".fb-mot-st-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px dashed rgba(148,163,184,0.24);margin-bottom:12px;}",
      ".fb-mot-st-left{display:flex;align-items:center;gap:10px;}",
      ".fb-mot-flame{width:42px;height:42px;border-radius:14px;background:rgba(249,115,22,0.18);border:1px solid rgba(251,146,60,0.4);display:flex;align-items:center;justify-content:center;font-size:23px;flex-shrink:0;}",
      ".fb-mot-st-num{font-size:19px;font-weight:900;color:#fb923c;line-height:1.15;}",
      ".fb-mot-st-sub{font-size:11.5px;color:#94a3b8;font-weight:600;}",
      ".fb-mot-best-pill{font-size:11px;font-weight:800;color:#fcd34d;background:rgba(245,158,11,0.16);border:1px solid rgba(251,191,36,0.35);padding:5px 9px;border-radius:999px;white-space:nowrap;}",
      "body.light-mode .fb-mot-best-pill{color:#b45309;background:#fef3c7;border-color:#fcd34d;}",
      ".fb-mot-wk-title{font-size:11.5px;font-weight:800;color:#cbd5e1;margin-bottom:8px;}",
      "body.light-mode .fb-mot-wk-title{color:#334155;}",
      ".fb-mot-wk-row{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding-bottom:12px;border-bottom:1px dashed rgba(148,163,184,0.24);margin-bottom:12px;}",
      ".fb-mot-day{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10.5px;font-weight:700;color:#94a3b8;}",
      ".fb-mot-day-dot{width:30px;height:30px;border-radius:50%;border:1.8px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.5);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:transparent;}",
      "body.light-mode .fb-mot-day-dot{background:#f8fafc;border-color:#cbd5e1;}",
      ".fb-mot-day.done .fb-mot-day-dot{background:#16a34a;border-color:#4ade80;color:#ffffff;box-shadow:0 0 10px rgba(34,197,94,0.35);}",
      ".fb-mot-day.today .fb-mot-day-dot{border-color:#fb923c;box-shadow:0 0 0 2px rgba(251,146,60,0.28);}",
      ".fb-mot-day.today{color:#fb923c;}",
      ".fb-mot-ms-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}",
      ".fb-mot-ms-title{font-size:12.5px;font-weight:800;color:#f8fafc;}",
      "body.light-mode .fb-mot-ms-title{color:#0f172a;}",
      ".fb-mot-ms-count{font-size:11.5px;font-weight:800;color:#38bdf8;}",
      ".fb-mot-ms-track{height:9px;border-radius:999px;background:rgba(148,163,184,0.22);overflow:hidden;margin:6px 0 6px;}",
      ".fb-mot-ms-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#f97316,#eab308);transition:width .35s ease;}",
      ".fb-mot-ms-ends{display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:800;color:#cbd5e1;margin-bottom:9px;}",
      "body.light-mode .fb-mot-ms-ends{color:#475569;}",
      ".fb-mot-ms-btn{width:100%;border:1px solid rgba(251,146,60,0.42);background:rgba(249,115,22,0.14);color:#fdba74;border-radius:12px;padding:9px 12px;font-size:12.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;}",
      "body.light-mode .fb-mot-ms-btn{background:#fff7ed;border-color:#fdba74;color:#c2410c;}",
      ".fb-mot-ms-btn:active{transform:scale(0.98);}",
      /* Milestones Modal */,
      ".fb-ms-backdrop{position:fixed;inset:0;z-index:100120;background:rgba(2,6,23,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;}",
      ".fb-ms-sheet{width:100%;max-width:410px;background:#0f172a;border:1px solid rgba(148,163,184,0.25);border-radius:20px;padding:16px;color:#f8fafc;box-shadow:0 18px 44px rgba(0,0,0,0.55);animation:fbMsPop .2s ease-out;}",
      "body.light-mode .fb-ms-sheet{background:#ffffff;color:#0f172a;border-color:#e2e8f0;}",
      "@keyframes fbMsPop{from{opacity:0;transform:scale(0.93) translateY(8px);}to{opacity:1;transform:scale(1) translateY(0);}}",
      ".fb-ms-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;}",
      ".fb-ms-head h3{margin:0 0 2px;font-size:17px;font-weight:900;}",
      ".fb-ms-head p{margin:0;font-size:12px;color:#94a3b8;}",
      ".fb-ms-close{width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.7);color:#f8fafc;font-size:19px;line-height:1;cursor:pointer;flex-shrink:0;}",
      "body.light-mode .fb-ms-close{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;}",
      ".fb-ms-list{display:flex;flex-direction:column;gap:9px;}",
      ".fb-ms-item{display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:14px;background:rgba(30,41,59,0.55);border:1px solid rgba(148,163,184,0.18);}",
      "body.light-mode .fb-ms-item{background:#f8fafc;border-color:#e2e8f0;}",
      ".fb-ms-item.done{background:rgba(22,163,74,0.14);border-color:rgba(74,222,128,0.45);}",
      "body.light-mode .fb-ms-item.done{background:#ecfdf5;border-color:#86efac;}",
      ".fb-ms-ico{width:40px;height:40px;border-radius:12px;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;}",
      "body.light-mode .fb-ms-ico{background:#ffffff;border:1px solid #e2e8f0;}",
      ".fb-ms-info{flex:1;min-width:0;}",
      ".fb-ms-name-row{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:13.5px;margin-bottom:2px;}",
      ".fb-ms-chip{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;white-space:nowrap;}",
      ".fb-ms-chip.ok{background:#16a34a;color:#fff;}",
      ".fb-ms-chip.lock{background:rgba(148,163,184,0.2);color:#cbd5e1;}",
      "body.light-mode .fb-ms-chip.lock{background:#e2e8f0;color:#475569;}",
      ".fb-ms-sub{font-size:11px;color:#94a3b8;margin-bottom:6px;}",
      ".fb-ms-bar{height:6px;border-radius:999px;background:rgba(148,163,184,0.22);overflow:hidden;}",
      ".fb-ms-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#22c55e);}",
      ".fb-ge-chip{border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.65);color:#e2e8f0;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;}",
      ".fb-ge-chip.active{background:#f97316;border-color:#fdba74;color:#fff;}",
      ".fb-prof-topbar { position:sticky; top:0; z-index:10; display:flex; align-items:center; gap:12px; padding:calc(env(safe-area-inset-top, 0px) + 14px) 16px 14px; background:#0d1323; border-bottom:1px solid rgba(148,163,184,0.18); }",
      "body.light-mode .fb-prof-topbar { background:#ffffff; border-bottom-color:#e2e8f0; }",
      ".fb-prof-back { width:36px; height:36px; border-radius:10px; border:1px solid rgba(148,163,184,0.25); background:rgba(30,41,59,0.8); color:#f8fafc; font-size:20px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }",
      "body.light-mode .fb-prof-back { background:#f1f5f9; border-color:#cbd5e1; color:#0f172a; }",
      ".fb-prof-topbar h2 { margin:0; font-size:18px; font-weight:800; }",

      ".fb-prof-body { padding:22px 16px 36px; max-width:480px; width:100%; margin:0 auto; box-sizing:border-box; }",

      /* Big Avatar + Purple Camera Badge */
      ".fb-prof-av-wrap { position:relative; width:116px; height:116px; margin:0 auto 14px; cursor:pointer; }",
      ".fb-prof-av-circle { width:116px; height:116px; border-radius:50%; overflow:hidden; border:3px solid #6366f1; background:#1e293b; box-shadow:0 8px 24px rgba(0,0,0,0.35); }",
      ".fb-prof-av-circle svg { width:100%; height:100%; display:block; }",
      ".fb-prof-cam-badge { position:absolute; right:2px; bottom:2px; width:36px; height:36px; border-radius:50%; background:linear-gradient(135deg,#6366f1,#4f46e5); color:#ffffff; border:3px solid #0b1120; display:flex; align-items:center; justify-content:center; font-size:16px; box-shadow:0 4px 12px rgba(79,70,229,0.5); }",
      "body.light-mode .fb-prof-cam-badge { border-color:#f8fafc; }",

      ".fb-prof-name { text-align:center; font-size:22px; font-weight:800; margin:0 0 10px; }",
      ".fb-prof-badges { display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:20px; }",
      ".fb-prof-badge { font-size:12px; font-weight:700; padding:6px 12px; border-radius:999px; display:inline-flex; align-items:center; gap:5px; }",
      ".fb-prof-badge.lvl { background:rgba(245,158,11,0.18); color:#fde68a; border:1px solid rgba(245,158,11,0.4); }",
      ".fb-prof-badge.cls { background:rgba(99,102,241,0.18); color:#c7d2fe; border:1px solid rgba(99,102,241,0.4); }",
      "body.light-mode .fb-prof-badge.lvl { background:#fef3c7; color:#92400e; border-color:#fcd34d; }",
      "body.light-mode .fb-prof-badge.cls { background:#e0e7ff; color:#3730a3; border-color:#c7d2fe; }",

      /* 2x2 Stats Grid */
      ".fb-prof-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:20px; }",
      ".fb-prof-stat { background:#111a2e; border:1px solid rgba(148,163,184,0.18); border-radius:16px; padding:14px; }",
      "body.light-mode .fb-prof-stat { background:#ffffff; border-color:#e2e8f0; box-shadow:0 2px 10px rgba(15,23,42,0.04); }",
      ".fb-prof-stat-lbl { font-size:12px; color:#94a3b8; font-weight:600; margin-bottom:6px; }",
      "body.light-mode .fb-prof-stat-lbl { color:#64748b; }",
      ".fb-prof-stat-val { font-size:20px; font-weight:800; display:flex; align-items:center; gap:6px; }",

      /* Personal Details Card */
      ".fb-prof-card { background:#111a2e; border:1px solid rgba(148,163,184,0.18); border-radius:18px; padding:16px; }",
      "body.light-mode .fb-prof-card { background:#ffffff; border-color:#e2e8f0; box-shadow:0 2px 10px rgba(15,23,42,0.04); }",
      ".fb-prof-card-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }",
      ".fb-prof-card-head h3 { margin:0; font-size:15px; font-weight:800; }",
      ".fb-prof-edit-btn { border:none; background:transparent; color:#818cf8; font-size:13px; font-weight:700; cursor:pointer; padding:4px 8px; }",
      "body.light-mode .fb-prof-edit-btn { color:#4f46e5; }",
      ".fb-prof-detail-row { padding:10px 12px; border-radius:12px; background:rgba(30,41,59,0.55); margin-bottom:8px; }",
      "body.light-mode .fb-prof-detail-row { background:#f8fafc; }",
      ".fb-prof-detail-lbl { font-size:11px; color:#94a3b8; font-weight:600; }",
      ".fb-prof-detail-val { font-size:14px; font-weight:700; margin-top:2px; }",
      ".fb-prof-inp { width:100%; box-sizing:border-box; padding:10px 12px; border-radius:10px; border:1px solid rgba(148,163,184,0.3); background:#0f172a; color:#f8fafc; font-size:14px; margin-bottom:10px; }",
      "body.light-mode .fb-prof-inp { background:#ffffff; color:#0f172a; border-color:#cbd5e1; }",
      ".fb-prof-save-btn { width:100%; border:none; border-radius:12px; padding:12px; background:linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; font-size:14px; font-weight:700; cursor:pointer; }",

      /* Avatar Picker Bottom Sheet */
      ".fb-av-backdrop { position:fixed; inset:0; z-index:99980; background:rgba(2,6,23,0.7); backdrop-filter:blur(4px); display:none; align-items:flex-end; justify-content:center; }",
      ".fb-av-backdrop.open { display:flex; }",
      ".fb-av-sheet { width:100%; max-width:480px; background:#0f172a; color:#f8fafc; border-radius:22px 22px 0 0; padding:18px 16px 26px; box-sizing:border-box; border-top:1px solid rgba(148,163,184,0.2); }",
      "body.light-mode .fb-av-sheet { background:#ffffff; color:#0f172a; }",
      ".fb-av-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }",
      ".fb-av-head h3 { margin:0; font-size:16px; font-weight:800; }",
      ".fb-av-close { width:32px; height:32px; border-radius:50%; border:none; background:rgba(148,163,184,0.2); color:inherit; font-size:18px; cursor:pointer; }",
      ".fb-av-tabs { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px; }",
      ".fb-av-tab { border:1px solid rgba(148,163,184,0.3); background:transparent; color:inherit; padding:9px; border-radius:12px; font-size:13px; font-weight:700; cursor:pointer; }",
      ".fb-av-tab.active { background:linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; border-color:transparent; }",
      ".fb-av-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }",
      ".fb-av-item { display:flex; flex-direction:column; align-items:center; gap:5px; padding:8px; border-radius:14px; border:2px solid transparent; background:rgba(30,41,59,0.5); cursor:pointer; }",
      "body.light-mode .fb-av-item { background:#f1f5f9; }",
      ".fb-av-item.selected { border-color:#6366f1; background:rgba(99,102,241,0.18); }",
      ".fb-av-item svg { width:62px; height:62px; border-radius:50%; }",
      ".fb-av-item span { font-size:11px; font-weight:700; }"
    ].join("\n");

    var st = document.createElement("style");
    st.id = "fbProfilePageStyles";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function fbTriggerAppRefresh(refBtn) {
    if (refBtn && refBtn.dataset.busy === "1") return;
    if (refBtn) {
      refBtn.dataset.busy = "1";
      refBtn.classList.add("spinning");
    }
    var oldT = document.getElementById("fbRefreshToast");
    if (oldT && oldT.parentNode) oldT.parentNode.removeChild(oldT);
    var t = document.createElement("div");
    t.id = "fbRefreshToast";
    t.className = "fb-refresh-toast";
    t.textContent = "↻ ऐप रीफ़्रेश हो रहा है...";
    document.body.appendChild(t);

    var doReload = function () {
      try {
        window.location.reload();
      } catch (e) {
        window.location.href = window.location.href;
      }
    };

    try {
      if ("serviceWorker" in navigator && typeof navigator.serviceWorker.getRegistrations === "function") {
        Promise.race([
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            return Promise.all((regs || []).map(function (r) {
              return r && typeof r.update === "function" ? r.update().catch(function () {}) : null;
            }));
          }),
          new Promise(function (res) { setTimeout(res, 900); })
        ]).then(function () {
          setTimeout(doReload, 180);
        }).catch(function () {
          setTimeout(doReload, 180);
        });
        return;
      }
    } catch (e) {}
    setTimeout(doReload, 320);
  }
  window.fbRefreshAppNow = function () {
    fbTriggerAppRefresh(document.getElementById("fbHdrRefreshBtn"));
  };

  function injectHeaderProfileButton() {
    var topRow = document.getElementById("fbHdrTopRow") || document.querySelector(".app-header .header-flex");
    if (!topRow) return;

    var rightWrap = document.getElementById("fbHdrRightActions");
    if (!rightWrap) {
      rightWrap = document.createElement("div");
      rightWrap.id = "fbHdrRightActions";
      rightWrap.className = "fb-hdr-right-actions";
      topRow.appendChild(rightWrap);
    }

    var refBtn = document.getElementById("fbHdrRefreshBtn");
    if (!refBtn) {
      refBtn = document.createElement("button");
      refBtn.id = "fbHdrRefreshBtn";
      refBtn.type = "button";
      refBtn.className = "fb-hdr-refresh-btn";
      refBtn.setAttribute("aria-label", "Refresh App");
      refBtn.setAttribute("title", "ऐप रीफ़्रेश करें");
      refBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>';
      refBtn.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        fbTriggerAppRefresh(refBtn);
      };
      rightWrap.appendChild(refBtn);
    }

    var existing = document.getElementById("fbHdrProfileBtn");
    var av = findAvatar(getSavedAvatarId());
    if (existing) {
      existing.innerHTML = av.svg;
      if (existing.parentNode !== rightWrap) rightWrap.appendChild(existing);
      return;
    }

    var btn = document.createElement("button");
    btn.id = "fbHdrProfileBtn";
    btn.type = "button";
    btn.className = "fb-hdr-prof-btn";
    btn.setAttribute("aria-label", "My Profile");
    btn.innerHTML = av.svg;
    btn.onclick = function () { openProfilePage(); };
    rightWrap.appendChild(btn);
  }

  function hideSideMenuProfileCard() {
    var nameInp = document.getElementById("drawerStudentName");
    if (nameInp) {
      var c1 = nameInp.closest(".card") || nameInp.parentElement;
      if (c1) c1.style.setProperty("display", "none", "important");
    }
    var saveBtn = document.querySelector('#sideDrawer button[onclick*="saveProfileFromDrawer"]');
    if (saveBtn) {
      var c2 = saveBtn.closest(".card") || saveBtn.parentElement;
      if (c2) c2.style.setProperty("display", "none", "important");
    }
  }

  function patchOpenSideMenu() {
    if (typeof window.openSideMenu === "function" && !window.openSideMenu._fbProfPatched) {
      var origOpen = window.openSideMenu;
      var wrapped = function () {
        var res = origOpen.apply(this, arguments);
        hideSideMenuProfileCard();
        setTimeout(hideSideMenuProfileCard, 20);
        return res;
      };
      wrapped._fbProfPatched = true;
      window.openSideMenu = wrapped;
    }
  }

  var editMode = false;
  var currentTab = "boys";

  function ensureProfileScreen() {
    if (document.getElementById("fbProfileScreen")) return;
    var scr = document.createElement("div");
    scr.id = "fbProfileScreen";
    scr.className = "fb-prof-screen";
    scr.innerHTML =
      '<div class="fb-prof-topbar">' +
        '<button type="button" class="fb-prof-back" id="fbProfBackBtn" aria-label="Back">←</button>' +
        '<h2>My Profile</h2>' +
      '</div>' +
      '<div class="fb-prof-body" id="fbProfBody"></div>';
    document.body.appendChild(scr);
    document.getElementById("fbProfBackBtn").onclick = closeProfilePage;

    var bd = document.createElement("div");
    bd.id = "fbAvatarBackdrop";
    bd.className = "fb-av-backdrop";
    bd.onclick = function (e) { if (e.target === bd) closeAvatarPicker(); };
    bd.innerHTML =
      '<div class="fb-av-sheet">' +
        '<div class="fb-av-head">' +
          '<h3>अपना कैरेक्टर चुनें</h3>' +
          '<button type="button" class="fb-av-close" id="fbAvCloseBtn">×</button>' +
        '</div>' +
        '<div class="fb-av-tabs">' +
          '<button type="button" class="fb-av-tab active" id="fbAvTabBoys">👦 लड़के (Boys)</button>' +
          '<button type="button" class="fb-av-tab" id="fbAvTabGirls">👧 लड़कियाँ (Girls)</button>' +
        '</div>' +
        '<div class="fb-av-grid" id="fbAvGrid"></div>' +
      '</div>';
    document.body.appendChild(bd);

    document.getElementById("fbAvCloseBtn").onclick = closeAvatarPicker;
    document.getElementById("fbAvTabBoys").onclick = function () { currentTab = "boys"; renderAvatarGrid(); };
    document.getElementById("fbAvTabGirls").onclick = function () { currentTab = "girls"; renderAvatarGrid(); };
  }

  function renderAvatarGrid() {
    var grid = document.getElementById("fbAvGrid");
    if (!grid) return;
    var tabB = document.getElementById("fbAvTabBoys");
    var tabG = document.getElementById("fbAvTabGirls");
    if (tabB) tabB.classList.toggle("active", currentTab === "boys");
    if (tabG) tabG.classList.toggle("active", currentTab === "girls");

    var savedId = getSavedAvatarId();
    var list = AVATARS[currentTab] || AVATARS.boys;
    grid.innerHTML = list.map(function (a) {
      return '<button type="button" class="fb-av-item' + (a.id === savedId ? " selected" : "") + '" data-av-id="' + a.id + '">' +
        a.svg +
        '<span>' + a.label + '</span>' +
      '</button>';
    }).join("");

    grid.querySelectorAll("[data-av-id]").forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute("data-av-id");
        try { localStorage.setItem(AVATAR_KEY, id); } catch (e) {}
        injectHeaderProfileButton();
        renderProfileBody();
        closeAvatarPicker();
      };
    });
  }

  function openAvatarPicker() {
    var saved = getSavedAvatarId();
    currentTab = saved.charAt(0) === "g" ? "girls" : "boys";
    renderAvatarGrid();
    var bd = document.getElementById("fbAvatarBackdrop");
    if (bd) bd.classList.add("open");
  }

  function closeAvatarPicker() {
    var bd = document.getElementById("fbAvatarBackdrop");
    if (bd) bd.classList.remove("open");
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderProfileBody() {
    var body = document.getElementById("fbProfBody");
    if (!body) return;
    var prof = getProfileData();
    var stats = getRealStats();
    var av = findAvatar(getSavedAvatarId());

    var detailsHtml = editMode
      ? '<div>' +
          '<div class="fb-prof-detail-lbl" style="margin-bottom:4px;">नाम (Name)</div>' +
          '<input type="text" id="fbProfEditName" class="fb-prof-inp" value="' + escapeHtml(prof.name) + '" placeholder="अपना नाम लिखें" />' +
          '<div class="fb-prof-detail-lbl" style="margin-bottom:4px;">क्लास (Class)</div>' +
          '<select id="fbProfEditCls" class="fb-prof-inp">' +
            '<option value="12th Arts"' + (prof.cls.indexOf("10") === -1 ? " selected" : "") + '>Class 12th Arts</option>' +
            '<option value="10th"' + (prof.cls.indexOf("10") !== -1 ? " selected" : "") + '>Class 10th</option>' +
          '</select>' +
          '<button type="button" class="fb-prof-save-btn" id="fbProfSaveBtn">✓ Save Profile</button>' +
        '</div>'
      : '<div class="fb-prof-detail-row">' +
          '<div class="fb-prof-detail-lbl">नाम (Name)</div>' +
          '<div class="fb-prof-detail-val">' + escapeHtml(prof.name) + '</div>' +
        '</div>' +
        '<div class="fb-prof-detail-row" style="margin-bottom:0;">' +
          '<div class="fb-prof-detail-lbl">क्लास (Class)</div>' +
          '<div class="fb-prof-detail-val">Bihar Board • ' + escapeHtml(prof.cls) + '</div>' +
        '</div>';

    var goalState = getDailyGoalState(stats);
    var weekDays = getWeekDaysData(stats.streakHistory);
    var msBase = Math.max(stats.streak || 0, stats.bestStreak || 0);
    var achievedCount = STREAK_MILESTONES.filter(function (m) { return msBase >= m.days; }).length;
    var legendPct = Math.min(100, Math.round((msBase / 100) * 100));
    var nextMs = null;
    for (var mi = 0; mi < STREAK_MILESTONES.length; mi++) {
      if (msBase < STREAK_MILESTONES[mi].days) { nextMs = STREAK_MILESTONES[mi]; break; }
    }
    var segHtml = [0, 1, 2, 3, 4].map(function (si) {
      var segStart = si * 20;
      var segFill = Math.max(0, Math.min(100, Math.round(((goalState.pct - segStart) / 20) * 100)));
      return '<div class="fb-mot-seg"><div class="fb-mot-seg-fill" style="width:' + segFill + '%;"></div></div>';
    }).join("");
    var weekHtml = weekDays.map(function (wd) {
      return '<div class="fb-mot-day' + (wd.done ? ' done' : '') + (wd.isToday ? ' today' : '') + '">' +
        '<div class="fb-mot-day-dot">' + (wd.done ? '✓' : '') + '</div>' +
        '<span>' + wd.label + '</span>' +
      '</div>';
    }).join("");
    var doneGoal = goalState.doneToday >= goalState.target;
    var goalCardHtml =
      '<div class="fb-mot-card">' +
        '<div class="fb-mot-goal-head">' +
          '<div>' +
            '<div class="fb-mot-goal-lbl">Today&rsquo;s Goal</div>' +
            '<div class="fb-mot-goal-big">' + (goalState.doneToday < 10 ? "0" : "") + goalState.doneToday + '/' + goalState.target + ' Qs</div>' +
          '</div>' +
          '<button type="button" class="fb-mot-edit-btn" id="fbMotEditGoalBtn">✏️ Edit Goal</button>' +
        '</div>' +
        '<div class="fb-mot-seg-row"><span>' + (doneGoal ? 'Completed!' : 'In progress') + '</span><span>' + goalState.pct + '%</span></div>' +
        '<div class="fb-mot-segs">' + segHtml + '</div>' +
        '<div class="fb-mot-pts">⚡ Points Earned Today : <b>' + goalState.xpToday + '</b></div>' +
        '<div class="fb-mot-nudge' + (doneGoal ? ' done' : '') + '">' +
          (doneGoal ? '🎉 शाबाश! आज का टारगेट पूरा हो गया।' : '🎯 स्ट्रीक जारी रखो — आज का टारगेट पूरा करो!') +
        '</div>' +
      '</div>';
    var streakMsCardHtml =
      '<div class="fb-mot-card">' +
        '<div class="fb-mot-st-top">' +
          '<div class="fb-mot-st-left">' +
            '<div class="fb-mot-flame">🔥</div>' +
            '<div>' +
              '<div class="fb-mot-st-num">' + stats.streak + ' Day</div>' +
              '<div class="fb-mot-st-sub">Daily Goal Streak</div>' +
            '</div>' +
          '</div>' +
          '<span class="fb-mot-best-pill">🏆 Best: ' + stats.bestStreak + ' दिन</span>' +
        '</div>' +
        '<div class="fb-mot-wk-title">This Week&rsquo;s Effort</div>' +
        '<div class="fb-mot-wk-row">' + weekHtml + '</div>' +
        '<div class="fb-mot-ms-head">' +
          '<span class="fb-mot-ms-title">🏅 Streak Milestones Achieved</span>' +
          '<span class="fb-mot-ms-count">' + achievedCount + '/4</span>' +
        '</div>' +
        '<div class="fb-mot-ms-track"><div class="fb-mot-ms-fill" style="width:' + legendPct + '%;"></div></div>' +
        '<div class="fb-mot-ms-ends">' +
          '<span>' + msBase + ' Days</span>' +
          '<span>' + (nextMs ? ('अगला: ' + nextMs.name + ' (' + nextMs.days + 'd)') : '👑 Legend!') + '</span>' +
        '</div>' +
        '<button type="button" class="fb-mot-ms-btn" id="fbMotViewMsBtn">View Milestones →</button>' +
      '</div>';

    body.innerHTML =
      '<div class="fb-prof-av-wrap" id="fbProfAvPick">' +
        '<div class="fb-prof-av-circle">' + av.svg + '</div>' +
        '<div class="fb-prof-cam-badge" title="कैरेक्टर बदलें">📷</div>' +
      '</div>' +
      '<h1 class="fb-prof-name">' + escapeHtml(prof.name) + '</h1>' +
      '<div class="fb-prof-badges">' +
        '<span class="fb-prof-badge lvl">🏅 Level ' + stats.level + '</span>' +
        '<span class="fb-prof-badge cls">✅ ' + escapeHtml(prof.cls) + '</span>' +
      '</div>' +
      '<div class="fb-prof-grid">' +
        '<div class="fb-prof-stat">' +
          '<div class="fb-prof-stat-lbl">Total XP</div>' +
          '<div class="fb-prof-stat-val">⚡ ' + stats.xp + '</div>' +
        '</div>' +
        '<div class="fb-prof-stat">' +
          '<div class="fb-prof-stat-lbl">Current Streak</div>' +
          '<div class="fb-prof-stat-val">🔥 ' + stats.streak + ' दिन</div>' +
        '</div>' +
        '<div class="fb-prof-stat">' +
          '<div class="fb-prof-stat-lbl">Questions Solved</div>' +
          '<div class="fb-prof-stat-val">📝 ' + stats.solved + '</div>' +
        '</div>' +
        '<div class="fb-prof-stat">' +
          '<div class="fb-prof-stat-lbl">Accuracy</div>' +
          '<div class="fb-prof-stat-val">🎯 ' + escapeHtml(stats.acc) + '</div>' +
        '</div>' +
      '</div>' +
      goalCardHtml +
      streakMsCardHtml +
      '<div class="fb-prof-card" id="fbProfCard">' +
        '<div class="fb-prof-card-head">' +
          '<h3>Personal Details</h3>' +
          '<button type="button" class="fb-prof-edit-btn" id="fbProfEditToggle">' + (editMode ? "Cancel" : "✏️ Edit") + '</button>' +
        '</div>' +
        detailsHtml +
      '</div>';

    document.getElementById("fbProfAvPick").onclick = openAvatarPicker;
    var editGoalBtn = document.getElementById("fbMotEditGoalBtn");
    if (editGoalBtn) editGoalBtn.onclick = function () { openEditGoalPrompt(stats); };
    var viewMsBtn = document.getElementById("fbMotViewMsBtn");
    if (viewMsBtn) viewMsBtn.onclick = function () { openMilestonesModal(stats.streak, stats.bestStreak); };

    document.getElementById("fbProfEditToggle").onclick = function () {
      editMode = !editMode;
      renderProfileBody();
    };
    var saveBtn = document.getElementById("fbProfSaveBtn");
    if (saveBtn) {
      saveBtn.onclick = function () {
        var newName = (document.getElementById("fbProfEditName").value || "").trim();
        var newCls = (document.getElementById("fbProfEditCls").value || "12th Arts").trim();
        if (!newName) return;
        try {
          var prev = JSON.parse(localStorage.getItem("studentProfile") || "{}");
          prev.name = newName;
          prev.cls = newCls;
          localStorage.setItem("studentProfile", JSON.stringify(prev));
          var disp = document.getElementById("profileDisplay");
          if (disp) disp.textContent = newName + " (" + newCls + ")";
          if (typeof window.fbSyncPushClassTag === "function") window.fbSyncPushClassTag(true);
          window.dispatchEvent(new StorageEvent("storage", { key: "studentProfile" }));
        } catch (e) {}
        editMode = false;
        renderProfileBody();
      };
    }
  }

  function openProfilePage() {
    ensureProfileScreen();
    editMode = false;
    renderProfileBody();
    var scr = document.getElementById("fbProfileScreen");
    if (scr) scr.classList.add("open");
  }

  function closeProfilePage() {
    var scr = document.getElementById("fbProfileScreen");
    if (scr) scr.classList.remove("open");
  }

  function init() {
    injectStyles();
    injectHeaderProfileButton();
    hideSideMenuProfileCard();
    patchOpenSideMenu();
    setTimeout(function () {
      injectHeaderProfileButton();
      hideSideMenuProfileCard();
      patchOpenSideMenu();
    }, 250);
    setTimeout(function () {
      hideSideMenuProfileCard();
      patchOpenSideMenu();
    }, 800);
    syncDailyGoalInBackground();
    setTimeout(syncDailyGoalInBackground, 1500);
    if (!window.__fbDailyGoalSyncTimer) {
      window.__fbDailyGoalSyncTimer = setInterval(syncDailyGoalInBackground, 5000);
      document.addEventListener("visibilitychange", syncDailyGoalInBackground);
      window.addEventListener("pagehide", syncDailyGoalInBackground);
      window.addEventListener("beforeunload", syncDailyGoalInBackground);
    }
    window.fbOpenProfilePage = openProfilePage;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
