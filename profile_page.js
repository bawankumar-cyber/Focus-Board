/* Focus Board — PW-Style My Profile & 20 New Professional SVG Avatars (profile_page.js v36)
 * - 10 Boys + 10 Girls brand new, lightweight, crisp SVG avatars (ZERO heavy base64)
 * - Auto-syncs Questions Solved (solved/correct/wrong/skipped) & Accuracy (acc) to Firebase every 15s
 * - Keeps ALL features: 1Y-10Y Themes, 10Y Mythic King Crown & Smoke, Today's Goal, Streak, QR/Scan, Privacy Guard
 * - Works seamlessly in both Dark Mode and Light Mode
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var AVATAR_KEY = "fb_profile_avatar_v1";

  /* Helper: Clean, Modern, Professional Illustrated SVG Avatar Generator */
  function makeProAvatar(id, bg1, bg2, skin, hair, outfit, accent, opts) {
    opts = opts || {};
    var isGirl = !!opts.girl;
    var glasses = !!opts.glasses;
    var headband = !!opts.headband;
    var cap = !!opts.cap;
    var hijab = !!opts.hijab;
    var bun = !!opts.bun;
    var crown = !!opts.crown;
    var collar = !!opts.collar;
    var flower = !!opts.flower;
    var earbuds = !!opts.earbuds;

    var gid = "avG_" + id;
    var hairBack = "";
    if (hijab) {
      hairBack = '<path d="M18 52c0-22 14-35 32-35s32 13 32 35c0 24-9 40-32 40S18 76 18 52z" fill="' + accent + '"/>' +
                 '<path d="M22 50c0-18 12-28 28-28s28 10 28 28c0 16-6 27-28 27S22 66 22 50z" fill="' + hair + '" opacity="0.25"/>';
    } else if (isGirl) {
      hairBack = (bun ? '<circle cx="50" cy="16" r="11" fill="' + hair + '"/>' : '') +
                 '<path d="M20 48c0-21 13-32 30-32s30 11 30 32c0 18-5 32-11 40H31c-6-8-11-22-11-40z" fill="' + hair + '"/>';
    } else {
      hairBack = '<path d="M25 46c0-17 11-28 25-28s25 11 25 28v8H25v-8z" fill="' + hair + '"/>';
    }

    var body = '<path d="M14 100c2-21 15-31 36-31s34 10 36 31H14z" fill="' + outfit + '"/>';
    if (collar) {
      body += '<path d="M36 69l14 15 14-15" fill="#ffffff" fill-opacity="0.9"/>' +
              '<path d="M47 76h6l2 14h-10l2-14z" fill="' + accent + '"/>';
    } else {
      body += '<path d="M38 70c4 7 20 7 24 0" fill="none" stroke="' + accent + '" stroke-width="3" stroke-linecap="round"/>';
    }

    var neck = '<rect x="43" y="60" width="14" height="14" rx="6" fill="' + skin + '"/>';
    var ears = hijab ? '' :
      '<circle cx="29" cy="51" r="4.5" fill="' + skin + '"/><circle cx="71" cy="51" r="4.5" fill="' + skin + '"/>';
    var face = '<ellipse cx="50" cy="50" rx="20" ry="22" fill="' + skin + '"/>';

    var hairFront = "";
    if (!hijab) {
      if (isGirl) {
        hairFront = '<path d="M28 44c2-15 12-23 22-23s20 8 22 23c-7-8-15-11-22-11s-15 3-22 11z" fill="' + hair + '"/>';
      } else {
        hairFront = '<path d="M29 44c1-16 11-25 22-25 12 0 21 9 20 25-4-8-11-12-20-12s-17 4-22 12z" fill="' + hair + '"/>';
      }
    }

    var brows = '<path d="M37 42q5-3 9 0" fill="none" stroke="' + hair + '" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M54 42q5-3 9 0" fill="none" stroke="' + hair + '" stroke-width="2" stroke-linecap="round"/>';
    var eyes = '<circle cx="42" cy="49" r="2.7" fill="#0f172a"/><circle cx="58" cy="49" r="2.7" fill="#0f172a"/>' +
               '<circle cx="43" cy="48" r="1" fill="#ffffff"/><circle cx="59" cy="48" r="1" fill="#ffffff"/>';
    var blush = '<ellipse cx="36" cy="56" rx="4" ry="2" fill="#fb7185" opacity="0.35"/>' +
                '<ellipse cx="64" cy="56" rx="4" ry="2" fill="#fb7185" opacity="0.35"/>';
    var smile = '<path d="M43 59c3 4.2 11 4.2 14 0" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>';

    var acc = "";
    if (glasses) {
      acc += '<g fill="rgba(255,255,255,0.16)" stroke="' + accent + '" stroke-width="2.3">' +
             '<rect x="33" y="43" width="14" height="10" rx="3.5"/>' +
             '<rect x="53" y="43" width="14" height="10" rx="3.5"/>' +
             '<line x1="47" y1="48" x2="53" y2="48"/></g>';
    }
    if (headband) {
      acc += '<rect x="27" y="33" width="46" height="7" rx="3.5" fill="' + accent + '"/>';
    }
    if (cap) {
      acc += '<path d="M26 37c0-15 11-23 24-23s24 8 24 23H26z" fill="' + accent + '"/>' +
             '<path d="M24 37h52c2 0 4 1.5 4 3.5S78 44 76 44H24c-2 0-4-1.5-4-3.5S22 37 24 37z" fill="' + accent + '" opacity="0.88"/>';
    }
    if (crown) {
      acc += '<path d="M34 26l4-10 12 7 12-7 4 10H34z" fill="#facc15" stroke="#fef08a" stroke-width="1.2" stroke-linejoin="round"/>';
    }
    if (flower) {
      acc += '<circle cx="70" cy="30" r="6" fill="#fb7185"/><circle cx="70" cy="30" r="2.5" fill="#fef08a"/>';
    }
    if (earbuds) {
      acc += '<rect x="27" y="51" width="3.5" height="9" rx="1.7" fill="#ffffff"/>' +
             '<rect x="69.5" y="51" width="3.5" height="9" rx="1.7" fill="#ffffff"/>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="fb-av-img">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/><stop offset="100%" stop-color="' + bg2 + '"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#' + gid + ')"/>' +
      hairBack + body + neck + ears + face + hairFront + brows + eyes + blush + smile + acc +
      '</svg>';
  }

  /* Focus Board — 20 Brand New Professional Student Avatars (10 Boys + 10 Girls) */
  var AVATARS = {
    boys: [
      { id: "b1", label: "स्कॉलर हुडी", svg: makeProAvatar("b1", "#3b82f6", "#1e3a8a", "#f2c19d", "#2c1a0f", "#1e293b", "#60a5fa", { earbuds: true }) },
      { id: "b2", label: "हेडबैंड हीरो", svg: makeProAvatar("b2", "#0ea5e9", "#0c4a6e", "#f4c29f", "#3b2314", "#f8fafc", "#0284c7", { headband: true }) },
      { id: "b3", label: "कैप म्यूज़िक", svg: makeProAvatar("b3", "#8b5cf6", "#4c1d95", "#e8b48a", "#1f2937", "#0f172a", "#a78bfa", { cap: true, earbuds: true }) },
      { id: "b4", label: "टॉपर नोट्स", svg: makeProAvatar("b4", "#6366f1", "#312e81", "#f3c7a2", "#27170e", "#1e1b4b", "#fbbf24", { glasses: true, collar: true }) },
      { id: "b5", label: "बीनी कूल", svg: makeProAvatar("b5", "#f97316", "#7c2d12", "#f1c27d", "#1e1b18", "#0f172a", "#fdba74", { headband: true }) },
      { id: "b6", label: "स्पोर्टी विंक", svg: makeProAvatar("b6", "#10b981", "#064e3b", "#efc099", "#2c1a0f", "#065f46", "#34d399", { cap: true }) },
      { id: "b7", label: "ईयरबड स्टाइल", svg: makeProAvatar("b7", "#06b6d4", "#155e75", "#f4c29f", "#111827", "#334155", "#22d3ee", { earbuds: true }) },
      { id: "b8", label: "ब्लेज़र टॉपर", svg: makeProAvatar("b8", "#f59e0b", "#78350f", "#f2c19d", "#1f2937", "#0f172a", "#facc15", { collar: true, crown: true }) },
      { id: "b9", label: "क्लासिक कुर्ता", svg: makeProAvatar("b9", "#14b8a6", "#115e59", "#e8b48a", "#2c1a0f", "#fef3c7", "#f59e0b", { collar: true }) },
      { id: "b10", label: "टेक स्कॉलर", svg: makeProAvatar("b10", "#ec4899", "#831843", "#f3c7a2", "#1e293b", "#1e1b4b", "#38bdf8", { glasses: true, earbuds: true }) }
    ],
    girls: [
      { id: "g1", label: "चोटी स्कॉलर", svg: makeProAvatar("g1", "#ec4899", "#831843", "#f6c9a9", "#2c1a12", "#fce7f3", "#f472b6", { girl: true }) },
      { id: "g2", label: "पोनीटेल", svg: makeProAvatar("g2", "#8b5cf6", "#4c1d95", "#f2c19d", "#1e1b18", "#e0e7ff", "#a78bfa", { girl: true, bun: true }) },
      { id: "g3", label: "हिजाब स्टाइल", svg: makeProAvatar("g3", "#0ea5e9", "#0c4a6e", "#f4c4a2", "#1f2937", "#0f172a", "#38bdf8", { girl: true, hijab: true }) },
      { id: "g4", label: "आर्टिस्ट गर्ल", svg: makeProAvatar("g4", "#f97316", "#7c2d12", "#f5c6a5", "#27170e", "#ffedd5", "#fb923c", { girl: true, glasses: true }) },
      { id: "g5", label: "बन्स स्टाइल", svg: makeProAvatar("g5", "#14b8a6", "#134e4a", "#f0ba94", "#111827", "#ccfbf1", "#2dd4bf", { girl: true, bun: true, flower: true }) },
      { id: "g6", label: "ब्लेज़र स्कॉलर", svg: makeProAvatar("g6", "#6366f1", "#312e81", "#f6c9a9", "#2c1a12", "#1e293b", "#facc15", { girl: true, collar: true, glasses: true }) },
      { id: "g7", label: "बन स्टाइल", svg: makeProAvatar("g7", "#f59e0b", "#78350f", "#f2c19d", "#1e1b18", "#fef3c7", "#f59e0b", { girl: true, bun: true }) },
      { id: "g8", label: "दुपट्टा", svg: makeProAvatar("g8", "#10b981", "#064e3b", "#f4c4a2", "#2c1a12", "#ecfdf5", "#34d399", { girl: true, hijab: true }) },
      { id: "g9", label: "ट्रेडिशनल", svg: makeProAvatar("g9", "#f43f5e", "#881337", "#f5c6a5", "#1f2937", "#fff1f2", "#facc15", { girl: true, crown: true }) },
      { id: "g10", label: "फ़्लावर", svg: makeProAvatar("g10", "#a855f7", "#581c87", "#f6c9a9", "#27170e", "#faf5ff", "#fb7185", { girl: true, flower: true }) }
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
  window.fbGetMyAvatarId = getSavedAvatarId;
  window.fbGetAvatarHtml = function (id) {
    var av = findAvatar(id || getSavedAvatarId());
    return av ? av.svg : "";
  };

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

  /* AUTO-SYNC: Har 15 second mein Questions Solved & Accuracy Firebase par update */
  var _fbLastPublicSyncAt = 0;
  function syncDailyGoalInBackground() {
    try {
      var stats = getRealStats();
      getDailyGoalState(stats);
      var now = Date.now();
      if (now - _fbLastPublicSyncAt > 15000 && (stats.solved > 0 || stats.xp > 0)) {
        _fbLastPublicSyncAt = now;
        var prof = getProfileData();
        syncPublicQrProfile(getPublicStudentId(prof.cls), prof, stats);
      }
    } catch (e) {}
  }

  var STREAK_MILESTONES = [
    { id: "week", name: "Week Warrior", hindi: "साप्ताहिक योद्धा", days: 7, icon: "🥉", desc: "लगातार 7 दिन पढ़ाई" },
    { id: "fortnight", name: "Fortnight Fighter", hindi: "पखवाड़ा फाइटर", days: 15, icon: "🥈", desc: "लगातार 15 दिन पढ़ाई" },
    { id: "monthly", name: "Monthly Master", hindi: "मंथली मास्टर", days: 30, icon: "🥇", desc: "लगातार 30 दिन पढ़ाई" },
    { id: "legend", name: "Legend", hindi: "लेजेंड", days: 100, icon: "👑", desc: "लगातार 100 दिन पढ़ाई" },
    { id: "y1", name: "1 Year Veteran", hindi: "1 साल", days: 365, icon: "🔥", desc: "लगातार 365 दिन पढ़ाई" },
    { id: "y2", name: "2 Years Veteran", hindi: "2 साल", days: 730, icon: "💜", desc: "लगातार 730 दिन पढ़ाई" },
    { id: "y3", name: "3 Years Veteran", hindi: "3 साल", days: 1095, icon: "💚", desc: "लगातार 1095 दिन पढ़ाई" },
    { id: "y4", name: "4 Years Veteran", hindi: "4 साल", days: 1460, icon: "💙", desc: "लगातार 1460 दिन पढ़ाई" },
    { id: "y5", name: "5 Years Veteran", hindi: "5 साल", days: 1825, icon: "🌸", desc: "लगातार 1825 दिन पढ़ाई" },
    { id: "y6", name: "6 Years Veteran", hindi: "6 साल", days: 2190, icon: "🧡", desc: "लगातार 2190 दिन पढ़ाई" },
    { id: "y7", name: "7 Years Veteran", hindi: "7 साल", days: 2555, icon: "❄️", desc: "लगातार 2555 दिन पढ़ाई" },
    { id: "y8", name: "8 Years Veteran", hindi: "8 साल", days: 2920, icon: "💗", desc: "लगातार 2920 दिन पढ़ाई" },
    { id: "y9", name: "9 Years Veteran", hindi: "9 साल", days: 3285, icon: "✨", desc: "लगातार 3285 दिन पढ़ाई" },
    { id: "y10", name: "10 Years Mythic King", hindi: "10 साल राजा", days: 3650, icon: "👑", desc: "लगातार 3650 दिन पढ़ाई" }
  ];

  function getWeekDaysData(history) {
    var now = new Date();
    var dayIdx = (now.getDay() + 6) % 7;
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
        var lsXp = parseInt(localStorage.getItem("fb_xp") || localStorage.getItem("userXP") || localStorage.getItem("studentXP") || "0", 10);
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
    function _applyRawStats(obj) {
      if (!obj || typeof obj !== "object") return false;
      var sc = Number(obj.correct) || 0;
      var sw = Number(obj.wrong) || 0;
      var sk = Number(obj.skipped) || 0;
      var sv = sc + sw;
      var tot = sv + sk;
      if (sv > 0 || tot > 0) {
        solved = sv;
        acc = (tot > 0 ? Math.round((sc / tot) * 100) : 0) + "%";
        return true;
      }
      return false;
    }
    try {
      var rawRead = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : (typeof window.fbRawGetItem === "function" ? window.fbRawGetItem : localStorage.getItem.bind(localStorage));
      var ss = JSON.parse(localStorage.getItem("studentStats") || "null");
      if (!_applyRawStats(ss)) {
        var rawClsKey = clsKey === "10" ? "studentStats__c10" : "studentStats";
        var ssRaw = JSON.parse(rawRead(rawClsKey) || "null");
        if (!_applyRawStats(ssRaw) && typeof window.getStats === "function") {
          _applyRawStats(window.getStats());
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
      if (!solved) {
        var altKey = clsKey === "10" ? "fb_student_stats_v1__c10" : "fb_student_stats_v1";
        _applyRawStats(JSON.parse(rawRead(altKey) || "null"));
      }
    } catch (e) {}

    var level = 1;
    try {
      var lbLvl = parseInt(window.fbLeaderboardLevel || localStorage.getItem("fb_leaderboard_level_v1") || "1", 10);
      if (lbLvl >= 1) level = lbLvl;
    } catch (e) {}
    if (solved > 0) {
      try {
        var rawRead2 = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
        var rawWrite2 = window.__fbOrigLsSet ? window.__fbOrigLsSet.bind(localStorage) : localStorage.setItem.bind(localStorage);
        var liveObj = JSON.parse(localStorage.getItem("studentStats") || rawRead2(clsKey === "10" ? "studentStats__c10" : "studentStats") || "null");
        if (liveObj && ((Number(liveObj.correct) || 0) + (Number(liveObj.wrong) || 0)) > 0) {
          rawWrite2(clsKey === "10" ? "fb_student_stats_v1__c10" : "fb_student_stats_v1", JSON.stringify(liveObj));
        }
      } catch (e) {}
    }
    return { xp: xp, level: level, streak: streak, bestStreak: bestStreak, streakHistory: streakHistory, solved: solved, acc: acc };
  }

  function injectStyles() {
    if (document.getElementById("fbProfilePageStyles")) return;
    var css = [
      '#sideDrawer .card:has(#drawerStudentName), #sideDrawer .card:has(button[onclick*="saveProfileFromDrawer"]) { display: none !important; }',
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
      ".fb-prof-screen { position:fixed; inset:0; z-index:99900; background:#070b14 !important; color:#f8fafc; overflow-y:auto; -webkit-overflow-scrolling:touch; display:none; flex-direction:column; }",
      ".fb-prof-screen.open { display:flex; }",
      "body.light-mode .fb-prof-screen { background:#f1f5f9 !important; color:#0f172a; }",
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
      ".fb-ms-backdrop{position:fixed;inset:0;z-index:100120;background:rgba(2,6,23,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;-webkit-overflow-scrolling:touch;}",
      ".fb-ms-sheet{width:100%;max-width:410px;max-height:82vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;background:#0f172a;border:1px solid rgba(148,163,184,0.25);border-radius:20px;padding:16px;color:#f8fafc;box-shadow:0 18px 44px rgba(0,0,0,0.55);animation:fbMsPop .2s ease-out;}",
      "body.light-mode .fb-ms-sheet{background:#ffffff;color:#0f172a;border-color:#e2e8f0;}",
      "@keyframes fbMsPop{from{opacity:0;transform:scale(0.93) translateY(8px);}to{opacity:1;transform:scale(1) translateY(0);}}",
      ".fb-ms-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;}",
      ".fb-ms-head h3{margin:0 0 2px;font-size:17px;font-weight:900;}",
      ".fb-ms-head p{margin:0;font-size:12px;color:#94a3b8;}",
      ".fb-ms-close{width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.7);color:#f8fafc;font-size:19px;line-height:1;cursor:pointer;flex-shrink:0;}",
      "body.light-mode .fb-ms-close{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;}",
      ".fb-ms-list{display:flex;flex-direction:column;gap:9px;padding-bottom:14px;}",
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
      ".fb-prof-topbar { position:sticky; top:0; z-index:10; display:flex; align-items:center; justify-content:space-between !important; gap:12px; padding:calc(env(safe-area-inset-top, 0px) + 14px) 16px 14px; background:linear-gradient(90deg,#252068 0%,#172554 100%) !important; border-bottom:1px solid rgba(165,180,252,0.16) !important; }",
      "body.light-mode .fb-prof-topbar { background:linear-gradient(90deg,#e0e7ff 0%,#dbeafe 100%) !important; border-bottom-color:#c7d2fe !important; }",
      ".fb-prof-back { width:36px; height:36px; border-radius:10px; border:1px solid rgba(148,163,184,0.25); background:rgba(30,41,59,0.8); color:#f8fafc; font-size:20px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }",
      "body.light-mode .fb-prof-back { background:#f1f5f9; border-color:#cbd5e1; color:#0f172a; }",
      ".fb-prof-topbar h2 { margin:0; font-size:18px; font-weight:800; }",
      ".fb-prof-tb-left { display:flex; align-items:center; gap:10px; min-width:0; }",
      ".fb-prof-tb-right { display:flex; align-items:center; gap:7px; flex-shrink:0; }",
      ".fb-prof-tb-btn { display:inline-flex; align-items:center; gap:5px; padding:7px 11px; border-radius:11px; background:rgba(255,255,255,0.11); border:1px solid rgba(255,255,255,0.22); color:#f8fafc; font-size:11.5px; font-weight:800; cursor:pointer; white-space:nowrap; }",
      ".fb-prof-tb-btn:active { transform:scale(0.95); }",
      ".fb-prof-tb-btn.scan { background:rgba(245,158,11,0.18); border-color:rgba(251,191,36,0.58); color:#fde047; }",
      "body.light-mode .fb-prof-tb-btn { background:#ffffff; border-color:#cbd5e1; color:#1e293b; }",
      "body.light-mode .fb-prof-tb-btn.scan { background:#fef3c7; border-color:#f59e0b; color:#92400e; }",
      ".fb-prof-body { padding:0 0 42px; max-width:480px; width:100%; margin:0 auto; box-sizing:border-box; }",
      ".fb-prof-top-zone { background:linear-gradient(165deg,#252068 0%,#172554 58%,#111c3a 100%); padding:20px 16px 22px; border-radius:0 0 28px 28px; border-bottom:1.5px solid rgba(251,191,36,0.38); box-shadow:0 12px 30px rgba(0,0,0,0.35); margin-bottom:16px; }",
      "body.light-mode .fb-prof-top-zone { background:linear-gradient(165deg,#e0e7ff 0%,#dbeafe 65%,#eff6ff 100%); border-bottom-color:#93c5fd; box-shadow:0 8px 20px rgba(15,23,42,0.08); }",
      ".fb-prof-top-zone .fb-prof-grid { margin-bottom:0 !important; }",
      ".fb-prof-top-zone .fb-prof-stat { background:rgba(255,255,255,0.08) !important; border:1px solid rgba(199,210,254,0.24) !important; backdrop-filter:blur(6px); }",
      ".fb-prof-top-zone .fb-prof-stat-lbl { color:#c7d2fe !important; }",
      ".fb-prof-top-zone .fb-prof-stat-val { color:#ffffff !important; }",
      "body.light-mode .fb-prof-top-zone .fb-prof-stat { background:rgba(255,255,255,0.86) !important; border-color:#bfdbfe !important; }",
      "body.light-mode .fb-prof-top-zone .fb-prof-stat-lbl { color:#475569 !important; }",
      "body.light-mode .fb-prof-top-zone .fb-prof-stat-val { color:#0f172a !important; }",
      ".fb-prof-bot-zone { padding:0 16px; }",
      ".fb-prof-name-row { display:flex; align-items:center; justify-content:center; gap:7px; margin:0 0 10px; }",
      ".fb-prof-name-row .fb-prof-name { margin:0 !important; }",
      ".fb-prof-vtick { display:inline-block; vertical-align:middle; flex-shrink:0; filter:drop-shadow(0 2px 5px rgba(14,165,233,0.45)); }",
      ".fb-qr-box { background:#ffffff; border-radius:16px; padding:14px; display:inline-flex; align-items:center; justify-content:center; margin:12px auto; box-shadow:0 8px 24px rgba(0,0,0,0.28); }",
      ".fb-qr-stats { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:12px 0; text-align:left; }",
      ".fb-qr-st { background:rgba(30,41,59,0.75); border:1px solid rgba(148,163,184,0.22); border-radius:11px; padding:8px 10px; }",
      ".fb-qr-st small { display:block; font-size:10px; color:#94a3b8; font-weight:700; }",
      ".fb-qr-st strong { font-size:14px; color:#f8fafc; font-weight:900; }",
      ".fb-priv-note { font-size:11px; line-height:1.5; color:#86efac; background:rgba(20,83,45,0.28); border:1px solid rgba(74,222,128,0.35); border-radius:11px; padding:8px 10px; margin-top:8px; text-align:left; }",
      ".fb-perm-actions { display:flex; gap:10px; margin-top:14px; }",
      ".fb-perm-btn { flex:1; padding:11px 12px; border-radius:12px; font-size:13px; font-weight:800; cursor:pointer; border:1px solid rgba(148,163,184,0.3); background:rgba(30,41,59,0.85); color:#e2e8f0; }",
      ".fb-perm-btn.allow { background:linear-gradient(135deg,#0ea5e9,#2563eb); border-color:#7dd3fc; color:#ffffff; }",
      ".fb-prof-av-wrap { position:relative; width:116px; height:116px; margin:0 auto 14px; cursor:pointer; }",
      ".fb-prof-av-circle { width:116px; height:116px; border-radius:50%; overflow:hidden; border:3px solid #67d5ff; background:#1e293b; box-shadow:0 0 18px rgba(103,213,255,0.32), 0 8px 24px rgba(0,0,0,0.35); }",
      ".fb-av-img { width:100%; height:100%; display:block; object-fit:cover; border-radius:50%; }",
      ".fb-prof-av-circle svg, .fb-prof-av-circle img { width:100%; height:100%; display:block; object-fit:cover; border-radius:50%; }",
      ".fb-prof-cam-badge { position:absolute; right:2px; bottom:2px; width:36px; height:36px; border-radius:50%; background:linear-gradient(135deg,#6366f1,#4f46e5); color:#ffffff; border:3px solid #0b1120; display:flex; align-items:center; justify-content:center; font-size:16px; box-shadow:0 4px 12px rgba(79,70,229,0.5); z-index:6; }",
      "body.light-mode .fb-prof-cam-badge { border-color:#f8fafc; }",
      ".fb-prof-name { text-align:center; font-size:22px; font-weight:800; margin:0 0 10px; }",
      ".fb-prof-badges { display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:20px; }",
      ".fb-prof-badge { font-size:12px; font-weight:700; padding:6px 12px; border-radius:999px; display:inline-flex; align-items:center; gap:5px; }",
      ".fb-prof-badge.lvl { background:rgba(245,158,11,0.18); color:#fde68a; border:1px solid rgba(245,158,11,0.4); }",
      ".fb-prof-badge.cls { background:rgba(99,102,241,0.18); color:#c7d2fe; border:1px solid rgba(99,102,241,0.4); }",
      "body.light-mode .fb-prof-badge.lvl { background:#fef3c7; color:#92400e; border-color:#fcd34d; }",
      "body.light-mode .fb-prof-badge.cls { background:#e0e7ff; color:#3730a3; border-color:#c7d2fe; }",
      ".fb-prof-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:20px; }",
      ".fb-prof-stat { background:#111a2e; border:1px solid rgba(148,163,184,0.18); border-radius:16px; padding:14px; }",
      "body.light-mode .fb-prof-stat { background:#ffffff; border-color:#e2e8f0; box-shadow:0 2px 10px rgba(15,23,42,0.04); }",
      ".fb-prof-stat-lbl { font-size:12px; color:#94a3b8; font-weight:600; margin-bottom:6px; }",
      "body.light-mode .fb-prof-stat-lbl { color:#64748b; }",
      ".fb-prof-stat-val { font-size:20px; font-weight:800; display:flex; align-items:center; gap:6px; }",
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
      ".fb-av-backdrop { position:fixed; inset:0; z-index:99980; background:rgba(2,6,23,0.7); backdrop-filter:blur(4px); display:none; align-items:flex-end; justify-content:center; }",
      ".fb-av-backdrop.open { display:flex; }",
      ".fb-av-sheet { width:100%; max-width:480px; max-height:78vh; overflow-y:auto; -webkit-overflow-scrolling:touch; background:#0f172a; color:#f8fafc; border-radius:22px 22px 0 0; padding:18px 16px 28px; box-sizing:border-box; border-top:1px solid rgba(148,163,184,0.2); }",
      "body.light-mode .fb-av-sheet { background:#ffffff; color:#0f172a; }",
      ".fb-av-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }",
      ".fb-av-head h3 { margin:0; font-size:16px; font-weight:800; }",
      ".fb-av-close { width:32px; height:32px; border-radius:50%; border:none; background:rgba(148,163,184,0.2); color:inherit; font-size:18px; cursor:pointer; }",
      ".fb-av-tabs { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px; }",
      ".fb-av-tab { border:1px solid rgba(148,163,184,0.3); background:transparent; color:inherit; padding:9px; border-radius:12px; font-size:13px; font-weight:700; cursor:pointer; }",
      ".fb-av-tab.active { background:linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; border-color:transparent; }",
      ".fb-av-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }",
      ".fb-av-item { display:flex; flex-direction:column; align-items:center; gap:7px; padding:10px 6px 9px; border-radius:16px; border:2px solid rgba(148,163,184,0.14); background:rgba(30,41,59,0.68); color:#f1f5f9; cursor:pointer; transition:transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease; }",
      "body.light-mode .fb-av-item { background:#f1f5f9; color:#0f172a; border-color:rgba(15,23,42,0.08); }",
      ".fb-av-item.selected { border-color:#67d5ff; background:rgba(56,189,248,0.18); box-shadow:0 0 0 1px rgba(103,213,255,0.45), 0 8px 18px rgba(14,165,233,0.25); }",
      ".fb-av-item svg, .fb-av-item img { width:74px; height:74px; display:block; object-fit:cover; border-radius:50%; box-shadow:0 4px 12px rgba(2,6,23,0.42); }",
      ".fb-av-item span { font-size:11.5px; font-weight:700; color:inherit; letter-spacing:0.2px; }",
      /* 1Y to 10Y Dynamic Profile Themes + 10Y Rotating Crown & Smoke Aura */
      ".fb-prof-top-zone.fb-theme-y1{background:linear-gradient(165deg,#450a0a 0%,#7f1d1d 55%,#1f0909 100%)!important;border-bottom-color:#f87171!important;}",
      ".fb-prof-top-zone.fb-theme-y2{background:linear-gradient(165deg,#2e1065 0%,#4c1d95 55%,#130a24 100%)!important;border-bottom-color:#c084fc!important;}",
      ".fb-prof-top-zone.fb-theme-y3{background:linear-gradient(165deg,#022c22 0%,#065f46 55%,#041712 100%)!important;border-bottom-color:#34d399!important;}",
      ".fb-prof-top-zone.fb-theme-y4{background:linear-gradient(165deg,#082f49 0%,#0369a1 55%,#061826 100%)!important;border-bottom-color:#38bdf8!important;}",
      ".fb-prof-top-zone.fb-theme-y5{background:linear-gradient(165deg,#500724 0%,#831843 55%,#1c0610 100%)!important;border-bottom-color:#f472b6!important;}",
      ".fb-prof-top-zone.fb-theme-y6{background:linear-gradient(165deg,#431407 0%,#9a3412 55%,#1a0a04 100%)!important;border-bottom-color:#fb923c!important;}",
      ".fb-prof-top-zone.fb-theme-y7{background:linear-gradient(165deg,#083344 0%,#0e7490 55%,#05171f 100%)!important;border-bottom-color:#22d3ee!important;}",
      ".fb-prof-top-zone.fb-theme-y8{background:linear-gradient(165deg,#4c0519 0%,#9f1239 55%,#1a050b 100%)!important;border-bottom-color:#fb7185!important;}",
      ".fb-prof-top-zone.fb-theme-y9{background:linear-gradient(165deg,#18181b 0%,#422006 55%,#09090b 100%)!important;border-bottom-color:#facc15!important;}",
      ".fb-prof-top-zone.fb-theme-y10{background:linear-gradient(165deg,#09090b 0%,#451a03 45%,#78350f 100%)!important;border-bottom:2px solid #fde047!important;box-shadow:0 0 42px rgba(250,204,21,0.45)!important;animation:fbKingBgGlow 2.4s ease-in-out infinite alternate!important;position:relative;overflow:hidden;}",
      "@keyframes fbKingBgGlow{0%{box-shadow:0 0 28px rgba(250,204,21,0.35);}100%{box-shadow:0 0 58px rgba(245,158,11,0.75);}}",
      ".fb-king-crown{position:absolute;top:-30px;left:50%;transform:translateX(-50%);font-size:34px;z-index:5;filter:drop-shadow(0 0 12px #facc15);animation:fbCrownSpinFloat 2.8s ease-in-out infinite;pointer-events:none;}",
      "@keyframes fbCrownSpinFloat{0%,100%{transform:translateX(-50%) translateY(0) rotateY(0deg);}50%{transform:translateX(-50%) translateY(-8px) rotateY(180deg);}}",
      ".fb-king-smoke{position:absolute;inset:-24px;border-radius:50%;z-index:0;pointer-events:none;background:radial-gradient(circle,rgba(250,204,21,0.55) 0%,rgba(234,88,12,0.32) 45%,transparent 72%);filter:blur(12px);animation:fbSmokeAura 2.6s ease-in-out infinite;}",
      "@keyframes fbSmokeAura{0%,100%{transform:scale(0.92);opacity:0.65;}50%{transform:scale(1.22);opacity:1;}}",
      ".fb-theme-y10 .fb-prof-av-circle{border-color:#fde047!important;box-shadow:0 0 26px rgba(250,204,21,0.9),0 0 50px rgba(234,88,12,0.55)!important;position:relative;z-index:2;}",
      ".fb-rank-medal{position:relative;width:36px;height:36px;border-radius:50%;display:inline-grid;place-items:center;flex-shrink:0;isolation:isolate;}",
      ".fb-rank-medal .fb-medal-ring{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:900;color:#090d16;border:2px solid rgba(255,255,255,0.72);}",
      ".fb-rank-medal .fb-medal-ribbon{position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);width:20px;height:11px;clip-path:polygon(0 0,100% 0,100% 100%,50% 72%,0 100%);z-index:-1;}",
      ".fb-rank-1 .fb-medal-ring{background:radial-gradient(circle at 30% 28%,#fef9c3,#f59e0b 65%,#92400e);box-shadow:0 0 16px rgba(250,204,21,0.85);}",
      ".fb-rank-1 .fb-medal-ribbon{background:linear-gradient(180deg,#ef4444,#991b1b);}",
      ".fb-rank-2 .fb-medal-ring{background:radial-gradient(circle at 30% 28%,#ffffff,#cbd5e1 65%,#475569);box-shadow:0 0 14px rgba(226,232,240,0.7);}",
      ".fb-rank-2 .fb-medal-ribbon{background:linear-gradient(180deg,#38bdf8,#0369a1);}",
      ".fb-rank-3 .fb-medal-ring{background:radial-gradient(circle at 30% 28%,#ffedd5,#ea580c 65%,#7c2d12);box-shadow:0 0 14px rgba(251,146,60,0.75);}",
      ".fb-rank-3 .fb-medal-ribbon{background:linear-gradient(180deg,#f59e0b,#9a3412);}"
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
      try { window.location.reload(); } catch (e) { window.location.href = window.location.href; }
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
        ]).then(function () { setTimeout(doReload, 180); }).catch(function () { setTimeout(doReload, 180); });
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
        '<div class="fb-prof-tb-left">' +
          '<button type="button" class="fb-prof-back" id="fbProfBackBtn" aria-label="Back">←</button>' +
          '<h2>My Profile</h2>' +
        '</div>' +
        '<div class="fb-prof-tb-right">' +
          '<button type="button" class="fb-prof-tb-btn" id="fbProfQrBtn" aria-label="My QR Code">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3v2M14 19h2v2"/></svg>' +
            'QR' +
          '</button>' +
          '<button type="button" class="fb-prof-tb-btn scan" id="fbProfScanBtn" aria-label="Scan QR">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><line x1="4" y1="12" x2="20" y2="12"/></svg>' +
            'Scan' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="fb-prof-body" id="fbProfBody"></div>';
    document.body.appendChild(scr);
    document.getElementById("fbProfBackBtn").onclick = closeProfilePage;
    document.getElementById("fbProfQrBtn").onclick = openProfileQrModal;
    document.getElementById("fbProfScanBtn").onclick = function () { askCameraPermissionThenScan(); };

    var bd = document.createElement("div");
    bd.id = "fbAvatarBackdrop";
    bd.className = "fb-av-backdrop";
    bd.onclick = function (e) { if (e.target === bd) closeAvatarPicker(); };
    bd.innerHTML =
      '<div class="fb-av-sheet">' +
        '<div class="fb-av-head">' +
          '<h3>अपना कैरेक्टर चुनें (20 New)</h3>' +
          '<button type="button" class="fb-av-close" id="fbAvCloseBtn">×</button>' +
        '</div>' +
        '<div class="fb-av-tabs">' +
          '<button type="button" class="fb-av-tab active" id="fbAvTabBoys">👦 लड़के (10)</button>' +
          '<button type="button" class="fb-av-tab" id="fbAvTabGirls">👧 लड़कियाँ (10)</button>' +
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
        try {
          var _p = getProfileData();
          var _s = getRealStats();
          syncPublicQrProfile(getPublicStudentId(_p.cls), _p, _s);
        } catch (e) {}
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

  function getPublicStudentId(cls) {
    var codeCls = String(cls || "").indexOf("10") !== -1 ? "10" : "12A";
    try {
      var acct = (localStorage.getItem("fb_account_fbid_v1") || "").trim().toUpperCase();
      if (acct.indexOf("FB-") === 0) return acct;
      var savedCode = (localStorage.getItem("fb_permanent_id_v1") || "").trim();
      if (!/^\d{6}$/.test(savedCode)) {
        var r = 0;
        if (window.crypto && window.crypto.getRandomValues) {
          var a = new Uint32Array(1);
          window.crypto.getRandomValues(a);
          r = a[0];
        } else {
          r = Math.floor(Math.random() * 4294967295) ^ Date.now();
        }
        savedCode = String((Math.abs(r) % 900000) + 100000);
        localStorage.setItem("fb_permanent_id_v1", savedCode);
      }
      return "FB-" + codeCls + "-" + savedCode.slice(0, 3) + "-" + savedCode.slice(3);
    } catch (e) {}
    return "FB-" + codeCls + "-100-001";
  }

  function syncPublicQrProfile(fbId, prof, stats) {
    try {
      if (typeof window.fbSyncStudentCard === "function") {
        window.fbSyncStudentCard();
      }
      stats = stats || {}; prof = prof || {};
      var accNum = parseInt(String(stats.acc || "0").replace(/[^\d]/g, ""), 10) || 0;
      var payload = {
        fbId: fbId,
        name: prof.name || "Focus Board Student",
        cls: prof.cls || "12th Arts",
        xp: Math.max(0, parseInt(stats.xp || 0, 10) || 0),
        streak: Math.max(0, parseInt(stats.streak || 0, 10) || 0),
        bestStreak: Math.max(parseInt(stats.streak || 0, 10) || 0, parseInt(stats.bestStreak || 0, 10) || 0),
        avatarId: getSavedAvatarId(),
        lvlNum: Math.max(1, parseInt(stats.level || 1, 10) || 1),
        updatedAt: Date.now()
      };
      var solvedNum = Math.max(0, parseInt(stats.solved || 0, 10) || 0);
      var _rawStats = {};
      try {
        _rawStats = JSON.parse(localStorage.getItem("studentStats") || "{}") || {};
      } catch (e) {}
      var _cN = Math.max(0, Number(_rawStats.correct) || 0);
      var _wN = Math.max(0, Number(_rawStats.wrong) || 0);
      var _skN = Math.max(0, Number(_rawStats.skipped) || 0);
      if (!solvedNum && (_cN + _wN) > 0) {
        solvedNum = _cN + _wN;
      }
      var _totN = _cN + _wN + _skN;
      var _finalAcc = _totN > 0 ? Math.round((_cN / _totN) * 100) : accNum;

      payload.solved = solvedNum;
      payload.correct = _cN;
      payload.wrong = _wN;
      payload.skipped = _skN;
      payload.acc = _finalAcc;

      fetch(DB_URL + "/student_ids/" + encodeURIComponent(fbId) + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (e) {}
  }

  function openProfileQrModal() {
    var old = document.getElementById("fbProfQrModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var prof = getProfileData();
    var stats = getRealStats();
    var fbId = getPublicStudentId(prof.cls);
    syncPublicQrProfile(fbId, prof, stats);
    var verifyUrl = "https://bawankumar-cyber.github.io/Focus-Board/?verify=" + encodeURIComponent(fbId);
    var qrImg = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=" + encodeURIComponent(verifyUrl);

    var ov = document.createElement("div");
    ov.id = "fbProfQrModal";
    ov.className = "fb-ms-backdrop";
    ov.innerHTML =
      '<div class="fb-ms-sheet" style="max-width:360px;text-align:center;">' +
        '<div class="fb-ms-head" style="text-align:left;">' +
          '<div><h3>📲 My Profile QR</h3><p>' + escapeHtml(prof.name) + ' • ' + escapeHtml(prof.cls) + '</p></div>' +
          '<button type="button" class="fb-ms-close" id="fbQrCloseBtn">×</button>' +
        '</div>' +
        '<div class="fb-qr-box"><img src="' + qrImg + '" alt="Student QR" width="180" height="180" style="display:block;border-radius:8px;" /></div>' +
        '<div style="font-size:12px;font-weight:800;color:#93c5fd;letter-spacing:0.6px;">' + escapeHtml(fbId) + '</div>' +
        '<div class="fb-qr-stats">' +
          '<div class="fb-qr-st"><small>Total XP</small><strong>⚡ ' + stats.xp + '</strong></div>' +
          '<div class="fb-qr-st"><small>Current Streak</small><strong>🔥 ' + stats.streak + ' दिन</strong></div>' +
          '<div class="fb-qr-st"><small>Questions Solved</small><strong>📝 ' + stats.solved + '</strong></div>' +
          '<div class="fb-qr-st"><small>Accuracy</small><strong>🎯 ' + escapeHtml(stats.acc) + '</strong></div>' +
        '</div>' +
        '<div class="fb-priv-note">🔒 <b>Privacy Safe:</b> इस QR कोड में केवल आपकी पब्लिक पढ़ाई (XP, Streak, Solved, Accuracy) दिखती है। आपका फ़ोन नंबर, ईमेल, पासवर्ड या गैलरी की कोई फ़ोटो कभी शेयर नहीं होती।</div>' +
      '</div>';
    ov.onclick = function (e) { if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov); };
    document.body.appendChild(ov);
    document.getElementById("fbQrCloseBtn").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
  }

  function askCameraPermissionThenScan() {
    var old = document.getElementById("fbCamPermModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = document.createElement("div");
    ov.id = "fbCamPermModal";
    ov.className = "fb-ms-backdrop";
    ov.innerHTML =
      '<div class="fb-ms-sheet" style="max-width:350px;">' +
        '<div class="fb-ms-head">' +
          '<div><h3>📷 कैमरा अनुमति (Permission)</h3><p>Focus Board Privacy Protection</p></div>' +
          '<button type="button" class="fb-ms-close" id="fbPermCloseBtn">×</button>' +
        '</div>' +
        '<div style="font-size:13px;line-height:1.55;color:#e2e8f0;margin-bottom:8px;">' +
          'दूसरे छात्र का <b>Profile QR कोड</b> स्कैन करने के लिए कैमरा खोलने की अनुमति चाहिए।' +
        '</div>' +
        '<div class="fb-priv-note">🔒 <b>100% सुरक्षित:</b> कैमरा केवल QR कोड पढ़ने के लिए इस्तेमाल होगा। आपकी <b>गैलरी, निजी फ़ोटो या पर्सनल डेटा</b> को कभी एक्सेस या अपलोड नहीं किया जाएगा।</div>' +
        '<div class="fb-perm-actions">' +
          '<button type="button" class="fb-perm-btn" id="fbPermDenyBtn">रद्द करें</button>' +
          '<button type="button" class="fb-perm-btn allow" id="fbPermAllowBtn">अनुमति दें →</button>' +
        '</div>' +
      '</div>';
    ov.onclick = function (e) { if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov); };
    document.body.appendChild(ov);
    var closeIt = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    document.getElementById("fbPermCloseBtn").onclick = closeIt;
    document.getElementById("fbPermDenyBtn").onclick = closeIt;
    document.getElementById("fbPermAllowBtn").onclick = function () {
      closeIt();
      if (typeof window.fbOpenLiveQrScanner === "function") {
        window.fbOpenLiveQrScanner();
      } else if (typeof window.fbOpenStudentIdModal === "function") {
        window.fbOpenStudentIdModal("verify");
      } else {
        alert("QR Scanner लोड हो रहा है — कृपया थोड़ी देर बाद फिर टैप करें।");
      }
    };
  }

  var _fbStatsRecoverTried = false;
  function tryRecoverStatsFromFirebase(prof, onRecovered) {
    if (_fbStatsRecoverTried) return;
    _fbStatsRecoverTried = true;
    var clsKey = getActiveClassKey();
    var uKey = "";
    try {
      uKey = (localStorage.getItem("focusBoardUserKey") || localStorage.getItem("focusBoardStudentId") || "").trim();
    } catch (e) {}

    function applyRestoredObj(obj) {
      if (!obj || typeof obj !== "object") return false;
      var c = Math.max(0, Number(obj.correct) || 0);
      var w = Math.max(0, Number(obj.wrong) || 0);
      var sk = Math.max(0, Number(obj.skipped) || 0);
      if (c + w <= 0) return false;
      var clean = { correct: c, wrong: w, skipped: sk };
      try {
        var rawSet = window.__fbOrigLsSet ? window.__fbOrigLsSet.bind(localStorage) : localStorage.setItem.bind(localStorage);
        localStorage.setItem("studentStats", JSON.stringify(clean));
        rawSet(clsKey === "10" ? "fb_student_stats_v1__c10" : "fb_student_stats_v1", JSON.stringify(clean));
        if (typeof window.saveStats === "function") window.saveStats(clean);
      } catch (e) {}
      if (typeof onRecovered === "function") onRecovered();
      return true;
    }

    function tryStudentIdFallback() {
      var fbId = getPublicStudentId(prof && prof.cls ? prof.cls : "12th Arts");
      if (!fbId) return;
      fetch(DB_URL + "/student_ids/" + encodeURIComponent(fbId) + ".json")
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d) return;
          var sv = Math.max(0, parseInt(d.solved || 0, 10) || 0);
          var ac = Math.max(0, Math.min(100, parseInt(String(d.acc || 0).replace(/[^\d]/g, ""), 10) || 0));
          if (sv > 0) {
            var estCorrect = Math.round((sv * ac) / 100);
            var estWrong = Math.max(0, sv - estCorrect);
            applyRestoredObj({ correct: estCorrect, wrong: estWrong, skipped: 0 });
          }
        })
        .catch(function () {});
    }

    if (uKey) {
      fetch(DB_URL + "/users/" + encodeURIComponent(uKey) + ".json")
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (u) {
          if (u && u.stats && applyRestoredObj(u.stats)) return;
          tryStudentIdFallback();
        })
        .catch(function () { tryStudentIdFallback(); });
    } else {
      tryStudentIdFallback();
    }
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
    var legendPct = Math.min(100, Math.round((msBase / 3650) * 100));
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
          '<span class="fb-mot-ms-count">' + achievedCount + '/' + STREAK_MILESTONES.length + '</span>' +
        '</div>' +
        '<div class="fb-mot-ms-track"><div class="fb-mot-ms-fill" style="width:' + legendPct + '%;"></div></div>' +
        '<div class="fb-mot-ms-ends">' +
          '<span>' + msBase + ' Days</span>' +
          '<span>' + (nextMs ? ('अगला: ' + nextMs.name + ' (' + nextMs.days + 'd)') : '👑 Legend!') + '</span>' +
        '</div>' +
        '<button type="button" class="fb-mot-ms-btn" id="fbMotViewMsBtn">View Milestones →</button>' +
      '</div>';

    var _activeTier = (typeof window.fbGetStreakTier === "function") ? window.fbGetStreakTier(msBase) : null;
    var _themeCls = (_activeTier && _activeTier.id.charAt(0) === "y") ? (" fb-theme-" + _activeTier.id) : "";
    var _isKing10 = Boolean(_activeTier && _activeTier.id === "y10");
    body.innerHTML =
      '<div class="fb-prof-top-zone' + _themeCls + '">' +
        '<div class="fb-prof-av-wrap" id="fbProfAvPick">' +
          (_isKing10 ? '<div class="fb-king-smoke"></div><div class="fb-king-crown">👑</div>' : '') +
          '<div class="fb-prof-av-circle">' + av.svg + '</div>' +
          '<div class="fb-prof-cam-badge" title="कैरेक्टर बदलें">📷</div>' +
        '</div>' +
        '<div class="fb-prof-name-row">' +
          '<h1 class="fb-prof-name">' + escapeHtml(prof.name) + '</h1>' +
          '<svg class="fb-prof-vtick" width="23" height="23" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" title="Focus Board Verified Student" aria-label="Verified"><defs><linearGradient id="fbVTickBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><path d="M 24.00,2.60 L 25.75,3.98 L 27.04,6.77 L 28.19,8.35 L 29.99,7.56 L 32.49,5.78 L 34.70,5.47 L 35.53,7.54 L 35.25,10.59 L 35.46,12.54 L 37.41,12.75 L 40.46,12.47 L 42.53,13.30 L 42.22,15.51 L 40.44,18.01 L 39.65,19.81 L 41.23,20.96 L 44.02,22.25 L 45.40,24.00 L 44.02,25.75 L 41.23,27.04 L 39.65,28.19 L 40.44,29.99 L 42.22,32.49 L 42.53,34.70 L 40.46,35.53 L 37.41,35.25 L 35.46,35.46 L 35.25,37.41 L 35.53,40.46 L 34.70,42.53 L 32.49,42.22 L 29.99,40.44 L 28.19,39.65 L 27.04,41.23 L 25.75,44.02 L 24.00,45.40 L 22.25,44.02 L 20.96,41.23 L 19.81,39.65 L 18.01,40.44 L 15.51,42.22 L 13.30,42.53 L 12.47,40.46 L 12.75,37.41 L 12.54,35.46 L 10.59,35.25 L 7.54,35.53 L 5.47,34.70 L 5.78,32.49 L 7.56,29.99 L 8.35,28.19 L 6.77,27.04 L 3.98,25.75 L 2.60,24.00 L 3.98,22.25 L 6.77,20.96 L 8.35,19.81 L 7.56,18.01 L 5.78,15.51 L 5.47,13.30 L 7.54,12.47 L 10.59,12.75 L 12.54,12.54 L 12.75,10.59 L 12.47,7.54 L 13.30,5.47 L 15.51,5.78 L 18.01,7.56 L 19.81,8.35 L 20.96,6.77 L 22.25,3.98 Z" fill="url(#fbVTickBlue)" stroke="#bae6fd" stroke-width="1.4"/><path d="M16 24.5 L21.6 30.2 L32.8 18.4" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</div>' +
        (function () {
          var tier = _activeTier;
          var badgeSvg = (tier && typeof window.fbRenderStreakBadge === "function") ? window.fbRenderStreakBadge(tier.id, 18) : "";
          var streakChip = tier
            ? '<span class="fb-prof-badge" style="background:rgba(250,204,21,0.16);border:1px solid rgba(251,191,36,0.55);color:#fef08a;gap:6px;" title="' + tier.title + '">' + badgeSvg + ' ' + tier.name + '</span>'
            : '';
          return '<div class="fb-prof-badges">' +
            '<span class="fb-prof-badge lvl">🏅 Level ' + stats.level + '</span>' +
            '<span class="fb-prof-badge cls">✅ ' + escapeHtml(prof.cls) + '</span>' +
            streakChip +
          '</div>';
        })() +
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
      '</div>' +
      '<div class="fb-prof-bot-zone">' +
        goalCardHtml +
        streakMsCardHtml +
        '<button type="button" id="fbOpenScanHistBtn" style="width:100%;margin:0 0 12px;padding:12px 14px;border-radius:15px;border:1px solid rgba(56,189,248,0.35);background:rgba(15,23,42,0.92);color:#e2e8f0;font-size:13.5px;font-weight:800;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">' +
          '<span>🕒 Scan History &amp; Privacy</span>' +
          '<span style="font-size:12px;color:#38bdf8;">देखें →</span>' +
        '</button>' +
        '<div class="fb-prof-card" id="fbProfCard">' +
          '<div class="fb-prof-card-head">' +
            '<h3>Personal Details</h3>' +
            '<button type="button" class="fb-prof-edit-btn" id="fbProfEditToggle">' + (editMode ? "Cancel" : "✏️ Edit") + '</button>' +
          '</div>' +
          detailsHtml +
        '</div>' +
      '</div>';

    document.getElementById("fbProfAvPick").onclick = openAvatarPicker;
    var editGoalBtn = document.getElementById("fbMotEditGoalBtn");
    if (editGoalBtn) editGoalBtn.onclick = function () { openEditGoalPrompt(stats); };
    var viewMsBtn = document.getElementById("fbMotViewMsBtn");
    if (viewMsBtn) viewMsBtn.onclick = function () { openMilestonesModal(stats.streak, stats.bestStreak); };
    if (!stats.solved) {
      tryRecoverStatsFromFirebase(prof, function () {
        renderProfileBody();
      });
    }
    var scanHistBtn = document.getElementById("fbOpenScanHistBtn");
    if (scanHistBtn) scanHistBtn.onclick = function () { if (typeof window.fbOpenScanHistoryModal === "function") window.fbOpenScanHistoryModal(); };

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
    if (!document.body) return;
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

    var _fbAllowOnceInputId = "";
    function showAiMediaPermissionModal(targetInput) {
      var old = document.getElementById("fbAiPermModal");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var isCam = targetInput.id === "aiGuruCameraInput";
      var titleTxt = isCam ? "📷 AI Guru कैमरा अनुमति" : "🖼️ AI Guru गैलरी अनुमति";
      var descTxt = isCam
        ? "सवाल की फोटो खींचकर <b>AI Guru</b> को भेजने के लिए कैमरा खोलने की अनुमति चाहिए।"
        : "सवाल की फोटो चुनकर <b>AI Guru</b> को भेजने के लिए गैलरी खोलने की अनुमति चाहिए।";
      var noteTxt = isCam
        ? "🔒 <b>100% सुरक्षित:</b> कैमरा केवल इस सवाल की फोटो खींचने के लिए खुलेगा। आपकी गैलरी या बाकी निजी फोटो को कभी एक्सेस या सेव नहीं किया जाएगा।"
        : "🔒 <b>100% सुरक्षित:</b> केवल वही एक फोटो AI Guru को भेजी जाएगी जिसे आप खुद चुनेंगे। बाकी कोई भी फोटो या निजी डेटा कभी एक्सेस नहीं होगा।";

      var ov = document.createElement("div");
      ov.id = "fbAiPermModal";
      ov.className = "fb-ms-backdrop";
      ov.style.zIndex = "100120";
      ov.innerHTML =
        '<div class="fb-ms-sheet" style="max-width:350px;">' +
          '<div class="fb-ms-head">' +
            '<div><h3>' + titleTxt + '</h3><p>Focus Board Privacy Protection</p></div>' +
            '<button type="button" class="fb-ms-close" id="fbAiPermCloseBtn">×</button>' +
          '</div>' +
          '<div style="font-size:13px;line-height:1.55;color:#e2e8f0;margin-bottom:8px;">' + descTxt + '</div>' +
          '<div class="fb-priv-note">' + noteTxt + '</div>' +
          '<div class="fb-perm-actions">' +
            '<button type="button" class="fb-perm-btn" id="fbAiPermDenyBtn">रद्द करें</button>' +
            '<button type="button" class="fb-perm-btn allow" id="fbAiPermAllowBtn">अनुमति दें →</button>' +
          '</div>' +
        '</div>';
      var closeIt = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
      ov.onclick = function (e) { if (e.target === ov) closeIt(); };
      document.body.appendChild(ov);
      document.getElementById("fbAiPermCloseBtn").onclick = closeIt;
      document.getElementById("fbAiPermDenyBtn").onclick = closeIt;
      document.getElementById("fbAiPermAllowBtn").onclick = function () {
        closeIt();
        _fbAllowOnceInputId = targetInput.id;
        try { targetInput.click(); } catch (e) {}
        setTimeout(function () { if (_fbAllowOnceInputId === targetInput.id) _fbAllowOnceInputId = ""; }, 600);
      };
    }

    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || (t.id !== "aiGuruCameraInput" && t.id !== "aiGuruGalleryInput")) return;
      if (_fbAllowOnceInputId === t.id) {
        _fbAllowOnceInputId = "";
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      showAiMediaPermissionModal(t);
    }, true);

    window.fbRenderRankMedal = function (rank) {
      var r = Number(rank) || 0;
      if (r < 1 || r > 3) {
        return '<span class="fb-rank-plain">' + r + '</span>';
      }
      return (
        '<span class="fb-rank-medal fb-rank-' + r + '" aria-label="Rank ' + r + '">' +
          '<span class="fb-medal-ribbon"></span>' +
          '<span class="fb-medal-ring">' + r + '</span>' +
        '</span>'
      );
    };

    window.fbOpenProfilePage = openProfilePage;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
