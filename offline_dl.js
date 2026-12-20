/* Focus Board - Chapter Offline Question Downloader & Downloads Tab (offline_dl.js v6) */
(function () {
  var STORE_KEY = "focusBoardOfflineChapters";

  function ensureOfflineStyles() {
    if (document.getElementById("offlineDlStyles")) return;
    var st = document.createElement("style");
    st.id = "offlineDlStyles";
    st.textContent = `
      /* Keep 5-tab bottom nav crisp on 1 line on all phones */
      .bottom-nav .bnav-btn {
        font-size: 10.5px !important;
        padding: 6px 2px !important;
        gap: 2px !important;
      }
      .bottom-nav .bnav-ico {
        font-size: 18px !important;
      }
      .dl-mini-btn {
        background: rgba(56, 189, 248, 0.16);
        color: #38bdf8;
        border: 1px solid rgba(56, 189, 248, 0.45);
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .dl-mini-btn.dl-saved {
        background: rgba(34, 197, 94, 0.18);
        color: #4ade80;
        border-color: rgba(34, 197, 94, 0.5);
      }
      .dl-mini-btn:disabled {
        opacity: 0.65;
        cursor: wait;
      }
      .chapter-actions {
        flex-wrap: wrap;
        gap: 6px;
      }
      .dl-top-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        gap: 8px;
      }
      .dl-count-pill {
        background: rgba(56, 189, 248, 0.16);
        border: 1px solid rgba(56, 189, 248, 0.35);
        color: #38bdf8;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 99px;
      }
      .dl-status-bar {
        font-size: 12px;
        color: #94a3b8;
        margin-bottom: 12px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.16);
      }
      .dl-status-bar.is-offline {
        color: #fbbf24;
        border-color: rgba(245, 158, 11, 0.4);
        background: rgba(245, 158, 11, 0.1);
      }
      .dl-item-card {
        background: rgba(30, 41, 59, 0.88);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 14px;
        padding: 12px;
        margin-bottom: 10px;
      }
      .dl-item-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        margin-bottom: 8px;
      }
      .dl-item-title {
        font-size: 14.5px;
        font-weight: 700;
        color: #f8fafc;
        margin: 0 0 3px 0;
      }
      .dl-item-meta {
        font-size: 11.5px;
        color: #94a3b8;
      }
      .dl-item-badge {
        background: rgba(34, 197, 94, 0.18);
        color: #4ade80;
        border: 1px solid rgba(34, 197, 94, 0.35);
        font-size: 11px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 99px;
        white-space: nowrap;
      }
      .dl-item-actions {
        display: flex;
        gap: 7px;
        align-items: center;
      }
      .dl-play-btn {
        flex: 1;
        background: linear-gradient(135deg, #4f46e5, #6366f1);
        color: #ffffff;
        border: none;
        padding: 9px 10px;
        border-radius: 9px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .dl-upd-btn {
        background: rgba(56, 189, 248, 0.16);
        color: #38bdf8;
        border: 1px solid rgba(56, 189, 248, 0.38);
        padding: 9px 10px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .dl-del-btn {
        background: rgba(239, 68, 68, 0.16);
        color: #f87171;
        border: 1px solid rgba(239, 68, 68, 0.38);
        padding: 9px 11px;
        border-radius: 9px;
        font-size: 12px;
        cursor: pointer;
      }
      .dl-empty {
        text-align: center;
        padding: 26px 14px;
        background: rgba(30, 41, 59, 0.72);
        border: 1px dashed rgba(148, 163, 184, 0.3);
        border-radius: 14px;
        color: #94a3b8;
        font-size: 13px;
        line-height: 1.5;
      }
    `;
    document.head.appendChild(st);
  }

  function getActiveClass() {
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile"));
      if (p && String(p.cls || "").indexOf("10") !== -1) return "10th";
    } catch (e) {}
    return "12th Arts";
  }

  function getItemClass(item) {
    if (item && item.cls) {
      return String(item.cls).indexOf("10") !== -1 ? "10th" : "12th Arts";
    }
    var subj = item && item.subject ? String(item.subject) : "";
    return subj.indexOf("10_") === 0 ? "10th" : "12th Arts";
  }

  function displaySubjectName(subj) {
    var s = String(subj || "");
    if (s.indexOf("10_") === 0) return s.slice(3).replace(/SocialScience/, "Social Science");
    return s;
  }

  function makeKey(subject, chapter) {
    return String(subject) + "||" + String(chapter);
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function saveStore(obj) {
    localStorage.setItem(STORE_KEY, JSON.stringify(obj));
  }

  function formatSavedDate(ts) {
    try {
      return new Date(ts).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      });
    } catch (e) {
      return "Saved";
    }
  }

  function dedupeQuestions(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function (item) {
      if (!item || !item.q || !Array.isArray(item.options) || item.options.length !== 4) return;
      var qKey = String(item.q).trim().toLowerCase();
      if (!qKey || seen[qKey]) return;
      seen[qKey] = true;
      out.push({
        q: item.q,
        options: item.options.slice(0, 4),
        answer: parseInt(item.answer, 10) || 0
      });
    });
    return out;
  }

  async function downloadChapterQuestions(subject, chapter, btnEl) {
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "⏳ Saving...";
    }

    var combined = [];
    if (typeof allQuestions !== "undefined" && allQuestions[subject] && Array.isArray(allQuestions[subject][chapter])) {
      combined = combined.concat(allQuestions[subject][chapter]);
    }

    var gotFirebase = false;
    if (typeof dbURL !== "undefined" && navigator.onLine !== false) {
      try {
        var path = encodeURIComponent(subject) + "/" + encodeURIComponent(chapter);
        var res = await fetch(dbURL + "/questions/" + path + ".json");
        if (res.ok) {
          var extra = await res.json();
          if (extra && typeof extra === "object") {
            Object.values(extra).forEach(function (item) {
              if (item && item.q && Array.isArray(item.options) && item.options.length === 4) {
                combined.push(item);
              }
            });
          }
          gotFirebase = true;
        }
      } catch (e) {}
    }

    var clean = dedupeQuestions(combined);
    if (clean.length === 0) {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "⬇️ Download";
      }
      alert("Is chapter mein abhi koi question nahi mila.");
      return false;
    }

    try {
      var store = loadStore();
      var itemCls = String(subject || "").indexOf("10_") === 0 ? "10th" : getActiveClass();
      store[makeKey(subject, chapter)] = {
        subject: subject,
        chapter: chapter,
        cls: itemCls,
        count: clean.length,
        savedAt: Date.now(),
        questions: clean
      };
      saveStore(store);

      if (btnEl) {
        btnEl.disabled = false;
        btnEl.className = "dl-mini-btn dl-saved";
        btnEl.textContent = "✓ " + clean.length + " Qs";
      }
      return true;
    } catch (e) {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "⬇️ Download";
      }
      alert("Phone storage bhar gaya hai! Kuch purane downloaded chapters hata kar fir koshish karein.");
      return false;
    }
  }

  function injectDownloadButtons(subject) {
    ensureOfflineStyles();
    var listDiv = document.getElementById("chapterList");
    if (!listDiv) return;
    var store = loadStore();
    var cards = listDiv.querySelectorAll(".chapter-card");

    cards.forEach(function (card) {
      var titleEl = card.querySelector("strong");
      var actions = card.querySelector(".chapter-actions");
      if (!titleEl || !actions || actions.querySelector(".dl-mini-btn")) return;

      var chapterName = titleEl.textContent.trim();
      var saved = store[makeKey(subject, chapterName)];
      var dlBtn = document.createElement("button");
      dlBtn.type = "button";
      if (saved && saved.count) {
        dlBtn.className = "dl-mini-btn dl-saved";
        dlBtn.textContent = "✓ " + saved.count + " Qs";
        dlBtn.title = "Dobara tap karke latest questions update karein";
      } else {
        dlBtn.className = "dl-mini-btn";
        dlBtn.textContent = "⬇️ Download";
      }
      dlBtn.onclick = function () {
        downloadChapterQuestions(subject, chapterName, dlBtn);
      };
      var mmBtn = actions.querySelector(".mm-open-btn");
      if (mmBtn) {
        actions.insertBefore(dlBtn, mmBtn);
      } else {
        actions.appendChild(dlBtn);
      }
    });
  }

  function setActiveDlTab() {
    ["navBtnStudy", "navBtnHome", "navBtnAi", "navBtnXp", "navBtnDl"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove("active");
    });
    var dl = document.getElementById("navBtnDl");
    if (dl) dl.classList.add("active");
  }

  function clearDlTab() {
    var dl = document.getElementById("navBtnDl");
    if (dl) dl.classList.remove("active");
  }

  function ensureDownloadsScreen() {
    ensureOfflineStyles();
    var sc = document.getElementById("downloadsScreen");
    if (sc) return sc;
    var container = document.querySelector(".app-container");
    if (!container) return null;
    sc = document.createElement("div");
    sc.id = "downloadsScreen";
    sc.className = "hidden";
    sc.innerHTML =
      '<div class="dl-top-head">' +
      '  <h2 style="margin:0;">⬇️ Offline Downloads</h2>' +
      '  <span id="dlCountPill" class="dl-count-pill">0 Chapters</span>' +
      '</div>' +
      '<div id="dlStatusBar" class="dl-status-bar"></div>' +
      '<div id="downloadsList"></div>';
    container.appendChild(sc);
    return sc;
  }

  window.playOfflineQuiz = function (subject, chapter) {
    var store = loadStore();
    var entry = store[makeKey(subject, chapter)];
    if (!entry || !Array.isArray(entry.questions) || entry.questions.length === 0) {
      alert("Is chapter ke saved questions nahi mile.");
      return;
    }

    if (typeof allQuestions !== "undefined") {
      if (!allQuestions[subject]) allQuestions[subject] = {};
      var origList = allQuestions[subject][chapter];
      allQuestions[subject][chapter] = entry.questions.slice();
      if (typeof window.startQuiz === "function") {
        window.startQuiz(subject, chapter);
      }
      /* Restore original built-in reference cleanly on next tick */
      setTimeout(function () {
        if (origList) allQuestions[subject][chapter] = origList;
      }, 300);
    }
  };

  window.deleteOfflineChapter = function (subject, chapter) {
    if (!confirm("Kya aap \"" + chapter + "\" ko offline Downloads se hatana chahte hain?")) return;
    var store = loadStore();
    delete store[makeKey(subject, chapter)];
    try {
      saveStore(store);
    } catch (e) {}
    renderDownloadsList();
  };

  function renderDownloadsList() {
    var pill = document.getElementById("dlCountPill");
    var bar = document.getElementById("dlStatusBar");
    var listEl = document.getElementById("downloadsList");
    if (!listEl) return;

    var activeCls = getActiveClass();
    var headTitle = document.querySelector("#downloadsScreen .dl-top-head h2");
    if (headTitle) {
      headTitle.textContent = "⬇️ Downloads • " + (activeCls === "10th" ? "Class 10th" : "Class 12th");
    }

    var store = loadStore();
    var items = Object.keys(store).map(function (k) { return store[k]; }).filter(function (x) {
      return x && x.subject && x.chapter && Array.isArray(x.questions) && getItemClass(x) === activeCls;
    });
    items.sort(function (a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });

    if (pill) pill.textContent = items.length + (items.length === 1 ? " Chapter" : " Chapters");
    if (bar) {
      if (navigator.onLine === false) {
        bar.className = "dl-status-bar is-offline";
        bar.textContent = "📡 Offline Mode: Neeche se koi bhi saved chapter bina internet ke hal karein!";
      } else {
        bar.className = "dl-status-bar";
        bar.textContent = "✓ Online: Saved chapters bina internet ke bhi chalenge. Naye sawalon ke liye ↻ Update dabayein.";
      }
    }

    listEl.innerHTML = "";
    if (items.length === 0) {
      listEl.innerHTML =
        '<div class="dl-empty">' +
        '  <div style="font-size:32px;margin-bottom:6px;">📥</div>' +
        '  <strong style="color:#f8fafc;display:block;margin-bottom:4px;">' + (activeCls === "10th" ? "Class 10th" : "Class 12th") + ' mein abhi koi chapter download nahi hai</strong>' +
        '  Kisi bhi subject ke chapters kholein aur uske aage <b>⬇️ Download</b> button dabayein — fir bina internet ke quiz khel sakenge!' +
        '</div>';
      return;
    }

    items.forEach(function (item) {
      var card = document.createElement("div");
      card.className = "dl-item-card";
      card.innerHTML =
        '<div class="dl-item-top">' +
        '  <div style="min-width:0;">' +
        '    <div class="dl-item-title"></div>' +
        '    <div class="dl-item-meta"></div>' +
        '  </div>' +
        '  <span class="dl-item-badge"></span>' +
        '</div>' +
        '<div class="dl-item-actions">' +
        '  <button type="button" class="dl-play-btn">▶ Play Offline</button>' +
        '  <button type="button" class="dl-upd-btn" title="Update questions">↻</button>' +
        '  <button type="button" class="dl-del-btn" title="Delete">🗑️</button>' +
        '</div>';
      card.querySelector(".dl-item-title").textContent = item.chapter;
      card.querySelector(".dl-item-meta").textContent = displaySubjectName(item.subject) + " • Saved " + formatSavedDate(item.savedAt || Date.now());
      card.querySelector(".dl-item-badge").textContent = (item.count || item.questions.length) + " Qs";
      card.querySelector(".dl-play-btn").onclick = function () {
        playOfflineQuiz(item.subject, item.chapter);
      };
      card.querySelector(".dl-upd-btn").onclick = async function () {
        var btn = this;
        btn.disabled = true;
        btn.textContent = "⏳";
        await downloadChapterQuestions(item.subject, item.chapter, null);
        renderDownloadsList();
      };
      card.querySelector(".dl-del-btn").onclick = function () {
        deleteOfflineChapter(item.subject, item.chapter);
      };
      listEl.appendChild(card);
    });
  }

  window.openDownloads = function () {
    if (typeof hideAllScreens === "function") hideAllScreens();
    var sc = ensureDownloadsScreen();
    if (!sc) return;
    sc.classList.remove("hidden");
    setActiveDlTab();
    renderDownloadsList();
  };

  /* Hook hideAllScreens so #downloadsScreen hides whenever leaving */
  var prevHideAll = window.hideAllScreens;
  window.hideAllScreens = function () {
    if (typeof prevHideAll === "function") prevHideAll();
    var sc = document.getElementById("downloadsScreen");
    if (sc) sc.classList.add("hidden");
    clearDlTab();
  };

  /* Hook openChapters to add ⬇️ Download button next to every chapter */
  var prevOpenChapters = window.openChapters;
  if (typeof prevOpenChapters === "function") {
    window.openChapters = function (subject) {
      prevOpenChapters(subject);
      injectDownloadButtons(subject);
    };
  }

  function observeChapterCards() {
    ensureOfflineStyles();
    var listDiv = document.getElementById("chapterList");
    if (!listDiv || listDiv._dlObserved) return;
    listDiv._dlObserved = true;
    var mo = new MutationObserver(function () {
      var subj = (typeof currentSubject !== "undefined" && currentSubject) ? currentSubject : "";
      if (subj) injectDownloadButtons(subj);
    });
    mo.observe(listDiv, { childList: true });
    var cur = (typeof currentSubject !== "undefined" && currentSubject) ? currentSubject : "";
    if (cur) injectDownloadButtons(cur);
  }

  /* Ensure styling & observer load right away */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeChapterCards);
  } else {
    observeChapterCards();
  }
  window.addEventListener("load", observeChapterCards);
})();

/* ---------- STRICT OFFLINE DOWNLOADS-ONLY MODE (offline_dl.js v6) ---------- */
(function () {
  "use strict";

  function injectOfflineOnlyCss() {
    var st = document.getElementById("fbOfflineOnlyCss");
    if (!st) {
      st = document.createElement("style");
      st.id = "fbOfflineOnlyCss";
      document.head.appendChild(st);
    }
    st.textContent = [
      /* Hide all non-offline bottom nav buttons & center Downloads */
      "body.fb-offline-mode #bottomNav{display:flex!important;justify-content:center!important;-webkit-mask-image:none!important;mask-image:none!important;border-top-left-radius:0!important;border-top-right-radius:0!important;}",
      "body.fb-offline-mode #fbPowerFloatBtn,body.fb-offline-mode #fbPowerSweepBar,body.fb-offline-mode #fbPowerSpacer,body.fb-offline-mode #fbPowerOverlay,body.fb-offline-mode #fbGoldCoinBtn,body.fb-offline-mode #fbReferOverlay{display:none!important;}",
      "body.fb-offline-mode #navBtnHome,body.fb-offline-mode #navBtnStudy,body.fb-offline-mode #navBtnXp{display:none!important;}",
      "body.fb-offline-mode #navBtnDl{display:flex!important;flex:0 0 auto!important;min-width:168px!important;padding-left:22px!important;padding-right:22px!important;justify-content:center!important;align-items:center!important;}",
      /* Hide ALL online-only header controls, menu, profile, bell, theme, streak, ID card, AI Guru */
      "body.fb-offline-mode .pw-menu-btn,body.fb-offline-mode .header-actions,body.fb-offline-mode .share-btn,body.fb-offline-mode .bell-btn,body.fb-offline-mode #fbHeaderRow2,body.fb-offline-mode .fb-header-row2,body.fb-offline-mode #themeToggleBtn,body.fb-offline-mode #fbStreakBtn,body.fb-offline-mode #fbProfileAvatarBtn,body.fb-offline-mode #fbAvatarBtn,body.fb-offline-mode .fb-profile-avatar-btn,body.fb-offline-mode #fbUploadBtn{display:none!important;}",
      "body.fb-offline-mode #fbStudentFlipWrap,body.fb-offline-mode #fbHomeCountdownBar,body.fb-offline-mode #sideDrawer,body.fb-offline-mode #fbLoginModal{display:none!important;}",
      "body.fb-offline-mode #aiGuruFab,body.fb-offline-mode .aig-fab,body.fb-offline-mode #fbAiBubble,body.fb-offline-mode #aiGuruScreen{display:none!important;}",
      /* Hide ALL online screens while offline — ONLY Downloads + Offline Quiz/Result allowed */
      "body.fb-offline-mode #homeScreen,body.fb-offline-mode #studyScreen,body.fb-offline-mode #chapterScreen,body.fb-offline-mode #notesScreen,body.fb-offline-mode #doubtScreen,body.fb-offline-mode #performanceScreen,body.fb-offline-mode #notifScreen,body.fb-offline-mode #adminScreen,body.fb-offline-mode #xpScreen,body.fb-offline-mode #profileScreen{display:none!important;}",
      /* Hide online-only tabs/buttons inside Result screen during offline quiz */
      "body.fb-offline-mode #resTabLeaderboard,body.fb-offline-mode #resLeaderboardPane,body.fb-offline-mode .guru-sol-btn,body.fb-offline-mode .res-guru-btn{display:none!important;}",
      /* Show clean Offline badge next to brand title */
      "body.fb-offline-mode .brand-text .subtitle::after{content:' • 📵 Offline Only';color:#f59e0b;font-weight:700;}"
    ].join("\n");
  }

  function isInOfflineQuizOrResult() {
    var q = document.getElementById("quizScreen");
    var r = document.getElementById("resultSummaryScreen");
    return (q && !q.classList.contains("hidden")) || (r && !r.classList.contains("hidden"));
  }

  function enforceOfflineDownloadsView(forceOpenDownloads) {
    injectOfflineOnlyCss();
    var isOffline = !navigator.onLine;
    document.body.classList.toggle("fb-offline-mode", isOffline);

    if (isOffline) {
      if (forceOpenDownloads && !isInOfflineQuizOrResult() && typeof window.openDownloads === "function") {
        window.openDownloads();
      }
      var dlBtn = document.getElementById("navBtnDl");
      if (dlBtn) dlBtn.classList.add("active");
    } else {
      var dlScreen = document.getElementById("downloadsScreen");
      if (dlScreen && !dlScreen.classList.contains("hidden") && typeof window.openDownloads === "function") {
        window.openDownloads();
      }
    }
  }

  // While offline, "← Chapters" button on Result screen sends student straight back to Downloads
  var _origBackToChapters = window.backToChapters;
  window.backToChapters = function () {
    if (!navigator.onLine && typeof window.openDownloads === "function") {
      window.openDownloads();
      return;
    }
    if (typeof _origBackToChapters === "function") return _origBackToChapters();
  };

  window.addEventListener("offline", function () {
    enforceOfflineDownloadsView(true);
  });
  window.addEventListener("online", function () {
    enforceOfflineDownloadsView(false);
  });

  function initStrictOffline() {
    injectOfflineOnlyCss();
    if (!navigator.onLine) {
      enforceOfflineDownloadsView(true);
      setTimeout(function () {
        if (!navigator.onLine && !isInOfflineQuizOrResult()) enforceOfflineDownloadsView(true);
      }, 600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStrictOffline);
  } else {
    initStrictOffline();
  }
})();
