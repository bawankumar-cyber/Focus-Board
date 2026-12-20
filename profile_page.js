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

    var streak = 0;
    try {
      var st = JSON.parse(localStorage.getItem("fb_study_streak_v1") || "{}");
      if (st && typeof st.streak === "number") streak = st.streak;
    } catch (e) {}

    var solved = 0;
    var acc = "0%";
    try {
      var sEl = document.getElementById("perfSolved");
      var aEl = document.getElementById("perfAccuracy");
      if (sEl && sEl.textContent) solved = parseInt(sEl.textContent, 10) || 0;
      if (aEl && aEl.textContent) acc = aEl.textContent.trim();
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
    return { xp: xp, level: level, streak: streak, solved: solved, acc: acc };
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
      '<div class="fb-prof-card" id="fbProfCard">' +
        '<div class="fb-prof-card-head">' +
          '<h3>Personal Details</h3>' +
          '<button type="button" class="fb-prof-edit-btn" id="fbProfEditToggle">' + (editMode ? "Cancel" : "✏️ Edit") + '</button>' +
        '</div>' +
        detailsHtml +
      '</div>';

    document.getElementById("fbProfAvPick").onclick = openAvatarPicker;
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
    window.fbOpenProfilePage = openProfilePage;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
