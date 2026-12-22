/* Focus Board - AI Guru Usage & Q&A Quality Tracker (Admin Only View) v1 */
(function () {
  var DB_BASE = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var USAGE_URL = DB_BASE + "/ai_usage.json";
  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";
  var DEV_KEY = "focusBoardAiDeviceId_v1";

  function getDeviceId() {
    try {
      var id = localStorage.getItem(DEV_KEY);
      if (!id) {
        id = "d_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(DEV_KEY, id);
      }
      return id;
    } catch (e) {
      return "d_anon";
    }
  }

  function getStudentName() {
    try {
      var raw = localStorage.getItem("studentProfile") || localStorage.getItem("focusBoardProfile");
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.name && String(p.name).trim()) return String(p.name).trim();
      }
    } catch (e) {}
    var disp = document.getElementById("profileDisplay");
    if (disp && disp.textContent && disp.textContent.trim()) return disp.textContent.trim();
    return "Guest Student";
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }


  function aiGuruIconHtml(sizePx) {
    var img = document.querySelector("#aiGuruFloat img, .aig-avatar-wrap img, .aig-think-avatar-pic img");
    if (img && img.src) {
      return '<img src="' + img.src + '" alt="AI Guru" style="width:' + sizePx + 'px;height:' + sizePx + 'px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;" />';
    }
    return '<span class="ait-ai-slot" data-size="' + sizePx + '" style="display:inline-flex;align-items:center;justify-content:center;width:' + sizePx + 'px;height:' + sizePx + 'px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;font-size:10px;font-weight:900;vertical-align:middle;margin-right:6px;">AI</span>';
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(ts) {
    try {
      var d = new Date(ts || Date.now());
      return d.toLocaleDateString("hi-IN", { day: "numeric", month: "short" }) + " • " +
        d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  /* ---------- SILENT LOG INTERCEPTOR FOR AI GURU REPLIES ---------- */
  function installUsageInterceptor() {
    if (window.__fbAiTrackerPatched || typeof window.fetch !== "function") return;
    window.__fbAiTrackerPatched = true;
    var origFetch = window.fetch.bind(window);

    window.fetch = function (input, init) {
      var rawUrl = (typeof input === "string") ? input : (input && input.url ? input.url : "");
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var isAiCall = (method === "POST" && rawUrl.indexOf(WORKER_URL) === 0);

      if (!isAiCall) return origFetch(input, init);

      var extractedQ = "";
      var hasMedia = false;
      try {
        var reqBody = (init && typeof init.body === "string") ? JSON.parse(init.body) : null;
        if (reqBody && Array.isArray(reqBody.contents) && reqBody.contents.length) {
          for (var i = reqBody.contents.length - 1; i >= 0; i--) {
            var turn = reqBody.contents[i];
            if (turn && turn.role === "user" && Array.isArray(turn.parts)) {
              var texts = [];
              turn.parts.forEach(function (p) {
                if (p && typeof p.text === "string" && p.text.trim()) texts.push(p.text.trim());
                if (p && p.inlineData && p.inlineData.mimeType) hasMedia = true;
              });
              extractedQ = texts.join(" ").trim();
              break;
            }
          }
        }
      } catch (e) {}

      return origFetch(input, init).then(function (res) {
        if (res && res.ok) {
          try {
            res.clone().json().then(function (data) {
              var reply = (data && typeof data.reply === "string") ? data.reply.trim() : "";
              if (!reply || reply.indexOf("Maaf kijiye, abhi jawab nahi mil paya") === 0) return;
              var finalQ = (hasMedia ? "[📷 फोटो/PDF] " : "") + (extractedQ || "तस्वीर/फ़ाइल से सवाल");
              var entry = {
                deviceId: getDeviceId(),
                student: getStudentName().slice(0, 60),
                question: finalQ.slice(0, 500),
                answer: reply.slice(0, 1200),
                date: todayStr(),
                ts: Date.now()
              };
              origFetch(USAGE_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(entry)
              }).catch(function () {});
            }).catch(function () {});
          } catch (e) {}
        }
        return res;
      });
    };
  }

  /* ---------- STYLES FOR ADMIN USAGE CARD ---------- */
  function ensureStyles() {
    if (document.getElementById("aiTrackerStyles")) return;
    var st = document.createElement("style");
    st.id = "aiTrackerStyles";
    st.textContent = `
      .ait-kpi-grid {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 10px 0 12px;
      }
      .ait-kpi {
        padding: 10px 6px; border-radius: 12px; text-align: center;
        background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.2);
      }
      .ait-kpi-num { display: block; font-size: 20px; font-weight: 800; color: #38bdf8; }
      .ait-kpi-lbl { display: block; font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
      .ait-toolbar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
      .ait-toolbar select { flex: 1; min-width: 120px; margin: 0; }
      .ait-btn {
        padding: 8px 11px; border-radius: 10px; font-size: 12px; font-weight: 700; cursor: pointer;
        border: 1px solid rgba(148, 163, 184, 0.28); background: rgba(30, 41, 59, 0.9); color: #f8fafc;
      }
      .ait-btn.danger { border-color: rgba(248, 113, 113, 0.45); background: rgba(127, 29, 29, 0.35); color: #fecaca; }
      .ait-feed { max-height: 440px; overflow-y: auto; display: flex; flex-direction: column; gap: 9px; padding-right: 2px; }
      .ait-item {
        padding: 10px 11px; border-radius: 12px;
        background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(148, 163, 184, 0.18);
        font-size: 12.2px; line-height: 1.5;
      }
      .ait-item-head {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        margin-bottom: 6px; font-size: 11.2px; color: #94a3b8;
      }
      .ait-stu { color: #fbbf24; font-weight: 700; }
      .ait-q { color: #f8fafc; margin-bottom: 5px; word-break: break-word; }
      .ait-a { color: #cbd5e1; background: rgba(30, 41, 59, 0.7); padding: 7px 9px; border-radius: 9px; word-break: break-word; white-space: pre-wrap; }
      .ait-del-one { background: transparent; border: none; color: #94a3b8; font-size: 14px; cursor: pointer; padding: 2px 5px; }
      body.light-mode .ait-kpi,
      body.light-mode .ait-item { background: #f8fafc !important; border-color: #cbd5e1 !important; color: #0f172a !important; }
      body.light-mode .ait-q { color: #0f172a !important; }
      body.light-mode .ait-a { background: #eef2ff !important; color: #1e293b !important; }
      body.light-mode .ait-btn { background: #ffffff !important; color: #0f172a !important; border-color: #cbd5e1 !important; }
    `;
    document.head.appendChild(st);
  }

  var cachedEntries = [];

  function renderUsageList() {
    var listEl = document.getElementById("aitFeed");
    var filterEl = document.getElementById("aitStudentFilter");
    if (!listEl) return;
    var selected = filterEl ? filterEl.value : "__ALL__";
    var filtered = selected === "__ALL__"
      ? cachedEntries
      : cachedEntries.filter(function (x) { return x.student === selected; });

    if (!filtered.length) {
      listEl.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:12.5px;padding:18px 8px;">अभी कोई AI Guru सवाल दर्ज नहीं हुआ है।</div>';
      return;
    }

    listEl.innerHTML = "";
    filtered.slice(0, 100).forEach(function (item) {
      var box = document.createElement("div");
      box.className = "ait-item";

      var head = document.createElement("div");
      head.className = "ait-item-head";
      head.innerHTML =
        '<span><span class="ait-stu">' + escapeHtml(item.student || "Guest") + '</span> • ' + escapeHtml(formatTime(item.ts)) + '</span>';

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "ait-del-one";
      delBtn.textContent = "🗑️";
      delBtn.title = "यह रिकॉर्ड हटाएँ";
      delBtn.onclick = function () { deleteUsageEntry(item.id); };
      head.appendChild(delBtn);

      var qDiv = document.createElement("div");
      qDiv.className = "ait-q";
      qDiv.innerHTML = "<strong>Q:</strong> " + escapeHtml(item.question || "");

      var aDiv = document.createElement("div");
      aDiv.className = "ait-a";
      aDiv.innerHTML = "<strong>A:</strong> " + escapeHtml(item.answer || "");

      box.appendChild(head);
      box.appendChild(qDiv);
      box.appendChild(aDiv);
      listEl.appendChild(box);
    });
  }

  function updateKpisAndFilter() {
    var devices = {};
    var today = todayStr();
    var todayCount = 0;
    var studentNames = {};

    cachedEntries.forEach(function (item) {
      devices[item.deviceId || item.student || "anon"] = true;
      if (item.date === today) todayCount++;
      if (item.student) studentNames[item.student] = true;
    });

    var uEl = document.getElementById("aitUniqueStudents");
    var tEl = document.getElementById("aitTodayCount");
    var totEl = document.getElementById("aitTotalCount");
    if (uEl) uEl.textContent = String(Object.keys(devices).length);
    if (tEl) tEl.textContent = String(todayCount);
    if (totEl) totEl.textContent = String(cachedEntries.length);

    var filterEl = document.getElementById("aitStudentFilter");
    if (filterEl) {
      var prev = filterEl.value || "__ALL__";
      var names = Object.keys(studentNames).sort();
      filterEl.innerHTML = '<option value="__ALL__">सभी छात्र (' + cachedEntries.length + ')</option>' +
        names.map(function (n) { return '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + '</option>'; }).join("");
      if (prev === "__ALL__" || names.indexOf(prev) !== -1) filterEl.value = prev;
    }
  }

  window.loadAiUsageStats = async function () {
    var msg = document.getElementById("aitMsg");
    if (msg) msg.textContent = "लोड हो रहा है...";
    try {
      var res = await fetch(USAGE_URL);
      if (!res.ok) throw new Error("HTTP " + res.status);
      var data = await res.json();
      var arr = [];
      if (data && typeof data === "object") {
        Object.keys(data).forEach(function (k) {
          var v = data[k];
          if (v && typeof v === "object") arr.push(Object.assign({ id: k }, v));
        });
      }
      arr.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      cachedEntries = arr;
      updateKpisAndFilter();
      renderUsageList();
      if (msg) msg.textContent = "";
    } catch (e) {
      if (msg) msg.textContent = "⚠️ डेटा लोड नहीं हो सका। Admin Gmail से लॉगिन पक्का करें और Firebase Rules में ai_usage जोड़ें।";
    }
  };

  async function deleteUsageEntry(id) {
    if (!id || !window.confirm("क्या यह सवाल-जवाब रिकॉर्ड हटाएँ?")) return;
    try {
      var res = await fetch(DB_BASE + "/ai_usage/" + encodeURIComponent(id) + ".json", { method: "DELETE" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      cachedEntries = cachedEntries.filter(function (x) { return x.id !== id; });
      updateKpisAndFilter();
      renderUsageList();
    } catch (e) {
      window.alert("रिकॉर्ड हटाने में समस्या आई।");
    }
  }

  window.clearAllAiUsage = async function () {
    if (!cachedEntries.length) return;
    if (!window.confirm("क्या आप AI Guru के सभी सवाल-जवाब रिकॉर्ड मिटाना चाहते हैं?")) return;
    try {
      var res = await fetch(USAGE_URL, { method: "DELETE" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      cachedEntries = [];
      updateKpisAndFilter();
      renderUsageList();
    } catch (e) {
      window.alert("मिटाने में समस्या आई।");
    }
  };

  function injectAdminCard() {
    var adminSc = document.getElementById("adminScreen");
    if (!adminSc || document.getElementById("aiUsageAdminCard")) return;

    var card = document.createElement("div");
    card.id = "aiUsageAdminCard";
    card.className = "card";
    card.innerHTML =
      '<h3 style="display:flex;align-items:center;">' + aiGuruIconHtml(24) + 'AI Guru Usage &amp; Q&amp;A Review</h3>' +
      '<div class="ait-kpi-grid">' +
      '  <div class="ait-kpi"><span id="aitUniqueStudents" class="ait-kpi-num">0</span><span class="ait-kpi-lbl">कुल छात्र</span></div>' +
      '  <div class="ait-kpi"><span id="aitTodayCount" class="ait-kpi-num">0</span><span class="ait-kpi-lbl">आज के सवाल</span></div>' +
      '  <div class="ait-kpi"><span id="aitTotalCount" class="ait-kpi-num">0</span><span class="ait-kpi-lbl">कुल सवाल</span></div>' +
      '</div>' +
      '<div class="ait-toolbar">' +
      '  <select id="aitStudentFilter"><option value="__ALL__">सभी छात्र</option></select>' +
      '  <button type="button" class="ait-btn" onclick="loadAiUsageStats()">↻ Load</button>' +
      '  <button type="button" class="ait-btn danger" onclick="clearAllAiUsage()">🗑️ Clear</button>' +
      '</div>' +
      '<p id="aitMsg" style="font-size:11.5px;color:#fbbf24;margin:4px 0 8px;"></p>' +
      '<div id="aitFeed" class="ait-feed"><div style="text-align:center;color:#94a3b8;font-size:12px;padding:12px;">रिपोर्ट देखने के लिए <b>↻ Load</b> दबाएँ।</div></div>';

    adminSc.appendChild(card);
    setTimeout(function () { var im = document.querySelector('#aiGuruFloat img'); var sl = card.querySelector('.ait-ai-slot'); if (im && im.src && sl) { var e = document.createElement('img'); e.src = im.src; e.alt = 'AI Guru'; e.style.cssText = 'width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;'; sl.parentNode.replaceChild(e, sl); } }, 600);

    var filterEl = document.getElementById("aitStudentFilter");
    if (filterEl) filterEl.onchange = renderUsageList;
  }

  function init() {
    ensureStyles();
    installUsageInterceptor();
    injectAdminCard();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
