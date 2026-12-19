/* Focus Board — NotebookLM-style Interactive Chapter Mind Map (mindmap.js v1)
 * - Adds a "🧠 Mind Map" button to every chapter card across Class 12th Arts & Class 10th
 * - 3-layer cache: localStorage (offline) -> Firebase RTDB /mindmaps/ -> AI Guru Worker (generates once, shares with all)
 * - Collapsible horizontal tree with smooth curved SVG Bezier connectors & '>' / '<' toggles
 * - Floating toolbar: Expand/Collapse All, Zoom +, Zoom -, Reset Fit, Download PNG
 * - Zero changes required to script.js or Cloudflare Worker
 */
(function () {
  "use strict";

  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";
  var CACHE_KEY = "fb_mindmap_cache_v2";
  var currentZoom = 1;
  var currentTree = null;
  var currentMeta = { subject: "", chapter: "", cacheId: "" };
  var currentExpandedMap = {}; // nodeId -> boolean

  function getDbBase() {
    if (typeof dbURL !== "undefined" && dbURL) return String(dbURL).replace(/\/+$/, "");
    return "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  }

  function makeSafeKey(subject, chapter) {
    var raw = String(subject || "") + "__" + String(chapter || "");
    raw = raw.trim().toLowerCase().replace(/[.#$\[\]\/\s]+/g, "_").replace(/[^a-z0-9_\-\u0900-\u097f]/g, "");
    return raw.slice(0, 120) || "chapter";
  }

  function readLocalCache() {
    try {
      var obj = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function writeLocalCache(id, data) {
    try {
      var obj = readLocalCache();
      obj[id] = { savedAt: Date.now(), tree: data };
      localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function displaySubject(subj) {
    var s = String(subj || "");
    if (s.indexOf("10_") === 0) return s.slice(3).replace(/SocialScience/, "Social Science");
    return s;
  }

  function detectCurrentSubject() {
    if (typeof currentSubject !== "undefined" && currentSubject) return String(currentSubject);
    var t = document.getElementById("chapterTitle");
    if (t) return t.textContent.replace(/\(.*?\)/g, "").replace(/- Chapters/i, "").trim();
    return "General";
  }

  function injectStyles() {
    if (document.getElementById("fbMindMapStyles")) return;
    var st = document.createElement("style");
    st.id = "fbMindMapStyles";
    st.textContent = `
      #chapterList .chapter-actions,
      .chapter-card .chapter-actions {
        display: grid !important;
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        gap: 5px !important;
        width: 100% !important;
        align-items: stretch !important;
      }
      #chapterList .chapter-actions > button,
      .chapter-card .chapter-actions > button,
      .chapter-card .chapter-actions .dl-mini-btn,
      .chapter-card .chapter-actions .mm-open-btn {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        padding: 7px 3px !important;
        font-size: 10.5px !important;
        line-height: 1.18 !important;
        text-align: center !important;
        white-space: normal !important;
        overflow-wrap: break-word !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }
      .mm-open-btn {
        background: rgba(129, 140, 248, 0.16);
        color: #a5b4fc;
        border: 1px solid rgba(129, 140, 248, 0.45);
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      body.light-mode .mm-open-btn {
        background: #eef2ff;
        color: #4338ca;
        border-color: #a5b4fc;
      }
      .mm-overlay {
        position: fixed;
        inset: 0;
        z-index: 99990;
        background: #14171f;
        color: #f1f5f9;
        display: flex;
        flex-direction: column;
        font-family: system-ui, -apple-system, sans-serif;
      }
      body.light-mode .mm-overlay {
        background: #f8fafc;
        color: #0f172a;
      }
      .mm-overlay.hidden { display: none !important; }
      .mm-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
        background: rgba(15, 23, 42, 0.92);
        flex-shrink: 0;
      }
      body.light-mode .mm-topbar {
        background: #ffffff;
        border-bottom-color: #e2e8f0;
      }
      .mm-top-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }
      .mm-top-title {
        font-size: 15px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mm-top-sub {
        font-size: 11px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mm-icon-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: rgba(30, 41, 59, 0.85);
        color: #e2e8f0;
        font-size: 15px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
      }
      body.light-mode .mm-icon-btn {
        background: #f1f5f9;
        color: #1e293b;
        border-color: #cbd5e1;
      }
      .mm-stage {
        position: relative;
        flex: 1;
        overflow: auto;
        -webkit-overflow-scrolling: touch;
        background: #14171f;
        padding: 20px;
      }
      body.light-mode .mm-stage {
        background: #f1f5f9;
      }
      .mm-float-tools {
        position: fixed;
        left: 12px;
        top: 72px;
        z-index: 99995;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mm-tool-btn {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(24, 29, 39, 0.92);
        color: #e2e8f0;
        font-size: 17px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
      }
      body.light-mode .mm-tool-btn {
        background: #ffffff;
        color: #0f172a;
        border-color: #cbd5e1;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
      }
      .mm-zoom-wrap {
        transform-origin: top left;
        transition: transform 0.16s ease;
        position: relative;
        display: inline-block;
        padding: 24px 48px 60px 64px;
        min-width: 100%;
        box-sizing: border-box;
      }
      .mm-canvas-box {
        position: relative;
        display: inline-block;
      }
      .mm-svg-layer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: visible;
      }
      .mm-node {
        position: absolute;
        display: flex;
        align-items: center;
        gap: 6px;
        z-index: 2;
      }
      .mm-box {
        padding: 10px 14px;
        border-radius: 10px;
        font-size: 13px;
        line-height: 1.38;
        font-weight: 600;
        max-width: 240px;
        box-sizing: border-box;
        word-break: break-word;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: #333b4a;
        color: #f1f5f9;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
      }
      .mm-box.depth-0 {
        background: #44475a;
        border-color: rgba(165, 180, 252, 0.45);
        font-size: 14.5px;
        font-weight: 700;
        max-width: 200px;
      }
      .mm-box.depth-1 {
        background: #2f3846;
        border-color: rgba(129, 140, 248, 0.3);
        max-width: 230px;
      }
      .mm-box.depth-2 {
        background: #1f3330;
        border-color: rgba(52, 211, 153, 0.28);
        color: #d1fae5;
        font-size: 12.5px;
        font-weight: 500;
        max-width: 300px;
      }
      body.light-mode .mm-box.depth-0 {
        background: #e0e7ff;
        color: #1e1b4b;
        border-color: #818cf8;
      }
      body.light-mode .mm-box.depth-1 {
        background: #ffffff;
        color: #0f172a;
        border-color: #94a3b8;
      }
      body.light-mode .mm-box.depth-2 {
        background: #ecfdf5;
        color: #064e3b;
        border-color: #6ee7b7;
      }
      .mm-toggle {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: #3b4454;
        color: #e2e8f0;
        font-size: 12px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        padding: 0;
      }
      body.light-mode .mm-toggle {
        background: #e2e8f0;
        color: #1e293b;
        border-color: #94a3b8;
      }
      .mm-loader {
        padding: 40px 20px;
        text-align: center;
        color: #cbd5e1;
        max-width: 340px;
        margin: 40px auto;
      }
      body.light-mode .mm-loader {
        color: #334155;
      }
      .mm-spinner {
        width: 34px;
        height: 34px;
        border: 3px solid rgba(129, 140, 248, 0.25);
        border-top-color: #818cf8;
        border-radius: 50%;
        animation: mmSpin 0.8s linear infinite;
        margin: 0 auto 14px auto;
      }
      @keyframes mmSpin { to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(st);
  }

  function ensureOverlay() {
    injectStyles();
    var ov = document.getElementById("fbMindMapOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "fbMindMapOverlay";
    ov.className = "mm-overlay hidden";
    ov.innerHTML =
      '<div class="mm-topbar">' +
      '  <div class="mm-top-left">' +
      '    <button type="button" class="mm-icon-btn" onclick="closeMindMap()" title="Back">←</button>' +
      '    <div style="min-width:0;">' +
      '      <div id="mmTopTitle" class="mm-top-title">Mind Map</div>' +
      '      <div id="mmTopSub" class="mm-top-sub">AI Guru • Interactive Mind Map</div>' +
      '    </div>' +
      '  </div>' +
      '  <div style="display:flex;gap:6px;flex-shrink:0;">' +
      '    <button type="button" class="mm-icon-btn" onclick="regenerateMindMap()" title="दोबारा बनाएँ">↻</button>' +
      '    <button type="button" class="mm-icon-btn" onclick="closeMindMap()" title="Close">✕</button>' +
      '  </div>' +
      '</div>' +
      '<div class="mm-float-tools">' +
      '  <button type="button" class="mm-tool-btn" onclick="toggleAllMindMapNodes()" title="Expand / Collapse All">⇅</button>' +
      '  <button type="button" class="mm-tool-btn" onclick="zoomMindMap(0.15)" title="Zoom In">+</button>' +
      '  <button type="button" class="mm-tool-btn" onclick="zoomMindMap(-0.15)" title="Zoom Out">−</button>' +
      '  <button type="button" class="mm-tool-btn" onclick="downloadMindMapPng()" title="Download Image">⬇</button>' +
      '</div>' +
      '<div id="mmStage" class="mm-stage">' +
      '  <div id="mmZoomWrap" class="mm-zoom-wrap"></div>' +
      '</div>';
    document.body.appendChild(ov);
    return ov;
  }

  function extractJsonTree(text) {
    var raw = String(text || "").trim();
    // Strip markdown code fences if present
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    var start = raw.indexOf("{");
    var end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      raw = raw.slice(start, end + 1);
    }
    var parsed = JSON.parse(raw);
    if (!parsed || !parsed.title || !Array.isArray(parsed.children) || parsed.children.length === 0) {
      throw new Error("Invalid mind map JSON");
    }
    return sanitizeNode(parsed, 0);
  }

  function sanitizeNode(node, depth) {
    if (typeof node === "string" || typeof node === "number") {
      return { title: String(node).trim().slice(0, 160) || "बिंदु", children: [] };
    }
    var rawTitle = node && (node.title || node.label || node.name || node.text || node.point || node.heading);
    var title = String(rawTitle || "").trim().slice(0, 160);
    if (!title) title = depth === 0 ? "Chapter" : "मुख्य बिंदु";
    var out = { title: title, children: [] };
    var childArr = node && (node.children || node.points || node.subtopics || node.items);
    if (depth < 2 && Array.isArray(childArr)) {
      var kids = childArr.slice(0, depth === 0 ? 8 : 7);
      for (var i = 0; i < kids.length; i++) {
        if (kids[i] !== null && kids[i] !== undefined) out.children.push(sanitizeNode(kids[i], depth + 1));
      }
    }
    return out;
  }

  function hasCorruptTopicLeaves(tree) {
    var total = 0, bad = 0;
    if (!tree || !Array.isArray(tree.children)) return true;
    for (var i = 0; i < tree.children.length; i++) {
      var kids = (tree.children[i] && tree.children[i].children) || [];
      for (var j = 0; j < kids.length; j++) {
        total++;
        var t = String((kids[j] && kids[j].title) || kids[j] || "").trim();
        if (!t || t === "Topic" || t === "बिंदु") bad++;
      }
    }
    return total > 0 && bad >= Math.ceil(total * 0.5);
  }

  async function generateMindMapViaAi(subject, chapter) {
    var cleanSub = displaySubject(subject);
    var isEnglishSubject = cleanSub.toLowerCase().indexOf("english") !== -1;
    var langNote = isEnglishSubject
      ? "Write branch headings and points in simple, clear English."
      : "Write branch headings and points in simple, clear Hindi (Devanagari script) suitable for Bihar Board exams.";

    var prompt =
      "Create a concise Bihar Board exam revision Mind Map JSON for:\n" +
      "Subject: " + cleanSub + "\n" +
      "Chapter: " + chapter + "\n\n" +
      langNote + "\n" +
      "Return ONLY valid JSON (no markdown, no explanation, no extra text) with this exact structure:\n" +
      '{"title":"' + chapter.replace(/"/g, "'") + '","children":[{"title":"मुख्य बिंदु 1","children":[{"title":"तथ्य: छोटा व सटीक वाक्य"},{"title":"तथ्य 2"}]},{"title":"मुख्य बिंदु 2","children":[{"title":"तथ्य"}]}]}\n' +
      "Rules: 5 to 6 main branches under root. Each main branch must have 3 to 5 crisp, factual sub-points (max 12 words each).";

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
    if (!reply) throw new Error("Empty reply");
    return extractJsonTree(reply);
  }

  async function saveMindMapToFirebase(cacheId, tree) {
    try {
      await fetch(getDbBase() + "/mindmaps/" + encodeURIComponent(cacheId) + ".json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: currentMeta.subject,
          chapter: currentMeta.chapter,
          tree: tree,
          updatedAt: Date.now()
        })
      });
    } catch (e) {}
  }

  function resetExpandedToCollapsed(tree) {
    currentExpandedMap = { "0": true }; // Root open so depth-1 branches show immediately like NotebookLM!
    if (tree && Array.isArray(tree.children)) {
      for (var i = 0; i < tree.children.length; i++) {
        currentExpandedMap["0-" + i] = false; // Depth-1 branches start collapsed with '>' button
      }
    }
  }

  function renderTree() {
    var wrap = document.getElementById("mmZoomWrap");
    if (!wrap || !currentTree) return;

    var isLight = document.body.classList.contains("light-mode");
    var lineColor = isLight ? "#6366f1" : "#8b93f8";

    var boxW0 = 180, boxW1 = 210, boxW2 = 285;
    var gapX = 68, gapY = 14;
    var rootX = 12, col1X = rootX + boxW0 + gapX, col2X = col1X + boxW1 + gapX + 18;

    // Estimate height of a leaf/branch node
    function estHeight(text, maxChars) {
      var len = String(text || "").length;
      var lines = Math.max(1, Math.ceil(len / maxChars));
      return 24 + lines * 18;
    }

    var layoutNodes = [];
    var edges = [];

    var curY = 16;
    var branchCenters = [];
    var branchNodes = [];

    var kids = currentTree.children || [];
    for (var i = 0; i < kids.length; i++) {
      var bId = "0-" + i;
      var b = kids[i];
      var bExpanded = Boolean(currentExpandedMap[bId]);
      var bH = estHeight(b.title, 22);
      var subKids = b.children || [];

      var bY = curY;
      var leafStartY = curY;
      if (bExpanded && subKids.length > 0) {
        var leafYs = [];
        for (var j = 0; j < subKids.length; j++) {
          var lText = subKids[j].title;
          var lH = estHeight(lText, 30);
          var lY = curY;
          leafYs.push({ y: lY, h: lH, mid: lY + lH / 2, text: lText });
          curY += lH + gapY;
        }
        var totalLeavesH = curY - gapY - leafStartY;
        bY = leafStartY + Math.max(0, (totalLeavesH - bH) / 2);

        for (var k = 0; k < leafYs.length; k++) {
          layoutNodes.push({
            id: bId + "-" + k,
            x: col2X,
            y: leafYs[k].y,
            h: leafYs[k].h,
            w: boxW2,
            text: leafYs[k].text,
            depth: 2,
            hasKids: false
          });
          edges.push({
            x1: col1X + boxW1 + 30,
            y1: bY + bH / 2,
            x2: col2X,
            y2: leafYs[k].mid,
            color: isLight ? "#10b981" : "#6ee7b7"
          });
        }
        curY += 18;
      } else {
        curY += bH + 18;
      }

      var bMid = bY + bH / 2;
      branchCenters.push(bMid);
      branchNodes.push({
        id: bId,
        x: col1X,
        y: bY,
        h: bH,
        w: boxW1,
        text: b.title,
        depth: 1,
        hasKids: subKids.length > 0,
        expanded: bExpanded
      });
    }

    var totalH = Math.max(curY + 20, 260);
    var rootH = estHeight(currentTree.title, 18);
    var rootY = branchCenters.length > 0
      ? Math.max(16, (branchCenters[0] + branchCenters[branchCenters.length - 1]) / 2 - rootH / 2)
      : 60;
    var rootMid = rootY + rootH / 2;

    layoutNodes.unshift({
      id: "0",
      x: rootX,
      y: rootY,
      h: rootH,
      w: boxW0,
      text: currentTree.title,
      depth: 0,
      hasKids: kids.length > 0,
      expanded: true
    });

    for (var m = 0; m < branchNodes.length; m++) {
      layoutNodes.push(branchNodes[m]);
      edges.push({
        x1: rootX + boxW0 + 30,
        y1: rootMid,
        x2: col1X,
        y2: branchNodes[m].y + branchNodes[m].h / 2,
        color: lineColor
      });
    }

    var anyExpanded = branchNodes.some(function (n) { return n.expanded; });
    var totalW = anyExpanded ? (col2X + boxW2 + 40) : (col1X + boxW1 + 60);

    var svgPaths = edges.map(function (e) {
      var cx = (e.x1 + e.x2) / 2;
      return '<path d="M ' + e.x1 + ' ' + e.y1 + ' C ' + cx + ' ' + e.y1 + ', ' + cx + ' ' + e.y2 + ', ' + e.x2 + ' ' + e.y2 +
             '" fill="none" stroke="' + e.color + '" stroke-width="1.8" stroke-opacity="0.85" />';
    }).join("");

    var nodesHtml = layoutNodes.map(function (n) {
      var toggleBtn = "";
      if (n.depth === 1 && n.hasKids) {
        toggleBtn = '<button type="button" class="mm-toggle" data-mmid="' + n.id + '">' + (n.expanded ? "&lt;" : "&gt;") + "</button>";
      } else if (n.depth === 0 && n.hasKids) {
        toggleBtn = '<button type="button" class="mm-toggle" onclick="toggleAllMindMapNodes()">' + (anyExpanded ? "&lt;" : "&gt;") + "</button>";
      }
      var escText = String(n.text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return '<div class="mm-node" style="left:' + n.x + 'px;top:' + n.y + 'px;">' +
             '<div class="mm-box depth-' + n.depth + '" style="width:' + n.w + 'px;">' + escText + "</div>" +
             toggleBtn +
             "</div>";
    }).join("");

    wrap.style.transform = "scale(" + currentZoom + ")";
    wrap.innerHTML =
      '<div class="mm-canvas-box" style="width:' + totalW + 'px;height:' + totalH + 'px;">' +
      '<svg class="mm-svg-layer" width="' + totalW + '" height="' + totalH + '">' + svgPaths + "</svg>" +
      nodesHtml +
      "</div>";

    var tBtns = wrap.querySelectorAll(".mm-toggle[data-mmid]");
    for (var t = 0; t < tBtns.length; t++) {
      tBtns[t].onclick = function () {
        var id = this.getAttribute("data-mmid");
        currentExpandedMap[id] = !currentExpandedMap[id];
        renderTree();
      };
    }

    // Store layout snapshot for PNG download
    wrap._mmSnapshot = { nodes: layoutNodes, edges: edges, w: totalW, h: totalH, isLight: isLight };
  }

  function showLoader(msg) {
    var wrap = document.getElementById("mmZoomWrap");
    if (!wrap) return;
    wrap.style.transform = "scale(1)";
    wrap.innerHTML =
      '<div class="mm-loader">' +
      '<div class="mm-spinner"></div>' +
      '<div style="font-size:14px;font-weight:700;margin-bottom:6px;">' + msg + "</div>" +
      '<div style="font-size:12px;opacity:0.75;">पहली बार बनने के बाद यह सभी छात्रों के लिए तुरंत खुलेगा।</div>' +
      "</div>";
  }

  function showError(msg) {
    var wrap = document.getElementById("mmZoomWrap");
    if (!wrap) return;
    wrap.style.transform = "scale(1)";
    wrap.innerHTML =
      '<div class="mm-loader">' +
      '<div style="font-size:28px;margin-bottom:8px;">⚠️</div>' +
      '<div style="font-size:14px;font-weight:700;margin-bottom:10px;">' + msg + "</div>" +
      '<button type="button" class="primary-btn" style="width:auto;padding:8px 18px;" onclick="regenerateMindMap(true)">🔄 फिर कोशिश करें</button>' +
      "</div>";
  }

  window.openChapterMindMap = async function (subject, chapter) {
    var ov = ensureOverlay();
    ov.classList.remove("hidden");
    currentZoom = 1;
    var cacheId = makeSafeKey(subject, chapter);
    currentMeta = { subject: subject, chapter: chapter, cacheId: cacheId };

    var tEl = document.getElementById("mmTopTitle");
    var sEl = document.getElementById("mmTopSub");
    if (tEl) tEl.textContent = chapter;
    if (sEl) sEl.textContent = displaySubject(subject) + " • Interactive Mind Map";

    // 0. Check prebuilt instant Mind Maps first (zero API, instant offline!)
    if (window.PREBUILT_MINDMAPS && window.PREBUILT_MINDMAPS[cacheId]) {
      currentTree = sanitizeNode(window.PREBUILT_MINDMAPS[cacheId], 0);
      resetExpandedToCollapsed(currentTree);
      renderTree();
      return;
    }

    // 1. Check localStorage cache (instant & offline)
    var local = readLocalCache()[cacheId];
    if (local && local.tree && Array.isArray(local.tree.children) && !hasCorruptTopicLeaves(local.tree)) {
      currentTree = sanitizeNode(local.tree, 0);
      resetExpandedToCollapsed(currentTree);
      renderTree();
      return;
    }

    showLoader("Mind Map लोड हो रहा है...");

    // 2. Check Firebase RTDB shared cache (skip corrupted v1 "Topic" entries)
    if (navigator.onLine !== false) {
      try {
        var r = await fetch(getDbBase() + "/mindmaps/" + encodeURIComponent(cacheId) + ".json");
        if (r.ok) {
          var fbData = await r.json();
          if (fbData && fbData.tree && Array.isArray(fbData.tree.children) && !hasCorruptTopicLeaves(fbData.tree)) {
            currentTree = sanitizeNode(fbData.tree, 0);
            writeLocalCache(cacheId, currentTree);
            resetExpandedToCollapsed(currentTree);
            renderTree();
            return;
          }
        }
      } catch (e) {}
    }

    // 3. Generate fresh via AI Guru Worker
    if (navigator.onLine === false) {
      showError("इंटरनेट बंद है! पहली बार Mind Map बनाने के लिए इंटरनेट चालू करें।");
      return;
    }

    showLoader("🧠 AI Guru इस चैप्टर का Mind Map बना रहा है...");
    try {
      var tree = await generateMindMapViaAi(subject, chapter);
      currentTree = tree;
      writeLocalCache(cacheId, tree);
      saveMindMapToFirebase(cacheId, tree);
      resetExpandedToCollapsed(currentTree);
      renderTree();
    } catch (e) {
      showError("अभी Mind Map नहीं बन पाया। कृपया दोबारा कोशिश करें।");
    }
  };

  window.regenerateMindMap = async function (skipConfirm) {
    if (!currentMeta.chapter) return;
    if (!skipConfirm && !confirm("क्या आप AI Guru से इस चैप्टर का नया Mind Map बनवाना चाहते हैं?")) return;
    showLoader("🧠 AI Guru नया Mind Map बना रहा है...");
    try {
      var tree = await generateMindMapViaAi(currentMeta.subject, currentMeta.chapter);
      currentTree = tree;
      writeLocalCache(currentMeta.cacheId, tree);
      saveMindMapToFirebase(currentMeta.cacheId, tree);
      resetExpandedToCollapsed(currentTree);
      renderTree();
    } catch (e) {
      showError("अभी Mind Map नहीं बन पाया। कृपया दोबारा कोशिश करें।");
    }
  };

  window.closeMindMap = function () {
    var ov = document.getElementById("fbMindMapOverlay");
    if (ov) ov.classList.add("hidden");
  };

  window.zoomMindMap = function (delta) {
    currentZoom = Math.max(0.45, Math.min(2.0, Math.round((currentZoom + delta) * 100) / 100));
    var wrap = document.getElementById("mmZoomWrap");
    if (wrap) wrap.style.transform = "scale(" + currentZoom + ")";
  };

  window.toggleAllMindMapNodes = function () {
    if (!currentTree || !Array.isArray(currentTree.children)) return;
    var anyClosed = false;
    for (var i = 0; i < currentTree.children.length; i++) {
      if (!currentExpandedMap["0-" + i]) { anyClosed = true; break; }
    }
    for (var j = 0; j < currentTree.children.length; j++) {
      currentExpandedMap["0-" + j] = anyClosed;
    }
    renderTree();
  };

  window.downloadMindMapPng = function () {
    var wrap = document.getElementById("mmZoomWrap");
    var snap = wrap && wrap._mmSnapshot;
    if (!snap) return;

    var pad = 28;
    var canvas = document.createElement("canvas");
    canvas.width = (snap.w + pad * 2) * 2;
    canvas.height = (snap.h + pad * 2) * 2;
    var ctx = canvas.getContext("2d");
    ctx.scale(2, 2);

    ctx.fillStyle = snap.isLight ? "#f1f5f9" : "#14171f";
    ctx.fillRect(0, 0, snap.w + pad * 2, snap.h + pad * 2);
    ctx.translate(pad, pad);

    // Draw Bezier edges
    snap.edges.forEach(function (e) {
      var cx = (e.x1 + e.x2) / 2;
      ctx.beginPath();
      ctx.moveTo(e.x1, e.y1);
      ctx.bezierCurveTo(cx, e.y1, cx, e.y2, e.x2, e.y2);
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    });

    // Draw nodes
    snap.nodes.forEach(function (n) {
      var bg = snap.isLight
        ? (n.depth === 0 ? "#e0e7ff" : n.depth === 1 ? "#ffffff" : "#ecfdf5")
        : (n.depth === 0 ? "#44475a" : n.depth === 1 ? "#2f3846" : "#1f3330");
      var fg = snap.isLight
        ? (n.depth === 0 ? "#1e1b4b" : n.depth === 1 ? "#0f172a" : "#064e3b")
        : (n.depth === 2 ? "#d1fae5" : "#f1f5f9");
      var bd = snap.isLight ? "#94a3b8" : "rgba(148,163,184,0.35)";

      ctx.fillStyle = bg;
      ctx.strokeStyle = bd;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(n.x, n.y, n.w, n.h, 10);
      } else {
        ctx.rect(n.x, n.y, n.w, n.h);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = (n.depth === 2 ? "500 12px " : "600 13px ") + "sans-serif";
      ctx.textBaseline = "middle";
      var line = String(n.text || "").slice(0, 46);
      ctx.fillText(line, n.x + 12, n.y + n.h / 2, n.w - 24);
    });

    try {
      var a = document.createElement("a");
      a.download = "mindmap_" + (currentMeta.cacheId || "chapter") + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch (e) {}
  };

  /* ---------- AUTO-INJECT 🧠 Mind Map BUTTON ON EVERY CHAPTER CARD ---------- */
  function injectButtons() {
    injectStyles();
    var listDiv = document.getElementById("chapterList");
    if (!listDiv) return;
    var subj = detectCurrentSubject();
    var cards = listDiv.querySelectorAll(".chapter-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var titleEl = card.querySelector("strong");
      var actions = card.querySelector(".chapter-actions");
      if (!titleEl || !actions || actions.querySelector(".mm-open-btn")) continue;

      (function (chName, sName) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mm-open-btn";
        btn.textContent = "🧠 Mind Map";
        btn.onclick = function () {
          window.openChapterMindMap(sName, chName);
        };
        actions.appendChild(btn);
      })(titleEl.textContent.trim(), subj);
    }
  }

  function observeChapterList() {
    var listDiv = document.getElementById("chapterList");
    if (!listDiv || listDiv._mmObserved) return;
    listDiv._mmObserved = true;
    var mo = new MutationObserver(function () {
      injectButtons();
    });
    mo.observe(listDiv, { childList: true });
    injectButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeChapterList);
  } else {
    observeChapterList();
  }
  window.addEventListener("load", observeChapterList);
})();
