/* Focus Board — AI Guru Easy Plugins (No API Required)
 * Features:
 * - '+' popover with Plugins menu & live search
 * - Modes: Normal (Off), Thinking, Study (BSEB), Create task (localStorage), Sketch (Canvas)
 * - Templates: Notes, Flashcards, Timetable
 * - Exports: Documents (.txt/.md), Spreadsheets (.csv), PDF (print view)
 * - API-gated placeholders: Deep research, Create image
 */
(function () {
  "use strict";

  var TASK_KEY = "fb_ai_guru_tasks_v1";
  var ACTIVE_MODE_KEY = "fb_ai_guru_mode_v1";

  var EASY_PLUGINS = [
    { id: "normal", label: "Normal (Off)", badge: "Reset", desc: "Turn off Thinking / Study mode" },
    { id: "thinking", label: "Thinking", badge: "Mode", desc: "Step-by-step reasoning mode" },
    { id: "study", label: "Study", badge: "BSEB", desc: "Class 10/12 notes & MCQ style" },
    { id: "task", label: "Create task", badge: "Save", desc: "Study task & reminder list" },
    { id: "sketch", label: "Sketch", badge: "Canvas", desc: "Rough diagram & drawing pad" },
    { id: "templates", label: "Template Creator", badge: "Docs", desc: "Notes, flashcards & timetable" },
    { id: "docs", label: "Documents", badge: ".MD", desc: "Download study notes file" },
    { id: "sheets", label: "Spreadsheets", badge: ".CSV", desc: "Export table / marks CSV" },
    { id: "pdf", label: "PDF", badge: "Print", desc: "Clean printable study sheet" }
  ];

  var API_PLUGINS = [
    { id: "deep-research", label: "Deep research", badge: "API", requiresApi: true, desc: "Backend search proxy needed" },
    { id: "create-image", label: "Create image", badge: "API", requiresApi: true, desc: "Image API proxy needed" }
  ];

  function loadTasks() {
    try {
      var raw = JSON.parse(localStorage.getItem(TASK_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function saveTasks(list) {
    try {
      localStorage.setItem(TASK_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function getActiveMode() {
    try {
      return localStorage.getItem(ACTIVE_MODE_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function setActiveMode(modeId) {
    var normalized = (modeId === "thinking" || modeId === "study") ? modeId : "";
    try {
      if (normalized) localStorage.setItem(ACTIVE_MODE_KEY, normalized);
      else localStorage.removeItem(ACTIVE_MODE_KEY);
    } catch (e) {}
    window.fbAiGuruActiveMode = normalized;
    window.fbCurrentAiGuruMode = normalized;
    if (typeof window.setAiGuruPluginMode === "function" && window.fbCurrentAiGuruMode !== normalized) {
      window.setAiGuruPluginMode(normalized);
      return;
    }
    window.dispatchEvent(new CustomEvent("fb:ai-mode-change", { detail: { mode: normalized } }));
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function injectStyles() {
    if (document.getElementById("fbAiPluginsCss")) return;
    var css = [
      ".fb-aip-backdrop{position:fixed;inset:0;z-index:100200;background:rgba(2,6,23,0.72);backdrop-filter:blur(4px);display:none;align-items:flex-end;justify-content:center;padding:12px;box-sizing:border-box;}",
      ".fb-aip-backdrop.open{display:flex;}",
      ".fb-aip-sheet{width:100%;max-width:430px;max-height:82vh;overflow-y:auto;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.28);border-radius:20px;padding:14px;box-shadow:0 20px 48px rgba(0,0,0,0.6);}",
      ".fb-aip-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}",
      ".fb-aip-head h3{margin:0;font-size:15px;font-weight:800;}",
      ".fb-aip-close{width:30px;height:30px;border-radius:50%;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#fff;font-size:18px;cursor:pointer;}",
      ".fb-aip-search{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:11px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#f8fafc;font-size:13px;margin-bottom:10px;}",
      ".fb-aip-list{display:flex;flex-direction:column;gap:7px;}",
      ".fb-aip-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:10px 12px;border-radius:13px;border:1px solid rgba(148,163,184,0.18);background:#111c32;color:#f8fafc;cursor:pointer;}",
      ".fb-aip-item.active-mode{border-color:#60a5fa;background:rgba(37,99,235,0.24);}",
      ".fb-aip-item.locked{opacity:0.55;cursor:not-allowed;}",
      ".fb-aip-item strong{display:block;font-size:13px;}",
      ".fb-aip-item small{display:block;font-size:11px;color:#94a3b8;}",
      ".fb-aip-tag{font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(56,189,248,0.16);color:#7dd3fc;border:1px solid rgba(56,189,248,0.35);white-space:nowrap;}",
      ".fb-aip-tag.active{background:rgba(34,197,94,0.2);color:#86efac;border-color:rgba(34,197,94,0.45);}",
      ".fb-aip-tag.api{background:rgba(245,158,11,0.14);color:#fde68a;border-color:rgba(251,191,36,0.35);}",
      ".fb-aip-canvas{width:100%;height:240px;background:#ffffff;border-radius:12px;touch-action:none;display:block;margin:8px 0 10px;}",
      ".fb-aip-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;}",
      ".fb-aip-btn{flex:1;padding:9px 11px;border-radius:10px;border:none;background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;}",
      ".fb-aip-btn.sec{background:#1e293b;border:1px solid rgba(148,163,184,0.35);}",
      ".fb-aip-task{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:#1e293b;margin-bottom:6px;font-size:12.5px;}"
    ].join("\n");
    var style = document.createElement("style");
    style.id = "fbAiPluginsCss";
    style.textContent = css;
    document.head.appendChild(style);
  }

  function ensureSheet() {
    injectStyles();
    var bd = document.getElementById("fbAiPluginsBackdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "fbAiPluginsBackdrop";
    bd.className = "fb-aip-backdrop";
    bd.innerHTML =
      '<div class="fb-aip-sheet">' +
        '<div class="fb-aip-head">' +
          '<h3 id="fbAipTitle">Plugins</h3>' +
          '<button type="button" class="fb-aip-close" id="fbAipClose">×</button>' +
        '</div>' +
        '<div id="fbAipBody"></div>' +
      '</div>';
    document.body.appendChild(bd);
    bd.onclick = function (e) { if (e.target === bd) closeSheet(); };
    document.getElementById("fbAipClose").onclick = closeSheet;
    return bd;
  }

  function closeSheet() {
    var bd = document.getElementById("fbAiPluginsBackdrop");
    if (bd) bd.classList.remove("open");
  }

  function openToolView(title, html, onMount) {
    var bd = ensureSheet();
    document.getElementById("fbAipTitle").textContent = title;
    document.getElementById("fbAipBody").innerHTML = html;
    bd.classList.add("open");
    if (typeof onMount === "function") onMount();
  }

  function openTaskTool() {
    var tasks = loadTasks();
    var rows = tasks.map(function (t, i) {
      return '<div class="fb-aip-task">' +
        '<label style="display:flex;align-items:center;gap:8px;flex:1;cursor:pointer;">' +
          '<input type="checkbox" data-tidx="' + i + '"' + (t.done ? " checked" : "") + ' />' +
          '<span style="' + (t.done ? "text-decoration:line-through;opacity:0.65;" : "") + '">' + t.text + '</span>' +
        '</label>' +
        '<button type="button" data-del="' + i + '" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-weight:800;">×</button>' +
      '</div>';
    }).join("") || '<div style="font-size:12px;color:#94a3b8;margin-bottom:8px;">कोई task नहीं है।</div>';

    openToolView(
      "Create task",
      '<input id="fbTaskInp" class="fb-aip-search" placeholder="जैसे: History Ch 2 revision" />' +
      '<button type="button" id="fbTaskAdd" class="fb-aip-btn" style="width:100%;margin-bottom:10px;">+ Add Task</button>' +
      '<div id="fbTaskList">' + rows + '</div>',
      function () {
        document.getElementById("fbTaskAdd").onclick = function () {
          var inp = document.getElementById("fbTaskInp");
          var val = String((inp && inp.value) || "").trim();
          if (!val) return;
          var list = loadTasks();
          list.unshift({ text: val, done: false });
          saveTasks(list);
          openTaskTool();
        };
        document.querySelectorAll("[data-tidx]").forEach(function (cb) {
          cb.onchange = function () {
            var list = loadTasks();
            var idx = parseInt(cb.getAttribute("data-tidx"), 10);
            if (list[idx]) { list[idx].done = cb.checked; saveTasks(list); openTaskTool(); }
          };
        });
        document.querySelectorAll("[data-del]").forEach(function (btn) {
          btn.onclick = function () {
            var list = loadTasks();
            var idx = parseInt(btn.getAttribute("data-del"), 10);
            list.splice(idx, 1);
            saveTasks(list);
            openTaskTool();
          };
        });
      }
    );
  }

  function openSketchTool() {
    openToolView(
      "Sketch",
      '<canvas id="fbSketchCanvas" class="fb-aip-canvas" width="380" height="240"></canvas>' +
      '<div class="fb-aip-row">' +
        '<button type="button" id="fbSkClear" class="fb-aip-btn sec">Clear</button>' +
        '<button type="button" id="fbSkSave" class="fb-aip-btn">Save PNG</button>' +
      '</div>',
      function () {
        var cv = document.getElementById("fbSketchCanvas");
        var ctx = cv.getContext("2d");
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#0f172a";
        var drawing = false;
        function pos(e) {
          var r = cv.getBoundingClientRect();
          var p = (e.touches && e.touches[0]) || e;
          return { x: (p.clientX - r.left) * (cv.width / r.width), y: (p.clientY - r.top) * (cv.height / r.height) };
        }
        cv.onpointerdown = function (e) { drawing = true; var pt = pos(e); ctx.beginPath(); ctx.moveTo(pt.x, pt.y); };
        cv.onpointermove = function (e) { if (!drawing) return; var pt = pos(e); ctx.lineTo(pt.x, pt.y); ctx.stroke(); };
        window.addEventListener("pointerup", function () { drawing = false; }, { once: true });
        document.getElementById("fbSkClear").onclick = function () { ctx.clearRect(0, 0, cv.width, cv.height); };
        document.getElementById("fbSkSave").onclick = function () {
          var a = document.createElement("a");
          a.download = "focus-board-sketch.png";
          a.href = cv.toDataURL("image/png");
          a.click();
        };
      }
    );
  }

  function openTemplatesTool() {
    openToolView(
      "Template Creator",
      '<div class="fb-aip-list">' +
        '<button type="button" class="fb-aip-item" id="fbTplNotes"><div><strong>Chapter Notes Template</strong><small>Download .md</small></div><span class="fb-aip-tag">.MD</span></button>' +
        '<button type="button" class="fb-aip-item" id="fbTplCards"><div><strong>Flashcards CSV</strong><small>Question / Answer</small></div><span class="fb-aip-tag">.CSV</span></button>' +
        '<button type="button" class="fb-aip-item" id="fbTplTable"><div><strong>Study Timetable CSV</strong><small>Day / Subject / Slot</small></div><span class="fb-aip-tag">.CSV</span></button>' +
      '</div>',
      function () {
        document.getElementById("fbTplNotes").onclick = function () {
          downloadFile("focus-board-notes.md", "# Chapter Notes\n\n## Key Points\n- \n\n## Important Dates / Formulas\n- \n\n## Summary\n", "text/markdown;charset=utf-8");
        };
        document.getElementById("fbTplCards").onclick = function () {
          downloadFile("focus-board-flashcards.csv", "Front,Back\n\"Sample Question\",\"Sample Answer\"\n", "text/csv;charset=utf-8");
        };
        document.getElementById("fbTplTable").onclick = function () {
          downloadFile("focus-board-timetable.csv", "Day,Subject,Topic,Status\nMonday,History,Ch 1,Pending\nTuesday,Geography,Ch 1,Pending\n", "text/csv;charset=utf-8");
        };
      }
    );
  }

  function runPlugin(p) {
    if (p.requiresApi) {
      openToolView(
        p.label,
        '<div style="font-size:13px;line-height:1.55;color:#fde68a;">यह फ़ीचर API proxy setup के बाद चालू होगा। अभी आप आसान client-side plugins (Normal, Thinking, Study, Create task, Sketch, Templates, Docs, CSV, PDF) इस्तेमाल कर सकते हैं।</div>'
      );
      return;
    }
    if (p.id === "normal") {
      setActiveMode("");
      closeSheet();
      return;
    }
    if (p.id === "thinking" || p.id === "study") {
      var cur = getActiveMode();
      setActiveMode(cur === p.id ? "" : p.id);
      closeSheet();
      return;
    }
    if (p.id === "task") return openTaskTool();
    if (p.id === "sketch") return openSketchTool();
    if (p.id === "templates") return openTemplatesTool();
    if (p.id === "docs") {
      downloadFile("ai-guru-notes.txt", "Focus Board AI Guru Notes\n------------------------\n", "text/plain;charset=utf-8");
      closeSheet();
      return;
    }
    if (p.id === "sheets") {
      var tasks = loadTasks();
      var csv = "Task,Done\n" + tasks.map(function (t) { return '"' + String(t.text || "").replace(/"/g, '""') + '",' + (t.done ? "Yes" : "No"); }).join("\n");
      downloadFile("ai-guru-tasks.csv", csv, "text/csv;charset=utf-8");
      closeSheet();
      return;
    }
    if (p.id === "pdf") {
      closeSheet();
      window.print();
    }
  }

  function renderPluginList(query) {
    var q = String(query || "").trim().toLowerCase();
    var activeMode = getActiveMode();
    var all = EASY_PLUGINS.concat(API_PLUGINS).filter(function (p) {
      return !q || p.label.toLowerCase().indexOf(q) !== -1 || p.desc.toLowerCase().indexOf(q) !== -1;
    });
    var html = all.map(function (p) {
      var isActive = (p.id === "thinking" || p.id === "study") && activeMode === p.id;
      var isNormalActive = p.id === "normal" && !activeMode;
      var tagClass = p.requiresApi ? "fb-aip-tag api" : ((isActive || isNormalActive) ? "fb-aip-tag active" : "fb-aip-tag");
      var tagText = isActive ? "Active ×" : (isNormalActive ? "Default" : p.badge);
      return '<button type="button" class="fb-aip-item' + (p.requiresApi ? " locked" : (isActive ? " active-mode" : "")) + '" data-pid="' + p.id + '">' +
        '<div><strong>' + p.label + '</strong><small>' + p.desc + '</small></div>' +
        '<span class="' + tagClass + '">' + tagText + '</span>' +
      '</button>';
    }).join("");
    var listEl = document.getElementById("fbAipList");
    if (!listEl) return;
    listEl.innerHTML = html;
    listEl.querySelectorAll("[data-pid]").forEach(function (btn) {
      var id = btn.getAttribute("data-pid");
      var item = EASY_PLUGINS.concat(API_PLUGINS).find(function (x) { return x.id === id; });
      if (item) btn.onclick = function () { runPlugin(item); };
    });
  }

  window.fbOpenAiPluginsMenu = function () {
    openToolView(
      "Plugins",
      '<input id="fbAipSearch" class="fb-aip-search" placeholder="Type to search plugins..." />' +
      '<div id="fbAipList" class="fb-aip-list"></div>',
      function () {
        var inp = document.getElementById("fbAipSearch");
        renderPluginList("");
        inp.oninput = function () { renderPluginList(inp.value); };
        setTimeout(function () { inp.focus(); }, 50);
      }
    );
  };
})();
