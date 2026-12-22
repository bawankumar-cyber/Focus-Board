/* Focus Board — Realistic Bihar Board OMR Sheet Practice Mode (omr_mode.js v1)
 * - Standalone zero-conflict plugin: leaves all existing quizzes, XP, streaks, qbanks 100% untouched
 * - Works automatically for BOTH Class 12th Arts and Class 10th (reads global `allQuestions`)
 * - Authentic cream paper BSEB-style OMR sheet with A/B/C/D ink bubbles (Blue/Black pen choice)
 * - Optional Strict Exam Lock Mode (once filled, bubble cannot be changed)
 * - Optional "Show Question Text" toggle (ON for solo study, OFF for printed-paper book practice)
 * - Instant grading with Green (correct), Red (wrong + green ring on correct), Skipped counts
 */
(function () {
  "use strict";

  if (window.__fbOmrModeLoaded) return;
  window.__fbOmrModeLoaded = true;

  var SUBJECTS_12 = [
    { key: "History", label: "History (इतिहास)" },
    { key: "Geography", label: "Geography (भूगोल)" },
    { key: "Political Science", label: "Political Science (राजनीति विज्ञान)" },
    { key: "Hindi", label: "Hindi (हिंदी)" },
    { key: "English", label: "English" },
    { key: "Home Science", label: "Home Science (गृह विज्ञान)" }
  ];

  var SUBJECTS_10 = [
    { key: "10_SocialScience", label: "Social Science (सामाजिक विज्ञान)" },
    { key: "10_Science", label: "Science (विज्ञान)" },
    { key: "10_Maths", label: "Maths (गणित)" },
    { key: "10_Hindi", label: "Hindi (हिंदी)" },
    { key: "10_English", label: "English" },
    { key: "10_Sanskrit", label: "Sanskrit (संस्कृत)" }
  ];

  var LABELS = ["A", "B", "C", "D"];

  var state = {
    subject: "",
    chapter: "",
    questions: [],
    answers: {},      // index -> 0..3
    submitted: false,
    strictLock: false,
    showQuestions: true,
    inkColor: "blue", // "blue" | "black"
    limit: 50,
    seconds: 0,
    timerId: null
  };

  function getActiveClassKey() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        return window.fbGetActiveClassKey() === "10" ? "10" : "12";
      }
    } catch (e) {}
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (p && p.cls && String(p.cls).toLowerCase().indexOf("10") !== -1) return "10";
    } catch (e) {}
    return "12";
  }

  function getStudentName() {
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (p && p.name) return String(p.name).trim();
    } catch (e) {}
    return "Student";
  }

  function getSubjectsForClass(clsKey) {
    return clsKey === "10" ? SUBJECTS_10 : SUBJECTS_12;
  }

  function getChaptersForSubject(subjKey) {
    try {
      if (typeof allQuestions !== "undefined" && allQuestions && allQuestions[subjKey]) {
        return Object.keys(allQuestions[subjKey]).filter(function (ch) {
          return Array.isArray(allQuestions[subjKey][ch]) && allQuestions[subjKey][ch].length > 0;
        });
      }
    } catch (e) {}
    return [];
  }

  function getBestKey(clsKey) {
    return clsKey === "10" ? "fb_omr_best_v1__c10" : "fb_omr_best_v1";
  }

  function saveBestScore(subj, ch, score, total) {
    var clsKey = getActiveClassKey();
    var k = getBestKey(clsKey);
    try {
      var store = JSON.parse(localStorage.getItem(k) || "{}");
      var id = subj + "::" + ch;
      var pct = total > 0 ? Math.round((score / total) * 100) : 0;
      if (!store[id] || pct >= store[id].pct) {
        store[id] = { score: score, total: total, pct: pct, ts: Date.now() };
        localStorage.setItem(k, JSON.stringify(store));
      }
    } catch (e) {}
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    state.seconds = 0;
    state.timerId = setInterval(function () {
      if (state.submitted) { stopTimer(); return; }
      state.seconds++;
      var el = document.getElementById("fbOmrTimer");
      if (el) el.textContent = formatTime(state.seconds);
    }, 1000);
  }

  function injectStyles() {
    if (document.getElementById("fbOmrCss")) return;
    var st = document.createElement("style");
    st.id = "fbOmrCss";
    st.textContent = [
      /* Entry pill on Chapter screen */
      "#fbOmrChapterBtn{display:inline-flex;align-items:center;gap:6px;margin:6px 0 12px 0;padding:8px 14px;border-radius:999px;border:1px solid rgba(244,63,94,0.45);background:linear-gradient(90deg,rgba(244,63,94,0.18),rgba(234,179,8,0.14));color:#fecdd3;font-size:12.5px;font-weight:800;cursor:pointer;}",
      "body.light-mode #fbOmrChapterBtn{color:#9f1239;background:#fff1f2;border-color:rgba(225,29,72,0.35);}",
      /* Fullscreen OMR Overlay */
      "#fbOmrOverlay{position:fixed;inset:0;z-index:999930;background:#0b1120;color:#f8fafc;display:none;flex-direction:column;overflow:hidden;}",
      "#fbOmrOverlay.open{display:flex;}",
      /* Top Bar */
      ".fb-omr-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 14px;background:#0f172a;border-bottom:1px solid rgba(148,163,184,0.2);flex-shrink:0;}",
      ".fb-omr-top-left{display:flex;align-items:center;gap:8px;min-width:0;}",
      ".fb-omr-close{width:34px;height:34px;border-radius:10px;border:1px solid rgba(148,163,184,0.25);background:rgba(30,41,59,0.9);color:#f8fafc;font-size:18px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;}",
      ".fb-omr-top-title{font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-omr-top-meta{display:flex;align-items:center;gap:6px;flex-shrink:0;}",
      ".fb-omr-pill{padding:5px 10px;border-radius:999px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:12px;font-weight:800;white-space:nowrap;}",
      ".fb-omr-submit-btn{padding:7px 13px;border:none;border-radius:10px;background:linear-gradient(90deg,#16a34a,#0d9488);color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;}",
      /* Scroll body */
      ".fb-omr-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 36px;}",
      /* Setup Card */
      ".fb-omr-setup{max-width:460px;margin:0 auto;background:#111827;border:1px solid rgba(148,163,184,0.22);border-radius:18px;padding:18px 16px;box-shadow:0 12px 32px rgba(0,0,0,0.4);}",
      ".fb-omr-setup h3{margin:0 0 4px;font-size:18px;color:#fff;}",
      ".fb-omr-setup p{margin:0 0 14px;font-size:12.5px;color:#94a3b8;}",
      ".fb-omr-lbl{display:block;font-size:12px;font-weight:700;color:#cbd5e1;margin:10px 0 5px;}",
      ".fb-omr-sel{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:#0f172a;color:#f8fafc;font-size:13.5px;outline:none;}",
      ".fb-omr-chip-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;}",
      ".fb-omr-chip{padding:7px 13px;border-radius:999px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.7);color:#e2e8f0;font-size:12.5px;font-weight:700;cursor:pointer;}",
      ".fb-omr-chip.active{background:#e11d48;border-color:#fb7185;color:#fff;}",
      ".fb-omr-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-top:10px;border-radius:12px;background:rgba(30,41,59,0.55);border:1px solid rgba(148,163,184,0.16);font-size:13px;font-weight:600;}",
      ".fb-omr-toggle-row input{width:18px;height:18px;accent-color:#16a34a;}",
      ".fb-omr-start-btn{width:100%;margin-top:16px;padding:13px;border:none;border-radius:14px;background:linear-gradient(90deg,#e11d48,#f97316);color:#fff;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 22px rgba(225,29,72,0.35);}",
      /* Authentic Cream Paper BSEB OMR Sheet */
      ".fb-omr-paper{max-width:520px;margin:0 auto;background:#fdfaf2;color:#111827;border:2.5px solid #9f1239;border-radius:12px;padding:12px 10px 18px;box-shadow:0 12px 30px rgba(0,0,0,0.45);}",
      ".fb-omr-header-box{border:1.8px solid #9f1239;border-radius:8px;padding:9px 10px;margin-bottom:10px;background:#fff8f6;text-align:center;}",
      ".fb-omr-board{font-size:13.5px;font-weight:900;color:#9f1239;letter-spacing:0.6px;text-transform:uppercase;}",
      ".fb-omr-sheet-sub{font-size:11px;font-weight:700;color:#334155;margin-top:2px;}",
      ".fb-omr-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;margin-top:8px;padding-top:7px;border-top:1px dashed #fda4af;font-size:11px;text-align:left;color:#0f172a;}",
      ".fb-omr-info-grid b{color:#9f1239;}",
      ".fb-omr-rule{font-size:10.5px;color:#7f1d1d;background:#ffe4e6;border-radius:6px;padding:5px 8px;margin-bottom:10px;text-align:center;font-weight:700;}",
      /* Score Banner after Submit */
      ".fb-omr-result{border:2px solid #0f766e;background:#ecfdf5;border-radius:10px;padding:12px;margin-bottom:12px;text-align:center;color:#064e3b;}",
      ".fb-omr-result h4{margin:0 0 6px;font-size:18px;font-weight:900;color:#065f46;}",
      ".fb-omr-res-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 10px;}",
      ".fb-omr-res-box{background:#ffffff;border:1px solid #a7f3d0;border-radius:8px;padding:6px 4px;font-size:11px;font-weight:700;}",
      ".fb-omr-res-box b{display:block;font-size:16px;}",
      ".fb-omr-res-actions{display:flex;gap:8px;justify-content:center;}",
      ".fb-omr-res-btn{padding:8px 14px;border:none;border-radius:9px;font-size:12.5px;font-weight:800;cursor:pointer;color:#fff;background:#0f766e;}",
      ".fb-omr-res-btn.alt{background:#475569;}",
      /* OMR Row */
      ".fb-omr-row{border-bottom:1px solid #fecdd3;padding:8px 6px;}",
      ".fb-omr-row:nth-child(even){background:rgba(255,241,242,0.55);}",
      ".fb-omr-row:last-child{border-bottom:none;}",
      ".fb-omr-qtext{font-size:12.5px;font-weight:700;color:#0f172a;line-height:1.38;margin-bottom:6px;}",
      ".fb-omr-qopts{font-size:11px;color:#475569;line-height:1.4;margin-bottom:7px;display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;}",
      ".fb-omr-bubbles-line{display:flex;align-items:center;gap:10px;}",
      ".fb-omr-qnum{width:30px;font-size:13px;font-weight:900;color:#9f1239;text-align:right;flex-shrink:0;font-variant-numeric:tabular-nums;}",
      ".fb-omr-bubbles{display:flex;align-items:center;gap:14px;flex:1;}",
      ".fb-omr-bub{width:34px;height:34px;border-radius:50%;border:2px solid #be123c;background:#ffffff;color:#be123c;font-size:13.5px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 0.1s ease,background 0.12s ease;user-select:none;-webkit-tap-highlight-color:transparent;}",
      ".fb-omr-bub:active{transform:scale(0.9);}",
      ".fb-omr-bub.filled-blue{background:#1e3a8a;border-color:#1e3a8a;color:#ffffff;box-shadow:inset 0 0 0 2px rgba(255,255,255,0.25);}",
      ".fb-omr-bub.filled-black{background:#111827;border-color:#111827;color:#ffffff;box-shadow:inset 0 0 0 2px rgba(255,255,255,0.2);}",
      ".fb-omr-bub.ans-correct{background:#16a34a!important;border-color:#15803d!important;color:#fff!important;}",
      ".fb-omr-bub.ans-wrong{background:#dc2626!important;border-color:#b91c1c!important;color:#fff!important;}",
      ".fb-omr-bub.ans-right-ring{border:3px solid #16a34a!important;background:#dcfce7!important;color:#14532d!important;}",
      ".fb-omr-skip-tag{margin-left:auto;font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#92400e;}",
      ".fb-omr-qeye{margin-left:auto;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:7px;font-size:10.5px;font-weight:700;padding:3px 7px;cursor:pointer;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureOverlay() {
    injectStyles();
    var ov = document.getElementById("fbOmrOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "fbOmrOverlay";
    ov.innerHTML =
      '<div class="fb-omr-topbar">' +
        '<div class="fb-omr-top-left">' +
          '<button type="button" class="fb-omr-close" id="fbOmrCloseBtn" aria-label="Close">×</button>' +
          '<span class="fb-omr-top-title" id="fbOmrTopTitle">OMR Practice Sheet</span>' +
        '</div>' +
        '<div class="fb-omr-top-meta" id="fbOmrTopMeta"></div>' +
      '</div>' +
      '<div class="fb-omr-body" id="fbOmrBody"></div>';
    document.body.appendChild(ov);
    document.getElementById("fbOmrCloseBtn").onclick = closeOmrMode;
    return ov;
  }

  function closeOmrMode() {
    stopTimer();
    var ov = document.getElementById("fbOmrOverlay");
    if (ov) ov.classList.remove("open");
  }

  window.openOmrMode = function (preSubject, preChapter) {
    var ov = ensureOverlay();
    ov.classList.add("open");
    renderSetup(preSubject || "", preChapter || "");
  };

  function renderSetup(preSubject, preChapter) {
    stopTimer();
    var clsKey = getActiveClassKey();
    var subjects = getSubjectsForClass(clsKey);
    var topMeta = document.getElementById("fbOmrTopMeta");
    var topTitle = document.getElementById("fbOmrTopTitle");
    if (topTitle) topTitle.textContent = "OMR Practice • " + (clsKey === "10" ? "Class 10th" : "Class 12th");
    if (topMeta) topMeta.innerHTML = "";

    var body = document.getElementById("fbOmrBody");
    if (!body) return;

    var defaultSubj = subjects[0].key;
    if (preSubject && subjects.some(function (s) { return s.key === preSubject; })) {
      defaultSubj = preSubject;
    }

    body.innerHTML =
      '<div class="fb-omr-setup">' +
        '<h3>📝 बिहार बोर्ड OMR प्रैक्टिस</h3>' +
        '<p>असली बोर्ड परीक्षा की तरह A/B/C/D गोले भरकर अभ्यास करें।</p>' +
        '<label class="fb-omr-lbl" for="fbOmrSubjSel">विषय चुनें</label>' +
        '<select id="fbOmrSubjSel" class="fb-omr-sel">' +
          subjects.map(function (s) {
            return '<option value="' + escapeHtml(s.key) + '"' + (s.key === defaultSubj ? ' selected' : '') + '>' + escapeHtml(s.label) + '</option>';
          }).join("") +
        '</select>' +
        '<label class="fb-omr-lbl" for="fbOmrChSel">चैप्टर चुनें</label>' +
        '<select id="fbOmrChSel" class="fb-omr-sel"></select>' +
        '<label class="fb-omr-lbl">प्रश्नों की संख्या</label>' +
        '<div class="fb-omr-chip-row" id="fbOmrLimitRow">' +
          '<button type="button" class="fb-omr-chip" data-lim="20">20 Qs</button>' +
          '<button type="button" class="fb-omr-chip active" data-lim="50">50 Qs</button>' +
          '<button type="button" class="fb-omr-chip" data-lim="0">सभी Qs</button>' +
        '</div>' +
        '<label class="fb-omr-lbl">पेन का रंग</label>' +
        '<div class="fb-omr-chip-row" id="fbOmrInkRow">' +
          '<button type="button" class="fb-omr-chip active" data-ink="blue">🖊️ नीला पेन</button>' +
          '<button type="button" class="fb-omr-chip" data-ink="black">✒️ काला पेन</button>' +
        '</div>' +
        '<label class="fb-omr-toggle-row">' +
          '<span>सवाल और ऑप्शन OMR पर दिखाएँ</span>' +
          '<input type="checkbox" id="fbOmrShowQ" checked />' +
        '</label>' +
        '<label class="fb-omr-toggle-row">' +
          '<span>सख़्त परीक्षा नियम (गोला लॉक हो जाएगा)</span>' +
          '<input type="checkbox" id="fbOmrStrict" />' +
        '</label>' +
        '<button type="button" class="fb-omr-start-btn" id="fbOmrStartBtn">▶ OMR शीट शुरू करें</button>' +
      '</div>';

    var subjSel = document.getElementById("fbOmrSubjSel");
    var chSel = document.getElementById("fbOmrChSel");
    var chosenLimit = 50;
    var chosenInk = "blue";

    function fillChapters(selCh) {
      var list = getChaptersForSubject(subjSel.value);
      if (!list.length) {
        chSel.innerHTML = '<option value="">(इस विषय में अभी प्रश्न नहीं हैं)</option>';
        return;
      }
      chSel.innerHTML = list.map(function (ch) {
        var count = (allQuestions[subjSel.value][ch] || []).length;
        return '<option value="' + escapeHtml(ch) + '"' + (ch === selCh ? ' selected' : '') + '>' + escapeHtml(ch) + ' (' + count + ' Qs)</option>';
      }).join("");
    }
    fillChapters(preChapter);
    subjSel.onchange = function () { fillChapters(""); };

    document.querySelectorAll("#fbOmrLimitRow .fb-omr-chip").forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll("#fbOmrLimitRow .fb-omr-chip").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        chosenLimit = parseInt(b.getAttribute("data-lim"), 10) || 0;
      };
    });

    document.querySelectorAll("#fbOmrInkRow .fb-omr-chip").forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll("#fbOmrInkRow .fb-omr-chip").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        chosenInk = b.getAttribute("data-ink") || "blue";
      };
    });

    document.getElementById("fbOmrStartBtn").onclick = function () {
      var subj = subjSel.value;
      var ch = chSel.value;
      if (!subj || !ch || !allQuestions[subj] || !Array.isArray(allQuestions[subj][ch]) || !allQuestions[subj][ch].length) {
        alert("कृपया ऐसा चैप्टर चुनें जिसमें प्रश्न उपलब्ध हों।");
        return;
      }
      var allQs = allQuestions[subj][ch].slice();
      if (chosenLimit > 0 && allQs.length > chosenLimit) {
        allQs = allQs.slice(0, chosenLimit);
      }
      state.subject = subj;
      state.chapter = ch;
      state.questions = allQs;
      state.answers = {};
      state.submitted = false;
      state.limit = chosenLimit;
      state.inkColor = chosenInk;
      state.showQuestions = !!document.getElementById("fbOmrShowQ").checked;
      state.strictLock = !!document.getElementById("fbOmrStrict").checked;
      renderSheet();
      startTimer();
    };
  }

  function updateFilledCounter() {
    var el = document.getElementById("fbOmrFilled");
    if (el) el.textContent = Object.keys(state.answers).length + "/" + state.questions.length;
  }

  function renderSheet() {
    var clsKey = getActiveClassKey();
    var topTitle = document.getElementById("fbOmrTopTitle");
    var topMeta = document.getElementById("fbOmrTopMeta");
    if (topTitle) topTitle.textContent = "OMR • " + state.chapter;
    if (topMeta) {
      topMeta.innerHTML =
        '<span class="fb-omr-pill">⏱ <span id="fbOmrTimer">' + formatTime(state.seconds) + '</span></span>' +
        '<span class="fb-omr-pill" id="fbOmrFilled">' + Object.keys(state.answers).length + '/' + state.questions.length + '</span>' +
        (state.submitted ? '' : '<button type="button" class="fb-omr-submit-btn" id="fbOmrSubmitTop">Submit</button>');
      var sb = document.getElementById("fbOmrSubmitTop");
      if (sb) sb.onclick = submitSheet;
    }

    var body = document.getElementById("fbOmrBody");
    if (!body) return;

    var resHtml = "";
    if (state.submitted) {
      var correct = 0, wrong = 0, skip = 0;
      state.questions.forEach(function (q, idx) {
        var ans = state.answers[idx];
        if (ans === undefined) skip++;
        else if (ans === q.answer) correct++;
        else wrong++;
      });
      var total = state.questions.length;
      var acc = (correct + wrong) > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
      resHtml =
        '<div class="fb-omr-result">' +
          '<h4>🎯 Score: ' + correct + ' / ' + total + '</h4>' +
          '<div class="fb-omr-res-grid">' +
            '<div class="fb-omr-res-box" style="color:#15803d;"><b>' + correct + '</b>सही</div>' +
            '<div class="fb-omr-res-box" style="color:#b91c1c;"><b>' + wrong + '</b>गलत</div>' +
            '<div class="fb-omr-res-box" style="color:#a16207;"><b>' + skip + '</b>छोड़े</div>' +
            '<div class="fb-omr-res-box" style="color:#1d4ed8;"><b>' + acc + '%</b>सटीकता</div>' +
          '</div>' +
          '<div style="font-size:11.5px;margin-bottom:8px;font-weight:700;">⏱ समय: ' + formatTime(state.seconds) + '</div>' +
          '<div class="fb-omr-res-actions">' +
            '<button type="button" class="fb-omr-res-btn" id="fbOmrRetryBtn">🔄 दोबारा करें</button>' +
            '<button type="button" class="fb-omr-res-btn alt" id="fbOmrChangeBtn">नया चैप्टर</button>' +
          '</div>' +
        '</div>';
    }

    var rowsHtml = state.questions.map(function (q, idx) {
      var num = (idx + 1 < 10 ? "0" : "") + (idx + 1);
      var picked = state.answers[idx];
      var qHtml = state.showQuestions
        ? '<div class="fb-omr-qtext">' + (idx + 1) + '. ' + escapeHtml(q.q) + '</div>' +
          '<div class="fb-omr-qopts">' +
            (q.options || []).map(function (op, oi) {
              return '<span><b>' + LABELS[oi] + '.</b> ' + escapeHtml(op) + '</span>';
            }).join("") +
          '</div>'
        : '';

      var bubs = [0, 1, 2, 3].map(function (oi) {
        var cls = "fb-omr-bub";
        if (state.submitted) {
          if (picked === oi && oi === q.answer) cls += " ans-correct";
          else if (picked === oi && oi !== q.answer) cls += " ans-wrong";
          else if (oi === q.answer) cls += " ans-right-ring";
        } else if (picked === oi) {
          cls += state.inkColor === "black" ? " filled-black" : " filled-blue";
        }
        return '<button type="button" class="' + cls + '" data-qi="' + idx + '" data-oi="' + oi + '">' + LABELS[oi] + '</button>';
      }).join("");

      var trailing = "";
      if (state.submitted && picked === undefined) {
        trailing = '<span class="fb-omr-skip-tag">छोड़ा</span>';
      } else if (!state.showQuestions) {
        trailing = '<button type="button" class="fb-omr-qeye" data-peek="' + idx + '">👁 Q</button>';
      }

      return (
        '<div class="fb-omr-row" id="fbOmrRow_' + idx + '">' +
          qHtml +
          '<div class="fb-omr-bubbles-line">' +
            '<span class="fb-omr-qnum">' + num + '</span>' +
            '<div class="fb-omr-bubbles">' + bubs + '</div>' +
            trailing +
          '</div>' +
        '</div>'
      );
    }).join("");

    body.innerHTML =
      '<div class="fb-omr-paper">' +
        '<div class="fb-omr-header-box">' +
          '<div class="fb-omr-board">Bihar Board OMR Answer Sheet</div>' +
          '<div class="fb-omr-sheet-sub">Focus Board Practice Mode • ' + (clsKey === "10" ? "Class 10th" : "Class 12th Arts") + '</div>' +
          '<div class="fb-omr-info-grid">' +
            '<span><b>Name:</b> ' + escapeHtml(getStudentName()) + '</span>' +
            '<span><b>Total Qs:</b> ' + state.questions.length + '</span>' +
            '<span><b>Subject:</b> ' + escapeHtml(state.subject.replace(/^10_/, "")) + '</span>' +
            '<span><b>Mode:</b> ' + (state.strictLock ? "Strict Lock" : "Editable") + '</span>' +
          '</div>' +
        '</div>' +
        (state.submitted ? resHtml : '<div class="fb-omr-rule">निर्देश: प्रत्येक प्रश्न का केवल एक गोला (' + (state.inkColor === "black" ? "काले" : "नीले") + ' पेन से) पूरी तरह भरें।</div>') +
        rowsHtml +
        (state.submitted ? '' : '<div style="margin-top:14px;text-align:center;"><button type="button" class="fb-omr-submit-btn" style="width:100%;padding:12px;font-size:14.5px;" id="fbOmrSubmitBottom">✅ OMR शीट Submit करें</button></div>') +
      '</div>';

    if (!state.submitted) {
      body.querySelectorAll(".fb-omr-bub").forEach(function (b) {
        b.onclick = function () {
          var qi = parseInt(b.getAttribute("data-qi"), 10);
          var oi = parseInt(b.getAttribute("data-oi"), 10);
          if (state.strictLock && state.answers[qi] !== undefined) return;
          state.answers[qi] = oi;
          var parent = b.parentNode;
          parent.querySelectorAll(".fb-omr-bub").forEach(function (x) {
            x.classList.remove("filled-blue", "filled-black");
          });
          b.classList.add(state.inkColor === "black" ? "filled-black" : "filled-blue");
          updateFilledCounter();
        };
      });
      var sb2 = document.getElementById("fbOmrSubmitBottom");
      if (sb2) sb2.onclick = submitSheet;
    } else {
      var retry = document.getElementById("fbOmrRetryBtn");
      if (retry) retry.onclick = function () {
        state.answers = {};
        state.submitted = false;
        renderSheet();
        startTimer();
      };
      var chg = document.getElementById("fbOmrChangeBtn");
      if (chg) chg.onclick = function () {
        renderSetup(state.subject, state.chapter);
      };
    }

    body.querySelectorAll("[data-peek]").forEach(function (btn) {
      btn.onclick = function () {
        var qi = parseInt(btn.getAttribute("data-peek"), 10);
        var q = state.questions[qi];
        if (!q) return;
        var row = document.getElementById("fbOmrRow_" + qi);
        if (!row) return;
        var ex = row.querySelector(".fb-omr-qtext");
        if (ex) { ex.remove(); var o = row.querySelector(".fb-omr-qopts"); if (o) o.remove(); return; }
        var qt = document.createElement("div");
        qt.className = "fb-omr-qtext";
        qt.textContent = (qi + 1) + ". " + q.q;
        var qo = document.createElement("div");
        qo.className = "fb-omr-qopts";
        qo.innerHTML = (q.options || []).map(function (op, oi) {
          return '<span><b>' + LABELS[oi] + '.</b> ' + escapeHtml(op) + '</span>';
        }).join("");
        row.insertBefore(qo, row.firstChild);
        row.insertBefore(qt, row.firstChild);
      };
    });
  }

  function submitSheet() {
    var filled = Object.keys(state.answers).length;
    if (filled < state.questions.length) {
      var ok = confirm("आपने " + filled + "/" + state.questions.length + " गोले भरे हैं। क्या अभी Submit करना चाहते हैं?");
      if (!ok) return;
    }
    stopTimer();
    state.submitted = true;
    var correct = 0;
    state.questions.forEach(function (q, idx) {
      if (state.answers[idx] === q.answer) correct++;
    });
    saveBestScore(state.subject, state.chapter, correct, state.questions.length);
    renderSheet();
    var body = document.getElementById("fbOmrBody");
    if (body) body.scrollTop = 0;
  }

  /* ---------- Safe Entry Buttons (inside .side-drawer-panel & #chapterScreen) ---------- */
  function injectEntryButtons() {
    injectStyles();
    // 1) Inside .side-drawer-panel (NEVER on #sideDrawer backdrop!)
    var drawer = document.getElementById("sideDrawer");
    var panel = drawer ? drawer.querySelector(".side-drawer-panel") : null;
    if (panel) {
      var omrBtn = document.getElementById("fbOmrDrawerBtn");
      if (!omrBtn) {
        omrBtn = document.createElement("button");
        omrBtn.id = "fbOmrDrawerBtn";
        omrBtn.type = "button";
        omrBtn.className = "drawer-menu-item";
        omrBtn.innerHTML = '<span>📝 OMR शीट प्रैक्टिस</span><span>→</span>';
        omrBtn.onclick = function () {
          if (typeof window.closeSideMenu === "function") window.closeSideMenu();
          window.openOmrMode();
        };
      }
      var alertBar = panel.querySelector("#fbDaDrawerBar");
      var switchBtn = panel.querySelector('button[onclick*="openLoginModal"]');
      var logoutBtn = panel.querySelector("#fbStuLogoutDrawerBtn");
      if (alertBar && alertBar.parentNode === panel) {
        panel.insertBefore(omrBtn, alertBar);
      } else if (switchBtn && switchBtn.parentNode === panel) {
        panel.insertBefore(omrBtn, switchBtn);
      } else if (logoutBtn && logoutBtn.parentNode === panel) {
        panel.insertBefore(omrBtn, logoutBtn);
      } else if (omrBtn.parentNode !== panel) {
        panel.appendChild(omrBtn);
      }
      // Always keep Switch / Login Account and Logout Account paired at the very bottom
      switchBtn = panel.querySelector('button[onclick*="openLoginModal"]');
      logoutBtn = panel.querySelector("#fbStuLogoutDrawerBtn");
      if (switchBtn && switchBtn.parentNode === panel) panel.appendChild(switchBtn);
      if (logoutBtn && logoutBtn.parentNode === panel) panel.appendChild(logoutBtn);
    }

    // 2) Inside #chapterScreen below #chapterTitle
    var cs = document.getElementById("chapterScreen");
    var ct = document.getElementById("chapterTitle");
    if (cs && ct && !document.getElementById("fbOmrChapterBtn")) {
      var cBtn = document.createElement("button");
      cBtn.id = "fbOmrChapterBtn";
      cBtn.type = "button";
      cBtn.innerHTML = '📝 इस विषय को OMR शीट में प्रैक्टिस करें';
      cBtn.onclick = function () {
        var titleTxt = String(ct.textContent || "").toLowerCase();
        var subjGuess = "";
        var allSubjs = getSubjectsForClass(getActiveClassKey());
        for (var i = 0; i < allSubjs.length; i++) {
          var k = allSubjs[i].key.replace(/^10_/, "").toLowerCase();
          if (titleTxt.indexOf(k) !== -1) { subjGuess = allSubjs[i].key; break; }
        }
        window.openOmrMode(subjGuess, "");
      };
      if (ct.nextSibling) cs.insertBefore(cBtn, ct.nextSibling);
      else cs.appendChild(cBtn);
    }
  }

  var origOpenSide = window.openSideMenu;
  if (typeof origOpenSide === "function") {
    window.openSideMenu = function () {
      var r = origOpenSide.apply(this, arguments);
      setTimeout(injectEntryButtons, 50);
      return r;
    };
  }

  setInterval(injectEntryButtons, 800);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectEntryButtons);
  else injectEntryButtons();
})();
