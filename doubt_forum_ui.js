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
      /* Hide old big inline form card inside #doubtScreen & stray alert bar */
      "#doubtScreen > .card:has(#doubtInput), #fbDaDoubtBar{display:none!important;}",
      "#doubtScreen{padding-bottom:110px!important;}",
      ".fb-cw-chips{padding-left:2px!important;padding-right:10px!important;scroll-padding-left:2px!important;}",
      /* Doubt card attached photo */
      ".fb-cw-photo{display:block;max-width:100%;max-height:240px;width:auto;border-radius:12px;margin:8px 0 4px;object-fit:cover;cursor:zoom-in;border:1px solid rgba(148,163,184,0.22);}",
      /* Careerwill-style Floating + Button inside #doubtScreen */
      "#fbCwFab{position:fixed;right:18px;bottom:86px;z-index:990;width:54px;height:54px;border-radius:50%;border:none;background:linear-gradient(135deg,#0ea5e9 0%,#2563eb 55%,#4f46e5 100%);color:#fff;font-size:30px;font-weight:400;line-height:1;display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 26px rgba(37,99,235,0.48),0 0 0 4px rgba(14,165,233,0.18);transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),box-shadow 0.2s ease;}",
      "#fbCwFab.show{display:flex;}",
      "#fbCwFab:active{transform:scale(0.9) rotate(45deg);box-shadow:0 4px 14px rgba(37,99,235,0.38);}",
      /* Animated Doubt Composer Popup Modal */
      "#fbCwDoubtModalBackdrop{position:fixed;inset:0;z-index:999920;background:rgba(2,6,23,0.68);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);display:none;align-items:flex-end;justify-content:center;padding:0;opacity:0;transition:opacity 0.22s ease;}",
      "#fbCwDoubtModalBackdrop.open{display:flex;opacity:1;}",
      "#fbCwDoubtSheet{width:100%;max-width:460px;background:#111827;color:#f8fafc;border-top-left-radius:24px;border-top-right-radius:24px;border:1px solid rgba(148,163,184,0.2);border-bottom:none;padding:18px 18px calc(22px + env(safe-area-inset-bottom,0px));box-shadow:0 -18px 46px rgba(0,0,0,0.55);transform:translateY(100%);transition:transform 0.28s cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;}",
      "#fbCwDoubtModalBackdrop.open #fbCwDoubtSheet{transform:translateY(0);}",
      "body.light-mode #fbCwDoubtSheet{background:#ffffff;color:#0f172a;border-color:rgba(15,23,42,0.12);}",
      ".fb-cw-sheet-handle{width:40px;height:4px;border-radius:99px;background:rgba(148,163,184,0.35);margin:0 auto 12px;}",
      ".fb-cw-sheet-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;}",
      ".fb-cw-sheet-title{font-size:17px;font-weight:800;margin:0;}",
      ".fb-cw-sheet-close{width:32px;height:32px;border-radius:50%;border:none;background:rgba(148,163,184,0.16);color:inherit;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;}",
      ".fb-cw-sheet-label{display:block;font-size:12px;font-weight:700;color:#94a3b8;margin:0 0 6px;}",
      "#fbCwModalSubject,#fbCwModalText{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid rgba(148,163,184,0.25);background:rgba(15,23,42,0.72);color:#f8fafc;padding:11px 12px;font-size:14px;font-family:inherit;outline:none;margin-bottom:12px;}",
      "body.light-mode #fbCwModalSubject,body.light-mode #fbCwModalText{background:#f8fafc;color:#0f172a;border-color:rgba(15,23,42,0.18);}",
      "#fbCwModalText{min-height:92px;resize:none;line-height:1.45;}",
      ".fb-cw-pick-row{display:flex;align-items:center;gap:10px;margin-bottom:12px;}",
      ".fb-cw-pick-btn{display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:12px;border:1px dashed rgba(56,189,248,0.55);background:rgba(14,165,233,0.1);color:#38bdf8;font-size:13px;font-weight:700;cursor:pointer;}",
      "body.light-mode .fb-cw-pick-btn{color:#0284c7;background:rgba(14,165,233,0.08);}",
      "#fbCwImgPreviewWrap{position:relative;display:none;align-items:center;gap:10px;padding:8px;border-radius:12px;background:rgba(15,23,42,0.65);border:1px solid rgba(148,163,184,0.2);margin-bottom:12px;}",
      "#fbCwImgPreviewWrap.show{display:flex;}",
      "#fbCwImgPreview{width:54px;height:54px;border-radius:8px;object-fit:cover;border:1px solid rgba(255,255,255,0.2);}",
      "#fbCwImgClear{margin-left:auto;width:28px;height:28px;border-radius:50%;border:none;background:rgba(239,68,68,0.2);color:#fca5a5;font-size:16px;cursor:pointer;}",
      "#fbCwModalSubmit{width:100%;padding:13px 16px;border:none;border-radius:14px;background:linear-gradient(90deg,#2563eb 0%,#0d9488 100%);color:#fff;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px rgba(37,99,235,0.35);}",
      "#fbCwModalSubmit:disabled{opacity:0.55;cursor:not-allowed;}",
      /* Fullscreen image lightbox */
      "#fbCwImgLightbox{position:fixed;inset:0;z-index:999998;background:rgba(2,6,23,0.9);display:flex;align-items:center;justify-content:center;padding:16px;}",
      "#fbCwImgLightbox img{max-width:100%;max-height:90vh;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,0.6);}",
      /* Home screen sleek teal Performance banner card (compact & balanced) */
      "#homeScreen .perf-main-btn{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;width:100%!important;padding:12px 14px!important;margin:10px 0 6px!important;border-radius:18px!important;border:1px solid rgba(20,184,166,0.34)!important;background:linear-gradient(125deg,rgba(13,148,136,0.24) 0%,rgba(15,23,42,0.88) 70%)!important;color:#f8fafc!important;text-align:left!important;box-shadow:0 8px 22px rgba(0,0,0,0.22)!important;cursor:pointer!important;box-sizing:border-box!important;}",
      "body.light-mode #homeScreen .perf-main-btn{background:linear-gradient(125deg,rgba(20,184,166,0.16) 0%,#ffffff 75%)!important;color:#0f172a!important;border-color:rgba(13,148,136,0.35)!important;}",
      ".fb-perf-left{display:flex;align-items:center;gap:11px;min-width:0;}",
      ".fb-perf-ico{width:42px;height:42px;border-radius:50%;flex-shrink:0;background:linear-gradient(135deg,#2dd4bf 0%,#0d9488 100%);display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 14px rgba(20,184,166,0.42);}",
      ".fb-perf-title{font-size:15px;font-weight:800;line-height:1.2;}",
      ".fb-perf-sub{font-size:11.5px;color:#94a3b8;line-height:1.3;margin-top:2px;}",
      "body.light-mode .fb-perf-sub{color:#475569;}",
      ".fb-perf-open{flex-shrink:0;padding:7px 13px;border-radius:999px;background:linear-gradient(90deg,#14b8a6,#0d9488);color:#ffffff;font-size:12.5px;font-weight:800;white-space:nowrap;}",
      "#homeScreen .doubt-main-btn{padding:11px 14px!important;border-radius:14px!important;font-size:14px!important;margin-top:6px!important;margin-bottom:4px!important;}",
      "#homeScreen{padding-bottom:96px!important;}",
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
        ? "आपने अभी इस क्लास में कोई Doubt नहीं पूछा है। नीचे + बटन दबाकर पहला सवाल पूछें।"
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
      if (d.image && typeof d.image === "string" && d.image.indexOf("data:image/") === 0) {
        var ph = document.createElement("img");
        ph.className = "fb-cw-photo";
        ph.src = d.image;
        ph.alt = "Doubt photo";
        ph.onclick = function () { openImageLightbox(d.image); };
        card.appendChild(ph);
      }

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

  // =========================================================================
  // Home Performance Banner Card (clean, compact, always easy to spot)
  // =========================================================================
  function upgradeHomePerformanceCard() {
    var btn = document.querySelector("#homeScreen .perf-main-btn");
    if (!btn || btn.getAttribute("data-fb-upgraded") === "1") return;
    btn.setAttribute("data-fb-upgraded", "1");
    btn.innerHTML =
      '<div class="fb-perf-left">' +
        '<div class="fb-perf-ico" aria-hidden="true">📈</div>' +
        '<div>' +
          '<div class="fb-perf-title">Performance</div>' +
          '<div class="fb-perf-sub">स्कोर, सटीकता और अपनी प्रगति देखें</div>' +
        '</div>' +
      '</div>' +
      '<span class="fb-perf-open">Open →</span>';
  }

  // =========================================================================
  // Lightbox for viewing attached doubt photos fullscreen
  // =========================================================================
  function openImageLightbox(src) {
    var old = document.getElementById("fbCwImgLightbox");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "fbCwImgLightbox";
    box.innerHTML = '<img src="' + src + '" alt="Doubt Photo" />';
    box.onclick = function () { box.remove(); };
    document.body.appendChild(box);
  }

  // =========================================================================
  // Careerwill-style Floating "+" Button + Animated Composer Popup Modal
  // =========================================================================
  var selectedPhotoDataUrl = "";

  function compressImageFile(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxW = 900;
        var w = img.width;
        var h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        try {
          cb(canvas.toDataURL("image/jpeg", 0.72));
        } catch (err) {
          cb("");
        }
      };
      img.onerror = function () { cb(""); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { cb(""); };
    reader.readAsDataURL(file);
  }

  function ensureFabAndModal() {
    injectStyles();
    if (!document.getElementById("fbCwFab")) {
      var fab = document.createElement("button");
      fab.id = "fbCwFab";
      fab.type = "button";
      fab.setAttribute("aria-label", "नया Doubt पूछें");
      fab.textContent = "+";
      fab.onclick = openDoubtComposerModal;
      document.body.appendChild(fab);
    }
    if (!document.getElementById("fbCwDoubtModalBackdrop")) {
      var bd = document.createElement("div");
      bd.id = "fbCwDoubtModalBackdrop";
      bd.innerHTML =
        '<div id="fbCwDoubtSheet" role="dialog" aria-modal="true">' +
          '<div class="fb-cw-sheet-handle"></div>' +
          '<div class="fb-cw-sheet-head">' +
            '<h3 class="fb-cw-sheet-title">💬 नया Doubt पूछें</h3>' +
            '<button type="button" class="fb-cw-sheet-close" id="fbCwModalClose" aria-label="Close">×</button>' +
          '</div>' +
          '<label class="fb-cw-sheet-label" for="fbCwModalSubject">विषय चुनें</label>' +
          '<select id="fbCwModalSubject"></select>' +
          '<label class="fb-cw-sheet-label" for="fbCwModalText">अपना सवाल लिखें</label>' +
          '<textarea id="fbCwModalText" placeholder="यहाँ अपना सवाल या डाउट साफ़-साफ़ लिखें..."></textarea>' +
          '<div class="fb-cw-pick-row">' +
            '<label class="fb-cw-pick-btn" for="fbCwModalFile">📷 गैलरी से फ़ोटो जोड़ें</label>' +
            '<input type="file" id="fbCwModalFile" accept="image/*" style="display:none;" />' +
          '</div>' +
          '<div id="fbCwImgPreviewWrap">' +
            '<img id="fbCwImgPreview" alt="Preview" />' +
            '<span style="font-size:12px;color:#94a3b8;">फ़ोटो जुड़ गई है</span>' +
            '<button type="button" id="fbCwImgClear" aria-label="Remove photo">×</button>' +
          '</div>' +
          '<button type="button" id="fbCwModalSubmit">Post Doubt</button>' +
        '</div>';
      document.body.appendChild(bd);

      bd.addEventListener("click", function (ev) {
        if (ev.target === bd) closeDoubtComposerModal();
      });
      document.getElementById("fbCwModalClose").onclick = closeDoubtComposerModal;

      document.getElementById("fbCwModalFile").onchange = function () {
        var f = this.files && this.files[0];
        if (!f) return;
        compressImageFile(f, function (dataUrl) {
          if (!dataUrl) {
            alert("फ़ोटो लोड नहीं हो सकी। कृपया दूसरी फ़ोटो चुनें।");
            return;
          }
          selectedPhotoDataUrl = dataUrl;
          var prev = document.getElementById("fbCwImgPreview");
          var wrap = document.getElementById("fbCwImgPreviewWrap");
          if (prev) prev.src = dataUrl;
          if (wrap) wrap.classList.add("show");
        });
      };

      document.getElementById("fbCwImgClear").onclick = function () {
        selectedPhotoDataUrl = "";
        var fi = document.getElementById("fbCwModalFile");
        if (fi) fi.value = "";
        var wrap = document.getElementById("fbCwImgPreviewWrap");
        if (wrap) wrap.classList.remove("show");
      };

      document.getElementById("fbCwModalSubmit").onclick = submitModalDoubt;
    }
  }

  function openDoubtComposerModal() {
    ensureFabAndModal();
    var activeCls = getActiveClass();
    var sel = document.getElementById("fbCwModalSubject");
    if (sel) {
      var list = getSubjectsForClass(activeCls).filter(function (s) { return s.key !== "ALL"; });
      sel.innerHTML = list.map(function (s) {
        return '<option value="' + s.key + '">' + s.label + '</option>';
      }).join("");
      if (activeSubject && activeSubject !== "ALL") sel.value = activeSubject;
    }
    var bd = document.getElementById("fbCwDoubtModalBackdrop");
    if (bd) {
      bd.classList.add("open");
      setTimeout(function () {
        var tx = document.getElementById("fbCwModalText");
        if (tx) tx.focus();
      }, 220);
    }
  }

  function closeDoubtComposerModal() {
    var bd = document.getElementById("fbCwDoubtModalBackdrop");
    if (bd) bd.classList.remove("open");
  }

  async function submitModalDoubt() {
    var textEl = document.getElementById("fbCwModalText");
    var selEl = document.getElementById("fbCwModalSubject");
    var btn = document.getElementById("fbCwModalSubmit");
    var text = textEl ? textEl.value.trim() : "";
    if (!text && !selectedPhotoDataUrl) {
      alert("कृपया अपना सवाल लिखें या फ़ोटो जोड़ें।");
      return;
    }
    var subject = selEl ? selEl.value : "History";
    var activeCls = getActiveClass();
    var author = "Guest Student";
    try {
      var sp = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      if (sp && sp.name) author = sp.name;
    } catch (e) {}

    if (btn) {
      btn.disabled = true;
      btn.textContent = "पोस्ट हो रहा है...";
    }
    try {
      var payload = {
        author: author,
        subject: subject,
        text: text || "📷 फ़ोटो डाउट",
        cls: activeCls,
        ts: Date.now()
      };
      if (selectedPhotoDataUrl) payload.image = selectedPhotoDataUrl;

      var baseUrl = (typeof dbURL === "string" && dbURL) ? dbURL : "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
      var res = await fetch(baseUrl + "/doubts.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      var out = await res.json().catch(function () { return {}; });
      if (out && out.name) {
        try {
          var mine = JSON.parse(localStorage.getItem(MINE_KEY) || "[]");
          if (Array.isArray(mine)) {
            mine.push(out.name);
            localStorage.setItem(MINE_KEY, JSON.stringify(mine));
          }
        } catch (e) {}
      }
      // Reset modal state
      if (textEl) textEl.value = "";
      selectedPhotoDataUrl = "";
      var fi = document.getElementById("fbCwModalFile");
      if (fi) fi.value = "";
      var wrap = document.getElementById("fbCwImgPreviewWrap");
      if (wrap) wrap.classList.remove("show");
      closeDoubtComposerModal();
      cacheTs = 0;
      if (typeof window.renderDoubts === "function") window.renderDoubts();
    } catch (err) {
      alert("नेटवर्क समस्या के कारण Doubt पोस्ट नहीं हो पाया।");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Post Doubt";
      }
    }
  }

  function syncFabVisibility() {
    ensureFabAndModal();
    var fab = document.getElementById("fbCwFab");
    var ds = document.getElementById("doubtScreen");
    var show = !!(ds && !ds.classList.contains("hidden") && ds.offsetParent !== null);
    if (fab) {
      if (show) fab.classList.add("show");
      else fab.classList.remove("show");
    }
    var oldBar = document.getElementById("fbDaDoubtBar");
    if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);
  }

  setInterval(function () {
    syncFabVisibility();
    upgradeHomePerformanceCard();
  }, 350);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ensureFabAndModal();
      upgradeHomePerformanceCard();
      syncFabVisibility();
    });
  } else {
    ensureFabAndModal();
    upgradeHomePerformanceCard();
    syncFabVisibility();
  }

})();
