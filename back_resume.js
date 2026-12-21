/* Focus Board — Smart Back Button & Quiz Auto-Resume (back_resume.js v3)
 * - Uses REAL user-gesture (click/touchstart) history entries so Android Chrome
 *   NEVER skips them via History Manipulation Intervention
 * - Keeps 1-step back working reliably even after 3, 5, or 20 consecutive Back presses
 * - Closes open popups/modals first, confirms before leaving an active quiz
 * - Double-back on Home screen shows toast before exiting
 * - Shows a Resume banner if an unfinished quiz was interrupted (Home/Overview/reload)
 */
(function () {
  "use strict";

  var ACTIVE_QUIZ_KEY = "fb_active_quiz_v1";
  var lastBackExitTs = 0;
  var guardReady = false;
  var depth = 0;
  var MAX_DEPTH = 3;

  function isVisible(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    if (el.classList.contains("hidden")) return false;
    var st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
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

  /* Called inside real user gestures (click/touchstart) so Chrome NEVER ignores it */
  function pushTrustedGuard() {
    try {
      if (depth < MAX_DEPTH) {
        window.history.pushState({ fbGuard: true, d: ++depth, ts: Date.now() }, "");
      }
    } catch (e) {}
  }

  function ensureGuardOnInteraction() {
    var bump = function () {
      if (depth < 2) {
        pushTrustedGuard();
      }
    };
    document.addEventListener("pointerdown", bump, { passive: true, capture: true });
    document.addEventListener("click", bump, { passive: true, capture: true });
  }

  function wrapNavFunctions() {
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
          pushTrustedGuard();
          return orig.apply(this, arguments);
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
      /* Seed initial buffer entries */
      window.history.pushState({ fbGuard: true, d: 1 }, "");
      window.history.pushState({ fbGuard: true, d: 2 }, "");
      depth = 2;
    } catch (e) {}

    ensureGuardOnInteraction();
    wrapNavFunctions();
    setTimeout(wrapNavFunctions, 400);
    setTimeout(wrapNavFunctions, 1200);

    window.addEventListener("popstate", function (ev) {
      if (depth > 0) depth--;

      /* 1. Close modals / overlays first */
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

      var profScr = document.getElementById("fbProfileScreen");
      if (profScr && profScr.classList.contains("open")) {
        profScr.classList.remove("open");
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

      /* 1b. Logout confirmation modals */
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

      /* 1c. Power Button 2-option chooser popup */
      var pwChooser = document.getElementById("fbPowerChooser");
      if (pwChooser && !pwChooser.classList.contains("hidden")) {
        var pwBd = document.getElementById("fbPowerChooserBackdrop");
        if (pwBd) pwBd.click();
        else pwChooser.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      /* 1d. Reels Quiz full-screen feed */
      var reelsOv = document.getElementById("fbReelsOverlay");
      if (reelsOv && !reelsOv.classList.contains("hidden") && window.getComputedStyle(reelsOv).display !== "none") {
        window.fbReturnToReelsAfterAi = false;
        reelsOv.classList.add("hidden");
        document.body.classList.remove("fb-reels-open");
        var rClose = document.getElementById("fbReelsClose");
        if (rClose && typeof rClose.click === "function") {
          try { rClose.click(); } catch (e) {}
        }
        pushTrustedGuard();
        return;
      }

      /* 1e. Focus Power Hub overlay */
      var powerOv = document.getElementById("fbPowerOverlay");
      if (powerOv && !powerOv.classList.contains("hidden") && window.getComputedStyle(powerOv).display !== "none") {
        var phClose = document.getElementById("fbPhClose");
        if (phClose) phClose.click();
        else powerOv.classList.add("hidden");
        pushTrustedGuard();
        return;
      }

      /* 1f. 1v1 Battleground full-screen arena */
      var battleSc = document.getElementById("fbBattleScreen");
      if (battleSc && battleSc.classList.contains("open")) {
        var bExit = document.getElementById("fbbDoneExitBtn") || document.getElementById("fbbExitBtn") || document.getElementById("fbbErrExit");
        if (bExit) bExit.click();
        else battleSc.classList.remove("open");
        pushTrustedGuard();
        return;
      }

      /* 1g. Refer / Coins / App Lock modals */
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

      /* 2. Quiz Screen: save progress & confirm before leaving */
      if (isVisible("quizScreen")) {
        try { if (window.fbSaveActiveQuiz) window.fbSaveActiveQuiz(); } catch (e) {}
        showQuizExitConfirm(function () {
          if (typeof window.backToChapters === "function") window.backToChapters();
          else if (typeof window.goHome === "function") window.goHome();
        });
        pushTrustedGuard();
        return;
      }

      /* 3. Step back 1 screen cleanly */
      if (isVisible("notesScreen") || isVisible("resultSummaryScreen")) {
        if (typeof window.backToChapters === "function") window.backToChapters();
        else if (typeof window.goHome === "function") window.goHome();
        pushTrustedGuard();
        return;
      }

      /* 2b. AI Guru screen: stop speech & return to the exact screen that opened it */
      if (isVisible("aiGuruScreen")) {
        fbCloseAiGuru();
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
          if (typeof window.goHome === "function") window.goHome();
          pushTrustedGuard();
          return;
        }
      }

      /* 4. On Home screen: double-back to exit */
      var now = Date.now();
      if (now - lastBackExitTs < 2000) {
        try {
          if (ev.state && ev.state.fbRoot) return;
          window.history.go(-(depth + 1));
        } catch (e) {}
        return;
      }
      lastBackExitTs = now;
      showToast("बाहर निकलने के लिए फिर से Back दबाएँ");
      pushTrustedGuard();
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
      if (typeof window.hideAllScreens === "function") window.hideAllScreens();
      document.getElementById(prev).classList.remove("hidden");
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
