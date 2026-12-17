/* Focus Board - Professional Online AI Guru + Persistent Chat History + Draggable Bubble (v7) */
(function () {
  var POS_KEY = "focusBoardAiBubblePos";
  var HIST_KEY = "focusBoardAiGuruHistory_v1";
  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";
  var MAX_STORED = 80;
  var MAX_CONTEXT = 14;
  var isBusy = false;

  /* ---------- STYLES ---------- */
  function ensureStyles() {
    if (document.getElementById("aiProStyles")) return;
    var st = document.createElement("style");
    st.id = "aiProStyles";
    st.textContent = `
      /* Floating draggable bubble */
      #aiGuruFloat {
        position: fixed; width: 58px; height: 58px; border-radius: 50%; padding: 0;
        border: 2px solid rgba(165, 180, 252, 0.85);
        background: linear-gradient(145deg, #4f46e5, #7c3aed);
        box-shadow: 0 10px 26px rgba(79, 70, 229, 0.48), 0 0 0 3px rgba(99, 102, 241, 0.18);
        z-index: 9998; cursor: grab; display: flex; align-items: center; justify-content: center;
        overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none;
        transition: box-shadow 0.2s, transform 0.15s;
      }
      #aiGuruFloat.dragging {
        cursor: grabbing; transform: scale(1.07); transition: none;
        box-shadow: 0 14px 32px rgba(79, 70, 229, 0.65), 0 0 0 4px rgba(129, 140, 248, 0.3);
      }
      #aiGuruFloat.snapping { transition: left 0.22s ease, top 0.22s ease, transform 0.15s; }
      #aiGuruFloat svg { width: 100%; height: 100%; pointer-events: none; display: block; }
      #aiGuruFloat.hidden-on-ai { opacity: 0; pointer-events: none; transform: scale(0.75); }

      /* Full-screen Professional AI Guru Mode (hides bottom nav & app header) */
      body.ai-full-open { overflow: hidden; }
      body.ai-full-open #bottomNav,
      body.ai-full-open .bottom-nav,
      body.ai-full-open .app-header { display: none !important; }

      #aiGuruScreen {
        position: fixed; inset: 0; z-index: 9999;
        display: flex; flex-direction: column;
        width: 100vw; height: 100vh; height: 100dvh;
        background: linear-gradient(180deg, #0b1120 0%, #0f172a 100%);
        border: none; border-radius: 0; overflow: hidden;
        padding: 0 !important; margin: 0 !important;
      }
      #aiGuruScreen.hidden { display: none !important; }

      .aig-back-btn {
        width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.22);
        color: #f8fafc; cursor: pointer; padding: 0;
        transition: background 0.15s, transform 0.1s;
      }
      .aig-back-btn:active { background: rgba(79, 70, 229, 0.35); transform: scale(0.94); }

      .aig-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 13px 14px;
        background: rgba(15, 23, 42, 0.96);
        border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        flex-shrink: 0;
      }
      .aig-brand { display: flex; align-items: center; gap: 11px; }
      .aig-avatar-wrap {
        width: 38px; height: 38px; border-radius: 12px; overflow: hidden; flex-shrink: 0;
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
        border: 1px solid rgba(196, 181, 253, 0.35);
        display: flex; align-items: center; justify-content: center;
      }
      .aig-avatar-wrap svg { width: 100%; height: 100%; display: block; }
      .aig-title { margin: 0; font-size: 15.5px; font-weight: 700; color: #f8fafc; letter-spacing: 0.2px; }
      .aig-status {
        display: flex; align-items: center; gap: 6px;
        font-size: 11.5px; color: #94a3b8; margin-top: 1px;
      }
      .aig-dot {
        width: 7px; height: 7px; border-radius: 50%; background: #22c55e;
        box-shadow: 0 0 8px rgba(34, 197, 94, 0.7);
      }
      .aig-clear-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 7px 11px; border-radius: 10px;
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.2);
        color: #cbd5e1; font-size: 11.5px; font-weight: 600;
        cursor: pointer; transition: background 0.15s, border-color 0.15s, color 0.15s;
      }
      .aig-clear-btn:active { background: rgba(239, 68, 68, 0.16); border-color: rgba(248, 113, 113, 0.45); color: #fca5a5; }

      .aig-chips {
        display: flex; gap: 7px; overflow-x: auto; padding: 9px 12px;
        background: rgba(15, 23, 42, 0.6);
        border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        flex-shrink: 0; scrollbar-width: none;
      }
      .aig-chips::-webkit-scrollbar { display: none; }
      .aig-chip {
        white-space: nowrap; flex-shrink: 0;
        padding: 6px 12px; border-radius: 999px;
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.2);
        color: #e2e8f0; font-size: 11.5px; font-weight: 500;
        cursor: pointer; transition: border-color 0.15s, background 0.15s;
      }
      .aig-chip:active { border-color: #818cf8; background: rgba(79, 70, 229, 0.24); }

      #aiChatFeed.aig-feed {
        flex: 1; overflow-y: auto; padding: 14px 12px;
        display: flex; flex-direction: column; gap: 11px;
        background: transparent; margin: 0; max-height: none; border: none;
      }

      .aig-msg-row { display: flex; flex-direction: column; max-width: 88%; }
      .aig-msg-row.user { align-self: flex-end; align-items: flex-end; }
      .aig-msg-row.bot { align-self: flex-start; align-items: flex-start; }

      .aig-bubble {
        padding: 10px 13px; border-radius: 14px;
        font-size: 13.5px; line-height: 1.56;
        word-wrap: break-word; overflow-wrap: anywhere;
      }
      .aig-msg-row.user .aig-bubble {
        background: linear-gradient(135deg, #4f46e5, #6366f1);
        color: #ffffff; border-bottom-right-radius: 4px;
        box-shadow: 0 4px 14px rgba(79, 70, 229, 0.3);
      }
      .aig-msg-row.bot .aig-bubble {
        background: rgba(30, 41, 59, 0.92);
        color: #e2e8f0; border: 1px solid rgba(148, 163, 184, 0.16);
        border-bottom-left-radius: 4px;
      }
      .aig-msg-row.bot .aig-bubble.aig-error {
        background: rgba(69, 10, 10, 0.42);
        border-color: rgba(248, 113, 113, 0.32);
        color: #fecaca;
      }
      .aig-bubble strong { color: #ffffff; font-weight: 700; }
      .aig-bubble code {
        background: rgba(15, 23, 42, 0.75); color: #93c5fd;
        padding: 1px 5px; border-radius: 5px; font-size: 12.2px;
      }
      .aig-meta {
        margin-top: 4px; padding: 0 3px;
        font-size: 10.2px; color: #64748b; font-weight: 500;
      }

      /* Animated thinking state (AI Guru only) */
      .aig-thinking {
        display: inline-flex; align-items: center; gap: 8px;
        color: #cbd5e1; font-size: 13px; font-weight: 500;
      }
      .aig-dots { display: inline-flex; gap: 3px; }
      .aig-dots span {
        width: 5px; height: 5px; border-radius: 50%; background: #818cf8;
        animation: aigPulse 1.2s infinite ease-in-out;
      }
      .aig-dots span:nth-child(2) { animation-delay: 0.18s; }
      .aig-dots span:nth-child(3) { animation-delay: 0.36s; }
      @keyframes aigPulse {
        0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
        40% { transform: scale(1); opacity: 1; }
      }

      .aig-input-bar {
        display: flex; align-items: center; gap: 8px;
        padding: 10px 11px;
        background: rgba(15, 23, 42, 0.96);
        border-top: 1px solid rgba(148, 163, 184, 0.14);
        flex-shrink: 0;
      }
      #aiGuruInput.aig-input {
        flex: 1; margin: 0; padding: 10px 14px;
        border-radius: 12px;
        background: rgba(30, 41, 59, 0.95);
        border: 1px solid rgba(148, 163, 184, 0.22);
        color: #f8fafc; font-size: 13.5px; outline: none;
        transition: border-color 0.15s;
      }
      #aiGuruInput.aig-input:focus { border-color: #818cf8; }
      #aiGuruInput.aig-input::placeholder { color: #64748b; }
      .aig-send-btn {
        width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
        border: none; cursor: pointer;
        background: linear-gradient(135deg, #4f46e5, #6366f1);
        color: #ffffff; display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 12px rgba(79, 70, 229, 0.38);
        transition: opacity 0.15s, transform 0.1s;
      }
      .aig-send-btn:active { transform: scale(0.95); }
      .aig-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .aig-send-btn svg { width: 19px; height: 19px; }

      .aig-welcome {
        text-align: center; padding: 22px 14px 14px;
        border: 1px dashed rgba(148, 163, 184, 0.18);
        border-radius: 14px; background: rgba(30, 41, 59, 0.35);
      }
      .aig-welcome-title { font-size: 15px; font-weight: 700; color: #f8fafc; margin: 0 0 6px; }
      .aig-welcome-sub { font-size: 12.5px; color: #94a3b8; line-height: 1.5; margin: 0; }
    `;
    document.head.appendChild(st);
  }

  /* ---------- AVATAR SVG ---------- */
  function avatarSvg() {
    return (
      '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="AI Guru">' +
      '  <circle cx="50" cy="50" r="50" fill="#ddd6fe"/>' +
      '  <ellipse cx="50" cy="96" rx="28" ry="18" fill="#4f46e5"/>' +
      '  <path d="M41 72 L59 72 L61 84 L50 90 L39 84 Z" fill="#f1c29b"/>' +
      '  <path d="M41 76 Q50 86 59 76 L62 84 L50 91 L38 84 Z" fill="#e0e7ff"/>' +
      '  <rect x="44" y="64" width="12" height="12" rx="5" fill="#e5b08a"/>' +
      '  <circle cx="30" cy="52" r="5.5" fill="#f1c29b"/>' +
      '  <circle cx="70" cy="52" r="5.5" fill="#f1c29b"/>' +
      '  <path d="M31 44 C31 28 69 28 69 44 L69 55 C69 66 59 72 50 72 C41 72 31 66 31 55 Z" fill="#f6cba8"/>' +
      '  <path d="M28 45 C27 25 46 18 65 23 C73 25 76 31 72 44 C68 36 58 33 49 34 C40 35 33 38 28 45 Z" fill="#27272a"/>' +
      '  <path d="M34 31 C45 20 67 22 72 34 C66 28 53 26 42 30 Z" fill="#3f3f46"/>' +
      '  <path d="M36 44 Q41 42 46 44" stroke="#27272a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '  <path d="M54 44 Q59 42 64 44" stroke="#27272a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '  <rect x="34" y="47" width="13" height="10" rx="4" fill="#ffffff" fill-opacity="0.35" stroke="#18181b" stroke-width="2.2"/>' +
      '  <rect x="53" y="47" width="13" height="10" rx="4" fill="#ffffff" fill-opacity="0.35" stroke="#18181b" stroke-width="2.2"/>' +
      '  <line x1="47" y1="51.5" x2="53" y2="51.5" stroke="#18181b" stroke-width="2.2"/>' +
      '  <line x1="31" y1="50" x2="34" y2="50" stroke="#18181b" stroke-width="2"/>' +
      '  <line x1="66" y1="50" x2="69" y2="50" stroke="#18181b" stroke-width="2"/>' +
      '  <circle cx="40.5" cy="52" r="2.2" fill="#18181b"/>' +
      '  <circle cx="59.5" cy="52" r="2.2" fill="#18181b"/>' +
      '  <circle cx="41.2" cy="51.2" r="0.7" fill="#ffffff"/>' +
      '  <circle cx="60.2" cy="51.2" r="0.7" fill="#ffffff"/>' +
      '  <path d="M50 54 L49 59 L51.5 59.5" stroke="#d49b76" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '  <path d="M44 63 Q50 67.5 56 63" stroke="#9a5d42" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /* ---------- HELPERS ---------- */
  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatReply(text) {
    var safe = escapeHtml(String(text || ""));
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/^\s*[\*\-]\s+/gm, "• ");
    safe = safe.replace(/\n/g, "<br>");
    return safe;
  }

  function nowTime() {
    try {
      return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  /* ---------- PERSISTENT CHAT HISTORY ---------- */
  function loadHistory() {
    try {
      var raw = localStorage.getItem(HIST_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(arr) {
    try {
      var trimmed = arr.slice(-MAX_STORED);
      localStorage.setItem(HIST_KEY, JSON.stringify(trimmed));
    } catch (e) {}
  }

  var chatHistory = loadHistory();

  /* ---------- PROFESSIONAL UI RENDER ---------- */
  function upgradeAiGuruScreen() {
    var sc = document.getElementById("aiGuruScreen");
    if (!sc || sc.dataset.proReady === "1") return;
    sc.dataset.proReady = "1";

    sc.innerHTML =
      '<div class="aig-header">' +
      '  <div class="aig-brand">' +
      '    <button type="button" class="aig-back-btn" onclick="closeAiGuruFull()" aria-label="Back">' +
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
      '    </button>' +
      '    <div class="aig-avatar-wrap">' + avatarSvg() + '</div>' +
      '    <div>' +
      '      <h2 class="aig-title">AI Guru</h2>' +
      '      <div class="aig-status"><span class="aig-dot"></span><span>Online • Class 12 Arts Mentor</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <button type="button" class="aig-clear-btn" onclick="clearAiGuruHistory()" title="Clear Chat">' +
      '    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4h6v2"></path></svg>' +
      '    <span>New Chat</span>' +
      '  </button>' +
      '</div>' +
      '<div class="aig-chips">' +
      '  <button type="button" class="aig-chip" onclick="askQuickGuru(\'हड़प्पा सभ्यता के मुख्य बिंदु संक्षेप में बताइए\')">हड़प्पा सभ्यता</button>' +
      '  <button type="button" class="aig-chip" onclick="askQuickGuru(\'भारतीय संविधान के प्रमुख मौलिक अधिकार बताइए\')">मौलिक अधिकार</button>' +
      '  <button type="button" class="aig-chip" onclick="askQuickGuru(\'शीत युद्ध के मुख्य कारण क्या थे?\')">शीत युद्ध</button>' +
      '  <button type="button" class="aig-chip" onclick="askQuickGuru(\'बिहार बोर्ड Class 12 Arts की तैयारी कैसे करें?\')">Exam Strategy</button>' +
      '</div>' +
      '<div id="aiChatFeed" class="aig-feed"></div>' +
      '<div class="aig-input-bar">' +
      '  <input type="text" id="aiGuruInput" class="aig-input" placeholder="अपना सवाल यहाँ लिखें..." autocomplete="off" onkeydown="if(event.key===\'Enter\') askAiGuru()" />' +
      '  <button type="button" id="aiGuruSendBtn" class="aig-send-btn" onclick="askAiGuru()" aria-label="Send">' +
      '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>' +
      '  </button>' +
      '</div>';

    renderAllHistory();
  }

  function appendMessageRow(role, text, timeStr, isError) {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return;

    var welcome = feed.querySelector(".aig-welcome");
    if (welcome) welcome.remove();

    var row = document.createElement("div");
    row.className = "aig-msg-row " + (role === "user" ? "user" : "bot");

    var bubble = document.createElement("div");
    bubble.className = "aig-bubble" + (isError ? " aig-error" : "");
    if (role === "user") bubble.textContent = text;
    else bubble.innerHTML = formatReply(text);

    var meta = document.createElement("div");
    meta.className = "aig-meta";
    var label = role === "user" ? "आप" : "AI Guru";
    meta.textContent = timeStr ? (label + " • " + timeStr) : label;

    row.appendChild(bubble);
    row.appendChild(meta);
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  function renderAllHistory() {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return;
    feed.innerHTML = "";

    if (!chatHistory || chatHistory.length === 0) {
      feed.innerHTML =
        '<div class="aig-welcome">' +
        '  <p class="aig-welcome-title">AI Guru में आपका स्वागत है</p>' +
        '  <p class="aig-welcome-sub">History, Geography, Political Science और Hindi के किसी भी सवाल, नोट्स या डाउट को पूछें। आपकी पूरी बातचीत यहाँ अपने-आप सेव रहेगी।</p>' +
        '</div>';
      return;
    }

    chatHistory.forEach(function (item) {
      if (!item || !item.text) return;
      appendMessageRow(item.role === "user" ? "user" : "bot", item.text, item.time || "", false);
    });
  }

  /* ---------- CLEAR CHAT ---------- */
  window.clearAiGuruHistory = function () {
    if (!chatHistory.length) return;
    if (!window.confirm("क्या आप AI Guru की पूरी चैट हिस्ट्री साफ़ करना चाहते हैं?")) return;
    chatHistory = [];
    try { localStorage.removeItem(HIST_KEY); } catch (e) {}
    renderAllHistory();
  };

  /* ---------- ONLINE AI GURU CALL (AUTO-WAIT & RETRY ON SLOW/DROP NETWORK) ---------- */
  function setSendDisabled(disabled) {
    var btn = document.getElementById("aiGuruSendBtn");
    if (btn) btn.disabled = !!disabled;
  }

  function makeThinkingEl(label) {
    var row = document.createElement("div");
    row.className = "aig-msg-row bot";
    row.innerHTML =
      '<div class="aig-bubble">' +
      '  <div class="aig-thinking"><span class="aig-think-text">' + escapeHtml(label) + '</span><span class="aig-dots"><span></span><span></span><span></span></span></div>' +
      '</div>';
    return row;
  }

  function updateThinkingText(row, label) {
    if (!row) return;
    var el = row.querySelector(".aig-think-text");
    if (el) el.textContent = label;
  }

  function sendWithAutoWait(contents, typingRow, onSuccess, onFinalFail) {
    var startedAt = Date.now();
    var MAX_WAIT_MS = 120000; // Wait calmly up to 2 minutes for internet
    var ATTEMPT_TIMEOUT_MS = 30000;
    var RETRY_DELAY_MS = 3000;
    var finished = false;
    var retryTimer = null;
    var onlineHandler = null;
    var waitHintTimer = setTimeout(function () {
      if (!finished) updateThinkingText(typingRow, "बेहतर नेटवर्क का इंतज़ार कर रहा है");
    }, 10000);

    function cleanup() {
      finished = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (waitHintTimer) clearTimeout(waitHintTimer);
      if (onlineHandler) window.removeEventListener("online", onlineHandler);
    }

    function scheduleRetry() {
      if (finished) return;
      if (Date.now() - startedAt >= MAX_WAIT_MS) {
        cleanup();
        onFinalFail();
        return;
      }
      updateThinkingText(typingRow, "बेहतर नेटवर्क का इंतज़ार कर रहा है");
      if (!onlineHandler) {
        onlineHandler = function () {
          if (finished) return;
          if (retryTimer) clearTimeout(retryTimer);
          updateThinkingText(typingRow, "AI Guru सोच रहा है");
          attempt();
        };
        window.addEventListener("online", onlineHandler);
      }
      retryTimer = setTimeout(function () {
        if (finished) return;
        if (navigator.onLine) updateThinkingText(typingRow, "AI Guru सोच रहा है");
        attempt();
      }, RETRY_DELAY_MS);
    }

    function attempt() {
      if (finished) return;
      if (Date.now() - startedAt >= MAX_WAIT_MS) {
        cleanup();
        onFinalFail();
        return;
      }

      var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
      var tOut = ctrl ? setTimeout(function () { ctrl.abort(); }, ATTEMPT_TIMEOUT_MS) : null;

      fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: contents }),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (tOut) clearTimeout(tOut);
          var reply = (data && typeof data.reply === "string") ? data.reply.trim() : "";
          if (!reply || reply.indexOf("Maaf kijiye, abhi jawab nahi mil paya") === 0) {
            throw new Error("Empty reply");
          }
          cleanup();
          onSuccess(reply);
        })
        .catch(function () {
          if (tOut) clearTimeout(tOut);
          scheduleRetry();
        });
    }

    attempt();
  }

  window.retryLastAiGuru = function (btnEl) {
    if (isBusy) return;
    var row = btnEl && btnEl.closest ? btnEl.closest(".aig-msg-row") : null;
    if (row && row.parentNode) row.parentNode.removeChild(row);
    if (!chatHistory.length) return;
    isBusy = true;
    setSendDisabled(true);
    var feed = document.getElementById("aiChatFeed");
    var typingRow = makeThinkingEl("AI Guru सोच रहा है");
    if (feed) { feed.appendChild(typingRow); feed.scrollTop = feed.scrollHeight; }
    var contents = chatHistory.slice(-MAX_CONTEXT).map(function (m) {
      return { role: m.role === "user" ? "user" : "model", parts: [{ text: String(m.text || "") }] };
    });
    sendWithAutoWait(
      contents,
      typingRow,
      function (reply) {
        if (typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
        var tBot = nowTime();
        chatHistory.push({ role: "model", text: reply, time: tBot });
        saveHistory(chatHistory);
        appendMessageRow("bot", reply, tBot, false);
        isBusy = false; setSendDisabled(false);
      },
      function () {
        if (typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
        showRetryError();
        isBusy = false; setSendDisabled(false);
      }
    );
  };

  function showRetryError() {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return;
    var row = document.createElement("div");
    row.className = "aig-msg-row bot";
    row.innerHTML =
      '<div class="aig-bubble aig-error">' +
      '  लंबे समय से नेटवर्क उपलब्ध नहीं हो पाया। जब इंटरनेट आ जाए तो नीचे दबाएँ:<br>' +
      '  <button type="button" onclick="retryLastAiGuru(this)" style="margin-top:8px;padding:6px 12px;border-radius:8px;border:1px solid rgba(252,165,165,0.45);background:rgba(127,29,29,0.5);color:#fee2e2;font-size:12px;font-weight:600;cursor:pointer;">↻ दोबारा प्रयास करें</button>' +
      '</div>' +
      '<div class="aig-meta">AI Guru • ' + escapeHtml(nowTime()) + '</div>';
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  window.askAiGuru = function () {
    if (isBusy) return;
    upgradeAiGuruScreen();

    var inp = document.getElementById("aiGuruInput");
    if (!inp) return;
    var q = inp.value.trim();
    if (!q) return;

    inp.value = "";
    var tUser = nowTime();

    // Save user message immediately to persistent history
    chatHistory.push({ role: "user", text: q, time: tUser });
    saveHistory(chatHistory);
    appendMessageRow("user", q, tUser, false);

    isBusy = true;
    setSendDisabled(true);

    var feed = document.getElementById("aiChatFeed");
    var typingRow = makeThinkingEl("AI Guru सोच रहा है");
    if (feed) {
      feed.appendChild(typingRow);
      feed.scrollTop = feed.scrollHeight;
    }

    var contents = chatHistory.slice(-MAX_CONTEXT).map(function (m) {
      return {
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: String(m.text || "") }]
      };
    });

    sendWithAutoWait(
      contents,
      typingRow,
      function (reply) {
        if (typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
        var tBot = nowTime();
        chatHistory.push({ role: "model", text: reply, time: tBot });
        saveHistory(chatHistory);
        appendMessageRow("bot", reply, tBot, false);
        isBusy = false;
        setSendDisabled(false);
        var box = document.getElementById("aiGuruInput");
        if (box) box.focus();
      },
      function () {
        if (typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
        showRetryError();
        isBusy = false;
        setSendDisabled(false);
      }
    );
  };

    window.askQuickGuru = function (text) {
    upgradeAiGuruScreen();
    var inp = document.getElementById("aiGuruInput");
    if (inp) {
      inp.value = text;
      window.askAiGuru();
    }
  };

  /* ---------- DRAGGABLE FLOATING BUBBLE ---------- */
  function loadPos() {
    try {
      var p = JSON.parse(localStorage.getItem(POS_KEY));
      if (p && typeof p.left === "number" && typeof p.top === "number") return p;
    } catch (e) {}
    return null;
  }
  function savePos(left, top) {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ left: left, top: top })); } catch (e) {}
  }
  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  window.closeAiGuruFull = function () {
    document.body.classList.remove("ai-full-open");
    if (typeof window.switchBottomTab === "function") {
      window.switchBottomTab("home");
    } else if (typeof window.goHome === "function") {
      window.goHome();
    } else {
      var aiSc = document.getElementById("aiGuruScreen");
      if (aiSc) aiSc.classList.add("hidden");
    }
    setTimeout(updateVisibility, 15);
  };

  function updateVisibility() {
    var btn = document.getElementById("aiGuruFloat");
    var aiSc = document.getElementById("aiGuruScreen");
    var isOpen = !!(aiSc && !aiSc.classList.contains("hidden"));
    if (isOpen) {
      upgradeAiGuruScreen();
      document.body.classList.add("ai-full-open");
      if (btn) btn.classList.add("hidden-on-ai");
    } else {
      document.body.classList.remove("ai-full-open");
      if (btn) btn.classList.remove("hidden-on-ai");
    }
  }

  function initAll() {
    ensureStyles();
    upgradeAiGuruScreen();

    if (document.getElementById("aiGuruFloat")) return;

    var btn = document.createElement("button");
    btn.id = "aiGuruFloat";
    btn.type = "button";
    btn.setAttribute("aria-label", "AI Guru");
    btn.innerHTML = avatarSvg();
    document.body.appendChild(btn);

    var size = 58, margin = 10, bottomGuard = 86;
    var saved = loadPos();
    var maxX = Math.max(margin, window.innerWidth - size - margin);
    var maxY = Math.max(70, window.innerHeight - size - bottomGuard);
    btn.style.left = (saved ? clamp(saved.left, margin, maxX) : maxX) + "px";
    btn.style.top = (saved ? clamp(saved.top, 70, maxY) : maxY - 12) + "px";

    window.addEventListener("resize", function () {
      var curLeft = parseFloat(btn.style.left) || window.innerWidth - size - margin;
      var curTop = parseFloat(btn.style.top) || window.innerHeight - size - bottomGuard;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var my = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(curLeft, margin, mx) + "px";
      btn.style.top = clamp(curTop, 70, my) + "px";
    });

    var dragging = false, moved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

    function onStart(cx, cy) {
      dragging = true; moved = false; startX = cx; startY = cy;
      origLeft = parseFloat(btn.style.left) || 0; origTop = parseFloat(btn.style.top) || 0;
      btn.classList.remove("snapping"); btn.classList.add("dragging");
    }
    function onMove(cx, cy) {
      if (!dragging) return;
      var dx = cx - startX, dy = cy - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var my = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(origLeft + dx, margin, mx) + "px";
      btn.style.top = clamp(origTop + dy, 70, my) + "px";
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false; btn.classList.remove("dragging");
      if (!moved) {
        if (typeof window.switchBottomTab === "function") window.switchBottomTab("ai");
        upgradeAiGuruScreen();
        updateVisibility();
        return;
      }
      var curLeft = parseFloat(btn.style.left) || 0;
      var curTop = parseFloat(btn.style.top) || 70;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var snapLeft = curLeft + size / 2 < window.innerWidth / 2 ? margin : mx;
      btn.classList.add("snapping");
      btn.style.left = snapLeft + "px";
      savePos(snapLeft, curTop);
    }

    if (window.PointerEvent) {
      btn.addEventListener("pointerdown", function (e) {
        btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        onStart(e.clientX, e.clientY);
      });
      btn.addEventListener("pointermove", function (e) {
        if (!dragging) return; e.preventDefault(); onMove(e.clientX, e.clientY);
      });
      btn.addEventListener("pointerup", onEnd);
      btn.addEventListener("pointercancel", onEnd);
    } else {
      btn.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) onStart(t.clientX, t.clientY); }, { passive: true });
      btn.addEventListener("touchmove", function (e) { if (!dragging) return; var t = e.touches[0]; if (t) { e.preventDefault(); onMove(t.clientX, t.clientY); } }, { passive: false });
      btn.addEventListener("touchend", onEnd);
      btn.addEventListener("mousedown", function (e) { onStart(e.clientX, e.clientY); });
      window.addEventListener("mousemove", function (e) { if (dragging) onMove(e.clientX, e.clientY); });
      window.addEventListener("mouseup", onEnd);
    }

    var prevHideAll = window.hideAllScreens;
    window.hideAllScreens = function () {
      if (typeof prevHideAll === "function") prevHideAll();
      setTimeout(updateVisibility, 10);
    };
    var prevSwitch = window.switchBottomTab;
    if (typeof prevSwitch === "function") {
      window.switchBottomTab = function (tab) {
        prevSwitch(tab);
        setTimeout(updateVisibility, 10);
      };
    }
    updateVisibility();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
