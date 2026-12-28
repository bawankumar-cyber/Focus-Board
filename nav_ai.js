/* Focus Board - App Lock, Mobile/Gmail + Unlimited Password Login, PW 3-Line Drawer, 1-Line Bottom Nav, XP & AI Guru */
(function () {
  var TIME_SPENT_KEY = "fb_total_time_sec_v1";
  var _fbLastTickTs = Date.now();

  function getTimeSpentSec() {
    try {
      return Math.max(0, parseInt(localStorage.getItem(TIME_SPENT_KEY) || "0", 10) || 0);
    } catch (e) {
      return 0;
    }
  }

  function addTimeSpentSec(deltaSec) {
    var add = Math.max(0, Math.round(Number(deltaSec) || 0));
    if (!add) return getTimeSpentSec();
    var next = getTimeSpentSec() + add;
    try {
      localStorage.setItem(TIME_SPENT_KEY, String(next));
    } catch (e) {}
    return next;
  }

  function formatTimeSpent(sec) {
    var s = Math.max(0, parseInt(sec, 10) || 0);
    var hrs = Math.floor(s / 3600);
    var mins = Math.floor((s % 3600) / 60);
    if (hrs > 0) return hrs + "h " + mins + "m";
    if (mins > 0) return mins + "m";
    return s + "s";
  }

  function findOwnProfileContainer() {
    var selectors = [
      "#fbProfilePageOverlay",
      "#fbProfileOverlay",
      "#myProfileOverlay",
      "#myProfileScreen",
      "#profileScreen",
      ".fb-profile-page",
      ".fb-profile-modal",
      ".profile-page",
      "[id*='profilePage']",
      "[id*='ProfilePage']"
    ];
    for (var i = 0; i < selectors.length; i++) {
      var list = document.querySelectorAll(selectors[i]);
      for (var j = 0; j < list.length; j++) {
        var el = list[j];
        if (el && el.id !== "fbPubProfileOverlay" && !el.classList.contains("hidden") && el.offsetParent !== null) {
          return el;
        }
      }
    }

    var allCards = document.querySelectorAll("div, section");
    for (var k = 0; k < allCards.length; k++) {
      var node = allCards[k];
      if (!node || node.id === "fbPubProfileOverlay" || node.offsetParent === null) continue;
      if (node.closest && node.closest("#fbPubProfileOverlay")) continue;
      var txt = node.textContent || "";
      if (txt.indexOf("Total XP") !== -1 && txt.indexOf("Questions Solved") !== -1 && txt.indexOf("Accuracy") !== -1) {
        if (txt.length < 2500) return node;
      }
    }
    return null;
  }

  function findProfileStatsGrid(container) {
    if (!container) return null;
    var grid = container.querySelector(
      ".fb-pub-grid, .fb-prof-grid, .profile-grid, .stats-grid, .fb-stats-grid"
    );
    if (grid) return grid;

    var accEl = Array.prototype.slice.call(container.querySelectorAll("*")).find(function (el) {
      return el.children.length === 0 && (el.textContent || "").trim() === "Accuracy";
    });
    if (accEl) {
      var cur = accEl.parentElement;
      for (var depth = 0; depth < 4 && cur && cur !== container; depth++) {
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (cs && (cs.display === "grid" || cs.display === "inline-grid")) {
          return cur;
        }
        cur = cur.parentElement;
      }
      if (accEl.parentElement && accEl.parentElement.parentElement) {
        return accEl.parentElement.parentElement;
      }
    }
    return null;
  }

  function injectOwnTimeIntoProfilePage() {
    var sec = getTimeSpentSec();
    var text = formatTimeSpent(sec);
    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      var container = findOwnProfileContainer();
      if (!container) {
        if (attempts >= 16) clearInterval(timer);
        return;
      }

      var grid = findProfileStatsGrid(container);
      var existing = container.querySelector("#fbOwnTimeSpentCard") || document.getElementById("fbOwnTimeSpentCard");
      if (existing) {
        var valEl = existing.querySelector(".fb-own-time-val");
        if (valEl) valEl.textContent = "⏱️ " + text;
        if (grid && existing.parentElement !== grid) {
          grid.appendChild(existing);
        }
        if (attempts >= 6) clearInterval(timer);
        return;
      }

      var card = document.createElement("div");
      card.id = "fbOwnTimeSpentCard";
      card.className = "fb-pub-stat";
      card.style.cssText =
        "grid-column: 1 / -1;" +
        "background: rgba(255, 255, 255, 0.08);" +
        "border: 1px solid rgba(199, 210, 254, 0.24);" +
        "border-radius: 16px;" +
        "padding: 14px;" +
        "margin-top: 10px;" +
        "backdrop-filter: blur(6px);" +
        "text-align: left;";
      card.innerHTML =
        '<div class="fb-pub-stat-lbl" style="font-size:12px;color:#c7d2fe;font-weight:600;margin-bottom:6px;">Time Spent in App</div>' +
        '<div class="fb-pub-stat-val fb-own-time-val" style="font-size:20px;font-weight:800;color:#ffffff;display:flex;align-items:center;gap:6px;">⏱️ ' +
        escapeHtml(text) +
        "</div>";

      if (grid) {
        grid.appendChild(card);
      } else {
        card.style.margin = "12px 16px";
        container.appendChild(card);
      }
      clearInterval(timer);
    }, 120);
  }

  function wrapProfilePageOpeners() {
    ["fbOpenProfilePage", "openProfilePage", "openProfileModal"].forEach(function (fnName) {
      var orig = window[fnName];
      if (typeof orig === "function" && !orig.__fbTimeWrapped) {
        var wrapped = function () {
          var res = orig.apply(this, arguments);
          flushTimeSpentTick();
          injectOwnTimeIntoProfilePage();
          return res;
        };
        wrapped.__fbTimeWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest
      ? e.target.closest("#fbProfileBtn, #headerProfileBtn, .header-profile-btn, .fb-profile-btn, [onclick*='fbOpenProfilePage'], [onclick*='openProfile']")
      : null;
    if (t) {
      wrapProfilePageOpeners();
      flushTimeSpentTick();
      injectOwnTimeIntoProfilePage();
    }
  });

  if (typeof MutationObserver !== "undefined") {
    var _fbProfObs = new MutationObserver(function () {
      if (document.getElementById("fbOwnTimeSpentCard")) return;
      if (findOwnProfileContainer()) {
        injectOwnTimeIntoProfilePage();
      }
    });
    if (document.body) {
      _fbProfObs.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener("DOMContentLoaded", function () {
        _fbProfObs.observe(document.body, { childList: true, subtree: true });
      });
    }
  }

  function getLevelInfo(xp) {
    if (xp >= 1000) return "👑 Board Legend";
    if (xp >= 600) return "🏆 Topper";
    if (xp >= 300) return "🔥 Scholar";
    if (xp >= 100) return "📖 Learner";
    return "🌱 Beginner";
  }

  function makeUserKey(raw) {
    var val = String(raw || "").trim();
    if (!val) return "";
    if (val.indexOf("@") !== -1) {
      return "em_" + val.toLowerCase().replace(/[^a-z0-9]/g, "_");
    }
    var digits = val.replace(/\D/g, "");
    if (digits.length >= 10) {
      return "ph_" + digits.slice(-10);
    }
    return "";
  }

  function getStudentId() {
    var uid = "";
    try {
      uid = localStorage.getItem("focusBoardUserKey") || localStorage.getItem("focusBoardStudentId") || "";
      if (!uid) {
        uid = "stu_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
        localStorage.setItem("focusBoardStudentId", uid);
      }
    } catch (e) {
      uid = "stu_guest";
    }
    return uid;
  }

  function getSavedPass() {
    try {
      return localStorage.getItem("focusBoardPass") || "";
    } catch (e) {
      return "";
    }
  }

  function getAppLockPass() {
    try {
      return localStorage.getItem("focusBoardAppLock") || "";
    } catch (e) {
      return "";
    }
  }

  function getStudentProfile() {
    var prof = { name: "Guest Student", cls: "12th Arts", contact: "" };
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile"));
      if (saved && saved.name) {
        prof.name = saved.name;
        prof.cls = saved.cls || "12th Arts";
        prof.contact = saved.contact || "";
      }
    } catch (e) {}
    return prof;
  }

  function getTotalXP() {
    try {
      var saved = localStorage.getItem("studentXP");
      if (saved !== null) return Math.max(0, parseInt(saved, 10) || 0);
      if (typeof getStats === "function") {
        var st = getStats();
        var initXP = ((st.correct || 0) * 2) + (st.wrong || 0);
        localStorage.setItem("studentXP", String(initXP));
        return initXP;
      }
    } catch (e) {}
    return 0;
  }

  async function syncUserToFirebase(xpVal) {
    if (typeof dbURL === "undefined") return;
    var uid = getStudentId();
    var prof = getStudentProfile();
    var stats = { correct: 0, wrong: 0, skipped: 0 };
    if (typeof getStats === "function") stats = getStats();

    var myStreakDays = 0;
    var myBestStreak = 0;
    try {
      var rawGetS = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
      var isC10 = String((prof && prof.cls) || "").indexOf("10") !== -1;
      var stObj = JSON.parse(rawGetS(isC10 ? "fb_study_streak_v1__c10" : "fb_study_streak_v1") || "{}");
      if (stObj && typeof stObj.streak === "number") myStreakDays = Math.max(0, stObj.streak);
      if (stObj && typeof stObj.bestStreak === "number") myBestStreak = Math.max(0, stObj.bestStreak);
      if (myStreakDays > myBestStreak) myBestStreak = myStreakDays;
    } catch (e) {}
    var myLvlNum = 1;
    try {
      var ln = parseInt(window.fbLeaderboardLevel || localStorage.getItem("fb_leaderboard_level_v1") || "1", 10);
      if (ln >= 1) myLvlNum = ln;
    } catch (e) {}

    var myAvatarId = "";
    try {
      if (typeof window.fbGetMyAvatarId === "function") myAvatarId = window.fbGetMyAvatarId() || "";
      if (!myAvatarId) myAvatarId = localStorage.getItem("fb_profile_avatar_v1") || "";
    } catch (e) {}

    var myFbId = "";
    try {
      myFbId = localStorage.getItem("fb_account_fbid_v1") || "";
      if (!myFbId) {
        var codeCls = String((prof && prof.cls) || "").indexOf("10") !== -1 ? "10" : "12A";
        var savedCode = (localStorage.getItem("fb_permanent_id_v1") || "").trim();
        if (/^\d{6}$/.test(savedCode)) {
          myFbId = "FB-" + codeCls + "-" + savedCode.slice(0, 3) + "-" + savedCode.slice(3);
        }
      }
    } catch (e) {}

    var myTimeSpentSec = getTimeSpentSec();
    var realSolvedCount = (Number(stats && stats.correct) || 0) + (Number(stats && stats.wrong) || 0);
    var xpPayload = {
      id: uid,
      fbId: myFbId,
      name: prof.name || "Guest Student",
      cls: prof.cls || "12th Arts",
      xp: xpVal,
      level: getLevelInfo(xpVal),
      lvlNum: myLvlNum,
      streak: myStreakDays,
      bestStreak: myBestStreak,
      timeSpentSec: myTimeSpentSec,
      avatarId: myAvatarId,
      updatedAt: Date.now()
    };
    if (realSolvedCount > 0) {
      xpPayload.stats = stats;
    }

    try {
      await fetch(dbURL + "/xp_leaderboard/" + encodeURIComponent(uid) + ".json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(xpPayload)
      });

      if (uid.indexOf("ph_") === 0 || uid.indexOf("em_") === 0) {
        var userPayload = {
          id: uid,
          fbId: myFbId,
          contact: prof.contact || "",
          password: getSavedPass(),
          name: prof.name || "Guest Student",
          cls: prof.cls || "12th Arts",
          xp: xpVal,
          level: getLevelInfo(xpVal),
          lvlNum: myLvlNum,
          streak: myStreakDays,
          bestStreak: myBestStreak,
          timeSpentSec: myTimeSpentSec,
          avatarId: myAvatarId,
          updatedAt: Date.now()
        };
        if (realSolvedCount > 0) {
          userPayload.stats = stats;
        }
        await fetch(dbURL + "/users/" + encodeURIComponent(uid) + ".json", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userPayload)
        });
      }
    } catch (e) {}
  }

  function flushTimeSpentTick() {
    var now = Date.now();
    if (!document.hidden) {
      var delta = (now - _fbLastTickTs) / 1000;
      if (delta > 0 && delta <= 120) {
        addTimeSpentSec(delta);
      }
    }
    _fbLastTickTs = now;
  }

  setInterval(function () {
    flushTimeSpentTick();
  }, 15000);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      flushTimeSpentTick();
      syncUserToFirebase(getTotalXP());
    } else {
      _fbLastTickTs = Date.now();
    }
  });

  window.addEventListener("pagehide", function () {
    flushTimeSpentTick();
  });

  function addXP(points) {
    var current = getTotalXP();
    var updated = current + points;
    try {
      localStorage.setItem("studentXP", String(updated));
    } catch (e) {}
    renderHomeXP();
    if (!window.__fbXpLoadBound) { window.__fbXpLoadBound = true; window.addEventListener("load", function () { setTimeout(renderHomeXP, 500); setTimeout(renderHomeXP, 1300); }); }
    syncUserToFirebase(updated);
    return updated;
  }

  function ensureHeaderXpStyles() {
    if (document.getElementById("fbHdrXpCss")) return;
    var st = document.createElement("style");
    st.id = "fbHdrXpCss";
    st.textContent = [
      ".app-header .header-actions .fb-hdr-xp-btn {",
      "  height: 32px !important;",
      "  min-height: 32px !important;",
      "  padding: 0 9px !important;",
      "  border-radius: 999px !important;",
      "  border: 1px solid rgba(56, 189, 248, 0.55) !important;",
      "  background: linear-gradient(135deg, rgba(14, 116, 144, 0.34), rgba(79, 70, 229, 0.34)) !important;",
      "  color: #e0f2fe !important;",
      "  font-size: 12px !important;",
      "  font-weight: 800 !important;",
      "  line-height: 1 !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  gap: 4px !important;",
      "  white-space: nowrap !important;",
      "  cursor: pointer !important;",
      "  flex-shrink: 0 !important;",
      "  box-shadow: 0 0 10px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;",
      "  transition: transform 0.14s ease, filter 0.14s ease !important;",
      "  -webkit-tap-highlight-color: transparent;",
      "}",
      ".app-header .header-actions .fb-hdr-xp-btn:active { transform: scale(0.95) !important; }",
      ".app-header .header-actions .fb-hdr-xp-btn svg { width: 12px; height: 12px; flex-shrink: 0; }",
      "body.light-mode .app-header .header-actions .fb-hdr-xp-btn {",
      "  background: linear-gradient(135deg, #e0f2fe, #e0e7ff) !important;",
      "  border-color: #0284c7 !important;",
      "  color: #0c4a6e !important;",
      "  box-shadow: 0 1px 4px rgba(2, 132, 199, 0.18) !important;",
      "}",
      "@media (max-width: 390px) {",
      "  .app-header .header-actions { gap: 5px !important; }",
      "  .app-header .header-actions .fb-streak-btn,",
      "  .app-header .header-actions .fb-hdr-xp-btn,",
      "  .app-header .header-actions #fbGoldCoinBtn { padding: 0 8px !important; font-size: 12px !important; }",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function renderHomeXP() {
    ensureHeaderXpStyles();
    var actions = document.querySelector(".app-header .header-actions");
    var streakBtn = document.getElementById("fbStreakBtn") || document.querySelector(".fb-streak-btn");
    var badge = document.getElementById("homeXpBadge");

    if (!badge) {
      badge = document.createElement("button");
      badge.type = "button";
      badge.id = "homeXpBadge";
      badge.className = "xp-pill fb-hdr-xp-btn";
      badge.onclick = function () {
        openXpLeaderboard();
      };
    }

    var xp = getTotalXP();
    badge.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="color:#38bdf8;">' +
      '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>' +
      '</svg><span>' + xp + '</span>';
    badge.setAttribute("data-xp", String(xp));
    badge.setAttribute("aria-label", xp + " XP - Leaderboard dekhein");
    badge.title = xp + " XP • Leaderboard dekhein (" + getLevelInfo(xp) + ")";

    if (streakBtn && streakBtn.parentNode) {
      if (streakBtn.nextSibling !== badge) {
        streakBtn.insertAdjacentElement("afterend", badge);
      }
    } else if (actions) {
      if (badge.parentNode !== actions) actions.insertBefore(badge, actions.firstChild);
    } else {
      if (!window.__fbXpMountRetry) {
        window.__fbXpMountRetry = 1;
        setTimeout(function () { window.__fbXpMountRetry = 0; renderHomeXP(); }, 350);
      }
    }
  }

  function applyProfileToUI(name, cls, contact) {
    try {
      localStorage.setItem("studentProfile", JSON.stringify({ name: name, cls: cls, contact: contact || "" }));
    } catch (e) {}
    var disp = document.getElementById("profileDisplay");
    if (disp) disp.textContent = name + (cls ? " (" + cls + ")" : "");
    var pf = document.getElementById("profileForm");
    if (pf) pf.classList.add("hidden");
  }

  /* ---------- APP LOCK (UNLIMITED PASSWORD: LETTERS, NUMBERS, SYMBOLS) ---------- */
  window.togglePassVis = function (inputId) {
    var inp = document.getElementById(inputId);
    if (inp) inp.type = inp.type === "password" ? "text" : "password";
  };

  function ensureAppLockModal() {
    var modal = document.getElementById("appLockModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "appLockModal";
    modal.className = "fb-login-backdrop hidden";
    modal.innerHTML = '<div id="appLockCard" class="fb-login-card"></div>';
    document.body.appendChild(modal);
    return modal;
  }

  window.closeAppLockModal = function () {
    var modal = document.getElementById("appLockModal");
    if (modal) modal.classList.add("hidden");
  };

  window.openAppLockModal = function () {
    var modal = ensureAppLockModal();
    var card = document.getElementById("appLockCard");
    var existing = getAppLockPass();

    if (!existing) {
      card.innerHTML =
        "<h2>🔒 App Lock Set Karein</h2>" +
        "<p>Apni marzi ka koi bhi unlimited Password daalein (letters, numbers, symbols kuchh bhi chalega).</p>" +
        '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
        '<input type="password" id="appLockNewPass" placeholder="Naya App Lock Password" style="margin:0;flex:1;" />' +
        '<button type="button" onclick="togglePassVis(\'appLockNewPass\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
        "</div>" +
        '<button class="primary-btn" onclick="saveNewAppLock()">🔒 App Lock On Karein</button>' +
        '<button class="secondary-btn" onclick="closeAppLockModal()" style="margin-top:8px;width:100%;">Cancel</button>' +
        '<p id="appLockMsg" class="fb-login-msg"></p>';
    } else {
      card.innerHTML =
        "<h2>🔒 App Lock Settings</h2>" +
        '<p style="color:#4ade80;font-weight:700;">✅ App Lock abhi ON hai</p>' +
        '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
        '<input type="password" id="appLockOldPass" placeholder="Purana Password daalein" style="margin:0;flex:1;" />' +
        '<button type="button" onclick="togglePassVis(\'appLockOldPass\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
        "</div>" +
        '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
        '<input type="password" id="appLockNewPass" placeholder="Naya Password (badalne ke liye)" style="margin:0;flex:1;" />' +
        '<button type="button" onclick="togglePassVis(\'appLockNewPass\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
        "</div>" +
        '<button class="primary-btn" onclick="changeAppLockPass()">🔄 Password Change Karein</button>' +
        '<button class="danger-btn" onclick="removeAppLock()" style="margin-top:8px;width:100%;">🔓 App Lock Hatayein (Off)</button>' +
        '<button type="button" onclick="openForgotAppLockBox(\'settings\')" style="margin-top:8px;width:100%;background:transparent;border:none;color:#38bdf8;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline;">🔑 App Lock भूल गए? (User ID से रीसेट करें)</button>' +
        '<div id="forgotAppLockBox_settings" style="display:none;margin-top:10px;padding:10px;border-radius:12px;background:rgba(15,23,42,0.8);border:1px solid rgba(56,189,248,0.4);">' +
        '<p style="font-size:11.5px;color:#cbd5e1;margin:0 0 8px;">सुरक्षा के लिए अपना <strong>Login Name / FB User ID</strong> डालें:</p>' +
        '<input type="text" id="forgotAppLockUid_settings" placeholder="अपना User ID / Login Name डालें" style="margin-bottom:8px;" />' +
        '<button type="button" class="primary-btn" onclick="verifyForgotAppLock(\'settings\')">✓ Verify &amp; App Lock हटाएँ</button>' +
        '<p id="forgotAppLockMsg_settings" class="fb-login-msg"></p>' +
        '</div>' +
        '<button class="secondary-btn" onclick="closeAppLockModal()" style="margin-top:8px;width:100%;">Cancel</button>' +
        '<p id="appLockMsg" class="fb-login-msg"></p>';
    }
    modal.classList.remove("hidden");
  };

  window.saveNewAppLock = function () {
    var inp = document.getElementById("appLockNewPass");
    var msg = document.getElementById("appLockMsg");
    var pass = inp ? inp.value : "";
    if (!pass) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "Kripya kam se kam 1 character ka password daalein!";
      }
      return;
    }
    try {
      localStorage.setItem("focusBoardAppLock", pass);
      sessionStorage.setItem("focusBoardUnlocked", "1");
    } catch (e) {}
    closeAppLockModal();
    alert("🔒 App Lock lag gaya hai! Agli baar app kholne par yahi password maanga jayega.");
  };

  window.changeAppLockPass = function () {
    var oldInp = document.getElementById("appLockOldPass");
    var newInp = document.getElementById("appLockNewPass");
    var msg = document.getElementById("appLockMsg");
    var oldVal = oldInp ? oldInp.value : "";
    var newVal = newInp ? newInp.value : "";

    if (oldVal !== getAppLockPass()) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "❌ Purana Password galat hai!";
      }
      return;
    }
    if (!newVal) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "Kripya Naya Password daalein!";
      }
      return;
    }
    try {
      localStorage.setItem("focusBoardAppLock", newVal);
      sessionStorage.setItem("focusBoardUnlocked", "1");
    } catch (e) {}
    closeAppLockModal();
    alert("✅ App Lock Password badal gaya hai!");
  };

  window.removeAppLock = function () {
    var oldInp = document.getElementById("appLockOldPass");
    var msg = document.getElementById("appLockMsg");
    var oldVal = oldInp ? oldInp.value : "";
    if (oldVal !== getAppLockPass()) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "❌ App Lock hatane ke liye sahi Purana Password daalein!";
      }
      return;
    }
    try {
      localStorage.removeItem("focusBoardAppLock");
    } catch (e) {}
    closeAppLockModal();
    alert("🔓 App Lock hata diya gaya hai.");
  };

  function showAppUnlockScreen() {
    var lockedPass = getAppLockPass();
    if (!lockedPass) return;
    try {
      if (sessionStorage.getItem("focusBoardUnlocked") === "1") return;
    } catch (e) {}
    var modal = document.getElementById("appUnlockModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "appUnlockModal";
      modal.className = "fb-login-backdrop";
      modal.style.zIndex = "10005";
      modal.innerHTML =
        '<div class="fb-login-card">' +
        "<h2>🔒 Focus Board Locked</h2>" +
        "<p>App kholne ke liye apna App Lock Password daalein:</p>" +
        '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
        '<input type="password" id="unlockPassInput" placeholder="App Lock Password" style="margin:0;flex:1;" onkeydown="if(event.key===\'Enter\') unlockFocusApp()" />' +
        '<button type="button" onclick="togglePassVis(\'unlockPassInput\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
        "</div>" +
        '<button class="primary-btn" onclick="unlockFocusApp()">🔓 Unlock App</button>' +
        '<p id="unlockMsg" class="fb-login-msg"></p>' +
        '<button type="button" onclick="openForgotAppLockBox(\'unlock\')" style="margin-top:8px;width:100%;background:transparent;border:none;color:#38bdf8;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline;">🔑 App Lock भूल गए? (User ID से रीसेट करें)</button>' +
        '<div id="forgotAppLockBox_unlock" style="display:none;margin-top:10px;padding:10px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.4);">' +
        '<p style="font-size:11.5px;color:#cbd5e1;margin:0 0 8px;">सिर्फ़ सही अकाउंट मालिक ही लॉक हटा सकता है — अपना <strong>Login Name / FB User ID</strong> डालें:</p>' +
        '<input type="text" id="forgotAppLockUid_unlock" placeholder="अपना User ID / Login Name डालें" style="margin-bottom:8px;" onkeydown="if(event.key===\'Enter\') verifyForgotAppLock(\'unlock\')" />' +
        '<button type="button" class="primary-btn" onclick="verifyForgotAppLock(\'unlock\')">✓ Verify &amp; App Lock हटाएँ</button>' +
        '<p id="forgotAppLockMsg_unlock" class="fb-login-msg"></p>' +
        '</div>' +
        "</div>";
      document.body.appendChild(modal);
    }
    modal.classList.remove("hidden");
  }

  window.unlockFocusApp = function () {
    var inp = document.getElementById("unlockPassInput");
    var msg = document.getElementById("unlockMsg");
    var val = inp ? inp.value : "";
    if (val === getAppLockPass()) {
      try {
        sessionStorage.setItem("focusBoardUnlocked", "1");
      } catch (e) {}
      var modal = document.getElementById("appUnlockModal");
      if (modal) modal.classList.add("hidden");
    } else {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "❌ Galat Password! Dobara koshish karein.";
      }
    }
  };

  window.openForgotAppLockBox = function (mode) {
    var box = document.getElementById("forgotAppLockBox_" + mode);
    if (!box) return;
    box.style.display = (box.style.display === "none" || !box.style.display) ? "block" : "none";
    var inp = document.getElementById("forgotAppLockUid_" + mode);
    if (inp && box.style.display === "block") setTimeout(function () { inp.focus(); }, 60);
  };

  window.verifyForgotAppLock = function (mode) {
    var inp = document.getElementById("forgotAppLockUid_" + mode);
    var msg = document.getElementById("forgotAppLockMsg_" + mode);
    var raw = inp ? String(inp.value || "").trim() : "";
    if (!raw) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "कृपया पहले अपना User ID या Login Name डालें!";
      }
      return;
    }

    var norm = function (s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, ""); };
    var entered = norm(raw);
    var enteredKey = "u_" + raw.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_\-\u0900-\u097f]/g, "");

    var candidates = [];
    try {
      ["focusBoardLoginName", "focusBoardUserKey", "focusBoardStudentId", "fb_account_fbid_v1"].forEach(function (k) {
        var v = localStorage.getItem(k) || "";
        if (v) candidates.push(norm(v));
      });
    } catch (e) {}

    if (!candidates.length) {
      if (msg) {
        msg.style.color = "#fbbf24";
        msg.textContent = "कोई लॉगिन अकाउंट नहीं मिला। पहले अपने अकाउंट से लॉगिन करें।";
      }
      return;
    }

    var matched = candidates.some(function (c) {
      return c === entered || c === norm(enteredKey) || (c.indexOf("u_") === 0 && c.slice(2) === entered);
    });

    if (!matched) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "❌ ग़लत User ID! सिर्फ़ सही अकाउंट का मालिक ही App Lock हटा सकता है।";
      }
      return;
    }

    try {
      localStorage.removeItem("focusBoardAppLock");
      sessionStorage.setItem("focusBoardUnlocked", "1");
    } catch (e) {}

    var um = document.getElementById("appUnlockModal");
    if (um) um.classList.add("hidden");
    closeAppLockModal();
    alert("✅ User ID वेरीफ़ाई हो गई! पुराना App Lock हटा दिया गया है। अब चाहें तो नया लॉक लगा सकते हैं।");
  };

  /* ---------- LOGIN MODAL ---------- */
  function ensureLoginModal() {
    var modal = document.getElementById("fbLoginModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "fbLoginModal";
    modal.className = "fb-login-backdrop hidden";
    modal.innerHTML =
      '<div class="fb-login-card">' +
      "<h2>🎓 Focus Board Login</h2>" +
      "<p>Apna Mobile Number ya Gmail aur koi bhi Password (letters, numbers, symbols) daalein. Naye phone par bhi wahi details daalne se sab data wapis aa jayega!</p>" +
      '<input type="text" id="loginContactInput" placeholder="Mobile Number (10 digits) ya Gmail" />' +
      '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
      '<input type="password" id="loginPasswordInput" placeholder="Password (letter, number, symbol kuchh bhi)" style="margin:0;flex:1;" />' +
      '<button type="button" onclick="togglePassVis(\'loginPasswordInput\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
      "</div>" +
      '<input type="text" id="loginNameInput" placeholder="Apna Naam (Naye account ke liye)" />' +
      '<input type="text" id="loginClassInput" value="12th Arts" placeholder="Class (jaise: 12th Arts)" />' +
      '<button id="loginSubmitBtn" class="primary-btn" onclick="submitPhoneEmailLogin()">Login / Shuru Karein →</button>' +
      '<p id="loginStatusMsg" class="fb-login-msg"></p>' +
      "</div>";
    document.body.appendChild(modal);
    return modal;
  }

  window.openLoginModal = function () {
    var modal = ensureLoginModal();
    var msg = document.getElementById("loginStatusMsg");
    if (msg) msg.textContent = "";
    modal.classList.remove("hidden");
  };

  window.submitPhoneEmailLogin = async function () {
    var cInp = document.getElementById("loginContactInput");
    var pInp = document.getElementById("loginPasswordInput");
    var nInp = document.getElementById("loginNameInput");
    var clInp = document.getElementById("loginClassInput");
    var msg = document.getElementById("loginStatusMsg");
    var btn = document.getElementById("loginSubmitBtn");

    var rawContact = cInp ? cInp.value.trim() : "";
    var enteredPass = pInp ? pInp.value : "";
    var userKey = makeUserKey(rawContact);

    if (!userKey) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "Kripya sahi 10-digit Mobile Number ya Gmail likhein!";
      }
      return;
    }
    if (!enteredPass) {
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "Kripya apna Password zaroor daalein!";
      }
      return;
    }

    if (btn) btn.disabled = true;
    if (msg) {
      msg.style.color = "#38bdf8";
      msg.textContent = "⏳ Account aur Password check ho raha hai...";
    }

    var remote = null;
    try {
      var res = await fetch(dbURL + "/users/" + encodeURIComponent(userKey) + ".json");
      remote = await res.json();
    } catch (e) {}

    if (remote && remote.name) {
      if (remote.password && remote.password !== enteredPass) {
        if (btn) btn.disabled = false;
        if (msg) {
          msg.style.color = "#f87171";
          msg.textContent = "❌ Password galat hai! Kripya sahi password daalein.";
        }
        return;
      }

      var restoredXP = Math.max(getTotalXP(), parseInt(remote.xp, 10) || 0);
      try {
        localStorage.setItem("focusBoardUserKey", userKey);
        localStorage.setItem("focusBoardStudentId", userKey);
        localStorage.setItem("focusBoardPass", enteredPass);
        localStorage.setItem("studentXP", String(restoredXP));
        if (remote.stats && typeof saveStats === "function") {
          saveStats(remote.stats);
        }
      } catch (e) {}
      applyProfileToUI(remote.name, remote.cls || "12th Arts", remote.contact || rawContact);
      renderHomeXP();
      await syncUserToFirebase(restoredXP);
      if (btn) btn.disabled = false;
      document.getElementById("fbLoginModal").classList.add("hidden");
      alert("Welcome back, " + remote.name + "! Aapka ⚡ " + restoredXP + " XP aur pura data wapis aa gaya hai.");
      return;
    }

    var name = nInp ? nInp.value.trim() : "";
    var cls = clInp ? clInp.value.trim() : "12th Arts";
    if (!name) {
      if (btn) btn.disabled = false;
      if (msg) {
        msg.style.color = "#f87171";
        msg.textContent = "Naya account hai! Kripya neeche apna Naam bhi likhein.";
      }
      return;
    }

    var xpNow = getTotalXP();
    try {
      localStorage.setItem("focusBoardUserKey", userKey);
      localStorage.setItem("focusBoardStudentId", userKey);
      localStorage.setItem("focusBoardPass", enteredPass);
    } catch (e) {}
    applyProfileToUI(name, cls || "12th Arts", rawContact);
    renderHomeXP();
    await syncUserToFirebase(xpNow);
    if (btn) btn.disabled = false;
    document.getElementById("fbLoginModal").classList.add("hidden");
  };

  function checkInitialLogin() {
    showAppUnlockScreen();
    var savedKey = "";
    try {
      savedKey = localStorage.getItem("focusBoardUserKey") || "";
    } catch (e) {}
    if (!savedKey) {
      openLoginModal();
    } else {
      syncUserToFirebase(getTotalXP());
    }
  }

  /* ---------- SIDE DRAWER (3-LINE MENU) ---------- */
  function ensureSideDrawer() {
    var drawer = document.getElementById("sideDrawer");
    if (drawer) return drawer;
    drawer = document.createElement("div");
    drawer.id = "sideDrawer";
    drawer.className = "side-drawer-backdrop hidden";
    drawer.onclick = function (e) {
      if (e.target === drawer) closeSideMenu();
    };
    drawer.innerHTML =
      '<div class="side-drawer-panel">' +
      '<div class="drawer-top">' +
      '<strong style="font-size:17px;color:#f8fafc;">Focus Board Menu</strong>' +
      '<button class="drawer-close-btn" onclick="closeSideMenu()" aria-label="Close">✕</button>' +
      "</div>" +
      '<div id="drawerXpCard" class="xp-my-rank-card"></div>' +
      '<div class="card" style="margin-bottom:12px;">' +
      '<h3 style="margin-bottom:8px;font-size:14px;">✏️ Edit Profile</h3>' +
      '<input type="text" id="drawerStudentName" placeholder="Apna Naam likhein" />' +
      '<input type="text" id="drawerStudentClass" placeholder="Class (jaise: 12th Arts)" />' +
      '<button class="primary-btn" onclick="saveProfileFromDrawer()">Save Profile</button>' +
      '<p id="drawerProfileMsg" style="font-size:12px;color:#4ade80;margin-top:6px;"></p>' +
      "</div>" +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); openXpLeaderboard();"><span>🏆 XP Leaderboard</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); openPerformance();"><span>📊 My Performance</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); openDoubts();"><span>💬 Ask a Doubt</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); if(window.fbOpenReferModal){window.fbOpenReferModal();}else if(window.shareApp){shareApp();}"><span style="display:inline-flex;align-items:center;gap:10px;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M15 3l6 6-6 6"/><path d="M21 9H11a4 4 0 0 0-4 4v2"/></svg><span>Refer &amp; Earn</span></span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); triggerInstallApp();"><span>📲 Install App</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); forceUpdateApp(String(Date.now()).slice(-4));"><span>🔄 Check & Update App (v9)</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); openAppLockModal();"><span>🔒 App Lock (Password)</span><span>→</span></button>' +
      '<button class="drawer-menu-item" onclick="closeSideMenu(); openLoginModal();"><span>📱 Switch / Login Account</span><span>→</span></button>' +
      "</div>";
    document.body.appendChild(drawer);
    return drawer;
  }

  window.openSideMenu = function () {
    var drawer = ensureSideDrawer();
    var prof = getStudentProfile();
    var xp = getTotalXP();
    var nInp = document.getElementById("drawerStudentName");
    var cInp = document.getElementById("drawerStudentClass");
    var msg = document.getElementById("drawerProfileMsg");
    var card = document.getElementById("drawerXpCard");
    if (nInp) nInp.value = prof.name === "Guest Student" ? "" : prof.name;
    if (cInp) cInp.value = prof.cls || "12th Arts";
    if (msg) msg.textContent = "";
    if (card) {
      var contactLine = prof.contact ? " • " + escapeHtml(prof.contact) : "";
      var loginUid = "";
      try {
        loginUid = localStorage.getItem("focusBoardLoginName") || localStorage.getItem("focusBoardStudentId") || "";
      } catch (e) {}
      var uidChip = loginUid
        ? '<br><span onclick="var t=' + JSON.stringify(String(loginUid)).replace(/"/g, "&quot;") + ';if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);}this.style.borderColor=\'#4ade80\';var sp=this.querySelector(\'.fb-cp-ico\');if(sp)sp.textContent=\'✅\';setTimeout(function(){if(sp)sp.textContent=\'📋\';},1500);" title="Login ID कॉपी करें" style="margin-top:6px;display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.42);font-size:11.5px;font-weight:700;color:#7dd3fc;cursor:pointer;">' +
          '🆔 ID: <span style="color:#f8fafc;">' + escapeHtml(loginUid) + '</span> <span class="fb-cp-ico" style="font-size:11px;">📋</span></span>'
        : "";
      card.innerHTML =
        '<div><strong style="font-size:15px;color:#f8fafc;">' +
        escapeHtml(prof.name || "Guest Student") +
        '</strong><br><span style="font-size:12px;color:#cbd5e1;">' +
        escapeHtml(prof.cls || "12th Arts") +
        contactLine +
        "<br>" +
        getLevelInfo(xp) +
        "</span>" +
        uidChip +
        '</div><div class="xp-my-rank-num" style="font-size:18px;">⚡ ' +
        xp +
        " XP</div>";
    }
    drawer.classList.remove("hidden");
  };

  window.closeSideMenu = function () {
    var drawer = document.getElementById("sideDrawer");
    if (drawer) drawer.classList.add("hidden");
  };

  window.saveProfileFromDrawer = function () {
    var nInp = document.getElementById("drawerStudentName");
    var cInp = document.getElementById("drawerStudentClass");
    var name = nInp ? nInp.value.trim() : "";
    var cls = cInp ? cInp.value.trim() : "12th Arts";
    if (!name) {
      alert("Kripya apna naam likhein!");
      return;
    }
    var oldProf = getStudentProfile();
    applyProfileToUI(name, cls, oldProf.contact || "");
    syncUserToFirebase(getTotalXP());
    openSideMenu();
    var msg = document.getElementById("drawerProfileMsg");
    if (msg) msg.textContent = "✓ Profile save ho gaya!";
  };

  /* ---------- XP LEADERBOARD (PW-STYLE DARK THEME + 10-DAY ZONES) ---------- */
  function ensureXpPwStyles() {
    if (document.getElementById("xpPwStyles")) return;
    var st = document.createElement("style");
    st.id = "xpPwStyles";
    st.textContent = `
      .xp-pw-header {
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 12px; gap: 8px;
      }
      .xp-pw-head-left { display: flex; align-items: center; gap: 10px; }
      .xp-pw-back {
        width: 34px; height: 34px; border-radius: 10px;
        background: rgba(30,41,59,0.9); border: 1px solid rgba(148,163,184,0.22);
        color: #f8fafc; font-size: 17px; cursor: pointer; display: flex;
        align-items: center; justify-content: center;
      }
      .xp-pw-title { font-size: 18px; font-weight: 800; color: #f8fafc; margin: 0; }
      .xp-pw-icons { display: flex; align-items: center; gap: 8px; }
      .xp-pw-icon-btn {
        width: 34px; height: 34px; border-radius: 50%;
        background: rgba(30,41,59,0.85); border: 1px solid rgba(148,163,184,0.22);
        color: #cbd5e1; font-size: 15px; cursor: pointer; display: flex;
        align-items: center; justify-content: center;
      }
      .xp-podium-wrap {
        position: relative; overflow: hidden;
        background: radial-gradient(circle at 50% 45%, rgba(250,204,21,0.18), rgba(79,70,229,0.12) 45%, rgba(15,23,42,0.92) 80%);
        border: 1px solid rgba(148,163,184,0.18);
        border-radius: 18px; padding: 18px 8px 14px 8px; margin-bottom: 12px;
      }
      .xp-podium-beam {
        position: absolute; top: 0; left: 50%; transform: translateX(-50%);
        width: 112px; height: 100%;
        background: linear-gradient(180deg, rgba(250,204,21,0.22), rgba(250,204,21,0.06) 55%, rgba(250,204,21,0.2));
        border-left: 1px solid rgba(250,204,21,0.18);
        border-right: 1px solid rgba(250,204,21,0.18);
        pointer-events: none;
      }
      .xp-podium-cap-top, .xp-podium-cap-bot {
        position: absolute; left: 50%; transform: translateX(-50%);
        width: 100px; height: 10px; border-radius: 99px;
        background: linear-gradient(90deg, #1e293b, #475569, #1e293b);
        border: 1px solid rgba(250,204,21,0.45);
        box-shadow: 0 0 12px rgba(250,204,21,0.35);
      }
      .xp-podium-cap-top { top: -3px; }
      .xp-podium-cap-bot { bottom: -3px; }
      .xp-level-row {
        position: relative; z-index: 2;
        display: flex; align-items: center; justify-content: center; gap: 12px;
        min-height: 92px;
      }
      .xp-lvl-shield {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        color: #f8fafc; font-weight: 800; position: relative; cursor: pointer;
        background: transparent; border: none; padding: 0;
        transition: transform 0.16s ease, opacity 0.16s ease;
      }
      .xp-lvl-shield:active { transform: scale(0.92); }
      .xp-lvl-shield .shield-body {
        display: flex; align-items: center; justify-content: center;
        clip-path: polygon(50% 0%, 93% 20%, 84% 76%, 50% 100%, 16% 76%, 7% 20%);
        font-weight: 900; box-shadow: 0 6px 14px rgba(0,0,0,0.4);
      }
      .xp-lvl-side-far .shield-body { width: 32px; height: 34px; font-size: 13px; background: linear-gradient(135deg,#d97706,#92400e); opacity: 0.78; }
      .xp-lvl-side-near .shield-body { width: 42px; height: 45px; font-size: 16px; background: linear-gradient(135deg,#06b6d4,#0e7490); opacity: 0.92; }
      .xp-lvl-locked .shield-body { background: linear-gradient(135deg,#475569,#1e293b) !important; color: #cbd5e1; opacity: 0.75; }
      .xp-lvl-center .shield-body {
        width: 62px; height: 66px; font-size: 24px;
        background: linear-gradient(135deg,#c084fc,#7c3aed,#4f46e5);
        box-shadow: 0 0 22px rgba(168,85,247,0.65);
      }
      .xp-lvl-my-tag {
        margin-top: 4px; font-size: 9.5px; font-weight: 800; color: #fde047;
        background: rgba(250,204,21,0.16); border: 1px solid rgba(250,204,21,0.45);
        border-radius: 999px; padding: 1px 6px; white-space: nowrap;
      }
      .xp-lvl-label {
        position: relative; z-index: 2; text-align: center;
        font-size: 15px; font-weight: 800; color: #f8fafc; margin-top: 6px;
        text-shadow: 0 1px 6px rgba(0,0,0,0.6);
      }
      .xp-lvl-sub {
        position: relative; z-index: 2; text-align: center;
        font-size: 11px; color: #cbd5e1; margin-top: 2px;
      }
      .xp-zone-card {
        background: rgba(15,23,42,0.88);
        border: 1px solid rgba(148,163,184,0.2);
        border-radius: 16px; padding: 12px; margin-bottom: 14px;
      }
      .xp-update-banner {
        position: relative; text-align: center;
        background: rgba(30,41,59,0.9);
        border: 1px solid rgba(148,163,184,0.22);
        border-radius: 12px; padding: 10px 30px; margin-bottom: 14px;
      }
      .xp-update-banner small { display: block; font-size: 12px; color: #cbd5e1; }
      .xp-update-banner strong { display: block; font-size: 15px; color: #f8fafc; margin-top: 2px; }
      .xp-zone-info-dot {
        position: absolute; right: 10px; top: 10px;
        width: 20px; height: 20px; border-radius: 50%;
        border: 1px solid #64748b; background: transparent;
        color: #cbd5e1; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      .xp-zone-labels {
        display: grid; grid-template-columns: 25fr 30fr 45fr;
        font-size: 10.5px; text-align: center; margin-bottom: 6px; font-weight: 700;
      }
      .xp-z-dem { color: #f87171; }
      .xp-z-saf { color: #fbbf24; }
      .xp-z-pro { color: #4ade80; }
      .xp-zone-graph {
        position: relative; height: 68px; border-radius: 8px;
        display: grid; grid-template-columns: 25fr 30fr 45fr;
        overflow: visible; margin-bottom: 4px;
      }
      .xp-zg-dem { background: linear-gradient(180deg, rgba(239,68,68,0.03), rgba(239,68,68,0.22)); border-bottom: 6px solid #ef4444; border-radius: 6px 0 0 6px; border-right: 1px dashed rgba(148,163,184,0.22); }
      .xp-zg-saf { background: linear-gradient(180deg, rgba(245,158,11,0.03), rgba(245,158,11,0.22)); border-bottom: 6px solid #f59e0b; border-right: 1px dashed rgba(148,163,184,0.22); }
      .xp-zg-pro { background: linear-gradient(180deg, rgba(34,197,94,0.03), rgba(34,197,94,0.25)); border-bottom: 6px solid #22c55e; border-radius: 0 6px 6px 0; }
      .xp-rank-marker {
        position: absolute; bottom: -4px; transform: translateX(-50%);
        display: flex; flex-direction: column; align-items: center;
        transition: left 0.5s ease; z-index: 4;
      }
      .xp-rank-pill {
        background: linear-gradient(145deg, rgba(15,23,42,0.92), rgba(30,41,59,0.88));
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        border: 1.5px solid var(--rank-accent, #38bdf8);
        color: #f8fafc; font-size: 11.5px; font-weight: 800; letter-spacing: 0.25px;
        font-variant-numeric: tabular-nums; padding: 5px 11px; border-radius: 999px;
        white-space: nowrap; display: inline-flex; align-items: center; gap: 5px;
        box-shadow: 0 6px 18px rgba(2,6,23,0.6), 0 0 14px var(--rank-glow, rgba(56,189,248,0.35)), inset 0 1px 0 rgba(255,255,255,0.18);
      }
      .xp-rank-pill-ico {
        font-size: 9px; line-height: 1; color: var(--rank-accent, #38bdf8);
      }
      .xp-rank-stem {
        width: 1.5px; height: 11px;
        background: linear-gradient(180deg, var(--rank-accent, #38bdf8), rgba(255,255,255,0.85));
        opacity: 0.9;
      }
      .xp-rank-dot {
        width: 11px; height: 11px; border-radius: 50%;
        background: var(--rank-accent, #38bdf8); border: 2px solid #f8fafc;
        box-shadow: 0 0 0 3px var(--rank-glow, rgba(56,189,248,0.35)), 0 0 12px var(--rank-accent, #38bdf8);
      }
      .xp-zone-scale {
        display: flex; justify-content: space-between;
        font-size: 10.5px; color: #94a3b8; margin-top: 6px; padding: 0 2px;
      }
      .xp-pw-row {
        display: flex; align-items: center; justify-content: space-between;
        background: rgba(30,41,59,0.88);
        border: 1px solid rgba(148,163,184,0.16);
        border-radius: 14px; padding: 10px 12px; margin-bottom: 9px;
        cursor: pointer; transition: transform 0.12s ease, border-color 0.15s ease;
      }
      .xp-pw-row:active { transform: scale(0.985); }
      .xp-pw-rleft { display: flex; align-items: center; gap: 10px; min-width: 0; }
      @keyframes fbCrestGlow1 {
        0%, 100% { filter: drop-shadow(0 0 5px rgba(250,204,21,0.75)) drop-shadow(0 0 12px rgba(245,158,11,0.45)); transform: scale(1); }
        50% { filter: drop-shadow(0 0 10px rgba(254,240,138,1)) drop-shadow(0 0 18px rgba(245,158,11,0.85)); transform: scale(1.06); }
      }
      @keyframes fbCrestGlow2 {
        0%, 100% { filter: drop-shadow(0 0 5px rgba(226,232,240,0.7)) drop-shadow(0 0 10px rgba(148,163,184,0.4)); transform: scale(1); }
        50% { filter: drop-shadow(0 0 9px rgba(255,255,255,0.95)) drop-shadow(0 0 16px rgba(148,163,184,0.75)); transform: scale(1.05); }
      }
      @keyframes fbCrestGlow3 {
        0%, 100% { filter: drop-shadow(0 0 5px rgba(251,146,60,0.75)) drop-shadow(0 0 10px rgba(234,88,12,0.45)); transform: scale(1); }
        50% { filter: drop-shadow(0 0 9px rgba(253,186,116,1)) drop-shadow(0 0 16px rgba(234,88,12,0.8)); transform: scale(1.05); }
      }
      .xp-medal-crest {
        width: 50px; height: 50px; flex-shrink: 0; margin-right: -4px;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .xp-medal-crest.c-1 { animation: fbCrestGlow1 2.2s ease-in-out infinite; }
      .xp-medal-crest.c-2 { animation: fbCrestGlow2 2.5s ease-in-out infinite; }
      .xp-medal-crest.c-3 { animation: fbCrestGlow3 2.5s ease-in-out infinite; }
      .xp-av-box {
        position: relative; width: 48px; height: 48px; flex-shrink: 0;
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        background: #1e293b; border: 2px solid rgba(148,163,184,0.35);
      }
      .xp-av-box.rank-1 {
        border: 3px solid #facc15;
        box-shadow: 0 0 16px rgba(250,204,21,0.85), 0 0 26px rgba(245,158,11,0.45), inset 0 0 8px rgba(250,204,21,0.35);
      }
      .xp-av-box.rank-2 {
        border: 3px solid #e2e8f0;
        box-shadow: 0 0 15px rgba(226,232,240,0.8), 0 0 24px rgba(148,163,184,0.4), inset 0 0 7px rgba(226,232,240,0.3);
      }
      .xp-av-box.rank-3 {
        border: 3px solid #fb923c;
        box-shadow: 0 0 15px rgba(251,146,60,0.82), 0 0 24px rgba(234,88,12,0.42), inset 0 0 7px rgba(251,146,60,0.3);
      }
      .xp-av-inner {
        width: 100%; height: 100%; border-radius: 50%; overflow: hidden;
        display: flex; align-items: center; justify-content: center; font-size: 18px;
      }
      .xp-av-inner img, .xp-av-inner svg {
        width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block;
      }
      .xp-av-badge {
        position: absolute; right: -4px; bottom: -2px;
        min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px;
        font-size: 10px; font-weight: 900; line-height: 18px; text-align: center;
        color: #0f172a; background: #cbd5e1; border: 1.5px solid #0b1120;
        box-shadow: 0 2px 6px rgba(0,0,0,0.45);
      }
      .xp-av-badge.b-1 { background: linear-gradient(135deg,#fde047,#f59e0b); color: #451a03; }
      .xp-av-badge.b-2 { background: linear-gradient(135deg,#f8fafc,#94a3b8); color: #0f172a; }
      .xp-av-badge.b-3 { background: linear-gradient(135deg,#fdba74,#ea580c); color: #431407; }
      .xp-av-badge.b-n { background: #334155; color: #f8fafc; border-color: #64748b; }
      .xp-av-badge.b-1::after,
      .xp-av-badge.b-2::after,
      .xp-av-badge.b-3::after {
        content: "";
        position: absolute;
        left: 50%;
        bottom: -7px;
        transform: translateX(-50%);
        width: 14px;
        height: 9px;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 68%, 0 100%);
        z-index: -1;
      }
      .xp-av-badge.b-1 {
        min-width: 21px; height: 21px; line-height: 19px; font-size: 11px;
        border: 1.5px solid #fef9c3;
        box-shadow: 0 0 10px rgba(250, 204, 21, 0.9);
      }
      .xp-av-badge.b-1::after { background: linear-gradient(180deg, #ef4444, #991b1b); }
      .xp-av-badge.b-2 {
        min-width: 21px; height: 21px; line-height: 19px; font-size: 11px;
        border: 1.5px solid #ffffff;
        box-shadow: 0 0 9px rgba(226, 232, 240, 0.85);
      }
      .xp-av-badge.b-2::after { background: linear-gradient(180deg, #38bdf8, #0369a1); }
      .xp-av-badge.b-3 {
        min-width: 21px; height: 21px; line-height: 19px; font-size: 11px;
        border: 1.5px solid #ffedd5;
        box-shadow: 0 0 9px rgba(251, 146, 60, 0.85);
      }
      .xp-av-badge.b-3::after { background: linear-gradient(180deg, #f59e0b, #9a3412); }
      .fb-pub-prof-ov {
        position: fixed; inset: 0; z-index: 100250;
        background: #070b14; color: #f8fafc;
        overflow-y: auto; -webkit-overflow-scrolling: touch;
        display: flex; flex-direction: column;
      }
      .fb-pub-prof-top {
        position: sticky; top: 0; z-index: 10;
        display: flex; align-items: center; gap: 10px;
        padding: calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px;
        background: linear-gradient(90deg,#252068 0%,#172554 100%);
        border-bottom: 1px solid rgba(165,180,252,0.18);
      }
      .fb-pub-prof-back {
        width: 36px; height: 36px; border-radius: 10px;
        border: 1px solid rgba(148,163,184,0.28);
        background: rgba(30,41,59,0.85); color: #f8fafc;
        font-size: 20px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .fb-pub-prof-body {
        width: 100%; max-width: 480px; margin: 0 auto; padding: 0 0 36px; box-sizing: border-box;
      }
      .fb-pub-prof-hero {
        background: linear-gradient(165deg,#252068 0%,#172554 58%,#111c3a 100%);
        padding: 24px 16px 24px; border-radius: 0 0 28px 28px;
        border-bottom: 1.5px solid rgba(251,191,36,0.38);
        box-shadow: 0 12px 30px rgba(0,0,0,0.4);
        position: relative; overflow: hidden; text-align: center;
      }
      .fb-pub-prof-hero.fb-theme-y1{background:linear-gradient(165deg,#450a0a 0%,#7f1d1d 55%,#1f0909 100%)!important;border-bottom-color:#f87171!important;}
      .fb-pub-prof-hero.fb-theme-y2{background:linear-gradient(165deg,#2e1065 0%,#4c1d95 55%,#130a24 100%)!important;border-bottom-color:#c084fc!important;}
      .fb-pub-prof-hero.fb-theme-y3{background:linear-gradient(165deg,#022c22 0%,#065f46 55%,#041712 100%)!important;border-bottom-color:#34d399!important;}
      .fb-pub-prof-hero.fb-theme-y4{background:linear-gradient(165deg,#082f49 0%,#0369a1 55%,#061826 100%)!important;border-bottom-color:#38bdf8!important;}
      .fb-pub-prof-hero.fb-theme-y5{background:linear-gradient(165deg,#500724 0%,#831843 55%,#1c0610 100%)!important;border-bottom-color:#f472b6!important;}
      .fb-pub-prof-hero.fb-theme-y6{background:linear-gradient(165deg,#431407 0%,#9a3412 55%,#1a0a04 100%)!important;border-bottom-color:#fb923c!important;}
      .fb-pub-prof-hero.fb-theme-y7{background:linear-gradient(165deg,#083344 0%,#0e7490 55%,#05171f 100%)!important;border-bottom-color:#22d3ee!important;}
      .fb-pub-prof-hero.fb-theme-y8{background:linear-gradient(165deg,#4c0519 0%,#9f1239 55%,#1a050b 100%)!important;border-bottom-color:#fb7185!important;}
      .fb-pub-prof-hero.fb-theme-y9{background:linear-gradient(165deg,#18181b 0%,#422006 55%,#09090b 100%)!important;border-bottom-color:#facc15!important;}
      .fb-pub-prof-hero.fb-theme-y10{background:linear-gradient(165deg,#09090b 0%,#451a03 45%,#78350f 100%)!important;border-bottom:2px solid #fde047!important;box-shadow:0 0 42px rgba(250,204,21,0.45)!important;}
      .fb-pub-av-wrap { position: relative; width: 112px; height: 112px; margin: 14px auto 14px; }
      .fb-pub-av-circle {
        width: 112px; height: 112px; border-radius: 50%; overflow: hidden;
        border: 3px solid #67d5ff; background: #1e293b;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 0 18px rgba(103,213,255,0.35), 0 8px 24px rgba(0,0,0,0.4);
        position: relative; z-index: 2;
      }
      .fb-pub-av-circle img, .fb-pub-av-circle svg { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
      .fb-pub-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; text-align: left; }
      .fb-pub-stat {
        background: rgba(255,255,255,0.08); border: 1px solid rgba(199,210,254,0.24);
        border-radius: 16px; padding: 14px; backdrop-filter: blur(6px);
      }
      .fb-pub-stat-lbl { font-size: 12px; color: #c7d2fe; font-weight: 600; margin-bottom: 6px; }
      .fb-pub-stat-val { font-size: 20px; font-weight: 800; color: #ffffff; display: flex; align-items: center; gap: 6px; }
      .xp-pw-row.xp-pw-me {
        border: 1.5px solid #38bdf8;
        background: rgba(56,189,248,0.14);
        box-shadow: 0 0 14px rgba(56,189,248,0.2);
      }
      .xp-pw-rleft { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .xp-rank-hex {
        width: 34px; height: 34px; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
        font-weight: 900; font-size: 14px; color: #0f172a;
        clip-path: polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%);
      }
      .xp-hex-1 { background: linear-gradient(135deg,#fde047,#f59e0b); }
      .xp-hex-2 { background: linear-gradient(135deg,#60a5fa,#2563eb); color: #ffffff; }
      .xp-hex-3 { background: linear-gradient(135deg,#4ade80,#16a34a); color: #ffffff; }
      .xp-rank-sq {
        width: 32px; height: 32px; flex-shrink: 0; border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        font-weight: 800; font-size: 13px; color: #cbd5e1;
        background: rgba(15,23,42,0.85); border: 1px solid rgba(148,163,184,0.25);
      }
      .xp-pw-name {
        font-size: 14.5px; font-weight: 700; color: #f8fafc;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .xp-pw-lvl-sub { font-size: 11px; color: #94a3b8; display: block; margin-top: 1px; }
      .xp-pw-rright { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
      .xp-pw-pts { font-size: 16px; font-weight: 900; color: #f8fafc; }
      .xp-pw-chip {
        width: 28px; height: 28px; font-size: 9px; font-weight: 900;
        color: #e2e8f0; background: linear-gradient(135deg,#475569,#334155);
        border: 1px solid rgba(148,163,184,0.35);
        display: flex; align-items: center; justify-content: center;
        clip-path: polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%);
      }
    `;
    document.head.appendChild(st);
  }

  function calcNumericLevel(xp) {
    return Math.max(1, Math.min(20, Math.floor((xp || 0) / 200) + 1));
  }

  var PROMO_MIN_XP = 100;
  var SAFETY_MIN_XP = 50;

  function getZoneBounds(total) {
    var t = Math.max(1, parseInt(total, 10) || 1);
    if (t <= 3) {
      return { total: t, promoEnd: 1, safetyEnd: Math.max(1, t - 1) };
    }
    var promoEnd = Math.min(t, 15);
    var safetyEnd = Math.min(t, 40);
    if (safetyEnd <= promoEnd) {
      safetyEnd = Math.min(t, promoEnd + 1);
    }
    return { total: t, promoEnd: promoEnd, safetyEnd: safetyEnd };
  }

  function getZoneForRank(rank, total, xp) {
    var xpNum = parseInt(xp, 10);
    var hasXp = !isNaN(xpNum);
    if (hasXp && xpNum < SAFETY_MIN_XP) {
      return "demotion";
    }
    var b = getZoneBounds(total);
    if (rank <= b.promoEnd) {
      if (hasXp && xpNum < PROMO_MIN_XP) {
        return "safety";
      }
      return "promotion";
    }
    if (rank <= b.safetyEnd) return "safety";
    return "demotion";
  }

  function getMarkerPercent(rank, total, xp) {
    var t = Math.max(1, parseInt(total, 10) || 1);
    var r = Math.max(1, Math.min(t, parseInt(rank, 10) || 1));
    var zone = getZoneForRank(r, t, xp);
    if (t === 1) return zone === "demotion" ? 14 : 84;
    var b = getZoneBounds(t);
    if (zone === "demotion") {
      var dSpan = Math.max(1, t - b.safetyEnd);
      var dPos = (t - r) / dSpan;
      return Math.max(4, Math.min(24, 4 + dPos * 20));
    }
    if (zone === "safety") {
      var sSpan = Math.max(1, b.safetyEnd - b.promoEnd);
      var sPos = (b.safetyEnd - r) / sSpan;
      return Math.max(26, Math.min(54, 26 + sPos * 28));
    }
    var pSpan = Math.max(1, b.promoEnd);
    var pPos = (b.promoEnd - r) / pSpan;
    return Math.max(56, Math.min(95, 56 + pPos * 39));
  }

  var _fbLbCache = null;
  var _fbLbViewLevel = null;

  window.fbOpenPublicProfileModal = function (u) {
    if (!u) return;
    var old = document.getElementById("fbPubProfileOverlay");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var msBase = Math.max(u.streak || 0, u.bestStreak || 0);
    var tier = (typeof window.fbGetStreakTier === "function") ? window.fbGetStreakTier(msBase) : null;
    var themeCls = (tier && tier.id && tier.id.charAt(0) === "y") ? (" fb-theme-" + tier.id) : "";
    var isKing10 = Boolean(tier && tier.id === "y10");
    var badgeSvg = (tier && typeof window.fbRenderStreakBadge === "function") ? window.fbRenderStreakBadge(tier.id, 18) : "";
    var streakChip = tier
      ? '<div style="margin:6px auto 0;display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:999px;background:rgba(250,204,21,0.16);border:1px solid rgba(251,191,36,0.55);color:#fef08a;font-size:12px;font-weight:800;">' + badgeSvg + ' ' + escapeHtml(tier.name) + '</div>'
      : '';

    var avHtml = '<span style="font-size:44px;">🎓</span>';
    if (u.avatarId && typeof window.fbGetAvatarHtml === "function") {
      var a = window.fbGetAvatarHtml(u.avatarId);
      if (a) avHtml = a;
    }

    var solved = 0;
    var acc = "—";
    if (u.stats && typeof u.stats === "object") {
      var c = Number(u.stats.correct) || 0;
      var w = Number(u.stats.wrong) || 0;
      var sk = Number(u.stats.skipped) || 0;
      solved = c + w;
      var tot = solved + sk;
      if (tot > 0) acc = Math.round((c / tot) * 100) + "%";
    }
    if (solved === 0 && (u.solved || u.acc)) {
      solved = parseInt(u.solved || 0, 10) || 0;
      var accNum = parseInt(String(u.acc || 0).replace(/[^\d]/g, ""), 10) || 0;
      if (solved > 0 || accNum > 0) acc = accNum + "%";
    }

    var timeSpentText = formatTimeSpent(u.timeSpentSec || 0);

    var fbIdText = String(u.fbId || "").trim();
    var fbIdHtml = fbIdText
      ? '<div style="margin-top:8px;display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;background:rgba(15,23,42,0.65);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;font-size:11.5px;font-weight:800;font-family:monospace;letter-spacing:0.4px;">🆔 ' + escapeHtml(fbIdText) + '</div>'
      : '';

    var verifiedTickSvg = '<svg width="23" height="23" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" title="Focus Board Verified Student" aria-label="Verified" style="display:inline-block;vertical-align:middle;flex-shrink:0;filter:drop-shadow(0 2px 5px rgba(14,165,233,0.45));"><defs><linearGradient id="fbPubVTickBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><path d="M 24.00,2.60 L 25.75,3.98 L 27.04,6.77 L 28.19,8.35 L 29.99,7.56 L 32.49,5.78 L 34.70,5.47 L 35.53,7.54 L 35.25,10.59 L 35.46,12.54 L 37.41,12.75 L 40.46,12.47 L 42.53,13.30 L 42.22,15.51 L 40.44,18.01 L 39.65,19.81 L 41.23,20.96 L 44.02,22.25 L 45.40,24.00 L 44.02,25.75 L 41.23,27.04 L 39.65,28.19 L 40.44,29.99 L 42.22,32.49 L 42.53,34.70 L 40.46,35.53 L 37.41,35.25 L 35.46,35.46 L 35.25,37.41 L 35.53,40.46 L 34.70,42.53 L 32.49,42.22 L 29.99,40.44 L 28.19,39.65 L 27.04,41.23 L 25.75,44.02 L 24.00,45.40 L 22.25,44.02 L 20.96,41.23 L 19.81,39.65 L 18.01,40.44 L 15.51,42.22 L 13.30,42.53 L 12.47,40.46 L 12.75,37.41 L 12.54,35.46 L 10.59,35.25 L 7.54,35.53 L 5.47,34.70 L 5.78,32.49 L 7.56,29.99 L 8.35,28.19 L 6.77,27.04 L 3.98,25.75 L 2.60,24.00 L 3.98,22.25 L 6.77,20.96 L 8.35,19.81 L 7.56,18.01 L 5.78,15.51 L 5.47,13.30 L 7.54,12.47 L 10.59,12.75 L 12.54,12.54 L 12.75,10.59 L 12.47,7.54 L 13.30,5.47 L 15.51,5.78 L 18.01,7.56 L 19.81,8.35 L 20.96,6.77 L 22.25,3.98 Z" fill="url(#fbPubVTickBlue)" stroke="#bae6fd" stroke-width="1.4"/><path d="M16 24.5 L21.6 30.2 L32.8 18.4" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var ov = document.createElement("div");
    ov.id = "fbPubProfileOverlay";
    ov.className = "fb-pub-prof-ov";
    ov.innerHTML =
      '<div class="fb-pub-prof-top">' +
        '<button type="button" class="fb-pub-prof-back" id="fbPubProfBackBtn">←</button>' +
        '<h2 style="margin:0;font-size:18px;font-weight:800;color:#f8fafc;">Student Profile</h2>' +
        '<span style="margin-left:auto;font-size:12px;font-weight:800;color:#fde047;background:rgba(245,158,11,0.18);border:1px solid rgba(251,191,36,0.45);padding:5px 10px;border-radius:999px;">Rank #' + (u.rank || 1) + '</span>' +
      '</div>' +
      '<div class="fb-pub-prof-body">' +
        '<div class="fb-pub-prof-hero' + themeCls + '">' +
          '<div class="fb-pub-av-wrap">' +
            (isKing10 ? '<div class="fb-king-smoke"></div><div class="fb-king-crown">👑</div>' : '') +
            '<div class="fb-pub-av-circle">' + avHtml + '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:center;gap:7px;margin-bottom:8px;">' +
            '<h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">' + escapeHtml(u.name || "Student") + '</h1>' +
            verifiedTickSvg +
          '</div>' +
          '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">' +
            '<span style="font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;background:rgba(245,158,11,0.18);color:#fde68a;border:1px solid rgba(245,158,11,0.4);">🏅 Level ' + (u.level || 1) + '</span>' +
            '<span style="font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;background:rgba(99,102,241,0.18);color:#c7d2fe;border:1px solid rgba(99,102,241,0.4);">✅ Class ' + escapeHtml(u.cls || "12th Arts") + '</span>' +
          '</div>' +
          streakChip +
          (fbIdHtml ? '<div style="margin-top:2px;">' + fbIdHtml + '</div>' : '') +
          '<div class="fb-pub-grid">' +
            '<div class="fb-pub-stat"><div class="fb-pub-stat-lbl">Total XP</div><div class="fb-pub-stat-val">⚡ ' + (u.xp || 0) + '</div></div>' +
            '<div class="fb-pub-stat"><div class="fb-pub-stat-lbl">Current Streak</div><div class="fb-pub-stat-val">🔥 ' + (u.streak || 0) + ' दिन</div></div>' +
            '<div class="fb-pub-stat"><div class="fb-pub-stat-lbl">Questions Solved</div><div class="fb-pub-stat-val">📝 ' + solved + '</div></div>' +
            '<div class="fb-pub-stat"><div class="fb-pub-stat-lbl">Accuracy</div><div class="fb-pub-stat-val">🎯 ' + escapeHtml(acc) + '</div></div>' +
            '<div class="fb-pub-stat" style="grid-column:1 / -1;"><div class="fb-pub-stat-lbl">Time Spent in App</div><div class="fb-pub-stat-val">⏱️ ' + escapeHtml(timeSpentText) + '</div></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById("fbPubProfBackBtn").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
  };

  window.showXpZoneRules = function () {
    alert(
      "🏆 XP Leaderboard 10-Day Rules:\n\n" +
      "• Promotion Zone (हरा): Rank 1–15 aur 100+ XP (10 दिन बाद Level +1 और XP 0 से शुरू)।\n" +
      "• Safety Zone (पीला): Rank 1–15 (50–99 XP) या Rank 16–40 (50+ XP) (वही Level, XP जैसा है वैसा ही)।\n" +
      "• Demotion Zone (लाल): Rank 40+ या 50 से कम XP (10 दिन बाद Level -1, Level 1 से नीचे नहीं, XP जैसा है वैसा ही)।\n\n" +
      "सही Quiz जवाब पर +2 XP और गलत जवाब पर +1 XP मिलते हैं! (Skip पर 0 XP)"
    );
  };

  async function fbResetPromotionXpForNewSeason(rows, uid) {
    var total = (rows && rows.length) ? rows.length : 1;
    var promotedIds = {};

    rows.forEach(function (item, idx) {
      if (!item || !item.id) return;
      var z = getZoneForRank(idx + 1, total, item.xp);
      if (z === "promotion") {
        promotedIds[item.id] = true;
      }
    });

    if (uid && promotedIds[uid]) {
      try {
        localStorage.setItem("studentXP", "0");
        localStorage.setItem("fb_xp_spent_v1", "0");
      } catch (e) {}
      renderHomeXP();
      await syncUserToFirebase(0);
    }

    if (typeof dbURL !== "undefined" && Array.isArray(rows)) {
      await Promise.allSettled(
        rows.map(function (item) {
          if (!item || !item.id || !promotedIds[item.id]) return Promise.resolve();
          var idEnc = encodeURIComponent(item.id);
          return Promise.allSettled([
            fetch(dbURL + "/xp_leaderboard/" + idEnc + ".json", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ xp: 0, updatedAt: Date.now() })
            }),
            (String(item.id).indexOf("ph_") === 0 || String(item.id).indexOf("em_") === 0)
              ? fetch(dbURL + "/users/" + idEnc + ".json", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ xp: 0, updatedAt: Date.now() })
                })
              : Promise.resolve()
          ]);
        })
      );
    }
  }

  async function syncSeasonState(rows) {
    var TEN_DAYS = 10 * 24 * 60 * 60 * 1000;
    var now = Date.now();
    var season = null;
    try {
      var sRes = await fetch(dbURL + "/xp_season.json");
      season = await sRes.json();
    } catch (e) {}

    if (!season || !season.startAt) {
      season = { number: 1, startAt: now, endAt: now + TEN_DAYS, levels: {} };
      try {
        await fetch(dbURL + "/xp_season.json", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(season)
        });
      } catch (e) {}
      return season;
    }

    if (!season.levels) season.levels = {};

    if (now >= (season.endAt || (season.startAt + TEN_DAYS))) {
      var total = rows.length || 1;
      rows.forEach(function (item, idx) {
        if (!item || !item.id) return;
        var curLvl = ((parseInt(season.number, 10) || 1) <= 1) ? 1 : (parseInt(season.levels[item.id], 10) || 1);
        var z = getZoneForRank(idx + 1, total, item.xp);
        if (z === "promotion") curLvl = Math.min(20, curLvl + 1);
        else if (z === "demotion") curLvl = Math.max(1, curLvl - 1);
        season.levels[item.id] = curLvl;
      });
      season.number = (season.number || 1) + 1;
      season.startAt = now;
      season.endAt = now + TEN_DAYS;
      try {
        await fetch(dbURL + "/xp_season.json", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(season)
        });
      } catch (e) {}

      await fbResetPromotionXpForNewSeason(rows, getStudentId());
    }
    return season;
  }

  function formatCountdown(endAt) {
    var diff = Math.max(0, (endAt || Date.now()) - Date.now());
    var days = Math.ceil(diff / (24 * 60 * 60 * 1000));
    if (days >= 1) return days + (days === 1 ? " day" : " days");
    var hrs = Math.max(1, Math.ceil(diff / (60 * 60 * 1000)));
    return hrs + (hrs === 1 ? " hour" : " hours");
  }

  function ensureXpScreen() {
    ensureXpPwStyles();
    var sc = document.getElementById("xpLeaderboardScreen");
    if (sc) return sc;
    var container = document.querySelector(".app-container");
    if (!container) return null;
    sc = document.createElement("div");
    sc.id = "xpLeaderboardScreen";
    sc.className = "hidden";
    sc.innerHTML =
      '<div class="xp-pw-header">' +
      '  <div class="xp-pw-head-left">' +
      '    <button type="button" class="xp-pw-back" onclick="goHome()">←</button>' +
      '    <h2 class="xp-pw-title">Leaderboard</h2>' +
      '  </div>' +
      '  <div class="xp-pw-icons">' +
      '    <button type="button" class="xp-pw-icon-btn" onclick="openXpLeaderboard()" title="Refresh">↻</button>' +
      '    <button type="button" class="xp-pw-icon-btn" onclick="showXpZoneRules()" title="Rules">ⓘ</button>' +
      '  </div>' +
      '</div>' +
      '<div id="xpPodiumBox" class="xp-podium-wrap"></div>' +
      '<div id="xpZoneBox" class="xp-zone-card"></div>' +
      '<div id="xpLeaderboardList"></div>';
    container.appendChild(sc);
    return sc;
  }

  function renderLeaderboardForLevel(targetLevel) {
    if (!_fbLbCache) return;
    var c = _fbLbCache;
    var podiumEl = document.getElementById("xpPodiumBox");
    var zoneEl = document.getElementById("xpZoneBox");
    var listEl = document.getElementById("xpLeaderboardList");
    if (!podiumEl || !zoneEl || !listEl) return;

    var myLevel = c.myLevel;
    var viewLevel = Math.max(1, parseInt(targetLevel || myLevel || 1, 10) || 1);
    _fbLbViewLevel = viewLevel;

    var allRows = c.rows;
    var season = c.season;
    var uid = c.uid;
    var myCls = c.myCls;
    var myXP = c.myXP;

    function getItemLevel(item) {
      if (item.id === uid) return myLevel;
      return Math.max(1, parseInt((season.levels && season.levels[item.id]) || item.lvlNum || 1, 10) || 1);
    }

    var levelRows = allRows.filter(function (r) {
      return getItemLevel(r) === viewLevel;
    });
    if (!levelRows.length) {
      levelRows = allRows.slice();
    }

    var myIdx = levelRows.findIndex(function (r) { return r && r.id === uid; });
    var total = levelRows.length || 1;
    var myRank = myIdx !== -1 ? myIdx + 1 : 1;

    var shieldsHtml = "";
    [-2, -1, 0, 1, 2].forEach(function (offset) {
      var lvl = viewLevel + offset;
      if (lvl < 1) {
        shieldsHtml += '<div class="xp-lvl-shield xp-lvl-side-far" style="visibility:hidden;"><div class="shield-body">-</div></div>';
        return;
      }
      var cls = offset === 0 ? "xp-lvl-center" : (Math.abs(offset) === 1 ? "xp-lvl-side-near" : "xp-lvl-side-far");
      if (lvl !== myLevel) cls += " xp-lvl-locked";
      var myTag = (lvl === myLevel) ? '<span class="xp-lvl-my-tag">तुम्हारा Lv</span>' : '';
      shieldsHtml +=
        '<button type="button" class="xp-lvl-shield ' + cls + '" data-view-lvl="' + lvl + '" title="Level ' + lvl + ' leaderboard देखें">' +
          '<div class="shield-body">' + lvl + '</div>' +
          myTag +
        '</button>';
    });

    var previewNote = (viewLevel !== myLevel)
      ? ' • <span style="color:#38bdf8;">Preview (तुम्हारा असली Level ' + myLevel + ')</span>'
      : '';

    podiumEl.innerHTML =
      '<div class="xp-podium-beam"><div class="xp-podium-cap-top"></div><div class="xp-podium-cap-bot"></div></div>' +
      '<div class="xp-level-row">' + shieldsHtml + '</div>' +
      '<div class="xp-lvl-label">Level ' + viewLevel + '</div>' +
      '<div class="xp-lvl-sub">⚡ ' + myXP + ' XP • ' + getLevelInfo(myXP) + previewNote + '</div>';

    podiumEl.querySelectorAll("[data-view-lvl]").forEach(function (btn) {
      btn.onclick = function () {
        var nextLvl = parseInt(btn.getAttribute("data-view-lvl"), 10) || myLevel;
        renderLeaderboardForLevel(nextLvl);
      };
    });

    if (!podiumEl.dataset.fbSwipeBound) {
      podiumEl.dataset.fbSwipeBound = "1";
      var touchStartX = 0;
      podiumEl.addEventListener("touchstart", function (e) {
        if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      podiumEl.addEventListener("touchend", function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) < 35) return;
        var cur = _fbLbViewLevel || myLevel;
        if (dx < 0) renderLeaderboardForLevel(cur + 1);
        else renderLeaderboardForLevel(Math.max(1, cur - 1));
      }, { passive: true });
    }

    var b = getZoneBounds(total);
    var pct = getMarkerPercent(myRank, total, myXP);
    var myZone = getZoneForRank(myRank, total, myXP);
    var zoneAccent = myZone === "promotion" ? "#34d399" : (myZone === "safety" ? "#fbbf24" : "#fb7185");
    var zoneGlow = myZone === "promotion" ? "rgba(52,211,153,0.38)" : (myZone === "safety" ? "rgba(251,191,36,0.36)" : "rgba(251,113,133,0.38)");
    var zoneIco = myZone === "promotion" ? "▲" : (myZone === "safety" ? "◆" : "▼");
    var leftLabel = total;
    var midLabel = b.safetyEnd;
    var proLabel = b.promoEnd;

    zoneEl.innerHTML =
      '<div class="xp-update-banner">' +
      '  <small>Leaderboard updates in</small>' +
      '  <strong>' + formatCountdown(season.endAt) + '</strong>' +
      '  <button type="button" class="xp-zone-info-dot" onclick="showXpZoneRules()">i</button>' +
      '</div>' +
      '<div class="xp-zone-labels">' +
      '  <span class="xp-z-dem">Demotion zone</span>' +
      '  <span class="xp-z-saf">Safety zone</span>' +
      '  <span class="xp-z-pro">Promotion zone</span>' +
      '</div>' +
      '<div class="xp-zone-graph">' +
      '  <div class="xp-zg-dem"></div>' +
      '  <div class="xp-zg-saf"></div>' +
      '  <div class="xp-zg-pro"></div>' +
      '  <div class="xp-rank-marker" style="left:' + pct + '%;--rank-accent:' + zoneAccent + ';--rank-glow:' + zoneGlow + ';">' +
      '    <div class="xp-rank-pill"><span class="xp-rank-pill-ico">' + zoneIco + '</span>Rank #' + myRank + '</div>' +
      '    <div class="xp-rank-stem"></div>' +
      '    <div class="xp-rank-dot"></div>' +
      '  </div>' +
      '</div>' +
      '<div class="xp-zone-scale">' +
      '  <span>' + leftLabel + '</span><span>Ranks</span>' +
      '  <span>' + midLabel + '</span><span>Ranks</span>' +
      '  <span>' + proLabel + '</span><span>Ranks</span><span>1</span>' +
      '</div>';

    listEl.innerHTML = "";
    if (levelRows.length === 0) {
      listEl.innerHTML = '<p style="color:#94a3b8;font-size:13px;">Is level mein abhi koi ranking data nahi hai.</p>';
      return;
    }
    levelRows.slice(0, 50).forEach(function (item, idx) {
      var row = document.createElement("div");
      var isMe = item.id === uid;
      row.className = "xp-pw-row" + (isMe ? " xp-pw-me" : "");
      var rank = idx + 1;
      var crestSvg = "";
      if (rank === 1) {
        crestSvg = '<span class="xp-medal-crest c-1"><svg width="50" height="50" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fbL1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="45%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M16 44 C8 34, 9 20, 19 13" fill="none" stroke="url(#fbL1)" stroke-width="3.2" stroke-linecap="round"/><path d="M48 44 C56 34, 55 20, 45 13" fill="none" stroke="url(#fbL1)" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="12" cy="36" rx="5" ry="2.6" transform="rotate(-35 12 36)" fill="url(#fbL1)"/><ellipse cx="10" cy="27" rx="5" ry="2.6" transform="rotate(-15 10 27)" fill="url(#fbL1)"/><ellipse cx="14" cy="19" rx="4.6" ry="2.4" transform="rotate(15 14 19)" fill="url(#fbL1)"/><ellipse cx="52" cy="36" rx="5" ry="2.6" transform="rotate(35 52 36)" fill="url(#fbL1)"/><ellipse cx="54" cy="27" rx="5" ry="2.6" transform="rotate(15 54 27)" fill="url(#fbL1)"/><ellipse cx="50" cy="19" rx="4.6" ry="2.4" transform="rotate(-15 50 19)" fill="url(#fbL1)"/><circle cx="32" cy="32" r="15" fill="url(#fbL1)" stroke="#fef08a" stroke-width="2.2"/><circle cx="32" cy="32" r="11" fill="#78350f" stroke="#fde047" stroke-width="1.2"/><polygon points="32,22 35.1,28.5 42.2,29.5 37,34.4 38.3,41.5 32,38 25.7,41.5 27,34.4 21.8,29.5 28.9,28.5" fill="#fef08a"/></svg></span>';
      } else if (rank === 2) {
        crestSvg = '<span class="xp-medal-crest c-2"><svg width="50" height="50" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fbL2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs><path d="M4 25 L18 20 L21 28 L12 34 L4 31 Z" fill="url(#fbL2)" stroke="#f8fafc" stroke-width="1"/><path d="M60 25 L46 20 L43 28 L52 34 L60 31 Z" fill="url(#fbL2)" stroke="#f8fafc" stroke-width="1"/><path d="M9 35 L19 32 L21 38 L13 42 Z" fill="#94a3b8"/><path d="M55 35 L45 32 L43 38 L51 42 Z" fill="#94a3b8"/><polygon points="32,14 47,22 47,42 32,50 17,42 17,22" fill="url(#fbL2)" stroke="#ffffff" stroke-width="1.8"/><polygon points="32,22 35,28.2 42,29 36.8,33.8 38.2,40.5 32,37 25.8,40.5 27.2,33.8 22,29 29,28.2" fill="#1e293b"/></svg></span>';
      } else if (rank === 3) {
        crestSvg = '<span class="xp-medal-crest c-3"><svg width="50" height="50" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fbL3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient></defs><polygon points="32,10 49,17 54,34 45,49 32,55 19,49 10,34 15,17" fill="url(#fbL3)" stroke="#fdba74" stroke-width="2"/><polygon points="32,16 44,22 48,34 41,45 32,49 23,45 16,34 20,22" fill="#431407" stroke="#fb923c" stroke-width="1.2"/><polygon points="32,22 35.1,28.5 42.2,29.5 37,34.4 38.3,41.5 32,38 25.7,41.5 27,34.4 21.8,29.5 28.9,28.5" fill="#ffedd5"/></svg></span>';
      }
      var avIdUse = item.avatarId || "";
      if (isMe && !avIdUse && typeof window.fbGetMyAvatarId === "function") avIdUse = window.fbGetMyAvatarId();
      var avContent = '<span style="font-size:18px;">🎓</span>';
      if (avIdUse && typeof window.fbGetAvatarHtml === "function") {
        var gAv = window.fbGetAvatarHtml(avIdUse);
        if (gAv) avContent = gAv;
      }
      var rCls = rank <= 3 ? (" rank-" + rank) : "";
      var bCls = rank <= 3 ? (" b-" + rank) : " b-n";
      var badgeHtml = crestSvg +
        '<span class="xp-av-box' + rCls + '">' +
        '  <span class="xp-av-inner">' + avContent + '</span>' +
        '  <span class="xp-av-badge' + bCls + '">' + rank + '</span>' +
        '</span>';

      var rowLvl = getItemLevel(item);
      var rowStreak = Math.max(0, parseInt(item.streak || 0, 10) || 0);
      var rowBest = Math.max(rowStreak, parseInt(item.bestStreak || 0, 10) || 0);
      var rowTimeSec = Math.max(0, parseInt(item.timeSpentSec || 0, 10) || 0);
      if (isMe) {
        try {
          var rgm = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
          var som = JSON.parse(rgm(myCls === "10th" ? "fb_study_streak_v1__c10" : "fb_study_streak_v1") || "{}");
          if (som && typeof som.streak === "number") rowStreak = Math.max(0, som.streak);
          if (som && typeof som.bestStreak === "number") rowBest = Math.max(rowBest, som.bestStreak);
          if (rowStreak > rowBest) rowBest = rowStreak;
        } catch (e) {}
        rowTimeSec = Math.max(rowTimeSec, getTimeSpentSec());
      }
      var msBadgeHtml = "";
      if (typeof window.fbRenderStreakBadge === "function") {
        var svgB = window.fbRenderStreakBadge(rowBest, 21);
        if (svgB) msBadgeHtml = " " + svgB;
      } else if (rowBest >= 100) {
        msBadgeHtml = ' <span class="xp-ms-badge" title="Legend • 100+ दिन">👑</span>';
      }
      row.innerHTML =
        '<div class="xp-pw-rleft">' + badgeHtml +
        '  <div style="min-width:0;display:flex;flex-direction:column;gap:3px;">' +
        '    <div style="display:flex;align-items:center;gap:4px;min-width:0;"><span class="xp-pw-name"></span>' + msBadgeHtml + '</div>' +
        '    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">' +
        '      <span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:99px;background:rgba(250,204,21,0.16);border:1px solid rgba(250,204,21,0.4);color:#fde047;line-height:1.35;">🏅 Lv ' + rowLvl + '</span>' +
        '      <span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:99px;background:rgba(249,115,22,0.16);border:1px solid rgba(251,146,60,0.4);color:#fdba74;line-height:1.35;">🔥 ' + rowStreak + ' दिन</span>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="xp-pw-rright">' +
        '  <span class="xp-pw-pts">' + (item.xp || 0) + '</span>' +
        '  <span class="xp-pw-chip">XP</span>' +
        '</div>';
      row.querySelector(".xp-pw-name").textContent = item.name || "Student";
      row.onclick = (function (stItem, rNum, lNum, sDays, bDays, tSec, isCurrent) {
        return function () {
          if (isCurrent && typeof window.fbOpenProfilePage === "function") {
            wrapProfilePageOpeners();
            window.fbOpenProfilePage();
            flushTimeSpentTick();
            injectOwnTimeIntoProfilePage();
            return;
          }
          window.fbOpenPublicProfileModal({
            id: stItem.id,
            fbId: stItem.fbId || "",
            name: stItem.name || "Student",
            cls: stItem.cls || myCls,
            xp: stItem.xp || 0,
            rank: rNum,
            level: lNum,
            streak: sDays,
            bestStreak: bDays,
            timeSpentSec: tSec,
            avatarId: stItem.avatarId || "",
            stats: stItem.stats || null,
            solved: stItem.solved || 0,
            acc: stItem.acc || 0
          });
        };
      })(item, rank, rowLvl, rowStreak, rowBest, rowTimeSec, isMe);
      listEl.appendChild(row);
    });
  }

  window.openXpLeaderboard = async function () {
    flushTimeSpentTick();
    hideAllScreens();
    setActiveNav("xp");
    var sc = ensureXpScreen();
    if (!sc) return;
    sc.classList.remove("hidden");

    var podiumEl = document.getElementById("xpPodiumBox");
    var zoneEl = document.getElementById("xpZoneBox");
    var listEl = document.getElementById("xpLeaderboardList");
    var uid = getStudentId();
    var myProf = getStudentProfile();
    var myXP = getTotalXP();
    var myCls = String((myProf && myProf.cls) || "").indexOf("10") !== -1 ? "10th" : "12th Arts";
    var titleEl = sc.querySelector(".xp-pw-title");
    if (titleEl) titleEl.textContent = "Leaderboard • " + (myCls === "10th" ? "Class 10th" : "Class 12th");

    podiumEl.innerHTML = '<div class="xp-lvl-label">Level loading...</div>';
    zoneEl.innerHTML = '<p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">10-Day Zone loading...</p>';
    listEl.innerHTML = '<p style="color:#94a3b8;font-size:13px;">Loading XP Ranking...</p>';

    await syncUserToFirebase(myXP);

    try {
      var merged = {};

      function absorbRecord(key, item) {
        if (!item || typeof item !== "object") return;
        var rid = String(item.id || key || "").trim();
        if (!rid || rid === "null" || rid === "undefined") return;
        var rname = String(item.name || "").trim();
        var rcls = String(item.cls || "").indexOf("10") !== -1 ? "10th" : "12th Arts";
        var rxp = parseInt(item.xp, 10);
        if (isNaN(rxp) || rxp < 0) rxp = 0;

        if (!rname && rxp === 0) return;

        var rstreak = parseInt(item.streak, 10);
        if (isNaN(rstreak) || rstreak < 0) rstreak = 0;
        var rlvl = parseInt(item.lvlNum, 10);
        if (isNaN(rlvl) || rlvl < 1) rlvl = 1;
        var rtime = Math.max(0, parseInt(item.timeSpentSec || 0, 10) || 0);

        var existing = merged[rid];
        if (!existing) {
          var rStats = (item.stats && typeof item.stats === "object") ? item.stats : null;
          merged[rid] = {
            id: rid,
            fbId: item.fbId || "",
            name: rname || "Student",
            cls: rcls,
            xp: rxp,
            streak: rstreak,
            bestStreak: Math.max(rstreak, parseInt(item.bestStreak, 10) || 0),
            timeSpentSec: rtime,
            lvlNum: rlvl,
            avatarId: item.avatarId || "",
            stats: rStats,
            solved: parseInt(item.solved || 0, 10) || 0,
            acc: parseInt(String(item.acc || 0).replace(/[^\d]/g, ""), 10) || 0,
            updatedAt: item.updatedAt || 0
          };
        } else {
          if (rxp > existing.xp) existing.xp = rxp;
          if (item.streak !== undefined && (item.updatedAt || 0) >= (existing.updatedAt || 0)) existing.streak = rstreak;
          else if (rstreak > (existing.streak || 0)) existing.streak = rstreak;
          if (rtime > (existing.timeSpentSec || 0)) existing.timeSpentSec = rtime;
          if (rlvl > (existing.lvlNum || 1)) existing.lvlNum = rlvl;
          if (item.cls) existing.cls = rcls;
          if (item.fbId) existing.fbId = item.fbId;
          if (item.avatarId) existing.avatarId = item.avatarId;
          if (item.stats && typeof item.stats === "object") existing.stats = item.stats;
          if (item.solved && parseInt(item.solved, 10) > (existing.solved || 0)) existing.solved = parseInt(item.solved, 10);
          if (item.acc !== undefined && item.acc !== null && String(item.acc).trim() !== "") existing.acc = parseInt(String(item.acc).replace(/[^\d]/g, ""), 10) || existing.acc;
          if ((parseInt(item.bestStreak, 10) || 0) > (existing.bestStreak || 0)) existing.bestStreak = parseInt(item.bestStreak, 10) || 0;
          if (rname && rname !== "Guest Student" && rname !== "Student") {
            existing.name = rname;
          } else if (rname && (!existing.name || existing.name === "Student")) {
            existing.name = rname;
          }
          if ((item.updatedAt || 0) > (existing.updatedAt || 0)) {
            existing.updatedAt = item.updatedAt;
          }
        }
      }

      var fetches = await Promise.all([
        fetch(dbURL + "/xp_leaderboard.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
        fetch(dbURL + "/users.json").then(function (r) { return r.json(); }).catch(function () { return null; })
      ]);

      var lbData = fetches[0];
      var usersData = fetches[1];

      if (lbData && typeof lbData === "object") {
        Object.keys(lbData).forEach(function (k) {
          absorbRecord(k, lbData[k]);
        });
      }
      if (usersData && typeof usersData === "object") {
        Object.keys(usersData).forEach(function (k) {
          absorbRecord(k, usersData[k]);
        });
      }

      var myEntry = merged[uid];
      if (!myEntry) {
        var liveMySt = 0;
        try {
          var rg = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
          var so = JSON.parse(rg(myCls === "10th" ? "fb_study_streak_v1__c10" : "fb_study_streak_v1") || "{}");
          if (so && typeof so.streak === "number") liveMySt = Math.max(0, so.streak);
        } catch (e) {}
        merged[uid] = {
          id: uid,
          name: (myProf.name && myProf.name.trim()) ? myProf.name.trim() : "Guest Student",
          cls: myCls,
          xp: myXP,
          streak: liveMySt,
          timeSpentSec: getTimeSpentSec(),
          lvlNum: Math.max(1, parseInt(window.fbLeaderboardLevel || "1", 10) || 1),
          updatedAt: Date.now()
        };
      } else {
        if (myEntry.xp > myXP) {
          myXP = myEntry.xp;
          try { localStorage.setItem("studentXP", String(myXP)); } catch (e) {}
          renderHomeXP();
        } else {
          myEntry.xp = myXP;
        }
        if (myProf.name && myProf.name !== "Guest Student") {
          myEntry.name = myProf.name;
        }
        myEntry.timeSpentSec = Math.max(myEntry.timeSpentSec || 0, getTimeSpentSec());
      }

      var rows = Object.keys(merged).map(function (k) { return merged[k]; }).filter(function (r) {
        if (!r) return false;
        if (r.id === uid) return true;
        return (r.cls || "12th Arts") === myCls;
      });
      rows.sort(function (a, b) {
        if ((b.xp || 0) !== (a.xp || 0)) return (b.xp || 0) - (a.xp || 0);
        return (a.updatedAt || 0) - (b.updatedAt || 0);
      });

      var season = await syncSeasonState(rows);
      var seasonNum = parseInt(season.number, 10) || 1;
      var myLevel = (seasonNum <= 1) ? 1 : Math.max(1, parseInt(season.levels && season.levels[uid], 10) || 1);
      window.fbLeaderboardLevel = myLevel;
      try { localStorage.setItem("fb_leaderboard_level_v1", String(myLevel)); } catch (e) {}

      myXP = getTotalXP();
      if (myEntry) myEntry.xp = myXP;

      _fbLbCache = {
        rows: rows,
        season: season,
        uid: uid,
        myCls: myCls,
        myXP: myXP,
        myLevel: myLevel
      };
      renderLeaderboardForLevel(myLevel);
    } catch (e) {
      listEl.innerHTML = '<p style="color:#f87171;font-size:13px;">Internet slow hai, XP list load nahi ho saki.</p>';
    }
  };

  function showResultXPBanner(earned, totalXP) {
    var pane = document.getElementById("resSummaryPane");
    if (!pane) return;
    var box = document.getElementById("resXpBanner");
    if (!box) {
      box = document.createElement("div");
      box.id = "resXpBanner";
      box.className = "xp-earned-banner";
      box.onclick = function () {
        openXpLeaderboard();
      };
      pane.insertBefore(box, pane.firstChild);
    }
    box.innerHTML =
      '<div class="xp-earned-left">' +
      "<strong>⚡ +" + earned + " XP Earned!</strong>" +
      "<span>Total: " + totalXP + " XP • Rank dekhne ke liye tap karein →</span>" +
      "</div>" +
      '<span class="xp-level-tag">' + getLevelInfo(totalXP) + "</span>";
  }

  var prevSubmitExam = window.submitExamTest;
  if (typeof prevSubmitExam === "function") {
    window.submitExamTest = async function (auto) {
      var beforeCorrect = 0, beforeWrong = 0;
      if (typeof getStats === "function") {
        var b = getStats();
        beforeCorrect = b.correct || 0;
        beforeWrong = b.wrong || 0;
      }
      await prevSubmitExam(auto);
      var afterCorrect = beforeCorrect, afterWrong = beforeWrong;
      if (typeof getStats === "function") {
        var a = getStats();
        afterCorrect = a.correct || 0;
        afterWrong = a.wrong || 0;
      }
      var newlyCorrect = Math.max(0, afterCorrect - beforeCorrect);
      var newlyWrong = Math.max(0, afterWrong - beforeWrong);
      var earned = (newlyCorrect * 2) + newlyWrong;
      if (earned > 0) {
        var totalXP = addXP(earned);
        showResultXPBanner(earned, totalXP);
      }
    };
  }

  var prevSaveProfile = window.saveProfile;
  if (typeof prevSaveProfile === "function") {
    window.saveProfile = function () {
      var oldProf = getStudentProfile();
      prevSaveProfile();
      var newProf = getStudentProfile();
      if (oldProf.contact) {
        applyProfileToUI(newProf.name, newProf.cls, oldProf.contact);
      }
      syncUserToFirebase(getTotalXP());
    };
  }

  var prevResetPerf = window.resetPerformance;
  if (typeof prevResetPerf === "function") {
    window.resetPerformance = function () {
      prevResetPerf();
      renderHomeXP();
    };
  }

  function ensureQuoteFooter() {
    var home = document.getElementById("homeScreen");
    if (!home || document.getElementById("pwQuoteFooter")) return;
    var box = document.createElement("div");
    box.id = "pwQuoteFooter";
    box.className = "pw-quote-footer";
    box.innerHTML =
      '<div class="pw-quote-text">Padhlo chahe kahi se,<br>Manzil milegi yahi se...</div>' +
      '<div class="pw-quote-from"><span>❤️</span><span>From Focus Board</span></div>';
    home.appendChild(box);
  }

  /* ---------- PDF NOTES SUPPORT (DRIVE LINK + PHONE PDF UPLOAD) ---------- */
  function normalizePdfLink(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    var m = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m && m[1]) {
      return "https://drive.google.com/file/d/" + m[1] + "/view?usp=sharing";
    }
    return u;
  }

  function ensureNotePdfFields() {
    var contentEl = document.getElementById("noteContent");
    if (!contentEl || document.getElementById("notePdfBox")) return;
    var wrap = document.createElement("div");
    wrap.id = "notePdfBox";
    wrap.style.cssText =
      "margin:10px 0;padding:10px;border-radius:12px;" +
      "background:rgba(15,23,42,0.7);border:1px dashed rgba(56,189,248,0.45);";
    wrap.innerHTML =
      '<div style="font-size:12px;font-weight:700;color:#38bdf8;margin-bottom:6px;">📄 PDF Note Jodein (Optional)</div>' +
      '<input type="url" id="notePdfUrl" placeholder="Google Drive ya Direct PDF Link paste karein" style="margin-bottom:8px;" />' +
      '<div style="font-size:11px;color:#94a3b8;margin:4px 0;">— YA phone se PDF file chunein (max 1.5 MB) —</div>' +
      '<input type="file" id="notePdfFile" accept="application/pdf,.pdf" style="font-size:12px;color:#cbd5e1;margin-bottom:2px;" />' +
      '<div id="notePdfPicked" style="font-size:11px;color:#4ade80;margin-top:4px;"></div>';

    contentEl.placeholder = "Note ka short description (PDF laga rahe hain to khali bhi chhod sakte hain)...";
    if (contentEl.parentNode) {
      contentEl.parentNode.insertBefore(wrap, contentEl.nextSibling);
    }

    var fileInp = document.getElementById("notePdfFile");
    if (fileInp) {
      fileInp.addEventListener("change", function () {
        var info = document.getElementById("notePdfPicked");
        if (!fileInp.files || !fileInp.files[0]) {
          if (info) info.textContent = "";
          return;
        }
        var f = fileInp.files[0];
        var mb = f.size / (1024 * 1024);
        if (mb > 1.5) {
          if (info) {
            info.style.color = "#f87171";
            info.textContent = "⚠️ File " + mb.toFixed(1) + " MB ki hai! Badi PDF ko Google Drive par daalkar upar link paste karein.";
          }
          fileInp.value = "";
        } else {
          if (info) {
            info.style.color = "#4ade80";
            info.textContent = "✓ Selected: " + f.name + " (" + Math.round(f.size / 1024) + " KB)";
          }
        }
      });
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("read failed")); };
      reader.readAsDataURL(file);
    });
  }

  window.openUploadedPdf = function (btnEl) {
    var dataUrl = btnEl ? btnEl.getAttribute("data-pdf") : "";
    var name = btnEl ? (btnEl.getAttribute("data-name") || "Focus-Board-Note.pdf") : "Focus-Board-Note.pdf";
    if (!dataUrl) return;
    try {
      var parts = dataUrl.split(",");
      var mimeMatch = parts[0].match(/:(.*?);/);
      var mime = mimeMatch ? mimeMatch[1] : "application/pdf";
      var bstr = atob(parts[1]);
      var n = bstr.length;
      var u8arr = new Uint8Array(n);
      while (n--) u8arr[n] = bstr.charCodeAt(n);
      var blob = new Blob([u8arr], { type: mime });
      var blobUrl = URL.createObjectURL(blob);
      var win = window.open(blobUrl, "_blank");
      if (!win) {
        var a = document.createElement("a");
        a.href = blobUrl;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (e) {
      alert("PDF kholne mein dikkat aayi. Kripya Download button dabayein.");
    }
  };

  var _prevOpenAdmin = window.openAdmin;
  if (typeof _prevOpenAdmin === "function") {
    window.openAdmin = function () {
      _prevOpenAdmin();
      ensureNotePdfFields();
    };
  }

  window.addNoteToFirebase = async function () {
    ensureNotePdfFields();
    var subject = document.getElementById("noteAdminSubject").value;
    var chapter = document.getElementById("noteChapter").value;
    var title = document.getElementById("noteTitle").value.trim();
    var content = document.getElementById("noteContent").value.trim();
    var pdfUrlEl = document.getElementById("notePdfUrl");
    var pdfFileEl = document.getElementById("notePdfFile");
    var msgEl = document.getElementById("noteMsg");

    var pdfUrl = pdfUrlEl ? normalizePdfLink(pdfUrlEl.value) : "";
    var file = pdfFileEl && pdfFileEl.files && pdfFileEl.files[0] ? pdfFileEl.files[0] : null;

    if (!title) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "Kripya Note ka Title zaroor likhein!";
      return;
    }
    if (!content && !pdfUrl && !file) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "Kripya text content likhein, ya PDF Link/File lagayein!";
      return;
    }

    var payload = {
      title: title,
      content: content || (pdfUrl || file ? "PDF Note attached hai. Neeche button dabakar padhein." : "")
    };

    msgEl.style.color = "#38bdf8";
    msgEl.textContent = "⏳ Note save ho raha hai...";

    if (pdfUrl) {
      payload.pdfUrl = pdfUrl;
    } else if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = "PDF 1.5 MB se badi hai! Google Drive link paste karein.";
        return;
      }
      try {
        payload.pdfData = await readFileAsDataUrl(file);
        payload.pdfName = file.name || "notes.pdf";
      } catch (e) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = "PDF file padhne mein error aaya!";
        return;
      }
    }

    try {
      var path = encodeURIComponent(subject) + "/" + encodeURIComponent(chapter);
      var res = await fetch(dbURL + "/notes/" + path + ".json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Save failed");

      document.getElementById("noteTitle").value = "";
      document.getElementById("noteContent").value = "";
      if (pdfUrlEl) pdfUrlEl.value = "";
      if (pdfFileEl) pdfFileEl.value = "";
      var info = document.getElementById("notePdfPicked");
      if (info) info.textContent = "";

      msgEl.style.color = "#4ade80";
      msgEl.textContent = payload.pdfUrl || payload.pdfData ? "✅ PDF Note save ho gaya!" : "✅ Note save ho gaya!";
      if (typeof sendUpdateAlert === "function") {
        var icon = payload.pdfUrl || payload.pdfData ? "📄 नया PDF नोट जुड़ा: " : "🔔 नया नोट जुड़ा: ";
        sendUpdateAlert(icon + subject + " (" + chapter + ")");
      }
    } catch (e) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ Save nahi hua! Internet ya file size check karein.";
    }
  };

  window.openNotes = async function (subject, chapter) {
    currentSubject = subject;
    currentChapter = chapter;
    hideAllScreens();
    document.getElementById("notesScreen").classList.remove("hidden");
    document.getElementById("notesTitle").textContent = chapter + " - Notes";

    var feed = document.getElementById("notesFeed");
    feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;'>Loading notes...</p>";

    try {
      var path = encodeURIComponent(subject) + "/" + encodeURIComponent(chapter);
      var res = await fetch(dbURL + "/notes/" + path + ".json");
      var data = await res.json();
      feed.innerHTML = "";

      if (!data) {
        feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;'>Is chapter me abhi koi note nahi hai.</p>";
        return;
      }

      Object.values(data).reverse().forEach(function (n) {
        if (!n) return;
        var card = document.createElement("div");
        card.className = "doubt-card";

        var titleEl = document.createElement("strong");
        titleEl.style.fontSize = "15px";
        titleEl.textContent = (n.pdfUrl || n.pdfData ? "📄 " : "📝 ") + (n.title || "Note");
        card.appendChild(titleEl);

        if (n.content) {
          var bodyEl = document.createElement("p");
          bodyEl.style.margin = "6px 0 0 0";
          bodyEl.style.whiteSpace = "pre-line";
          bodyEl.textContent = n.content;
          card.appendChild(bodyEl);
        }

        if (n.pdfUrl) {
          var linkBtn = document.createElement("a");
          linkBtn.href = n.pdfUrl;
          linkBtn.target = "_blank";
          linkBtn.rel = "noopener";
          linkBtn.textContent = "📄 Open / Read PDF";
          linkBtn.style.cssText =
            "display:inline-block;margin-top:10px;background:linear-gradient(135deg,#0284c7,#2563eb);" +
            "color:#ffffff;text-decoration:none;padding:9px 14px;border-radius:10px;font-size:13px;font-weight:700;";
          card.appendChild(linkBtn);
        }

        if (n.pdfData) {
          var btnRow = document.createElement("div");
          btnRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;";

          var openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.textContent = "📄 Open PDF";
          openBtn.setAttribute("data-pdf", n.pdfData);
          openBtn.setAttribute("data-name", n.pdfName || (n.title || "note") + ".pdf");
          openBtn.style.cssText =
            "background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border:none;" +
            "padding:9px 14px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;";
          openBtn.onclick = function () { openUploadedPdf(openBtn); };

          var dlLink = document.createElement("a");
          dlLink.href = n.pdfData;
          dlLink.download = n.pdfName || (n.title || "note") + ".pdf";
          dlLink.textContent = "📥 Download";
          dlLink.style.cssText =
            "display:inline-block;background:rgba(30,41,59,0.95);border:1px solid rgba(56,189,248,0.45);" +
            "color:#38bdf8;text-decoration:none;padding:8px 14px;border-radius:10px;font-size:13px;font-weight:700;";

          btnRow.appendChild(openBtn);
          btnRow.appendChild(dlLink);
          card.appendChild(btnRow);
        }

        feed.appendChild(card);
      });
    } catch (e) {
      feed.innerHTML = "<p style='color:#f87171;font-size:13px;'>Notes load nahi ho sake. Internet check karein.</p>";
    }
  };

  /* ---------- AUTO APP UPDATE CHECK & 1-TAP REFRESH ---------- */
  var CURRENT_APP_VERSION = "9";

  window.forceUpdateApp = async function (targetVer) {
    try {
      localStorage.setItem("focusBoardAppVersion", String(targetVer || CURRENT_APP_VERSION));
    } catch (e) {}
    try {
      if ("caches" in window) {
        var keys = await caches.keys();
        await Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }
    } catch (e) {}
    try {
      if ("serviceWorker" in navigator) {
        var regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(function (r) { return r.unregister(); }));
      }
    } catch (e) {}
    var baseUrl = window.location.origin + window.location.pathname;
    window.location.replace(baseUrl + "?v=" + encodeURIComponent(targetVer || CURRENT_APP_VERSION) + "&t=" + Date.now());
  };

  function showAppUpdateBanner(latestVer, noteText) {
    var home = document.getElementById("homeScreen");
    if (!home || document.getElementById("fbAppUpdateBanner")) return;
    var box = document.createElement("div");
    box.id = "fbAppUpdateBanner";
    box.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;gap:10px;" +
      "background:linear-gradient(135deg,rgba(250,204,21,0.22),rgba(249,115,22,0.18));" +
      "border:1px solid rgba(250,204,21,0.55);border-radius:14px;padding:10px 12px;margin-bottom:12px;";
    box.innerHTML =
      '<div style="font-size:12px;color:#f8fafc;line-height:1.35;">' +
      '<strong>🚀 Naya Update Ready (v' + escapeHtml(latestVer) + ')</strong><br>' +
      '<span style="color:#fde68a;">' + escapeHtml(noteText || "Naye sawal aur features load karne ke liye update karein") + '</span>' +
      '</div>' +
      '<button type="button" onclick="forceUpdateApp(\'' + escapeHtml(latestVer) + '\')" style="background:#facc15;color:#0f172a;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;">Update</button>';
    home.insertBefore(box, home.firstChild);
  }

  async function checkForAppUpdate() {
    var seenVer = "";
    try {
      seenVer = localStorage.getItem("focusBoardAppVersion") || "";
    } catch (e) {}
    if (seenVer && seenVer !== CURRENT_APP_VERSION) {
      showAppUpdateBanner(CURRENT_APP_VERSION, "App ka naya version aa gaya hai!");
    }
    try {
      var res = await fetch("./version.json?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        var data = await res.json();
        if (data && data.version && String(data.version) !== CURRENT_APP_VERSION) {
          showAppUpdateBanner(String(data.version), data.message || "Naye sawal aur features uplabdh hain!");
        } else if (seenVer !== CURRENT_APP_VERSION) {
          try { localStorage.setItem("focusBoardAppVersion", CURRENT_APP_VERSION); } catch (e) {}
        }
      }
    } catch (e) {}
  }

  /* ---------- 1-TAP PWA INSTALL APP BUTTON ---------- */
  var _deferredInstallPrompt = null;

  function isAppInstalled() {
    return (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true
    );
  }

  function showInstallBannerIfNeeded() {
    if (isAppInstalled() || !_deferredInstallPrompt) return;
    var home = document.getElementById("homeScreen");
    if (!home || document.getElementById("fbInstallBanner")) return;
    var bar = home.querySelector(".profile-bar");
    var box = document.createElement("div");
    box.id = "fbInstallBanner";
    box.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;gap:10px;" +
      "background:linear-gradient(135deg,rgba(56,189,248,0.18),rgba(74,222,128,0.15));" +
      "border:1px solid rgba(56,189,248,0.45);border-radius:14px;padding:10px 12px;margin-bottom:12px;";
    box.innerHTML =
      '<div style="font-size:12px;color:#f8fafc;line-height:1.35;"><strong>📲 Focus Board App</strong><br><span style="color:#cbd5e1;">1-Tap mein phone par install karein</span></div>' +
      '<button type="button" onclick="triggerInstallApp()" style="background:#38bdf8;color:#0f172a;border:none;border-radius:10px;padding:8px 14px;font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;">Install</button>';
    if (bar && bar.nextSibling) {
      home.insertBefore(box, bar.nextSibling);
    } else {
      home.insertBefore(box, home.firstChild);
    }
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    _deferredInstallPrompt = e;
    showInstallBannerIfNeeded();
  });

  window.addEventListener("appinstalled", function () {
    _deferredInstallPrompt = null;
    var b = document.getElementById("fbInstallBanner");
    if (b) b.remove();
  });

  window.triggerInstallApp = async function () {
    if (isAppInstalled()) {
      alert("✅ Focus Board App aapke phone mein pehle se installed hai!");
      return;
    }
    if (_deferredInstallPrompt) {
      try {
        _deferredInstallPrompt.prompt();
        var res = await _deferredInstallPrompt.userChoice;
        if (res && res.outcome === "accepted") {
          _deferredInstallPrompt = null;
          var b = document.getElementById("fbInstallBanner");
          if (b) b.remove();
        }
        return;
      } catch (e) {}
    }
    alert("📲 App install karne ke liye Chrome browser ke upar-daayein ⋮ (3 dots) menu mein 'Install app' ya 'Add to Home screen' par tap karein.");
  };

  /* ---------- NOTIFICATION SOUND EFFECT (WEB AUDIO CHIME) ---------- */
  var _fbAudioCtx = null;
  function getAudioCtx() {
    if (!_fbAudioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) _fbAudioCtx = new Ctx();
    }
    if (_fbAudioCtx && _fbAudioCtx.state === "suspended") {
      try { _fbAudioCtx.resume(); } catch (e) {}
    }
    return _fbAudioCtx;
  }

  function isNotifSoundOn() {
    if (typeof window.isFocusBoardSoundOn === "function") {
      return window.isFocusBoardSoundOn();
    }
    try {
      var v = localStorage.getItem("focusBoardDoubtAlertOn_v1");
      return v === null ? true : v === "1";
    } catch (e) {
      return true;
    }
  }

  window.playNotifSound = function () {
    if (!isNotifSoundOn()) return;
    if (typeof window.playFocusBoardSound === "function") {
      window.playFocusBoardSound();
    }
  };

  window.toggleNotifSound = function () {
    var nextOn = !isNotifSoundOn();
    try {
      localStorage.setItem("focusBoardNotifSound", nextOn ? "on" : "off");
    } catch (e) {}
    var lbl = document.getElementById("drawerSoundLabel");
    if (lbl) lbl.textContent = "🔔 Notification Sound: " + (nextOn ? "ON" : "OFF");
    if (nextOn) playNotifSound();
  };

  function setupNotifSoundObserver() {
    document.addEventListener("pointerdown", function () { getAudioCtx(); }, { once: true });
    var badge = document.getElementById("bellBadge");
    var banner = document.getElementById("updateBanner");
    var wasBadgeVisible = badge ? !badge.classList.contains("hidden") : false;
    var wasBannerVisible = banner ? !banner.classList.contains("hidden") : false;

    if (typeof MutationObserver === "undefined") return;
    if (badge) {
      new MutationObserver(function () {
        var nowVis = !badge.classList.contains("hidden");
        if (nowVis && !wasBadgeVisible) {
          playNotifSound();
        }
        wasBadgeVisible = nowVis;
      }).observe(badge, { attributes: true, attributeFilter: ["class"], childList: true });
    }
    if (banner) {
      new MutationObserver(function () {
        var nowVis = !banner.classList.contains("hidden");
        if (nowVis && !wasBannerVisible) {
          playNotifSound();
        }
        wasBannerVisible = nowVis;
      }).observe(banner, { attributes: true, attributeFilter: ["class"] });
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    renderHomeXP();
    ensureQuoteFooter();
    setupNotifSoundObserver();
    ensureNotePdfFields();
    checkForAppUpdate();
    checkInitialLogin();
    wrapProfilePageOpeners();
    ensureShortNoteButton();
  });
  ensureQuoteFooter();
  renderHomeXP();

  window.shareApp = async function () {
    var appUrl = "https://bawankumar-cyber.github.io/Focus-Board/";
    var shareText = "Class 12th Arts (Bihar Board) ke Quiz, Notes aur AI Guru ke liye Focus Board App kholein:";
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Focus Board - Class 12 Arts",
          text: shareText,
          url: appUrl
        });
        return;
      } catch (e) {}
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(appUrl);
        alert("App link copy ho gaya hai! Ab aap WhatsApp par paste karke share kar sakte hain:\n" + appUrl);
        return;
      }
    } catch (e) {}
    window.open("https://wa.me/?text=" + encodeURIComponent(shareText + " " + appUrl), "_blank");
  };

  function setActiveNav(tab) {
    var btns = {
      study: document.getElementById("navBtnStudy"),
      home: document.getElementById("navBtnHome"),
      ai: document.getElementById("navBtnAi"),
      xp: document.getElementById("navBtnXp")
    };
    Object.keys(btns).forEach(function (k) {
      if (btns[k]) btns[k].classList.toggle("active", k === tab);
    });
  }

  function showBottomNav(show) {
    var nav = document.getElementById("bottomNav");
    if (nav) nav.classList.toggle("hidden", !show);
  }

  var prevHideAll = window.hideAllScreens;
  window.hideAllScreens = function () {
    if (typeof prevHideAll === "function") prevHideAll();
    ["studyScreen", "aiGuruScreen", "xpLeaderboardScreen"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
    showBottomNav(true);
  };

  var prevStartQuiz = window.startQuiz;
  window.startQuiz = async function (subject, chapter) {
    await prevStartQuiz(subject, chapter);
    showBottomNav(false);
  };

  var prevGoHome = window.goHome;
  window.goHome = function () {
    if (typeof prevGoHome === "function") prevGoHome();
    setActiveNav("home");
    showBottomNav(true);
    renderHomeXP();
  };

  window.switchBottomTab = function (tab) {
    if (tab === "xp") {
      openXpLeaderboard();
      return;
    }
    hideAllScreens();
    setActiveNav(tab);
    if (tab === "study") {
      document.getElementById("studyScreen").classList.remove("hidden");
    } else if (tab === "ai") {
      document.getElementById("aiGuruScreen").classList.remove("hidden");
      ensureShortNoteButton();
    } else {
      document.getElementById("homeScreen").classList.remove("hidden");
      renderHomeXP();
    }
  };

  window.askQuickGuru = function (text) {
    var inp = document.getElementById("aiGuruInput");
    if (inp) {
      inp.value = text;
      askAiGuru();
    }
  };

  function appendChatMsg(role, htmlOrText, isHtml) {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return null;
    var div = document.createElement("div");
    div.className = "ai-msg " + role;
    if (isHtml) {
      div.innerHTML = htmlOrText;
    } else {
      div.textContent = htmlOrText;
    }
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
    return div;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* ---------- AI GURU NOTEBOOK-STYLE SHORT NOTE CARD ---------- */
  function ensureShortNoteStyles() {
    if (document.getElementById("fbShortNoteCss")) return;
    var st = document.createElement("style");
    st.id = "fbShortNoteCss";
    st.textContent = `
      .fb-sn-card {
        background: #fffdf5;
        background-image: repeating-linear-gradient(
          to bottom,
          transparent 0px,
          transparent 25px,
          rgba(100, 149, 237, 0.22) 26px
        );
        color: #1e293b;
        border-radius: 14px;
        border: 1.5px solid #cbd5e1;
        border-left: 5px solid #ef4444;
        padding: 12px 14px 12px 18px;
        margin-top: 8px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
        font-family: "Noto Sans Devanagari", system-ui, sans-serif;
        line-height: 26px;
        position: relative;
        text-align: left;
      }
      .fb-sn-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
      }
      .fb-sn-tag {
        background: #fce7f3;
        color: #be185d;
        border: 1px solid #f9a8d4;
        font-size: 11px;
        font-weight: 800;
        padding: 1px 8px;
        border-radius: 6px;
        line-height: 1.4;
      }
      .fb-sn-page {
        font-size: 10.5px;
        color: #475569;
        border: 1px solid #94a3b8;
        background: rgba(255, 255, 255, 0.8);
        padding: 1px 7px;
        border-radius: 6px;
        line-height: 1.4;
      }
      .fb-sn-q {
        color: #1d4ed8;
        font-weight: 800;
        font-size: 14.5px;
        border-bottom: 1.5px dashed #3b82f6;
        padding-bottom: 3px;
        margin-bottom: 8px;
      }
      .fb-sn-ans-badge {
        display: inline-block;
        background: #dcfce7;
        color: #15803d;
        border: 1px solid #86efac;
        font-size: 11.5px;
        font-weight: 800;
        padding: 1px 8px;
        border-radius: 5px;
        margin-bottom: 6px;
        line-height: 1.4;
      }
      .fb-sn-points {
        margin: 4px 0 8px 18px;
        padding: 0;
        font-size: 13px;
        color: #0f172a;
      }
      .fb-sn-points li {
        margin-bottom: 3px;
      }
      .fb-sn-concl {
        margin-top: 8px;
        padding: 6px 10px;
        background: #fef3c7;
        border-left: 3px solid #d97706;
        border-radius: 6px;
        font-size: 12.5px;
        color: #78350f;
        line-height: 1.45;
      }
      .fb-sn-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 10px;
      }
      .fb-sn-btn {
        background: #1e293b;
        color: #f8fafc;
        border: none;
        border-radius: 8px;
        padding: 6px 11px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .fb-sn-btn-dl {
        background: linear-gradient(135deg, #0284c7, #2563eb);
      }
    `;
    document.head.appendChild(st);
  }

  function isShortNoteQuery(q) {
    var s = String(q || "").toLowerCase();
    var triggers = [
      "क्या है", "kya hai", "समझा", "samjha", "अंतर", "antar",
      "कारण", "karan", "नियम", "niyam", "परिभाषा", "paribhasha",
      "टिप्पणी", "tippani", "संक्षेप", "short note", "note", "नोट"
    ];
    return triggers.some(function (t) { return s.indexOf(t) !== -1; });
  }

  window.downloadShortNoteCard = async function (btnEl) {
    var card = btnEl ? btnEl.closest(".fb-sn-card") : null;
    if (!card) return;

    var actions = card.querySelector(".fb-sn-actions");
    var oldText = btnEl.textContent;
    btnEl.textContent = "⏳ Saving...";
    if (actions) actions.style.visibility = "hidden";

    try {
      if (typeof html2canvas === "undefined") {
        alert("Internet check karein, download tool load nahi hua.");
        return;
      }
      var canvas = await html2canvas(card, {
        scale: 2,
        backgroundColor: "#fffdf5",
        useCORS: true
      });
      var link = document.createElement("a");
      link.download = "FocusBoard-ShortNote-" + Date.now() + ".png";
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();
      btnEl.textContent = "✅ Saved";
      setTimeout(function () { btnEl.textContent = oldText; }, 1800);
    } catch (e) {
      btnEl.textContent = oldText;
      alert("Card download nahi ho paya, dobara koshish karein.");
    } finally {
      if (actions) actions.style.visibility = "visible";
    }
  };

  function buildShortNoteCardHtml(title, bodyText, subject, chapter) {
    ensureShortNoteStyles();
    var lines = String(bodyText || "")
      .split(/\n|।/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 3; });

    var points = lines.slice(0, 4);
    var concl = lines.length > 1 ? lines[lines.length - 1] : "एग्जाम में लिखते समय मुख्य बिंदुओं को अंडरलाइन ज़रूर करें।";

    var liHtml = points.map(function (p) {
      return "<li>" + escapeHtml(p) + "</li>";
    }).join("");

    return (
      '<div class="fb-sn-card">' +
      '  <div class="fb-sn-meta">' +
      '    <span class="fb-sn-tag">📝 Short Note</span>' +
      '    <span class="fb-sn-page">' + escapeHtml(subject || "Exam") + (chapter ? " • " + escapeHtml(chapter) : "") + '</span>' +
      '  </div>' +
      '  <div class="fb-sn-q">प्रश्न :- ' + escapeHtml(title) + '</div>' +
      '  <div class="fb-sn-ans-badge">उत्तर :-</div>' +
      '  <ul class="fb-sn-points">' + liHtml + '</ul>' +
      '  <div class="fb-sn-concl"><strong>निष्कर्ष :-</strong> ' + escapeHtml(concl) + '</div>' +
      '  <div class="fb-sn-actions">' +
      '    <button type="button" class="fb-sn-btn" onclick="navigator.clipboard && navigator.clipboard.writeText(this.closest(\'.fb-sn-card\').innerText); this.textContent=\'✅ Copied\';">📋 Copy</button>' +
      '    <button type="button" class="fb-sn-btn fb-sn-btn-dl" onclick="downloadShortNoteCard(this)">📥 Download</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function ensureShortNoteButton() {
    var oldBtn = document.getElementById("aiShortNoteBtn");
    if (oldBtn && oldBtn.parentNode) oldBtn.parentNode.removeChild(oldBtn);
  }

  window.askAiGuru = async function () {
    var inp = document.getElementById("aiGuruInput");
    if (!inp) return;
    var query = inp.value.trim();
    if (!query) return;
    inp.value = "";

    appendChatMsg("user", query, false);
    var thinkingEl = appendChatMsg("bot", "🔍 AI Guru aapke syllabus aur notes mein khoj raha hai...", false);

    var words = query
      .toLowerCase()
      .split(/\s+/)
      .filter(function (w) { return w.length >= 2; });
    if (words.length === 0) words = [query.toLowerCase()];

    var qMatches = [];
    if (typeof allQuestions !== "undefined") {
      Object.keys(allQuestions).forEach(function (subj) {
        var chaps = allQuestions[subj] || {};
        Object.keys(chaps).forEach(function (chap) {
          var arr = chaps[chap] || [];
          arr.forEach(function (item) {
            var hay = (item.q + " " + (item.options || []).join(" ")).toLowerCase();
            var score = 0;
            words.forEach(function (w) {
              if (hay.indexOf(w) !== -1) score++;
            });
            if (score > 0) {
              var ansIdx = parseInt(item.answer, 10);
              if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= item.options.length) ansIdx = 0;
              qMatches.push({
                score: score,
                subject: subj,
                chapter: chap,
                q: item.q,
                ans: item.options[ansIdx]
              });
            }
          });
        });
      });
    }
    qMatches.sort(function (a, b) { return b.score - a.score; });
    qMatches = qMatches.slice(0, 3);

    var nMatches = [];
    try {
      var res = await fetch(dbURL + "/notes.json");
      var notesData = await res.json();
      if (notesData) {
        Object.keys(notesData).forEach(function (subj) {
          if (subj.startsWith("_")) return;
          var chaps = notesData[subj] || {};
          Object.keys(chaps).forEach(function (chap) {
            var entries = chaps[chap] || {};
            Object.values(entries).forEach(function (note) {
              if (!note || !note.title) return;
              var hay = (note.title + " " + (note.content || "")).toLowerCase();
              var score = 0;
              words.forEach(function (w) {
                if (hay.indexOf(w) !== -1) score++;
              });
              if (score > 0) {
                nMatches.push({
                  score: score,
                  subject: subj,
                  chapter: chap,
                  title: note.title,
                  content: (note.content || "").slice(0, 180)
                });
              }
            });
          });
        });
      }
    } catch (e) {}
    nMatches.sort(function (a, b) { return b.score - a.score; });
    nMatches = nMatches.slice(0, 2);

    var __aigImg = document.querySelector("#aiGuruFloat img, .aig-avatar-wrap img, .aig-think-avatar-pic img");
    var __aigIco = (__aigImg && __aigImg.src) ? '<img src="' + __aigImg.src + '" alt="AI Guru" style="width:18px;height:18px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:4px;display:inline-block;" />' : "";
    var replyHtml = "";
    if (qMatches.length > 0 || nMatches.length > 0) {
      replyHtml += "<strong>" + __aigIco + "AI Guru:</strong> Aapke Class 12 Arts syllabus se yeh jawab mile hain:";
      qMatches.forEach(function (m) {
        replyHtml +=
          '<div class="ai-match-item">' +
          '<div class="ai-match-meta">' + escapeHtml(m.subject) + " • " + escapeHtml(m.chapter) + "</div>" +
          "<div>" + escapeHtml(m.q) + "</div>" +
          '<span class="ai-match-ans">✓ Sahi Jawab: ' + escapeHtml(m.ans) + "</span>" +
          "</div>";
      });
      nMatches.forEach(function (n) {
        if (isShortNoteQuery(query)) {
          replyHtml += buildShortNoteCardHtml(n.title, n.content, n.subject, n.chapter);
        } else {
          replyHtml +=
            '<div class="ai-match-item">' +
            '<div class="ai-match-meta">📝 Note • ' + escapeHtml(n.subject) + " (" + escapeHtml(n.chapter) + ")</div>" +
            "<strong>" + escapeHtml(n.title) + "</strong>" +
            "<div>" + escapeHtml(n.content) + "...</div>" +
            "</div>";
        }
      });
    } else {
      replyHtml +=
        "<strong>" + __aigIco + "AI Guru:</strong> Yeh sawal abhi hamare built-in 420 sawalon ya Notes mein nahi mila. " +
        "Aap ise neeche Google par dekh sakte hain ya <b>Ask a Doubt</b> mein post kar sakte hain!";
    }

    replyHtml +=
      '<br><a class="ai-google-link" target="_blank" rel="noopener" href="https://www.google.com/search?q=' +
      encodeURIComponent("Class 12 Arts Bihar Board " + query) +
      '">🌐 Google par detail dekhein</a>';

    if (thinkingEl) {
      thinkingEl.innerHTML = replyHtml;
    } else {
      appendChatMsg("bot", replyHtml, true);
    }
    var feed = document.getElementById("aiChatFeed");
    if (feed) feed.scrollTop = feed.scrollHeight;
  };
})();
