/* Focus Board — Reels Quiz: Instagram Reels-Style 1-Sawal Vertical Swipe Feed (reels_quiz.js v2)
 * - Class-isolated (10th / 12th Arts) using existing window.allQuestions / allQuestions
 * - Smooth CSS scroll-snap vertical cards, infinite batch loading
 * - Subject filters + Saved/Bookmarked filter
 * - Auto-shuffles A/B/C/D options per question so answers aren't stuck on "A"
 * - Instant feedback + Combo Streak XP (+2 / +4 / +6 / +10 XP)
 * - One-tap AI Guru explain, Bookmark/Save, and Share actions
 */
(function () {
  "use strict";

  var SAVED_KEY = "fb_reels_saved_v1";
  var TODAY_KEY = "fb_reels_today_v1";
  var CLASSES_10 = ["10_Science", "10_SocialScience", "10_Maths", "10_Hindi", "10_English", "10_Sanskrit"];
  var CLASSES_12 = ["History", "Geography", "Political Science", "Hindi", "English", "Home Science"];
  var BATCH_SIZE = 15;
  var GRADIENTS = [
    "linear-gradient(165deg, #0b1224 0%, #172042 52%, #0f172a 100%)",
    "linear-gradient(165deg, #111027 0%, #241645 55%, #0c1222 100%)",
    "linear-gradient(165deg, #081c24 0%, #0f2f3f 55%, #0b1220 100%)",
    "linear-gradient(165deg, #131b2c 0%, #1f2a44 55%, #0b1120 100%)",
    "linear-gradient(165deg, #1b1628 0%, #2d1b3d 52%, #0d1221 100%)"
  ];

  var currentFilter = "ALL";
  var activePool = [];
  var cursor = 0;
  var combo = 0;
  var isAppending = false;
  var answeredMap = {};
  var savedScrollTop = 0;

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function getActiveClassNum() {
    try {
      var sel = String(localStorage.getItem("fb_selected_class") || window.fbSelectedClass || "");
      if (/10/.test(sel)) return 10;
      var p = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (p && p.cls && /10/.test(String(p.cls))) return 10;
    } catch (e) {}
    return 12;
  }

  function getAiGuruLogoSrc() {
    var img = document.querySelector("#aiGuruFloat img, .aig-avatar-wrap img, .aig-think-avatar-pic img");
    return img && img.src ? img.src : "";
  }
  function aiGuruIconHtml(sizePx) {
    var src = getAiGuruLogoSrc();
    if (src) {
      return '<img src="' + src + '" alt="AI Guru" class="fb-ai-logo-img" style="width:' + sizePx + 'px;height:' + sizePx + 'px;border-radius:50%;object-fit:cover;display:block;pointer-events:none;" />';
    }
    return '<span class="fb-ai-logo-slot" data-size="' + sizePx + '" style="width:' + sizePx + 'px;height:' + sizePx + 'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;">AI</span>';
  }
  function hydrateAiGuruIcons(root) {
    var src = getAiGuruLogoSrc();
    if (!src) return;
    (root || document).querySelectorAll(".fb-ai-logo-slot").forEach(function (el) {
      var sz = el.getAttribute("data-size") || "38";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "AI Guru";
      img.className = "fb-ai-logo-img";
      img.style.cssText = "width:" + sz + "px;height:" + sz + "px;border-radius:50%;object-fit:cover;display:block;pointer-events:none;";
      el.parentNode.replaceChild(img, el);
    });
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadSavedList() {
    try {
      var arr = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveSavedList(arr) {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(arr.slice(0, 200)));
    } catch (e) {}
  }

  function isQuestionSaved(qText) {
    var k = String(qText || "").trim();
    return loadSavedList().some(function (it) { return it && it.q === k; });
  }

  function toggleSaveQuestion(item) {
    var list = loadSavedList();
    var k = String(item.q || "").trim();
    var idx = list.findIndex(function (it) { return it && it.q === k; });
    if (idx !== -1) {
      list.splice(idx, 1);
      saveSavedList(list);
      return false;
    }
    list.unshift({
      subject: item.subject,
      chapter: item.chapter,
      q: item.q,
      options: item.options,
      answer: item.answer
    });
    saveSavedList(list);
    return true;
  }

  function getTodayCount() {
    try {
      var d = JSON.parse(localStorage.getItem(TODAY_KEY) || "{}");
      if (d && d.date === todayStr()) return parseInt(d.count, 10) || 0;
    } catch (e) {}
    return 0;
  }

  function incTodayCount() {
    var n = getTodayCount() + 1;
    try {
      localStorage.setItem(TODAY_KEY, JSON.stringify({ date: todayStr(), count: n }));
    } catch (e) {}
    return n;
  }

  function addXpSafe(delta) {
    if (!delta || delta <= 0) return;
    var cur = 0;
    try { cur = Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0); } catch (e) {}
    var next = cur + delta;
    try { localStorage.setItem("studentXP", String(next)); } catch (e) {}
    try {
      if (typeof window.syncUserXP === "function") window.syncUserXP(next);
      if (typeof window.fbSyncHomeXP === "function") window.fbSyncHomeXP();
    } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shuffleQuestionOptions(q) {
    if (!q || !Array.isArray(q.options) || q.options.length < 2) return q;
    var correctIdx = typeof q.answer === "number" ? q.answer : (parseInt(q.answer, 10) || 0);
    if (correctIdx < 0 || correctIdx >= q.options.length) correctIdx = 0;
    var opts = q.options.map(function (text, idx) {
      return { text: String(text), isCorrect: idx === correctIdx };
    });
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = opts[i];
      opts[i] = opts[j];
      opts[j] = tmp;
    }
    return {
      subject: q.subject,
      chapter: q.chapter,
      q: String(q.q),
      options: opts.map(function (o) { return o.text; }),
      answer: opts.findIndex(function (o) { return o.isCorrect; })
    };
  }

  function getAllClassSubjects() {
    var cls = getActiveClassNum();
    var preferred = cls === 10 ? CLASSES_10 : CLASSES_12;
    var allQ = (typeof allQuestions !== "undefined" && allQuestions) ? allQuestions : (window.allQuestions || {});
    var avail = [];
    for (var i = 0; i < preferred.length; i++) {
      var sub = preferred[i];
      if (allQ[sub] && typeof allQ[sub] === "object") {
        var hasAny = Object.keys(allQ[sub]).some(function (ch) {
          return Array.isArray(allQ[sub][ch]) && allQ[sub][ch].length > 0;
        });
        if (hasAny) avail.push({ raw: sub, label: sub.replace(/^10_/, "") });
      }
    }
    if (!avail.length) {
      Object.keys(allQ).forEach(function (sub) {
        if (allQ[sub] && typeof allQ[sub] === "object") {
          avail.push({ raw: sub, label: sub.replace(/^10_/, "") });
        }
      });
    }
    return avail;
  }

  function buildPool(filterVal) {
    if (filterVal === "SAVED") {
      return loadSavedList().map(shuffleQuestionOptions);
    }
    var allQ = (typeof allQuestions !== "undefined" && allQuestions) ? allQuestions : (window.allQuestions || {});
    var subs = getAllClassSubjects();
    if (filterVal && filterVal !== "ALL") {
      subs = subs.filter(function (s) { return s.raw === filterVal || s.label === filterVal; });
    }
    var pool = [];
    var seen = {};
    subs.forEach(function (subObj) {
      var chapters = allQ[subObj.raw];
      if (!chapters || typeof chapters !== "object") return;
      Object.keys(chapters).forEach(function (ch) {
        var arr = chapters[ch];
        if (!Array.isArray(arr)) return;
        arr.forEach(function (q) {
          if (!q || !q.q || !Array.isArray(q.options) || q.options.length < 2) return;
          var key = String(q.q).trim().toLowerCase();
          if (seen[key]) return;
          seen[key] = true;
          pool.push(shuffleQuestionOptions({
            subject: subObj.label,
            chapter: ch,
            q: String(q.q),
            options: q.options.slice(0, 4).map(String),
            answer: typeof q.answer === "number" ? q.answer : (parseInt(q.answer, 10) || 0)
          }));
        });
      });
    });
    return shuffle(pool);
  }

  function injectStyles() {
    if (document.getElementById("fbReelsQuizCss")) return;
    var st = document.createElement("style");
    st.id = "fbReelsQuizCss";
    st.textContent = [
      "body.fb-reels-open { overflow: hidden !important; }",
      "body.fb-reels-open #aiGuruFloat, body.fb-reels-open #fbPowerFloatBtn, body.fb-reels-open #fbPowerSweepBar { display: none !important; }",
      "#fbReelsOverlay {",
      "  position: fixed; inset: 0; z-index: 98500;",
      "  background: #070b14; display: flex; flex-direction: column;",
      "  height: 100vh; height: 100dvh; width: 100%; overflow: hidden;",
      "}",
      "#fbReelsOverlay.hidden { display: none !important; }",
      ".fb-rq-topbar {",
      "  position: absolute; top: 0; left: 0; right: 0; z-index: 20;",
      "  padding: 10px 12px 8px 12px;",
      "  background: linear-gradient(180deg, rgba(7,11,20,0.92) 0%, rgba(7,11,20,0.55) 75%, transparent 100%);",
      "  display: flex; flex-direction: column; gap: 8px;",
      "}",
      ".fb-rq-toprow {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px;",
      "}",
      ".fb-rq-brand {",
      "  display: flex; align-items: center; gap: 8px; color: #f8fafc; font-weight: 800; font-size: 16px;",
      "}",
      ".fb-rq-badge-new {",
      "  font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 99px;",
      "  background: linear-gradient(135deg, #a855f7, #ec4899); color: #fff; letter-spacing: 0.4px;",
      "}",
      ".fb-rq-top-right { display: flex; align-items: center; gap: 8px; }",
      ".fb-rq-stats {",
      "  font-size: 11.5px; font-weight: 700; color: #fde68a;",
      "  background: rgba(15,23,42,0.85); border: 1px solid rgba(251,191,36,0.35);",
      "  padding: 5px 10px; border-radius: 99px; white-space: nowrap;",
      "}",
      ".fb-rq-close {",
      "  width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(148,163,184,0.3);",
      "  background: rgba(15,23,42,0.85); color: #f8fafc; font-size: 20px; line-height: 1;",
      "  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;",
      "}",
      ".fb-rq-filters {",
      "  display: flex; gap: 7px; overflow-x: auto; padding-bottom: 2px;",
      "  scrollbar-width: none; -webkit-overflow-scrolling: touch;",
      "}",
      ".fb-rq-filters::-webkit-scrollbar { display: none; }",
      ".fb-rq-pill {",
      "  flex-shrink: 0; border-radius: 99px; padding: 5px 12px; font-size: 11.5px; font-weight: 700;",
      "  border: 1px solid rgba(148,163,184,0.28); background: rgba(15,23,42,0.75); color: #cbd5e1;",
      "  cursor: pointer; white-space: nowrap; transition: all 0.15s;",
      "}",
      ".fb-rq-pill.active {",
      "  background: linear-gradient(135deg, #7c3aed, #db2777); border-color: rgba(244,114,182,0.7); color: #fff;",
      "  box-shadow: 0 3px 12px rgba(168,85,247,0.4);",
      "}",
      "#fbReelsFeed {",
      "  flex: 1 1 auto; width: 100%; height: 100%;",
      "  overflow-y: scroll; scroll-snap-type: y mandatory; -webkit-overflow-scrolling: touch;",
      "  overscroll-behavior-y: contain; scrollbar-width: none;",
      "}",
      "#fbReelsFeed::-webkit-scrollbar { display: none; }",
      ".fb-rq-card {",
      "  position: relative; width: 100%; height: 100vh; height: 100dvh;",
      "  scroll-snap-align: start; scroll-snap-stop: always;",
      "  display: flex; flex-direction: column; justify-content: center;",
      "  padding: 104px 66px 76px 18px; box-sizing: border-box; overflow: hidden;",
      "}",
      ".fb-rq-meta {",
      "  display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 14px;",
      "}",
      ".fb-rq-tag {",
      "  font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 99px;",
      "  background: rgba(56,189,248,0.16); border: 1px solid rgba(56,189,248,0.4); color: #bae6fd;",
      "  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;",
      "}",
      ".fb-rq-vvi {",
      "  font-size: 10.5px; font-weight: 800; padding: 4px 8px; border-radius: 99px;",
      "  background: rgba(251,191,36,0.18); border: 1px solid rgba(251,191,36,0.5); color: #fde68a;",
      "}",
      ".fb-rq-qnum { font-size: 11px; color: #94a3b8; font-weight: 700; }",
      ".fb-rq-qtext {",
      "  font-size: 19.5px; line-height: 1.48; font-weight: 800; color: #f8fafc;",
      "  margin-bottom: 20px; text-shadow: 0 2px 10px rgba(0,0,0,0.35);",
      "}",
      ".fb-rq-opts { display: flex; flex-direction: column; gap: 11px; width: 100%; }",
      ".fb-rq-opt {",
      "  width: 100%; text-align: left; display: flex; align-items: center; gap: 11px;",
      "  padding: 13px 14px; border-radius: 15px;",
      "  background: rgba(15,23,42,0.72); border: 1.5px solid rgba(148,163,184,0.28);",
      "  color: #e2e8f0; font-size: 14.5px; font-weight: 600; line-height: 1.35;",
      "  cursor: pointer; transition: transform 0.12s, border-color 0.18s, background 0.18s;",
      "}",
      ".fb-rq-opt:active { transform: scale(0.975); }",
      ".fb-rq-opt-ltr {",
      "  width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;",
      "  display: inline-flex; align-items: center; justify-content: center;",
      "  font-size: 12px; font-weight: 800; background: rgba(148,163,184,0.18); color: #f8fafc;",
      "}",
      ".fb-rq-opt.correct {",
      "  background: rgba(22,163,74,0.28) !important; border-color: #4ade80 !important; color: #f0fdf4 !important;",
      "  box-shadow: 0 0 18px rgba(34,197,94,0.32);",
      "}",
      ".fb-rq-opt.correct .fb-rq-opt-ltr { background: #22c55e; color: #052e16; }",
      ".fb-rq-opt.wrong {",
      "  background: rgba(220,38,38,0.28) !important; border-color: #f87171 !important; color: #fef2f2 !important;",
      "}",
      ".fb-rq-opt.wrong .fb-rq-opt-ltr { background: #ef4444; color: #fff; }",
      ".fb-rq-opt.dim { opacity: 0.55; }",
      ".fb-rq-feedback {",
      "  margin-top: 14px; min-height: 22px; font-size: 13px; font-weight: 800; color: #94a3b8;",
      "}",
      ".fb-rq-feedback.ok { color: #4ade80; }",
      ".fb-rq-feedback.bad { color: #fca5a5; }",
      ".fb-rq-rail {",
      "  position: absolute; right: 10px; bottom: 88px; z-index: 10;",
      "  display: flex; flex-direction: column; align-items: center; gap: 16px;",
      "}",
      ".fb-rq-rail-btn {",
      "  display: flex; flex-direction: column; align-items: center; gap: 3px;",
      "  background: transparent; border: none; color: #e2e8f0; cursor: pointer; padding: 0;",
      "}",
      ".fb-rq-rail-ico {",
      "  width: 44px; height: 44px; border-radius: 50%;",
      "  display: flex; align-items: center; justify-content: center; font-size: 20px;",
      "  background: rgba(15,23,42,0.78); border: 1px solid rgba(148,163,184,0.3);",
      "  box-shadow: 0 4px 14px rgba(0,0,0,0.35); transition: transform 0.14s;",
      "}",
      ".fb-rq-rail-btn:active .fb-rq-rail-ico { transform: scale(0.88); }",
      ".fb-rq-rail-btn.saved .fb-rq-rail-ico { background: rgba(245,158,11,0.28); border-color: #fbbf24; }",
      ".fb-rq-rail-lbl { font-size: 10px; font-weight: 700; color: #cbd5e1; }",
      ".fb-rq-swipe-hint {",
      "  position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%);",
      "  font-size: 11.5px; font-weight: 700; color: rgba(226,232,240,0.72);",
      "  display: flex; align-items: center; gap: 5px; pointer-events: none;",
      "  animation: fbRqBounce 1.8s ease-in-out infinite;",
      "}",
      "@keyframes fbRqBounce {",
      "  0%, 100% { transform: translate(-50%, 0); opacity: 0.72; }",
      "  50% { transform: translate(-50%, -6px); opacity: 1; }",
      "}",
      ".fb-rq-xp-pop {",
      "  position: fixed; left: 50%; top: 18%; transform: translate(-50%, 0); z-index: 99999;",
      "  padding: 7px 15px; border-radius: 99px; font-size: 14px; font-weight: 900;",
      "  background: linear-gradient(135deg, #22c55e, #10b981); color: #052e16;",
      "  box-shadow: 0 8px 24px rgba(34,197,94,0.45); pointer-events: none;",
      "  animation: fbRqPop 1s ease forwards;",
      "}",
      "@keyframes fbRqPop {",
      "  0% { opacity: 0; transform: translate(-50%, 12px) scale(0.8); }",
      "  25% { opacity: 1; transform: translate(-50%, 0) scale(1.06); }",
      "  100% { opacity: 0; transform: translate(-50%, -34px) scale(0.96); }",
      "}",
      ".fb-rq-empty {",
      "  height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center;",
      "  padding: 32px; text-align: center; color: #cbd5e1; gap: 10px;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function showXpPop(text) {
    var el = document.createElement("div");
    el.className = "fb-rq-xp-pop";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 1050);
  }

  function updateStatsPill() {
    var el = document.getElementById("fbRqStats");
    if (!el) return;
    el.textContent = "आज: " + getTodayCount() + " • 🔥 " + combo + "x";
  }

  function askAiForReelQuestion(item) {
    var feed = document.getElementById("fbReelsFeed");
    savedScrollTop = feed ? feed.scrollTop : 0;
    window.fbReturnToReelsAfterAi = true;
    var ov = document.getElementById("fbReelsOverlay");
    if (ov) ov.classList.add("hidden");
    document.body.classList.remove("fb-reels-open");
    if (typeof window.switchBottomTab === "function") window.switchBottomTab("ai");
    setTimeout(function () {
      var optsText = item.options.map(function (o, i) {
        return ["A", "B", "C", "D"][i] + ") " + o;
      }).join(" | ");
      var prompt = "इस बिहार बोर्ड सवाल को आसान हिंदी में समझाइए:\n" + item.q + "\nऑप्शन: " + optsText + "\nसही उत्तर: " + (item.options[item.answer] || "");
      if (typeof window.askQuickGuru === "function") {
        window.askQuickGuru(prompt);
      } else {
        var inp = document.getElementById("aiGuruInput");
        if (inp) inp.value = prompt;
      }
    }, 180);
  }

  function shareReelQuestion(item) {
    var txt = "📚 Focus Board Quiz (" + item.subject + ")\n\n" + item.q + "\n" +
      item.options.map(function (o, i) { return ["A", "B", "C", "D"][i] + ") " + o; }).join("\n") +
      "\n\nसही उत्तर जानने के लिए Focus Board ऐप देखें!";
    if (navigator.share) {
      navigator.share({ title: "Focus Board Reels Quiz", text: txt }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { showXpPop("📋 कॉपी हो गया!"); }).catch(function () {});
    }
  }

  function makeCard(item, idx) {
    var card = document.createElement("div");
    card.className = "fb-rq-card";
    card.style.background = GRADIENTS[idx % GRADIENTS.length];
    var qKey = item.q + "::" + idx;
    var saved = isQuestionSaved(item.q);

    var optsHtml = item.options.map(function (o, i) {
      return '<button type="button" class="fb-rq-opt" data-idx="' + i + '">' +
        '<span class="fb-rq-opt-ltr">' + ["A", "B", "C", "D"][i] + '</span>' +
        '<span>' + esc(o) + '</span>' +
      '</button>';
    }).join("");

    card.innerHTML =
      '<div class="fb-rq-meta">' +
        '<span class="fb-rq-tag">' + esc(item.subject) + ' • ' + esc(item.chapter) + '</span>' +
        '<span class="fb-rq-vvi">VVI</span>' +
        '<span class="fb-rq-qnum">#' + (idx + 1) + '</span>' +
      '</div>' +
      '<div class="fb-rq-qtext">' + esc(item.q) + '</div>' +
      '<div class="fb-rq-opts">' + optsHtml + '</div>' +
      '<div class="fb-rq-feedback">सही विकल्प चुनें</div>' +
      '<div class="fb-rq-rail">' +
        '<button type="button" class="fb-rq-rail-btn' + (saved ? ' saved' : '') + '" data-act="save">' +
          '<span class="fb-rq-rail-ico">' + (saved ? '⭐' : '☆') + '</span>' +
          '<span class="fb-rq-rail-lbl">Save</span>' +
        '</button>' +
        '<button type="button" class="fb-rq-rail-btn" data-act="ai">' +
          '<span class="fb-rq-rail-ico" style="padding:0;overflow:hidden;">' + aiGuruIconHtml(42) + '</span>' +
          '<span class="fb-rq-rail-lbl">AI से समझें</span>' +
        '</button>' +
        '<button type="button" class="fb-rq-rail-btn" data-act="share">' +
          '<span class="fb-rq-rail-ico">📤</span>' +
          '<span class="fb-rq-rail-lbl">Share</span>' +
        '</button>' +
      '</div>' +
      '<div class="fb-rq-swipe-hint">↑ अगला सवाल स्वाइप करें</div>';

    var fbEl = card.querySelector(".fb-rq-feedback");
    var optBtns = card.querySelectorAll(".fb-rq-opt");
    optBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (answeredMap[qKey]) return;
        answeredMap[qKey] = true;
        var chosen = parseInt(btn.getAttribute("data-idx"), 10);
        var correct = item.answer;
        incTodayCount();
        optBtns.forEach(function (b, bi) {
          if (bi === correct) b.classList.add("correct");
          else if (bi === chosen) b.classList.add("wrong");
          else b.classList.add("dim");
        });
        if (chosen === correct) {
          combo += 1;
          var xp = combo >= 10 ? 10 : (combo >= 5 ? 6 : (combo >= 3 ? 4 : 2));
          addXpSafe(xp);
          if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {}
          fbEl.className = "fb-rq-feedback ok";
          fbEl.textContent = "✅ बिल्कुल सही! +" + xp + " XP • " + (combo >= 3 ? "🔥 " + combo + "x Combo!" : "ऊपर स्वाइप करें");
          showXpPop("+" + xp + " XP" + (combo >= 3 ? " • 🔥" + combo + "x" : ""));
        } else {
          combo = 0;
          if (navigator.vibrate) try { navigator.vibrate([40, 30, 40]); } catch (e) {}
          fbEl.className = "fb-rq-feedback bad";
          fbEl.textContent = "❌ गलत — सही उत्तर: " + (item.options[correct] || "");
        }
        updateStatsPill();
      });
    });

    var saveBtn = card.querySelector('[data-act="save"]');
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        var nowSaved = toggleSaveQuestion(item);
        saveBtn.classList.toggle("saved", nowSaved);
        var ico = saveBtn.querySelector(".fb-rq-rail-ico");
        if (ico) ico.textContent = nowSaved ? "⭐" : "☆";
        showXpPop(nowSaved ? "⭐ सेव हो गया" : "हटा दिया गया");
      });
    }
    var aiBtn = card.querySelector('[data-act="ai"]');
    if (aiBtn) aiBtn.addEventListener("click", function () { askAiForReelQuestion(item); });
    var shBtn = card.querySelector('[data-act="share"]');
    if (shBtn) shBtn.addEventListener("click", function () { shareReelQuestion(item); });

    hydrateAiGuruIcons(card);
    return card;
  }

  function appendNextBatch() {
    var feed = document.getElementById("fbReelsFeed");
    if (!feed || isAppending) return;
    isAppending = true;
    if (!activePool.length) {
      isAppending = false;
      return;
    }
    var end = Math.min(cursor + BATCH_SIZE, activePool.length);
    for (var i = cursor; i < end; i++) {
      feed.appendChild(makeCard(activePool[i], i));
    }
    cursor = end;
    if (cursor >= activePool.length && currentFilter !== "SAVED" && activePool.length > 0) {
      activePool = activePool.concat(shuffle(activePool));
    }
    isAppending = false;
  }

  function renderFilters() {
    var row = document.getElementById("fbRqFilters");
    if (!row) return;
    var subs = getAllClassSubjects();
    var html = '<button type="button" class="fb-rq-pill' + (currentFilter === "ALL" ? " active" : "") + '" data-flt="ALL">All Mix</button>';
    subs.forEach(function (s) {
      html += '<button type="button" class="fb-rq-pill' + (currentFilter === s.raw ? " active" : "") + '" data-flt="' + esc(s.raw) + '">' + esc(s.label) + '</button>';
    });
    html += '<button type="button" class="fb-rq-pill' + (currentFilter === "SAVED" ? " active" : "") + '" data-flt="SAVED">⭐ Saved</button>';
    row.innerHTML = html;
    row.querySelectorAll(".fb-rq-pill").forEach(function (b) {
      b.addEventListener("click", function () {
        currentFilter = b.getAttribute("data-flt") || "ALL";
        startFeed();
      });
    });
  }

  function startFeed() {
    renderFilters();
    updateStatsPill();
    var feed = document.getElementById("fbReelsFeed");
    if (!feed) return;
    feed.innerHTML = "";
    feed.scrollTop = 0;
    answeredMap = {};
    cursor = 0;
    activePool = buildPool(currentFilter);

    if (!activePool.length) {
      feed.innerHTML = currentFilter === "SAVED"
        ? '<div class="fb-rq-empty"><div style="font-size:40px;">⭐</div><div style="font-size:16px;font-weight:800;color:#f8fafc;">अभी कोई सवाल सेव नहीं है</div><div style="font-size:13px;">सवाल पर दाईं तरफ़ ☆ Save दबाकर बाद में पढ़ने के लिए जमा करें।</div></div>'
        : '<div class="fb-rq-empty"><div style="font-size:40px;">📚</div><div style="font-size:16px;font-weight:800;color:#f8fafc;">सवाल लोड हो रहे हैं</div><div style="font-size:13px;">कृपया थोड़ी देर में दोबारा खोलें या All Mix चुनें।</div></div>';
      return;
    }
    appendNextBatch();
  }

  function ensureOverlay() {
    injectStyles();
    var ov = document.getElementById("fbReelsOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "fbReelsOverlay";
    ov.className = "hidden";
    ov.innerHTML =
      '<div class="fb-rq-topbar">' +
        '<div class="fb-rq-toprow">' +
          '<div class="fb-rq-brand"><span>▶ Reels Quiz</span><span class="fb-rq-badge-new">NEW</span></div>' +
          '<div class="fb-rq-top-right">' +
            '<span id="fbRqStats" class="fb-rq-stats">आज: 0 • 🔥 0x</span>' +
            '<button type="button" class="fb-rq-close" id="fbRqCloseBtn" aria-label="Close">×</button>' +
          '</div>' +
        '</div>' +
        '<div id="fbRqFilters" class="fb-rq-filters"></div>' +
      '</div>' +
      '<div id="fbReelsFeed"></div>';
    document.body.appendChild(ov);

    document.getElementById("fbRqCloseBtn").addEventListener("click", closeReelsQuiz);
    var feed = document.getElementById("fbReelsFeed");
    feed.addEventListener("scroll", function () {
      if (feed.scrollTop + feed.clientHeight >= feed.scrollHeight - (feed.clientHeight * 3)) {
        appendNextBatch();
      }
    }, { passive: true });
    return ov;
  }

  function openReelsQuiz() {
    var ov = ensureOverlay();
    ov.classList.remove("hidden");
    document.body.classList.add("fb-reels-open");
    startFeed();
  }

  function closeReelsQuiz() {
    window.fbReturnToReelsAfterAi = false;
    var ov = document.getElementById("fbReelsOverlay");
    if (ov) ov.classList.add("hidden");
    document.body.classList.remove("fb-reels-open");
  }

  function resumeReelsQuiz() {
    var ov = ensureOverlay();
    var feed = document.getElementById("fbReelsFeed");
    if (!feed || !feed.children.length) {
      openReelsQuiz();
      return;
    }
    ov.classList.remove("hidden");
    document.body.classList.add("fb-reels-open");
    var restore = function () {
      if (!feed) return;
      var prevB = feed.style.scrollBehavior;
      feed.style.scrollBehavior = "auto";
      feed.scrollTop = savedScrollTop;
      feed.style.scrollBehavior = prevB || "";
    };
    restore();
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(function () {
        restore();
        requestAnimationFrame(restore);
      });
    }
    setTimeout(restore, 60);
    setTimeout(restore, 180);
  }

  window.fbOpenReelsQuiz = openReelsQuiz;
  window.fbCloseReelsQuiz = closeReelsQuiz;
  window.fbResumeReelsQuiz = resumeReelsQuiz;
})();
