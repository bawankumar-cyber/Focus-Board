/* ============================================================
   Focus Board — Wrong Question Copy (गलत प्रश्नों की कॉपी)
   Tracks today's wrong questions, weekly total mistakes, and
   lets students interactively solve every mistake right inside.
   Version: 2.0 (Strict Class 10th / 12th Isolation)
   ============================================================ */
(function () {
  "use strict";

  if (window.__fbWrongCopyLoaded) return;
  window.__fbWrongCopyLoaded = true;

  var STORAGE_PREFIX = "fb_wrong_copy_v1_";
  var STYLE_ID = "fbWrongCopyStyle";
  var HOME_CARD_ID = "fbWrongCopyHomeCard";
  var PERF_BTN_ID = "fbWrongCopyPerfBtn";
  var OVERLAY_ID = "fbWrongCopyOverlay";

  var activeTab = "today"; // today | week | pending | solved
  var activeSubject = "ALL";
  var quizState = null; // null or { list, idx, score, fixedCount, answered, correctIdx, shuffledOpts }

  /* ---------- CLASS & DATE HELPERS ---------- */
  function getClassKey() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        var k = window.fbGetActiveClassKey();
        if (k === "10" || k === "12") return k;
      }
    } catch (e) {}
    return "12";
  }

  function getStoreKey() {
    return STORAGE_PREFIX + getClassKey();
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function getDateKey(ts) {
    var d = ts ? new Date(ts) : new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function getWeekStartTs() {
    var now = new Date();
    var day = now.getDay(); // 0=Sun, 1=Mon...
    var diff = day === 0 ? 6 : day - 1; // Monday start
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diff, 0, 0, 0, 0);
    return start.getTime();
  }

  function formatShortDate(dateKey) {
    if (!dateKey) return "";
    var today = getDateKey();
    if (dateKey === today) return "आज";
    var yest = getDateKey(Date.now() - 86400000);
    if (dateKey === yest) return "कल";
    var parts = dateKey.split("-");
    if (parts.length !== 3) return dateKey;
    return parts[2] + "/" + parts[1];
  }

  function makeQuestionId(subject, chapter, qText) {
    var raw = String(subject || "") + "|" + String(chapter || "") + "|" + String(qText || "").trim();
    var hash = 5381;
    for (var i = 0; i < raw.length; i++) {
      hash = ((hash << 5) + hash + raw.charCodeAt(i)) | 0;
    }
    return "wq_" + (hash >>> 0).toString(36) + "_" + raw.length;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /* ---------- STORAGE ---------- */
  function loadStore() {
    var empty = { items: {}, log: [] };
    try {
      var getter = typeof window.fbRawGetItem === "function" ? window.fbRawGetItem : function (k) { return localStorage.getItem(k); };
      var raw = getter(getStoreKey());
      if (!raw) return empty;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return empty;
      if (!parsed.items || typeof parsed.items !== "object") parsed.items = {};
      if (!Array.isArray(parsed.log)) parsed.log = [];
      return parsed;
    } catch (e) {
      return empty;
    }
  }

  function saveStore(store) {
    try {
      // Prune mistake log older than 60 days to keep storage light
      var cutoff = Date.now() - 60 * 86400000;
      if (Array.isArray(store.log) && store.log.length > 0) {
        store.log = store.log.filter(function (entry) {
          return entry && Number(entry.ts) >= cutoff;
        });
        if (store.log.length > 1500) {
          store.log = store.log.slice(store.log.length - 1500);
        }
      }
      var setter = typeof window.fbRawSetItem === "function" ? window.fbRawSetItem : function (k, v) { localStorage.setItem(k, v); };
      setter(getStoreKey(), JSON.stringify(store));
    } catch (e) {}
  }

  function recordWrongQuestion(payload) {
    if (!payload || !payload.q || !Array.isArray(payload.options) || payload.options.length < 2) {
      return false;
    }
    var now = Date.now();
    var todayKey = getDateKey(now);
    var subject = String(payload.subject || "General");
    var chapter = String(payload.chapter || "Quiz");
    var qText = String(payload.q).trim();
    var ansIdx = parseInt(payload.answerIdx, 10);
    if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= payload.options.length) {
      ansIdx = 0;
    }

    var id = makeQuestionId(subject, chapter, qText);
    var store = loadStore();
    var existing = store.items[id];

    if (existing) {
      existing.options = payload.options.slice(0, 4);
      existing.answerIdx = ansIdx;
      existing.lastWrongAt = now;
      existing.lastDateKey = todayKey;
      existing.wrongCount = (Number(existing.wrongCount) || 1) + 1;
      existing.lastSelectedText = payload.selectedText ? String(payload.selectedText) : "";
      existing.solved = false;
      existing.solvedAt = 0;
    } else {
      store.items[id] = {
        id: id,
        q: qText,
        options: payload.options.slice(0, 4),
        answerIdx: ansIdx,
        subject: subject,
        chapter: chapter,
        cls: getClassKey(),
        firstWrongAt: now,
        lastWrongAt: now,
        lastDateKey: todayKey,
        wrongCount: 1,
        lastSelectedText: payload.selectedText ? String(payload.selectedText) : "",
        solved: false,
        solvedAt: 0
      };
    }

    store.log.push({ id: id, ts: now, dateKey: todayKey, cls: getClassKey() });
    saveStore(store);
    refreshBadges();
    return true;
  }

  function markItemSolved(id, isSolved) {
    var store = loadStore();
    var item = store.items[id];
    if (!item) return;
    item.solved = !!isSolved;
    item.solvedAt = isSolved ? Date.now() : 0;
    saveStore(store);
    refreshBadges();
  }

  function deleteItem(id) {
    var store = loadStore();
    if (store.items[id]) {
      delete store.items[id];
      saveStore(store);
      refreshBadges();
    }
  }

  function clearSolvedItems() {
    var store = loadStore();
    var removed = 0;
    Object.keys(store.items).forEach(function (id) {
      if (store.items[id] && store.items[id].solved) {
        delete store.items[id];
        removed++;
      }
    });
    saveStore(store);
    refreshBadges();
    return removed;
  }

  function getSummary() {
    var store = loadStore();
    var todayKey = getDateKey();
    var weekStart = getWeekStartTs();
    var curCls = getClassKey();
    var items = Object.keys(store.items).map(function (k) { return store.items[k]; }).filter(function (it) {
      return it && (!it.cls || String(it.cls) === curCls);
    });

    var todayPending = 0;
    var todayTotal = 0;
    var weekUnique = 0;
    var totalPending = 0;
    var solvedCount = 0;

    items.forEach(function (it) {
      if (!it) return;
      if (it.solved) {
        solvedCount++;
      } else {
        totalPending++;
      }
      if (it.lastDateKey === todayKey) {
        todayTotal++;
        if (!it.solved) todayPending++;
      }
      if ((Number(it.lastWrongAt) || 0) >= weekStart) {
        weekUnique++;
      }
    });

    var todayMistakes = 0;
    var weekMistakes = 0;
    store.log.forEach(function (entry) {
      if (!entry) return;
      if (entry.cls && String(entry.cls) !== curCls) return;
      var ts = Number(entry.ts) || 0;
      if (entry.dateKey === todayKey) todayMistakes++;
      if (ts >= weekStart) weekMistakes++;
    });

    return {
      todayPending: todayPending,
      todayTotal: todayTotal,
      todayMistakes: todayMistakes,
      weekUnique: weekUnique,
      weekMistakes: weekMistakes,
      totalPending: totalPending,
      solvedCount: solvedCount,
      allCount: items.length
    };
  }

  function getFilteredItems(tab, subjectFilter) {
    var store = loadStore();
    var todayKey = getDateKey();
    var weekStart = getWeekStartTs();
    var curCls = getClassKey();
    var list = Object.keys(store.items).map(function (k) { return store.items[k]; }).filter(function (it) {
      return it && (!it.cls || String(it.cls) === curCls);
    });

    list = list.filter(function (it) {
      if (tab === "today") {
        return it.lastDateKey === todayKey && !it.solved;
      }
      if (tab === "week") {
        return (Number(it.lastWrongAt) || 0) >= weekStart && !it.solved;
      }
      if (tab === "pending") {
        return !it.solved;
      }
      if (tab === "solved") {
        return !!it.solved;
      }
      return true;
    });

    if (subjectFilter && subjectFilter !== "ALL") {
      list = list.filter(function (it) { return it.subject === subjectFilter; });
    }

    list.sort(function (a, b) {
      return (Number(b.lastWrongAt) || 0) - (Number(a.lastWrongAt) || 0);
    });
    return list;
  }

  function getAllSubjects() {
    var store = loadStore();
    var set = {};
    Object.keys(store.items).forEach(function (k) {
      var it = store.items[k];
      if (it && it.subject) set[it.subject] = true;
    });
    return Object.keys(set).sort();
  }

  /* ---------- HOOK script.js checkAnswer ---------- */
  function installQuizHook() {
    if (window.__fbWrongCopyHooked) return;
    if (typeof window.checkAnswer !== "function") return;
    window.__fbWrongCopyHooked = true;

    var origCheckAnswer = window.checkAnswer;
    window.checkAnswer = function (selectedBtn, selectedIndex) {
      var wasAnswered = false;
      var qData = null;
      var subj = "";
      var chap = "";
      var correctIdx = 0;
      var selectedText = "";
      var isWrong = false;

      try {
        wasAnswered = (typeof currentAnswered !== "undefined" && !!currentAnswered);
        if (!wasAnswered && typeof activeQuestions !== "undefined" && typeof current !== "undefined") {
          qData = activeQuestions[current] || null;
          subj = typeof currentSubject !== "undefined" ? currentSubject : "";
          chap = typeof currentChapter !== "undefined" ? currentChapter : "";
          correctIdx = typeof currentCorrectIndex !== "undefined" ? currentCorrectIndex : 0;
          selectedText = selectedBtn && selectedBtn.textContent ? selectedBtn.textContent : "";
          isWrong = selectedIndex !== correctIdx;
        }
      } catch (e) {}

      var ret = origCheckAnswer.apply(this, arguments);

      try {
        if (!wasAnswered && isWrong && qData && qData.q && Array.isArray(qData.options)) {
          recordWrongQuestion({
            q: qData.q,
            options: qData.options,
            answerIdx: qData.answer,
            subject: subj,
            chapter: chap,
            selectedText: selectedText
          });
          showToast("📓 गलत प्रश्न कॉपी में जुड़ गया!");
        }
      } catch (e) {}

      return ret;
    };
  }

  /* ---------- TOAST ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("fbWqToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "fbWqToast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (el) el.classList.remove("show");
    }, 2200);
  }

  /* ---------- STYLES ---------- */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      /* Home compact card — balanced with compact Model Paper card */
      "#" + HOME_CARD_ID + "{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:8px 0 10px;padding:10px 13px;border-radius:14px;border:1px solid rgba(244,63,94,0.38);background:linear-gradient(135deg,rgba(159,18,57,0.28),rgba(30,41,59,0.92));color:#f8fafc;cursor:pointer;text-align:left;box-shadow:0 6px 18px rgba(0,0,0,0.25);transition:transform 0.14s ease,border-color 0.14s ease;font-family:inherit;}" +
      "#" + HOME_CARD_ID + ":active{transform:scale(0.985);}" +
      "body.light-mode #" + HOME_CARD_ID + ",body.light-theme #" + HOME_CARD_ID + "{background:linear-gradient(135deg,#fff1f2,#ffe4e6);color:#0f172a;border-color:rgba(225,29,72,0.32);box-shadow:0 4px 12px rgba(225,29,72,0.08);}" +
      ".fb-wq-hc-left{display:flex;align-items:center;gap:10px;min-width:0;flex:1;}" +
      ".fb-wq-hc-ico{width:36px;height:36px;flex-shrink:0;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;background:rgba(244,63,94,0.22);border:1px solid rgba(251,113,133,0.4);}" +
      "body.light-mode .fb-wq-hc-ico,body.light-theme .fb-wq-hc-ico{background:#fecdd3;border-color:#fda4af;}" +
      ".fb-wq-hc-text{min-width:0;flex:1;}" +
      ".fb-wq-hc-title{font-size:14px;font-weight:800;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".fb-wq-hc-sub{font-size:11px;font-weight:600;color:#fda4af;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      "body.light-mode .fb-wq-hc-sub,body.light-theme .fb-wq-hc-sub{color:#be123c;}" +
      ".fb-wq-hc-badge{flex-shrink:0;padding:4px 9px;border-radius:999px;background:linear-gradient(135deg,#f43f5e,#e11d48);color:#fff;font-size:11px;font-weight:800;letter-spacing:0.1px;box-shadow:0 2px 8px rgba(225,29,72,0.35);}" +
      ".fb-wq-hc-badge.ok{background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 2px 8px rgba(16,185,129,0.3);}" +

      /* Performance screen button */
      "#" + PERF_BTN_ID + "{width:100%;margin-top:10px;padding:11px 14px;border-radius:12px;border:1px solid rgba(244,63,94,0.45);background:linear-gradient(135deg,rgba(225,29,72,0.22),rgba(30,41,59,0.9));color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;}" +
      "body.light-mode #" + PERF_BTN_ID + ",body.light-theme #" + PERF_BTN_ID + "{background:#fff1f2;color:#9f1239;border-color:#fda4af;}" +

      /* Fullscreen Overlay */
      "#" + OVERLAY_ID + "{position:fixed;inset:0;z-index:9990;background:#0b1120;color:#f8fafc;display:flex;flex-direction:column;font-family:inherit;overflow:hidden;}" +
      "body.light-mode #" + OVERLAY_ID + ",body.light-theme #" + OVERLAY_ID + "{background:#f8fafc;color:#0f172a;}" +
      ".fb-wq-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 15px 12px;background:#0f172a;border-bottom:1px solid rgba(148,163,184,0.2);flex-shrink:0;}" +
      "body.light-mode .fb-wq-head,body.light-theme .fb-wq-head{background:#ffffff;border-bottom-color:#e2e8f0;}" +
      ".fb-wq-head-l{display:flex;align-items:center;gap:9px;min-width:0;}" +
      ".fb-wq-head-title{font-size:16px;font-weight:900;line-height:1.2;}" +
      ".fb-wq-cls-pill{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.18);color:#fbbf24;border:1px solid rgba(245,158,11,0.4);}" +
      "body.light-mode .fb-wq-cls-pill,body.light-theme .fb-wq-cls-pill{background:#fef3c7;color:#b45309;border-color:#fcd34d;}" +
      ".fb-wq-close{width:34px;height:34px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.7);color:#f8fafc;font-size:16px;font-weight:800;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-wq-close,body.light-theme .fb-wq-close{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;}" +

      ".fb-wq-body{flex:1;overflow-y:auto;padding:12px 14px 28px;-webkit-overflow-scrolling:touch;}" +

      /* 3 KPI cards */
      ".fb-wq-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;}" +
      ".fb-wq-stat{padding:10px 8px;border-radius:12px;text-align:center;background:#1e293b;border:1px solid rgba(148,163,184,0.16);}" +
      "body.light-mode .fb-wq-stat,body.light-theme .fb-wq-stat{background:#ffffff;border-color:#e2e8f0;box-shadow:0 2px 6px rgba(15,23,42,0.04);}" +
      ".fb-wq-stat-num{font-size:20px;font-weight:900;line-height:1.15;}" +
      ".fb-wq-stat-num.red{color:#fb7185;}" +
      ".fb-wq-stat-num.amber{color:#fbbf24;}" +
      ".fb-wq-stat-num.green{color:#34d399;}" +
      "body.light-mode .fb-wq-stat-num.red,body.light-theme .fb-wq-stat-num.red{color:#e11d48;}" +
      "body.light-mode .fb-wq-stat-num.amber,body.light-theme .fb-wq-stat-num.amber{color:#d97706;}" +
      "body.light-mode .fb-wq-stat-num.green,body.light-theme .fb-wq-stat-num.green{color:#059669;}" +
      ".fb-wq-stat-lbl{font-size:10.5px;font-weight:700;color:#94a3b8;margin-top:3px;}" +
      "body.light-mode .fb-wq-stat-lbl,body.light-theme .fb-wq-stat-lbl{color:#64748b;}" +

      /* Tabs */
      ".fb-wq-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;}" +
      ".fb-wq-tab{padding:8px 4px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:#1e293b;color:#cbd5e1;font-size:11.5px;font-weight:800;cursor:pointer;text-align:center;}" +
      ".fb-wq-tab.active{background:linear-gradient(135deg,#f43f5e,#e11d48);color:#fff;border-color:transparent;}" +
      "body.light-mode .fb-wq-tab,body.light-theme .fb-wq-tab{background:#fff;color:#334155;border-color:#cbd5e1;}" +
      "body.light-mode .fb-wq-tab.active,body.light-theme .fb-wq-tab.active{background:linear-gradient(135deg,#f43f5e,#e11d48);color:#fff;border-color:transparent;}" +

      /* Subject filter pills */
      ".fb-wq-subs{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px;-webkit-overflow-scrolling:touch;}" +
      ".fb-wq-sub{flex-shrink:0;padding:5px 11px;border-radius:999px;border:1px solid rgba(148,163,184,0.25);background:#1e293b;color:#cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;}" +
      ".fb-wq-sub.active{background:#f59e0b;color:#0f172a;border-color:#f59e0b;}" +
      "body.light-mode .fb-wq-sub,body.light-theme .fb-wq-sub{background:#fff;color:#334155;border-color:#cbd5e1;}" +
      "body.light-mode .fb-wq-sub.active,body.light-theme .fb-wq-sub.active{background:#d97706;color:#fff;border-color:#d97706;}" +

      /* Action buttons */
      ".fb-wq-actions{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;}" +
      ".fb-wq-btn-primary{flex:1;min-width:155px;padding:10px 12px;border:none;border-radius:11px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(16,185,129,0.28);}" +
      ".fb-wq-btn-sec{padding:10px 12px;border-radius:11px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;}" +
      "body.light-mode .fb-wq-btn-sec,body.light-theme .fb-wq-btn-sec{background:#fff;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-wq-btn-danger{padding:10px 12px;border-radius:11px;border:1px solid rgba(244,63,94,0.4);background:rgba(244,63,94,0.14);color:#fda4af;font-size:12px;font-weight:800;cursor:pointer;}" +
      "body.light-mode .fb-wq-btn-danger,body.light-theme .fb-wq-btn-danger{background:#fff1f2;color:#be123c;border-color:#fda4af;}" +

      /* Question cards */
      ".fb-wq-card{background:#111827;border:1px solid rgba(148,163,184,0.18);border-radius:14px;padding:13px;margin-bottom:11px;}" +
      "body.light-mode .fb-wq-card,body.light-theme .fb-wq-card{background:#ffffff;border-color:#e2e8f0;box-shadow:0 2px 8px rgba(15,23,42,0.05);}" +
      ".fb-wq-card.solved{border-color:rgba(16,185,129,0.45);}" +
      ".fb-wq-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;flex-wrap:wrap;}" +
      ".fb-wq-tag{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(56,189,248,0.14);color:#7dd3fc;}" +
      "body.light-mode .fb-wq-tag,body.light-theme .fb-wq-tag{background:#e0f2fe;color:#0369a1;}" +
      ".fb-wq-tag.miss{background:rgba(244,63,94,0.18);color:#fda4af;}" +
      "body.light-mode .fb-wq-tag.miss,body.light-theme .fb-wq-tag.miss{background:#ffe4e6;color:#be123c;}" +
      ".fb-wq-tag.ok{background:rgba(16,185,129,0.2);color:#6ee7b7;}" +
      "body.light-mode .fb-wq-tag.ok,body.light-theme .fb-wq-tag.ok{background:#d1fae5;color:#047857;}" +
      ".fb-wq-q{font-size:14.5px;font-weight:800;line-height:1.45;margin-bottom:10px;}" +
      ".fb-wq-opts{display:flex;flex-direction:column;gap:7px;}" +
      ".fb-wq-opt{width:100%;text-align:left;padding:9px 11px;border-radius:10px;border:1px solid rgba(148,163,184,0.24);background:#1e293b;color:#f1f5f9;font-size:13px;font-weight:700;cursor:pointer;line-height:1.35;transition:background 0.12s,border-color 0.12s;}" +
      "body.light-mode .fb-wq-opt,body.light-theme .fb-wq-opt{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-wq-opt.correct{background:rgba(16,185,129,0.22)!important;border-color:#10b981!important;color:#6ee7b7!important;}" +
      "body.light-mode .fb-wq-opt.correct,body.light-theme .fb-wq-opt.correct{background:#d1fae5!important;color:#065f46!important;}" +
      ".fb-wq-opt.wrong{background:rgba(244,63,94,0.22)!important;border-color:#f43f5e!important;color:#fda4af!important;}" +
      "body.light-mode .fb-wq-opt.wrong,body.light-theme .fb-wq-opt.wrong{background:#ffe4e6!important;color:#9f1239!important;}" +
      ".fb-wq-fb{font-size:12px;font-weight:800;margin-top:8px;min-height:16px;}" +
      ".fb-wq-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.12);}" +
      ".fb-wq-mini-btn{padding:5px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.28);background:transparent;color:#cbd5e1;font-size:11px;font-weight:700;cursor:pointer;}" +
      "body.light-mode .fb-wq-mini-btn,body.light-theme .fb-wq-mini-btn{color:#475569;border-color:#cbd5e1;}" +

      /* Empty state */
      ".fb-wq-empty{text-align:center;padding:34px 18px;border-radius:14px;background:#111827;border:1px dashed rgba(148,163,184,0.28);}" +
      "body.light-mode .fb-wq-empty,body.light-theme .fb-wq-empty{background:#fff;border-color:#cbd5e1;}" +
      ".fb-wq-empty-ico{font-size:38px;margin-bottom:8px;}" +
      ".fb-wq-empty-title{font-size:15px;font-weight:800;margin-bottom:4px;}" +
      ".fb-wq-empty-sub{font-size:12.5px;color:#94a3b8;line-height:1.45;}" +

      /* Quiz Mode */
      ".fb-wq-qbox{background:#111827;border:1px solid rgba(148,163,184,0.22);border-radius:16px;padding:16px;}" +
      "body.light-mode .fb-wq-qbox,body.light-theme .fb-wq-qbox{background:#fff;border-color:#e2e8f0;}" +
      ".fb-wq-prog{height:6px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;margin-bottom:12px;}" +
      ".fb-wq-prog-bar{height:100%;background:linear-gradient(90deg,#f59e0b,#10b981);transition:width 0.25s ease;}" +
      ".fb-wq-qstatus{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#fbbf24;margin-bottom:10px;}" +
      "body.light-mode .fb-wq-qstatus,body.light-theme .fb-wq-qstatus{color:#b45309;}" +

      /* Toast */
      "#fbWqToast{position:fixed;left:50%;bottom:74px;transform:translateX(-50%) translateY(14px);opacity:0;pointer-events:none;z-index:9999;background:#0f172a;color:#f8fafc;border:1px solid rgba(251,113,133,0.45);padding:9px 15px;border-radius:999px;font-size:12px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,0.4);transition:opacity 0.2s,transform 0.2s;max-width:90vw;text-align:center;}" +
      "#fbWqToast.show{opacity:1;transform:translateX(-50%) translateY(0);}";
    document.head.appendChild(st);
  }

  /* ---------- HOME CARD & PERF BUTTON ---------- */
  function ensureHomeCard() {
    var home = document.getElementById("homeScreen");
    if (!home) return;
    var card = document.getElementById(HOME_CARD_ID);
    if (!card) {
      card = document.createElement("button");
      card.type = "button";
      card.id = HOME_CARD_ID;
      card.innerHTML =
        '<div class="fb-wq-hc-left">' +
          '<div class="fb-wq-hc-ico">📓</div>' +
          '<div class="fb-wq-hc-text">' +
            '<div class="fb-wq-hc-title" id="fbWqHomeTitle">Wrong Question Copy</div>' +
            '<div class="fb-wq-hc-sub" id="fbWqHomeSub">आज: 0 गलत • इस सप्ताह: 0 गलत</div>' +
          '</div>' +
        '</div>' +
        '<span class="fb-wq-hc-badge ok" id="fbWqHomeBadge">0 बाकी</span>';
      card.onclick = function () { openOverlay(); };
    }

    var mpCard = document.getElementById("fbModelPaperHomeCard");
    var doubtBtn = home.querySelector(".doubt-main-btn");
    if (mpCard && mpCard.parentNode === home) {
      if (mpCard.nextElementSibling !== card) {
        home.insertBefore(card, mpCard.nextElementSibling);
      }
    } else if (doubtBtn && doubtBtn.parentNode === home) {
      if (card.nextElementSibling !== doubtBtn) {
        home.insertBefore(card, doubtBtn);
      }
    } else if (!card.parentNode) {
      home.appendChild(card);
    }
    refreshBadges();
  }

  function ensurePerfButton() {
    var perf = document.getElementById("performanceScreen");
    if (!perf) return;
    if (document.getElementById(PERF_BTN_ID)) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = PERF_BTN_ID;
    btn.innerHTML =
      '<span>📓 गलत प्रश्नों की कॉपी खोलें (Solve करें)</span>' +
      '<span id="fbWqPerfBadge" style="font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(244,63,94,0.28);color:#fff;">0</span>';
    btn.onclick = function () { openOverlay(); };
    var grid = perf.querySelector(".perf-grid");
    if (grid && grid.parentNode === perf) {
      perf.insertBefore(btn, grid.nextElementSibling);
    } else {
      perf.appendChild(btn);
    }
    refreshBadges();
  }

  function refreshBadges() {
    var s = getSummary();
    var cls = getClassKey();
    var titleEl = document.getElementById("fbWqHomeTitle");
    if (titleEl) {
      titleEl.textContent = "Wrong Question Copy (" + (cls === "10" ? "10th" : "12th") + ")";
    }
    var sub = document.getElementById("fbWqHomeSub");
    var badge = document.getElementById("fbWqHomeBadge");
    var perfBadge = document.getElementById("fbWqPerfBadge");
    if (sub) {
      sub.textContent = "आज: " + s.todayMistakes + " गलत • इस सप्ताह: " + s.weekMistakes + " गलत";
    }
    if (badge) {
      if (s.totalPending > 0) {
        badge.textContent = s.totalPending + " हल करें";
        badge.className = "fb-wq-hc-badge";
      } else {
        badge.textContent = "सब साफ ✓";
        badge.className = "fb-wq-hc-badge ok";
      }
    }
    if (perfBadge) {
      perfBadge.textContent = s.totalPending + " बाकी";
    }
  }

  /* ---------- COPY TO CLIPBOARD ---------- */
  function copyTextList(items) {
    if (!items || items.length === 0) {
      showToast("कॉपी करने के लिए कोई प्रश्न नहीं है");
      return;
    }
    var clsLabel = "Class " + getClassKey() + (getClassKey() === "12" ? "th Arts" : "th");
    var lines = ["📓 Focus Board — Wrong Question Copy (" + clsLabel + ", " + getDateKey() + ")", ""];
    items.forEach(function (it, i) {
      var ans = it.options[it.answerIdx] != null ? it.options[it.answerIdx] : "";
      lines.push((i + 1) + ". [" + it.subject + "] " + it.q);
      lines.push("   ✅ सही उत्तर: " + ans);
      lines.push("");
    });
    var text = lines.join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("📋 " + items.length + " प्रश्न कॉपी हो गए!");
      }).catch(function () {
        fallbackCopy(text, items.length);
      });
    } else {
      fallbackCopy(text, items.length);
    }
  }

  function fallbackCopy(text, count) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("📋 " + count + " प्रश्न कॉपी हो गए!");
    } catch (e) {
      showToast("कॉपी नहीं हो सका, फिर कोशिश करें");
    }
  }

  /* ---------- OVERLAY & RENDER ---------- */
  function openOverlay(initialTab) {
    injectStyles();
    if (initialTab) activeTab = initialTab;
    quizState = null;

    var ov = document.getElementById(OVERLAY_ID);
    if (!ov) {
      ov = document.createElement("div");
      ov.id = OVERLAY_ID;
      document.body.appendChild(ov);
    }
    ov.style.display = "flex";
    renderOverlay();
  }

  function closeOverlay() {
    var ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.remove();
    quizState = null;
    refreshBadges();
  }

  function startSolveAllQuiz(items) {
    if (!items || items.length === 0) {
      showToast("हल करने के लिए कोई प्रश्न नहीं है");
      return;
    }
    quizState = {
      list: shuffle(items),
      idx: 0,
      score: 0,
      fixedCount: 0,
      answered: false,
      shuffledOpts: [],
      correctIdx: 0
    };
    prepareQuizQuestion();
    renderOverlay();
  }

  function prepareQuizQuestion() {
    if (!quizState || quizState.idx >= quizState.list.length) return;
    var item = quizState.list[quizState.idx];
    var correctText = item.options[item.answerIdx] != null ? item.options[item.answerIdx] : item.options[0];
    var opts = shuffle(item.options);
    var cIdx = opts.indexOf(correctText);
    if (cIdx < 0) cIdx = 0;
    quizState.shuffledOpts = opts;
    quizState.correctIdx = cIdx;
    quizState.answered = false;
  }

  function renderQuizMode(body) {
    if (!quizState) return;
    var total = quizState.list.length;
    if (quizState.idx >= total) {
      body.innerHTML =
        '<div class="fb-wq-qbox" style="text-align:center;">' +
          '<div style="font-size:44px;margin-bottom:8px;">🎉</div>' +
          '<h3 style="margin:0 0 6px;font-size:19px;">अभ्यास पूरा हुआ!</h3>' +
          '<p style="margin:0 0 14px;font-size:14px;opacity:0.85;">आपने <strong>' + quizState.score + ' / ' + total + '</strong> प्रश्न सही हल किए और <strong>' + quizState.fixedCount + '</strong> गलतियाँ ठीक कर लीं!</p>' +
          '<button type="button" class="fb-wq-btn-primary" id="fbWqQuizBack" style="width:100%;">📓 कॉपी पर वापस जाएं</button>' +
        '</div>';
      var backBtn = document.getElementById("fbWqQuizBack");
      if (backBtn) backBtn.onclick = function () { quizState = null; renderOverlay(); };
      return;
    }

    var item = quizState.list[quizState.idx];
    var pct = Math.round(((quizState.idx + 1) / total) * 100);
    var letters = ["A", "B", "C", "D"];
    var optsHtml = "";
    quizState.shuffledOpts.forEach(function (optText, i) {
      optsHtml += '<button type="button" class="fb-wq-opt" data-qi="' + i + '"><strong>' + (letters[i] || (i + 1)) + '.</strong> ' + escapeHtml(optText) + '</button>';
    });

    body.innerHTML =
      '<div class="fb-wq-qbox">' +
        '<div class="fb-wq-prog"><div class="fb-wq-prog-bar" style="width:' + pct + '%;"></div></div>' +
        '<div class="fb-wq-qstatus">' +
          '<span>प्रश्न ' + (quizState.idx + 1) + ' / ' + total + '</span>' +
          '<span>सही: ' + quizState.score + '</span>' +
        '</div>' +
        '<div class="fb-wq-meta"><span class="fb-wq-tag">' + escapeHtml(item.subject) + ' • ' + escapeHtml(item.chapter) + '</span></div>' +
        '<div class="fb-wq-q">' + escapeHtml(item.q) + '</div>' +
        '<div class="fb-wq-opts" id="fbWqQuizOpts">' + optsHtml + '</div>' +
        '<div class="fb-wq-fb" id="fbWqQuizFb"></div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;">' +
          '<button type="button" class="fb-wq-btn-sec" id="fbWqQuizExit">← वापस</button>' +
          '<button type="button" class="fb-wq-btn-primary" id="fbWqQuizNext" style="display:none;">अगला प्रश्न →</button>' +
        '</div>' +
      '</div>';

    var exitBtn = document.getElementById("fbWqQuizExit");
    if (exitBtn) exitBtn.onclick = function () { quizState = null; renderOverlay(); };

    var nextBtn = document.getElementById("fbWqQuizNext");
    if (nextBtn) nextBtn.onclick = function () {
      quizState.idx++;
      prepareQuizQuestion();
      renderOverlay();
    };

    var optBtns = body.querySelectorAll("#fbWqQuizOpts .fb-wq-opt");
    var fb = document.getElementById("fbWqQuizFb");
    for (var b = 0; b < optBtns.length; b++) {
      (function (btn) {
        btn.onclick = function () {
          if (!quizState || quizState.answered) return;
          quizState.answered = true;
          var chosen = parseInt(btn.getAttribute("data-qi"), 10);
          for (var k = 0; k < optBtns.length; k++) optBtns[k].disabled = true;

          if (chosen === quizState.correctIdx) {
            btn.classList.add("correct");
            quizState.score++;
            if (!item.solved) {
              markItemSolved(item.id, true);
              item.solved = true;
              quizState.fixedCount++;
            }
            if (fb) {
              fb.style.color = "#10b981";
              fb.textContent = "✅ सही जवाब! यह गलती अब हल हो गई!";
            }
          } else {
            btn.classList.add("wrong");
            if (optBtns[quizState.correctIdx]) optBtns[quizState.correctIdx].classList.add("correct");
            if (fb) {
              fb.style.color = "#f43f5e";
              fb.textContent = "❌ फिर से गलत — सही उत्तर हरा कर दिया गया है, इसे याद कर लें!";
            }
          }
          if (nextBtn) {
            nextBtn.style.display = "block";
            nextBtn.textContent = quizState.idx + 1 < total ? "अगला प्रश्न →" : "परिणाम देखें ✓";
          }
        };
      })(optBtns[b]);
    }
  }

  function renderOverlay() {
    var ov = document.getElementById(OVERLAY_ID);
    if (!ov) return;
    var s = getSummary();
    var clsLabel = "Class " + getClassKey() + "th";

    ov.innerHTML =
      '<div class="fb-wq-head">' +
        '<div class="fb-wq-head-l">' +
          '<span style="font-size:21px;">📓</span>' +
          '<div>' +
            '<div class="fb-wq-head-title">गलत प्रश्नों की कॉपी</div>' +
          '</div>' +
          '<span class="fb-wq-cls-pill">' + clsLabel + '</span>' +
        '</div>' +
        '<button type="button" class="fb-wq-close" id="fbWqCloseBtn" aria-label="Close">✕</button>' +
      '</div>' +
      '<div class="fb-wq-body" id="fbWqBody"></div>';

    var closeBtn = document.getElementById("fbWqCloseBtn");
    if (closeBtn) closeBtn.onclick = closeOverlay;

    var body = document.getElementById("fbWqBody");
    if (!body) return;

    if (quizState) {
      renderQuizMode(body);
      return;
    }

    var filtered = getFilteredItems(activeTab, activeSubject);
    var subjects = getAllSubjects();
    var tabsHtml =
      '<button type="button" class="fb-wq-tab' + (activeTab === "today" ? " active" : "") + '" data-tab="today">आज (' + s.todayPending + ')</button>' +
      '<button type="button" class="fb-wq-tab' + (activeTab === "week" ? " active" : "") + '" data-tab="week">सप्ताह (' + s.weekUnique + ')</button>' +
      '<button type="button" class="fb-wq-tab' + (activeTab === "pending" ? " active" : "") + '" data-tab="pending">बाकी (' + s.totalPending + ')</button>' +
      '<button type="button" class="fb-wq-tab' + (activeTab === "solved" ? " active" : "") + '" data-tab="solved">हल (' + s.solvedCount + ')</button>';

    var subsHtml = "";
    if (subjects.length > 0) {
      subsHtml = '<div class="fb-wq-subs">';
      subsHtml += '<button type="button" class="fb-wq-sub' + (activeSubject === "ALL" ? " active" : "") + '" data-sub="ALL">सभी विषय</button>';
      subjects.forEach(function (sub) {
        subsHtml += '<button type="button" class="fb-wq-sub' + (activeSubject === sub ? " active" : "") + '" data-sub="' + escapeHtml(sub) + '">' + escapeHtml(sub) + '</button>';
      });
      subsHtml += '</div>';
    }

    var actionsHtml =
      '<div class="fb-wq-actions">' +
        (filtered.length > 0
          ? '<button type="button" class="fb-wq-btn-primary" id="fbWqSolveAllBtn">🎯 सभी हल करें (' + filtered.length + ')</button>'
          : '') +
        (filtered.length > 0
          ? '<button type="button" class="fb-wq-btn-sec" id="fbWqCopyBtn">📋 कॉपी करें</button>'
          : '') +
        (activeTab === "solved" && s.solvedCount > 0
          ? '<button type="button" class="fb-wq-btn-danger" id="fbWqClearSolvedBtn">🗑️ हल हुए साफ़ करें</button>'
          : '') +
      '</div>';

    var cardsHtml = "";
    if (filtered.length === 0) {
      var emptyMsg =
        activeTab === "today"
          ? "आज अभी तक कोई गलत प्रश्न नहीं जुड़ा है। बहुत बढ़िया!"
          : activeTab === "week"
            ? "इस सप्ताह अभी कोई बाकी गलत प्रश्न नहीं है।"
            : activeTab === "solved"
              ? "आपने अभी तक कॉपी से कोई प्रश्न हल नहीं किया है।"
              : "शाबाश! आपकी गलत प्रश्नों की कॉपी बिल्कुल साफ है।";
      cardsHtml =
        '<div class="fb-wq-empty">' +
          '<div class="fb-wq-empty-ico">' + (activeTab === "solved" ? "🎯" : "✨") + '</div>' +
          '<div class="fb-wq-empty-title">' + emptyMsg + '</div>' +
          '<div class="fb-wq-empty-sub">जब भी आप किसी भी विषय के क्विज़ में गलत उत्तर देंगे, वह प्रश्न अपने-आप यहाँ जुड़ जाएगा ताकि आप उसे दोबारा हल कर सकें।</div>' +
        '</div>';
    } else {
      var letters = ["A", "B", "C", "D"];
      filtered.forEach(function (it) {
        var optsHtml = "";
        it.options.forEach(function (optText, oi) {
          var cls = "fb-wq-opt";
          if (it.solved && oi === it.answerIdx) cls += " correct";
          optsHtml +=
            '<button type="button" class="' + cls + '" data-id="' + escapeHtml(it.id) + '" data-oi="' + oi + '"' + (it.solved ? " disabled" : "") + '>' +
              '<strong>' + (letters[oi] || (oi + 1)) + '.</strong> ' + escapeHtml(optText) +
            '</button>';
        });

        cardsHtml +=
          '<div class="fb-wq-card' + (it.solved ? " solved" : "") + '" data-card="' + escapeHtml(it.id) + '">' +
            '<div class="fb-wq-meta">' +
              '<span class="fb-wq-tag">' + escapeHtml(it.subject) + ' • ' + escapeHtml(it.chapter) + '</span>' +
              '<div style="display:flex;gap:5px;align-items:center;">' +
                '<span class="fb-wq-tag miss">' + formatShortDate(it.lastDateKey) + ' • ' + (it.wrongCount || 1) + '× गलत</span>' +
                (it.solved ? '<span class="fb-wq-tag ok">✓ हल हुआ</span>' : '') +
              '</div>' +
            '</div>' +
            '<div class="fb-wq-q">' + escapeHtml(it.q) + '</div>' +
            '<div class="fb-wq-opts">' + optsHtml + '</div>' +
            '<div class="fb-wq-fb" data-fb="' + escapeHtml(it.id) + '">' +
              (it.solved ? '<span style="color:#10b981;">✅ यह प्रश्न आप सही हल कर चुके हैं।</span>' : '') +
            '</div>' +
            '<div class="fb-wq-card-foot">' +
              (it.solved
                ? '<button type="button" class="fb-wq-mini-btn" data-reopen="' + escapeHtml(it.id) + '">↺ फिर हल करें</button>'
                : '<button type="button" class="fb-wq-mini-btn" data-showans="' + escapeHtml(it.id) + '">👁 उत्तर देखें</button>') +
              '<button type="button" class="fb-wq-mini-btn" data-del="' + escapeHtml(it.id) + '">🗑️ हटाएं</button>' +
            '</div>' +
          '</div>';
      });
    }

    body.innerHTML =
      '<div class="fb-wq-stats">' +
        '<div class="fb-wq-stat"><div class="fb-wq-stat-num red">' + s.todayMistakes + '</div><div class="fb-wq-stat-lbl">आज की गलती</div></div>' +
        '<div class="fb-wq-stat"><div class="fb-wq-stat-num amber">' + s.weekMistakes + '</div><div class="fb-wq-stat-lbl">इस सप्ताह कुल</div></div>' +
        '<div class="fb-wq-stat"><div class="fb-wq-stat-num green">' + s.solvedCount + '</div><div class="fb-wq-stat-lbl">हल किए गए</div></div>' +
      '</div>' +
      '<div class="fb-wq-tabs">' + tabsHtml + '</div>' +
      subsHtml +
      actionsHtml +
      cardsHtml;

    // Bind tabs
    var tabBtns = body.querySelectorAll(".fb-wq-tab");
    for (var t = 0; t < tabBtns.length; t++) {
      (function (tb) {
        tb.onclick = function () {
          activeTab = tb.getAttribute("data-tab") || "today";
          renderOverlay();
        };
      })(tabBtns[t]);
    }

    // Bind subjects
    var subBtns = body.querySelectorAll(".fb-wq-sub");
    for (var sb = 0; sb < subBtns.length; sb++) {
      (function (b) {
        b.onclick = function () {
          activeSubject = b.getAttribute("data-sub") || "ALL";
          renderOverlay();
        };
      })(subBtns[sb]);
    }

    // Solve all button
    var solveAllBtn = document.getElementById("fbWqSolveAllBtn");
    if (solveAllBtn) solveAllBtn.onclick = function () { startSolveAllQuiz(filtered); };

    // Copy button
    var copyBtn = document.getElementById("fbWqCopyBtn");
    if (copyBtn) copyBtn.onclick = function () { copyTextList(filtered); };

    // Clear solved button
    var clearBtn = document.getElementById("fbWqClearSolvedBtn");
    if (clearBtn) {
      clearBtn.onclick = function () {
        if (window.confirm("क्या सभी हल हो चुके प्रश्न कॉपी से हटाना चाहते हैं?")) {
          var n = clearSolvedItems();
          showToast(n + " हल प्रश्न साफ हो गए");
          renderOverlay();
        }
      };
    }

    // Bind per-card interactive options
    var optBtns = body.querySelectorAll(".fb-wq-card .fb-wq-opt");
    for (var o = 0; o < optBtns.length; o++) {
      (function (ob) {
        ob.onclick = function () {
          var id = ob.getAttribute("data-id");
          var chosen = parseInt(ob.getAttribute("data-oi"), 10);
          var store = loadStore();
          var item = store.items[id];
          if (!item || item.solved) return;

          var card = ob.closest(".fb-wq-card");
          var fb = card ? card.querySelector('[data-fb="' + id + '"]') : null;
          var siblings = card ? card.querySelectorAll(".fb-wq-opt") : [];

          if (chosen === item.answerIdx) {
            ob.classList.add("correct");
            for (var x = 0; x < siblings.length; x++) siblings[x].disabled = true;
            if (card) card.classList.add("solved");
            markItemSolved(id, true);
            if (fb) {
              fb.style.color = "#10b981";
              fb.textContent = "✅ सही जवाब! यह गलती अब हल हो गई!";
            }
            showToast("✅ शाबाश! प्रश्न हल हो गया");
            setTimeout(function () {
              if (document.getElementById(OVERLAY_ID) && !quizState) renderOverlay();
            }, 950);
          } else {
            ob.classList.add("wrong");
            ob.disabled = true;
            if (fb) {
              fb.style.color = "#f43f5e";
              fb.textContent = "❌ गलत है, सही विकल्प चुनने की कोशिश करें!";
            }
          }
        };
      })(optBtns[o]);
    }

    // Show answer button
    var showAnsBtns = body.querySelectorAll("[data-showans]");
    for (var sa = 0; sa < showAnsBtns.length; sa++) {
      (function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-showans");
          var store = loadStore();
          var item = store.items[id];
          if (!item) return;
          var card = btn.closest(".fb-wq-card");
          var fb = card ? card.querySelector('[data-fb="' + id + '"]') : null;
          var allOpts = card ? card.querySelectorAll(".fb-wq-opt") : [];
          if (allOpts[item.answerIdx]) allOpts[item.answerIdx].classList.add("correct");
          if (fb) {
            fb.style.color = "#10b981";
            fb.textContent = "सही उत्तर: " + (item.options[item.answerIdx] || "");
          }
        };
      })(showAnsBtns[sa]);
    }

    // Reopen solved button
    var reopenBtns = body.querySelectorAll("[data-reopen]");
    for (var r = 0; r < reopenBtns.length; r++) {
      (function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-reopen");
          markItemSolved(id, false);
          renderOverlay();
        };
      })(reopenBtns[r]);
    }

    // Delete button
    var delBtns = body.querySelectorAll("[data-del]");
    for (var d = 0; d < delBtns.length; d++) {
      (function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-del");
          deleteItem(id);
          renderOverlay();
        };
      })(delBtns[d]);
    }
  }

  /* ---------- INIT ---------- */
  function init() {
    injectStyles();
    installQuizHook();
    ensureHomeCard();
    ensurePerfButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Re-ensure placement after model_papers.js or class switcher updates DOM
  setTimeout(init, 600);
  setTimeout(init, 1800);

  // Refresh home card when class changes or user switches back to home
  var homeEl = document.getElementById("homeScreen");
  if (homeEl && typeof MutationObserver !== "undefined") {
    var mo = new MutationObserver(function () {
      if (!document.getElementById(HOME_CARD_ID)) {
        ensureHomeCard();
      } else {
        refreshBadges();
      }
    });
    mo.observe(homeEl, { attributes: true, attributeFilter: ["class"] });
  }

  // Strictly re-sync when switching between Class 10th and Class 12th
  window.addEventListener("fb:classChanged", function () {
    activeSubject = "ALL";
    activeTab = "today";
    quizState = null;
    ensureHomeCard();
    ensurePerfButton();
    refreshBadges();
    if (document.getElementById(OVERLAY_ID)) {
      renderOverlay();
    }
  });

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById(OVERLAY_ID)) {
      closeOverlay();
    }
  });

  window.fbWrongCopy = {
    open: openOverlay,
    close: closeOverlay,
    record: recordWrongQuestion,
    getSummary: getSummary,
    refresh: refreshBadges
  };
})();
