/* ============================================================
   Focus Board — Daily PYQ (Auto-Rotate) + AI Guru Practice
   Works for ALL subjects & ALL chapters of Class 10th & 12th.
   100% STRICT Class 10th / 12th Isolation (never mixes data).
   Version: 2.0 (Anti-Duplicate AI Filter)
   ============================================================ */
(function () {
  "use strict";

  if (window.__fbDailySetsLoaded) return;
  window.__fbDailySetsLoaded = true;

  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";
  var CACHE_PREFIX = "fb_daily_ai_v1_";
  var STYLE_ID = "fbDailySetsStyle";
  var BOX_ID = "fbDailySetsBox";
  var OVERLAY_ID = "fbDailySetsOverlay";
  var PYQ_COUNT = 15;
  var AI_COUNT = 10;

  var currentSubjectName = "";
  var modalState = null; // { mode: 'pyq'|'ai', subject, chapter, questions, idx, score, answered, shuffledOpts, correctIdx, loading, errorMsg }

  /* ---------- CLASS & STORAGE ISOLATION ---------- */
  function getClassKey() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        var k = window.fbGetActiveClassKey();
        if (k === "10" || k === "12") return k;
      }
    } catch (e) {}
    return "12";
  }

  function getClassLabel() {
    return getClassKey() === "10" ? "Class 10th" : "Class 12th Arts";
  }

  function getCacheKey() {
    return CACHE_PREFIX + getClassKey();
  }

  function rawGet(k) {
    try {
      var fn = typeof window.fbRawGetItem === "function" ? window.fbRawGetItem : function (x) { return localStorage.getItem(x); };
      return fn(k);
    } catch (e) {
      return null;
    }
  }

  function rawSet(k, v) {
    try {
      var fn = typeof window.fbRawSetItem === "function" ? window.fbRawSetItem : function (x, val) { localStorage.setItem(x, val); };
      fn(k, v);
    } catch (e) {}
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function getDateKey() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- ANTI-DUPLICATE FILTER (SKIP EXISTING 100+ PYQs) ---------- */
  function normalizeQ(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\s\u200b\u200c\u200d।,.?!:;'"\(\)\[\]\-–—_/]+/g, " ")
      .trim();
  }

  function buildTokenSet(str) {
    var parts = normalizeQ(str).split(" ");
    var set = {};
    var count = 0;
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (w && w.length > 1) {
        if (!set[w]) { set[w] = true; count++; }
      }
    }
    return { set: set, count: count };
  }

  function isDuplicateQuestion(candidate, existingNormList, existingTokens) {
    var norm = normalizeQ(candidate);
    if (!norm || norm.length < 6) return true;
    if (existingNormList[norm]) return true;
    var candTok = buildTokenSet(norm);
    if (candTok.count < 3) return false;
    for (var i = 0; i < existingTokens.length; i++) {
      var et = existingTokens[i];
      if (!et || et.count < 3) continue;
      var common = 0;
      for (var w in candTok.set) {
        if (et.set[w]) common++;
      }
      var ratio = common / Math.min(candTok.count, et.count);
      if (ratio >= 0.72) return true;
    }
    return false;
  }

  /* Deterministic seeded PRNG for Daily Auto-Rotation */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) | 0);
    }
    return h >>> 0;
  }

  function seededShuffle(list, seedStr) {
    var arr = list.slice();
    var seed = hashSeed(seedStr) || 123456789;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* ---------- SUBJECT / CHAPTER POOL ---------- */
  function getActiveSubject() {
    if (currentSubjectName) return currentSubjectName;
    if (typeof window.currentSubject === "string" && window.currentSubject) return window.currentSubject;
    var titleEl = document.getElementById("chapterTitle");
    if (titleEl && titleEl.textContent) {
      var t = titleEl.textContent.replace(/Chapters/i, "").trim();
      if (typeof allQuestions !== "undefined" && allQuestions && allQuestions[t]) return t;
    }
    return "";
  }

  function getChaptersForSubject(subject) {
    if (!subject || typeof allQuestions === "undefined" || !allQuestions || !allQuestions[subject]) {
      return [];
    }
    return Object.keys(allQuestions[subject]).filter(function (ch) {
      var arr = allQuestions[subject][ch];
      return Array.isArray(arr) && arr.length > 0;
    });
  }

  function getPool(subject, chapter) {
    var pool = [];
    if (!subject || typeof allQuestions === "undefined" || !allQuestions || !allQuestions[subject]) {
      return pool;
    }
    var chapters = chapter && chapter !== "ALL" ? [chapter] : getChaptersForSubject(subject);
    chapters.forEach(function (ch) {
      var arr = allQuestions[subject][ch];
      if (!Array.isArray(arr)) return;
      arr.forEach(function (item) {
        if (item && item.q && Array.isArray(item.options) && item.options.length >= 2) {
          var ans = parseInt(item.answer, 10);
          if (isNaN(ans) || ans < 0 || ans >= item.options.length) ans = 0;
          pool.push({
            q: String(item.q).trim(),
            options: item.options.slice(0, 4).map(String),
            answer: ans,
            subject: subject,
            chapter: ch
          });
        }
      });
    });
    return pool;
  }

  function getDailyPyqSet(subject, chapter) {
    var pool = getPool(subject, chapter);
    if (pool.length === 0) return [];
    var seedKey = getDateKey() + "|c" + getClassKey() + "|" + subject + "|" + (chapter || "ALL");
    var rotated = seededShuffle(pool, seedKey);
    return rotated.slice(0, Math.min(PYQ_COUNT, rotated.length));
  }

  /* ---------- AI PRACTICE CACHE (STRICT PER CLASS) ---------- */
  function readAiCache() {
    try {
      var raw = rawGet(getCacheKey());
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeAiCache(obj) {
    try {
      var today = getDateKey();
      var cleaned = {};
      Object.keys(obj).forEach(function (k) {
        if (obj[k] && obj[k].date === today && String(obj[k].cls) === getClassKey()) {
          cleaned[k] = obj[k];
        }
      });
      rawSet(getCacheKey(), JSON.stringify(cleaned));
    } catch (e) {}
  }

  function makeAiCacheId(subject, chapter) {
    return getDateKey() + "|c" + getClassKey() + "|" + subject + "|" + (chapter || "ALL");
  }

  function extractJsonArray(text) {
    if (!text) return null;
    var cleaned = String(text).replace(/```json/gi, "").replace(/```/g, "").trim();
    var start = cleaned.indexOf("[");
    var end = cleaned.lastIndexOf("]");
    if (start === -1 || end <= start) return null;
    try {
      var arr = JSON.parse(cleaned.slice(start, end + 1));
      return Array.isArray(arr) ? arr : null;
    } catch (e) {
      return null;
    }
  }

  async function fetchAiPracticeSet(subject, chapter, forceRefresh) {
    var clsKey = getClassKey();
    var clsLbl = getClassLabel();
    var cacheId = makeAiCacheId(subject, chapter);
    var cache = readAiCache();

    if (!forceRefresh && cache[cacheId] && Array.isArray(cache[cacheId].questions) && cache[cacheId].questions.length >= 3) {
      if (String(cache[cacheId].cls) === clsKey) {
        return { questions: cache[cacheId].questions, fromCache: true };
      }
    }

    // Build anti-duplicate index of ALL already-added PYQ/VVI questions for this subject/chapter
    var existingPool = getPool(subject, chapter);
    var existingNormMap = {};
    var existingTokens = [];
    existingPool.forEach(function (item) {
      var n = normalizeQ(item.q);
      if (n) {
        existingNormMap[n] = true;
        existingTokens.push(buildTokenSet(n));
      }
    });
    // Send a compact sample of existing question stems so AI actively avoids repeating them
    var avoidSample = seededShuffle(existingPool, getDateKey() + "|avoid|" + subject + "|" + (chapter || "ALL"))
      .slice(0, 40)
      .map(function (it) { return "- " + String(it.q || "").slice(0, 80); })
      .join("\n");

    var chText = (!chapter || chapter === "ALL") ? ("all chapters of " + subject) : ("chapter \"" + chapter + "\" of " + subject);
    var langHint = (subject === "English") ? "English" : "Hindi (Devanagari script)";
    var prompt =
      "You are creating a fresh daily practice quiz for Bihar Board (BSEB) " + clsLbl + " students.\n" +
      "Subject: " + subject + "\n" +
      "Topic: " + chText + "\n" +
      "Date: " + getDateKey() + "\n" +
      "Create exactly " + (AI_COUNT + 4) + " NEW, DIFFERENT high-probability objective MCQ questions strictly at " + clsLbl + " level (do NOT mix Class 10 and Class 12 syllabi).\n" +
      (avoidSample ? ("IMPORTANT: Do NOT repeat or paraphrase any of these already-existing questions:\n" + avoidSample + "\n") : "") +
      "Write questions and options in clear " + langHint + ".\n" +
      "Return ONLY a valid JSON array (no markdown, no explanation) in this exact shape:\n" +
      '[{"q":"...","options":["...","...","...","..."],"answer":0}]\n' +
      "where answer is the integer index 0, 1, 2, or 3 of the single correct option.";

    var res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      })
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    var data = await res.json();
    var reply = data && typeof data.reply === "string" ? data.reply : "";
    var parsed = extractJsonArray(reply);
    if (!parsed || parsed.length < 3) throw new Error("Invalid AI JSON");

    var valid = [];
    var seenAiNorm = {};
    parsed.forEach(function (it) {
      if (!it || !it.q || !Array.isArray(it.options) || it.options.length !== 4) return;
      var qStr = String(it.q).trim();
      var qNorm = normalizeQ(qStr);
      if (!qNorm || seenAiNorm[qNorm]) return;
      // Skip any question that matches or closely overlaps an already-added question
      if (isDuplicateQuestion(qStr, existingNormMap, existingTokens)) return;
      seenAiNorm[qNorm] = true;
      var ans = parseInt(it.answer, 10);
      if (isNaN(ans) || ans < 0 || ans > 3) ans = 0;
      valid.push({
        q: qStr,
        options: it.options.map(function (o) { return String(o).trim(); }),
        answer: ans,
        subject: subject,
        chapter: (!chapter || chapter === "ALL") ? (subject + " • AI Practice") : chapter
      });
    });

    if (valid.length < 3) throw new Error("Too few valid questions");

    // Verify class didn't change while waiting for network
    if (getClassKey() !== clsKey) {
      throw new Error("Class changed");
    }

    cache[cacheId] = {
      cls: clsKey,
      date: getDateKey(),
      questions: valid.slice(0, AI_COUNT)
    };
    writeAiCache(cache);
    return { questions: valid.slice(0, AI_COUNT), fromCache: false };
  }

  /* ---------- STYLES ---------- */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + BOX_ID + "{margin:10px 0 12px;padding:10px;border-radius:15px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);}" +
      "body.light-mode #" + BOX_ID + ",body.light-theme #" + BOX_ID + "{background:#f8fafc;border-color:#cbd5e1;}" +
      ".fb-ds-hdr{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;padding:0 2px;}" +
      ".fb-ds-hdr-t{font-size:11px;font-weight:800;color:#cbd5e1;letter-spacing:0.2px;}" +
      "body.light-mode .fb-ds-hdr-t,body.light-theme .fb-ds-hdr-t{color:#334155;}" +
      ".fb-ds-cls{font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(245,158,11,0.18);color:#fbbf24;border:1px solid rgba(245,158,11,0.35);}" +
      "body.light-mode .fb-ds-cls,body.light-theme .fb-ds-cls{background:#fef3c7;color:#b45309;border-color:#fcd34d;}" +
      ".fb-ds-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}" +
      ".fb-ds-card{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px;padding:11px 8px;border-radius:12px;cursor:pointer;border:1px solid transparent;font-family:inherit;transition:transform 0.14s ease;}" +
      ".fb-ds-card:active{transform:scale(0.975);}" +
      ".fb-ds-card.pyq{background:linear-gradient(145deg,rgba(245,158,11,0.16),rgba(16,185,129,0.14));border-color:rgba(245,158,11,0.45);color:#f8fafc;}" +
      "body.light-mode .fb-ds-card.pyq,body.light-theme .fb-ds-card.pyq{background:linear-gradient(145deg,#fffbeb,#ecfdf5);color:#0f172a;border-color:#f59e0b;}" +
      ".fb-ds-card.ai{background:linear-gradient(145deg,rgba(99,102,241,0.22),rgba(139,92,246,0.18));border-color:rgba(129,140,248,0.48);color:#f8fafc;}" +
      "body.light-mode .fb-ds-card.ai,body.light-theme .fb-ds-card.ai{background:linear-gradient(145deg,#eef2ff,#f5f3ff);color:#0f172a;border-color:#818cf8;}" +
      ".fb-ds-ico{font-size:20px;line-height:1;}" +
      ".fb-ds-title{font-size:13px;font-weight:900;line-height:1.2;}" +
      ".fb-ds-sub{font-size:10.5px;font-weight:600;opacity:0.84;}" +
      ".fb-ds-pill{font-size:9.5px;font-weight:800;padding:2px 8px;border-radius:999px;margin-top:2px;}" +
      ".fb-ds-pill.ok{background:#10b981;color:#fff;}" +
      ".fb-ds-pill.ai{background:#6366f1;color:#fff;}" +

      /* Fullscreen Modal */
      "#" + OVERLAY_ID + "{position:fixed;inset:0;z-index:9992;background:#0b1120;color:#f8fafc;display:flex;flex-direction:column;font-family:inherit;overflow:hidden;}" +
      "body.light-mode #" + OVERLAY_ID + ",body.light-theme #" + OVERLAY_ID + "{background:#f8fafc;color:#0f172a;}" +
      ".fb-ds-mhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 14px;background:#0f172a;border-bottom:1px solid rgba(148,163,184,0.2);flex-shrink:0;}" +
      "body.light-mode .fb-ds-mhead,body.light-theme .fb-ds-mhead{background:#fff;border-bottom-color:#e2e8f0;}" +
      ".fb-ds-mtitle{font-size:15.5px;font-weight:900;line-height:1.2;}" +
      ".fb-ds-msub{font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;}" +
      ".fb-ds-close{width:34px;height:34px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.7);color:#f8fafc;font-size:16px;font-weight:800;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-ds-close,body.light-theme .fb-ds-close{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-ds-mbody{flex:1;overflow-y:auto;padding:12px 14px 30px;-webkit-overflow-scrolling:touch;}" +

      ".fb-ds-sel-row{display:flex;gap:8px;margin-bottom:12px;align-items:center;}" +
      ".fb-ds-select{flex:1;padding:9px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#f8fafc;font-size:12.5px;font-weight:700;}" +
      "body.light-mode .fb-ds-select,body.light-theme .fb-ds-select{background:#fff;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-ds-refresh{padding:9px 11px;border-radius:10px;border:1px solid rgba(129,140,248,0.45);background:rgba(99,102,241,0.2);color:#e0e7ff;font-size:12px;font-weight:800;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-ds-refresh,body.light-theme .fb-ds-refresh{background:#eef2ff;color:#4338ca;border-color:#a5b4fc;}" +

      ".fb-ds-qbox{background:#111827;border:1px solid rgba(148,163,184,0.2);border-radius:16px;padding:15px;}" +
      "body.light-mode .fb-ds-qbox,body.light-theme .fb-ds-qbox{background:#fff;border-color:#e2e8f0;box-shadow:0 2px 10px rgba(15,23,42,0.05);}" +
      ".fb-ds-prog{height:6px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;margin-bottom:11px;}" +
      ".fb-ds-prog-bar{height:100%;background:linear-gradient(90deg,#f59e0b,#10b981);transition:width 0.25s ease;}" +
      ".fb-ds-prog-bar.ai{background:linear-gradient(90deg,#6366f1,#a855f7);}" +
      ".fb-ds-meta{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:800;margin-bottom:8px;gap:6px;flex-wrap:wrap;}" +
      ".fb-ds-tag{padding:3px 8px;border-radius:999px;font-size:10.5px;font-weight:800;}" +
      ".fb-ds-tag.pyq{background:rgba(16,185,129,0.18);color:#6ee7b7;}" +
      ".fb-ds-tag.ai{background:rgba(99,102,241,0.22);color:#c7d2fe;}" +
      "body.light-mode .fb-ds-tag.pyq,body.light-theme .fb-ds-tag.pyq{background:#d1fae5;color:#047857;}" +
      "body.light-mode .fb-ds-tag.ai,body.light-theme .fb-ds-tag.ai{background:#e0e7ff;color:#3730a3;}" +
      ".fb-ds-q{font-size:15px;font-weight:800;line-height:1.45;margin:8px 0 12px;}" +
      ".fb-ds-opts{display:flex;flex-direction:column;gap:8px;}" +
      ".fb-ds-opt{width:100%;text-align:left;padding:10px 12px;border-radius:11px;border:1px solid rgba(148,163,184,0.26);background:#1e293b;color:#f1f5f9;font-size:13.5px;font-weight:700;cursor:pointer;line-height:1.35;}" +
      "body.light-mode .fb-ds-opt,body.light-theme .fb-ds-opt{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-ds-opt.correct{background:rgba(16,185,129,0.22)!important;border-color:#10b981!important;color:#6ee7b7!important;}" +
      "body.light-mode .fb-ds-opt.correct,body.light-theme .fb-ds-opt.correct{background:#d1fae5!important;color:#065f46!important;}" +
      ".fb-ds-opt.wrong{background:rgba(244,63,94,0.22)!important;border-color:#f43f5e!important;color:#fda4af!important;}" +
      "body.light-mode .fb-ds-opt.wrong,body.light-theme .fb-ds-opt.wrong{background:#ffe4e6!important;color:#9f1239!important;}" +
      ".fb-ds-fb{font-size:12.5px;font-weight:800;margin-top:10px;min-height:18px;}" +
      ".fb-ds-next{width:100%;margin-top:12px;padding:11px;border:none;border-radius:11px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;}" +
      ".fb-ds-note{font-size:11px;color:#94a3b8;text-align:center;margin-top:10px;line-height:1.4;}" +
      ".fb-ds-center{text-align:center;padding:34px 16px;}";
    document.head.appendChild(st);
  }

  /* ---------- CHAPTER SCREEN 2-CARD SPLIT BOX ---------- */
  function ensureChapterBox() {
    var screen = document.getElementById("chapterScreen");
    var list = document.getElementById("chapterList");
    if (!screen || !list) return;
    var subj = getActiveSubject();
    var box = document.getElementById(BOX_ID);

    if (!subj) {
      if (box) box.remove();
      return;
    }

    if (!box) {
      box = document.createElement("div");
      box.id = BOX_ID;
      screen.insertBefore(box, list);
    } else if (box.nextElementSibling !== list) {
      screen.insertBefore(box, list);
    }

    var poolLen = getPool(subj, "ALL").length;
    var pyqNum = Math.min(PYQ_COUNT, poolLen);
    var clsLbl = getClassLabel();

    box.innerHTML =
      '<div class="fb-ds-hdr">' +
        '<span class="fb-ds-hdr-t">आज का स्पेशल सेट • ' + escapeHtml(subj) + '</span>' +
        '<span class="fb-ds-cls">' + escapeHtml(clsLbl) + '</span>' +
      '</div>' +
      '<div class="fb-ds-grid">' +
        '<button type="button" class="fb-ds-card pyq" id="fbDsPyqBtn">' +
          '<span class="fb-ds-ico">📅</span>' +
          '<div class="fb-ds-title">आज के PYQ</div>' +
          '<div class="fb-ds-sub">' + (pyqNum > 0 ? (pyqNum + ' असली प्रश्न') : 'जल्द आ रहे हैं') + '</div>' +
          '<span class="fb-ds-pill ok">✓ Verified</span>' +
        '</button>' +
        '<button type="button" class="fb-ds-card ai" id="fbDsAiBtn">' +
          '<span class="fb-ds-ico">✨</span>' +
          '<div class="fb-ds-title">AI Practice</div>' +
          '<div class="fb-ds-sub">' + AI_COUNT + ' नए सवाल</div>' +
          '<span class="fb-ds-pill ai">AI Guru</span>' +
        '</button>' +
      '</div>';

    var pyqBtn = document.getElementById("fbDsPyqBtn");
    var aiBtn = document.getElementById("fbDsAiBtn");
    if (pyqBtn) pyqBtn.onclick = function () { openDailyModal("pyq", subj, "ALL"); };
    if (aiBtn) aiBtn.onclick = function () { openDailyModal("ai", subj, "ALL"); };
  }

  /* ---------- MODAL & QUIZ ENGINE ---------- */
  function openDailyModal(mode, subject, chapter) {
    injectStyles();
    var subj = subject || getActiveSubject() || "History";
    var ch = chapter || "ALL";
    modalState = {
      mode: mode,
      subject: subj,
      chapter: ch,
      questions: [],
      idx: 0,
      score: 0,
      answered: false,
      shuffledOpts: [],
      correctIdx: 0,
      loading: mode === "ai",
      errorMsg: "",
      fromCache: false
    };

    var ov = document.getElementById(OVERLAY_ID);
    if (!ov) {
      ov = document.createElement("div");
      ov.id = OVERLAY_ID;
      document.body.appendChild(ov);
    }

    if (mode === "pyq") {
      modalState.questions = getDailyPyqSet(subj, ch);
      modalState.loading = false;
      prepareQuestion();
      renderModal();
    } else {
      renderModal();
      loadAiQuestions(false);
    }
  }

  function closeModal() {
    var ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.remove();
    modalState = null;
  }

  async function loadAiQuestions(forceRefresh) {
    if (!modalState || modalState.mode !== "ai") return;
    modalState.loading = true;
    modalState.errorMsg = "";
    renderModal();
    try {
      var res = await fetchAiPracticeSet(modalState.subject, modalState.chapter, !!forceRefresh);
      if (!modalState || modalState.mode !== "ai") return;
      modalState.questions = res.questions || [];
      modalState.fromCache = !!res.fromCache;
      modalState.idx = 0;
      modalState.score = 0;
      modalState.loading = false;
      prepareQuestion();
      renderModal();
    } catch (err) {
      if (!modalState || modalState.mode !== "ai") return;
      modalState.loading = false;
      modalState.errorMsg = "अभी AI Guru से नए सवाल नहीं बन सके (इंटरनेट या सर्वर व्यस्त हो सकता है)। कृपया थोड़ी देर बाद 'नए सवाल' दबाएँ या 'आज के PYQ' से अभ्यास करें।";
      renderModal();
    }
  }

  function prepareQuestion() {
    if (!modalState || !modalState.questions || modalState.idx >= modalState.questions.length) return;
    var q = modalState.questions[modalState.idx];
    var correctText = q.options[q.answer] != null ? q.options[q.answer] : q.options[0];
    var opts = shuffle(q.options);
    var cIdx = opts.indexOf(correctText);
    if (cIdx < 0) cIdx = 0;
    modalState.shuffledOpts = opts;
    modalState.correctIdx = cIdx;
    modalState.answered = false;
  }

  function renderModal() {
    var ov = document.getElementById(OVERLAY_ID);
    if (!ov || !modalState) return;

    var isAi = modalState.mode === "ai";
    var clsLbl = getClassLabel();
    var chapters = getChaptersForSubject(modalState.subject);

    var optsSel = '<option value="ALL"' + (modalState.chapter === "ALL" ? " selected" : "") + '>पूरा विषय (सभी अध्याय)</option>';
    chapters.forEach(function (ch, i) {
      optsSel += '<option value="' + escapeHtml(ch) + '"' + (modalState.chapter === ch ? " selected" : "") + '>' + (i + 1) + '. ' + escapeHtml(ch) + '</option>';
    });

    ov.innerHTML =
      '<div class="fb-ds-mhead">' +
        '<div style="min-width:0;">' +
          '<div class="fb-ds-mtitle">' + (isAi ? "✨ AI Guru Practice" : "📅 आज के PYQ") + ' • ' + escapeHtml(modalState.subject) + '</div>' +
          '<div class="fb-ds-msub">' + escapeHtml(clsLbl) + ' • ' + getDateKey() + (isAi ? " • AI Generated" : " • 100% Verified Auto-Rotate") + '</div>' +
        '</div>' +
        '<button type="button" class="fb-ds-close" id="fbDsClose">✕</button>' +
      '</div>' +
      '<div class="fb-ds-mbody" id="fbDsMBody">' +
        '<div class="fb-ds-sel-row">' +
          '<select class="fb-ds-select" id="fbDsChSel">' + optsSel + '</select>' +
          (isAi ? '<button type="button" class="fb-ds-refresh" id="fbDsRefBtn">↻ नए सवाल</button>' : '') +
        '</div>' +
        '<div id="fbDsContent"></div>' +
      '</div>';

    var closeBtn = document.getElementById("fbDsClose");
    if (closeBtn) closeBtn.onclick = closeModal;

    var chSel = document.getElementById("fbDsChSel");
    if (chSel) {
      chSel.onchange = function () {
        modalState.chapter = chSel.value || "ALL";
        modalState.idx = 0;
        modalState.score = 0;
        if (isAi) {
          loadAiQuestions(false);
        } else {
          modalState.questions = getDailyPyqSet(modalState.subject, modalState.chapter);
          prepareQuestion();
          renderModal();
        }
      };
    }

    var refBtn = document.getElementById("fbDsRefBtn");
    if (refBtn) refBtn.onclick = function () { loadAiQuestions(true); };

    var content = document.getElementById("fbDsContent");
    if (!content) return;

    if (modalState.loading) {
      content.innerHTML =
        '<div class="fb-ds-qbox fb-ds-center">' +
          '<div style="font-size:34px;margin-bottom:8px;">✨</div>' +
          '<div style="font-size:15px;font-weight:800;margin-bottom:5px;">AI Guru ' + escapeHtml(clsLbl) + ' के नए प्रश्न बना रहा है...</div>' +
          '<div style="font-size:12px;color:#94a3b8;">कृपया कुछ सेकंड प्रतीक्षा करें</div>' +
        '</div>';
      return;
    }

    if (modalState.errorMsg) {
      content.innerHTML =
        '<div class="fb-ds-qbox fb-ds-center">' +
          '<div style="font-size:34px;margin-bottom:8px;">⚠️</div>' +
          '<div style="font-size:13.5px;font-weight:700;line-height:1.5;margin-bottom:14px;">' + escapeHtml(modalState.errorMsg) + '</div>' +
          '<button type="button" class="fb-ds-next" id="fbDsSwitchPyq">📅 आज के Verified PYQ खोलें</button>' +
        '</div>';
      var swBtn = document.getElementById("fbDsSwitchPyq");
      if (swBtn) swBtn.onclick = function () { openDailyModal("pyq", modalState.subject, modalState.chapter); };
      return;
    }

    var list = modalState.questions || [];
    if (list.length === 0) {
      content.innerHTML =
        '<div class="fb-ds-qbox fb-ds-center">' +
          '<div style="font-size:34px;margin-bottom:8px;">📚</div>' +
          '<div style="font-size:14.5px;font-weight:800;margin-bottom:5px;">इस अध्याय में अभी PYQ प्रश्न नहीं जुड़े हैं।</div>' +
          '<div style="font-size:12px;color:#94a3b8;margin-bottom:14px;">आप दूसरे अध्याय चुन सकते हैं या AI Practice आज़मा सकते हैं।</div>' +
          '<button type="button" class="fb-ds-next" id="fbDsTryAi" style="background:linear-gradient(135deg,#6366f1,#4f46e5);">✨ AI Practice शुरू करें</button>' +
        '</div>';
      var tai = document.getElementById("fbDsTryAi");
      if (tai) tai.onclick = function () { openDailyModal("ai", modalState.subject, modalState.chapter); };
      return;
    }

    if (modalState.idx >= list.length) {
      var pct = Math.round((modalState.score / list.length) * 100);
      content.innerHTML =
        '<div class="fb-ds-qbox fb-ds-center">' +
          '<div style="font-size:44px;margin-bottom:8px;">🎉</div>' +
          '<h3 style="margin:0 0 6px;font-size:20px;">' + (isAi ? "AI Practice पूरा!" : "आज का PYQ पूरा!") + '</h3>' +
          '<p style="margin:0 0 14px;font-size:14.5px;">आपका स्कोर: <strong>' + modalState.score + ' / ' + list.length + ' (' + pct + '%)</strong></p>' +
          '<p style="margin:0 0 16px;font-size:12px;color:#94a3b8;">गलत हुए प्रश्न अपने-आप आपकी 📓 Wrong Question Copy में सेव हो गए हैं।</p>' +
          '<button type="button" class="fb-ds-next" id="fbDsRetry">↻ फिर से अभ्यास करें</button>' +
          (window.fbWrongCopy ? '<button type="button" class="fb-ds-next" id="fbDsOpenWq" style="margin-top:8px;background:linear-gradient(135deg,#f43f5e,#e11d48);">📓 Wrong Question Copy खोलें</button>' : '') +
        '</div>';
      var rBtn = document.getElementById("fbDsRetry");
      if (rBtn) rBtn.onclick = function () {
        modalState.idx = 0;
        modalState.score = 0;
        prepareQuestion();
        renderModal();
      };
      var wqBtn = document.getElementById("fbDsOpenWq");
      if (wqBtn) wqBtn.onclick = function () { closeModal(); window.fbWrongCopy.open("today"); };
      return;
    }

    var q = list[modalState.idx];
    var progPct = Math.round(((modalState.idx + 1) / list.length) * 100);
    var letters = ["A", "B", "C", "D"];
    var optsHtml = "";
    modalState.shuffledOpts.forEach(function (optText, i) {
      optsHtml += '<button type="button" class="fb-ds-opt" data-oi="' + i + '"><strong>' + (letters[i] || (i + 1)) + '.</strong> ' + escapeHtml(optText) + '</button>';
    });

    content.innerHTML =
      '<div class="fb-ds-qbox">' +
        '<div class="fb-ds-prog"><div class="fb-ds-prog-bar' + (isAi ? " ai" : "") + '" style="width:' + progPct + '%;"></div></div>' +
        '<div class="fb-ds-meta">' +
          '<span class="fb-ds-tag ' + (isAi ? "ai" : "pyq") + '">' + (isAi ? "✨ AI Generated" : "✓ Verified PYQ") + ' • ' + escapeHtml(q.chapter) + '</span>' +
          '<span>Q ' + (modalState.idx + 1) + '/' + list.length + ' • स्कोर: ' + modalState.score + '</span>' +
        '</div>' +
        '<div class="fb-ds-q">' + escapeHtml(q.q) + '</div>' +
        '<div class="fb-ds-opts" id="fbDsOpts">' + optsHtml + '</div>' +
        '<div class="fb-ds-fb" id="fbDsFb"></div>' +
        '<button type="button" class="fb-ds-next" id="fbDsNext" style="display:none;">अगला प्रश्न →</button>' +
      '</div>' +
      '<div class="fb-ds-note">' +
        (isAi
          ? "ये नए प्रैक्टिस सवाल AI Guru द्वारा " + escapeHtml(clsLbl) + " के लिए बनाए गए हैं। असली बोर्ड प्रश्नों के लिए 'आज के PYQ' टैब खोलें।"
          : "यह सेट आपके असली प्रश्न बैंक से आज की तारीख (" + getDateKey() + ") के लिए अपने-आप चुना गया है। कल नए प्रश्न अपने-आप आएँगे।") +
      '</div>';

    var optBtns = content.querySelectorAll("#fbDsOpts .fb-ds-opt");
    var fb = document.getElementById("fbDsFb");
    var nextBtn = document.getElementById("fbDsNext");

    if (nextBtn) {
      nextBtn.onclick = function () {
        modalState.idx++;
        prepareQuestion();
        renderModal();
      };
    }

    for (var i = 0; i < optBtns.length; i++) {
      (function (btn) {
        btn.onclick = function () {
          if (!modalState || modalState.answered) return;
          modalState.answered = true;
          var chosen = parseInt(btn.getAttribute("data-oi"), 10);
          for (var k = 0; k < optBtns.length; k++) optBtns[k].disabled = true;

          if (chosen === modalState.correctIdx) {
            btn.classList.add("correct");
            modalState.score++;
            if (fb) {
              fb.style.color = "#10b981";
              fb.textContent = "✅ सही जवाब!";
            }
          } else {
            btn.classList.add("wrong");
            if (optBtns[modalState.correctIdx]) optBtns[modalState.correctIdx].classList.add("correct");
            if (fb) {
              fb.style.color = "#f43f5e";
              fb.textContent = "❌ गलत जवाब — Wrong Question Copy में सेव हो गया!";
            }
            // Auto-save mistake into Wrong Question Copy (strictly same class!)
            try {
              if (window.fbWrongCopy && typeof window.fbWrongCopy.record === "function") {
                window.fbWrongCopy.record({
                  q: q.q,
                  options: q.options,
                  answerIdx: q.answer,
                  subject: q.subject || modalState.subject,
                  chapter: q.chapter || modalState.chapter,
                  selectedText: btn.textContent || ""
                });
              }
            } catch (e) {}
          }

          if (nextBtn) {
            nextBtn.style.display = "block";
            nextBtn.textContent = modalState.idx + 1 < list.length ? "अगला प्रश्न →" : "परिणाम देखें ✓";
          }
        };
      })(optBtns[i]);
    }
  }

  /* ---------- HOOK openChapters ---------- */
  function hookOpenChapters() {
    if (typeof window.openChapters === "function" && !window.openChapters._fbDailyWrapped) {
      var prev = window.openChapters;
      var wrapped = function (subject) {
        currentSubjectName = subject || "";
        var res = prev.apply(this, arguments);
        injectStyles();
        setTimeout(ensureChapterBox, 20);
        setTimeout(ensureChapterBox, 220);
        return res;
      };
      wrapped._fbDailyWrapped = true;
      wrapped._fbWrapped = prev._fbWrapped;
      wrapped._fbNumWrapped = prev._fbNumWrapped;
      window.openChapters = wrapped;
    }
  }

  function init() {
    injectStyles();
    hookOpenChapters();
    ensureChapterBox();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  setTimeout(init, 600);
  setTimeout(init, 1600);

  // Strict class isolation listener: switching 10th <-> 12th closes modal & resets immediately
  window.addEventListener("fb:classChanged", function () {
    closeModal();
    currentSubjectName = "";
    ensureChapterBox();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById(OVERLAY_ID)) {
      closeModal();
    }
  });

  window.fbDailySets = {
    open: openDailyModal,
    close: closeModal,
    refreshBox: ensureChapterBox
  };
})();
