/* Focus Board — Careerwill-Style Doubt Forum UI (doubt_forum_ui.js v1)
 * - Adds "All Doubts" & "My Doubts" tabs cleanly above #doubtFeed
 * - Adds Class-specific Subject Filter Chips inside "All Doubts":
 *     • Class 12th Arts: History, Geography, Political Science, Hindi, English, Home Science (NO Maths)
 *     • Class 10th: Science, Social Science, Maths, Hindi, English, Sanskrit
 * - 100% preserves existing Firebase /doubts.json, Replies, Doubt Alerts, and Class 10/12 isolation.
 */
(function () {
  "use strict";

  if (window.__fbDoubtForumUILoaded) return;
  window.__fbDoubtForumUILoaded = true;

  var MINE_KEY = "focusBoardMyDoubts_v1";
  var activeTab = "all";       // "all" | "my"
  var activeSubject = "ALL";   // "ALL" | subject key
  var lastCls = "";
  var cachedEntries = [];      // [{ id, data, cls, subj, isMine }]
  var cacheTs = 0;

  var SUBJECTS_12 = [
    { key: "ALL", label: "सभी विषय" },
    { key: "History", label: "History" },
    { key: "Geography", label: "Geography" },
    { key: "Political Science", label: "Pol. Science" },
    { key: "Hindi", label: "Hindi" },
    { key: "English", label: "English" },
    { key: "Home Science", label: "Home Science" }
  ];

  var SUBJECTS_10 = [
    { key: "ALL", label: "सभी विषय" },
    { key: "10_Science", label: "Science" },
    { key: "10_SocialScience", label: "Social Science" },
    { key: "10_Maths", label: "Maths" },
    { key: "10_Hindi", label: "Hindi" },
    { key: "10_English", label: "English" },
    { key: "10_Sanskrit", label: "Sanskrit" }
  ];

  function getActiveClass() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        return window.fbGetActiveClassKey() === "10" ? "10th" : "12th Arts";
      }
    } catch (e) {}
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (p && p.cls && String(p.cls).toLowerCase().indexOf("10") !== -1) return "10th";
    } catch (e) {}
    return "12th Arts";
  }

  function getCurrentAuthorName() {
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var n = p && p.name ? String(p.name).trim() : "";
      if (n && n.toLowerCase() !== "guest student") return n;
    } catch (e) {}
    return "";
  }

  function getMyDoubtIds() {
    try {
      var raw = localStorage.getItem(MINE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) return arr.map(String);
    } catch (e) {}
    return [];
  }

  function rememberMyDoubtId(id) {
    if (!id) return;
    try {
      var ids = getMyDoubtIds();
      var sId = String(id);
      if (ids.indexOf(sId) === -1) {
        ids.push(sId);
        if (ids.length > 200) ids = ids.slice(-200);
        localStorage.setItem(MINE_KEY, JSON.stringify(ids));
      }
    } catch (e) {}
  }

  function getDoubtClass(item) {
    if (item && item.cls) {
      return String(item.cls).indexOf("10") !== -1 ? "10th" : "12th Arts";
    }
    var subj = item && item.subject ? String(item.subject) : "";
    return subj.indexOf("10_") === 0 ? "10th" : "12th Arts";
  }

  function normalizeSubjectKey(subj, cls) {
    var s = String(subj || "").trim();
    if (!s) return "";
    if (cls === "10th") {
      if (s === "Science") return "10_Science";
      if (s === "Social Science" || s === "SocialScience") return "10_SocialScience";
      if (s === "Maths" || s === "Math") return "10_Maths";
      if (s === "Hindi") return "10_Hindi";
      if (s === "English") return "10_English";
      if (s === "Sanskrit") return "10_Sanskrit";
      return s;
    }
    return s;
  }

  function formatSubjectLabel(subj) {
    var s = String(subj || "");
    if (s === "10_Science") return "Science";
    if (s === "10_SocialScience") return "Social Science";
    if (s === "10_Maths") return "Maths";
    if (s === "10_Hindi") return "Hindi";
    if (s === "10_English") return "English";
    if (s === "10_Sanskrit") return "Sanskrit";
    return s || "General";
  }

  function getSubjectsForClass(cls) {
    return cls === "10th" ? SUBJECTS_10 : SUBJECTS_12;
  }

  function injectStyles() {
    if (document.getElementById("fbCwDoubtStyles")) return;
    var st = document.createElement("style");
    st.id = "fbCwDoubtStyles";
    st.textContent = [
      "#doubtScreen{padding-bottom:110px!important;}",
      ".fb-cw-wrap{margin:10px 0 12px 0;}",
      ".fb-cw-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(15,23,42,0.75);padding:4px;border-radius:12px;border:1px solid rgba(148,163,184,0.2);}",
      ".fb-cw-tab{border:none;background:transparent;color:#94a3b8;font-size:13px;font-weight:700;padding:9px 10px;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .18s ease;-webkit-tap-highlight-color:transparent;}",
      ".fb-cw-tab.active{background:#0284c7;color:#fff;box-shadow:0 2px 10px rgba(2,132,199,0.28);}",
      ".fb-cw-cnt{font-size:11px;font-weight:800;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,0.12);}",
      ".fb-cw-tab.active .fb-cw-cnt{background:rgba(255,255,255,0.24);}",
      ".fb-cw-chips{display:flex;gap:7px;overflow-x:auto;padding:10px 2px 4px 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}",
      ".fb-cw-chips::-webkit-scrollbar{display:none;}",
      ".fb-cw-chip{flex:0 0 auto;border:1px solid rgba(148,163,184,0.28);background:rgba(15,23,42,0.7);color:#cbd5e1;font-size:12px;font-weight:600;padding:6px 12px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:all .15s ease;-webkit-tap-highlight-color:transparent;}",
      ".fb-cw-chip.active{background:#e0f2fe;border-color:#38bdf8;color:#0c4a6e;font-weight:700;}",
      ".fb-cw-card{background:rgba(15,23,42,0.88);border:1px solid rgba(148,163,184,0.2);border-radius:12px;padding:12px;margin-bottom:10px;}",
      ".fb-cw-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}",
      ".fb-cw-author{font-size:13px;font-weight:700;color:#f8fafc;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}",
      ".fb-cw-me{font-size:10px;font-weight:700;color:#38bdf8;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.3);padding:1px 6px;border-radius:999px;}",
      ".fb-cw-subj{font-size:11px;font-weight:700;color:#cbd5e1;background:rgba(148,163,184,0.14);padding:2px 8px;border-radius:999px;white-space:nowrap;}",
      ".fb-cw-text{font-size:13.5px;line-height:1.5;color:#e2e8f0;margin:4px 0 8px 0;white-space:pre-wrap;word-break:break-word;}",
      ".fb-cw-replies{margin:6px 0 8px 0;padding-left:10px;border-left:2px solid rgba(52,211,153,0.45);}",
      ".fb-cw-reply{font-size:12.5px;color:#cbd5e1;margin:4px 0;line-height:1.4;}",
      ".fb-cw-reply b{color:#34d399;}",
      ".fb-cw-reply-box{display:flex;gap:6px;margin-top:8px;}",
      ".fb-cw-reply-box.hidden{display:none!important;}",
      ".fb-cw-empty{text-align:center;color:#94a3b8;font-size:13px;padding:24px 12px;border:1px dashed rgba(148,163,184,0.25);border-radius:12px;}",
      "body.light-mode .fb-cw-tabs{background:#f1f5f9;border-color:#cbd5e1;}",
      "body.light-mode .fb-cw-tab{color:#475569;}",
      "body.light-mode .fb-cw-tab.active{background:#0284c7;color:#fff;}",
      "body.light-mode .fb-cw-chip{background:#fff;border-color:#cbd5e1;color:#334155;}",
      "body.light-mode .fb-cw-chip.active{background:#0284c7;border-color:#0284c7;color:#fff;}",
      "body.light-mode .fb-cw-card{background:#fff;border-color:#e2e8f0;}",
      "body.light-mode .fb-cw-author{color:#0f172a;}",
      "body.light-mode .fb-cw-text{color:#1e293b;}",
      "body.light-mode .fb-cw-subj{background:#f1f5f9;color:#334155;}",
      "body.light-mode .fb-cw-reply{color:#334155;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureControls() {
    var feed = document.getElementById("doubtFeed");
    if (!feed || !feed.parentNode) return null;
    var wrap = document.getElementById("fbCwDoubtWrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "fbCwDoubtWrap";
      wrap.className = "fb-cw-wrap";
      feed.parentNode.insertBefore(wrap, feed);
    }
    return wrap;
  }

  function renderControls(activeCls) {
    var wrap = ensureControls();
    if (!wrap) return;

    var myCount = cachedEntries.filter(function (e) { return e.isMine; }).length;
    var allCount = cachedEntries.length;

    var subjects = getSubjectsForClass(activeCls);
    // Validate selected subject exists in this class
    var validSubj = subjects.some(function (s) { return s.key === activeSubject; });
    if (!validSubj) activeSubject = "ALL";

    var tabsHtml =
      '<div class="fb-cw-tabs">' +
        '<button type="button" class="fb-cw-tab' + (activeTab === "all" ? " active" : "") + '" data-cw-tab="all">' +
          'All Doubts <span class="fb-cw-cnt">' + allCount + '</span>' +
        '</button>' +
        '<button type="button" class="fb-cw-tab' + (activeTab === "my" ? " active" : "") + '" data-cw-tab="my">' +
          'My Doubts <span class="fb-cw-cnt">' + myCount + '</span>' +
        '</button>' +
      '</div>';

    var chipsHtml = "";
    if (activeTab === "all") {
      chipsHtml = '<div class="fb-cw-chips">' +
        subjects.map(function (s) {
          var cnt = s.key === "ALL"
            ? allCount
            : cachedEntries.filter(function (e) { return e.subj === s.key; }).length;
          return '<button type="button" class="fb-cw-chip' + (activeSubject === s.key ? " active" : "") + '" data-cw-subj="' + s.key + '">' +
            s.label + (cnt > 0 ? " (" + cnt + ")" : "") +
          '</button>';
        }).join("") +
      '</div>';
    }

    wrap.innerHTML = tabsHtml + chipsHtml;

    wrap.querySelectorAll("[data-cw-tab]").forEach(function (btn) {
      btn.onclick = function () {
        var next = btn.getAttribute("data-cw-tab");
        if (next && next !== activeTab) {
          activeTab = next;
          renderFromCache(activeCls);
        }
      };
    });

    wrap.querySelectorAll("[data-cw-subj]").forEach(function (btn) {
      btn.onclick = function () {
        var next = btn.getAttribute("data-cw-subj");
        if (next && next !== activeSubject) {
          activeSubject = next;
          renderFromCache(activeCls);
        }
      };
    });
  }

  function renderFromCache(activeCls) {
    renderControls(activeCls);
    var feed = document.getElementById("doubtFeed");
    if (!feed) return;
    feed.innerHTML = "";

    var list = cachedEntries.filter(function (e) {
      if (activeTab === "my") return e.isMine;
      if (activeSubject !== "ALL") return e.subj === activeSubject;
      return true;
    });

    if (list.length === 0) {
      var msg = activeTab === "my"
        ? "आपने अभी इस क्लास में कोई Doubt नहीं पूछा है। ऊपर अपना पहला सवाल लिखें।"
        : (activeSubject !== "ALL"
            ? formatSubjectLabel(activeSubject) + " में अभी कोई Doubt नहीं है।"
            : (activeCls === "10th" ? "Class 10th" : "Class 12th") + " में अभी कोई Doubt नहीं है।");
      feed.innerHTML = '<div class="fb-cw-empty">' + msg + '</div>';
      return;
    }

    list.forEach(function (entry) {
      var doubtId = entry.id;
      var d = entry.data;

      var card = document.createElement("div");
      card.className = "fb-cw-card";

      var top = document.createElement("div");
      top.className = "fb-cw-card-top";

      var auth = document.createElement("div");
      auth.className = "fb-cw-author";
      var nameSpan = document.createElement("span");
      nameSpan.textContent = d.author || "Student";
      auth.appendChild(nameSpan);
      if (entry.isMine) {
        var meTag = document.createElement("span");
        meTag.className = "fb-cw-me";
        meTag.textContent = "आपका";
        auth.appendChild(meTag);
      }

      var subjPill = document.createElement("span");
      subjPill.className = "fb-cw-subj";
      subjPill.textContent = formatSubjectLabel(entry.subj || d.subject);

      top.appendChild(auth);
      top.appendChild(subjPill);

      var body = document.createElement("div");
      body.className = "fb-cw-text";
      body.textContent = d.text || "";

      card.appendChild(top);
      card.appendChild(body);

      if (d.replies && typeof d.replies === "object") {
        var repWrap = document.createElement("div");
        repWrap.className = "fb-cw-replies";
        Object.values(d.replies).forEach(function (r) {
          if (!r) return;
          var rEl = document.createElement("div");
          rEl.className = "fb-cw-reply";
          var b = document.createElement("b");
          b.textContent = (r.author || "Student") + ": ";
          rEl.appendChild(b);
          rEl.appendChild(document.createTextNode(r.text || ""));
          repWrap.appendChild(rEl);
        });
        card.appendChild(repWrap);
      }

      var replyCount = (d.replies && typeof d.replies === "object") ? Object.keys(d.replies).length : 0;
      var replyBtn = document.createElement("button");
      replyBtn.type = "button";
      replyBtn.textContent = replyCount > 0 ? ("Reply (" + replyCount + ")") : "Reply";
      replyBtn.className = "small-btn";

      var replyBox = document.createElement("div");
      replyBox.className = "fb-cw-reply-box hidden";

      var replyInput = document.createElement("input");
      replyInput.type = "text";
      replyInput.placeholder = "अपना जवाब लिखें...";
      replyInput.style.flex = "1";
      replyInput.style.marginBottom = "0";

      var sendReplyBtn = document.createElement("button");
      sendReplyBtn.type = "button";
      sendReplyBtn.textContent = "Send";
      sendReplyBtn.className = "small-btn";
      sendReplyBtn.onclick = async function () {
        var rText = replyInput.value.trim();
        if (!rText) return;
        var rAuthor = "Guest Student";
        try {
          var sp = localStorage.getItem("studentProfile");
          if (sp) rAuthor = JSON.parse(sp).name || "Guest Student";
        } catch (e) {}
        try {
          await fetch(dbURL + "/doubts/" + encodeURIComponent(doubtId) + "/replies.json", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ author: rAuthor, text: rText })
          });
        } catch (e) {}
        cacheTs = 0;
        window.renderDoubts();
      };

      replyBtn.onclick = function () {
        replyBox.classList.toggle("hidden");
      };

      replyBox.appendChild(replyInput);
      replyBox.appendChild(sendReplyBtn);
      card.appendChild(replyBtn);
      card.appendChild(replyBox);
      feed.appendChild(card);
    });
  }

  async function renderDoubtsCW(forceRefresh) {
    injectStyles();
    var activeCls = getActiveClass();
    if (lastCls !== activeCls) {
      lastCls = activeCls;
      activeSubject = "ALL";
      cacheTs = 0;
    }

    var feed = document.getElementById("doubtFeed");
    if (!feed) return;

    ensureControls();
    renderControls(activeCls);

    if (!forceRefresh && cachedEntries.length > 0 && (Date.now() - cacheTs) < 15000) {
      renderFromCache(activeCls);
      return;
    }

    feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;text-align:center;padding:12px;'>Loading doubts...</p>";

    var data = null;
    try {
      var res = await fetch(dbURL + "/doubts.json");
      data = await res.json();
    } catch (e) {}

    var myIds = getMyDoubtIds();
    var myName = getCurrentAuthorName().toLowerCase();
    cachedEntries = [];

    if (data && typeof data === "object") {
      Object.keys(data).reverse().forEach(function (id) {
        var item = data[id];
        if (!item || typeof item !== "object") return;
        var dCls = getDoubtClass(item);
        if (dCls !== activeCls) return;
        var subjKey = normalizeSubjectKey(item.subject, activeCls);
        var authorLow = String(item.author || "").trim().toLowerCase();
        var isMine = (myIds.indexOf(String(id)) !== -1) || (Boolean(myName) && authorLow === myName);
        cachedEntries.push({
          id: id,
          data: item,
          cls: dCls,
          subj: subjKey,
          isMine: isMine
        });
      });
    }

    cacheTs = Date.now();
    renderFromCache(activeCls);
  }

  function installHook() {
    injectStyles();

    // Capture newly posted doubt ID into focusBoardMyDoubts_v1 and refresh list
    if (typeof window.fetch === "function" && !window._fbCwDoubtPostHook) {
      var prevFetch = window.fetch;
      window.fetch = function (input, init) {
        var urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
        var isPost = init && String(init.method || "").toUpperCase() === "POST";
        var p = prevFetch.call(this, input, init);
        if (isPost && urlStr.indexOf("/doubts.json") !== -1) {
          p.then(function (res) {
            try {
              res.clone().json().then(function (body) {
                if (body && body.name) rememberMyDoubtId(body.name);
                cacheTs = 0;
              }).catch(function () {});
            } catch (e) {}
          }).catch(function () {});
        }
        return p;
      };
      window._fbCwDoubtPostHook = true;
    }

    // Override renderDoubts with Careerwill-style version (keep openDoubts wrapper intact)
    window.renderDoubts = function () {
      return renderDoubtsCW(true);
    };

    var origOpenDoubts = window.openDoubts;
    if (typeof origOpenDoubts === "function" && !origOpenDoubts._fbCwWrapped) {
      window.openDoubts = function () {
        cacheTs = 0;
        return origOpenDoubts.apply(this, arguments);
      };
      window.openDoubts._fbCwWrapped = true;
    }

    window.addEventListener("fb:classChanged", function () {
      cacheTs = 0;
      activeSubject = "ALL";
      var ds = document.getElementById("doubtScreen");
      if (ds && !ds.classList.contains("hidden")) {
        renderDoubtsCW(true);
      }
    });
  }

  // Install after class_switcher.js (same load tick or DOMContentLoaded)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(installHook, 0);
    });
  } else {
    setTimeout(installHook, 0);
  }
  window.addEventListener("load", installHook);
})();
