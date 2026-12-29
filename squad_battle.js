/* Focus Board — Live Squad Clash Multiplayer (squad_battle.js v=21)
 * Combined release:
 *  1) Intercepts Student ID Modal "Battle" tab (.fb-idm-tab[data-tab="challenge"])
 *     and opens a sleek "Choose Your Battle Mode" popup (1v1, 2v2, 3v3, 4v4, 1v2, 1v4 + Room JOIN).
 *  2) Pro Esports Two-Box Result Screen (Squad A box vs Squad B box, stacked avatars,
 *     center VS + mode pill, dual progress bars, emerald Winner + MVP banner,
 *     Team Comparison table, gold Rematch + dark Exit buttons).
 *  3) Real online multiplayer sync via Firebase RTDB (/id_challenges/squad_rooms/{roomCode}).
 *  4) Host slot always visible & locked; match starts ONLY when ALL slots are full
 *     and ONLY the Host can start.
 *  5) STRICT Class 10th / 12th isolation in Lobby, Subjects, Chapters & Invite Friends drawer.
 *  6) Winner decided by Accuracy (%) so 1v2 / 1v4 matches stay fair (tie-breaker: avg time).
 *  7) One-tap Download PNG & Share Result buttons on Result Screen (auto-loads html2canvas).
 *  8) Added: Last-Question 2x Boss Multiplier + Sound/Vibration/Confetti FX hooks.
 *  9) Fixes: Result scroll-jump guard (__sqResultKey), tick timer lock, clean URL/state reset on exit.
 */
(function () {
  "use strict";
  if (window.__FB_SQUAD_BATTLE_INIT__) return;
  window.__FB_SQUAD_BATTLE_INIT__ = true;

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var ROOM_ROOT = "id_challenges/squad_rooms";
  var PRESENCE_ROOT = "id_challenges/squad_presence";
  var INVITES_ROOT = "id_challenges/squad_invites";
  var REPLIES_ROOT = "id_challenges/squad_invite_replies";
  var INVITE_COOLDOWN_SEC = 10;
  var PRESENCE_PING_MS = 6000;
  var PRESENCE_OFFLINE_MS = 32000;
  var ROOM_PLAYER_TIMEOUT_MS = 32000;
  var DRAWER_REFRESH_MS = 3500;
  var SCREEN_ID = "fbSquadScreen";
  var PICKER_ID = "fbModePickerModal";
  var STYLE_ID = "fbSquadStyles";
  var POLL_MS = 1400;
  var Q_TIME_SEC = 15;

  var __sqResultKey = "";

  var MODES = {
    "1v1": { a: 1, b: 1, label: "1v1", sub: "Classic Duel", tag: "LIVE", color: "#f59e0b", bg: "#2a1e10", pillBg: "#442e14" },
    "2v2": { a: 2, b: 2, label: "2v2", sub: "Duo Clash",    tag: "LIVE", color: "#38bdf8", bg: "#0f223a", pillBg: "#163a5c" },
    "3v3": { a: 3, b: 3, label: "3v3", sub: "Trio Clash",   tag: "LIVE", color: "#2dd4bf", bg: "#0d272a", pillBg: "#124244" },
    "4v4": { a: 4, b: 4, label: "4v4", sub: "Full Squad",   tag: "LIVE", color: "#a855f7", bg: "#231438", pillBg: "#381e58" },
    "1v2": { a: 1, b: 2, label: "1v2", sub: "Solo vs Duo",  tag: "LIVE", color: "#fb923c", bg: "#2e1810", pillBg: "#4c2616" },
    "1v4": { a: 1, b: 4, label: "1v4", sub: "Solo vs 4",    tag: "LIVE", color: "#f43f5e", bg: "#2e1220", pillBg: "#4c1a30" }
  };

  var bypassModePicker = false;

  var state = {
    phase: "lobby",
    roomCode: "",
    room: null,
    isHost: false,
    myKey: "",
    myTeam: "A",
    selectedMode: "2v2",
    selectedSub: "",
    selectedCh: "",
    selectedCount: 10,
    questions: [],
    qIndex: 0,
    correct: 0,
    wrong: 0,
    skipped: 0,
    score: 0,
    totalTimeSec: 0,
    qStartMs: 0,
    timeLeft: Q_TIME_SEC,
    timerId: null,
    pollId: null,
    countdownId: null,
    countdownVal: 3,
    answeredLock: false,
    xpAwarded: false,
    winFxPlayed: false,
    inviteOpen: false,
    inviteTab: "online",
    inviteSearch: "",
    presenceList: [],
    inviteCooldowns: {},
    cooldownTimerId: null,
    presenceTimerId: null,
    invitePollId: null,
    drawerTimerId: null,
    replyPollId: null,
    rejectedBadges: {},
    dismissedInvites: {},
    activeInvite: null,
    notifiedLeftKeys: {},
    opponentLeftModalShown: false
  };

  function playFx(name) {
    try {
      if (window.fbBattleFx && typeof window.fbBattleFx[name] === "function") {
        window.fbBattleFx[name]();
      }
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initials(name) {
    var parts = String(name || "S").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "S";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m > 0 ? (m + "m " + (r < 10 ? "0" : "") + r + "s") : (r + "s");
  }

  function showToast(msg, isErr) {
    ensureContainers();
    var el = document.getElementById("fbSquadToast");
    if (!el) return;
    el.textContent = msg;
    el.className = "fb-sq-toast show " + (isErr ? "err" : "ok");
    clearTimeout(el.__t);
    el.__t = setTimeout(function () { el.className = "fb-sq-toast"; }, isErr ? 4200 : 2600);
  }

  function getActiveClass() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        var ck = String(window.fbGetActiveClassKey());
        if (ck === "10" || ck === "12") return ck;
      }
      if (typeof window.fbGetActiveClass === "function") {
        var c = String(window.fbGetActiveClass());
        if (c === "10" || c === "12") return c;
      }
    } catch (e) {}
    try {
      var profRaw = localStorage.getItem("studentProfile");
      if (profRaw) {
        var prof = JSON.parse(profRaw);
        var clsStr = String((prof && (prof.cls || prof.studentClass || prof["class"])) || "").toLowerCase();
        if (clsStr.indexOf("10") !== -1) return "10";
        if (clsStr.indexOf("12") !== -1) return "12";
      }
    } catch (e) {}
    try {
      var ls = String(
        localStorage.getItem("fb_selected_class") ||
        window.fbSelectedClass ||
        localStorage.getItem("fbSelectedClass") ||
        localStorage.getItem("selectedClass") ||
        localStorage.getItem("fb_active_class_v1") ||
        localStorage.getItem("focusBoardClass") || ""
      ).toLowerCase();
      if (ls.indexOf("10") !== -1) return "10";
      if (ls.indexOf("12") !== -1) return "12";
    } catch (e) {}
    try {
      var fbId = String(localStorage.getItem("fb_account_fbid_v1") || localStorage.getItem("fb_permanent_id_v1") || "").toUpperCase();
      if (fbId.indexOf("FB-10-") === 0) return "10";
      if (fbId.indexOf("FB-12") === 0) return "12";
    } catch (e) {}
    try {
      var sub = document.querySelector(".subtitle");
      if (sub && String(sub.textContent || "").indexOf("10") !== -1) return "10";
    } catch (e) {}
    return "12";
  }

  function getClassLabel(cls) {
    return cls === "10" ? "Class 10th" : "Class 12th Arts";
  }

  function getMe() {
    var prof = {};
    try { prof = JSON.parse(localStorage.getItem("studentProfile") || "{}"); } catch (e) {}
    var fbId = "";
    try {
      fbId = localStorage.getItem("fb_account_fbid_v1") || localStorage.getItem("fb_permanent_id_v1") || "";
    } catch (e) {}
    var key = (fbId || localStorage.getItem("fb_squad_guest_key_v1") || "").replace(/[^A-Za-z0-9_-]/g, "");
    if (!key) {
      key = "G_" + Math.random().toString(36).slice(2, 9).toUpperCase();
      try { localStorage.setItem("fb_squad_guest_key_v1", key); } catch (e) {}
    }
    var avatarId = "";
    try {
      if (typeof window.fbGetMyAvatarId === "function") avatarId = window.fbGetMyAvatarId() || "";
    } catch (e) {}
    return {
      key: key,
      fbId: String(fbId || "").trim().toUpperCase() || ("FB-" + getActiveClass() + "-GUEST"),
      name: String(prof.name || "Student").trim().slice(0, 22) || "Student",
      avatarId: avatarId
    };
  }

  function genRoomCode() {
    return "FB-" + Math.floor(100 + Math.random() * 900);
  }

  function getSubjectsForClass(cls) {
    var out = [];
    if (typeof allQuestions === "undefined" || !allQuestions) return out;
    Object.keys(allQuestions).forEach(function (k) {
      if (cls === "10") {
        if (k.indexOf("10_") === 0) out.push(k);
      } else {
        if (k.indexOf("10_") !== 0) out.push(k);
      }
    });
    return out;
  }

  function displaySubName(subKey) {
    return String(subKey || "").replace(/^10_/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  }

  function getChaptersForSub(subKey) {
    if (typeof allQuestions === "undefined" || !allQuestions || !allQuestions[subKey]) return [];
    return Object.keys(allQuestions[subKey]).filter(function (ch) {
      return Array.isArray(allQuestions[subKey][ch]) && allQuestions[subKey][ch].length > 0;
    });
  }

  function getChapterQuestionCount(subKey, chKey) {
    try {
      if (typeof allQuestions !== "undefined" && allQuestions && allQuestions[subKey] && Array.isArray(allQuestions[subKey][chKey])) {
        return allQuestions[subKey][chKey].filter(function (x) {
          return x && x.q && Array.isArray(x.options) && x.options.length >= 2 && typeof x.answer === "number";
        }).length;
      }
    } catch (e) {}
    return 0;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildQuestions(subKey, chKey) {
    var pool = [];
    try {
      if (typeof allQuestions !== "undefined" && allQuestions && allQuestions[subKey] && Array.isArray(allQuestions[subKey][chKey])) {
        pool = allQuestions[subKey][chKey].filter(function (x) {
          return x && x.q && Array.isArray(x.options) && x.options.length >= 2 && typeof x.answer === "number";
        });
      }
    } catch (e) {}
    return shuffle(pool).map(function (item) {
      return {
        q: String(item.q),
        options: item.options.slice(0, 4).map(String),
        answer: Number(item.answer)
      };
    });
  }

  function avatarCircleHtml(avId, name, extraClass) {
    var cls = "fb-sq-av" + (extraClass ? " " + extraClass : "");
    try {
      if (typeof window.fbGetAvatarHtml === "function" && avId) {
        return '<span class="' + cls + '">' + window.fbGetAvatarHtml(avId) + '</span>';
      }
    } catch (e) {}
    return '<span class="' + cls + ' fb-sq-av-init">' + esc(initials(name)) + '</span>';
  }

  /* ---------- HTML2CANVAS LOADER (FOR DOWNLOAD & SHARE PNG) ---------- */
  function loadHtml2Canvas() {
    return new Promise(function (resolve, reject) {
      if (typeof window.html2canvas === "function") {
        resolve(window.html2canvas);
        return;
      }
      var existing = document.getElementById("fbHtml2CanvasCdn");
      if (existing) {
        existing.addEventListener("load", function () { resolve(window.html2canvas); });
        existing.addEventListener("error", function () { reject(new Error("CDN failed")); });
        return;
      }
      var s = document.createElement("script");
      s.id = "fbHtml2CanvasCdn";
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
      s.async = true;
      s.onload = function () {
        if (typeof window.html2canvas === "function") resolve(window.html2canvas);
        else reject(new Error("html2canvas missing"));
      };
      s.onerror = function () { reject(new Error("CDN load error")); };
      document.head.appendChild(s);
    });
  }

  function captureResultCanvas() {
    var area = document.getElementById("fbSqResultCaptureArea");
    if (!area) return Promise.reject(new Error("No result area"));
    return loadHtml2Canvas().then(function (h2c) {
      return h2c(area, {
        backgroundColor: "#090e1c",
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false
      });
    });
  }

  function downloadResultPng(btn) {
    var oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ बन रहा है..."; }
    captureResultCanvas().then(function (canvas) {
      var dataUrl = canvas.toDataURL("image/png");
      var a = document.createElement("a");
      a.href = dataUrl;
      a.download = "FocusBoard_Result_" + (state.roomCode || "Battle") + ".png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("✅ Result card download हो गया!");
    }).catch(function () {
      showToast("Download के लिए इंटरनेट चेक करें", true);
    }).finally(function () {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    });
  }

  function shareResultCard(btn, summaryText) {
    var oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ तैयार हो रहा..."; }
    captureResultCanvas().then(function (canvas) {
      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) { resolve(blob); }, "image/png");
      });
    }).then(function (blob) {
      var fileName = "FocusBoard_Result_" + (state.roomCode || "Battle") + ".png";
      if (blob && navigator.share && navigator.canShare) {
        var file = new File([blob], fileName, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          return navigator.share({
            title: "Focus Board Battle Result",
            text: summaryText,
            files: [file]
          }).catch(function () {});
        }
      }
      if (navigator.share) {
        return navigator.share({
          title: "Focus Board Battle Result",
          text: summaryText
        }).catch(function () {});
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(summaryText).then(function () {
          showToast("📋 Result कॉपी हो गया! WhatsApp पर शेयर करें।");
        });
      }
      showToast("Result तैयार है!");
    }).catch(function () {
      if (navigator.share) {
        navigator.share({ title: "Focus Board Battle Result", text: summaryText }).catch(function () {});
      } else {
        showToast("Share नहीं हो पाया", true);
      }
    }).finally(function () {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    });
  }

  /* ---------- STYLES ---------- */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#fbModePickerModal { position: fixed; inset: 0; z-index: 99990; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(5, 9, 18, 0.72); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbModePickerModal.open { display: flex; }",
      ".fb-mp-card { width: 100%; max-width: 390px; border-radius: 22px; background: linear-gradient(180deg, #0f1930 0%, #0b1324 100%); border: 1.5px solid rgba(251, 191, 36, 0.78); box-shadow: 0 0 28px rgba(251, 191, 36, 0.22), 0 20px 48px rgba(0, 0, 0, 0.65); padding: 18px 16px 15px; box-sizing: border-box; color: #f8fafc; animation: fbMpPop 0.18s ease-out; }",
      "@keyframes fbMpPop { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }",
      ".fb-mp-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }",
      ".fb-mp-badge { font-size: 9.5px; font-weight: 900; letter-spacing: 0.7px; padding: 4px 10px; border-radius: 999px; background: #442a10; border: 1px solid rgba(251,191,36,0.7); color: #fef08a; }",
      ".fb-mp-close { width: 32px; height: 32px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.38); background: #1e293b; color: #e2e8f0; font-size: 15px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }",
      ".fb-mp-title { font-size: 18px; font-weight: 900; color: #f8fafc; margin: 0 0 3px; }",
      ".fb-mp-sub { font-size: 11.5px; color: #94a3b8; margin: 0 0 13px; }",
      ".fb-mp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 13px; }",
      ".fb-mp-opt { border-radius: 14px; padding: 10px 6px 9px; text-align: center; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; transition: transform 0.14s ease, filter 0.14s ease; box-sizing: border-box; }",
      ".fb-mp-opt:active { transform: scale(0.95); filter: brightness(1.1); }",
      ".fb-mp-opt .tag { font-size: 8px; font-weight: 900; letter-spacing: 0.5px; padding: 2px 7px; border-radius: 99px; }",
      ".fb-mp-opt .lbl { font-size: 20px; font-weight: 900; color: #f8fafc; line-height: 1.08; }",
      ".fb-mp-opt .desc { font-size: 9.5px; color: #cbd5e1; font-weight: 600; }",
      ".fb-mp-join { display: flex; gap: 8px; margin-bottom: 9px; }",
      ".fb-mp-join input { flex: 1; height: 38px; border-radius: 11px; border: 1px solid rgba(100,116,139,0.55); background: #0a101e; color: #f8fafc; padding: 0 11px; font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; box-sizing: border-box; }",
      ".fb-mp-join button { height: 38px; padding: 0 16px; border: none; border-radius: 11px; background: #2563eb; color: #fff; font-size: 12px; font-weight: 900; cursor: pointer; }",
      ".fb-mp-foot { text-align: center; font-size: 10px; color: #94a3b8; }",
      "#fbSquadScreen { position: fixed; inset: 0; z-index: 99992; display: none; flex-direction: column; background: radial-gradient(circle at top, #132145 0%, #090e1c 56%, #060a14 100%); color: #f8fafc; overflow-y: auto; -webkit-overflow-scrolling: touch; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSquadScreen.open { display: flex; }",
      ".fb-sq-wrap { width: 100%; max-width: 460px; margin: 0 auto; padding: 13px 13px 28px; box-sizing: border-box; }",
      ".fb-sq-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 11px; }",
      ".fb-sq-back { height: 33px; padding: 0 11px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.34); background: rgba(22,32,54,0.9); color: #e2e8f0; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }",
      ".fb-sq-title { font-size: 17px; font-weight: 900; color: #fef08a; }",
      ".fb-sq-room-pill { padding: 5px 11px; border-radius: 999px; border: 1.5px solid #38bdf8; background: rgba(12, 34, 58, 0.92); color: #bae6fd; font-size: 11px; font-weight: 800; letter-spacing: 0.35px; white-space: nowrap; cursor: pointer; }",
      ".fb-sq-sub-pill { padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(251,191,36,0.55); background: rgba(38, 30, 22, 0.92); color: #fef08a; font-size: 10.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 72%; }",
      ".fb-sq-card { border-radius: 18px; border: 1.4px solid rgba(56, 75, 110, 0.85); background: rgba(14, 22, 40, 0.92); padding: 12px; margin-bottom: 11px; box-shadow: 0 10px 26px rgba(0,0,0,0.38); }",
      ".fb-sq-modes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }",
      ".fb-sq-mode { height: 37px; border-radius: 11px; border: 1.4px solid rgba(99,130,196,0.45); background: rgba(20,32,66,0.9); color: #e2e8f0; font-size: 13px; font-weight: 800; cursor: pointer; }",
      ".fb-sq-mode.active { border-color: #fbbf24; background: linear-gradient(135deg, rgba(161,138,60,0.55), rgba(113,96,40,0.55)); color: #fef9c3; box-shadow: 0 0 10px rgba(251,191,36,0.28); }",
      ".fb-sq-mode:disabled { opacity: 0.65; cursor: not-allowed; }",
      ".fb-sq-row { display: flex; gap: 8px; margin-bottom: 8px; }",
      ".fb-sq-sel { width: 100%; height: 37px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.32); background: #0a101e; color: #e2e8f0; padding: 0 9px; font-size: 12px; font-weight: 600; box-sizing: border-box; }",
      ".fb-sq-qbadge { height: 37px; min-width: 86px; padding: 0 11px; border-radius: 10px; border: 1px solid rgba(251,191,36,0.52); background: rgba(68,46,20,0.65); color: #fef08a; font-size: 12px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; white-space: nowrap; box-sizing: border-box; }",
      ".fb-sq-teams { display: grid; grid-template-columns: 1fr auto 1fr; align-items: stretch; gap: 7px; margin: 11px 0; }",
      ".fb-sq-team { border-radius: 13px; padding: 8px; min-height: 88px; display: flex; flex-direction: column; gap: 6px; }",
      ".fb-sq-team.a { background: rgba(13, 34, 52, 0.9); border: 1.2px solid rgba(45, 212, 191, 0.65); }",
      ".fb-sq-team.b { background: rgba(38, 18, 36, 0.9); border: 1.2px solid rgba(248, 113, 113, 0.65); }",
      ".fb-sq-team-hd { display: flex; justify-content: space-between; font-size: 10.5px; font-weight: 800; }",
      ".fb-sq-team.a .fb-sq-team-hd { color: #5eead4; }",
      ".fb-sq-team.b .fb-sq-team-hd { color: #fca5a5; }",
      ".fb-sq-vs { display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; color: #fbbf24; }",
      ".fb-sq-slot { display: flex; align-items: center; gap: 6px; padding: 5px 6px; border-radius: 8px; font-size: 10.5px; font-weight: 700; min-height: 29px; box-sizing: border-box; }",
      ".fb-sq-slot.filled.a { background: rgba(20,184,166,0.16); border: 1px solid rgba(45,212,191,0.42); color: #f0fdfa; }",
      ".fb-sq-slot.filled.b { background: rgba(244,63,94,0.16); border: 1px solid rgba(251,113,133,0.42); color: #fff1f2; }",
      ".fb-sq-slot.empty { background: rgba(10,16,28,0.65); border: 1px dashed rgba(148,163,184,0.38); color: #94a3b8; cursor: pointer; justify-content: center; font-weight: 600; }",
      ".fb-sq-av { width: 22px; height: 22px; border-radius: 50%; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1.5px solid rgba(255,255,255,0.75); }",
      ".fb-sq-av img, .fb-sq-av svg { width: 100%; height: 100%; object-fit: cover; display: block; }",
      ".fb-sq-av-init { background: linear-gradient(135deg, #38bdf8, #6366f1); color: #fff; font-size: 10px; font-weight: 900; }",
      ".fb-sq-pname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }",
      ".fb-sq-actions { display: grid; grid-template-columns: 1.12fr 1fr; gap: 9px; margin-top: 9px; }",
      ".fb-sq-btn-start { height: 42px; border: none; border-radius: 12px; background: linear-gradient(135deg, #67e8f9, #38bdf8); color: #082032; font-size: 13px; font-weight: 900; cursor: pointer; }",
      ".fb-sq-btn-start:disabled { opacity: 0.55; cursor: not-allowed; }",
      ".fb-sq-btn-inv { height: 42px; border-radius: 12px; border: 1.5px solid #fbbf24; background: rgba(20,30,56,0.92); color: #fef08a; font-size: 12px; font-weight: 800; cursor: pointer; }",
      ".fb-sq-btn-wa { width: 100%; height: 35px; margin-top: 8px; border-radius: 10px; border: 1px solid rgba(34,197,94,0.55); background: rgba(20,83,45,0.38); color: #bbf7d0; font-size: 11.5px; font-weight: 800; cursor: pointer; }",
      ".fb-sq-joinbar { display: flex; gap: 8px; margin-top: 9px; }",
      ".fb-sq-joinbar input { flex: 1; height: 37px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.35); background: #0a101e; color: #f8fafc; padding: 0 10px; font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; box-sizing: border-box; }",
      ".fb-sq-joinbar button { height: 37px; padding: 0 15px; border: none; border-radius: 10px; background: #2563eb; color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; }",
      ".fb-sq-note { margin-top: 9px; padding: 8px 10px; border-radius: 10px; background: rgba(16,185,129,0.12); border: 1px solid rgba(52,211,153,0.34); color: #a7f3d0; font-size: 10.5px; line-height: 1.4; }",
      ".fb-sq-note.wait { background: rgba(245,158,11,0.12); border: 1px solid rgba(251,191,36,0.42); color: #fde68a; }",
      ".fb-sq-vslive{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin-bottom:12px;}",
      ".fb-sq-vside{background:rgba(15,23,42,.92);border:1px solid rgba(148,163,184,.25);border-radius:14px;padding:9px 8px;text-align:center;min-width:0;}",
      ".fb-sq-vside.me{border-color:rgba(20,184,166,.55);box-shadow:0 0 14px rgba(20,184,166,.12);}",
      ".fb-sq-vside.opp{border-color:rgba(244,63,94,.45);}",
      ".fb-sq-vtop{display:flex;align-items:center;justify-content:center;gap:5px;margin-bottom:4px;}",
      ".fb-sq-gbadge{display:inline-block;font-size:9.5px;font-weight:800;letter-spacing:.4px;padding:2px 6px;border-radius:999px;background:rgba(20,184,166,.18);color:#5eead4;border:1px solid rgba(20,184,166,.4);}",
      ".fb-sq-gbadge.opp{background:rgba(244,63,94,.16);color:#fda4af;border-color:rgba(244,63,94,.35);}",
      ".fb-sq-vav{display:flex;justify-content:center;margin-bottom:3px;}",
      ".fb-sq-vav .fb-sq-av-c,.fb-sq-vav img,.fb-sq-vav svg{width:34px!important;height:34px!important;border-radius:50%;object-fit:cover;}",
      ".fb-sq-vname{font-size:11px;font-weight:700;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sq-vscore{font-size:21px;font-weight:900;color:#fde047;line-height:1.1;margin:2px 0;}",
      ".fb-sq-vprog{font-size:10px;font-weight:700;color:#94a3b8;}",
      ".fb-sq-vmid{display:flex;flex-direction:column;align-items:center;gap:5px;}",
      ".fb-sq-vorb{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(245,158,11,.35);}",
      ".fb-sq-wait{text-align:center;padding:24px 16px;}",
      ".fb-sq-wait-ring{width:54px;height:54px;border-radius:50%;border:4px solid rgba(250,204,21,.2);border-top-color:#facc15;margin:0 auto 14px;animation:fbSqSpin .9s linear infinite;}",
      "@keyframes fbSqSpin{to{transform:rotate(360deg);}}",
      ".fb-sq-wait h2{margin:0 0 6px;font-size:18px;font-weight:800;color:#fff;}",
      ".fb-sq-wait p{margin:0 0 14px;font-size:13px;color:#cbd5e1;}",
      ".fb-sq-wait-btn{margin-top:14px;background:rgba(148,163,184,.14);border:1px solid rgba(148,163,184,.35);color:#cbd5e1;border-radius:11px;padding:9px 14px;font-size:12px;font-weight:700;cursor:pointer;}",
      ".fb-sq-scoreboard { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; margin-bottom: 11px; }",
      ".fb-sq-sbox { border-radius: 12px; padding: 8px 10px; text-align: center; }",
      ".fb-sq-sbox.a { background: rgba(14,48,56,0.88); border: 1px solid rgba(45,212,191,0.65); }",
      ".fb-sq-sbox.b { background: rgba(56,20,40,0.88); border: 1px solid rgba(248,113,113,0.65); }",
      ".fb-sq-sbox .lbl { font-size: 10px; font-weight: 800; opacity: 0.85; }",
      ".fb-sq-sbox .val { font-size: 20px; font-weight: 900; line-height: 1.15; margin-top: 2px; }",
      ".fb-sq-timer { padding: 6px 11px; border-radius: 999px; background: #1e293b; border: 1.5px solid #fbbf24; color: #fef08a; font-size: 13px; font-weight: 900; }",
      ".fb-sq-qcard { border-radius: 16px; background: rgba(15,23,42,0.95); border: 1px solid rgba(148,163,184,0.28); padding: 14px; }",
      ".fb-sq-qmeta { font-size: 11px; font-weight: 800; color: #7dd3fc; margin-bottom: 7px; }",
      ".fb-sq-qtext { font-size: 15px; font-weight: 800; color: #f8fafc; line-height: 1.45; margin-bottom: 12px; }",
      ".fb-sq-opt { width: 100%; text-align: left; padding: 11px 12px; margin-bottom: 8px; border-radius: 11px; border: 1.5px solid rgba(148,163,184,0.28); background: rgba(30,41,59,0.72); color: #f1f5f9; font-size: 13.5px; font-weight: 700; cursor: pointer; display: flex; gap: 9px; align-items: center; }",
      ".fb-sq-opt.correct { border-color: #22c55e; background: rgba(22,163,74,0.28); color: #dcfce7; }",
      ".fb-sq-opt.wrong { border-color: #ef4444; background: rgba(220,38,38,0.26); color: #fee2e2; }",
      ".fb-sq-opt .k { width: 22px; height: 22px; border-radius: 6px; background: rgba(255,255,255,0.1); display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; flex-shrink: 0; }",
      ".fb-sq-cd { text-align: center; padding: 76px 16px; }",
      ".fb-sq-cd-num { font-size: 72px; font-weight: 900; color: #fbbf24; text-shadow: 0 0 28px rgba(251,191,36,0.55); line-height: 1; }",
      ".fb-sq-res-grid { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: stretch; }",
      ".fb-sq-teambox { border-radius: 15px; padding: 10px 8px 9px; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }",
      ".fb-sq-teambox.a { background: linear-gradient(180deg, #0d2638 0%, #0b1c2a 100%); border: 1.5px solid #2dd4bf; }",
      ".fb-sq-teambox.b { background: linear-gradient(180deg, #2b1326 0%, #1d0e1c 100%); border: 1.5px solid #f87171; }",
      ".fb-sq-avstack { display: flex; align-items: center; justify-content: center; margin-bottom: 2px; }",
      ".fb-sq-avstack .fb-sq-av { width: 32px; height: 32px; border-width: 2px; margin-left: -8px; }",
      ".fb-sq-avstack .fb-sq-av:first-child { margin-left: 0; border-color: #fde047; }",
      ".fb-sq-tb-label { font-size: 11px; font-weight: 900; letter-spacing: 0.6px; }",
      ".fb-sq-teambox.a .fb-sq-tb-label { color: #5eead4; }",
      ".fb-sq-teambox.b .fb-sq-tb-label { color: #fca5a5; }",
      ".fb-sq-tb-score { font-size: 27px; font-weight: 900; color: #fde047; line-height: 1.05; margin-bottom: 3px; }",
      ".fb-sq-tb-member { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 3.5px 6px; border-radius: 7px; font-size: 9.5px; font-weight: 700; box-sizing: border-box; }",
      ".fb-sq-tb-member.a { background: rgba(20,184,166,0.16); border: 1px solid rgba(45,212,191,0.38); color: #f0fdfa; }",
      ".fb-sq-tb-member.b { background: rgba(244,63,94,0.16); border: 1px solid rgba(248,113,113,0.38); color: #fff1f2; }",
      ".fb-sq-tb-member.mvp { background: rgba(120,53,15,0.45); border: 1px solid #fbbf24; color: #fef9c3; }",
      ".fb-sq-tb-member .mn { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; text-align: left; }",
      ".fb-sq-tb-member .ms { font-weight: 900; flex-shrink: 0; color: #fef08a; }",
      ".fb-sq-tb-stat { margin-top: 3px; font-size: 8px; font-weight: 900; letter-spacing: 0.5px; padding: 2px 8px; border-radius: 99px; }",
      ".fb-sq-teambox.a .fb-sq-tb-stat { background: #103e36; border: 1px solid #34d399; color: #a7f3d0; }",
      ".fb-sq-teambox.b .fb-sq-tb-stat { background: #3a162a; border: 1px solid #f87171; color: #fecaca; }",
      ".fb-sq-vs-mid { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }",
      ".fb-sq-vs-orb { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg, #f97316, #ea580c); border: 2px solid #fde047; color: #fff; font-size: 13px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 0 14px rgba(249,115,22,0.45); }",
      ".fb-sq-vs-mode { font-size: 9.5px; font-weight: 800; padding: 2px 8px; border-radius: 99px; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; }",
      ".fb-sq-prog-labels { display: flex; justify-content: space-between; font-size: 9.5px; color: #94a3b8; margin: 9px 2px 4px; }",
      ".fb-sq-dual-bar { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }",
      ".fb-sq-bar-track { height: 7px; border-radius: 99px; background: rgba(255,255,255,0.08); overflow: hidden; }",
      ".fb-sq-bar-fill.a { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #10b981, #2dd4bf); transition: width 0.35s ease; }",
      ".fb-sq-bar-fill.b { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #fb923c, #f43f5e); transition: width 0.35s ease; }",
      ".fb-sq-win-banner { text-align: center; padding: 14px 12px; border-radius: 16px; background: linear-gradient(135deg, rgba(16,84,62,0.92), rgba(14,48,46,0.92)); border: 1.5px solid #34d399; margin-bottom: 12px; }",
      ".fb-sq-win-banner h2 { font-size: 20px; font-weight: 900; color: #fef9c3; margin: 4px 0 3px; }",
      ".fb-sq-win-banner p { font-size: 11px; font-weight: 700; color: #a7f3d0; margin: 0; }",
      ".fb-sq-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 12px; }",
      ".fb-sq-table th { font-size: 11px; font-weight: 800; padding: 6px 6px 9px; border-bottom: 1px solid #334155; text-align: center; color: #94a3b8; }",
      ".fb-sq-table th:first-child { text-align: left; }",
      ".fb-sq-table th.col-a { color: #5eead4; }",
      ".fb-sq-table th.col-b { color: #fca5a5; }",
      ".fb-sq-table td { padding: 9px 6px; border-bottom: 1px solid #1e293b; text-align: center; font-weight: 700; color: #cbd5e1; }",
      ".fb-sq-table td:first-child { text-align: left; font-weight: 600; color: #e2e8f0; }",
      ".fb-sq-table td.win { color: #34d399; font-weight: 900; }",
      ".fb-sq-share-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }",
      ".fb-sq-btn-dl { height: 42px; border-radius: 13px; border: 1.5px solid #38bdf8; background: linear-gradient(135deg, #0c2c4a, #0e3a5e); color: #bae6fd; font-size: 13px; font-weight: 900; cursor: pointer; }",
      ".fb-sq-btn-sh { height: 42px; border-radius: 13px; border: 1.5px solid #34d399; background: linear-gradient(135deg, #0e4434, #105c44); color: #a7f3d0; font-size: 13px; font-weight: 900; cursor: pointer; }",
      ".fb-sq-btn-dl:disabled, .fb-sq-btn-sh:disabled { opacity: 0.65; cursor: wait; }",
      ".fb-sq-cap-brand { text-align: center; font-size: 10.5px; font-weight: 800; letter-spacing: 0.6px; color: #fbbf24; margin-bottom: 8px; text-transform: uppercase; }",
      ".fb-sq-res-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }",
      ".fb-sq-btn-rematch { height: 44px; border-radius: 13px; border: 1px solid #fef08a; background: linear-gradient(135deg, #fde047, #f59e0b); color: #0f172a; font-size: 13.5px; font-weight: 900; cursor: pointer; }",
      ".fb-sq-btn-exit { height: 44px; border-radius: 13px; border: 1px solid #64748b; background: #182236; color: #e2e8f0; font-size: 13.5px; font-weight: 800; cursor: pointer; }",
      ".fb-sq-btn-ffinv { width: 100%; height: 37px; margin-top: 8px; border-radius: 10px; border: 1.5px solid rgba(251,191,36,0.75); background: linear-gradient(135deg, rgba(120,82,20,0.55), rgba(74,50,14,0.65)); color: #fef08a; font-size: 12px; font-weight: 900; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }",
      "#fbSquadInviteDrawer { position: fixed; inset: 0; z-index: 99996; display: none; justify-content: flex-end; background: rgba(5,9,20,0.58); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSquadInviteDrawer.open { display: flex; }",
      ".fb-inv-panel { width: 84%; max-width: 330px; height: 100%; background: #0d1527; border-left: 2px solid #fbbf24; box-shadow: -12px 0 36px rgba(0,0,0,0.65); display: flex; flex-direction: column; padding: 14px 12px 12px; box-sizing: border-box; color: #f8fafc; }",
      ".fb-inv-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }",
      ".fb-inv-hd h3 { margin: 0; font-size: 15px; font-weight: 900; color: #fef08a; }",
      ".fb-inv-close { width: 30px; height: 30px; border-radius: 9px; border: 1px solid rgba(148,163,184,0.45); background: #1e293b; color: #e2e8f0; font-weight: 900; cursor: pointer; }",
      ".fb-inv-pills { display: flex; gap: 6px; margin-bottom: 9px; }",
      ".fb-inv-pill { flex: 1; text-align: center; font-size: 9.5px; font-weight: 800; padding: 4px 7px; border-radius: 999px; }",
      ".fb-inv-pill.cls { background: #1c2a44; border: 1px solid #38bdf8; color: #bae6fd; }",
      ".fb-inv-pill.rm { background: #302410; border: 1px solid #fbbf24; color: #fef08a; }",
      ".fb-inv-search { display: flex; gap: 6px; margin-bottom: 9px; }",
      ".fb-inv-search input { flex: 1; height: 35px; border-radius: 9px; border: 1px solid #475569; background: #080d1a; color: #f8fafc; padding: 0 10px; font-size: 11.5px; box-sizing: border-box; }",
      ".fb-inv-search button { width: 35px; height: 35px; border-radius: 9px; border: 1px solid #475569; background: #1e293b; color: #e2e8f0; font-size: 14px; font-weight: 800; cursor: pointer; }",
      ".fb-inv-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 9px; }",
      ".fb-inv-tab { height: 29px; border-radius: 8px; border: 1px solid #384b6e; background: #141e34; color: #cbd5e1; font-size: 10.5px; font-weight: 800; cursor: pointer; }",
      ".fb-inv-tab.active { background: #fbbf24; border-color: #fbbf24; color: #0f172a; }",
      ".fb-inv-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; padding-right: 2px; }",
      ".fb-inv-row { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border-radius: 12px; background: #131e36; border: 1px solid #334466; }",
      ".fb-inv-avwrap { position: relative; flex-shrink: 0; }",
      ".fb-inv-avwrap .fb-sq-av { width: 34px; height: 34px; border-width: 2px; }",
      ".fb-inv-dot { position: absolute; right: -1px; bottom: -1px; width: 10px; height: 10px; border-radius: 50%; border: 2px solid #0d1527; }",
      ".fb-inv-dot.online { background: #22c55e; }",
      ".fb-inv-dot.playing { background: #fb923c; }",
      ".fb-inv-dot.offline { background: #94a3b8; }",
      ".fb-inv-info { flex: 1; min-width: 0; }",
      ".fb-inv-name { font-size: 11.5px; font-weight: 800; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".fb-inv-sub { font-size: 9px; font-weight: 600; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".fb-inv-sub.online { color: #6ee7b7; }",
      ".fb-inv-sub.playing { color: #fdba74; }",
      ".fb-inv-sub.offline { color: #94a3b8; }",
      ".fb-inv-act-add { width: 36px; height: 34px; border: none; border-radius: 10px; background: #fbbf24; color: #0f172a; font-size: 20px; font-weight: 900; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".fb-inv-act-add:active { transform: scale(0.92); }",
      ".fb-inv-act-cd { min-width: 44px; height: 28px; padding: 0 7px; border-radius: 8px; background: #0e483a; border: 1px solid #34d399; color: #a7f3d0; font-size: 10px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".fb-inv-act-play { min-width: 50px; height: 28px; padding: 0 7px; border-radius: 8px; background: #442010; border: 1px solid #fb923c; color: #fdba74; font-size: 9.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".fb-inv-act-off { min-width: 42px; height: 28px; padding: 0 7px; border-radius: 8px; background: #1e293b; border: 1px solid #475569; color: #94a3b8; font-size: 9.5px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".fb-inv-foot { margin-top: 9px; padding: 7px 9px; border-radius: 9px; background: rgba(16,185,129,0.14); border: 1px solid rgba(52,211,153,0.42); color: #a7f3d0; font-size: 9.5px; font-weight: 800; text-align: center; }",
      ".fb-inv-empty { text-align: center; padding: 26px 12px; font-size: 11.5px; color: #94a3b8; line-height: 1.5; }",
      "#fbSquadIncomingModal { position: fixed; inset: 0; z-index: 99998; display: none; align-items: center; justify-content: center; padding: 18px; background: rgba(5,9,20,0.72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSquadIncomingModal.open { display: flex; }",
      ".fb-inc-card { width: 100%; max-width: 340px; border-radius: 22px; background: linear-gradient(180deg, #101b36 0%, #0b1428 100%); border: 2px solid #fbbf24; box-shadow: 0 0 28px rgba(251,191,36,0.28), 0 18px 44px rgba(0,0,0,0.7); padding: 18px 16px 16px; text-align: center; color: #f8fafc; box-sizing: border-box; }",
      ".fb-inc-badge { display: inline-block; font-size: 9px; font-weight: 900; letter-spacing: 0.7px; padding: 4px 11px; border-radius: 999px; background: #442c10; border: 1px solid #fbbf24; color: #fef08a; margin-bottom: 12px; }",
      ".fb-inc-av .fb-sq-av { width: 58px; height: 58px; border-width: 3px; border-color: #fde047; font-size: 20px; }",
      ".fb-inc-name { font-size: 18px; font-weight: 900; margin: 10px 0 3px; }",
      ".fb-inc-sub { font-size: 12px; color: #cbd5e1; margin: 0 0 12px; }",
      ".fb-inc-pills { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }",
      ".fb-inc-btns { display: grid; grid-template-columns: 1.35fr 1fr; gap: 9px; }",
      ".fb-inc-acc { height: 42px; border: none; border-radius: 12px; background: linear-gradient(135deg, #10b981, #34d399); color: #052e22; font-size: 13px; font-weight: 900; cursor: pointer; }",
      ".fb-inc-rej { height: 42px; border-radius: 12px; border: 1px solid #f87171; background: #261622; color: #fecaca; font-size: 12.5px; font-weight: 800; cursor: pointer; }",
      "#fbSquadInviteToastCard { position: fixed; top: 14px; right: 12px; z-index: 99998; width: 268px; max-width: calc(100vw - 24px); display: none; border-radius: 16px; background: linear-gradient(135deg, #101d3b 0%, #0b1428 100%); border: 1.8px solid #fbbf24; box-shadow: 0 10px 28px rgba(0,0,0,0.68), 0 0 18px rgba(251,191,36,0.22); padding: 10px 11px; box-sizing: border-box; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; animation: fbSideIn 0.2s ease-out; }",
      "#fbSquadInviteToastCard.open { display: block; }",
      "@keyframes fbSideIn { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: translateX(0); } }",
      ".fb-itc-top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }",
      ".fb-itc-top .fb-sq-av { width: 34px; height: 34px; border-width: 2px; border-color: #fde047; flex-shrink: 0; }",
      ".fb-itc-meta { flex: 1; min-width: 0; }",
      ".fb-itc-name { font-size: 12px; font-weight: 900; color: #fef08a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".fb-itc-sub { font-size: 9.5px; color: #cbd5e1; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".fb-itc-btns { display: grid; grid-template-columns: 1fr auto; gap: 6px; }",
      ".fb-itc-acc { height: 31px; border: none; border-radius: 9px; background: linear-gradient(135deg, #10b981, #34d399); color: #052e22; font-size: 11px; font-weight: 900; cursor: pointer; }",
      ".fb-itc-rej { width: 31px; height: 31px; border-radius: 9px; border: 1px solid #f87171; background: #261622; color: #fecaca; font-size: 12px; font-weight: 900; cursor: pointer; }",
      "#fbSquadRejectBanner { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 999999; width: 92%; max-width: 390px; display: none; align-items: center; gap: 10px; padding: 11px 13px; border-radius: 14px; background: linear-gradient(135deg, #3b121c 0%, #240c14 100%); border: 1.8px solid #f87171; box-shadow: 0 12px 32px rgba(0,0,0,0.72), 0 0 20px rgba(248,113,113,0.28); color: #fef2f2; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSquadRejectBanner.open { display: flex; }",
      ".fb-rb-icon { width: 32px; height: 32px; border-radius: 50%; background: rgba(239,68,68,0.25); border: 1.5px solid #f87171; color: #fca5a5; font-size: 15px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".fb-rb-body { flex: 1; min-width: 0; }",
      ".fb-rb-title { font-size: 12.5px; font-weight: 900; color: #fecaca; line-height: 1.25; }",
      ".fb-rb-sub { font-size: 10px; color: #fda4af; margin-top: 2px; }",
      ".fb-rb-ok { padding: 5px 10px; border-radius: 8px; border: 1px solid #f87171; background: rgba(127,29,29,0.55); color: #fff; font-size: 10.5px; font-weight: 800; cursor: pointer; flex-shrink: 0; }",
      ".fb-inv-act-rej { min-width: 60px; height: 28px; padding: 0 7px; border-radius: 8px; background: #451420; border: 1px solid #f87171; color: #fecaca; font-size: 9.5px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      "#fbSquadToast { position: fixed; left: 50%; bottom: 36px; transform: translateX(-50%) translateY(16px); z-index: 999998; max-width: calc(100vw - 24px); padding: 9px 16px; border-radius: 14px; font-size: 12px; font-weight: 800; opacity: 0; pointer-events: none; transition: all 0.2s ease; white-space: normal; text-align: center; line-height: 1.35; box-sizing: border-box; }",
      "#fbSquadToast.show { opacity: 1; transform: translateX(-50%) translateY(0); }",
      "#fbSquadToast.ok { background: #0f766e; color: #f0fdfa; border: 1px solid #2dd4bf; }",
      "#fbSquadToast.err { background: #991b1b; color: #fef2f2; border: 1px solid #f87171; }",
      "#fbSqLeaveNoticeModal { position: fixed; inset: 0; z-index: 999997; display: none; align-items: center; justify-content: center; padding: 18px; background: rgba(5,9,20,0.78); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSqLeaveNoticeModal.open { display: flex; }",
      ".fb-ln-card { width: 100%; max-width: 340px; border-radius: 20px; background: linear-gradient(180deg, #1b1730 0%, #0f172a 100%); border: 1.8px solid #f87171; box-shadow: 0 18px 44px rgba(0,0,0,0.72); padding: 18px 16px; text-align: center; color: #f8fafc; box-sizing: border-box; }",
      ".fb-ln-card h3 { margin: 0 0 8px; font-size: 17px; font-weight: 900; color: #fecaca; }",
      ".fb-ln-card p { margin: 0 0 14px; font-size: 12.5px; line-height: 1.5; color: #e2e8f0; }",
      ".fb-ln-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }",
      ".fb-ln-exit { height: 42px; border: none; border-radius: 12px; background: linear-gradient(135deg, #ef4444, #dc2626); color: #fff; font-size: 13px; font-weight: 900; cursor: pointer; }",
      ".fb-ln-res { height: 42px; border-radius: 12px; border: 1px solid #38bdf8; background: rgba(14,165,233,0.18); color: #bae6fd; font-size: 12.5px; font-weight: 800; cursor: pointer; }",
      "#fbSqTeamLeaveBanner { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 999996; width: 92%; max-width: 400px; display: none; align-items: center; gap: 10px; padding: 10px 13px; border-radius: 14px; background: linear-gradient(135deg, #3b1d12 0%, #24100d 100%); border: 1.5px solid #fb923c; box-shadow: 0 10px 28px rgba(0,0,0,0.65); color: #ffedd5; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }",
      "#fbSqTeamLeaveBanner.open { display: flex; }",
      ".fb-tlb-txt { flex: 1; font-size: 12px; font-weight: 800; line-height: 1.35; }",
      ".fb-tlb-ok { padding: 5px 10px; border-radius: 8px; border: 1px solid #fb923c; background: rgba(154,52,18,0.45); color: #fff; font-size: 10.5px; font-weight: 800; cursor: pointer; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureContainers() {
    injectStyles();
    if (!document.getElementById(SCREEN_ID)) {
      var sc = document.createElement("div");
      sc.id = SCREEN_ID;
      document.body.appendChild(sc);
    }
    if (!document.getElementById(PICKER_ID)) {
      var mp = document.createElement("div");
      mp.id = PICKER_ID;
      document.body.appendChild(mp);
    }
    if (!document.getElementById("fbSquadInviteDrawer")) {
      var dr = document.createElement("div");
      dr.id = "fbSquadInviteDrawer";
      document.body.appendChild(dr);
    }
    if (!document.getElementById("fbSquadInviteToastCard")) {
      var itc = document.createElement("div");
      itc.id = "fbSquadInviteToastCard";
      document.body.appendChild(itc);
    }
    if (!document.getElementById("fbSquadIncomingModal")) {
      var im = document.createElement("div");
      im.id = "fbSquadIncomingModal";
      document.body.appendChild(im);
    }
    if (!document.getElementById("fbSquadRejectBanner")) {
      var rb = document.createElement("div");
      rb.id = "fbSquadRejectBanner";
      document.body.appendChild(rb);
    }
    if (!document.getElementById("fbSquadToast")) {
      var t = document.createElement("div");
      t.id = "fbSquadToast";
      document.body.appendChild(t);
    }
    if (!document.getElementById("fbSqLeaveNoticeModal")) {
      var ln = document.createElement("div");
      ln.id = "fbSqLeaveNoticeModal";
      document.body.appendChild(ln);
    }
    if (!document.getElementById("fbSqTeamLeaveBanner")) {
      var tlb = document.createElement("div");
      tlb.id = "fbSqTeamLeaveBanner";
      document.body.appendChild(tlb);
    }
    return document.getElementById(SCREEN_ID);
  }

  /* ---------- MODE PICKER POPUP ---------- */
  function openModePicker() {
    ensureContainers();
    var mp = document.getElementById(PICKER_ID);
    var cardsHtml = Object.keys(MODES).map(function (mk) {
      var m = MODES[mk];
      return '<button type="button" class="fb-mp-opt" data-pick="' + mk + '" ' +
        'style="background:' + m.bg + ';border:1.5px solid ' + m.color + ';">' +
        '<span class="tag" style="background:' + m.pillBg + ';border:1px solid ' + m.color + ';color:' + m.color + ';">' + m.tag + '</span>' +
        '<span class="lbl">' + m.label + '</span>' +
        '<span class="desc">' + m.sub + '</span>' +
      '</button>';
    }).join("");

    mp.innerHTML =
      '<div class="fb-mp-card">' +
        '<div class="fb-mp-top">' +
          '<span class="fb-mp-badge">BATTLE MODES</span>' +
          '<button type="button" class="fb-mp-close" id="fbMpCloseBtn" aria-label="Close">✕</button>' +
        '</div>' +
        '<h3 class="fb-mp-title">Choose Your Battle Mode</h3>' +
        '<p class="fb-mp-sub">Select any mode to start or join a live match</p>' +
        '<div class="fb-mp-grid">' + cardsHtml + '</div>' +
        '<div class="fb-mp-join">' +
          '<input id="fbMpJoinInput" placeholder="Room Code (e.g. FB-409)" maxlength="10" />' +
          '<button type="button" id="fbMpJoinBtn">JOIN</button>' +
        '</div>' +
        '<div class="fb-mp-foot">Sabhi modes (1v1–1v4) → Live Squad Clash Lobby</div>' +
      '</div>';

    mp.classList.add("open");

    document.getElementById("fbMpCloseBtn").onclick = closeModePicker;
    mp.onclick = function (ev) { if (ev.target === mp) closeModePicker(); };

    document.getElementById("fbMpJoinBtn").onclick = function () {
      var code = (document.getElementById("fbMpJoinInput") || {}).value || "";
      if (!String(code).trim()) { showToast("Room Code daalein (e.g. FB-409)", true); return; }
      closeModePicker();
      joinRoomByCode(code);
    };

    mp.querySelectorAll("[data-pick]").forEach(function (btn) {
      btn.onclick = function () {
        var mode = btn.dataset.pick;
        closeModePicker();
        state.selectedMode = mode;
        createHostRoom(mode);
      };
    });
  }

  function closeModePicker() {
    var mp = document.getElementById(PICKER_ID);
    if (mp) mp.classList.remove("open");
  }

  function stopTimers() {
    if (state.pollId) { clearInterval(state.pollId); state.pollId = null; }
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    if (state.countdownId) { clearInterval(state.countdownId); state.countdownId = null; }
  }

  function markPlayerExplicitLeft(useKeepalive) {
    if (!state.roomCode || !state.myKey) return;
    var payload = { status: "left", left: true, leftAt: Date.now(), leftBy: state.myKey };
    if (state.room && state.room.players && state.room.players[state.myKey]) {
      Object.assign(state.room.players[state.myKey], payload);
    }
    var url = DB_URL + "/" + roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey) + ".json";
    if (useKeepalive) {
      try {
        fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true }).catch(function () {});
        return;
      } catch (e) {}
    }
    fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), payload).catch(function () {});
  }

  function showTeamLeaveBanner(pName, pTeam) {
    ensureContainers();
    var el = document.getElementById("fbSqTeamLeaveBanner");
    if (!el) return;
    var teamLabel = pTeam === "B" ? "Team B" : "Team A";
    el.innerHTML =
      '<div class="fb-tlb-txt">⚠️ <b>' + esc(teamLabel) + '</b> का खिलाड़ी <b>' + esc(pName || "Player") + '</b> बैटल से निकल गया है। मैच जारी है!</div>' +
      '<button type="button" class="fb-tlb-ok" id="fbTlbOkBtn">OK</button>';
    el.classList.add("open");
    var ok = document.getElementById("fbTlbOkBtn");
    if (ok) ok.onclick = function () { el.classList.remove("open"); };
    clearTimeout(el.__t);
    el.__t = setTimeout(function () { el.classList.remove("open"); }, 6000);
  }

  function show1v1OpponentLeftModal(oppName) {
    ensureContainers();
    if (state.opponentLeftModalShown) return;
    state.opponentLeftModalShown = true;
    stopTimers();
    state.answeredLock = true;
    var m = document.getElementById("fbSqLeaveNoticeModal");
    if (!m) return;
    m.innerHTML =
      '<div class="fb-ln-card">' +
        '<h3>⚠️ सामने वाला निकल गया!</h3>' +
        '<p><b>' + esc(oppName || "Opponent") + '</b> 1v1 बैटल से निकल गया है।<br>क्या आप भी बाहर निकलना चाहते हैं?</p>' +
        '<div class="fb-ln-btns">' +
          '<button type="button" class="fb-ln-exit" id="fbLnExitBtn">निकलें (Exit)</button>' +
          '<button type="button" class="fb-ln-res" id="fbLnResBtn">रिज़ल्ट देखें</button>' +
        '</div>' +
      '</div>';
    m.classList.add("open");
    var ex = document.getElementById("fbLnExitBtn");
    if (ex) ex.onclick = function () { m.classList.remove("open"); closeScreen(false); };
    var rs = document.getElementById("fbLnResBtn");
    if (rs) rs.onclick = function () {
      m.classList.remove("open");
      state.forceShowResult = true;
      state.phase = "result";
      renderResult();
    };
  }

  function closeScreen(skipLeaveMark) {
    var ln = document.getElementById("fbSqLeaveNoticeModal");
    if (ln) ln.classList.remove("open");
    var tlb = document.getElementById("fbSqTeamLeaveBanner");
    if (tlb) tlb.classList.remove("open");
    if (!skipLeaveMark && (state.phase === "playing" || state.phase === "countdown") && state.roomCode && state.myKey) {
      markPlayerExplicitLeft(true);
    } else if (state.phase === "lobby" && !state.isHost) {
      leaveCurrentRoomSlot(true);
    }
    stopTimers();
    __sqResultKey = "";
    state.roomCode = "";
    state.room = null;
    state.finalSnapshot = null;
    state.forceShowResult = false;
    state.notifiedLeftKeys = {};
    state.opponentLeftModalShown = false;
    try {
      var u = new URL(window.location.href);
      if (u.searchParams.has("squad")) {
        u.searchParams.delete("squad");
        window.history.replaceState({}, "", u.toString());
      }
    } catch (e) {}
    var sc = document.getElementById(SCREEN_ID);
    if (sc) sc.classList.remove("open");
    state.phase = "lobby";
    closeInviteDrawer();
    publishPresence("online");
  }

  /* ---------- FIREBASE HELPERS ---------- */
  function parseFbResponse(r) {
    return r.json().then(function (data) {
      if (!r.ok || (data && typeof data === "object" && data.error)) {
        var msg = (data && data.error) ? String(data.error) : ("HTTP " + r.status);
        var err = new Error(msg);
        err.fbError = msg;
        throw err;
      }
      return data;
    });
  }
  function fbGet(path) {
    return fetch(DB_URL + "/" + path + ".json?t=" + Date.now()).then(parseFbResponse);
  }
  function fbPatch(path, obj) {
    return fetch(DB_URL + "/" + path + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj)
    }).then(parseFbResponse);
  }
  function fbPut(path, obj) {
    return fetch(DB_URL + "/" + path + ".json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj)
    }).then(parseFbResponse);
  }
  function fbDelete(path) {
    return fetch(DB_URL + "/" + path + ".json", { method: "DELETE" }).catch(function () {});
  }
  function roomPath(code) {
    return ROOM_ROOT + "/" + encodeURIComponent(code);
  }
  function presencePath(key) {
    return PRESENCE_ROOT + "/" + encodeURIComponent(key);
  }
  function invitesPath(targetKey, roomCode) {
    var base = INVITES_ROOT + "/" + encodeURIComponent(targetKey);
    return roomCode ? (base + "/" + encodeURIComponent(roomCode)) : base;
  }
  function repliesPath(hostKey, replyId) {
    var base = REPLIES_ROOT + "/" + encodeURIComponent(hostKey);
    return replyId ? (base + "/" + encodeURIComponent(replyId)) : base;
  }
  function showRejectBanner(targetName, roomCode) {
    ensureContainers();
    var rb = document.getElementById("fbSquadRejectBanner");
    if (!rb) return;
    rb.innerHTML =
      '<div class="fb-rb-icon">✕</div>' +
      '<div class="fb-rb-body">' +
        '<div class="fb-rb-title">' + esc(targetName || "Friend") + ' ne invite reject kar diya!</div>' +
        '<div class="fb-rb-sub">ROOM: ' + esc(roomCode || state.roomCode || "") + ' • Doosre dost ko invite bhejein</div>' +
      '</div>' +
      '<button type="button" class="fb-rb-ok" id="fbRbOkBtn">OK</button>';
    rb.classList.add("open");
    var okBtn = document.getElementById("fbRbOkBtn");
    if (okBtn) okBtn.onclick = function () { rb.classList.remove("open"); };
    clearTimeout(rb.__t);
    rb.__t = setTimeout(function () { rb.classList.remove("open"); }, 5000);
  }

  function startInviteReplyPoll() {
    if (state.replyPollId) clearInterval(state.replyPollId);
    state.replyPollId = setInterval(function () {
      var myKey = (state.myKey || getMe().key || "").trim();
      if (!myKey || document.hidden) return;
      fbGet(repliesPath(myKey)).then(function (map) {
        if (!map || typeof map !== "object" || map.error) return;
        Object.keys(map).forEach(function (rid) {
          var rep = map[rid];
          if (!rep) return;
          fbDelete(repliesPath(myKey, rid));
          if (rep.status === "rejected") {
            if (rep.targetKey) {
              state.rejectedBadges[rep.targetKey] = Date.now() + 6000;
              delete state.inviteCooldowns[rep.targetKey];
              startCooldownTicker();
              if (state.inviteOpen) renderInviteDrawer();
            }
            showRejectBanner(rep.targetName || "Friend", rep.roomCode || state.roomCode);
          }
        });
      }).catch(function () {});
    }, 1500);
  }

  /* ---------- PRESENCE & FREE FIRE INVITE DRAWER ---------- */
  function isValidStudentFbId(id) {
    var s = String(id || "").trim().toUpperCase();
    return /^FB-[A-Z0-9]+-[A-Z0-9]+(-[A-Z0-9]+)?$/.test(s) && s.indexOf("GUEST") === -1;
  }

  function publishPresence(forcedStatus, useKeepalive) {
    var me = getMe();
    if (!me.key || !isValidStudentFbId(me.fbId)) return;
    var st = forcedStatus || (state.phase === "playing" || state.phase === "countdown" ? "playing" : "online");
    var payload = {
      name: me.name,
      fbId: me.fbId,
      avatarId: me.avatarId,
      cls: getActiveClass(),
      status: st,
      lastSeen: st === "offline" ? 0 : Date.now()
    };
    var url = DB_URL + "/" + presencePath(me.key) + ".json";
    if (useKeepalive) {
      try {
        fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(function () {});
        return;
      } catch (e) {}
    }
    fbPut(presencePath(me.key), payload).catch(function () {});
  }

  function leaveCurrentRoomSlot(useKeepalive) {
    if (!state.roomCode || !state.myKey || state.isHost) return;
    if (state.room && state.room.status && state.room.status !== "lobby") return;
    var url = DB_URL + "/" + roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey) + ".json";
    if (useKeepalive) {
      try {
        fetch(url, { method: "DELETE", keepalive: true }).catch(function () {});
        return;
      } catch (e) {}
    }
    fbDelete(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey));
  }

  function pingMyRoomSlot() {
    if (!state.roomCode || !state.myKey || !state.room || state.room.status !== "lobby") return;
    var now = Date.now();
    if (state.room.players && state.room.players[state.myKey]) {
      state.room.players[state.myKey].lastPing = now;
    }
    fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), { lastPing: now }).catch(function () {});
  }

  function startPresenceLoop() {
    publishPresence(document.hidden ? "offline" : "online");
    if (state.presenceTimerId) clearInterval(state.presenceTimerId);
    state.presenceTimerId = setInterval(function () {
      if (document.hidden) return;
      publishPresence();
      if (state.roomCode && state.phase === "lobby") pingMyRoomSlot();
    }, PRESENCE_PING_MS);
  }

  function bindExitHooks() {
    window.addEventListener("pagehide", function () {
      publishPresence("offline", true);
      leaveCurrentRoomSlot(true);
    });
    window.addEventListener("beforeunload", function () {
      publishPresence("offline", true);
      leaveCurrentRoomSlot(true);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        publishPresence("offline", true);
        if (state.phase === "lobby" && !state.isHost) leaveCurrentRoomSlot(true);
      } else {
        publishPresence("online");
        if (state.roomCode && state.phase === "lobby" && state.room && !state.isHost) {
          var me = getMe();
          var reEntry = {
            name: me.name, fbId: me.fbId, avatarId: me.avatarId, team: state.myTeam || "B",
            score: 0, correct: 0, wrong: 0, skipped: 0, progress: 0,
            totalTimeSec: 0, done: false, joinedAt: Date.now(), lastPing: Date.now()
          };
          fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(me.key), reEntry).catch(function () {});
        }
      }
    });
  }

  function getCooldownLeft(targetKey) {
    var until = state.inviteCooldowns[targetKey] || 0;
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  }

  function startCooldownTicker() {
    if (state.cooldownTimerId) return;
    state.cooldownTimerId = setInterval(function () {
      var anyActive = false;
      Object.keys(state.inviteCooldowns).forEach(function (k) {
        if (getCooldownLeft(k) > 0) anyActive = true;
        else delete state.inviteCooldowns[k];
      });
      Object.keys(state.rejectedBadges).forEach(function (k) {
        if ((state.rejectedBadges[k] || 0) > Date.now()) anyActive = true;
        else delete state.rejectedBadges[k];
      });
      if (state.inviteOpen) renderInviteDrawer();
      if (!anyActive) {
        clearInterval(state.cooldownTimerId);
        state.cooldownTimerId = null;
      }
    }, 1000);
  }

  function sendFriendInvite(targetKey, targetName) {
    if (!state.roomCode) { showToast("Pehle room banayein!", true); return; }
    var left = getCooldownLeft(targetKey);
    if (left > 0) return;
    var me = getMe();
    var inv = {
      roomCode: state.roomCode,
      mode: state.selectedMode,
      cls: getActiveClass(),
      sub: displaySubName(state.selectedSub),
      qCount: getChapterQuestionCount(state.selectedSub, state.selectedCh),
      fromKey: me.key,
      fromName: me.name,
      fromAvatarId: me.avatarId,
      sentAt: Date.now()
    };
    state.inviteCooldowns[targetKey] = Date.now() + INVITE_COOLDOWN_SEC * 1000;
    startCooldownTicker();
    renderInviteDrawer();
    fbPut(invitesPath(targetKey, state.roomCode), inv).then(function () {
      showToast(targetName + " ko invite bhej diya!");
    }).catch(function () {
      showToast("Invite send nahi ho paya", true);
    });
  }

  function fetchFriendsList() {
    var me = getMe();
    var myCls = getActiveClass();
    var now = Date.now();
    fbGet(PRESENCE_ROOT).then(function (map) {
      var list = [];
      if (map && typeof map === "object" && !map.error) {
        Object.keys(map).forEach(function (k) {
          var p = map[k];
          if (!p || k === me.key) return;
          var fId = String(p.fbId || "").trim().toUpperCase();
          var fName = String(p.name || "").trim();
          if (!isValidStudentFbId(fId)) return;
          if (!fName || fName.toLowerCase() === "student") return;

          // STRICT CLASS ISOLATION: check BOTH FB-ID prefix AND p.cls
          var isId10 = fId.indexOf("FB-10-") === 0;
          var isId12 = fId.indexOf("FB-12") === 0;
          if (myCls === "12" && isId10) return;
          if (myCls === "10" && isId12) return;
          if (String(p.cls || "") !== myCls) return;

          var rawAge = now - (Number(p.lastSeen) || 0);
          var age = rawAge < 0 ? 0 : rawAge;
          var st = "offline";
          if (p.status !== "offline" && age < PRESENCE_OFFLINE_MS) {
            st = (p.status === "playing") ? "playing" : "online";
          }
          list.push({
            key: k,
            name: fName,
            fbId: fId,
            avatarId: String(p.avatarId || ""),
            status: st
          });
        });
      }
      var order = { online: 0, playing: 1, offline: 2 };
      list.sort(function (a, b) {
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return a.name.localeCompare(b.name);
      });
      state.presenceList = list;
      if (state.inviteOpen) renderInviteDrawer();
    }).catch(function () {
      if (state.inviteOpen) renderInviteDrawer();
    });
  }

  function openInviteDrawer() {
    ensureContainers();
    state.inviteOpen = true;
    publishPresence("online");
    renderInviteDrawer();
    fetchFriendsList();
    if (state.drawerTimerId) clearInterval(state.drawerTimerId);
    state.drawerTimerId = setInterval(function () {
      if (state.inviteOpen && !document.hidden) fetchFriendsList();
    }, DRAWER_REFRESH_MS);
  }

  function closeInviteDrawer() {
    state.inviteOpen = false;
    if (state.drawerTimerId) { clearInterval(state.drawerTimerId); state.drawerTimerId = null; }
    var dr = document.getElementById("fbSquadInviteDrawer");
    if (dr) dr.classList.remove("open");
  }

  function renderInviteDrawer() {
    var dr = document.getElementById("fbSquadInviteDrawer");
    if (!dr) return;
    dr.classList.add("open");
    var myCls = getActiveClass();
    var q = String(state.inviteSearch || "").trim().toLowerCase();
    var onlineCount = state.presenceList.filter(function (p) { return p.status === "online"; }).length;
    var filtered = state.presenceList.filter(function (p) {
      if (state.inviteTab === "online" && p.status !== "online") return false;
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.fbId.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var rowsHtml = filtered.length ? filtered.map(function (p) {
      var stLabel = p.status === "online" ? "Online" : (p.status === "playing" ? "In Battle" : "Offline");
      var cdLeft = getCooldownLeft(p.key);
      var actHtml = "";
      if (p.status === "playing") {
        actHtml = '<span class="fb-inv-act-play">Playing</span>';
      } else if (p.status === "offline") {
        actHtml = '<span class="fb-inv-act-off">Off</span>';
      } else if ((state.rejectedBadges[p.key] || 0) > Date.now()) {
        actHtml = '<span class="fb-inv-act-rej">Rejected</span>';
      } else if (cdLeft > 0) {
        actHtml = '<span class="fb-inv-act-cd">' + cdLeft + 's</span>';
      } else {
        actHtml = '<button type="button" class="fb-inv-act-add" data-invkey="' + esc(p.key) + '" data-invname="' + esc(p.name) + '" title="Invite">+</button>';
      }
      return '<div class="fb-inv-row">' +
        '<div class="fb-inv-avwrap">' + avatarCircleHtml(p.avatarId, p.name) + '<span class="fb-inv-dot ' + p.status + '"></span></div>' +
        '<div class="fb-inv-info">' +
          '<div class="fb-inv-name">' + esc(p.name) + '</div>' +
          '<div class="fb-inv-sub ' + p.status + '">' + stLabel + (p.fbId ? (" • " + esc(p.fbId)) : "") + '</div>' +
        '</div>' +
        actHtml +
      '</div>';
    }).join("") : ('<div class="fb-inv-empty">' + (state.inviteTab === "online" ? "Abhi koi dost online nahi dikha.<br>All Friends tab ya WhatsApp share try karein!" : "Koi student nahi mila.") + '</div>');

    var prevInput = document.getElementById("fbInvSearchInp");
    var wasFocused = prevInput && document.activeElement === prevInput;
    var caret = wasFocused ? prevInput.selectionStart : null;

    dr.innerHTML =
      '<div class="fb-inv-panel">' +
        '<div class="fb-inv-hd">' +
          '<h3>+ Invite Friends</h3>' +
          '<button type="button" class="fb-inv-close" id="fbInvCloseBtn">✕</button>' +
        '</div>' +
        '<div class="fb-inv-pills">' +
          '<span class="fb-inv-pill cls">' + esc(getClassLabel(myCls)) + '</span>' +
          '<span class="fb-inv-pill rm">ROOM: ' + esc(state.roomCode) + '</span>' +
        '</div>' +
        '<div class="fb-inv-search">' +
          '<input id="fbInvSearchInp" placeholder="Name ya FB-ID search..." value="' + esc(state.inviteSearch) + '" />' +
          '<button type="button" id="fbInvRefreshBtn" title="Refresh">↻</button>' +
        '</div>' +
        '<div class="fb-inv-tabs">' +
          '<button type="button" class="fb-inv-tab ' + (state.inviteTab === "online" ? "active" : "") + '" id="fbInvTabOnline">Online (' + onlineCount + ')</button>' +
          '<button type="button" class="fb-inv-tab ' + (state.inviteTab === "all" ? "active" : "") + '" id="fbInvTabAll">All Friends</button>' +
        '</div>' +
        '<div class="fb-inv-list">' + rowsHtml + '</div>' +
        '<div class="fb-inv-foot">Direct + Invite • 10s baad dobara bhej sakte hain</div>' +
      '</div>';

    dr.onclick = function (ev) { if (ev.target === dr) closeInviteDrawer(); };
    document.getElementById("fbInvCloseBtn").onclick = closeInviteDrawer;
    document.getElementById("fbInvRefreshBtn").onclick = fetchFriendsList;
    document.getElementById("fbInvTabOnline").onclick = function () { state.inviteTab = "online"; renderInviteDrawer(); };
    document.getElementById("fbInvTabAll").onclick = function () { state.inviteTab = "all"; renderInviteDrawer(); };
    var inp = document.getElementById("fbInvSearchInp");
    inp.oninput = function (e) { state.inviteSearch = e.target.value; renderInviteDrawer(); };
    if (wasFocused) {
      inp.focus();
      try { if (caret != null) inp.setSelectionRange(caret, caret); } catch (e) {}
    }
    dr.querySelectorAll("[data-invkey]").forEach(function (btn) {
      btn.onclick = function () { sendFriendInvite(btn.dataset.invkey, btn.dataset.invname); };
    });
  }

  function startIncomingInvitePoll() {
    if (state.invitePollId) clearInterval(state.invitePollId);
    state.invitePollId = setInterval(function () {
      if (state.phase === "playing" || state.phase === "countdown") return;
      var me = getMe();
      if (!me.key) return;
      fbGet(invitesPath(me.key)).then(function (map) {
        if (!map || typeof map !== "object" || map.error) return;
        var now = Date.now();
        var newest = null;
        Object.keys(map).forEach(function (rc) {
          var inv = map[rc];
          if (!inv || !inv.roomCode || !inv.sentAt) return;
          if (now - Number(inv.sentAt) > 65000) return;
          if (String(inv.cls || "12") !== getActiveClass()) return;
          var sig = inv.roomCode + "_" + inv.sentAt;
          if (state.dismissedInvites[sig]) return;
          if (!newest || Number(inv.sentAt) > Number(newest.sentAt)) newest = inv;
        });
        if (newest) showIncomingInviteModal(newest);
      }).catch(function () {});
    }, 3500);
  }

  function isUserInActiveQuiz() {
    if (state.phase === "playing" || state.phase === "countdown") return true;
    var qIds = ["quizScreen", "quizContainer", "fb1v1Screen"];
    for (var i = 0; i < qIds.length; i++) {
      var el = document.getElementById(qIds[i]);
      if (!el) continue;
      if (el.classList && (el.classList.contains("active") || el.classList.contains("open"))) return true;
      var st = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (st && st.display !== "none" && st.visibility !== "hidden" && el.offsetHeight > 120) return true;
    }
    return false;
  }

  function hideAllIncomingInviteUI() {
    var im = document.getElementById("fbSquadIncomingModal");
    var itc = document.getElementById("fbSquadInviteToastCard");
    if (im) im.classList.remove("open");
    if (itc) itc.classList.remove("open");
  }

  function showIncomingInviteModal(inv) {
    ensureContainers();
    var sig = inv.roomCode + "_" + inv.sentAt;
    if (state.activeInvite && state.activeInvite.sig === sig) return;
    state.activeInvite = { sig: sig, inv: inv };
    hideAllIncomingInviteUI();

    function acceptInvite() {
      state.dismissedInvites[sig] = true;
      state.activeInvite = null;
      hideAllIncomingInviteUI();
      fbDelete(invitesPath(getMe().key, inv.roomCode));
      joinRoomByCode(inv.roomCode);
    }
    function rejectInvite() {
      state.dismissedInvites[sig] = true;
      state.activeInvite = null;
      hideAllIncomingInviteUI();
      var me = getMe();
      if (inv.fromKey) {
        var rid = String(inv.sentAt || Date.now()) + "_" + me.key;
        fbPut(repliesPath(inv.fromKey, rid), {
          targetKey: me.key,
          targetName: me.name,
          roomCode: inv.roomCode,
          status: "rejected",
          at: Date.now()
        }).catch(function () {});
      }
      fbDelete(invitesPath(me.key, inv.roomCode));
    }

    if (isUserInActiveQuiz()) {
      var itc = document.getElementById("fbSquadInviteToastCard");
      itc.innerHTML =
        '<div class="fb-itc-top">' +
          avatarCircleHtml(inv.fromAvatarId, inv.fromName) +
          '<div class="fb-itc-meta">' +
            '<div class="fb-itc-name">' + esc(inv.fromName || "Friend") + ' ★</div>' +
            '<div class="fb-itc-sub">' + esc(inv.mode || "2v2") + ' • ROOM: ' + esc(inv.roomCode) + ' • ' + (Number(inv.qCount) || 0) + ' Qs</div>' +
          '</div>' +
        '</div>' +
        '<div class="fb-itc-btns">' +
          '<button type="button" class="fb-itc-acc" id="fbItcAccBtn">Accept & Join</button>' +
          '<button type="button" class="fb-itc-rej" id="fbItcRejBtn" aria-label="Reject">✕</button>' +
        '</div>';
      itc.classList.add("open");
      document.getElementById("fbItcAccBtn").onclick = acceptInvite;
      document.getElementById("fbItcRejBtn").onclick = rejectInvite;
      return;
    }

    var im = document.getElementById("fbSquadIncomingModal");
    im.innerHTML =
      '<div class="fb-inc-card">' +
        '<div class="fb-inc-badge">LIVE SQUAD INVITE</div>' +
        '<div class="fb-inc-av">' + avatarCircleHtml(inv.fromAvatarId, inv.fromName) + '</div>' +
        '<div class="fb-inc-name">' + esc(inv.fromName || "Friend") + ' ★</div>' +
        '<div class="fb-inc-sub">ne aapko <b>' + esc(inv.mode || "2v2") + '</b> Battle mein bulaya!</div>' +
        '<div class="fb-inc-pills">' +
          '<span class="fb-inv-pill rm">ROOM: ' + esc(inv.roomCode) + '</span>' +
          '<span class="fb-inv-pill cls">' + esc(inv.sub || "Quiz") + ' • ' + (Number(inv.qCount) || 0) + ' Qs</span>' +
        '</div>' +
        '<div class="fb-inc-btns">' +
          '<button type="button" class="fb-inc-acc" id="fbIncAccBtn">Accept & Join</button>' +
          '<button type="button" class="fb-inc-rej" id="fbIncRejBtn">Reject</button>' +
        '</div>' +
      '</div>';
    im.classList.add("open");
    document.getElementById("fbIncAccBtn").onclick = acceptInvite;
    document.getElementById("fbIncRejBtn").onclick = rejectInvite;
  }

  function isRoomFull(players, modeKey) {
    var modeCfg = MODES[modeKey] || MODES["2v2"];
    return countTeam(players, "A") >= modeCfg.a && countTeam(players, "B") >= modeCfg.b;
  }

  function getTeamPlayers(players, team) {
    var arr = [];
    Object.keys(players || {}).forEach(function (k) {
      if (players[k] && players[k].team === team) arr.push(Object.assign({ key: k }, players[k]));
    });
    arr.sort(function (a, b) { return (a.joinedAt || 0) - (b.joinedAt || 0); });
    return arr;
  }

  function countTeam(players, team) {
    return getTeamPlayers(players, team).length;
  }

  function sumField(list, field) {
    return list.reduce(function (s, p) { return s + (Number(p[field]) || 0); }, 0);
  }

  /* ---------- CREATE / JOIN ROOM ---------- */
  function createHostRoom(forceMode) {
    ensureContainers();
    if (forceMode && MODES[forceMode]) state.selectedMode = forceMode;
    var me = getMe();
    var cls = getActiveClass();
    var subs = getSubjectsForClass(cls);
    var subKey = state.selectedSub && subs.indexOf(state.selectedSub) !== -1 ? state.selectedSub : (subs[0] || "");
    var chs = getChaptersForSub(subKey);
    var chKey = state.selectedCh && chs.indexOf(state.selectedCh) !== -1 ? state.selectedCh : (chs[0] || "");

    __sqResultKey = "";
    state.selectedSub = subKey;
    state.selectedCh = chKey;
    state.selectedCount = getChapterQuestionCount(subKey, chKey);
    state.roomCode = genRoomCode();
    state.isHost = true;
    state.myKey = me.key;
    state.myTeam = "A";
    state.xpAwarded = false;
    state.winFxPlayed = false;
    state.phase = "lobby";

    var roomObj = {
      code: state.roomCode,
      cls: cls,
      mode: state.selectedMode,
      sub: subKey,
      ch: chKey,
      qCount: state.selectedCount,
      hostKey: me.key,
      status: "lobby",
      createdAt: Date.now(),
      players: {}
    };
    roomObj.players[me.key] = {
      name: me.name, fbId: me.fbId, avatarId: me.avatarId, team: "A",
      score: 0, correct: 0, wrong: 0, skipped: 0, progress: 0,
      totalTimeSec: 0, done: false, joinedAt: Date.now(), lastPing: Date.now()
    };
    state.room = roomObj;
    renderLobby();
    fbPut(roomPath(state.roomCode), roomObj).then(function () {
      startPolling();
    }).catch(function (err) {
      showToast("Room sync failed: " + ((err && err.fbError) || "Internet check karein"), true);
    });
  }

  function joinRoomByCode(rawCode) {
    ensureContainers();
    var code = String(rawCode || "").trim().toUpperCase();
    if (!code) { showToast("Room Code daalein (e.g. FB-409)", true); return; }
    if (code.indexOf("FB-") !== 0 && /^\d{3,4}$/.test(code)) code = "FB-" + code;
    var me = getMe();
    var myCls = getActiveClass();

    fbGet(roomPath(code)).then(function (room) {
      if (!room || room.error || !room.code) { showToast("Room " + code + " nahi mila!", true); return; }
      if (room.cls && String(room.cls) !== myCls) {
        showToast("Ye Room " + getClassLabel(String(room.cls)) + " ke liye hai!", true);
        return;
      }
      var modeCfg = MODES[room.mode] || MODES["2v2"];
      var players = room.players || {};
      var team = "B";
      if (players[me.key]) team = players[me.key].team || "B";
      else if (countTeam(players, "B") < modeCfg.b) team = "B";
      else if (countTeam(players, "A") < modeCfg.a) team = "A";
      else { showToast("Room full ho chuka hai!", true); return; }

      __sqResultKey = "";
      state.roomCode = code;
      state.isHost = room.hostKey === me.key;
      state.myKey = me.key;
      state.myTeam = team;
      state.selectedMode = room.mode || "2v2";
      state.selectedSub = room.sub || "";
      state.selectedCh = room.ch || "";
      state.selectedCount = Number(room.qCount) || getChapterQuestionCount(room.sub, room.ch);
      state.xpAwarded = false;
      state.winFxPlayed = false;
      state.room = room;

      var pObj = players[me.key] || {
        name: me.name, fbId: me.fbId, avatarId: me.avatarId, team: team,
        score: 0, correct: 0, wrong: 0, skipped: 0, progress: 0,
        totalTimeSec: 0, done: false, joinedAt: Date.now()
      };
      pObj.name = me.name; pObj.avatarId = me.avatarId; pObj.team = team; pObj.lastPing = Date.now();

      fbPatch(roomPath(code) + "/players/" + encodeURIComponent(me.key), pObj).then(function () {
        if (!room.players) room.players = {};
        room.players[me.key] = pObj;
        showToast("Room " + code + " join ho gaya! (Squad " + team + ")");
        startPolling();
        if (room.status === "playing" && Array.isArray(room.questions) && room.questions.length) {
          state.questions = room.questions;
          startCountdown();
        } else {
          state.phase = "lobby";
          renderLobby();
        }
      });
    }).catch(function () { showToast("Room join nahi ho paya", true); });
  }

  function switchTeam(targetTeam) {
    if (!state.room || state.room.status !== "lobby" || state.myTeam === targetTeam) return;
    var modeCfg = MODES[state.room.mode] || MODES["2v2"];
    var cap = targetTeam === "A" ? modeCfg.a : modeCfg.b;
    if (countTeam(state.room.players, targetTeam) >= cap) {
      showToast("Squad " + targetTeam + " full hai!", true);
      return;
    }
    state.myTeam = targetTeam;
    if (state.room.players && state.room.players[state.myKey]) state.room.players[state.myKey].team = targetTeam;
    fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), { team: targetTeam });
    renderLobby();
  }

  function startPolling() {
    if (state.pollId) clearInterval(state.pollId);
    state.pollId = setInterval(function () {
      if (!state.roomCode) return;
      fbGet(roomPath(state.roomCode)).then(function (room) {
        if (!room || room.error || !room.code) return;
        if (!room.players || typeof room.players !== "object") room.players = {};
        if (room.status === "lobby") {
          var now = Date.now();
          Object.keys(room.players).forEach(function (pk) {
            if (pk === room.hostKey || pk === state.myKey) return;
            var pp = room.players[pk];
            var lp = Number(pp && (pp.lastPing || pp.joinedAt)) || 0;
            if (now - lp > ROOM_PLAYER_TIMEOUT_MS) {
              delete room.players[pk];
              if (state.isHost) {
                fbDelete(roomPath(state.roomCode) + "/players/" + encodeURIComponent(pk));
              }
            }
          });
        }
        if (state.myKey && !room.players[state.myKey] && state.isHost && state.room && state.room.players && state.room.players[state.myKey]) {
          room.players[state.myKey] = state.room.players[state.myKey];
        }
        state.room = room;
        if (state.phase === "lobby") {
          if (room.status === "playing" && Array.isArray(room.questions) && room.questions.length) {
            state.questions = room.questions;
            state.selectedMode = room.mode || state.selectedMode;
            state.selectedSub = room.sub || state.selectedSub;
            state.selectedCh = room.ch || state.selectedCh;
            startCountdown();
          } else {
            state.selectedMode = room.mode || state.selectedMode;
            var act = document.activeElement;
            var isEditingLobby = act && (
              act.id === "fbSqSubSel" ||
              act.id === "fbSqChSel" ||
              act.id === "fbSqJoinInput"
            );
            if (!isEditingLobby) {
              renderLobby();
            }
          }
        } else if (state.phase === "playing" || state.phase === "countdown" || state.phase === "result") {
          if (state.phase === "playing" || state.phase === "countdown") {
            var curModeKey = room.mode || state.selectedMode || "2v2";
            var is1v1Match = (curModeKey === "1v1");
            Object.keys(room.players || {}).forEach(function (pk) {
              if (pk === state.myKey) return;
              var pl = room.players[pk];
              if (!pl) return;
              var hasLeft = (pl.left === true || pl.status === "left");
              if (hasLeft && !state.notifiedLeftKeys[pk]) {
                state.notifiedLeftKeys[pk] = true;
                if (is1v1Match) {
                  show1v1OpponentLeftModal(pl.name || "Opponent");
                } else {
                  showTeamLeaveBanner(pl.name || "Player", pl.team || "A");
                }
              }
            });
          }
          var isRes = (state.phase === "result");
          var snap = (isRes && state.finalSnapshot) ? state.finalSnapshot : null;
          var myCorr = snap ? snap.correct : state.correct;
          var myWrong = snap ? snap.wrong : state.wrong;
          var mySkip = snap ? snap.skipped : state.skipped;
          var myScore = snap ? snap.score : state.score;
          var myProg = snap ? snap.progress : (myCorr + myWrong + mySkip);
          var myTime = snap ? snap.totalTimeSec : state.totalTimeSec;

          if (state.myKey) {
            if (!room.players || typeof room.players !== "object") room.players = {};
            var rp = room.players[state.myKey] || {};
            var remoteProg = Number(rp.progress) || 0;
            var remoteDone = !!rp.done;
            var stale = (
              !room.players[state.myKey] ||
              remoteProg < myProg ||
              (Number(rp.score) || 0) < myScore ||
              (Number(rp.correct) || 0) < myCorr ||
              (isRes && (!remoteDone || Number(rp.correct) !== myCorr || Number(rp.wrong) !== myWrong || Number(rp.skipped) !== mySkip || remoteProg !== myProg))
            );
            if (stale) {
              var syncObj = {
                score: myScore,
                correct: myCorr,
                wrong: myWrong,
                skipped: mySkip,
                progress: myProg,
                totalTimeSec: myTime,
                done: isRes
              };
              room.players[state.myKey] = Object.assign({}, rp, {
                name: rp.name || getMe().name,
                team: rp.team || state.myTeam,
                avatarId: rp.avatarId || getMe().avatarId
              }, syncObj);
              if (state.roomCode) {
                fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), syncObj).catch(function () {});
              }
            }
          }
          if (isRes) renderResult();
          else updateLiveScoreboard();
        }
      }).catch(function () {});
    }, POLL_MS);
  }

  /* ---------- LOBBY UI ---------- */
  function renderLobby() {
    var sc = ensureContainers();
    sc.classList.add("open");
    var room = state.room || {};
    var cls = room.cls || getActiveClass();
    var modeKey = state.isHost ? state.selectedMode : (room.mode || "2v2");
    var modeCfg = MODES[modeKey] || MODES["2v2"];
    var players = room.players || {};
    var teamA = getTeamPlayers(players, "A");
    var teamB = getTeamPlayers(players, "B");
    var totalJoined = teamA.length + teamB.length;
    var totalCap = modeCfg.a + modeCfg.b;
    var isFull = isRoomFull(players, modeKey);
    var startBtnText = state.isHost
      ? (isFull ? "▶ Clash Shuru Karein" : ("⏳ Waiting (" + totalJoined + "/" + totalCap + ")"))
      : (isFull ? "⏳ Host start karega..." : ("⏳ Waiting (" + totalJoined + "/" + totalCap + ")"));
    var statusNoteHtml = isFull
      ? ('🟢 <b>Sabhi slots full!</b> ' + (state.isHost ? "Aap match start kar sakte hain" : "Host match start karega") + ' • Joined: <b>' + totalJoined + '/' + totalCap + '</b>')
      : ('🟠 <b>' + esc(getClassLabel(cls)) + ' Only</b> • Pure slots (' + totalCap + '/' + totalCap + ') bharne par Host start karega • Joined: <b>' + totalJoined + '/' + totalCap + '</b>');

    var subs = getSubjectsForClass(cls);
    var curSub = state.selectedSub && subs.indexOf(state.selectedSub) !== -1 ? state.selectedSub : (room.sub || subs[0] || "");
    var chs = getChaptersForSub(curSub);
    var curCh = state.selectedCh && chs.indexOf(state.selectedCh) !== -1 ? state.selectedCh : (room.ch || chs[0] || "");

    function renderSlots(list, cap, teamLetter) {
      var html = "";
      for (var i = 0; i < cap; i++) {
        var p = list[i];
        if (p) {
          html += '<div class="fb-sq-slot filled ' + teamLetter.toLowerCase() + '">' +
            avatarCircleHtml(p.avatarId, p.name) +
            '<span class="fb-sq-pname">' + esc(p.name) + (p.key === state.myKey ? " (Aap)" : "") + (p.key === room.hostKey ? " ★" : "") + '</span>' +
          '</div>';
        } else {
          html += '<button type="button" class="fb-sq-slot empty" data-switch="' + teamLetter + '">+ Slot ' + teamLetter + (i + 1) + '</button>';
        }
      }
      return html;
    }

    var modeBtnsHtml = Object.keys(MODES).map(function (mk) {
      return '<button type="button" class="fb-sq-mode ' + (mk === modeKey ? "active" : "") + '" data-mode="' + mk + '"' +
        (state.isHost ? "" : " disabled") + '>' + mk + '</button>';
    }).join("");

    var subOpts = subs.map(function (s) {
      return '<option value="' + esc(s) + '"' + (s === curSub ? " selected" : "") + '>' + esc(displaySubName(s)) + '</option>';
    }).join("");

    var chOpts = chs.map(function (c) {
      var n = (allQuestions[curSub] && Array.isArray(allQuestions[curSub][c])) ? allQuestions[curSub][c].length : 0;
      return '<option value="' + esc(c) + '"' + (c === curCh ? " selected" : "") + '>' + esc(c) + ' (' + n + ' Qs)</option>';
    }).join("");

    sc.innerHTML =
      '<div class="fb-sq-wrap">' +
        '<div class="fb-sq-top">' +
          '<button type="button" class="fb-sq-back" id="fbSqCloseBtn">← Back</button>' +
          '<div class="fb-sq-title">⚔️ Squad Clash</div>' +
          '<button type="button" class="fb-sq-room-pill" id="fbSqCodePill">ROOM: ' + esc(state.roomCode) + '</button>' +
        '</div>' +
        '<div class="fb-sq-card">' +
          '<div class="fb-sq-modes">' + modeBtnsHtml + '</div>' +
          '<div class="fb-sq-row">' +
            '<select id="fbSqSubSel" class="fb-sq-sel"' + (state.isHost ? "" : " disabled") + '>' + subOpts + '</select>' +
            '<div class="fb-sq-qbadge" id="fbSqQBadge">' + getChapterQuestionCount(curSub, curCh) + ' Qs</div>' +
          '</div>' +
          '<select id="fbSqChSel" class="fb-sq-sel"' + (state.isHost ? "" : " disabled") + '>' + chOpts + '</select>' +
          '<div class="fb-sq-teams">' +
            '<div class="fb-sq-team a"><div class="fb-sq-team-hd"><span>Squad A</span><span>' + teamA.length + '/' + modeCfg.a + '</span></div>' + renderSlots(teamA, modeCfg.a, "A") + '</div>' +
            '<div class="fb-sq-vs">VS</div>' +
            '<div class="fb-sq-team b"><div class="fb-sq-team-hd"><span>Squad B</span><span>' + teamB.length + '/' + modeCfg.b + '</span></div>' + renderSlots(teamB, modeCfg.b, "B") + '</div>' +
          '</div>' +
          '<div class="fb-sq-actions">' +
            '<button type="button" class="fb-sq-btn-start" id="fbSqStartBtn"' + ((state.isHost && isFull) ? "" : " disabled") + '>' + startBtnText + '</button>' +
            '<button type="button" class="fb-sq-btn-inv" id="fbSqCopyBtn">🔗 Invite Code Copy</button>' +
          '</div>' +
          '<button type="button" class="fb-sq-btn-ffinv" id="fbSqFfInvBtn">➕ Invite Online Friends</button>' +
          '<button type="button" class="fb-sq-btn-wa" id="fbSqWaBtn">💬 WhatsApp par Invite Link Bhejein</button>' +
          '<div class="fb-sq-joinbar">' +
            '<input id="fbSqJoinInput" placeholder="Dusre ka Room Code (FB-409)" maxlength="10" />' +
            '<button type="button" id="fbSqJoinBtn">JOIN</button>' +
          '</div>' +
          '<div class="fb-sq-note' + (isFull ? "" : " wait") + '">' + statusNoteHtml + '</div>' +
        '</div>' +
      '</div>';

    document.getElementById("fbSqCloseBtn").onclick = closeScreen;
    document.getElementById("fbSqCodePill").onclick = copyInviteCode;
    document.getElementById("fbSqCopyBtn").onclick = copyInviteCode;
    document.getElementById("fbSqFfInvBtn").onclick = openInviteDrawer;
    document.getElementById("fbSqWaBtn").onclick = shareWhatsApp;
    document.getElementById("fbSqJoinBtn").onclick = function () {
      joinRoomByCode((document.getElementById("fbSqJoinInput") || {}).value || "");
    };

    sc.querySelectorAll(".fb-sq-mode").forEach(function (b) {
      b.onclick = function () {
        if (!state.isHost) return;
        state.selectedMode = b.dataset.mode;
        if (state.room) state.room.mode = state.selectedMode;
        fbPatch(roomPath(state.roomCode), { mode: state.selectedMode });
        renderLobby();
      };
    });
    sc.querySelectorAll("[data-switch]").forEach(function (b) {
      b.onclick = function () { switchTeam(b.dataset.switch); };
    });

    if (state.isHost) {
      document.getElementById("fbSqSubSel").onchange = function (e) {
        state.selectedSub = e.target.value;
        var nextChs = getChaptersForSub(state.selectedSub);
        state.selectedCh = nextChs[0] || "";
        state.selectedCount = getChapterQuestionCount(state.selectedSub, state.selectedCh);
        if (state.room) {
          state.room.sub = state.selectedSub;
          state.room.ch = state.selectedCh;
          state.room.qCount = state.selectedCount;
        }
        fbPatch(roomPath(state.roomCode), { sub: state.selectedSub, ch: state.selectedCh, qCount: state.selectedCount });
        renderLobby();
      };
      document.getElementById("fbSqChSel").onchange = function (e) {
        state.selectedCh = e.target.value;
        state.selectedCount = getChapterQuestionCount(state.selectedSub, state.selectedCh);
        if (state.room) {
          state.room.ch = state.selectedCh;
          state.room.qCount = state.selectedCount;
        }
        var qb = document.getElementById("fbSqQBadge");
        if (qb) qb.textContent = state.selectedCount + " Qs";
        fbPatch(roomPath(state.roomCode), { ch: state.selectedCh, qCount: state.selectedCount });
      };
      document.getElementById("fbSqStartBtn").onclick = hostStartMatch;
    }
  }

  function getInviteUrl() {
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("squad", state.roomCode);
      return u.toString();
    } catch (e) {
      return "https://bawankumar-cyber.github.io/Focus-Board/?squad=" + encodeURIComponent(state.roomCode);
    }
  }

  function copyInviteCode() {
    var txt = state.roomCode;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        showToast("Room Code copy ho gaya: " + txt);
      }).catch(function () { showToast("Code: " + txt); });
    } else {
      showToast("Room Code: " + txt);
    }
  }

  function shareWhatsApp() {
    var msg = "⚔️ Focus Board Squad Clash (" + state.selectedMode + ") mein aa jao!\n" +
      "🔑 Room Code: " + state.roomCode + "\n" +
      "📚 Subject: " + displaySubName(state.selectedSub) + "\n" +
      "👇 Seedhe join karein:\n" + getInviteUrl();
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  }

  /* ---------- MATCH START & LIVE QUIZ ---------- */
  function hostStartMatch() {
    if (!state.isHost) {
      showToast("Sirf room banane wala (Host) start kar sakta hai!", true);
      return;
    }
    var modeCfg = MODES[state.selectedMode] || MODES["2v2"];
    var totalCap = modeCfg.a + modeCfg.b;
    function launchWithRoom(latestRoom) {
      var players = Object.assign({}, (latestRoom && latestRoom.players) || (state.room && state.room.players) || {});
      var now = Date.now();
      var removedOffline = false;
      Object.keys(players).forEach(function (pk) {
        if (pk === state.myKey) return;
        var pp = players[pk];
        var lp = Number(pp && (pp.lastPing || pp.joinedAt)) || 0;
        if (now - lp > ROOM_PLAYER_TIMEOUT_MS) {
          delete players[pk];
          removedOffline = true;
          fbDelete(roomPath(state.roomCode) + "/players/" + encodeURIComponent(pk));
        }
      });
      var joined = countTeam(players, "A") + countTeam(players, "B");
      if (removedOffline) {
        if (state.room) state.room.players = players;
        renderLobby();
        showToast("Koi player offline ho gaya! Abhi " + joined + "/" + totalCap + " hi active hain.", true);
        return;
      }
      if (!isRoomFull(players, state.selectedMode)) {
        showToast("Abhi pure slots nahi bhare! (" + joined + "/" + totalCap + " joined)", true);
        if (latestRoom && !latestRoom.error && latestRoom.code) {
          state.room = latestRoom;
          renderLobby();
        }
        return;
      }
      var qs = buildQuestions(state.selectedSub, state.selectedCh);
      if (!qs.length) { showToast("Is chapter mein sawal nahi mile!", true); return; }
      state.questions = qs;
      var patch = {
        status: "playing", startedAt: Date.now(), questions: qs,
        mode: state.selectedMode, sub: state.selectedSub, ch: state.selectedCh, qCount: qs.length
      };
      fbPatch(roomPath(state.roomCode), patch).then(function () {
        if (state.room) Object.assign(state.room, patch);
        startCountdown();
      }).catch(function () { showToast("Internet check karein", true); });
    }
    fbGet(roomPath(state.roomCode)).then(launchWithRoom).catch(function () {
      launchWithRoom(state.room);
    });
  }

  function startCountdown() {
    __sqResultKey = "";
    state.phase = "countdown";
    try { window.history.pushState({ fbSquadLock: 1 }, ""); } catch (e) {}
    state.countdownVal = 3;
    state.qIndex = 0; state.correct = 0; state.wrong = 0; state.skipped = 0;
    state.score = 0; state.totalTimeSec = 0; state.winFxPlayed = false; state.finalSnapshot = null; state.forceShowResult = false; state.notifiedLeftKeys = {}; state.opponentLeftModalShown = false;
    renderCountdown();
    if (state.countdownId) clearInterval(state.countdownId);
    state.countdownId = setInterval(function () {
      state.countdownVal--;
      if (state.countdownVal <= 0) {
        clearInterval(state.countdownId); state.countdownId = null;
        state.phase = "playing";
        publishPresence("playing");
        renderQuestion();
      } else {
        renderCountdown();
      }
    }, 850);
  }

  function renderCountdown() {
    var sc = ensureContainers();
    sc.innerHTML =
      '<div class="fb-sq-wrap"><div class="fb-sq-cd">' +
        '<div style="font-size:15px;font-weight:800;color:#7dd3fc;margin-bottom:14px;">⚔️ ' + esc(state.selectedMode) + ' Squad Clash Shuru!</div>' +
        '<div class="fb-sq-cd-num">' + state.countdownVal + '</div>' +
        '<div style="font-size:13px;color:#cbd5e1;margin-top:16px;">' + esc(displaySubName(state.selectedSub)) + ' • ' + state.questions.length + ' Sawal</div>' +
      '</div></div>';
  }

  function getSideOrder() {
    var leftLetter = (state.myTeam === "B") ? "B" : "A";
    var rightLetter = (leftLetter === "A") ? "B" : "A";
    return { left: leftLetter, right: rightLetter };
  }

  function sideLabelName(list, fallback) {
    if (!list || !list.length) return fallback;
    if (list.length === 1) return String(list[0].name || fallback);
    return list.map(function (p) { return String(p.name || "").split(" ")[0]; }).join(" + ").slice(0, 20);
  }

  function updateLiveScoreboard() {
    var players = (state.room && state.room.players) || {};
    var ord = getSideOrder();
    var qTot = Math.max(1, state.questions.length || Number((state.room && state.room.qCount) || 1));
    var lList = getTeamPlayers(players, ord.left);
    var rList = getTeamPlayers(players, ord.right);
    var lMax = Math.max(qTot, lList.length * qTot);
    var rMax = Math.max(qTot, rList.length * qTot);
    var elLS = document.getElementById("fbSqScoreL");
    var elRS = document.getElementById("fbSqScoreR");
    var elLP = document.getElementById("fbSqProgL");
    var elRP = document.getElementById("fbSqProgR");
    if (elLS) elLS.textContent = String(sumField(lList, "score"));
    if (elRS) elRS.textContent = String(sumField(rList, "score"));
    if (elLP) elLP.textContent = sumField(lList, "progress") + "/" + lMax + " Qs";
    if (elRP) elRP.textContent = sumField(rList, "progress") + "/" + rMax + " Qs";
  }

  function confirmExitMatch(onYes) {
    var msg = "Match beech mein chhodna chahte hain? Aapka live progress ruk jayega.";
    if (typeof window.fbConfirm === "function") {
      window.fbConfirm(msg, {
        title: "Match Chhodna Hai?",
        okText: "Haan, Exit",
        cancelText: "Nahi, Khelo",
        danger: true
      }).then(function (ok) {
        if (ok) onYes();
      }).catch(function () {});
    } else if (window.confirm("Match beech mein chhodna chahte hain?")) {
      onYes();
    }
  }

  function renderQuestion() {
    var sc = ensureContainers();
    var item = state.questions[state.qIndex];
    if (!item) { finishMatch(); return; }
    state.answeredLock = false;
    state.timeLeft = Q_TIME_SEC;
    state.qStartMs = Date.now();

    var players = (state.room && state.room.players) || {};
    var ord = getSideOrder();
    var lList = getTeamPlayers(players, ord.left);
    var rList = getTeamPlayers(players, ord.right);
    var qTot = Math.max(1, state.questions.length || 1);
    var isBossQ = (qTot > 1 && state.qIndex === qTot - 1);
    var lMax = Math.max(qTot, lList.length * qTot);
    var rMax = Math.max(qTot, rList.length * qTot);
    var lAv = (lList[0] ? avatarCircleHtml(lList[0].avatarId, lList[0].name) : avatarCircleHtml(getMe().avatarId, getMe().name));
    var rAv = (rList[0] ? avatarCircleHtml(rList[0].avatarId, rList[0].name) : avatarCircleHtml("", "?"));

    var letters = ["A", "B", "C", "D"];
    var optsHtml = item.options.map(function (opt, idx) {
      return '<button type="button" class="fb-sq-opt" data-idx="' + idx + '">' +
        '<span class="k">' + letters[idx] + '</span><span>' + esc(opt) + '</span>' +
      '</button>';
    }).join("");

    sc.innerHTML =
      '<div class="fb-sq-wrap">' +
        '<div class="fb-sq-top">' +
          '<button type="button" class="fb-sq-back" id="fbSqLeaveBtn">← Exit</button>' +
          '<div class="fb-sq-room-pill">GROUP ' + ord.left + ' • ROOM: ' + esc(state.roomCode) + '</div>' +
        '</div>' +
        '<div class="fb-sq-vslive">' +
          '<div class="fb-sq-vside me">' +
            '<div class="fb-sq-vtop"><span class="fb-sq-gbadge">GROUP ' + ord.left + '</span></div>' +
            '<div class="fb-sq-vav">' + lAv + '</div>' +
            '<div class="fb-sq-vname">' + esc(sideLabelName(lList, getMe().name)) + '</div>' +
            '<div class="fb-sq-vscore" id="fbSqScoreL">' + sumField(lList, "score") + '</div>' +
            '<div class="fb-sq-vprog" id="fbSqProgL">' + sumField(lList, "progress") + '/' + lMax + ' Qs</div>' +
          '</div>' +
          '<div class="fb-sq-vmid">' +
            '<div class="fb-sq-vorb">VS</div>' +
            '<div class="fb-sq-timer" id="fbSqTimer">⏱ ' + state.timeLeft + 's</div>' +
          '</div>' +
          '<div class="fb-sq-vside opp">' +
            '<div class="fb-sq-vtop"><span class="fb-sq-gbadge opp">GROUP ' + ord.right + '</span></div>' +
            '<div class="fb-sq-vav">' + rAv + '</div>' +
            '<div class="fb-sq-vname">' + esc(sideLabelName(rList, "Opponent")) + '</div>' +
            '<div class="fb-sq-vscore" id="fbSqScoreR">' + sumField(rList, "score") + '</div>' +
            '<div class="fb-sq-vprog" id="fbSqProgR">' + sumField(rList, "progress") + '/' + rMax + ' Qs</div>' +
          '</div>' +
        '</div>' +
        '<div class="fb-sq-qcard">' +
          '<div class="fb-sq-qmeta">सवाल ' + (state.qIndex + 1) + ' / ' + state.questions.length + ' • Group ' + ord.left + (isBossQ ? ' <span class="fb-fx-boss">👑 2x BOSS Q</span>' : '') + '</div>' +
          '<div class="fb-sq-qtext">' + esc(item.q) + '</div>' +
          optsHtml +
        '</div>' +
      '</div>';

    document.getElementById("fbSqLeaveBtn").onclick = function () {
      if (state.phase === "playing" || state.phase === "countdown") {
        confirmExitMatch(closeScreen);
        return;
      }
      closeScreen();
    };
    sc.querySelectorAll(".fb-sq-opt").forEach(function (btn) {
      btn.onclick = function () { submitAnswer(Number(btn.dataset.idx)); };
    });

    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(function () {
      if (state.phase !== "playing" || !state.roomCode) {
        clearInterval(state.timerId);
        state.timerId = null;
        return;
      }
      state.timeLeft--;
      if (state.timeLeft > 0 && state.timeLeft <= 5) playFx("tick");
      var tEl = document.getElementById("fbSqTimer");
      if (tEl) tEl.textContent = "⏱ " + Math.max(0, state.timeLeft) + "s";
      if (state.timeLeft <= 0) {
        clearInterval(state.timerId);
        state.timerId = null;
        submitAnswer(-1);
      }
    }, 1000);
  }

  function submitAnswer(chosenIdx) {
    if (state.answeredLock) return;
    state.answeredLock = true;
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }

    var item = state.questions[state.qIndex];
    var isBossQ = (state.questions.length > 1 && state.qIndex === state.questions.length - 1);
    var elapsed = Math.min(Q_TIME_SEC, Math.max(0.2, (Date.now() - state.qStartMs) / 1000));
    state.totalTimeSec = Math.round((state.totalTimeSec + elapsed) * 10) / 10;

    if (chosenIdx === item.answer) {
      state.correct++;
      state.score += isBossQ ? 2 : 1;
      playFx("correct");
    } else if (chosenIdx === -1) {
      state.skipped++;
      playFx("wrong");
    } else {
      state.wrong++;
      playFx("wrong");
    }

    document.querySelectorAll("#fbSquadScreen .fb-sq-opt").forEach(function (b) {
      var idx = Number(b.dataset.idx);
      b.disabled = true;
      if (idx === item.answer) b.classList.add("correct");
      else if (idx === chosenIdx) b.classList.add("wrong");
    });

    if (state.room && state.room.players && state.room.players[state.myKey]) {
      state.room.players[state.myKey].score = state.score;
      state.room.players[state.myKey].correct = state.correct;
      state.room.players[state.myKey].wrong = state.wrong;
      state.room.players[state.myKey].skipped = state.skipped;
      state.room.players[state.myKey].progress = state.qIndex + 1;
      state.room.players[state.myKey].totalTimeSec = state.totalTimeSec;
    }
    updateLiveScoreboard();

    fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), {
      score: state.score, correct: state.correct, wrong: state.wrong,
      skipped: state.skipped, progress: state.qIndex + 1, totalTimeSec: state.totalTimeSec
    }).catch(function () {});

    setTimeout(function () {
      state.qIndex++;
      if (state.qIndex < state.questions.length) renderQuestion();
      else finishMatch();
    }, 750);
  }

  function finishMatch() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    state.phase = "result";
    var totalAttempted = state.correct + state.wrong + state.skipped;
    var finalProg = Math.max(state.questions.length || 0, totalAttempted);
    var snap = {
      score: state.score,
      correct: state.correct,
      wrong: state.wrong,
      skipped: state.skipped,
      progress: finalProg,
      totalTimeSec: state.totalTimeSec,
      done: true
    };
    state.finalSnapshot = snap;
    if (state.room && state.room.players && state.myKey) {
      state.room.players[state.myKey] = Object.assign({}, state.room.players[state.myKey] || {
        name: getMe().name, team: state.myTeam, avatarId: getMe().avatarId
      }, snap);
    }
    awardSquadXp();
    renderResult();
    fbPatch(roomPath(state.roomCode) + "/players/" + encodeURIComponent(state.myKey), snap)
      .then(function () {
        if (state.phase === "result") renderResult();
      })
      .catch(function () {});
  }

  function awardSquadXp() {
    if (state.xpAwarded) return;
    state.xpAwarded = true;
    var xpGain = Math.max(0, state.correct);
    try {
      if (typeof window.fbAddXP === "function") window.fbAddXP(xpGain, "Squad Clash");
    } catch (e) {}
  }

  /* ---------- PRO ESPORTS TWO-BOX RESULT SCREEN ---------- */
  function renderResult() {
    var sc = ensureContainers();
    var room = state.room || {};
    var players = room.players || {};
    if (state.finalSnapshot && state.myKey) {
      players[state.myKey] = Object.assign({}, players[state.myKey] || {
        name: getMe().name, team: state.myTeam, avatarId: getMe().avatarId
      }, state.finalSnapshot);
    }

    var snapKey = (state.roomCode || "") + "|" + Object.keys(players).sort().map(function (k) {
      var p = players[k] || {};
      return k + ":" + (p.score || 0) + ":" + (p.progress || 0) + ":" + (p.done ? 1 : 0) + ":" + (p.correct || 0);
    }).join(",") + "|" + (state.forceShowResult ? 1 : 0);

    if (__sqResultKey === snapKey && sc.querySelector("#fbSqResultCaptureArea")) {
      return;
    }
    __sqResultKey = snapKey;

    var prevScrollTop = sc.scrollTop;

    var mode = room.mode || state.selectedMode || "2v2";
    var qCount = Number(room.qCount || state.questions.length || getChapterQuestionCount(room.sub || state.selectedSub, room.ch || state.selectedCh) || 1);

    var ord = getSideOrder();
    var teamA = getTeamPlayers(players, ord.left);
    var teamB = getTeamPlayers(players, ord.right);

    var allP = teamA.concat(teamB);
    allP.sort(function (a, b) {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      return (a.totalTimeSec || 999) - (b.totalTimeSec || 999);
    });
    var mvp = allP.length && (allP[0].score || 0) > 0 ? allP[0] : null;
    var mvpKey = mvp ? mvp.key : "";

    var scoreA = sumField(teamA, "score"), scoreB = sumField(teamB, "score");
    var corrA = sumField(teamA, "correct"), corrB = sumField(teamB, "correct");
    var wrongA = sumField(teamA, "wrong"), wrongB = sumField(teamB, "wrong");
    var skipA = sumField(teamA, "skipped"), skipB = sumField(teamB, "skipped");
    var progA = sumField(teamA, "progress"), progB = sumField(teamB, "progress");
    var maxProgA = Math.max(qCount, teamA.length * qCount);
    var maxProgB = Math.max(qCount, teamB.length * qCount);
    var pctA = Math.min(100, Math.round((progA / maxProgA) * 100));
    var pctB = Math.min(100, Math.round((progB / maxProgB) * 100));

    var attA = corrA + wrongA + skipA, attB = corrB + wrongB + skipB;
    var accA = attA > 0 ? Math.round((corrA / attA) * 100) : 0;
    var accB = attB > 0 ? Math.round((corrB / attB) * 100) : 0;
    var avgTimeA = teamA.length ? (sumField(teamA, "totalTimeSec") / teamA.length) : 0;
    var avgTimeB = teamB.length ? (sumField(teamB, "totalTimeSec") / teamB.length) : 0;
    var allDoneA = teamA.length > 0 && teamA.every(function (p) { return !!p.done; });
    var allDoneB = teamB.length > 0 && teamB.every(function (p) { return !!p.done; });
    var everyoneDone = (teamA.length > 0 && allDoneA) && (teamB.length === 0 || allDoneB);

    if (!everyoneDone && !state.forceShowResult) {
      var myLocked = state.finalSnapshot || { score: state.score, correct: state.correct, wrong: state.wrong, progress: qCount };
      var oppPct = Math.min(100, Math.round((progB / maxProgB) * 100));
      var lAvW = teamA[0] ? avatarCircleHtml(teamA[0].avatarId, teamA[0].name) : avatarCircleHtml(getMe().avatarId, getMe().name);
      var rAvW = teamB[0] ? avatarCircleHtml(teamB[0].avatarId, teamB[0].name) : avatarCircleHtml("", "?");
      sc.innerHTML =
        '<div class="fb-sq-wrap">' +
          '<div class="fb-sq-top">' +
            '<button type="button" class="fb-sq-back" id="fbSqWaitExit">← Exit</button>' +
            '<div class="fb-sq-room-pill">GROUP ' + ord.left + ' • ' + esc(state.roomCode) + '</div>' +
          '</div>' +
          '<div class="fb-sq-vslive">' +
            '<div class="fb-sq-vside me">' +
              '<div class="fb-sq-vtop"><span class="fb-sq-gbadge">GROUP ' + ord.left + '</span></div>' +
              '<div class="fb-sq-vav">' + lAvW + '</div>' +
              '<div class="fb-sq-vname">' + esc(sideLabelName(teamA, getMe().name)) + '</div>' +
              '<div class="fb-sq-vscore">' + myLocked.score + '</div>' +
              '<div class="fb-sq-vprog">' + progA + '/' + maxProgA + ' Qs • DONE ✓</div>' +
            '</div>' +
            '<div class="fb-sq-vmid"><div class="fb-sq-vorb">VS</div></div>' +
            '<div class="fb-sq-vside opp">' +
              '<div class="fb-sq-vtop"><span class="fb-sq-gbadge opp">GROUP ' + ord.right + '</span></div>' +
              '<div class="fb-sq-vav">' + rAvW + '</div>' +
              '<div class="fb-sq-vname">' + esc(sideLabelName(teamB, "Opponent")) + '</div>' +
              '<div class="fb-sq-vscore">' + scoreB + '</div>' +
              '<div class="fb-sq-vprog">' + progB + '/' + maxProgB + ' Qs • PLAYING...</div>' +
            '</div>' +
          '</div>' +
          '<div class="fb-sq-card fb-sq-wait">' +
            '<div class="fb-sq-wait-ring"></div>' +
            '<h2>Opponent Ka Intezar Hai...</h2>' +
            '<p>Aapne sabhi sawal poore kar liye hain (' + myLocked.correct + ' sahi, ' + myLocked.wrong + ' galat). Jaise hi Group ' + ord.right + ' khatam karega, dono ka result ek saath dikhega!</p>' +
            '<div class="fb-sq-prog-labels"><span>Group ' + ord.left + ': DONE ✓</span><span>Group ' + ord.right + ': ' + progB + '/' + maxProgB + ' Qs (' + oppPct + '%)</span></div>' +
            '<div class="fb-sq-bar-track"><div class="fb-sq-bar-fill b" style="width:' + oppPct + '%;"></div></div>' +
            '<button type="button" class="fb-sq-wait-btn" id="fbSqForceResBtn">Abhi Result Dekhein</button>' +
          '</div>' +
        '</div>';
      var wExit = document.getElementById("fbSqWaitExit");
      if (wExit) wExit.onclick = function () { confirmExitMatch(closeScreen); };
      var fBtn = document.getElementById("fbSqForceResBtn");
      if (fBtn) fBtn.onclick = function () { state.forceShowResult = true; renderResult(); };
      return;
    }

    var xpA = Math.max(0, corrA);
    var xpB = Math.max(0, corrB);

    function renderTeamBox(list, letter, score, allDone) {
      var l = letter.toLowerCase();
      var avStack = list.slice(0, 4).map(function (p) {
        return avatarCircleHtml(p.avatarId, p.name);
      }).join("") || avatarCircleHtml("", "?");
      var membersHtml = list.map(function (p) {
        var isMvp = p.key === mvpKey;
        return '<div class="fb-sq-tb-member ' + l + (isMvp ? " mvp" : "") + '">' +
          '<span class="mn">' + esc(p.name) + (isMvp ? " ★" : "") + '</span>' +
          '<span class="ms">' + (Number(p.score) || 0) + '</span>' +
        '</div>';
      }).join("") || '<div class="fb-sq-tb-member ' + l + '"><span class="mn">No player</span><span class="ms">0</span></div>';
      return '<div class="fb-sq-teambox ' + l + '">' +
        '<div class="fb-sq-avstack">' + avStack + '</div>' +
        '<div class="fb-sq-tb-label">SQUAD ' + letter + '</div>' +
        '<div class="fb-sq-tb-score">' + score + '</div>' +
        membersHtml +
        '<div class="fb-sq-tb-stat">' + (allDone ? "FINISHED" : "PLAYING...") + '</div>' +
      '</div>';
    }

    var winnerText = "🤝 Match Draw!";
    var iWon = false;
    if (accA > accB) {
      winnerText = "🏆 Group " + ord.left + " Jeeta! (" + accA + "%)";
      iWon = true;
    } else if (accB > accA) {
      winnerText = "🏆 Group " + ord.right + " Jeeta! (" + accB + "%)";
    } else if (avgTimeA < avgTimeB) {
      winnerText = "🏆 Group " + ord.left + " Jeeta! (Tez Samay)";
      iWon = true;
    } else if (avgTimeB < avgTimeA) {
      winnerText = "🏆 Group " + ord.right + " Jeeta! (Tez Samay)";
    }
    if (iWon && !state.winFxPlayed) {
      state.winFxPlayed = true;
      playFx("win");
    }
    var myXp = xpA;
    var subText = "+" + myXp + " Battle XP" + (mvp ? (" • MVP: " + mvp.name + " (" + mvp.score + " pts)") : "");
    var shareSummary = "⚔️ Focus Board " + mode + " Squad Clash Result\n" +
      winnerText + "\n" +
      "Group " + ord.left + ": " + scoreA + " (" + accA + "%) vs Group " + ord.right + ": " + scoreB + " (" + accB + "%)\n" +
      "📚 Subject: " + displaySubName(room.sub || state.selectedSub) + "\n" +
      "🏆 Room: " + state.roomCode;

    sc.innerHTML =
      '<div class="fb-sq-wrap">' +
        '<div class="fb-sq-top">' +
          '<button type="button" class="fb-sq-back" id="fbSqResExitTop">← Exit</button>' +
          '<div class="fb-sq-sub-pill">' + esc(displaySubName(room.sub || state.selectedSub)) + ' • ' + esc(mode) + ' • ' + esc(state.roomCode) + '</div>' +
        '</div>' +

        '<div id="fbSqResultCaptureArea" style="padding:10px;border-radius:20px;background:#090e1c;">' +
          '<div class="fb-sq-cap-brand">⚔️ Focus Board • ' + esc(mode) + ' Squad Clash • ' + esc(displaySubName(room.sub || state.selectedSub)) + '</div>' +
          '<div class="fb-sq-card">' +
            '<div class="fb-sq-res-grid">' +
              renderTeamBox(teamA, ord.left, scoreA, allDoneA) +
              '<div class="fb-sq-vs-mid"><div class="fb-sq-vs-orb">VS</div><div class="fb-sq-vs-mode">' + esc(mode) + '</div></div>' +
              renderTeamBox(teamB, ord.right, scoreB, allDoneB) +
            '</div>' +
            '<div class="fb-sq-prog-labels"><span>Group ' + ord.left + ': ' + progA + '/' + maxProgA + ' Qs</span><span>Group ' + ord.right + ': ' + progB + '/' + maxProgB + ' Qs</span></div>' +
            '<div class="fb-sq-dual-bar">' +
              '<div class="fb-sq-bar-track"><div class="fb-sq-bar-fill a" style="width:' + pctA + '%;"></div></div>' +
              '<div class="fb-sq-bar-track"><div class="fb-sq-bar-fill b" style="width:' + pctB + '%;"></div></div>' +
            '</div>' +
          '</div>' +

          '<div class="fb-sq-card" style="margin-bottom:0;">' +
            '<div class="fb-sq-win-banner">' +
              '<h2>' + winnerText + '</h2>' +
              '<p>' + esc(subText) + '</p>' +
            '</div>' +
            '<table class="fb-sq-table" style="margin-bottom:0;">' +
              '<thead><tr><th>तुलना</th><th class="col-a">Group ' + ord.left + '</th><th class="col-b">Group ' + ord.right + '</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>कुल स्कोर (अंक)</td><td class="' + (scoreA >= scoreB ? "win" : "") + '">' + scoreA + '</td><td class="' + (scoreB > scoreA ? "win" : "") + '">' + scoreB + '</td></tr>' +
                '<tr><td>सही (✓)</td><td class="' + (corrA >= corrB ? "win" : "") + '">' + corrA + ' / ' + maxProgA + '</td><td class="' + (corrB > corrA ? "win" : "") + '">' + corrB + ' / ' + maxProgB + '</td></tr>' +
                '<tr><td>गलत (×)</td><td class="' + (wrongA < wrongB ? "win" : "") + '">' + wrongA + '</td><td class="' + (wrongB < wrongA ? "win" : "") + '">' + wrongB + '</td></tr>' +
                '<tr><td>छोड़े (–)</td><td>' + skipA + '</td><td>' + skipB + '</td></tr>' +
                '<tr><td>सटीकता (%)</td><td class="' + (accA >= accB ? "win" : "") + '">' + accA + '%</td><td class="' + (accB > accA ? "win" : "") + '">' + accB + '%</td></tr>' +
                '<tr><td>औसत समय</td><td>' + formatTime(avgTimeA) + '</td><td>' + formatTime(avgTimeB) + '</td></tr>' +
                '<tr><td>XP इनाम</td><td class="' + (xpA >= xpB ? "win" : "") + '">+' + xpA + ' XP</td><td class="' + (xpB > xpA ? "win" : "") + '">+' + xpB + ' XP</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="fb-sq-card" style="margin-top:10px;">' +
          '<div class="fb-sq-share-row">' +
            '<button type="button" class="fb-sq-btn-dl" id="fbSqDlPngBtn">📥 Download PNG</button>' +
            '<button type="button" class="fb-sq-btn-sh" id="fbSqShareBtn">📤 Share Result</button>' +
          '</div>' +
          '<div class="fb-sq-res-btns">' +
            '<button type="button" class="fb-sq-btn-rematch" id="fbSqRematchBtn">↻ Rematch</button>' +
            '<button type="button" class="fb-sq-btn-exit" id="fbSqResExitBtn">← Exit</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById("fbSqDlPngBtn").onclick = function () { downloadResultPng(this); };
    document.getElementById("fbSqShareBtn").onclick = function () { shareResultCard(this, shareSummary); };
    document.getElementById("fbSqRematchBtn").onclick = function () { createHostRoom(mode); };
    document.getElementById("fbSqResExitBtn").onclick = closeScreen;
    document.getElementById("fbSqResExitTop").onclick = closeScreen;

    sc.scrollTop = prevScrollTop;
  }

  /* ---------- PUBLIC OPENER ---------- */
  window.fbOpenSquadClash = function (joinCode, mode) {
    ensureContainers();
    if (joinCode) joinRoomByCode(joinCode);
    else if (mode && MODES[mode]) createHostRoom(mode);
    else openModePicker();
  };

  /* ---------- INTERCEPT STUDENT ID "Battle" TAB ---------- */
  function bindTabInterceptor() {
    document.addEventListener("click", function (e) {
      var tab = e.target && e.target.closest ? e.target.closest('.fb-idm-tab[data-tab="challenge"]') : null;
      if (!tab) return;
      if (bypassModePicker) {
        bypassModePicker = false;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openModePicker();
    }, true);
  }

  function boot() {
    ensureContainers();
    bindTabInterceptor();
    startPresenceLoop();
    bindExitHooks();
    startIncomingInvitePoll();
    startInviteReplyPoll();
    window.addEventListener("popstate", function () {
      if (state.phase === "playing" || state.phase === "countdown") {
        try { window.history.pushState({ fbSquadLock: 1 }, ""); } catch (e) {}
        showToast("Match chal raha hai! Nikalne ke liye Exit dabayein.", true);
      }
    });
    try {
      var sp = new URLSearchParams(window.location.search).get("squad");
      if (sp) setTimeout(function () { joinRoomByCode(sp); }, 650);
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
