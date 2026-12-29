/* Focus Board — Pro Battle Gamification Engine (battle_fx_pro.js v4 — Exploit-Proof)
 * Fixes:
 *  1) Strict 1-time 3-Card Mystery Flip per match/room (persisted in localStorage)
 *  2) Strict 1-time Lucky Spin per match/room + Daily Spin Limit (default: 3/day)
 *  3) Prevents MutationObserver re-injection / farming on RTDB polling updates
 *  4) Safety guard on fx.tick so tick sound never plays after battle screens close
 */
(function () {
  "use strict";
  if (window.__FB_BATTLE_FX_INIT__) return;
  window.__FB_BATTLE_FX_INIT__ = true;

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var STYLE_ID = "fbBattleFxCss";
  var DAILY_SPIN_LIMIT = 3;
  var _audioCtx = null;
  var _obsTimer = null;

  /* ---------- CLASS, USER & CLAIM LOCK HELPERS ---------- */
  function getActiveClass() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        var ck = String(window.fbGetActiveClassKey());
        if (ck === "10" || ck === "12") return ck;
      }
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var clsStr = String((prof && (prof.cls || prof.studentClass || prof["class"])) || "").toLowerCase();
      if (clsStr.indexOf("10") !== -1) return "10";
      if (clsStr.indexOf("12") !== -1) return "12";
    } catch (e) {}
    return "12";
  }

  function getClassLabel(cls) {
    return cls === "10" ? "Class 10th" : "Class 12th Arts";
  }

  function getUserKey() {
    try {
      return String(
        localStorage.getItem("fb_account_fbid_v1") ||
        localStorage.getItem("fb_permanent_id_v1") ||
        localStorage.getItem("fb_squad_guest_key_v1") ||
        "guest"
      ).trim().toUpperCase();
    } catch (e) {
      return "guest";
    }
  }

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function getDailySpinCount() {
    try {
      var raw = JSON.parse(localStorage.getItem("fb_fx_daily_spins_v1") || "{}");
      if (raw && raw.day === getTodayKey()) return Math.max(0, parseInt(raw.count || 0, 10) || 0);
    } catch (e) {}
    return 0;
  }

  function incDailySpinCount() {
    var next = getDailySpinCount() + 1;
    try {
      localStorage.setItem("fb_fx_daily_spins_v1", JSON.stringify({ day: getTodayKey(), count: next }));
    } catch (e) {}
    return next;
  }

  function getMatchKey(screenId) {
    var pill = document.querySelector("#" + screenId + " .fb-sq-room-pill, #" + screenId + " .fb-sq-sub-pill, #" + screenId + " .fbb-room-tag");
    var txt = pill ? String(pill.textContent || "").trim() : "";
    var matchRoom = txt.match(/FB-\d+/i);
    var roomPart = matchRoom ? matchRoom[0].toUpperCase() : (txt || screenId);
    return "fb_fx_claim_" + getUserKey() + "_" + roomPart.replace(/[^A-Z0-9_-]/gi, "_");
  }

  function readClaim(matchKey) {
    try {
      return JSON.parse(localStorage.getItem(matchKey) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function writeClaim(matchKey, patch) {
    var cur = readClaim(matchKey);
    var next = Object.assign({}, cur, patch || {});
    try {
      localStorage.setItem(matchKey, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function addRewardXP(amount, reason) {
    var add = Math.max(0, Math.floor(Number(amount) || 0));
    if (!add) return;
    try {
      if (typeof window.fbAddXP === "function") {
        window.fbAddXP(add, reason || "Battle Bonus");
        return;
      }
      var cur = Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0);
      localStorage.setItem("studentXP", String(cur + add));
      var badge = document.getElementById("homeXpBadge");
      if (badge) badge.textContent = "⚡ " + (cur + add) + " XP";
    } catch (e) {}
  }

  function addRewardCoins(amount, reason) {
    var add = Math.max(0, Math.floor(Number(amount) || 0));
    if (!add) return;
    if (typeof window.fbAddGoldCoins === "function") {
      window.fbAddGoldCoins(add, reason || "Battle Bonus");
    } else {
      try {
        var cur = Math.max(0, parseInt(localStorage.getItem("fb_gold_coins_v1") || "0", 10) || 0);
        localStorage.setItem("fb_gold_coins_v1", String(cur + add));
        var el = document.getElementById("fbGoldCoinVal");
        if (el) el.textContent = String(cur + add);
      } catch (e) {}
    }
  }

  /* ---------- SOUND & HAPTIC VIBRATION ---------- */
  function getCtx() {
    try {
      if (!_audioCtx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (C) _audioCtx = new C();
      }
      if (_audioCtx && _audioCtx.state === "suspended") _audioCtx.resume();
    } catch (e) {}
    return _audioCtx;
  }

  function beep(freq, dur, type, vol) {
    var ctx = getCtx();
    if (!ctx) return;
    try {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.value = vol || 0.08;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  var fx = {
    correct: function () {
      beep(587.33, 0.12, "triangle", 0.1);
      setTimeout(function () { beep(880, 0.18, "triangle", 0.1); }, 85);
      try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {}
    },
    wrong: function () {
      beep(210, 0.22, "sawtooth", 0.07);
      try { if (navigator.vibrate) navigator.vibrate([80, 40, 80]); } catch (e) {}
    },
    tick: function () {
      var sq = document.getElementById("fbSquadScreen");
      var bt = document.getElementById("fbBattleScreen");
      if ((!sq || !sq.classList.contains("open")) && (!bt || !bt.classList.contains("open"))) {
        return;
      }
      beep(1040, 0.05, "square", 0.03);
    },
    win: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { beep(f, 0.22, "triangle", 0.1); }, i * 110);
      });
      try { if (navigator.vibrate) navigator.vibrate([60, 40, 120]); } catch (e) {}
      launchConfetti();
    },
    emote: function () {
      beep(720, 0.09, "sine", 0.06);
    }
  };
  window.fbBattleFx = fx;

  /* ---------- CONFETTI BOOM ---------- */
  function launchConfetti() {
    var cv = document.getElementById("fbConfettiCanvas");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "fbConfettiCanvas";
      cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:999999;";
      document.body.appendChild(cv);
    }
    var W = cv.width = window.innerWidth;
    var H = cv.height = window.innerHeight;
    var ctx = cv.getContext("2d");
    var colors = ["#fbbf24", "#fde047", "#38bdf8", "#34d399", "#f43f5e", "#a855f7"];
    var pieces = [];
    for (var i = 0; i < 85; i++) {
      pieces.push({
        x: Math.random() * W,
        y: -20 - Math.random() * 140,
        r: 4 + Math.random() * 5,
        vx: -2 + Math.random() * 4,
        vy: 3 + Math.random() * 4.5,
        c: colors[i % colors.length],
        rot: Math.random() * Math.PI
      });
    }
    var frames = 0;
    (function draw() {
      frames++;
      ctx.clearRect(0, 0, W, H);
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.08;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      if (frames < 130) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, W, H);
    })();
  }
  window.fbLaunchConfetti = launchConfetti;

  /* ---------- STYLES ---------- */
  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".fb-fx-emote-bar{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px;padding:7px 10px;border-radius:14px;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.25);}",
      ".fb-fx-emote-btn{width:40px;height:36px;border-radius:10px;border:1px solid rgba(251,191,36,.35);background:rgba(30,41,59,.9);font-size:19px;cursor:pointer;transition:transform .12s;}",
      ".fb-fx-emote-btn:active{transform:scale(.88);}",
      ".fb-fx-pop{position:fixed;right:18px;bottom:140px;z-index:999998;font-size:44px;pointer-events:none;animation:fbEmoteFloat 1.5s ease-out forwards;}",
      "@keyframes fbEmoteFloat{0%{opacity:0;transform:translateY(20px) scale(.6);}18%{opacity:1;transform:translateY(0) scale(1.15);}100%{opacity:0;transform:translateY(-130px) scale(.9);}}",
      ".fb-fx-boss{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-size:10px;font-weight:900;animation:fbBossPulse 1s infinite alternate;margin-left:6px;}",
      "@keyframes fbBossPulse{from{box-shadow:0 0 6px rgba(245,158,11,.5);}to{box-shadow:0 0 16px rgba(239,68,68,.95);}}",
      ".fb-fx-rew-box{border-radius:16px;background:rgba(15,23,42,.95);border:1.5px solid rgba(251,191,36,.55);padding:12px;margin:10px 0;}",
      ".fb-fx-rew-title{font-size:12px;font-weight:900;color:#fef08a;text-align:center;margin-bottom:9px;letter-spacing:.4px;}",
      ".fb-fx-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}",
      ".fb-fx-card{height:84px;border-radius:12px;border:1.5px solid #fbbf24;background:linear-gradient(145deg,#1e1b4b,#0f172a);color:#fde047;font-weight:900;font-size:11px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition:transform .28s ease,background .25s ease;}",
      ".fb-fx-card.flipped{background:linear-gradient(145deg,#065f46,#0f766e);border-color:#34d399;color:#fef9c3;transform:rotateY(360deg);}",
      ".fb-fx-card:disabled{opacity:.7;cursor:not-allowed;}",
      ".fb-fx-spin-btn{width:100%;height:40px;margin-top:9px;border:none;border-radius:11px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#0f172a;font-size:13px;font-weight:900;cursor:pointer;}",
      ".fb-fx-spin-btn:disabled{opacity:.65;cursor:not-allowed;}",
      ".fb-fx-wheel-ov{position:fixed;inset:0;z-index:999995;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(2,6,23,.82);backdrop-filter:blur(6px);}",
      ".fb-fx-wheel-card{width:100%;max-width:340px;border-radius:22px;background:#0f172a;border:2px solid #fbbf24;padding:18px 16px;text-align:center;color:#f8fafc;}",
      ".fb-fx-wheel-ring{width:210px;height:210px;margin:12px auto;border-radius:50%;border:6px solid #fbbf24;position:relative;overflow:hidden;background:conic-gradient(#f59e0b 0 60deg,#38bdf8 60deg 120deg,#10b981 120deg 180deg,#a855f7 180deg 240deg,#ef4444 240deg 300deg,#eab308 300deg 360deg);transition:transform 3.2s cubic-bezier(.15,.85,.25,1);box-shadow:0 0 26px rgba(251,191,36,.35);}",
      ".fb-fx-wheel-ptr{width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:18px solid #fef08a;margin:0 auto -6px;position:relative;z-index:2;}",
      ".fb-mp-survival{width:100%;margin-bottom:10px;border-radius:14px;padding:11px 12px;border:1.5px solid #f43f5e;background:linear-gradient(135deg,rgba(136,19,55,.55),rgba(120,53,15,.45));color:#fef2f2;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;box-sizing:border-box;}",
      ".fb-mp-survival:active{transform:scale(.97);}",
      "#fbSurvivalScreen{position:fixed;inset:0;z-index:99994;display:none;flex-direction:column;background:radial-gradient(circle at top,#3b0d1f 0%,#090e1c 56%,#060a14 100%);color:#f8fafc;overflow-y:auto;font-family:system-ui,-apple-system,sans-serif;}",
      "#fbSurvivalScreen.open{display:flex;}",
      ".fb-sv-wrap{width:100%;max-width:460px;margin:0 auto;padding:14px;box-sizing:border-box;}",
      ".fb-sv-hearts{font-size:20px;letter-spacing:3px;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* ---------- FLOATING EMOTE ---------- */
  function showFloatingEmote(emoji) {
    fx.emote();
    var el = document.createElement("div");
    el.className = "fb-fx-pop";
    el.textContent = emoji;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1550);
  }
  window.fbShowFloatingEmote = showFloatingEmote;

  /* ---------- LUCKY SPIN WHEEL (LOCKED PER MATCH + DAILY CAP) ---------- */
  function openLuckyWheelModal(matchKey, onDone) {
    injectCss();
    var claim = matchKey ? readClaim(matchKey) : {};
    var dailyUsed = getDailySpinCount();
    var alreadySpunMatch = !!(matchKey && claim.spinDone);
    var dailyExhausted = dailyUsed >= DAILY_SPIN_LIMIT;

    var prizes = [
      { label: "+10 Coins", coins: 10, xp: 0 },
      { label: "+20 XP", coins: 0, xp: 20 },
      { label: "+25 Coins JACKPOT!", coins: 25, xp: 0 },
      { label: "+30 XP", coins: 0, xp: 30 },
      { label: "+5 Coins", coins: 5, xp: 0 },
      { label: "+15 XP + 5 Coins", coins: 5, xp: 15 }
    ];

    var ov = document.createElement("div");
    ov.className = "fb-fx-wheel-ov";
    ov.innerHTML =
      '<div class="fb-fx-wheel-card">' +
        '<div style="font-size:16px;font-weight:900;color:#fef08a;">🎡 Lucky Spin Wheel</div>' +
        '<div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;">Daily Limit: ' + dailyUsed + '/' + DAILY_SPIN_LIMIT + ' • ' + getClassLabel(getActiveClass()) + '</div>' +
        '<div class="fb-fx-wheel-ptr"></div>' +
        '<div class="fb-fx-wheel-ring" id="fbFxWheelRing"></div>' +
        '<div id="fbFxWheelRes" style="min-height:22px;font-size:13px;font-weight:900;color:#4ade80;margin-top:8px;">' +
          (alreadySpunMatch ? ("✅ Is match ka spin pehle hi ho chuka: " + (claim.spinLabel || "Reward")) : (dailyExhausted ? "⛔ Aaj ki spin limit khatam!" : "")) +
        '</div>' +
        '<button type="button" class="fb-fx-spin-btn" id="fbFxDoSpinBtn" ' + ((alreadySpunMatch || dailyExhausted) ? "disabled" : "") + '>' +
          (alreadySpunMatch ? "✅ Match Spin Used" : (dailyExhausted ? "⛔ Daily Limit Reached" : "SPIN NOW! (1x)")) +
        '</button>' +
        '<button type="button" id="fbFxWheelClose" style="margin-top:8px;width:100%;height:36px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-weight:800;cursor:pointer;">Band Karein</button>' +
      '</div>';
    document.body.appendChild(ov);

    var spun = false;
    document.getElementById("fbFxWheelClose").onclick = function () { ov.remove(); if (onDone) onDone(); };
    document.getElementById("fbFxDoSpinBtn").onclick = function () {
      if (spun || alreadySpunMatch || dailyExhausted) return;
      spun = true;
      var btn = this;
      btn.disabled = true;
      btn.textContent = "⏳ Ghoom raha hai...";
      var idx = Math.floor(Math.random() * prizes.length);
      var p = prizes[idx];
      var deg = 360 * 5 + (360 - (idx * 60 + 30));
      var ring = document.getElementById("fbFxWheelRing");
      if (ring) ring.style.transform = "rotate(" + deg + "deg)";
      setTimeout(function () {
        incDailySpinCount();
        if (matchKey) writeClaim(matchKey, { spinDone: true, spinLabel: p.label });
        fx.win();
        if (p.coins) addRewardCoins(p.coins, "Lucky Spin");
        if (p.xp) addRewardXP(p.xp, "Lucky Spin");
        var res = document.getElementById("fbFxWheelRes");
        if (res) res.textContent = "🎉 Mila: " + p.label;
        btn.textContent = "✅ Match Spin Used";
      }, 3300);
    };
  }
  window.fbOpenLuckyWheel = function (cb) { openLuckyWheelModal(null, cb); };

  function buildPostMatchRewardsHtml(uidKey, claim) {
    var cardDone = !!(claim && claim.cardDone);
    var spinDone = !!(claim && claim.spinDone);
    var dailyUsed = getDailySpinCount();
    var dailyExhausted = dailyUsed >= DAILY_SPIN_LIMIT;
    var cardRewards = [
      { txt: "+10 🪙", coins: 10, xp: 0 },
      { txt: "+15 XP", coins: 0, xp: 15 },
      { txt: "+5 🪙", coins: 5, xp: 0 }
    ];

    var cardsHtml = [0, 1, 2].map(function (i) {
      var pickedThis = cardDone && Number(claim.cardIdx) === i;
      return '<button type="button" class="fb-fx-card ' + (pickedThis ? "flipped" : "") + '" data-fxc="' + i + '" ' + (cardDone ? "disabled" : "") + '>' +
        (pickedThis ? ('<span style="font-size:15px;">🎉</span><span>' + (claim.cardLabel || "+10 🪙") + '</span>') : '<span>✨</span><span>TAP</span>') +
      '</button>';
    }).join("");

    return (
      '<div class="fb-fx-rew-box" id="fbFxRewBox_' + uidKey + '">' +
        '<div class="fb-fx-rew-title">' + (cardDone ? "✅ Mystery Card Claimed (1/1)" : "🃏 Pick 1 Mystery Card (1 कार्ड चुनें)") + '</div>' +
        '<div class="fb-fx-cards">' + cardsHtml + '</div>' +
        '<button type="button" class="fb-fx-spin-btn" id="fbFxOpenWheel_' + uidKey + '" ' + ((spinDone || dailyExhausted) ? "disabled" : "") + '>' +
          (spinDone ? ("✅ Spin Used: " + (claim.spinLabel || "Done")) : (dailyExhausted ? "⛔ Daily Spin Limit (" + DAILY_SPIN_LIMIT + "/" + DAILY_SPIN_LIMIT + ")" : ("🎡 Lucky Spin Ready (" + (DAILY_SPIN_LIMIT - dailyUsed) + " left) →"))) +
        '</button>' +
      '</div>'
    );
  }

  function bindPostMatchRewards(container, matchKey) {
    if (!container || container.dataset.fxBound === "1") return;
    container.dataset.fxBound = "1";
    var cardRewards = [
      { txt: "+10 🪙", coins: 10, xp: 0 },
      { txt: "+15 XP", coins: 0, xp: 15 },
      { txt: "+5 🪙", coins: 5, xp: 0 }
    ];
    container.querySelectorAll("[data-fxc]").forEach(function (c) {
      c.onclick = function () {
        var cur = readClaim(matchKey);
        if (cur.cardDone) return;
        var idx = Number(c.dataset.fxc);
        var r = cardRewards[Math.floor(Math.random() * cardRewards.length)];
        writeClaim(matchKey, { cardDone: true, cardIdx: idx, cardLabel: r.txt });
        c.classList.add("flipped");
        c.innerHTML = '<span style="font-size:15px;">🎉</span><span>' + r.txt + '</span>';
        container.querySelectorAll("[data-fxc]").forEach(function (ob) { ob.disabled = true; });
        var title = container.querySelector(".fb-fx-rew-title");
        if (title) title.textContent = "✅ Mystery Card Claimed (1/1)";
        fx.correct();
        if (r.coins) addRewardCoins(r.coins, "Mystery Card");
        if (r.xp) addRewardXP(r.xp, "Mystery Card");
      };
    });
    var wBtn = container.querySelector(".fb-fx-spin-btn");
    if (wBtn) {
      wBtn.onclick = function () {
        var cur = readClaim(matchKey);
        if (cur.spinDone || getDailySpinCount() >= DAILY_SPIN_LIMIT) return;
        openLuckyWheelModal(matchKey, function () {
          var after = readClaim(matchKey);
          if (after.spinDone) {
            wBtn.disabled = true;
            wBtn.textContent = "✅ Spin Used: " + (after.spinLabel || "Done");
          }
        });
      };
    }
  }

  /* ---------- 3-LIVES KNOCKOUT SURVIVAL MODE (STRICT CLASS ISOLATION) ---------- */
  function buildSurvivalPool(cls) {
    var pool = [];
    if (typeof allQuestions === "undefined" || !allQuestions) return pool;
    Object.keys(allQuestions).forEach(function (subKey) {
      var is10 = subKey.indexOf("10_") === 0;
      if (cls === "10" && !is10) return;
      if (cls === "12" && is10) return;
      var chMap = allQuestions[subKey] || {};
      Object.keys(chMap).forEach(function (ch) {
        var arr = chMap[ch];
        if (!Array.isArray(arr)) return;
        arr.forEach(function (it) {
          if (it && it.q && Array.isArray(it.options) && it.options.length >= 2 && typeof it.answer === "number") {
            pool.push({ q: String(it.q), options: it.options.slice(0, 4).map(String), answer: Number(it.answer), sub: subKey.replace(/^10_/, "") });
          }
        });
      });
    });
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return pool;
  }

  window.fbOpenSurvivalMode = function () {
    injectCss();
    var cls = getActiveClass();
    var pool = buildSurvivalPool(cls);
    var sc = document.getElementById("fbSurvivalScreen");
    if (!sc) {
      sc = document.createElement("div");
      sc.id = "fbSurvivalScreen";
      document.body.appendChild(sc);
    }
    var bestKey = "fb_survival_best_" + cls;
    var best = parseInt(localStorage.getItem(bestKey) || "0", 10) || 0;
    var lives = 3, idx = 0, correct = 0, lock = false;

    function renderQ() {
      sc.classList.add("open");
      if (!pool.length) {
        sc.innerHTML = '<div class="fb-sv-wrap"><div class="fb-sq-card" style="text-align:center;"><h3>Is class ke sawal abhi load nahi hain.</h3><button type="button" class="fb-fx-spin-btn" id="fbSvBack">← Back</button></div></div>';
        document.getElementById("fbSvBack").onclick = function () { sc.classList.remove("open"); };
        return;
      }
      if (lives <= 0 || idx >= pool.length) {
        var isNew = correct > best;
        if (isNew) { best = correct; try { localStorage.setItem(bestKey, String(best)); } catch (e) {} }
        var xpG = correct * 5;
        var cG = Math.floor(correct / 2) * 5;
        if (xpG) addRewardXP(xpG, "Survival Mode");
        if (cG) addRewardCoins(cG, "Survival Mode");
        if (correct >= 5) fx.win();
        sc.innerHTML =
          '<div class="fb-sv-wrap" style="text-align:center;padding-top:34px;">' +
            '<div style="font-size:38px;">💔💔💔</div>' +
            '<h2 style="color:#fca5a5;margin:8px 0 4px;">GAME OVER • खेल समाप्त</h2>' +
            '<div style="font-size:34px;font-weight:900;color:#fde047;">' + correct + ' SAHI</div>' +
            '<div style="font-size:12.5px;color:#cbd5e1;margin:6px 0 14px;">' + (isNew ? "⭐ NEW PERSONAL BEST!" : ("Best Record: " + best + " Sahi")) + ' • +' + xpG + ' XP • +' + cG + ' 🪙</div>' +
            '<button type="button" class="fb-fx-spin-btn" id="fbSvRetry">↻ TRY AGAIN • दोबारा खेलें</button>' +
            '<button type="button" id="fbSvExit" style="margin-top:10px;width:100%;height:40px;border-radius:11px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-weight:800;cursor:pointer;">← Back to Modes</button>' +
          '</div>';
        document.getElementById("fbSvRetry").onclick = function () { window.fbOpenSurvivalMode(); };
        document.getElementById("fbSvExit").onclick = function () { sc.classList.remove("open"); };
        return;
      }
      var it = pool[idx];
      var hearts = "❤️".repeat(lives) + "🖤".repeat(Math.max(0, 3 - lives));
      var letters = ["A", "B", "C", "D"];
      var optsHtml = it.options.map(function (o, i) {
        return '<button type="button" class="fb-sq-opt" data-svopt="' + i + '"><span class="k">' + letters[i] + '</span><span>' + o + '</span></button>';
      }).join("");
      sc.innerHTML =
        '<div class="fb-sv-wrap">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<button type="button" id="fbSvExitTop" style="height:32px;padding:0 10px;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-size:12px;font-weight:700;cursor:pointer;">← Exit</button>' +
            '<span class="fb-sv-hearts">' + hearts + '</span>' +
            '<span style="font-size:11px;font-weight:800;color:#fde047;">🏆 ' + best + '</span>' +
          '</div>' +
          '<div class="fb-sq-qcard">' +
            '<div class="fb-sq-qmeta">🔥 SURVIVAL • ' + getClassLabel(cls) + ' • ' + it.sub + ' • Sahi: ' + correct + '</div>' +
            '<div class="fb-sq-qtext">' + it.q + '</div>' +
            optsHtml +
          '</div>' +
          '<div class="fb-fx-emote-bar">' +
            ["😎", "😂", "🔥", "😭"].map(function (em) {
              return '<button type="button" class="fb-fx-emote-btn" data-svem="' + em + '">' + em + '</button>';
            }).join("") +
          '</div>' +
        '</div>';
      document.getElementById("fbSvExitTop").onclick = function () { sc.classList.remove("open"); };
      sc.querySelectorAll("[data-svem]").forEach(function (b) {
        b.onclick = function () { showFloatingEmote(b.dataset.svem); };
      });
      lock = false;
      sc.querySelectorAll("[data-svopt]").forEach(function (btn) {
        btn.onclick = function () {
          if (lock) return;
          lock = true;
          var pick = Number(btn.dataset.svopt);
          sc.querySelectorAll("[data-svopt]").forEach(function (ob) {
            var k = Number(ob.dataset.svopt);
            if (k === it.answer) ob.classList.add("correct");
            else if (k === pick) ob.classList.add("wrong");
          });
          if (pick === it.answer) { correct++; fx.correct(); }
          else { lives--; fx.wrong(); }
          setTimeout(function () { idx++; renderQ(); }, 650);
        };
      });
    }
    renderQ();
  };

  /* ---------- DEBOUNCED AUTO-INJECT (NO DUPLICATE / NO FARMING) ---------- */
  function runSync() {
    var mp = document.getElementById("fbModePickerModal");
    if (mp && mp.classList.contains("open") && !mp.querySelector("#fbMpSurvivalBtn")) {
      var card = mp.querySelector(".fb-mp-card");
      var joinBar = mp.querySelector(".fb-mp-join");
      if (card && joinBar) {
        var cls = getActiveClass();
        var sv = document.createElement("button");
        sv.type = "button";
        sv.id = "fbMpSurvivalBtn";
        sv.className = "fb-mp-survival";
        sv.innerHTML =
          '<div><div style="font-size:13.5px;font-weight:900;color:#fef2f2;">❤️ Survival Mode • 3 Lives</div>' +
          '<div style="font-size:10px;color:#fecaca;">Solo High Score • Only ' + getClassLabel(cls) + '</div></div>' +
          '<span style="font-size:10.5px;font-weight:900;padding:4px 10px;border-radius:99px;background:#f43f5e;color:#fff;">PLAY ▶</span>';
        sv.onclick = function () {
          mp.classList.remove("open");
          window.fbOpenSurvivalMode();
        };
        card.insertBefore(sv, joinBar);
      }
    }

    ["fbSquadScreen", "fbBattleScreen"].forEach(function (sid) {
      var sc = document.getElementById(sid);
      if (!sc || !sc.classList.contains("open")) return;

      var qCard = sc.querySelector(".fb-sq-qcard, .fbb-opts");
      if (qCard && !sc.querySelector(".fb-fx-emote-bar")) {
        var bar = document.createElement("div");
        bar.className = "fb-fx-emote-bar";
        bar.innerHTML = ["😎", "😂", "🔥", "😭"].map(function (em) {
          return '<button type="button" class="fb-fx-emote-btn" data-fxem="' + em + '">' + em + '</button>';
        }).join("");
        qCard.parentNode.appendChild(bar);
        bar.querySelectorAll("[data-fxem]").forEach(function (b) {
          b.onclick = function () { showFloatingEmote(b.dataset.fxem); };
        });
      }

      var resBtns = sc.querySelector(".fb-sq-share-row, .fbb-cmp");
      if (resBtns && !sc.querySelector(".fb-fx-rew-box")) {
        var mKey = getMatchKey(sid);
        var claim = readClaim(mKey);
        var wrap = document.createElement("div");
        wrap.innerHTML = buildPostMatchRewardsHtml(sid, claim);
        var box = wrap.firstElementChild;
        if (sid === "fbSquadScreen") {
          resBtns.parentNode.insertBefore(box, resBtns);
        } else {
          resBtns.parentNode.insertBefore(box, resBtns.nextSibling);
        }
        bindPostMatchRewards(box, mKey);
        if (!claim.winPlayed) {
          writeClaim(mKey, { winPlayed: true });
          fx.win();
        }
      }
    });
  }

  function attachObservers() {
    injectCss();
    if (typeof MutationObserver === "undefined") return;
    new MutationObserver(function () {
      clearTimeout(_obsTimer);
      _obsTimer = setTimeout(runSync, 120);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attachObservers);
  else attachObservers();
})();
