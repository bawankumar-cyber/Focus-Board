/* Focus Board — Universal Daily Study Streak (streak.js v7 + Firebase /users/ Sync)
 * Connected to ALL quiz modes:
 *   1) Normal Chapter Quiz (#quizScreen)
 *   2) Reels Quiz (#fbReelsOverlay)
 *   3) 1v1 Battleground (#fbBattleScreen.open)
 *   4) Focus Power Hub (#fbPowerOverlay — Rapid Fire & 3D Flashcards)
 * Merely opening the app or sitting idle adds 0 seconds.
 * Goal: 15 minutes (900s) of active quiz play per calendar day.
 * Syncs streak to Firebase RTDB (/users/<uid>/streak.json) so logout / Clear Cache never loses it.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "fb_study_streak_v1";
  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var GOAL_SECONDS = 900; // 15 minutes of active quiz play
  var IDLE_LIMIT_MS = 90000; // Stop counting if no touch/click/scroll for 90s
  var lastInteractionTs = Date.now();
  var modalOpen = false;
  var showInfo = false;
  var tickTimer = null;
  var syncing = false;
  var lastPushTs = 0;

  var SOURCE_LABELS = {
    quiz: "📝 क्विज़",
    reels: "🎬 Reels",
    battle: "⚔️ Battle",
    power: "⚡ Power"
  };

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

  function emptySources() {
    return { quiz: 0, reels: 0, battle: 0, power: 0 };
  }

  function rawGet(k) {
    try {
      if (typeof window.fbRawGetItem === "function") return window.fbRawGetItem(k);
      return Storage.prototype.getItem.call(window.localStorage, k);
    } catch (e) {
      try { return window.localStorage.getItem(k); } catch (e2) { return null; }
    }
  }

  function rawSet(k, v) {
    try {
      if (typeof window.fbRawSetItem === "function") {
        window.fbRawSetItem(k, v);
        return;
      }
      Storage.prototype.setItem.call(window.localStorage, k, v);
    } catch (e) {
      try { window.localStorage.setItem(k, v); } catch (e2) {}
    }
  }

  function getCurrentUserId() {
    try {
      if (window.fbCurrentUser && window.fbCurrentUser.id) return String(window.fbCurrentUser.id);
      if (window.currentUser && window.currentUser.id) return String(window.currentUser.id);
      var rawKeys = ["studentProfile", "fb_user", "fb_profile", "safe_login_user"];
      for (var i = 0; i < rawKeys.length; i++) {
        var raw = rawGet(rawKeys[i]);
        if (!raw) continue;
        var obj = JSON.parse(raw);
        if (obj && obj.id) return String(obj.id);
        if (obj && obj.loginName) return "u_" + String(obj.loginName).toLowerCase().trim();
      }
      var directId = rawGet("fb_user_id") || rawGet("userId");
      if (directId) return String(directId);
    } catch (e) {}
    return "";
  }

  function getClassKeySafe() {
    try {
      var profRaw = rawGet("studentProfile");
      if (profRaw) {
        var prof = JSON.parse(profRaw);
        var clsStr = String((prof && (prof.cls || prof.studentClass || prof["class"])) || "").toLowerCase();
        if (clsStr.indexOf("10") !== -1) return "10";
        if (clsStr.indexOf("12") !== -1) return "12";
      }
    } catch (e) {}
    try {
      var sel = String(
        rawGet("fb_selected_class") ||
        rawGet("fbSelectedClass") ||
        rawGet("selectedClass") || ""
      ).toLowerCase();
      if (sel.indexOf("10") !== -1) return "10";
      if (sel.indexOf("12") !== -1) return "12";
    } catch (e) {}
    try {
      if (typeof window.fbGetActiveClassKey === "function") return window.fbGetActiveClassKey();
    } catch (e) {}
    try {
      var sub = document.querySelector(".subtitle");
      if (sub && String(sub.textContent || "").indexOf("10") !== -1) return "10";
    } catch (e) {}
    return "12";
  }

  function getKeyForClass(clsKey) {
    return clsKey === "10" ? (STORAGE_KEY + "__c10") : STORAGE_KEY;
  }

  var activeClassKey = getClassKeySafe();

  function loadState(clsKey) {
    var targetCls = clsKey || activeClassKey || getClassKeySafe();
    var targetKey = getKeyForClass(targetCls);
    var def = {
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: "",
      todayDate: todayKey(),
      todayQuizSeconds: 0,
      todaySources: emptySources(),
      history: {}, // { "YYYY-MM-DD": true }
      ownerCls: targetCls
    };
    try {
      var raw = rawGet(targetKey);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        // Guard against legacy leak where Class 12 streak was copied verbatim into Class 10 bucket
        if (targetCls === "10" && parsed.ownerCls !== "10") {
          try {
            var raw12 = rawGet(STORAGE_KEY);
            if (raw12) {
              var p12 = JSON.parse(raw12);
              if (p12 && Number(p12.streak) > 0 &&
                  Number(p12.streak) === Number(parsed.streak) &&
                  String(p12.lastCompletedDate || "") === String(parsed.lastCompletedDate || "") &&
                  Number(p12.todayQuizSeconds || 0) === Number(parsed.todayQuizSeconds || 0)) {
                return def;
              }
            }
          } catch (e2) {}
        }
        def.streak = Number(parsed.streak) || 0;
        def.bestStreak = Number(parsed.bestStreak) || 0;
        def.lastCompletedDate = String(parsed.lastCompletedDate || "");
        def.todayDate = String(parsed.todayDate || todayKey());
        def.todayQuizSeconds = Number(parsed.todayQuizSeconds) || 0;
        def.history = (parsed.history && typeof parsed.history === "object") ? parsed.history : {};
        def.ownerCls = targetCls;
        if (parsed.todaySources && typeof parsed.todaySources === "object") {
          def.todaySources = {
            quiz: Number(parsed.todaySources.quiz) || 0,
            reels: Number(parsed.todaySources.reels) || 0,
            battle: Number(parsed.todaySources.battle) || 0,
            power: Number(parsed.todaySources.power) || 0
          };
        }
      }
    } catch (e) {}
    return normalizeState(def, targetCls);
  }

  function normalizeState(st, clsKey) {
    var today = todayKey();
    var yest = yesterdayKey();
    var changed = false;

    if (!st.todaySources || typeof st.todaySources !== "object") {
      st.todaySources = emptySources();
      changed = true;
    }

    if (st.todayDate !== today) {
      st.todayDate = today;
      st.todayQuizSeconds = 0;
      st.todaySources = emptySources();
      changed = true;
    }

    // If student missed yesterday AND hasn't completed today, streak resets to 0
    if (st.lastCompletedDate !== today && st.lastCompletedDate !== yest && st.streak > 0) {
      st.streak = 0;
      changed = true;
    }

    if (changed) saveState(st, clsKey || activeClassKey);
    return st;
  }

  function saveState(st, clsKey) {
    try {
      var targetCls = clsKey || activeClassKey;
      if (getClassKeySafe() !== targetCls) return;
      st.ownerCls = targetCls;
      rawSet(getKeyForClass(targetCls), JSON.stringify(st));
    } catch (e) {}
  }

  function pushStreakToFirebase(st, force) {
    var uid = getCurrentUserId();
    if (!uid || !st) return;
    var now = Date.now();
    if (!force && now - lastPushTs < 25000) return;
    lastPushTs = now;

    var url = DB_URL + "/users/" + encodeURIComponent(uid) + "/streak.json";
    var payload = {
      streak: Number(st.streak) || 0,
      bestStreak: Number(st.bestStreak) || 0,
      lastCompletedDate: String(st.lastCompletedDate || ""),
      todayDate: String(st.todayDate || todayKey()),
      todayQuizSeconds: Number(st.todayQuizSeconds) || 0,
      todaySources: st.todaySources || emptySources(),
      history: st.history || {},
      updatedAt: now
    };
    fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(function () {});
  }

  function pullStreakFromFirebase(cb) {
    var uid = getCurrentUserId();
    if (!uid || syncing) {
      if (cb) cb();
      return;
    }
    syncing = true;
    var url = DB_URL + "/users/" + encodeURIComponent(uid) + "/streak.json";
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (remote) {
        syncing = false;
        if (remote && typeof remote === "object") {
          var rStreak = Number(remote.streak) || 0;
          var rBest = Number(remote.bestStreak) || 0;
          var rLast = String(remote.lastCompletedDate || "");
          var lLast = String(state.lastCompletedDate || "");

          if (rLast > lLast || (rLast === lLast && rStreak > state.streak) || (state.streak === 0 && rStreak > 0)) {
            state.streak = rStreak;
            state.bestStreak = Math.max(state.bestStreak, rBest, rStreak);
            state.lastCompletedDate = rLast || lLast;
            if (remote.history && typeof remote.history === "object") {
              state.history = Object.assign({}, state.history || {}, remote.history);
            }
            if (remote.todayDate === todayKey()) {
              state.todayQuizSeconds = Math.max(state.todayQuizSeconds, Number(remote.todayQuizSeconds) || 0);
              if (remote.todaySources && typeof remote.todaySources === "object") {
                state.todaySources = {
                  quiz: Math.max(Number(state.todaySources.quiz) || 0, Number(remote.todaySources.quiz) || 0),
                  reels: Math.max(Number(state.todaySources.reels) || 0, Number(remote.todaySources.reels) || 0),
                  battle: Math.max(Number(state.todaySources.battle) || 0, Number(remote.todaySources.battle) || 0),
                  power: Math.max(Number(state.todaySources.power) || 0, Number(remote.todaySources.power) || 0)
                };
              }
            }
            state = normalizeState(state, activeClassKey);
            saveState(state, activeClassKey);
            updateUI();
          } else if (state.streak > 0 && rStreak === 0) {
            pushStreakToFirebase(state, true);
          }
        } else if (state.streak > 0) {
          pushStreakToFirebase(state, true);
        }
        if (cb) cb();
      })
      .catch(function () {
        syncing = false;
        if (cb) cb();
      });
  }

  var state = loadState(activeClassKey);

  function syncStreakClass() {
    var nowKey = getClassKeySafe();
    if (nowKey !== activeClassKey) {
      activeClassKey = nowKey;
      state = loadState(activeClassKey);
      updateUI();
      return true;
    }
    return false;
  }

  function isVisibleElement(el, requireOpenClass) {
    if (!el) return false;
    if (requireOpenClass && !el.classList.contains("open")) return false;
    if (el.classList.contains("hidden")) return false;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity || "1") === 0) {
      return false;
    }
    return true;
  }

  function getActiveQuizSource() {
    if (document.visibilityState === "hidden") return null;
    if (Date.now() - lastInteractionTs > IDLE_LIMIT_MS) return null;

    // 1) Reels Quiz full-screen feed
    if (isVisibleElement(document.getElementById("fbReelsOverlay"), false)) {
      return "reels";
    }
    // 2) 1v1 Battleground full-screen arena
    if (isVisibleElement(document.getElementById("fbBattleScreen"), true)) {
      return "battle";
    }
    // 3) Focus Power Hub (Rapid Fire / Flashcards / Daily Scratch)
    if (isVisibleElement(document.getElementById("fbPowerOverlay"), false)) {
      return "power";
    }
    // 4) Normal Chapter Quiz Screen
    if (isVisibleElement(document.getElementById("quizScreen"), false)) {
      return "quiz";
    }
    return null;
  }

  function markInteraction() {
    lastInteractionTs = Date.now();
  }

  function recordQuizInteraction(source) {
    markInteraction();
    syncStreakClass();
    state = normalizeState(state, activeClassKey);
    if (isDoneToday()) return;
    var src = (source && SOURCE_LABELS[source]) ? source : (getActiveQuizSource() || "quiz");
    if (!state.todaySources) state.todaySources = emptySources();
    if (src) saveState(state);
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

  function formatCompactTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    if (s < 60) return s + "s";
    var m = Math.floor(s / 60);
    var r = s % 60;
    return r > 0 ? (m + "m " + r + "s") : (m + "m");
  }

  function showCompletionToast() {
    var old = document.getElementById("fbStreakToast");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement("div");
    t.id = "fbStreakToast";
    t.className = "fb-st-toast";
    t.innerHTML = '🔥 <strong>शाबाश!</strong> आज की 15 मिनट स्ट्रीक पूरी हुई! <span>(स्ट्रीक: ' + state.streak + ')</span>';
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 30);
    setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 350);
    }, 3600);
  }

  function tick() {
    if (syncStreakClass()) return;
    state = normalizeState(state, activeClassKey);
    var activeSrc = getActiveQuizSource();
    if (activeSrc && !isDoneToday()) {
      state.todayQuizSeconds = Math.min(GOAL_SECONDS, state.todayQuizSeconds + 1);
      if (!state.todaySources) state.todaySources = emptySources();
      state.todaySources[activeSrc] = (Number(state.todaySources[activeSrc]) || 0) + 1;

      if (state.todayQuizSeconds >= GOAL_SECONDS) {
        var today = todayKey();
        var yest = yesterdayKey();
        state.streak = (state.lastCompletedDate === yest) ? (state.streak + 1) : 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        state.lastCompletedDate = today;
        state.history[today] = true;
        saveState(state);
        pushStreakToFirebase(state, true);
        updateUI();
        showCompletionToast();
      } else {
        if (state.todayQuizSeconds % 5 === 0) saveState(state);
        if (state.todayQuizSeconds % 30 === 0) pushStreakToFirebase(state, false);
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
      ".fb-st-sheet{width:100%;max-width:460px;background:#ffffff;color:#0f172a;border-radius:22px 22px 0 0;padding:18px 20px 26px;text-align:center;box-shadow:0 -10px 40px rgba(0,0,0,0.45);transform:translateY(100%);transition:transform .26s cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;max-height:86vh;overflow-y:auto;}",
      ".fb-st-backdrop.open .fb-st-sheet{transform:translateY(0);}",
      ".fb-st-handle{width:38px;height:4px;border-radius:99px;background:#cbd5e1;margin:0 auto 14px;}",
      ".fb-st-ring-wrap{position:relative;width:132px;height:132px;margin:0 auto 12px;}",
      ".fb-st-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;}",
      ".fb-st-ring-num{font-size:26px;font-weight:800;color:#b45309;line-height:1.1;}",
      ".fb-st-ring-lbl{font-size:10.5px;font-weight:700;color:#92400e;margin-top:2px;}",
      ".fb-st-title{font-size:20px;font-weight:800;color:#0f172a;margin:0 0 6px;}",
      ".fb-st-sub{font-size:12.8px;color:#475569;line-height:1.45;margin:0 0 12px;}",
      ".fb-st-meta{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;}",
      ".fb-st-pill{font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;background:#fef3c7;color:#92400e;}",
      ".fb-st-sources{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 14px;}",
      ".fb-st-src{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:6px 4px;font-size:10px;font-weight:700;color:#475569;display:flex;flex-direction:column;gap:2px;align-items:center;}",
      ".fb-st-src strong{font-size:11px;color:#0f172a;}",
      ".fb-st-src.active{background:#fffbeb;border-color:#f59e0b;color:#92400e;}",
      ".fb-st-src.active strong{color:#b45309;}",
      ".fb-st-days{display:flex;justify-content:center;gap:8px;margin-bottom:16px;}",
      ".fb-st-day{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:700;color:#64748b;}",
      ".fb-st-dot{width:24px;height:24px;border-radius:50%;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:12px;}",
      ".fb-st-dot.done{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;}",
      ".fb-st-btn-pri{width:100%;border:none;border-radius:12px;padding:13px 16px;background:#0f172a;color:#ffffff;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:10px;}",
      ".fb-st-btn-sec{width:100%;border:1px solid #cbd5e1;border-radius:12px;padding:12px 16px;background:#ffffff;color:#0f172a;font-size:14px;font-weight:700;cursor:pointer;}",
      ".fb-st-info{margin-top:12px;padding:11px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;color:#334155;text-align:left;line-height:1.5;}",
      ".fb-st-toast{position:fixed;left:50%;bottom:84px;transform:translate(-50%,16px);opacity:0;z-index:999999;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#0f172a;padding:11px 16px;border-radius:14px;font-size:13px;font-weight:700;box-shadow:0 10px 28px rgba(0,0,0,0.4);max-width:90vw;text-align:center;transition:all .3s ease;pointer-events:none;}",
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

  function buildSourcesHtml() {
    var s = state.todaySources || emptySources();
    var keys = ["quiz", "reels", "battle", "power"];
    var html = '<div class="fb-st-sources">';
    keys.forEach(function (k) {
      var val = Number(s[k]) || 0;
      html += '<div class="fb-st-src' + (val > 0 ? " active" : "") + '">' +
        '<span>' + SOURCE_LABELS[k] + '</span>' +
        '<strong>' + formatCompactTime(val) + '</strong>' +
        '</div>';
    });
    html += '</div>';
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
      ? "शाबाश! आपने आज 15 मिनट क्विज़/प्रैक्टिस पूरी कर ली है। कल फिर खेलकर स्ट्रीक आगे बढ़ाएँ!"
      : "अब <strong>Normal Quiz, Reels Quiz, 1v1 Battleground</strong> या <strong>Focus Power Hub</strong> — कहीं भी खेलें, आपका 15 मिनट स्ट्रीक अपने आप जुड़ जाएगा! 🔥";

    var strokeColor = done ? "#ea580c" : "#f59e0b";
    var trackColor = done ? "#fed7aa" : "#fef3c7";

    var infoHtml = showInfo
      ? '<div class="fb-st-info"><strong>Universal Streak कैसे काम करती है?</strong><br/>• <strong>Normal Quiz, Reels Quiz, 1v1 Battleground</strong> और <strong>Focus Power Hub</strong> (Rapid Fire & Flashcards) — चारों मोड में सक्रिय रहकर सवाल हल करने पर समय जुड़ेगा।<br/>• सिर्फ़ ऐप खोलकर छोड़ देने पर टाइमर रुक जाएगा।<br/>• हर दिन कुल <strong>15 मिनट</strong> पूरा होते ही आपकी स्ट्रीक +1 बढ़ जाएगी।</div>'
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
          '<div class="fb-st-ring-lbl">/ 15:00 मिनट</div>' +
        '</div>' +
      '</div>' +
      '<h3 class="fb-st-title">' + title + '</h3>' +
      '<p class="fb-st-sub">' + sub + '</p>' +
      '<div class="fb-st-meta">' +
        '<span class="fb-st-pill">🔥 चालू स्ट्रीक: ' + state.streak + ' दिन</span>' +
        '<span class="fb-st-pill">🏆 बेस्ट: ' + state.bestStreak + ' दिन</span>' +
      '</div>' +
      buildSourcesHtml() +
      '<div class="fb-st-days">' + buildLast7DaysHtml() + '</div>' +
      '<button type="button" class="fb-st-btn-pri" id="fbStreakGoBtn">' + (done ? "और प्रैक्टिस करें" : "क्विज़ / Reels शुरू करें") + '</button>' +
      '<button type="button" class="fb-st-btn-sec" id="fbStreakInfoBtn">' + (showInfo ? "जानकारी छुपाएँ" : "Streak कैसे काम करती है?") + '</button>' +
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
    syncStreakClass();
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

  function getStreakSnapshot() {
    syncStreakClass();
    state = normalizeState(state);
    return {
      streak: state.streak,
      bestStreak: state.bestStreak,
      todayQuizSeconds: state.todayQuizSeconds,
      goalSeconds: GOAL_SECONDS,
      doneToday: isDoneToday(),
      todaySources: state.todaySources || emptySources()
    };
  }

  function init() {
    injectStyles();
    injectHeaderButton();
    ["click", "touchstart", "keydown", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, markInteraction, { passive: true, capture: true });
    });
    if (!tickTimer) {
      tickTimer = setInterval(function () {
        if (syncStreakClass()) return;
        tick();
      }, 1000);
    }
    window.addEventListener("fb:classChanged", function () {
      syncStreakClass();
    });
    window.fbOpenStreakModal = openStreakModal;
    window.fbRecordStreakInteraction = recordQuizInteraction;
    window.fbGetStreakState = getStreakSnapshot;
    window.fbRefreshStreakClass = syncStreakClass;
    window.fbSyncStreakFromCloud = pullStreakFromFirebase;
    window.addEventListener("beforeunload", function () {
      if (!syncStreakClass()) {
        saveState(state);
        pushStreakToFirebase(state, true);
      }
    });

    // Pull latest streak from Firebase on startup (and retry briefly if login loads late)
    pullStreakFromFirebase();
    var tries = 0;
    var syncTimer = setInterval(function () {
      tries++;
      if (getCurrentUserId()) {
        pullStreakFromFirebase();
        clearInterval(syncTimer);
      } else if (tries >= 15) {
        clearInterval(syncTimer);
      }
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
