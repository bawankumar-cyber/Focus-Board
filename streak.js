/* Focus Board — Quiz-Only Daily Study Streak (streak.js v1)
 * Rule: Counts ONLY active seconds spent inside #quizScreen (foreground tab).
 * Merely opening the app or sitting on Home/Notes/AI Guru adds 0 seconds.
 * Goal: 15 minutes (900s) of quiz play per calendar day.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "fb_study_streak_v1";
  var GOAL_SECONDS = 900; // 15 minutes of active quiz play
  var IDLE_LIMIT_MS = 90000; // Stop counting if student doesn't touch screen for 90s inside quiz
  var lastInteractionTs = Date.now();
  var modalOpen = false;
  var showInfo = false;
  var tickTimer = null;

  function todayKey(d) {
    var dt = d || new Date();
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var day = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function yesterdayKey() {
    var dt = new Date();
    dt.setDate(dt.getDate() - 1);
    return todayKey(dt);
  }

  function loadState() {
    var def = {
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: "",
      todayDate: todayKey(),
      todayQuizSeconds: 0,
      history: {} // { "YYYY-MM-DD": true }
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        def.streak = Number(parsed.streak) || 0;
        def.bestStreak = Number(parsed.bestStreak) || 0;
        def.lastCompletedDate = String(parsed.lastCompletedDate || "");
        def.todayDate = String(parsed.todayDate || todayKey());
        def.todayQuizSeconds = Number(parsed.todayQuizSeconds) || 0;
        def.history = (parsed.history && typeof parsed.history === "object") ? parsed.history : {};
      }
    } catch (e) {}
    return normalizeState(def);
  }

  function normalizeState(st) {
    var today = todayKey();
    var yest = yesterdayKey();
    var changed = false;

    if (st.todayDate !== today) {
      st.todayDate = today;
      st.todayQuizSeconds = 0;
      changed = true;
    }

    // If student missed yesterday AND hasn't completed today, streak resets to 0
    if (st.lastCompletedDate !== today && st.lastCompletedDate !== yest && st.streak > 0) {
      st.streak = 0;
      changed = true;
    }

    if (changed) saveState(st);
    return st;
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  var state = loadState();

  function isQuizActive() {
    if (document.visibilityState === "hidden") return false;
    var quizEl = document.getElementById("quizScreen");
    if (!quizEl) return false;
    if (quizEl.classList.contains("hidden")) return false;
    var style = window.getComputedStyle(quizEl);
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (Date.now() - lastInteractionTs > IDLE_LIMIT_MS) return false;
    return true;
  }

  function markInteraction() {
    lastInteractionTs = Date.now();
  }

  function isDoneToday() {
    return state.lastCompletedDate === todayKey();
  }

  function formatMMSS(sec) {
    var s = Math.max(0, Math.min(GOAL_SECONDS, Math.floor(sec)));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function showCompletionToast() {
    var old = document.getElementById("fbStreakToast");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement("div");
    t.id = "fbStreakToast";
    t.className = "fb-st-toast";
    t.innerHTML = '🔥 <strong>शाबाश!</strong> आज की 15 मिनट क्विज़ स्ट्रीक पूरी हुई! <span>(स्ट्रीक: ' + state.streak + ')</span>';
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 30);
    setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 350);
    }, 3600);
  }

  function tick() {
    state = normalizeState(state);
    if (isQuizActive() && !isDoneToday()) {
      state.todayQuizSeconds = Math.min(GOAL_SECONDS, state.todayQuizSeconds + 1);
      if (state.todayQuizSeconds >= GOAL_SECONDS) {
        var today = todayKey();
        var yest = yesterdayKey();
        state.streak = (state.lastCompletedDate === yest) ? (state.streak + 1) : 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        state.lastCompletedDate = today;
        state.history[today] = true;
        saveState(state);
        updateUI();
        showCompletionToast();
      } else {
        if (state.todayQuizSeconds % 5 === 0) saveState(state);
        if (modalOpen) updateModalContent();
      }
    }
    updateHeaderBadge();
  }

  function injectStyles() {
    if (document.getElementById("fbStreakStyles")) return;
    var css = [
      ".fb-streak-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.75);color:#cbd5e1;border-radius:999px;padding:4px 9px;font-size:12px;font-weight:800;cursor:pointer;line-height:1;transition:all .2s ease;-webkit-tap-highlight-color:transparent;}",
      ".fb-streak-btn .fb-st-ico{font-size:14px;filter:grayscale(1) opacity(0.75);transition:filter .2s ease,transform .2s ease;}",
      ".fb-streak-btn.active{border-color:rgba(245,158,11,0.75);background:linear-gradient(135deg,rgba(245,158,11,0.22),rgba(234,88,12,0.22));color:#fde68a;box-shadow:0 0 12px rgba(245,158,11,0.3);}",
      ".fb-streak-btn.active .fb-st-ico{filter:none;transform:scale(1.08);}",
      ".fb-st-backdrop{position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.68);backdrop-filter:blur(4px);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;opacity:0;pointer-events:none;transition:opacity .22s ease;}",
      ".fb-st-backdrop.open{opacity:1;pointer-events:auto;}",
      ".fb-st-close{width:40px;height:40px;border-radius:50%;border:none;background:#ffffff;color:#0f172a;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:10px;box-shadow:0 6px 20px rgba(0,0,0,0.35);cursor:pointer;transform:translateY(24px);transition:transform .25s ease;}",
      ".fb-st-backdrop.open .fb-st-close{transform:translateY(0);}",
      ".fb-st-sheet{width:100%;max-width:460px;background:#ffffff;color:#0f172a;border-radius:22px 22px 0 0;padding:18px 20px 26px;text-align:center;box-shadow:0 -10px 40px rgba(0,0,0,0.45);transform:translateY(100%);transition:transform .26s cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;}",
      ".fb-st-backdrop.open .fb-st-sheet{transform:translateY(0);}",
      ".fb-st-handle{width:38px;height:4px;border-radius:99px;background:#cbd5e1;margin:0 auto 14px;}",
      ".fb-st-ring-wrap{position:relative;width:132px;height:132px;margin:0 auto 12px;}",
      ".fb-st-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;}",
      ".fb-st-ring-num{font-size:26px;font-weight:800;color:#b45309;line-height:1.1;}",
      ".fb-st-ring-lbl{font-size:11px;font-weight:700;color:#92400e;margin-top:2px;}",
      ".fb-st-title{font-size:20px;font-weight:800;color:#0f172a;margin:0 0 6px;}",
      ".fb-st-sub{font-size:13px;color:#475569;line-height:1.45;margin:0 0 12px;}",
      ".fb-st-meta{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;}",
      ".fb-st-pill{font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;background:#fef3c7;color:#92400e;}",
      ".fb-st-days{display:flex;justify-content:center;gap:8px;margin-bottom:16px;}",
      ".fb-st-day{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:700;color:#64748b;}",
      ".fb-st-dot{width:24px;height:24px;border-radius:50%;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:12px;}",
      ".fb-st-dot.done{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;}",
      ".fb-st-btn-pri{width:100%;border:none;border-radius:12px;padding:13px 16px;background:#0f172a;color:#ffffff;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:10px;}",
      ".fb-st-btn-sec{width:100%;border:1px solid #cbd5e1;border-radius:12px;padding:12px 16px;background:#ffffff;color:#0f172a;font-size:14px;font-weight:700;cursor:pointer;}",
      ".fb-st-info{margin-top:12px;padding:11px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;color:#334155;text-align:left;line-height:1.5;}",
      ".fb-st-toast{position:fixed;left:50%;bottom:84px;transform:translate(-50%,16px);opacity:0;z-index:99999;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#0f172a;padding:11px 16px;border-radius:14px;font-size:13px;font-weight:700;box-shadow:0 10px 28px rgba(0,0,0,0.4);max-width:90vw;text-align:center;transition:all .3s ease;pointer-events:none;}",
      ".fb-st-toast.show{opacity:1;transform:translate(-50%,0);}"
    ].join("");
    var st = document.createElement("style");
    st.id = "fbStreakStyles";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function injectHeaderButton() {
    if (document.getElementById("fbStreakHeaderBtn")) return;
    var actions = document.querySelector(".header-actions");
    if (!actions) return;

    var btn = document.createElement("button");
    btn.id = "fbStreakHeaderBtn";
    btn.type = "button";
    btn.className = "fb-streak-btn";
    btn.setAttribute("aria-label", "Daily Quiz Streak");
    btn.innerHTML = '<span class="fb-st-ico">🔥</span><span id="fbStreakHeaderCount">0</span>';
    btn.onclick = function () { openStreakModal(); };

    var bell = actions.querySelector(".bell-btn");
    if (bell) actions.insertBefore(btn, bell);
    else actions.appendChild(btn);

    updateHeaderBadge();
  }

  function updateHeaderBadge() {
    var btn = document.getElementById("fbStreakHeaderBtn");
    var cnt = document.getElementById("fbStreakHeaderCount");
    if (!btn || !cnt) return;
    cnt.textContent = String(state.streak || 0);
    if (isDoneToday()) btn.classList.add("active");
    else btn.classList.remove("active");
  }

  function buildLast7DaysHtml() {
    var names = ["र", "सो", "मं", "बु", "गु", "शु", "श"];
    var html = "";
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var k = todayKey(d);
      var done = Boolean(state.history && state.history[k]);
      html += '<div class="fb-st-day">' +
        '<div class="fb-st-dot' + (done ? " done" : "") + '">' + (done ? "🔥" : "") + '</div>' +
        '<span>' + names[d.getDay()] + '</span>' +
        '</div>';
    }
    return html;
  }

  function ensureModal() {
    if (document.getElementById("fbStreakBackdrop")) return;
    var wrap = document.createElement("div");
    wrap.id = "fbStreakBackdrop";
    wrap.className = "fb-st-backdrop";
    wrap.onclick = function (e) { if (e.target === wrap) closeStreakModal(); };
    wrap.innerHTML =
      '<button type="button" class="fb-st-close" id="fbStreakCloseBtn" aria-label="Close">×</button>' +
      '<div class="fb-st-sheet" id="fbStreakSheet"></div>';
    document.body.appendChild(wrap);
    document.getElementById("fbStreakCloseBtn").onclick = closeStreakModal;
  }

  function updateModalContent() {
    var sheet = document.getElementById("fbStreakSheet");
    if (!sheet) return;
    var done = isDoneToday();
    var sec = done ? GOAL_SECONDS : state.todayQuizSeconds;
    var pct = Math.min(1, sec / GOAL_SECONDS);
    var r = 54;
    var circ = 2 * Math.PI * r;
    var dashOff = circ * (1 - pct);

    var title = done
      ? "आज की स्ट्रीक पूरी हुई! 🔥"
      : (state.streak > 0 ? "अपनी स्ट्रीक बनाए रखें!" : "अपनी स्ट्रीक फिर से शुरू करें!");

    var sub = done
      ? "शाबाश! आपने आज 15 मिनट क्विज़ खेल लिया है। कल फिर खेलकर स्ट्रीक आगे बढ़ाएँ!"
      : "आज की स्ट्रीक के लिए <strong>लगातार 15 मिनट क्विज़</strong> खेलना ज़रूरी है।<br/>सिर्फ़ ऐप खोलने से टाइम नहीं जुड़ेगा! 🔥";

    var strokeColor = done ? "#ea580c" : "#f59e0b";
    var trackColor = done ? "#fed7aa" : "#fef3c7";

    var infoHtml = showInfo
      ? '<div class="fb-st-info"><strong>Streak कैसे काम करती है?</strong><br/>• जब आप <strong>क्विज़ स्क्रीन</strong> पर सक्रिय होकर सवाल हल करेंगे, तभी समय जुड़ेगा।<br/>• होम स्क्रीन, नोट्स या ऐप खोलकर छोड़ देने पर टाइमर रुक जाएगा।<br/>• हर दिन <strong>15 मिनट क्विज़</strong> पूरा करने पर आपकी स्ट्रीक +1 बढ़ जाएगी।</div>'
      : "";

    sheet.innerHTML =
      '<div class="fb-st-handle"></div>' +
      '<div class="fb-st-ring-wrap">' +
        '<svg width="132" height="132" viewBox="0 0 132 132" style="transform:rotate(-90deg);">' +
          '<circle cx="66" cy="66" r="' + r + '" fill="#fffbeb" stroke="' + trackColor + '" stroke-width="11"></circle>' +
          '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + strokeColor + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + dashOff.toFixed(1) + '"></circle>' +
        '</svg>' +
        '<div class="fb-st-ring-center">' +
          '<div class="fb-st-ring-num">' + formatMMSS(sec) + '</div>' +
          '<div class="fb-st-ring-lbl">/ 15:00 मिनट क्विज़</div>' +
        '</div>' +
      '</div>' +
      '<h3 class="fb-st-title">' + title + '</h3>' +
      '<p class="fb-st-sub">' + sub + '</p>' +
      '<div class="fb-st-meta">' +
        '<span class="fb-st-pill">🔥 चालू स्ट्रीक: ' + state.streak + ' दिन</span>' +
        '<span class="fb-st-pill">🏆 बेस्ट: ' + state.bestStreak + ' दिन</span>' +
      '</div>' +
      '<div class="fb-st-days">' + buildLast7DaysHtml() + '</div>' +
      '<button type="button" class="fb-st-btn-pri" id="fbStreakGoBtn">' + (done ? "और क्विज़ खेलें" : "क्विज़ शुरू करें") + '</button>' +
      '<button type="button" class="fb-st-btn-sec" id="fbStreakInfoBtn">' + (showInfo ? "जानकारी छुपाएँ" : "Streak क्या है?") + '</button>' +
      infoHtml;

    document.getElementById("fbStreakGoBtn").onclick = function () {
      closeStreakModal();
      if (typeof window.switchBottomTab === "function") {
        window.switchBottomTab("home");
      } else if (typeof window.goHome === "function") {
        window.goHome();
      }
    };
    document.getElementById("fbStreakInfoBtn").onclick = function () {
      showInfo = !showInfo;
      updateModalContent();
    };
  }

  function openStreakModal() {
    state = normalizeState(state);
    ensureModal();
    showInfo = false;
    updateModalContent();
    var bd = document.getElementById("fbStreakBackdrop");
    if (bd) bd.classList.add("open");
    modalOpen = true;
  }

  function closeStreakModal() {
    var bd = document.getElementById("fbStreakBackdrop");
    if (bd) bd.classList.remove("open");
    modalOpen = false;
  }

  function updateUI() {
    updateHeaderBadge();
    if (modalOpen) updateModalContent();
  }

  function init() {
    injectStyles();
    injectHeaderButton();
    ["click", "touchstart", "keydown", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, markInteraction, { passive: true, capture: true });
    });
    if (!tickTimer) {
      tickTimer = setInterval(tick, 1000);
    }
    window.fbOpenStreakModal = openStreakModal;
    window.addEventListener("beforeunload", function () { saveState(state); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
