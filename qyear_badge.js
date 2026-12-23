/* Focus Board — Question Year / PYQ Badge Module (qyear_badge.js v1)
 * Automatically displays asked BSEB years (e.g. "📅 2018, 2021, 2023, 2025")
 * right beside Question Number [1], Marks & Type badges in:
 *   1) Exam / Quiz screen (.exam-q-meta)
 *   2) Solution Review screen (.fb-sol-meta-row)
 * Zero modifications required to script.js or result.js.
 */
(function () {
  "use strict";
  if (window.__fbQYearBadgeLoaded) return;
  window.__fbQYearBadgeLoaded = true;

  var qYearMap = null;
  var lastMapSize = 0;

  function normText(s) {
    return String(s || "")
      .replace(/^\d+\s*[\.\)]\s*/, "")
      .replace(/[\s\u00a0]+/g, " ")
      .replace(/[?।.!:,;'"“”‘’\-–—()]/g, "")
      .trim()
      .toLowerCase();
  }

  function buildYearMap(force) {
    if (typeof allQuestions === "undefined" || !allQuestions) return qYearMap || {};
    var curCount = 0;
    try {
      var subs = Object.keys(allQuestions);
      for (var i = 0; i < subs.length; i++) {
        var chObj = allQuestions[subs[i]];
        if (!chObj || typeof chObj !== "object") continue;
        var chs = Object.keys(chObj);
        for (var j = 0; j < chs.length; j++) {
          var arr = chObj[chs[j]];
          if (Array.isArray(arr)) curCount += arr.length;
        }
      }
    } catch (e) {}

    if (!force && qYearMap && curCount === lastMapSize) return qYearMap;

    var map = Object.create(null);
    try {
      var subjects = Object.keys(allQuestions);
      for (var s = 0; s < subjects.length; s++) {
        var chapMap = allQuestions[subjects[s]];
        if (!chapMap || typeof chapMap !== "object") continue;
        var chapKeys = Object.keys(chapMap);
        for (var c = 0; c < chapKeys.length; c++) {
          var list = chapMap[chapKeys[c]];
          if (!Array.isArray(list)) continue;
          for (var qIdx = 0; qIdx < list.length; qIdx++) {
            var item = list[qIdx];
            if (!item || !item.q) continue;
            var yr = item.year || item.years || item.pyq || "";
            if (!yr) continue;
            var label = Array.isArray(yr) ? yr.join(", ") : String(yr).trim();
            if (!label) continue;
            var key = normText(item.q);
            if (key) map[key] = label;
          }
        }
      }
    } catch (e) {}

    qYearMap = map;
    lastMapSize = curCount;
    return map;
  }

  function lookupYear(qText) {
    if (!qText) return "";
    var map = buildYearMap(false);
    var k = normText(qText);
    if (!k) return "";
    if (map[k]) return map[k];
    return "";
  }

  function isHighRepeat(yearLabel) {
    var nums = String(yearLabel).match(/20\d{2}/g);
    return nums && nums.length >= 2;
  }

  function injectStyles() {
    if (document.getElementById("fbQYearBadgeStyle")) return;
    var st = document.createElement("style");
    st.id = "fbQYearBadgeStyle";
    st.textContent = [
      ".exam-q-meta { flex-wrap: wrap !important; row-gap: 6px !important; }",
      ".fb-sol-meta-row { flex-wrap: wrap !important; row-gap: 6px !important; }",
      ".fb-qyear-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 4px;",
      "  padding: 4px 9px;",
      "  border-radius: 999px;",
      "  font-size: 11px;",
      "  font-weight: 700;",
      "  line-height: 1.2;",
      "  letter-spacing: 0.1px;",
      "  background: rgba(245, 158, 11, 0.16);",
      "  border: 1px solid rgba(251, 191, 36, 0.52);",
      "  color: #fde68a;",
      "  white-space: nowrap;",
      "  max-width: 100%;",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "}",
      ".fb-qyear-badge.fb-qyear-hot {",
      "  background: linear-gradient(90deg, rgba(245, 158, 11, 0.24), rgba(239, 68, 68, 0.20));",
      "  border-color: rgba(251, 191, 36, 0.78);",
      "  color: #fef08a;",
      "}",
      ".fb-qyear-badge.fb-qyear-vvi {",
      "  background: rgba(99, 102, 241, 0.18);",
      "  border-color: rgba(129, 140, 248, 0.55);",
      "  color: #c7d2fe;",
      "}",
      "body.light-mode .fb-qyear-badge, body.light-theme .fb-qyear-badge {",
      "  background: #fef3c7;",
      "  border-color: #f59e0b;",
      "  color: #92400e;",
      "}",
      "body.light-mode .fb-qyear-badge.fb-qyear-hot, body.light-theme .fb-qyear-badge.fb-qyear-hot {",
      "  background: #ffedd5;",
      "  border-color: #ea580c;",
      "  color: #9a3412;",
      "}",
      "body.light-mode .fb-qyear-badge.fb-qyear-vvi, body.light-theme .fb-qyear-badge.fb-qyear-vvi {",
      "  background: #e0e7ff;",
      "  border-color: #6366f1;",
      "  color: #3730a3;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function applyBadge(container, badgeId, qText) {
    if (!container) return;
    var existing = document.getElementById(badgeId);
    var yr = lookupYear(qText);
    if (!yr) {
      if (existing) existing.style.display = "none";
      return;
    }
    if (!existing) {
      existing = document.createElement("span");
      existing.id = badgeId;
      existing.className = "fb-qyear-badge";
      container.appendChild(existing);
    }
    var hot = isHighRepeat(yr);
    var isVvi = /VVI|NCERT|Model/i.test(yr) && !/20[12][0-6]/.test(yr);
    existing.className = "fb-qyear-badge" + (hot ? " fb-qyear-hot" : (isVvi ? " fb-qyear-vvi" : ""));
    existing.textContent = (hot ? "🔥 " : (isVvi ? "⭐ " : "📅 ")) + yr;
    existing.title = "BSEB परीक्षा वर्ष: " + yr;
    existing.style.display = "inline-flex";
  }

  function syncQuizBadge() {
    var qEl = document.getElementById("examQText");
    var metaEl = document.querySelector(".exam-q-meta");
    if (!qEl || !metaEl) return;
    applyBadge(metaEl, "fbQYearBadge", qEl.textContent || "");
  }

  function syncSolBadge() {
    var qEl = document.querySelector(".fb-sol-qtext");
    var metaEl = document.querySelector(".fb-sol-meta-row");
    if (!qEl || !metaEl) return;
    applyBadge(metaEl, "fbSolYearBadge", qEl.textContent || "");
  }

  function syncAll() {
    syncQuizBadge();
    syncSolBadge();
  }

  function init() {
    injectStyles();
    buildYearMap(true);
    syncAll();

    var timer = null;
    var schedule = function () {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        syncAll();
      }, 40);
    };

    try {
      var mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}

    window.fbRefreshQYearBadge = function () {
      buildYearMap(true);
      syncAll();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
