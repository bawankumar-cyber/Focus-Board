/* Focus Board - Dedicated Live 1v1 Battleground (battle_1v1.js v=3 — Pro Gamified)
 * - Full-screen separate 1v1 battle page (#fbBattleScreen)
 * - Dynamically loads ALL available questions from selected Subject + Chapter
 *   (local allQuestions + Firebase /questions so newly added Qs appear automatically)
 * - Live online sync via Firebase RTDB (/id_challenges/{battleId})
 * - Winner / Draw / Participation XP rewards + side-by-side comparison result
 * - Added: Last-Question 2x Boss Multiplier, Sound/Vibration FX, Confetti, Live Emotes & Post-Match Rewards
 */
(function () {
  if (window.__FB_BATTLE_1V1_INIT__) return;
  window.__FB_BATTLE_1V1_INIT__ = true;

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var SCREEN_ID = "fbBattleScreen";
  var STYLE_ID = "fbBattleStyles";
  var Q_TIME_SEC = 15;
  var POLL_MS = 1400;

  var state = {
    battleId: null,
    battle: null,
    myRole: null,
    oppRole: null,
    myId: "",
    myName: "Student",
    myAvatar: "",
    phase: "idle", // lobby | matchmaking | countdown | playing | waiting | result
    countdownVal: 3,
    countdownId: null,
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
    answeredLock: false,
    xpAwardedThisSession: false,
    opponentLeftShown: false,
    winFxPlayed: false
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function playFx(name) {
    try {
      if (window.fbBattleFx && typeof window.fbBattleFx[name] === "function") {
        window.fbBattleFx[name]();
      }
    } catch (e) {}
  }

  function getMe() {
    var prof = {};
    try { prof = JSON.parse(localStorage.getItem("studentProfile") || "{}"); } catch (e) {}
    var fbId = "";
    try {
      fbId = localStorage.getItem("fb_account_fbid_v1") || localStorage.getItem("fb_permanent_id_v1") || "";
    } catch (e) {}
    var avatar = "";
    try { avatar = prof.avatar || prof.photo || ""; } catch (e) {}
    return {
      fbId: String(fbId || "").trim().toUpperCase(),
      name: String(prof.name || "Student").trim(),
      avatar: avatar
    };
  }

  function initials(name) {
    var s = String(name || "S").trim();
    var parts = s.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return s.slice(0, 2).toUpperCase();
  }

  function avatarHtml(name, avatar, colorGrad) {
    if (avatar && (avatar.indexOf("http") === 0 || avatar.indexOf("data:") === 0)) {
      return '<img class="fbb-av-img" src="' + esc(avatar) + '" alt="' + esc(name) + '" />';
    }
    return '<div class="fbb-av-txt" style="background:' + (colorGrad || "linear-gradient(135deg,#3b82f6,#6366f1)") + ';">' + esc(initials(name)) + '</div>';
  }

  function formatTime(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m > 0 ? (m + "m " + s + "s") : (s + "s");
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + SCREEN_ID + "{position:fixed;inset:0;z-index:99992;background:radial-gradient(circle at 18% 0%,#1e1b4b 0%,#0b1120 48%,#050914 100%);color:#f8fafc;display:none;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,sans-serif;}",
      "#" + SCREEN_ID + ".open{display:flex;}",
      "body.fbb-open{overflow:hidden !important;}",
      "body.fbb-open #fbAiBubbleWrap,body.fbb-open .fb-ai-bubble-btn,body.fbb-open #aiBubbleBtn{display:none !important;}",
      ".fbb-wrap{width:100%;max-width:520px;margin:0 auto;padding:12px 14px 28px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;min-height:100%;}",
      ".fbb-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;}",
      ".fbb-exit{background:rgba(148,163,184,0.16);border:1px solid rgba(148,163,184,0.3);color:#e2e8f0;border-radius:10px;padding:7px 11px;font-size:12px;font-weight:800;cursor:pointer;}",
      ".fbb-room-tag{font-size:11px;font-weight:800;color:#fef08a;background:rgba(245,158,11,0.16);border:1px solid rgba(251,191,36,0.35);padding:5px 10px;border-radius:99px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:72%;}",
      /* VS Arena Card */
      ".fbb-arena{background:linear-gradient(145deg,rgba(30,41,59,0.92),rgba(15,23,42,0.96));border:1px solid rgba(251,191,36,0.38);border-radius:18px;padding:14px 12px;box-shadow:0 12px 30px rgba(0,0,0,0.45);}",
      ".fbb-vs-row{display:flex;align-items:center;justify-content:space-between;gap:8px;}",
      ".fbb-player{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;}",
      ".fbb-av-img,.fbb-av-txt{width:54px;height:54px;border-radius:50%;object-fit:cover;border:2.5px solid #fbbf24;box-shadow:0 4px 14px rgba(251,191,36,0.28);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:19px;color:#fff;}",
      ".fbb-p-name{font-size:13px;font-weight:900;color:#fff;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fbb-p-meta{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;margin:1px 0;}",
      ".fbb-lv-pill{font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:99px;background:rgba(250,204,21,0.18);border:1px solid rgba(250,204,21,0.45);color:#fde047;white-space:nowrap;}",
      ".fbb-st-pill{font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:99px;background:rgba(249,115,22,0.18);border:1px solid rgba(251,146,60,0.45);color:#fdba74;white-space:nowrap;}",
      ".fbb-p-score{font-size:18px;font-weight:900;color:#fde047;line-height:1.1;}",
      ".fbb-p-status{font-size:10px;font-weight:800;padding:2px 8px;border-radius:99px;display:inline-flex;align-items:center;gap:4px;}",
      ".fbb-st-online{background:rgba(34,197,94,0.18);color:#86efac;border:1px solid rgba(74,222,128,0.35);}",
      ".fbb-st-wait{background:rgba(148,163,184,0.18);color:#cbd5e1;border:1px solid rgba(148,163,184,0.3);}",
      ".fbb-st-play{background:rgba(245,158,11,0.2);color:#fde047;border:1px solid rgba(251,191,36,0.4);}",
      ".fbb-st-done{background:rgba(59,130,246,0.2);color:#93c5fd;border:1px solid rgba(96,165,250,0.4);}",
      ".fbb-vs-mid{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:3px;}",
      ".fbb-vs-badge{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(239,68,68,0.55);}",
      ".fbb-vs-qpill{font-size:10px;font-weight:800;color:#e2e8f0;background:rgba(255,255,255,0.08);padding:2px 7px;border-radius:99px;}",
      ".fbb-prog-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:11px;}",
      ".fbb-prog-box{font-size:10px;color:#cbd5e1;}",
      ".fbb-prog-track{height:6px;background:rgba(148,163,184,0.22);border-radius:99px;overflow:hidden;margin-top:4px;}",
      ".fbb-prog-fill-me{height:100%;background:linear-gradient(90deg,#38bdf8,#22c55e);transition:width 0.35s ease;}",
      ".fbb-prog-fill-opp{height:100%;background:linear-gradient(90deg,#f59e0b,#ec4899);transition:width 0.35s ease;}",
      /* Main Card */
      ".fbb-card{background:rgba(15,23,42,0.92);border:1px solid rgba(148,163,184,0.25);border-radius:18px;padding:16px 14px;box-shadow:0 10px 26px rgba(0,0,0,0.35);}",
      ".fbb-btn-primary{width:100%;border:none;border-radius:13px;padding:13px 16px;font-size:15px;font-weight:900;color:#0f172a;background:linear-gradient(135deg,#fde047,#f59e0b);box-shadow:0 6px 18px rgba(245,158,11,0.35);cursor:pointer;}",
      ".fbb-btn-primary:active{transform:scale(0.98);}",
      ".fbb-btn-sec{width:100%;border:1px solid rgba(148,163,184,0.35);border-radius:13px;padding:11px 14px;font-size:13.5px;font-weight:800;color:#e2e8f0;background:rgba(30,41,59,0.75);cursor:pointer;}",
      ".fbb-rule-chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px;}",
      ".fbb-chip{font-size:11px;font-weight:700;color:#e2e8f0;background:rgba(59,130,246,0.16);border:1px solid rgba(96,165,250,0.3);padding:4px 9px;border-radius:99px;}",
      /* Quiz View */
      ".fbb-qhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;font-weight:800;color:#a5b4fc;gap:6px;flex-wrap:wrap;}",
      ".fbb-boss-badge{padding:2px 8px;border-radius:99px;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-size:10px;font-weight:900;letter-spacing:0.3px;box-shadow:0 0 12px rgba(245,158,11,0.55);}",
      ".fbb-timer{padding:4px 10px;border-radius:99px;background:rgba(245,158,11,0.18);color:#fde047;border:1px solid rgba(251,191,36,0.4);font-size:12px;font-weight:900;}",
      ".fbb-timer.low{background:rgba(239,68,68,0.22);color:#fca5a5;border-color:rgba(248,113,113,0.5);}",
      ".fbb-qtext{font-size:15.5px;line-height:1.5;font-weight:800;color:#fff;margin-bottom:14px;}",
      ".fbb-opts{display:flex;flex-direction:column;gap:9px;}",
      ".fbb-opt{width:100%;text-align:left;background:rgba(30,41,59,0.88);border:1.5px solid rgba(148,163,184,0.28);color:#f8fafc;border-radius:12px;padding:12px 13px;font-size:13.5px;font-weight:700;cursor:pointer;display:flex;gap:9px;align-items:flex-start;line-height:1.4;}",
      ".fbb-opt-key{flex:0 0 22px;height:22px;border-radius:6px;background:rgba(148,163,184,0.2);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#fde047;}",
      ".fbb-opt.ok{background:rgba(22,163,74,0.28);border-color:#4ade80;color:#dcfce7;}",
      ".fbb-opt.bad{background:rgba(220,38,38,0.28);border-color:#f87171;color:#fee2e2;}",
      /* Waiting Spinner */
      ".fbb-pulse{width:54px;height:54px;margin:6px auto 12px;border-radius:50%;border:4px solid rgba(251,191,36,0.25);border-top-color:#fbbf24;animation:fbbSpin 0.9s linear infinite;}",
      "@keyframes fbbSpin{to{transform:rotate(360deg);}}",
      /* Result Comparison Table */
      ".fbb-banner{text-align:center;padding:14px 12px;border-radius:14px;margin-bottom:12px;}",
      ".fbb-ban-win{background:linear-gradient(135deg,rgba(22,163,74,0.3),rgba(234,179,8,0.22));border:1.5px solid #4ade80;}",
      ".fbb-ban-lose{background:linear-gradient(135deg,rgba(220,38,38,0.24),rgba(51,65,85,0.4));border:1.5px solid rgba(248,113,113,0.55);}",
      ".fbb-ban-draw{background:linear-gradient(135deg,rgba(59,130,246,0.28),rgba(245,158,11,0.2));border:1.5px solid #60a5fa;}",
      ".fbb-ban-title{font-size:20px;font-weight:900;color:#fff;}",
      ".fbb-ban-sub{font-size:12px;font-weight:800;color:#fde047;margin-top:4px;}",
      ".fbb-cmp{width:100%;border-collapse:collapse;font-size:12.5px;margin:8px 0 14px;}",
      ".fbb-cmp th,.fbb-cmp td{padding:9px 6px;border-bottom:1px solid rgba(148,163,184,0.18);text-align:center;}",
      ".fbb-cmp th{font-size:11px;font-weight:900;color:#fde047;background:rgba(30,41,59,0.6);}",
      ".fbb-cmp td:first-child,.fbb-cmp th:first-child{text-align:left;color:#cbd5e1;font-weight:700;}",
      ".fbb-win-cell{color:#86efac;font-weight:900;}",
      ".fbb-btn-row{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:6px;}",
      "#fbbLeaveModal{position:fixed;inset:0;z-index:999997;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(5,9,20,0.78);backdrop-filter:blur(6px);}",
      "#fbbLeaveModal.open{display:flex;}",
      ".fbb-lm-card{width:100%;max-width:340px;border-radius:20px;background:linear-gradient(180deg,#1b1730,#0f172a);border:1.8px solid #f87171;padding:18px 16px;text-align:center;color:#f8fafc;box-shadow:0 18px 44px rgba(0,0,0,0.7);}",
      ".fbb-lm-card h3{margin:0 0 8px;font-size:17px;font-weight:900;color:#fecaca;}",
      ".fbb-lm-card p{margin:0 0 14px;font-size:12.5px;line-height:1.5;color:#e2e8f0;}",
      ".fbb-lm-btns{display:grid;grid-template-columns:1fr 1fr;gap:9px;}",
      ".fbb-lm-exit{height:42px;border:none;border-radius:12px;background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;font-size:13px;font-weight:900;cursor:pointer;}",
      ".fbb-lm-res{height:42px;border-radius:12px;border:1px solid #38bdf8;background:rgba(14,165,233,0.18);color:#bae6fd;font-size:12.5px;font-weight:800;cursor:pointer;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureScreen() {
    injectStyles();
    var el = document.getElementById(SCREEN_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = SCREEN_ID;
      document.body.appendChild(el);
    }
    return el;
  }

  function stopTimers() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    if (state.countdownId) { clearInterval(state.countdownId); state.countdownId = null; }
  }
  function stopPolling() {
    if (state.pollId) { clearInterval(state.pollId); state.pollId = null; }
  }

  /* ---- Dynamic Chapter & Question Loading ---- */
  window.fbBattleLoadChapters = function (subject) {
    if (typeof allQuestions === "undefined" || !allQuestions || !allQuestions[subject]) return [];
    return Object.keys(allQuestions[subject]).map(function (chName) {
      var arr = allQuestions[subject][chName];
      return { name: chName, count: Array.isArray(arr) ? arr.length : 0 };
    });
  };

  window.fbBattleFetchAllChapterQuestions = async function (subject, chapter) {
    var collected = [];
    var seen = {};
    function pushQ(item) {
      if (!item || !item.q || !Array.isArray(item.options) || item.options.length < 2) return;
      var norm = String(item.q).trim().toLowerCase();
      if (!norm || seen[norm]) return;
      seen[norm] = true;
      var ansIdx = parseInt(item.answer, 10);
      if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= item.options.length) ansIdx = 0;
      collected.push({
        q: String(item.q).trim(),
        options: item.options.slice(0, 4).map(function (o) { return String(o); }),
        answer: ansIdx
      });
    }

    if (typeof allQuestions !== "undefined" && allQuestions && allQuestions[subject] && Array.isArray(allQuestions[subject][chapter])) {
      allQuestions[subject][chapter].forEach(pushQ);
    }

    try {
      var path = encodeURIComponent(subject) + "/" + encodeURIComponent(chapter);
      var res = await fetch(DB_URL + "/questions/" + path + ".json");
      if (res.ok) {
        var extra = await res.json();
        if (extra && typeof extra === "object") {
          Object.keys(extra).forEach(function (k) { pushQ(extra[k]); });
        }
      }
    } catch (e) {}

    return collected;
  };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function getMyLiveLevel() {
    try {
      var l = parseInt(window.fbLeaderboardLevel || localStorage.getItem("fb_leaderboard_level_v1") || "1", 10);
      if (l >= 1) return l;
    } catch (e) {}
    return 1;
  }

  function getMyLiveStreak() {
    try {
      var cls = "12";
      if (typeof window.fbGetActiveClass === "function") cls = String(window.fbGetActiveClass()) === "10" ? "10" : "12";
      else {
        var c = String(localStorage.getItem("fb_active_class_v1") || "");
        if (c === "10") cls = "10";
      }
      var rawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
      var st = JSON.parse(rawGet(cls === "10" ? "fb_study_streak_v1__c10" : "fb_study_streak_v1") || "{}");
      if (st && typeof st.streak === "number") return Math.max(0, st.streak);
    } catch (e) {}
    return 0;
  }

  function playerMetaHtml(p, isMe) {
    var lvl = parseInt((p && p.level) || 0, 10);
    if (isMe && (!lvl || lvl < 1)) lvl = getMyLiveLevel();
    if (!lvl || lvl < 1) lvl = 1;
    var st = (p && typeof p.streak === "number") ? Math.max(0, p.streak) : (isMe ? getMyLiveStreak() : 0);
    return (
      '<div class="fbb-p-meta">' +
        '<span class="fbb-lv-pill">🏅 Lv ' + lvl + '</span>' +
        '<span class="fbb-st-pill">🔥 ' + st + ' दिन</span>' +
      '</div>'
    );
  }

  /* ---- Create a New 1v1 Battle Room ---- */
  window.fbBattleCreate = async function (opts) {
    var me = getMe();
    var toId = String((opts && opts.toId) || "").trim().toUpperCase();
    var subject = String((opts && opts.subject) || "History");
    var chapter = String((opts && opts.chapter) || "");

    if (!toId || toId === me.fbId) {
      throw new Error("कृपया किसी दोस्त का सही FB ID डालें।");
    }
    if (!chapter) {
      var chs = window.fbBattleLoadChapters(subject);
      if (chs.length) chapter = chs[0].name;
    }

    var questions = await window.fbBattleFetchAllChapterQuestions(subject, chapter);
    if (!questions.length) {
      throw new Error("इस Chapter में अभी कोई सवाल नहीं है। कृपया दूसरा Chapter चुनें।");
    }
    questions = shuffle(questions);

    var toName = toId;
    var toAvatar = "";
    try {
      var sr = await fetch(DB_URL + "/student_ids/" + encodeURIComponent(toId) + ".json");
      if (sr.ok) {
        var sdata = await sr.json();
        if (sdata && sdata.name) {
          toName = sdata.name;
          toAvatar = sdata.avatar || "";
        }
      }
    } catch (e) {}

    var battleObj = {
      battleVersion: 3,
      fromId: me.fbId,
      fromName: me.name,
      fromAvatar: me.avatar || "",
      toId: toId,
      toName: toName,
      toAvatar: toAvatar,
      subject: subject,
      chapter: chapter,
      totalQuestions: questions.length,
      questions: questions,
      status: "open",
      createdAt: Date.now(),
      players: {
        from: {
          id: me.fbId, name: me.name, avatar: me.avatar || "",
          level: getMyLiveLevel(), streak: getMyLiveStreak(),
          status: "lobby", score: 0, correct: 0, wrong: 0, skipped: 0,
          answered: 0, timeSec: 0, lastSeen: Date.now()
        },
        to: {
          id: toId, name: toName, avatar: toAvatar,
          level: 1, streak: 0,
          status: "waiting", score: 0, correct: 0, wrong: 0, skipped: 0,
          answered: 0, timeSec: 0, lastSeen: 0
        }
      }
    };

    var postRes = await fetch(DB_URL + "/id_challenges.json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(battleObj)
    });
    if (!postRes.ok) {
      throw new Error("Battle बनाने में समस्या आई। इंटरनेट व Firebase Rules जाँचें।");
    }
    var postData = await postRes.json();
    var battleId = postData && postData.name ? postData.name : null;
    if (!battleId) throw new Error("Battle Room ID नहीं मिला।");
    return { battleId: battleId, battle: battleObj, totalQuestions: questions.length };
  };

  /* ---- Sync My Player Progress to Firebase ---- */
  function patchMyPlayer(extra) {
    if (!state.battleId || !state.myRole) return Promise.resolve();
    var payload = Object.assign({
      id: state.myId,
      name: state.myName,
      avatar: state.myAvatar || "",
      level: getMyLiveLevel(),
      streak: getMyLiveStreak(),
      score: state.score,
      correct: state.correct,
      wrong: state.wrong,
      skipped: state.skipped,
      answered: state.correct + state.wrong + state.skipped,
      timeSec: Math.round(state.totalTimeSec),
      lastSeen: Date.now()
    }, extra || {});
    if (state.battle && state.battle.players) {
      state.battle.players[state.myRole] = Object.assign({}, state.battle.players[state.myRole], payload);
    }
    return fetch(DB_URL + "/id_challenges/" + encodeURIComponent(state.battleId) + "/players/" + state.myRole + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(function () {});
  }

  function statusBadge(p) {
    if (!p) return '<span class="fbb-p-status fbb-st-wait">⏳ Waiting</span>';
    var st = p.status || "waiting";
    if (st === "finished") return '<span class="fbb-p-status fbb-st-done">✅ Finished</span>';
    if (st === "playing") return '<span class="fbb-p-status fbb-st-play">⚔️ Playing</span>';
    if (st === "ready") return '<span class="fbb-p-status fbb-st-online">🟢 Ready!</span>';
    if (st === "lobby") return '<span class="fbb-p-status fbb-st-online">🟡 In Lobby</span>';
    return '<span class="fbb-p-status fbb-st-wait">⏳ Not Entered</span>';
  }

  function getPlayerPair() {
    var b = state.battle || {};
    var ps = b.players || {};
    var meP = ps[state.myRole] || { name: state.myName, avatar: state.myAvatar, score: state.score, answered: 0, status: "ready" };
    var oppP = ps[state.oppRole] || {
      name: state.oppRole === "from" ? (b.fromName || "Opponent") : (b.toName || "Opponent"),
      avatar: state.oppRole === "from" ? (b.fromAvatar || "") : (b.toAvatar || ""),
      score: 0, answered: 0, status: "waiting"
    };
    return { me: meP, opp: oppP };
  }

  function renderArenaHeader() {
    var b = state.battle || {};
    var totalQ = (b.questions && b.questions.length) || b.totalQuestions || 1;
    var pair = getPlayerPair();
    var myPct = Math.min(100, Math.round(((pair.me.answered || 0) / totalQ) * 100));
    var oppPct = Math.min(100, Math.round(((pair.opp.answered || 0) / totalQ) * 100));

    return (
      '<div class="fbb-arena">' +
        '<div class="fbb-vs-row">' +
          '<div class="fbb-player">' +
            avatarHtml(pair.me.name || state.myName, pair.me.avatar || state.myAvatar, "linear-gradient(135deg,#0ea5e9,#2563eb)") +
            '<div class="fbb-p-name">' + esc(pair.me.name || state.myName) + ' (आप)</div>' +
            playerMetaHtml(pair.me, true) +
            '<div class="fbb-p-score">' + esc(pair.me.score || 0) + '</div>' +
            statusBadge(pair.me) +
          '</div>' +
          '<div class="fbb-vs-mid">' +
            '<div class="fbb-vs-badge">VS</div>' +
            '<div class="fbb-vs-qpill">' + totalQ + ' Qs</div>' +
          '</div>' +
          '<div class="fbb-player">' +
            avatarHtml(pair.opp.name || "Friend", pair.opp.avatar || "", "linear-gradient(135deg,#f59e0b,#db2777)") +
            '<div class="fbb-p-name">' + esc(pair.opp.name || "Friend") + '</div>' +
            playerMetaHtml(pair.opp, false) +
            '<div class="fbb-p-score">' + esc(pair.opp.score || 0) + '</div>' +
            statusBadge(pair.opp) +
          '</div>' +
        '</div>' +
        '<div class="fbb-prog-grid">' +
          '<div class="fbb-prog-box">' +
            '<span>आप: ' + (pair.me.answered || 0) + '/' + totalQ + '</span>' +
            '<div class="fbb-prog-track"><div class="fbb-prog-fill-me" style="width:' + myPct + '%;"></div></div>' +
          '</div>' +
          '<div class="fbb-prog-box" style="text-align:right;">' +
            '<span>दोस्त: ' + (pair.opp.answered || 0) + '/' + totalQ + '</span>' +
            '<div class="fbb-prog-track"><div class="fbb-prog-fill-opp" style="width:' + oppPct + '%;"></div></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function computeWinner(meP, oppP) {
    var ms = Number(meP.score || 0), os = Number(oppP.score || 0);
    if (ms > os) return "win";
    if (os > ms) return "lose";
    var mc = Number(meP.correct || 0), oc = Number(oppP.correct || 0);
    if (mc > oc) return "win";
    if (oc > mc) return "lose";
    var mt = Number(meP.timeSec || 0), ot = Number(oppP.timeSec || 0);
    if (mt < ot) return "win";
    if (ot < mt) return "lose";
    return "draw";
  }

  function awardBattleXp(outcome) {
    var claimKey = "fb_battle_xp_" + state.battleId;
    var xpAmount = outcome === "win" ? 10 : (outcome === "draw" ? 5 : 2);
    try {
      if (localStorage.getItem(claimKey)) return { xp: xpAmount, already: true };
      localStorage.setItem(claimKey, outcome);
      var curXp = parseInt(localStorage.getItem("studentXP") || "0", 10) || 0;
      var newXp = curXp + xpAmount;
      localStorage.setItem("studentXP", String(newXp));
      var badge = document.getElementById("homeXpBadge");
      if (badge) badge.textContent = "⚡ " + newXp + " XP 🏆";
    } catch (e) {}
    state.xpAwardedThisSession = true;
    try {
      if (typeof window.fbSyncStudentCard === "function") window.fbSyncStudentCard();
    } catch (e) {}
    return { xp: xpAmount, already: false };
  }

  function render() {
    var el = ensureScreen();
    var b = state.battle || {};
    var totalQ = (b.questions && b.questions.length) || b.totalQuestions || 0;
    var roomLabel = esc(b.subject || "Quiz") + (b.chapter ? (" • " + esc(b.chapter)) : "");

    var bodyHtml = "";
    if (state.phase === "lobby") {
      bodyHtml =
        '<div class="fbb-card">' +
          '<div style="font-size:16px;font-weight:900;color:#fef08a;">⚔️ 1v1 Battleground Ready!</div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;margin-top:5px;line-height:1.5;">' +
            '<strong>' + esc(b.subject || "") + '</strong>' + (b.chapter ? (' → <strong>' + esc(b.chapter) + '</strong>') : '') +
            '<br/>इस Chapter के सभी <strong>' + totalQ + ' सवाल</strong> दोनों खिलाड़ियों को बिल्कुल एक जैसे मिलेंगे।' +
          '</div>' +
          '<div class="fbb-rule-chips">' +
            '<span class="fbb-chip">📝 ' + totalQ + ' सवाल</span>' +
            '<span class="fbb-chip">⏱️ ' + Q_TIME_SEC + 's / सवाल</span>' +
            '<span class="fbb-chip">🔥 आख़िरी सवाल: 2x Boss</span>' +
            '<span class="fbb-chip">🏆 जीत: +10 XP</span>' +
            '<span class="fbb-chip">🤝 ड्रॉ: +5 XP</span>' +
            '<span class="fbb-chip">⚔️ खेलना: +2 XP</span>' +
          '</div>' +
          '<button type="button" id="fbbStartBtn" class="fbb-btn-primary">🚀 Start 1v1 Battle</button>' +
        '</div>';
    } else if (state.phase === "matchmaking") {
      var pairM = getPlayerPair();
      bodyHtml =
        '<div class="fbb-card" style="text-align:center;">' +
          '<div class="fbb-pulse"></div>' +
          '<div style="font-size:17px;font-weight:900;color:#fef08a;">🔍 दोस्त को खोजा जा रहा है...</div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;margin-top:8px;line-height:1.55;">' +
            'आप <strong style="color:#86efac;">Ready</strong> हैं!<br/>' +
            'जब तक <strong>' + esc(pairM.opp.name || "दोस्त") + '</strong> भी Battle में आकर <strong>"Start 1v1 Battle"</strong> नहीं दबाएँगे, मैच शुरू नहीं होगा।' +
          '</div>' +
          '<div class="fbb-rule-chips" style="justify-content:center;margin-top:12px;">' +
            '<span class="fbb-chip" style="background:rgba(34,197,94,0.18);border-color:rgba(74,222,128,0.4);color:#86efac;">🟢 आप Ready</span>' +
            '<span class="fbb-chip" style="background:rgba(245,158,11,0.18);border-color:rgba(251,191,36,0.4);color:#fde047;">⏳ दोस्त का इंतज़ार...</span>' +
          '</div>' +
          '<button type="button" id="fbbCancelMatchBtn" class="fbb-btn-sec" style="margin-top:8px;">← Cancel (इंतज़ार रोकें)</button>' +
        '</div>';
    } else if (state.phase === "countdown") {
      bodyHtml =
        '<div class="fbb-card" style="text-align:center;padding:28px 14px;">' +
          '<div style="font-size:13px;font-weight:800;color:#86efac;letter-spacing:0.6px;">✅ दोनों खिलाड़ी Ready!</div>' +
          '<div id="fbbCountdownNum" style="font-size:64px;font-weight:900;color:#fde047;line-height:1.15;margin:10px 0;">' + (state.countdownVal > 0 ? state.countdownVal : "GO!") + '</div>' +
          '<div style="font-size:13px;font-weight:700;color:#e2e8f0;">⚔️ 1v1 Battle शुरू हो रहा है...</div>' +
        '</div>';
    } else if (state.phase === "playing") {
      var qData = (b.questions || [])[state.qIndex];
      if (!qData) {
        finishBattle();
        return;
      }
      var isBossQ = (totalQ > 1 && state.qIndex === totalQ - 1);
      var keys = ["A", "B", "C", "D"];
      var optsHtml = qData.options.map(function (opt, idx) {
        return (
          '<button type="button" class="fbb-opt" data-idx="' + idx + '">' +
            '<span class="fbb-opt-key">' + (keys[idx] || idx + 1) + '</span>' +
            '<span>' + esc(opt) + '</span>' +
          '</button>'
        );
      }).join("");

      bodyHtml =
        '<div class="fbb-card">' +
          '<div class="fbb-qhead">' +
            '<span>सवाल ' + (state.qIndex + 1) + ' / ' + totalQ + (isBossQ ? ' <span class="fbb-boss-badge">👑 2x BOSS Q</span>' : '') + '</span>' +
            '<span id="fbbTimer" class="fbb-timer' + (state.timeLeft <= 5 ? " low" : "") + '">⏱️ ' + state.timeLeft + 's</span>' +
          '</div>' +
          '<div class="fbb-qtext">' + esc(qData.q) + '</div>' +
          '<div class="fbb-opts">' + optsHtml + '</div>' +
        '</div>';
    } else if (state.phase === "waiting") {
      var pairW = getPlayerPair();
      var myAcc = totalQ ? Math.round(((pairW.me.correct || 0) / totalQ) * 100) : 0;
      bodyHtml =
        '<div class="fbb-card" style="text-align:center;">' +
          '<div class="fbb-pulse"></div>' +
          '<div style="font-size:17px;font-weight:900;color:#fef08a;">आपने Battle पूरा कर लिया!</div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;margin-top:6px;line-height:1.5;">' +
            'आपका स्कोर: <strong style="color:#86efac;">' + (pairW.me.score || 0) + ' अंक</strong> (' + (pairW.me.correct || 0) + '/' + totalQ + ' सही • ' + myAcc + '%)<br/>' +
            'अब <strong>' + esc(pairW.opp.name || "दोस्त") + '</strong> के खत्म होने का इंतज़ार है — रिज़ल्ट अपने-आप तुलना के साथ खुलेगा!' +
          '</div>' +
          '<button type="button" id="fbbBackWaitBtn" class="fbb-btn-sec" style="margin-top:14px;">← बाद में रिज़ल्ट देखें</button>' +
        '</div>';
    } else if (state.phase === "result") {
      var pairR = getPlayerPair();
      var meP = pairR.me, oppP = pairR.opp;
      var outcome = computeWinner(meP, oppP);
      var xpInfo = awardBattleXp(outcome);

      if (outcome === "win" && !state.winFxPlayed) {
        state.winFxPlayed = true;
        playFx("win");
      }

      var banClass = outcome === "win" ? "fbb-ban-win" : (outcome === "lose" ? "fbb-ban-lose" : "fbb-ban-draw");
      var banTitle = outcome === "win" ? "🏆 आप जीत गए!" : (outcome === "lose" ? "😔 इस बार दोस्त जीता!" : "🤝 मुकाबला बराबर रहा!");
      var banSub = xpInfo.already
        ? ("Battle XP Earned: +" + xpInfo.xp + " XP")
        : ("🎉 आपको +" + xpInfo.xp + " Battle XP मिला!");

      var myAccR = totalQ ? Math.round(((meP.correct || 0) / totalQ) * 100) : 0;
      var oppAccR = totalQ ? Math.round(((oppP.correct || 0) / totalQ) * 100) : 0;
      var oppXp = outcome === "lose" ? 10 : (outcome === "draw" ? 5 : 2);

      bodyHtml =
        '<div class="fbb-card">' +
          '<div class="fbb-banner ' + banClass + '">' +
            '<div class="fbb-ban-title">' + banTitle + '</div>' +
            '<div class="fbb-ban-sub">' + banSub + '</div>' +
          '</div>' +
          '<table class="fbb-cmp">' +
            '<thead><tr><th>तुलना</th><th>' + esc(meP.name || "आप") + '</th><th>' + esc(oppP.name || "दोस्त") + '</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>कुल स्कोर (अंक)</td><td class="' + ((meP.score || 0) >= (oppP.score || 0) ? "fbb-win-cell" : "") + '">' + (meP.score || 0) + '</td><td class="' + ((oppP.score || 0) > (meP.score || 0) ? "fbb-win-cell" : "") + '">' + (oppP.score || 0) + '</td></tr>' +
              '<tr><td>सही (✓)</td><td class="' + ((meP.correct || 0) >= (oppP.correct || 0) ? "fbb-win-cell" : "") + '">' + (meP.correct || 0) + ' / ' + totalQ + '</td><td class="' + ((oppP.correct || 0) > (meP.correct || 0) ? "fbb-win-cell" : "") + '">' + (oppP.correct || 0) + ' / ' + totalQ + '</td></tr>' +
              '<tr><td>गलत (✕)</td><td>' + (meP.wrong || 0) + '</td><td>' + (oppP.wrong || 0) + '</td></tr>' +
              '<tr><td>छोड़े (—)</td><td>' + (meP.skipped || 0) + '</td><td>' + (oppP.skipped || 0) + '</td></tr>' +
              '<tr><td>सटीकता (%)</td><td>' + myAccR + '%</td><td>' + oppAccR + '%</td></tr>' +
              '<tr><td>लगा समय</td><td>' + formatTime(meP.timeSec) + '</td><td>' + formatTime(oppP.timeSec) + '</td></tr>' +
              '<tr><td>XP इनाम</td><td class="fbb-win-cell">+' + xpInfo.xp + ' XP</td><td>+' + oppXp + ' XP</td></tr>' +
            '</tbody>' +
          '</table>' +
          '<div class="fbb-btn-row">' +
            '<button type="button" id="fbbRematchBtn" class="fbb-btn-primary" style="font-size:13.5px;padding:11px;">↻ Rematch</button>' +
            '<button type="button" id="fbbDoneExitBtn" class="fbb-btn-sec">← Exit</button>' +
          '</div>' +
        '</div>';
    }

    el.innerHTML =
      '<div class="fbb-wrap">' +
        '<div class="fbb-topbar">' +
          '<button type="button" id="fbbExitBtn" class="fbb-exit">← Exit</button>' +
          '<div class="fbb-room-tag">⚔️ ' + roomLabel + '</div>' +
        '</div>' +
        renderArenaHeader() +
        bodyHtml +
      '</div>';

    var exitBtn = document.getElementById("fbbExitBtn");
    if (exitBtn) exitBtn.onclick = window.fbBattleClose;
    var waitExit = document.getElementById("fbbBackWaitBtn");
    if (waitExit) waitExit.onclick = window.fbBattleClose;
    var doneExit = document.getElementById("fbbDoneExitBtn");
    if (doneExit) doneExit.onclick = window.fbBattleClose;

    var startBtn = document.getElementById("fbbStartBtn");
    if (startBtn) startBtn.onclick = requestStartBattle;

    var cancelMatchBtn = document.getElementById("fbbCancelMatchBtn");
    if (cancelMatchBtn) cancelMatchBtn.onclick = cancelMatchmaking;

    var rematchBtn = document.getElementById("fbbRematchBtn");
    if (rematchBtn) {
      rematchBtn.onclick = function () {
        var oppId = state.oppRole === "from" ? (b.fromId || "") : (b.toId || "");
        var sub = b.subject || "History";
        var ch = b.chapter || "";
        window.fbBattleClose();
        if (typeof window.fbOpenStudentIdModal === "function") {
          window.fbOpenStudentIdModal("challenge");
          setTimeout(function () {
            var toInp = document.getElementById("fbChToId");
            var subSel = document.getElementById("fbChSub");
            var chSel = document.getElementById("fbChChapter");
            if (toInp && oppId) toInp.value = oppId;
            if (subSel && sub) {
              subSel.value = sub;
              subSel.dispatchEvent(new Event("change"));
            }
            setTimeout(function () {
              if (chSel && ch) chSel.value = ch;
            }, 60);
          }, 120);
        }
      };
    }

    if (state.phase === "playing") {
      el.querySelectorAll(".fbb-opt").forEach(function (btn) {
        btn.onclick = function () {
          handleAnswer(parseInt(btn.getAttribute("data-idx"), 10), btn);
        };
      });
    }
  }

  function startQuestionTimer() {
    stopTimers();
    state.timeLeft = Q_TIME_SEC;
    state.qStartMs = Date.now();
    state.answeredLock = false;
    state.timerId = setInterval(function () {
      state.timeLeft--;
      if (state.timeLeft > 0 && state.timeLeft <= 5) {
        playFx("tick");
      }
      var tEl = document.getElementById("fbbTimer");
      if (tEl) {
        tEl.textContent = "⏱️ " + Math.max(0, state.timeLeft) + "s";
        tEl.classList.toggle("low", state.timeLeft <= 5);
      }
      if (state.timeLeft <= 0) {
        stopTimers();
        handleAnswer(-1, null);
      }
    }, 1000);
  }

  function handleAnswer(chosenIdx, clickedBtn) {
    if (state.answeredLock || state.phase !== "playing") return;
    state.answeredLock = true;
    stopTimers();

    var spent = Math.min(Q_TIME_SEC, Math.max(1, (Date.now() - state.qStartMs) / 1000));
    state.totalTimeSec += spent;

    var qList = (state.battle && state.battle.questions) || [];
    var qData = qList[state.qIndex];
    var correctIdx = qData ? qData.answer : 0;
    var isBossQ = (qList.length > 1 && state.qIndex === qList.length - 1);

    var el = document.getElementById(SCREEN_ID);
    if (el) {
      el.querySelectorAll(".fbb-opt").forEach(function (btn) {
        var i = parseInt(btn.getAttribute("data-idx"), 10);
        btn.disabled = true;
        if (i === correctIdx) btn.classList.add("ok");
        else if (i === chosenIdx && chosenIdx !== correctIdx) btn.classList.add("bad");
      });
    }

    if (chosenIdx === -1) {
      state.skipped++;
      playFx("wrong");
    } else if (chosenIdx === correctIdx) {
      state.correct++;
      state.score += isBossQ ? 4 : 2; // 2x Boss Question points!
      playFx("correct");
    } else {
      state.wrong++;
      playFx("wrong");
    }

    patchMyPlayer({ status: state.qIndex + 1 >= qList.length ? "finished" : "playing" });

    setTimeout(function () {
      if (state.phase !== "playing") return;
      state.qIndex++;
      if (state.qIndex >= qList.length) {
        finishBattle();
      } else {
        render();
        startQuestionTimer();
      }
    }, 700);
  }

  async function requestStartBattle() {
    if (state.phase !== "lobby") return;
    state.phase = "matchmaking";
    render();
    await patchMyPlayer({ status: "ready", readyAt: Date.now() });
    try {
      var res = await fetch(DB_URL + "/id_challenges/" + encodeURIComponent(state.battleId) + ".json");
      if (res.ok) {
        var latest = await res.json();
        if (latest && typeof latest === "object") {
          state.battle = latest;
          var opp = latest.players && latest.players[state.oppRole];
          if (opp && (opp.status === "ready" || opp.status === "playing" || opp.status === "finished")) {
            beginSyncedCountdown();
            return;
          }
        }
      }
    } catch (e) {}
  }

  function cancelMatchmaking() {
    stopTimers();
    state.phase = "lobby";
    patchMyPlayer({ status: "lobby" });
    render();
  }

  function beginSyncedCountdown() {
    if (state.phase === "countdown" || state.phase === "playing") return;
    stopTimers();
    state.phase = "countdown";
    state.countdownVal = 3;
    render();
    state.countdownId = setInterval(function () {
      state.countdownVal--;
      var numEl = document.getElementById("fbbCountdownNum");
      if (numEl) numEl.textContent = state.countdownVal > 0 ? String(state.countdownVal) : "GO!";
      if (state.countdownVal <= 0) {
        clearInterval(state.countdownId);
        state.countdownId = null;
        startPlaying();
      }
    }, 850);
  }

  function startPlaying() {
    state.qIndex = 0;
    state.correct = 0;
    state.wrong = 0;
    state.skipped = 0;
    state.score = 0;
    state.totalTimeSec = 0;
    state.winFxPlayed = false;
    state.phase = "playing";
    patchMyPlayer({ status: "playing", score: 0, correct: 0, wrong: 0, skipped: 0, answered: 0, timeSec: 0 });
    render();
    startQuestionTimer();
  }

  function finishBattle() {
    stopTimers();
    patchMyPlayer({ status: "finished" }).then(function () {
      pollOnce();
    });
    var opp = state.battle && state.battle.players ? state.battle.players[state.oppRole] : null;
    if (opp && opp.status === "finished") {
      state.phase = "result";
    } else {
      state.phase = "waiting";
    }
    render();
  }

  function showB1OpponentLeftModal(oppName) {
    if (state.opponentLeftShown) return;
    state.opponentLeftShown = true;
    stopTimers();
    state.answeredLock = true;
    var m = document.getElementById("fbbLeaveModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "fbbLeaveModal";
      document.body.appendChild(m);
    }
    m.innerHTML =
      '<div class="fbb-lm-card">' +
        '<h3>⚠️ सामने वाला निकल गया!</h3>' +
        '<p><b>' + esc(oppName || "Opponent") + '</b> बैटल से निकल गया है।<br>क्या आप भी बाहर निकलना चाहते हैं?</p>' +
        '<div class="fbb-lm-btns">' +
          '<button type="button" class="fbb-lm-exit" id="fbbLmExitBtn">निकलें (Exit)</button>' +
          '<button type="button" class="fbb-lm-res" id="fbbLmResBtn">रिज़ल्ट देखें</button>' +
        '</div>' +
      '</div>';
    m.classList.add("open");
    document.getElementById("fbbLmExitBtn").onclick = function () { m.classList.remove("open"); window.fbBattleClose(true); };
    document.getElementById("fbbLmResBtn").onclick = function () { m.classList.remove("open"); state.phase = "result"; render(); };
  }

  async function pollOnce() {
    if (!state.battleId) return;
    try {
      var res = await fetch(DB_URL + "/id_challenges/" + encodeURIComponent(state.battleId) + ".json");
      if (!res.ok) return;
      var latest = await res.json();
      if (!latest || typeof latest !== "object") return;
      state.battle = latest;
      var opp = latest.players && latest.players[state.oppRole];
      var meP = latest.players && latest.players[state.myRole];

      if ((state.phase === "playing" || state.phase === "countdown" || state.phase === "waiting") && opp && (opp.status === "left" || opp.left === true)) {
        showB1OpponentLeftModal(opp.name || "Opponent");
        return;
      }
      if (state.phase === "matchmaking" && opp && (opp.status === "ready" || opp.status === "playing" || opp.status === "finished")) {
        beginSyncedCountdown();
        return;
      }
      if (state.phase === "waiting" && opp && opp.status === "finished") {
        state.phase = "result";
        render();
        return;
      }
      if (state.phase === "lobby" || state.phase === "matchmaking" || state.phase === "playing") {
        var el = document.getElementById(SCREEN_ID);
        if (el) {
          var arenaOld = el.querySelector(".fbb-arena");
          if (arenaOld) {
            var tmp = document.createElement("div");
            tmp.innerHTML = renderArenaHeader();
            arenaOld.replaceWith(tmp.firstElementChild);
          }
        }
      }
      if (state.phase === "lobby" && meP && meP.status === "finished") {
        state.phase = (opp && opp.status === "finished") ? "result" : "waiting";
        render();
      }
    } catch (e) {}
  }

  function startPolling() {
    stopPolling();
    state.pollId = setInterval(pollOnce, POLL_MS);
  }

  window.fbBattleOpen = async function (battleId) {
    if (!navigator.onLine) {
      alert("1v1 Live Battle खेलने के लिए इंटरनेट चालू करें।");
      return;
    }
    var me = getMe();
    state.battleId = battleId;
    state.myId = me.fbId;
    state.myName = me.name;
    state.myAvatar = me.avatar;
    state.xpAwardedThisSession = false;
    state.opponentLeftShown = false;
    state.winFxPlayed = false;

    var el = ensureScreen();
    el.classList.add("open");
    document.body.classList.add("fbb-open");
    var modal = document.getElementById("fbStudentIdModal");
    if (modal) modal.classList.remove("open");

    el.innerHTML =
      '<div class="fbb-wrap" style="justify-content:center;align-items:center;text-align:center;">' +
        '<div class="fbb-pulse"></div>' +
        '<div style="font-size:15px;font-weight:900;color:#fef08a;">⚔️ 1v1 Battleground खुल रहा है...</div>' +
      '</div>';

    try {
      var res = await fetch(DB_URL + "/id_challenges/" + encodeURIComponent(battleId) + ".json");
      var b = await res.json();
      if (!b || typeof b !== "object") throw new Error("यह Battle अब उपलब्ध नहीं है।");

      /* Legacy challenge fallback: load chapter questions dynamically if missing */
      if (!Array.isArray(b.questions) || !b.questions.length) {
        var chName = b.chapter || "";
        if (!chName) {
          var chs = window.fbBattleLoadChapters(b.subject || "History");
          if (chs.length) chName = chs[0].name;
        }
        var qs = chName ? await window.fbBattleFetchAllChapterQuestions(b.subject || "History", chName) : [];
        if (!qs.length) throw new Error("इस Challenge के लिए सवाल उपलब्ध नहीं हैं।");
        b.chapter = chName;
        b.questions = shuffle(qs);
        b.totalQuestions = b.questions.length;
        b.players = b.players || {};
      }

      state.battle = b;
      state.myRole = (me.fbId && b.fromId === me.fbId) ? "from" : "to";
      state.oppRole = state.myRole === "from" ? "to" : "from";

      var myP = b.players && b.players[state.myRole];
      var oppP = b.players && b.players[state.oppRole];

      if (myP && myP.status === "finished") {
        state.phase = (oppP && oppP.status === "finished") ? "result" : "waiting";
      } else if (myP && myP.status === "ready" && oppP && (oppP.status === "ready" || oppP.status === "playing" || oppP.status === "finished")) {
        beginSyncedCountdown();
        startPolling();
        return;
      } else if (myP && myP.status === "ready") {
        state.phase = "matchmaking";
      } else {
        state.phase = "lobby";
        patchMyPlayer({ status: "lobby" });
      }
      render();
      startPolling();
    } catch (err) {
      el.innerHTML =
        '<div class="fbb-wrap" style="justify-content:center;align-items:center;text-align:center;">' +
          '<div class="fbb-card" style="width:100%;">' +
            '<div style="font-size:15px;font-weight:900;color:#fca5a5;">' + esc(err && err.message ? err.message : "Battle लोड नहीं हो सका।") + '</div>' +
            '<button type="button" id="fbbErrExit" class="fbb-btn-sec" style="margin-top:14px;">← वापस जाएँ</button>' +
          '</div>' +
        '</div>';
      var eb = document.getElementById("fbbErrExit");
      if (eb) eb.onclick = window.fbBattleClose;
    }
  };

  window.fbBattleClose = function (skipLeaveMark) {
    var m = document.getElementById("fbbLeaveModal");
    if (m) m.classList.remove("open");
    if (!skipLeaveMark && (state.phase === "playing" || state.phase === "countdown" || state.phase === "waiting")) {
      patchMyPlayer({ status: "left", left: true, leftAt: Date.now() });
    } else if (state.phase === "matchmaking") {
      patchMyPlayer({ status: "lobby" });
    }
    stopTimers();
    stopPolling();
    state.phase = "idle";
    state.opponentLeftShown = false;
    var el = document.getElementById(SCREEN_ID);
    if (el) el.classList.remove("open");
    document.body.classList.remove("fbb-open");
  };
})();
