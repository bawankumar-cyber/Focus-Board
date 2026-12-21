/* Focus Board — Study Sanctuary Pro (study_pro.js v2 — Infinite-Loop Fixed)
 * Psychology-engineered luxury redesign for #studyScreen:
 * - Goal-Gradient Hero Banner with live SVG Streak Progress Ring
 * - Zeigarnik "जहाँ छोड़ा था वहीं से शुरू करें" Resume Card (last opened subject)
 * - 2-Column Color-Psychology Subject Cards with real chapter/Q counts & progress bar
 * - Active-Recall Quick Strip (Reels Quiz + Focus Power Hub)
 * - Daily Micro-Motivation Quote Bar
 * - Full Dark & Light Mode support, auto-syncs for Class 10th & Class 12th.
 * - Zero MutationObserver loops: renders strictly ONCE per Study tab open.
 */
(function () {
  "use strict";

  var LAST_STUDY_KEY = "fb_last_study_v1";
  var SUBJECT_STATS_KEY = "fb_study_subject_hits_v1";

  var THEME_MAP = {
    "History":           { color: "#f59e0b", bg: "linear-gradient(145deg, rgba(245,158,11,0.18), rgba(180,83,9,0.08))", border: "rgba(245,158,11,0.34)", fallbackCh: 15, fallbackQ: "1,500+" },
    "Geography":         { color: "#10b981", bg: "linear-gradient(145deg, rgba(16,185,129,0.18), rgba(4,120,87,0.08))", border: "rgba(16,185,129,0.34)", fallbackCh: 12, fallbackQ: "VVI" },
    "Political Science": { color: "#6366f1", bg: "linear-gradient(145deg, rgba(99,102,241,0.20), rgba(67,56,202,0.08))", border: "rgba(99,102,241,0.36)", fallbackCh: 15, fallbackQ: "VVI" },
    "Hindi":             { color: "#f43f5e", bg: "linear-gradient(145deg, rgba(244,63,94,0.18), rgba(190,18,60,0.08))", border: "rgba(244,63,94,0.34)", fallbackCh: 26, fallbackQ: "VVI" },
    "English":           { color: "#0ea5e9", bg: "linear-gradient(145deg, rgba(14,165,233,0.18), rgba(3,105,161,0.08))", border: "rgba(14,165,233,0.34)", fallbackCh: 21, fallbackQ: "VVI" },
    "Home Science":      { color: "#a855f7", bg: "linear-gradient(145deg, rgba(168,85,247,0.18), rgba(107,33,168,0.08))", border: "rgba(168,85,247,0.34)", fallbackCh: 16, fallbackQ: "VVI" },
    "10_Science":        { color: "#10b981", bg: "linear-gradient(145deg, rgba(16,185,129,0.18), rgba(4,120,87,0.08))", border: "rgba(16,185,129,0.34)", fallbackCh: 16, fallbackQ: "VVI" },
    "10_SocialScience":  { color: "#f59e0b", bg: "linear-gradient(145deg, rgba(245,158,11,0.18), rgba(180,83,9,0.08))", border: "rgba(245,158,11,0.34)", fallbackCh: 18, fallbackQ: "VVI" },
    "10_Maths":          { color: "#6366f1", bg: "linear-gradient(145deg, rgba(99,102,241,0.20), rgba(67,56,202,0.08))", border: "rgba(99,102,241,0.36)", fallbackCh: 15, fallbackQ: "VVI" },
    "10_Hindi":          { color: "#f43f5e", bg: "linear-gradient(145deg, rgba(244,63,94,0.18), rgba(190,18,60,0.08))", border: "rgba(244,63,94,0.34)", fallbackCh: 24, fallbackQ: "VVI" },
    "10_English":        { color: "#0ea5e9", bg: "linear-gradient(145deg, rgba(14,165,233,0.18), rgba(3,105,161,0.08))", border: "rgba(14,165,233,0.34)", fallbackCh: 15, fallbackQ: "VVI" },
    "10_Sanskrit":       { color: "#a855f7", bg: "linear-gradient(145deg, rgba(168,85,247,0.18), rgba(107,33,168,0.08))", border: "rgba(168,85,247,0.34)", fallbackCh: 14, fallbackQ: "VVI" }
  };

  var QUOTES = [
    "आज की 15 मिनट की ईमानदार पढ़ाई, कल बोर्ड रिज़ल्ट में आपका नाम चमकाएगी। ✨",
    "हर एक चैप्टर पूरा करना, टॉपर की कुर्सी की तरफ़ एक पक्का कदम है। 🏆",
    "भीड़ से आगे वही निकलता है जो बिना मूड देखे रोज़ थोड़ा-थोड़ा पढ़ता है। 🔥",
    "सिर्फ़ पढ़ना नहीं — क्विज़ खेलकर खुद को टेस्ट करो, दिमाग़ 3 गुना तेज़ याद रखता है। 🧠"
  ];

  var DEFAULT_12_SUBS = [
    { key: "History", icon: "🏛️", title: "History", hi: "इतिहास" },
    { key: "Geography", icon: "🌍", title: "Geography", hi: "भूगोल" },
    { key: "Political Science", icon: "⚖️", title: "Political Sci.", hi: "राजनीति विज्ञान" },
    { key: "Hindi", icon: "📖", title: "Hindi", hi: "हिंदी" },
    { key: "English", icon: "📝", title: "English", hi: "Rainbow + Story" },
    { key: "Home Science", icon: "🏠", title: "Home Science", hi: "गृह विज्ञान" }
  ];

  var DEFAULT_10_SUBS = [
    { key: "10_Science", icon: "🔬", title: "Science", hi: "विज्ञान" },
    { key: "10_SocialScience", icon: "🌍", title: "Social Science", hi: "सामाजिक विज्ञान" },
    { key: "10_Maths", icon: "📐", title: "Maths", hi: "गणित" },
    { key: "10_Hindi", icon: "📖", title: "Hindi", hi: "हिंदी" },
    { key: "10_English", icon: "📝", title: "English", hi: "अंग्रेज़ी" },
    { key: "10_Sanskrit", icon: "🕉️", title: "Sanskrit", hi: "संस्कृत" }
  ];

  var isRendering = false;
  var renderScheduled = false;
  var lastHiddenState = true;
  var observer = null;

  function getActiveClass() {
    try {
      var saved = localStorage.getItem("fbSelectedClass") || localStorage.getItem("selectedClass") || "";
      if (saved === "10th" || saved === "10") return "10th";
    } catch (e) {}
    var sub = document.querySelector(".subtitle, #appSubtitle");
    if (sub && /10/.test(sub.textContent || "")) return "10th";
    return "12th";
  }

  function getLastStudy() {
    try {
      var raw = localStorage.getItem(LAST_STUDY_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveLastStudy(key, title, icon) {
    try {
      localStorage.setItem(LAST_STUDY_KEY, JSON.stringify({ key: key, title: title, icon: icon, ts: Date.now() }));
      var hits = getSubjectHits();
      hits[key] = (Number(hits[key]) || 0) + 1;
      localStorage.setItem(SUBJECT_STATS_KEY, JSON.stringify(hits));
    } catch (e) {}
  }

  function getSubjectHits() {
    try {
      var raw = localStorage.getItem(SUBJECT_STATS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function getSubjectMeta(key) {
    var theme = THEME_MAP[key] || {
      color: "#6366f1",
      bg: "linear-gradient(145deg, rgba(99,102,241,0.18), rgba(15,23,42,0.5))",
      border: "rgba(99,102,241,0.3)",
      fallbackCh: 12,
      fallbackQ: "VVI"
    };
    var chCount = 0;
    var qCount = 0;
    var db = null;
    try {
      db = window.allQuestions || (typeof allQuestions !== "undefined" ? allQuestions : null);
    } catch (e) {}
    if (db && db[key] && typeof db[key] === "object") {
      var chKeys = Object.keys(db[key]);
      chCount = chKeys.length;
      for (var i = 0; i < chKeys.length; i++) {
        var arr = db[key][chKeys[i]];
        if (Array.isArray(arr)) qCount += arr.length;
      }
    }
    var hits = getSubjectHits();
    var myHits = Number(hits[key]) || 0;
    var pct = myHits === 0 ? 0 : Math.min(100, Math.round(12 + Math.min(myHits, 22) * 4));
    return {
      theme: theme,
      chCount: chCount > 0 ? chCount : theme.fallbackCh,
      qLabel: qCount > 0 ? (qCount + " Qs") : theme.fallbackQ,
      pct: pct,
      hits: myHits
    };
  }

  function getStreakInfo() {
    try {
      if (typeof window.fbGetStreakState === "function") {
        return window.fbGetStreakState();
      }
    } catch (e) {}
    return { streak: 0, todayQuizSeconds: 0, goalSeconds: 900, doneToday: false };
  }

  function formatMMSS(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function injectStyles() {
    if (document.getElementById("fbStudyProCss")) return;
    var st = document.createElement("style");
    st.id = "fbStudyProCss";
    st.textContent = [
      "#studyScreen.fb-study-pro > h2, #studyScreen.fb-study-pro > p { display: none !important; }",
      "#studyScreen.fb-study-pro { padding-bottom: 72px !important; }",

      ".fbsp-hero {",
      "  position: relative; overflow: hidden; border-radius: 20px; padding: 15px 16px;",
      "  margin-bottom: 12px;",
      "  background: radial-gradient(circle at 88% 18%, rgba(245,158,11,0.22), transparent 52%),",
      "              linear-gradient(135deg, #0f172a 0%, #1e1b4b 58%, #0f172a 100%);",
      "  border: 1px solid rgba(148,163,184,0.22);",
      "  box-shadow: 0 12px 28px rgba(2,6,23,0.42), inset 0 1px 0 rgba(255,255,255,0.12);",
      "  display: flex; align-items: center; justify-content: space-between; gap: 12px;",
      "}",
      ".fbsp-hero-left { flex: 1; min-width: 0; }",
      ".fbsp-badge {",
      "  display: inline-flex; align-items: center; gap: 5px;",
      "  font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px; text-transform: uppercase;",
      "  color: #fde68a; background: rgba(245,158,11,0.16); border: 1px solid rgba(245,158,11,0.38);",
      "  padding: 3px 9px; border-radius: 999px; margin-bottom: 7px;",
      "}",
      ".fbsp-hero-title { font-size: 18px; font-weight: 900; color: #f8fafc; line-height: 1.22; margin: 0 0 4px; }",
      ".fbsp-hero-sub { font-size: 11.8px; color: #cbd5e1; line-height: 1.38; margin: 0; }",
      ".fbsp-ring-wrap { position: relative; width: 68px; height: 68px; flex-shrink: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }",
      ".fbsp-ring-wrap svg { transform: rotate(-90deg); display: block; }",
      ".fbsp-ring-center {",
      "  position: absolute; inset: 0; display: flex; flex-direction: column;",
      "  align-items: center; justify-content: center; text-align: center;",
      "}",
      ".fbsp-ring-num { font-size: 13px; font-weight: 900; color: #fde68a; line-height: 1; }",
      ".fbsp-ring-lbl { font-size: 8.5px; font-weight: 700; color: #cbd5e1; margin-top: 2px; }",

      ".fbsp-resume {",
      "  width: 100%; border: 1px solid rgba(245,158,11,0.42); border-radius: 16px;",
      "  background: linear-gradient(135deg, rgba(245,158,11,0.16), rgba(30,41,59,0.72));",
      "  padding: 11px 14px; margin-bottom: 14px; display: flex; align-items: center;",
      "  justify-content: space-between; gap: 10px; cursor: pointer; text-align: left;",
      "  box-shadow: 0 6px 18px rgba(0,0,0,0.22); transition: transform 0.14s ease;",
      "}",
      ".fbsp-resume:active { transform: scale(0.98); }",
      ".fbsp-res-left { display: flex; align-items: center; gap: 10px; min-width: 0; }",
      ".fbsp-res-ico {",
      "  width: 38px; height: 38px; border-radius: 12px; background: rgba(245,158,11,0.22);",
      "  border: 1px solid rgba(245,158,11,0.4); display: flex; align-items: center; justify-content: center;",
      "  font-size: 19px; flex-shrink: 0;",
      "}",
      ".fbsp-res-kicker { font-size: 10px; font-weight: 800; color: #fde68a; letter-spacing: 0.3px; text-transform: uppercase; }",
      ".fbsp-res-title { font-size: 13.5px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".fbsp-res-go {",
      "  flex-shrink: 0; padding: 6px 11px; border-radius: 999px; font-size: 11px; font-weight: 800;",
      "  background: linear-gradient(135deg, #f59e0b, #ea580c); color: #0f172a;",
      "}",

      ".fbsp-sec-head { display: flex; align-items: center; justify-content: space-between; margin: 2px 2px 9px; }",
      ".fbsp-sec-lbl { font-size: 11.5px; font-weight: 800; letter-spacing: 0.6px; color: #94a3b8; text-transform: uppercase; }",
      ".fbsp-sec-pill { font-size: 10.5px; font-weight: 700; color: #38bdf8; }",

      "#studyScreen .fbsp-grid {",
      "  display: grid !important; grid-template-columns: repeat(2, 1fr) !important;",
      "  gap: 10px !important; margin-bottom: 13px !important;",
      "}",
      ".fbsp-card {",
      "  position: relative; overflow: hidden; border-radius: 18px; padding: 13px 12px 12px;",
      "  border: 1px solid var(--fbsp-border, rgba(148,163,184,0.22));",
      "  background: var(--fbsp-bg, rgba(30,41,59,0.75));",
      "  display: flex; flex-direction: column; align-items: flex-start; text-align: left;",
      "  cursor: pointer; min-height: 122px; justify-content: space-between;",
      "  box-shadow: 0 8px 22px rgba(2,6,23,0.34), inset 0 1px 0 rgba(255,255,255,0.1);",
      "  transition: transform 0.14s ease, box-shadow 0.14s ease; -webkit-tap-highlight-color: transparent;",
      "}",
      ".fbsp-card::before {",
      "  content: ''; position: absolute; top: -18px; right: -18px; width: 64px; height: 64px;",
      "  border-radius: 50%; background: var(--fbsp-color, #6366f1); opacity: 0.16; filter: blur(12px);",
      "  pointer-events: none;",
      "}",
      ".fbsp-card:active { transform: scale(0.965); }",
      ".fbsp-card-top { width: 100%; display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; margin-bottom: 9px; }",
      ".fbsp-ico-box {",
      "  width: 40px; height: 40px; border-radius: 13px;",
      "  background: rgba(15,23,42,0.52); border: 1px solid var(--fbsp-border, rgba(255,255,255,0.16));",
      "  display: flex; align-items: center; justify-content: center; font-size: 20px;",
      "  box-shadow: 0 4px 12px rgba(0,0,0,0.22);",
      "}",
      ".fbsp-tag {",
      "  font-size: 9.5px; font-weight: 800; color: var(--fbsp-color, #93c5fd);",
      "  background: rgba(15,23,42,0.62); border: 1px solid var(--fbsp-border, rgba(255,255,255,0.12));",
      "  padding: 3px 7px; border-radius: 999px; white-space: nowrap;",
      "}",
      ".fbsp-title { font-size: 14px; font-weight: 900; color: #f8fafc; line-height: 1.18; margin: 0 0 2px; }",
      ".fbsp-sub { font-size: 11px; font-weight: 600; color: #cbd5e1; margin: 0 0 9px; line-height: 1.25; }",
      ".fbsp-prog-row { width: 100%; display: flex; align-items: center; justify-content: space-between; font-size: 9.8px; font-weight: 700; color: #94a3b8; margin-bottom: 4px; }",
      ".fbsp-prog-track { width: 100%; height: 5px; border-radius: 999px; background: rgba(15,23,42,0.65); overflow: hidden; }",
      ".fbsp-prog-fill { height: 100%; border-radius: 999px; background: var(--fbsp-color, #6366f1); transition: width 0.4s ease; }",

      ".fbsp-quick-strip { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 12px; }",
      ".fbsp-qbtn {",
      "  border-radius: 14px; padding: 11px 12px; border: 1px solid rgba(148,163,184,0.22);",
      "  display: flex; align-items: center; gap: 9px; cursor: pointer; text-align: left;",
      "  transition: transform 0.14s ease; -webkit-tap-highlight-color: transparent;",
      "}",
      ".fbsp-qbtn:active { transform: scale(0.97); }",
      ".fbsp-qbtn.reels { background: linear-gradient(135deg, rgba(236,72,153,0.18), rgba(139,92,246,0.14)); border-color: rgba(236,72,153,0.34); }",
      ".fbsp-qbtn.power { background: linear-gradient(135deg, rgba(245,158,11,0.18), rgba(234,88,12,0.12)); border-color: rgba(245,158,11,0.36); }",
      ".fbsp-qbtn-ico { font-size: 20px; flex-shrink: 0; }",
      ".fbsp-qbtn-t { font-size: 12.2px; font-weight: 800; color: #f8fafc; line-height: 1.15; }",
      ".fbsp-qbtn-s { font-size: 10px; font-weight: 600; color: #cbd5e1; margin-top: 1px; }",

      ".fbsp-quote {",
      "  border-radius: 14px; padding: 11px 13px;",
      "  background: rgba(15,23,42,0.58); border: 1px dashed rgba(148,163,184,0.28);",
      "  font-size: 11.5px; color: #cbd5e1; line-height: 1.45; text-align: center;",
      "}",

      "body.light-mode .fbsp-hero {",
      "  background: radial-gradient(circle at 88% 18%, rgba(245,158,11,0.22), transparent 52%),",
      "              linear-gradient(135deg, #fffbeb 0%, #eef2ff 55%, #f8fafc 100%) !important;",
      "  border-color: #cbd5e1 !important;",
      "}",
      "body.light-mode .fbsp-hero-title { color: #0f172a !important; }",
      "body.light-mode .fbsp-hero-sub, body.light-mode .fbsp-ring-lbl { color: #475569 !important; }",
      "body.light-mode .fbsp-badge { color: #92400e !important; background: #fef3c7 !important; }",
      "body.light-mode .fbsp-ring-num { color: #b45309 !important; }",
      "body.light-mode .fbsp-resume { background: linear-gradient(135deg, #fffbeb, #ffffff) !important; border-color: #f59e0b !important; }",
      "body.light-mode .fbsp-res-kicker { color: #b45309 !important; }",
      "body.light-mode .fbsp-res-title, body.light-mode .fbsp-title, body.light-mode .fbsp-qbtn-t { color: #0f172a !important; }",
      "body.light-mode .fbsp-card { box-shadow: 0 6px 18px rgba(15,23,42,0.08) !important; }",
      "body.light-mode .fbsp-sub, body.light-mode .fbsp-qbtn-s, body.light-mode .fbsp-quote { color: #475569 !important; }",
      "body.light-mode .fbsp-ico-box, body.light-mode .fbsp-tag { background: rgba(255,255,255,0.88) !important; }",
      "body.light-mode .fbsp-prog-track { background: rgba(15,23,42,0.12) !important; }",
      "body.light-mode .fbsp-quote { background: #f8fafc !important; border-color: #cbd5e1 !important; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function getSubjectsForClass(cls) {
    return cls === "10th" ? DEFAULT_10_SUBS : DEFAULT_12_SUBS;
  }

  function openSubject(sub) {
    saveLastStudy(sub.key, sub.title + " (" + sub.hi + ")", sub.icon);
    if (typeof window.openChapters === "function") {
      window.openChapters(sub.key);
    }
  }

  function renderStudySanctuary() {
    if (isRendering) return;
    var screen = document.getElementById("studyScreen");
    if (!screen) return;
    isRendering = true;
    try {
      injectStyles();
      if (!screen.classList.contains("fb-study-pro")) {
        screen.classList.add("fb-study-pro");
      }

      var cls = getActiveClass();
      var subs = getSubjectsForClass(cls);
      var st = getStreakInfo();
      var goal = st.goalSeconds || 900;
      var sec = st.doneToday ? goal : (st.todayQuizSeconds || 0);
      var pct = Math.min(1, sec / goal);
      var r = 27;
      var circ = 2 * Math.PI * r;
      var dashOff = circ * (1 - pct);

      var quote = QUOTES[new Date().getDate() % QUOTES.length];
      var last = getLastStudy();
      var validLast = last && subs.some(function (s) { return s.key === last.key; }) ? last : null;

      var wrap = document.getElementById("fbStudyProRoot");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "fbStudyProRoot";
        screen.insertBefore(wrap, screen.firstChild);
      }

      var oldList = screen.querySelector(".study-card-list");
      if (oldList && oldList.style.display !== "none") {
        oldList.style.display = "none";
      }

      var resumeHtml = validLast
        ? '<button type="button" class="fbsp-resume" id="fbspResumeBtn">' +
            '<div class="fbsp-res-left">' +
              '<div class="fbsp-res-ico">' + validLast.icon + '</div>' +
              '<div style="min-width:0;">' +
                '<div class="fbsp-res-kicker">🔥 जहाँ छोड़ा था वहीं से</div>' +
                '<div class="fbsp-res-title">' + validLast.title + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="fbsp-res-go">जारी रखें →</span>' +
          '</button>'
        : "";

      var cardsHtml = '<div class="fbsp-grid">';
      subs.forEach(function (s) {
        var meta = getSubjectMeta(s.key);
        var th = meta.theme;
        var progText = meta.hits > 0 ? (meta.pct + "% Active") : "Start Now";
        cardsHtml +=
          '<button type="button" class="fbsp-card" data-sub-key="' + s.key + '" ' +
            'style="--fbsp-color:' + th.color + ';--fbsp-bg:' + th.bg + ';--fbsp-border:' + th.border + ';">' +
            '<div class="fbsp-card-top">' +
              '<div class="fbsp-ico-box">' + s.icon + '</div>' +
              '<span class="fbsp-tag">' + meta.chCount + ' Ch</span>' +
            '</div>' +
            '<div style="width:100%;">' +
              '<div class="fbsp-title">' + s.title + '</div>' +
              '<div class="fbsp-sub">' + s.hi + ' • ' + meta.qLabel + '</div>' +
              '<div class="fbsp-prog-row"><span>' + progText + '</span><span>→</span></div>' +
              '<div class="fbsp-prog-track"><div class="fbsp-prog-fill" style="width:' + Math.max(meta.pct, 0) + '%;"></div></div>' +
            '</div>' +
          '</button>';
      });
      cardsHtml += '</div>';

      wrap.innerHTML =
        '<div class="fbsp-hero">' +
          '<div class="fbsp-hero-left">' +
            '<div class="fbsp-badge">✨ ' + (cls === "10th" ? "Class 10th • BSEB" : "Class 12th Arts • BSEB") + '</div>' +
            '<h2 class="fbsp-hero-title">आपका स्टडी रूम तैयार है</h2>' +
            '<p class="fbsp-hero-sub">' + (st.doneToday ? "शाबाश! आज की स्ट्रीक पूरी हो चुकी है 🔥" : "आज की स्ट्रीक के लिए बस थोड़ा और ध्यान दें 💪") + '</p>' +
          '</div>' +
          '<div class="fbsp-ring-wrap" id="fbspStreakRingBtn" title="Daily Streak">' +
            '<svg width="68" height="68" viewBox="0 0 68 68">' +
              '<circle cx="34" cy="34" r="' + r + '" fill="rgba(15,23,42,0.55)" stroke="rgba(245,158,11,0.22)" stroke-width="6"></circle>' +
              '<circle id="fbspRingArc" cx="34" cy="34" r="' + r + '" fill="none" stroke="' + (st.doneToday ? "#ea580c" : "#f59e0b") + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + dashOff.toFixed(1) + '"></circle>' +
            '</svg>' +
            '<div class="fbsp-ring-center">' +
              '<div class="fbsp-ring-num">' + formatMMSS(sec) + '</div>' +
              '<div class="fbsp-ring-lbl">/ 15m 🔥</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        resumeHtml +
        '<div class="fbsp-sec-head">' +
          '<span class="fbsp-sec-lbl">📚 सभी विषय चुनें</span>' +
          '<span class="fbsp-sec-pill">Notes • Quiz • VVI</span>' +
        '</div>' +
        cardsHtml +
        '<div class="fbsp-quick-strip">' +
          '<button type="button" class="fbsp-qbtn reels" id="fbspReelsBtn">' +
            '<span class="fbsp-qbtn-ico">🎬</span>' +
            '<div><div class="fbsp-qbtn-t">Reels Quiz</div><div class="fbsp-qbtn-s">Swipe &amp; Learn</div></div>' +
          '</button>' +
          '<button type="button" class="fbsp-qbtn power" id="fbspPowerBtn">' +
            '<span class="fbsp-qbtn-ico">⚡</span>' +
            '<div><div class="fbsp-qbtn-t">Power Hub</div><div class="fbsp-qbtn-s">Flashcards • Fire</div></div>' +
          '</button>' +
        '</div>' +
        '<div class="fbsp-quote">' + quote + '</div>';

      var ringBtn = document.getElementById("fbspStreakRingBtn");
      if (ringBtn) {
        ringBtn.onclick = function () {
          if (typeof window.fbOpenStreakModal === "function") window.fbOpenStreakModal();
        };
      }
      var resBtn = document.getElementById("fbspResumeBtn");
      if (resBtn && validLast) {
        resBtn.onclick = function () {
          var found = subs.find(function (s) { return s.key === validLast.key; });
          if (found) openSubject(found);
        };
      }
      var cardBtns = wrap.querySelectorAll(".fbsp-card");
      cardBtns.forEach(function (btn) {
        btn.onclick = function () {
          var k = btn.getAttribute("data-sub-key");
          var found = subs.find(function (s) { return s.key === k; });
          if (found) openSubject(found);
        };
      });
      var reelsBtn = document.getElementById("fbspReelsBtn");
      if (reelsBtn) {
        reelsBtn.onclick = function () {
          if (typeof window.fbOpenReelsQuiz === "function") window.fbOpenReelsQuiz();
        };
      }
      var powerBtn = document.getElementById("fbspPowerBtn");
      if (powerBtn) {
        powerBtn.onclick = function () {
          if (typeof window.fbOpenPowerHub === "function") window.fbOpenPowerHub();
        };
      }
    } catch (err) {
      // Never block app UI
    } finally {
      isRendering = false;
    }
  }

  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    setTimeout(function () {
      renderScheduled = false;
      renderStudySanctuary();
    }, 30);
  }

  function hookTabAndObservers() {
    var screen = document.getElementById("studyScreen");
    if (!screen) return;

    lastHiddenState = screen.classList.contains("hidden");

    if (!observer) {
      observer = new MutationObserver(function () {
        var nowHidden = screen.classList.contains("hidden");
        // Strictly trigger ONLY on real hidden -> visible transitions!
        if (lastHiddenState && !nowHidden) {
          lastHiddenState = false;
          scheduleRender();
        } else if (!lastHiddenState && nowHidden) {
          lastHiddenState = true;
        }
      });
      observer.observe(screen, { attributes: true, attributeFilter: ["class"] });
    }

    // Lightweight live update of the SVG ring numbers only
    setInterval(function () {
      if (!screen.classList.contains("hidden")) {
        var ringNum = screen.querySelector(".fbsp-ring-num");
        if (ringNum) {
          var st = getStreakInfo();
          var goal = st.goalSeconds || 900;
          var sec = st.doneToday ? goal : (st.todayQuizSeconds || 0);
          ringNum.textContent = formatMMSS(sec);
          var arc = document.getElementById("fbspRingArc");
          if (arc) {
            var circ = 2 * Math.PI * 27;
            var pct = Math.min(1, sec / goal);
            arc.setAttribute("stroke-dashoffset", (circ * (1 - pct)).toFixed(1));
          }
        }
      }
    }, 3000);

    // Refresh when user switches Class 10th <-> 12th
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#classSwitchBtn, .class-opt")) {
        setTimeout(function () {
          if (!screen.classList.contains("hidden")) scheduleRender();
        }, 180);
      }
    }, true);
  }

  function init() {
    renderStudySanctuary();
    hookTabAndObservers();
    window.fbRefreshStudyPro = scheduleRender;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
