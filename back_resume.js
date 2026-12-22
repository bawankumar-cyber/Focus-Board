/* Focus Board — Smart Back Button, True Screen History Stack & Quiz Auto-Resume (back_resume.js v8)
 * - Records REAL previous screen/overlay onto navStack before EVERY navigation button click
 * - Accidental tap on Downloads, Study, XP Rank, Power Hub, Reels, Profile, Home, etc.
 *   NEVER wipes your active Quiz or current screen: 1 Back press restores the EXACT screen you were on!
 * - Closes open popups/modals/choosers first without losing your underlying screen
 * - Double-back on Home screen shows toast before exiting
 * - Shows a Resume banner if an unfinished quiz was interrupted (reload/close)
 */
(function () {
  "use strict";

  var ACTIVE_QUIZ_KEY = "fb_active_quiz_v1";
  var lastBackExitTs = 0;
  var guardReady = false;
  var depth = 0;
  var MAX_DEPTH = 10;
  var MAX_STACK = 20;
  var navStack = [];
  var isRestoring = false;
  var isExitingApp = false;

  var ALL_MAIN_SCREENS = [
    "homeScreen",
    "chapterScreen",
    "quizScreen",
    "notesScreen",
    "resultSummaryScreen",
    "studyScreen",
    "xpLeaderboardScreen",
    "doubtScreen",
    "performanceScreen",
    "notifScreen",
    "adminScreen",
    "downloadsScreen",
    "aiGuruScreen"
  ];

  var SCREEN_TO_TAB = {
    homeScreen: "home",
    studyScreen: "study",
    downloadsScreen: "downloads",
    xpLeaderboardScreen: "xp"
  };

  function isVisible(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    if (el.classList.contains("hidden")) return false;
    var st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  }

  function isOpenOverlay(id, requireOpenClass) {
    var el = document.getElementById(id);
    if (!el) return false;
    if (requireOpenClass) return el.classList.contains("open");
    if (el.classList.contains("hidden")) return false;
    var st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  }

  /* Detect whichever screen/overlay the user is CURRENTLY looking at */
  function getActiveStateId() {
    if (isOpenOverlay("fbReelsOverlay", false)) return "fbReelsOverlay";
    if (isOpenOverlay("fbPowerOverlay", false)) return "fbPowerOverlay";
    if (isOpenOverlay("fbBattleScreen", true)) return "fbBattleScreen";
    if (isOpenOverlay("fbProfileScreen", true)) return "fbProfileScreen";
    if (isVisible("aiGuruScreen")) return "aiGuruScreen";
    if (isVisible("quizScreen")) return "quizScreen";
    if (isVisible("notesScreen")) return "notesScreen";
    if (isVisible("resultSummaryScreen")) return "resultSummaryScreen";
    if (isVisible("chapterScreen")) return "chapterScreen";
    if (isVisible("downloadsScreen")) return "downloadsScreen";
    if (isVisible("studyScreen")) return "studyScreen";
    if (isVisible("xpLeaderboardScreen")) return "xpLeaderboardScreen";
    if (isVisible("doubtScreen")) return "doubtScreen";
    if (isVisible("performanceScreen")) return "performanceScreen";
    if (isVisible("notifScreen")) return "notifScreen";
    if (isVisible("adminScreen")) return "adminScreen";
    return "homeScreen";
  }

  var restoreTimer = null;
  function lockRestoring(ms) {
    isRestoring = true;
    if (restoreTimer) clearTimeout(restoreTimer);
    restoreTimer = setTimeout(function () {
      isRestoring = false;
    }, ms || 160);
  }

  function pushNavHistory(fromId) {
    if (!fromId || isRestoring) return;
    if (fromId === "quizScreen") {
      try { if (window.fbSaveActiveQuiz) window.fbSaveActiveQuiz(); } catch (e) {}
    }
    /* Never allow duplicate screens in navStack (prevents ALL back-button loops!) */
    navStack = navStack.filter(function (s) { return s !== fromId; });
    navStack.push(fromId);
    if (navStack.length > MAX_STACK) {
      navStack.shift();
    }
  }

  function syncBottomNavHighlight(screenId) {
    var tabKey = SCREEN_TO_TAB[screenId] || "";
    var btns = document.querySelectorAll(".bottom-nav .nav-item, .bottom-nav button, [data-tab]");
    if (!btns || !btns.length) return;
    btns.forEach(function (b) {
      var dt = (b.getAttribute("data-tab") || "").toLowerCase();
      var oc = (b.getAttribute("onclick") || "").toLowerCase();
      var match = false;
      if (tabKey) {
        if (dt === tabKey) match = true;
        else if (oc.indexOf("'" + tabKey + "'") !== -1 || oc.indexOf('"' + tabKey + '"') !== -1) match = true;
        else if (tabKey === "xp" && (oc.indexOf("xpleaderboard") !== -1 || oc.indexOf("xp") !== -1)) match = true;
        else if (tabKey === "downloads" && oc.indexOf("download") !== -1) match = true;
        else if (tabKey === "home" && oc.indexOf("gohome") !== -1) match = true;
      }
      if (match) b.classList.add("active");
      else if (dt || oc.indexOf("switchbottomtab") !== -1 || oc.indexOf("gohome") !== -1 || oc.indexOf("download") !== -1 || oc.indexOf("xpleaderboard") !== -1) {
        b.classList.remove("active");
      }
    });
  }

  function closeAllOverlaysSilent() {
    var reelsOv = document.getElementById("fbReelsOverlay");
    if (reelsOv) {
      reelsOv.classList.add("hidden");
      document.body.classList.remove("fb-reels-open");
    }
    var powerOv = document.getElementById("fbPowerOverlay");
    if (powerOv) powerOv.classList.add("hidden");
    var battleSc = document.getElementById("fbBattleScreen");
    if (battleSc) battleSc.classList.remove("open");
    var profScr = document.getElementById("fbProfileScreen");
    if (profScr) profScr.classList.remove("open");
    var aiSc = document.getElementById("aiGuruScreen");
    if (aiSc) {
      stopAllSpeech();
      aiSc.classList.add("hidden");
      document.body.classList.remove("ai-full-open");
    }
    var floatBtn = document.getElementById("aiGuruFloat");
    if (floatBtn) floatBtn.classList.remove("hidden-on-ai");
  }

  /* Restore a saved screen/overlay WITHOUT wiping its live DOM state */
  function restoreState(targetId) {
    if (!targetId) return false;
    isRestoring = true;
    try {
      /* Overlay restore */
      if (targetId === "fbReelsOverlay") {
        var rEl = document.getElementById("fbReelsOverlay");
        if (rEl) {
          rEl.classList.remove("hidden");
          document.body.classList.add("fb-reels-open");
          return true;
        }
        return false;
      }
      if (targetId === "fbPowerOverlay") {
        var pEl = document.getElementById("fbPowerOverlay");
        if (pEl) {
          pEl.classList.remove("hidden");
          return true;
        }
        return false;
      }
      if (targetId === "fbBattleScreen") {
        var bEl = document.getElementById("fbBattleScreen");
        if (bEl) {
          bEl.classList.add("open");
          return true;
        }
        return false;
      }
      if (targetId === "fbProfileScreen") {
        var prEl = document.getElementById("fbProfileScreen");
        if (prEl) {
          prEl.classList.add("open");
          return true;
        }
        return false;
      }

      /* Regular screen restore (preserves exact quiz question, scroll, inputs, etc.) */
      var targetEl = document.getElementById(targetId);
      if (!targetEl) return false;
      closeAllOverlaysSilent();
      ALL_MAIN_SCREENS.forEach(function (sid) {
        var s = document.getElementById(sid);
        if (!s) return;
        if (sid === targetId) {
          s.classList.remove("hidden");
          if (s.style && s.style.display === "none") s.style.display = "";
        } else {
          s.classList.add("hidden");
        }
      });
      if (targetId === "aiGuruScreen") {
        document.body.classList.add("ai-full-open");
        var fb = document.getElementById("aiGuruFloat");
        if (fb) fb.classList.add("hidden-on-ai");
      }
      syncBottomNavHighlight(targetId);
      return true;
    } catch (e) {
      return false;
    } finally {
      lockRestoring(160);
    }
  }

  function showToast(msg) {
    var t = document.getElementById("fbBackToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "fbBackToast";
      t.style.cssText =
        "position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:999999;" +
        "background:rgba(15,23,42,0.95);color:#f8fafc;border:1px solid rgba(148,163,184,0.35);" +
        "padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;" +
        "box-shadow:0 8px 24px rgba(0,0,0,0.4);pointer-events:none;opacity:0;transition:opacity 0.2s ease;" +
        "white-space:nowrap;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.style.opacity = "0";
    }, 1900);
  }

  function showQuizExitConfirm(onExit) {
    var old = document.getElementById("fbQuizExitModal");
    if (old) {
      old.remove();
      return;
    }
    var bd = document.createElement("div");
    bd.id = "fbQuizExitModal";
    bd.style.cssText =
      "position:fixed;inset:0;z-index:999990;background:rgba(2,6,23,0.72);backdrop-filter:blur(4px);" +
      "display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;";
    bd.innerHTML =
      '<div style="width:100%;max-width:340px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.28);' +
        'border-radius:20px;padding:20px 18px;box-shadow:0 18px 40px rgba(0,0,0,0.5);text-align:center;">' +
        '<div style="font-size:32px;margin-bottom:6px;">⏸️</div>' +
        '<h3 style="margin:0 0 8px;font-size:17px;font-weight:800;">क्विज़ चल रही है</h3>' +
        '<p style="margin:0 0 18px;font-size:13px;color:#cbd5e1;line-height:1.5;">' +
          'आपकी प्रोग्रेस सेव हो चुकी है। क्या आप अभी बाहर जाना चाहते हैं?' +
        '</p>' +
        '<div style="display:flex;gap:10px;">' +
          '<button type="button" id="fbQxStay" style="flex:1;padding:11px;border-radius:12px;border:none;' +
            'background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;font-size:13px;font-weight:800;cursor:pointer;">' +
            'जारी रखें' +
          '</button>' +
          '<button type="button" id="fbQxLeave" style="flex:1;padding:11px;border-radius:12px;border:1px solid rgba(248,113,113,0.45);' +
            'background:rgba(239,68,68,0.16);color:#fca5a5;font-size:13px;font-weight:800;cursor:pointer;">' +
            'बाहर जाएँ' +
          '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bd);
    document.getElementById("fbQxStay").onclick = function () {
      bd.remove();
      pushTrustedGuard();
    };
    document.getElementById("fbQxLeave").onclick = function () {
      bd.remove();
      if (typeof onExit === "function") onExit();
      pushTrustedGuard();
    };
  }

  function showAppExitConfirm(onExit) {
    var old = document.getElementById("fbAppExitModal");
    if (old) {
      old.remove();
      return;
    }
    var bd = document.createElement("div");
    bd.id = "fbAppExitModal";
    bd.style.cssText =
      "position:fixed;inset:0;z-index:999995;background:rgba(2,6,23,0.72);backdrop-filter:blur(5px);" +
      "-webkit-backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;" +
      "padding:22px;box-sizing:border-box;opacity:0;transition:opacity 0.2s ease;";
    bd.innerHTML =
      '<div id="fbAppExitCard" style="width:100%;max-width:340px;background:#161e2e;color:#f8fafc;' +
        'border:1px solid rgba(148,163,184,0.18);border-radius:22px;padding:24px 20px 18px 20px;' +
        'box-shadow:0 24px 48px rgba(0,0,0,0.55);text-align:left;transform:scale(0.93) translateY(10px);' +
        'transition:transform 0.22s cubic-bezier(0.22,1,0.36,1);">' +
        '<h3 style="margin:0 0 8px 0;font-size:21px;font-weight:800;color:#ffffff;letter-spacing:0.2px;">Exit app?</h3>' +
        '<p style="margin:0 0 22px 0;font-size:14.5px;color:#cbd5e1;line-height:1.45;">Do you want to close Focus Board?</p>' +
        '<div style="height:1px;background:rgba(148,163,184,0.14);margin:0 -20px 18px -20px;"></div>' +
        '<button id="fbAppExitYes" type="button" style="width:100%;padding:14px 16px;border:none;border-radius:14px;' +
          'background:linear-gradient(90deg,#2563eb 0%,#0d9488 100%);color:#ffffff;font-size:16px;font-weight:800;' +
          'cursor:pointer;box-shadow:0 8px 22px rgba(13,148,136,0.32);">Exit</button>' +
        '<button id="fbAppExitNo" type="button" style="width:100%;margin-top:10px;padding:12px 16px;border:none;' +
          'background:transparent;color:#38bdf8;font-size:15.5px;font-weight:700;cursor:pointer;">Cancel</button>' +
      '</div>';
    document.body.appendChild(bd);
    requestAnimationFrame(function () {
      bd.style.opacity = "1";
      var card = document.getElementById("fbAppExitCard");
      if (card) card.style.transform = "scale(1) translateY(0)";
    });
    bd.addEventListener("click", function (ev) {
      if (ev.target === bd) {
        bd.remove();
        pushTrustedGuard();
      }
    });
    document.getElementById("fbAppExitNo").onclick = function () {
      bd.remove();
      while (depth < 6) pushTrustedGuard();
    };
    document.getElementById("fbAppExitYes").onclick = function () {
      bd.remove();
      if (typeof onExit === "function") onExit();
    };
  }

  /* Called inside real user gestures (click/touchstart) so Chrome NEVER ignores it */
  function pushTrustedGuard() {
    try {
      if (depth < MAX_DEPTH) {
        window.history.pushState({ fbGuard: true, d: ++depth, ts: Date.now() }, "");
      }
    } catch (e) {}
  }

  function ensureGuardOnInteraction() {
    var bump = function (e) {
      if (isExitingApp) return;
      if (e && e.target && e.target.closest && e.target.closest("#fbAppExitYes")) return;
      /* Keep a deep buffer of trusted history entries so 2nd Back closes Exit modal instead of app */
      while (depth < 6) {
        pushTrustedGuard();
      }
    };
    document.addEventListener("pointerdown", bump, { passive: true, capture: true });
    document.addEventListener("touchend", bump, { passive: true, capture: true });
    document.addEventListener("click", bump, { passive: true, capture: true });
  }

  /* Wrap ALL navigation functions so every accidental button tap saves the previous screen */
  function wrapNavFunctions() {
    /* Backward / reset actions: NEVER push the old screen onto navStack */
    var origGoHome = window.goHome;
    if (typeof origGoHome === "function" && !origGoHome._fbBackResetWrapped) {
      var wrappedGoHome = function () {
        lockRestoring(180);
        navStack = [];
        return origGoHome.apply(this, arguments);
      };
      wrappedGoHome._fbBackResetWrapped = true;
      window.goHome = wrappedGoHome;
    }

    var origBackToCh = window.backToChapters;
    if (typeof origBackToCh === "function" && !origBackToCh._fbBackResetWrapped) {
      var wrappedBackToCh = function () {
        lockRestoring(180);
        /* Remove finished result/quiz/notes/chapter so Back from Chapters goes cleanly to Home! */
        navStack = navStack.filter(function (s) {
          return s !== "resultSummaryScreen" && s !== "quizScreen" && s !== "notesScreen" && s !== "chapterScreen";
        });
        if (navStack.length === 0) navStack.push("homeScreen");
        pushTrustedGuard();
        return origBackToCh.apply(this, arguments);
      };
      wrappedBackToCh._fbBackResetWrapped = true;
      window.backToChapters = wrappedBackToCh;
    }

    /* Forward navigation actions: save previous screen (cycle-free) so accidental taps can be undone */
    var names = [
      "openChapters",
      "startQuiz",
      "openNotes",
      "openDoubts",
      "openPerformance",
      "openNotifications",
      "openAdmin",
      "switchBottomTab",
      "openSideMenu",
      "fbOpenProfilePage",
      "fbOpenReelsQuiz",
      "fbOpenPowerHub",
      "openXpLeaderboard",
      "openDownloads"
    ];
    names.forEach(function (fnName) {
      var orig = window[fnName];
      if (typeof orig === "function" && !orig._fbHistWrapped) {
        var wrapped = function () {
          var prevId = getActiveStateId();
          var shouldTrack = (fnName !== "openSideMenu");
          var args = arguments;
          /* If user explicitly tapped Home tab while NOT in active Quiz, reset stack cleanly */
          if (fnName === "switchBottomTab" && args[0] === "home" && prevId !== "quizScreen") {
            lockRestoring(180);
            navStack = [];
            return orig.apply(this, args);
          }
          pushTrustedGuard();
          var ret = orig.apply(this, args);
          if (shouldTrack && !isRestoring) {
            setTimeout(function () {
              if (isRestoring) return;
              var nextId = getActiveStateId();
              if (nextId && nextId !== prevId) {
                /* Do NOT push a finished resultSummaryScreen back onto history */
                if (prevId === "resultSummaryScreen" && nextId === "chapterScreen") return;
                pushNavHistory(prevId);
              }
            }, 40);
          }
          return ret;
        };
        wrapped._fbHistWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  function initBackGuard() {
    if (guardReady) return;
    guardReady = true;
    try {
      window.history.replaceState({ fbRoot: true, d: 0 }, "");
      window.history.pushState({ fbGuard: true, d: 1 }, "");
      window.history.pushState({ fbGuard: true, d: 2 }, "");
      window.history.pushState({ fbGuard: true, d: 3 }, "");
      window.history.pushState({ fbGuard: true, d: 4 }, "");
      window.history.pushState({ fbGuard: true, d: 5 }, "");
      depth = 5;
    } catch (e) {}

    ensureGuardOnInteraction();
    wrapNavFunctions();
    setTimeout(wrapNavFunctions, 400);
    setTimeout(wrapNavFunctions, 1200);
    setTimeout(wrapNavFunctions, 2500);

    window.addEventListener("popstate", function (ev) {
      if (isExitingApp) {
        if (ev && ev.state && ev.state.fbRoot) {
          try { window.history.back(); } catch (e) {}
        }
        return;
      }
      if (depth > 0) depth--;
      var _curActive = getActiveStateId();
      if (_curActive !== "homeScreen") lastBackExitTs = 0;

      /* 1. Close temporary popups / modals / drawers FIRST (keeps current screen intact!) */
      var appExitModal = document.getElementById("fbAppExitModal");
      if (appExitModal) {
        appExitModal.remove();
        lastBackExitTs = 0;
        if (depth < 2) pushTrustedGuard();
        return;
      }

      var cwDoubtBd = document.getElementById("fbCwDoubtModalBackdrop");
      if (cwDoubtBd && cwDoubtBd.classList.contains("open")) {
        cwDoubtBd.classList.remove("open");
        pushTrustedGuard();
        return;
      }

      var exitModal = document.getElementById("fbQuizExitModal");
      if (exitModal) {
        exitModal.remove();
        pushTrustedGuard();
        return;
      }

      var avBd = document.getElementById("fbAvatarBackdrop");
      if (avBd && avBd.classList.contains("open")) {
        avBd.classList.remove("open");
        pushTrustedGuard();
        return;
      }

      var streakBd = document.getElementById("fbStreakBackdrop");
      if (streakBd && streakBd.classList.contains("open")) {
        streakBd.classList.remove("open");
        pushTrustedGuard();
        return;
      }

      var sideDrawer = document.getElementById("sideDrawer");
      if (sideDrawer && !sideDrawer.classList.contains("hidden")) {
        if (typeof window.closeSideMenu === "function") window.closeSideMenu();
        else sideDrawer.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      var aiModal = document.getElementById("aiBubbleModal") || document.getElementById("aiChatOverlay");
      if (aiModal && !aiModal.classList.contains("hidden") && window.getComputedStyle(aiModal).display !== "none") {
        var closeAi = aiModal.querySelector("button[onclick*='close'], .ai-close-btn");
        if (closeAi) closeAi.click();
        else aiModal.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      var stuLogOv = document.getElementById("fbStudentLogoutConfirm");
      if (stuLogOv && stuLogOv.parentNode) {
        stuLogOv.parentNode.removeChild(stuLogOv);
        pushTrustedGuard();
        return;
      }
      var admLogOv = document.getElementById("admLogoutConfirmOverlay");
      if (admLogOv && admLogOv.parentNode) {
        admLogOv.parentNode.removeChild(admLogOv);
        pushTrustedGuard();
        return;
      }

      /* Power Button 2-option chooser popup — closes cleanly without disturbing underlying screen */
      var pwChooser = document.getElementById("fbPowerChooser");
      if (pwChooser && !pwChooser.classList.contains("hidden")) {
        var pwBd = document.getElementById("fbPowerChooserBackdrop");
        if (pwBd) pwBd.click();
        else pwChooser.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      var refOv = document.getElementById("fbReferModal");
      if (refOv && !refOv.classList.contains("hidden") && window.getComputedStyle(refOv).display !== "none") {
        refOv.classList.add("hidden");
        pushTrustedGuard();
        return;
      }
      var appLockM = document.getElementById("appLockModal");
      if (appLockM && !appLockM.classList.contains("hidden")) {
        appLockM.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      var mmOverlay = document.getElementById("fbMindmapOverlay");
      if (mmOverlay && mmOverlay.classList.contains("open")) {
        mmOverlay.classList.remove("open");
        pushTrustedGuard();
        return;
      }

      /* 2. Full-screen overlays (Profile / Reels / Power Hub / 1v1 Battleground) */
      var profScr = document.getElementById("fbProfileScreen");
      if (profScr && profScr.classList.contains("open")) {
        profScr.classList.remove("open");
        var prevProf = navStack.pop();
        if (prevProf && prevProf !== "fbProfileScreen") restoreState(prevProf);
        pushTrustedGuard();
        return;
      }

      var reelsOv = document.getElementById("fbReelsOverlay");
      if (reelsOv && !reelsOv.classList.contains("hidden") && window.getComputedStyle(reelsOv).display !== "none") {
        window.fbReturnToReelsAfterAi = false;
        reelsOv.classList.add("hidden");
        document.body.classList.remove("fb-reels-open");
        var rClose = document.getElementById("fbReelsClose");
        if (rClose && typeof rClose.click === "function") {
          try { rClose.click(); } catch (e) {}
        }
        var prevReels = navStack.pop();
        if (prevReels && prevReels !== "fbReelsOverlay") restoreState(prevReels);
        pushTrustedGuard();
        return;
      }

      var powerOv = document.getElementById("fbPowerOverlay");
      if (powerOv && !powerOv.classList.contains("hidden") && window.getComputedStyle(powerOv).display !== "none") {
        var phClose = document.getElementById("fbPhClose");
        if (phClose) phClose.click();
        else powerOv.classList.add("hidden");
        var prevPw = navStack.pop();
        if (prevPw && prevPw !== "fbPowerOverlay") restoreState(prevPw);
        pushTrustedGuard();
        return;
      }

      var battleSc = document.getElementById("fbBattleScreen");
      if (battleSc && battleSc.classList.contains("open")) {
        var bExit = document.getElementById("fbbDoneExitBtn") || document.getElementById("fbbExitBtn") || document.getElementById("fbbErrExit");
        if (bExit) bExit.click();
        else battleSc.classList.remove("open");
        var prevBat = navStack.pop();
        if (prevBat && prevBat !== "fbBattleScreen") restoreState(prevBat);
        pushTrustedGuard();
        return;
      }

      /* 3. AI Guru screen: stop speech & return to the exact screen that opened it */
      if (isVisible("aiGuruScreen")) {
        fbCloseAiGuru();
        pushTrustedGuard();
        return;
      }

      /* 4. Quiz Screen: save progress & confirm before intentionally leaving */
      if (isVisible("quizScreen")) {
        try { if (window.fbSaveActiveQuiz) window.fbSaveActiveQuiz(); } catch (e) {}
        showQuizExitConfirm(function () {
          navStack = navStack.filter(function (s) { return s !== "quizScreen"; });
          if (typeof window.backToChapters === "function") window.backToChapters();
          else if (typeof window.goHome === "function") window.goHome();
        });
        pushTrustedGuard();
        return;
      }

      /* 5. TRUE HISTORY STACK: return to the EXACT previous screen (e.g. Downloads -> Quiz!) */
      var currentId = getActiveStateId();
      while (navStack.length > 0) {
        var prev = navStack.pop();
        if (prev && prev !== currentId) {
          if (restoreState(prev)) {
            pushTrustedGuard();
            return;
          }
        }
      }

      /* 6. Fallback if stack is empty on a sub-screen (LOCKED so it can NEVER re-push!) */
      if (isVisible("notesScreen") || isVisible("resultSummaryScreen")) {
        lockRestoring(220);
        navStack = [];
        if (typeof window.backToChapters === "function") window.backToChapters();
        else if (typeof window.goHome === "function") window.goHome();
        pushTrustedGuard();
        return;
      }

      var subScreens = [
        "chapterScreen",
        "studyScreen",
        "xpLeaderboardScreen",
        "doubtScreen",
        "performanceScreen",
        "notifScreen",
        "adminScreen",
        "downloadsScreen"
      ];
      for (var i = 0; i < subScreens.length; i++) {
        if (isVisible(subScreens[i])) {
          lockRestoring(220);
          navStack = [];
          if (typeof window.goHome === "function") window.goHome();
          pushTrustedGuard();
          return;
        }
      }

      /* 7. On Home screen with empty stack: SINGLE Back press opens "Exit app?" modal */
      lastBackExitTs = 0;
      showAppExitConfirm(function () {
        isExitingApp = true;
        try {
          if (window.Android && typeof window.Android.exitApp === "function") {
            window.Android.exitApp();
            return;
          }
        } catch (e) {}
        try { window.close(); } catch (e) {}
        try {
          var steps = Math.min(depth, Math.max(0, window.history.length - 1));
          if (steps > 0) {
            window.history.go(-steps);
          } else {
            window.history.back();
          }
        } catch (e) {}
        setTimeout(function () {
          if (isExitingApp) {
            try { window.history.back(); } catch (e) {}
          }
        }, 120);
        setTimeout(function () {
          isExitingApp = false;
        }, 800);
      });
      pushTrustedGuard();
      if (depth < 2) pushTrustedGuard();
    });
  }

  /* ---------- Resume Unfinished Quiz Banner ---------- */
  function showResumeQuizBanner() {
    if (document.getElementById("fbResumeBanner")) return;
    if (isVisible("quizScreen")) return;
    var raw = "";
    try { raw = localStorage.getItem(ACTIVE_QUIZ_KEY) || ""; } catch (e) {}
    if (!raw) return;

    var data = null;
    try { data = JSON.parse(raw); } catch (e) {}
    if (!data || !Array.isArray(data.questions) || !data.questions.length) {
      try { localStorage.removeItem(ACTIVE_QUIZ_KEY); } catch (e) {}
      return;
    }

    if (data.savedAt && Date.now() - data.savedAt > 24 * 60 * 60 * 1000) {
      try { localStorage.removeItem(ACTIVE_QUIZ_KEY); } catch (e) {}
      return;
    }

    var home = document.getElementById("homeScreen");
    if (!home) return;

    var qNum = Math.min((data.current || 0) + 1, data.questions.length);
    var total = data.questions.length;
    var titleText = (data.subject ? data.subject + " • " : "") + "सवाल " + qNum + "/" + total;

    var bar = document.createElement("div");
    bar.id = "fbResumeBanner";
    bar.style.cssText =
      "margin:0 0 12px;padding:12px 14px;border-radius:16px;" +
      "background:linear-gradient(135deg,rgba(79,70,229,0.22),rgba(14,165,233,0.16));" +
      "border:1px solid rgba(129,140,248,0.5);display:flex;align-items:center;justify-content:space-between;gap:10px;";
    bar.innerHTML =
      '<div style="min-width:0;">' +
        '<div style="font-size:12px;font-weight:800;color:#c7d2fe;">⏸️ अधूरी क्विज़ सेव है</div>' +
        '<div style="font-size:11px;color:#e2e8f0;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
          titleText.replace(/</g, "&lt;") +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
        '<button type="button" id="fbResumeBtn" style="border:none;border-radius:10px;padding:8px 12px;' +
          'background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;font-size:12px;font-weight:800;cursor:pointer;">' +
          '▶️ जारी रखें' +
        '</button>' +
        '<button type="button" id="fbResumeClose" aria-label="Dismiss" style="border:none;border-radius:8px;width:28px;height:28px;' +
          'background:rgba(148,163,184,0.2);color:#f8fafc;font-size:14px;font-weight:700;cursor:pointer;">×</button>' +
      '</div>';

    var profBar = home.querySelector(".profile-bar");
    if (profBar && profBar.nextSibling) {
      home.insertBefore(bar, profBar.nextSibling);
    } else {
      home.insertBefore(bar, home.firstChild);
    }

    document.getElementById("fbResumeBtn").onclick = function () {
      bar.remove();
      pushTrustedGuard();
      if (typeof window.fbResumeActiveQuiz === "function") {
        window.fbResumeActiveQuiz();
      }
    };
    document.getElementById("fbResumeClose").onclick = function () {
      bar.remove();
      try { localStorage.removeItem(ACTIVE_QUIZ_KEY); } catch (e) {}
    };
  }

  /* ---------- Close AI Guru cleanly (stop voice + restore previous screen) ---------- */
  function stopAllSpeech() {
    try {
      if (typeof window.fbStopAiSpeech === "function") window.fbStopAiSpeech();
    } catch (e) {}
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function fbCloseAiGuru() {
    stopAllSpeech();
    document.body.classList.remove("ai-full-open");
    try {
      if (typeof window.toggleAiHistoryDrawer === "function") window.toggleAiHistoryDrawer(false);
    } catch (e) {}
    var prev = window.fbLastScreenBeforeAi || "";
    window.fbLastScreenBeforeAi = "";
    var aiSc = document.getElementById("aiGuruScreen");
    if (aiSc) aiSc.classList.add("hidden");
    var floatBtn = document.getElementById("aiGuruFloat");
    if (floatBtn) floatBtn.classList.remove("hidden-on-ai");

    if (window.fbReturnToReelsAfterAi && typeof window.fbResumeReelsQuiz === "function") {
      window.fbReturnToReelsAfterAi = false;
      window.fbResumeReelsQuiz();
      return;
    }

    if (prev && prev !== "homeScreen" && prev !== "aiGuruScreen" && document.getElementById(prev)) {
      restoreState(prev);
      return;
    }
    var stackPrev = navStack.pop();
    if (stackPrev && stackPrev !== "aiGuruScreen" && restoreState(stackPrev)) {
      return;
    }
    if (typeof window.switchBottomTab === "function") {
      window.switchBottomTab("home");
    } else if (typeof window.goHome === "function") {
      window.goHome();
    }
  }
  window.fbCloseAiGuru = fbCloseAiGuru;

  function init() {
    initBackGuard();
    setTimeout(showResumeQuizBanner, 600);
    setTimeout(showResumeQuizBanner, 2600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
