/* Focus Board — Refer & Earn + Header Gold Coin Badge (refer_coins.js v3)
 * - PW-style Gold Coin pill placed right to the LEFT of the Notification Bell (.bell-btn).
 * - Rule: When a referred friend plays quizzes continuously for 10 minutes (600s) inside #quizScreen,
 *   the referrer earns +10 Gold Coins (one reward per unique friend device/account).
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var APP_URL = "https://bawankumar-cyber.github.io/Focus-Board/";
  var REWARD_COINS = 10;
  var REQUIRED_SEC = 600; // 10 continuous minutes inside #quizScreen
  var IDLE_LIMIT_MS = 90000; // Pause if no interaction for 90s inside quiz
  var MAX_RELOAD_GAP_MS = 45000; // Preserve continuous session across brief reload/network hiccup

  var COINS_KEY = "fb_gold_coins_v1";
  var PENDING_REF_KEY = "fb_pending_ref_v1";
  var REWARD_SENT_KEY = "fb_ref_reward_sent_v1";
  var REF_SESSION_KEY = "fb_ref_quiz_session_v1";
  var ACCT_FBID_KEY = "fb_account_fbid_v1";
  var PERM_ID_KEY = "fb_permanent_id_v1";

  var lastActiveMs = Date.now();
  var timerHandle = null;
  var rewardInFlight = false;
  var cachedCoins = 0;

  try {
    cachedCoins = Math.max(0, parseInt(localStorage.getItem(COINS_KEY) || "0", 10) || 0);
  } catch (e) {}

  function normCode(raw) {
    var s = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!s) return "";
    if (/^\d{4,10}$/.test(s)) return "FB-" + s;
    if (/^FB\d{4,10}$/.test(s)) return "FB-" + s.slice(2);
    return s;
  }

  function getMyUid() {
    var uid = "";
    try {
      uid = localStorage.getItem("focusBoardStudentId") || localStorage.getItem("focusBoardUserKey") || "";
    } catch (e) {}
    if (!uid) {
      uid = "stu_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
      try { localStorage.setItem("focusBoardStudentId", uid); } catch (e) {}
    }
    return String(uid).replace(/[.#$\[\]/]/g, "_");
  }

  function getMyName() {
    try {
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (prof && prof.name && String(prof.name).trim()) return String(prof.name).trim();
    } catch (e) {}
    var el = document.getElementById("profileDisplay");
    if (el && el.textContent && el.textContent.trim()) return el.textContent.trim();
    return "Focus Board Student";
  }

  function getMyRefCode() {
    var code = "";
    try {
      code = localStorage.getItem(ACCT_FBID_KEY) || "";
      if (!code) {
        var perm = localStorage.getItem(PERM_ID_KEY) || "";
        if (perm) code = "FB-" + perm;
      }
      if (!code) {
        var uid = getMyUid();
        var hash = 0;
        for (var i = 0; i < uid.length; i++) {
          hash = ((hash << 5) - hash + uid.charCodeAt(i)) | 0;
        }
        var six = String(Math.abs(hash) % 900000 + 100000);
        localStorage.setItem(PERM_ID_KEY, six);
        code = "FB-" + six;
      }
    } catch (e) {}
    return normCode(code);
  }

  function getPendingRef() {
    try { return normCode(localStorage.getItem(PENDING_REF_KEY) || ""); } catch (e) { return ""; }
  }

  function isRewardAlreadySent() {
    try { return localStorage.getItem(REWARD_SENT_KEY) === "1"; } catch (e) { return false; }
  }

  function captureUrlReferral() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var raw = params.get("ref") || params.get("invite") || "";
      if (!raw) return;
      var code = normCode(raw);
      var myCode = getMyRefCode();
      if (!code || code === myCode || isRewardAlreadySent()) return;
      if (!getPendingRef()) {
        localStorage.setItem(PENDING_REF_KEY, code);
        showToast("🎁 रेफरल कोड जुड़ गया: " + code + " — लगातार 10 मिनट क्विज़ खेलने पर उन्हें +10 Gold Coin मिलेंगे!");
      }
    } catch (e) {}
  }

  function loadSession() {
    try {
      var s = JSON.parse(localStorage.getItem(REF_SESSION_KEY) || "null");
      if (s && typeof s.sec === "number" && typeof s.lastTick === "number") {
        if (Date.now() - s.lastTick <= MAX_RELOAD_GAP_MS) return s;
      }
    } catch (e) {}
    return { sec: 0, lastTick: Date.now() };
  }

  function saveSession(s) {
    try { localStorage.setItem(REF_SESSION_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function resetSession() {
    try { localStorage.removeItem(REF_SESSION_KEY); } catch (e) {}
  }

  function formatMMSS(sec) {
    var s = Math.max(0, Math.min(REQUIRED_SEC, Math.floor(sec || 0)));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function isQuizActive() {
    if (document.hidden) return false;
    var q = document.getElementById("quizScreen");
    if (!q || q.classList.contains("hidden")) return false;
    var st = window.getComputedStyle(q);
    return st && st.display !== "none" && st.visibility !== "hidden";
  }

  function coinSvg(size) {
    var sz = size || 18;
    return (
      '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="fbGoldGrad" cx="35%" cy="30%" r="70%">' +
            '<stop offset="0%" stop-color="#fef08a"/>' +
            '<stop offset="55%" stop-color="#f59e0b"/>' +
            '<stop offset="100%" stop-color="#b45309"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<circle cx="12" cy="12" r="10.5" fill="url(#fbGoldGrad)" stroke="#92400e" stroke-width="1.4"/>' +
        '<circle cx="12" cy="12" r="7.4" fill="none" stroke="#fef3c7" stroke-width="1" opacity="0.7"/>' +
        '<text x="12" y="15.8" text-anchor="middle" font-size="11" font-weight="900" fill="#78350f" font-family="sans-serif">₹</text>' +
      '</svg>'
    );
  }

  function injectStyles() {
    if (document.getElementById("fbReferCoinsCss")) return;
    var css = [
      ".app-header .header-actions .share-btn { display: none !important; }",
      ".app-header .header-actions .fb-gold-btn {",
      "  height: 36px !important;",
      "  padding: 0 10px 0 7px !important;",
      "  border-radius: 999px !important;",
      "  border: 1px solid rgba(245, 158, 11, 0.55) !important;",
      "  background: linear-gradient(135deg, rgba(120, 53, 15, 0.42), rgba(15, 23, 42, 0.92)) !important;",
      "  color: #fde68a !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  gap: 5px !important;",
      "  font-size: 13px !important;",
      "  font-weight: 800 !important;",
      "  cursor: pointer !important;",
      "  flex-shrink: 0 !important;",
      "  line-height: 1 !important;",
      "  box-shadow: 0 2px 10px rgba(245, 158, 11, 0.18) !important;",
      "  -webkit-tap-highlight-color: transparent !important;",
      "}",
      "body.light-mode .app-header .header-actions .fb-gold-btn {",
      "  background: linear-gradient(135deg, #fef3c7, #fde68a) !important;",
      "  border-color: #f59e0b !important;",
      "  color: #78350f !important;",
      "}",
      "#fbReferModal {",
      "  position: fixed; inset: 0; z-index: 99995;",
      "  background: rgba(2, 6, 23, 0.72);",
      "  display: flex; align-items: flex-end; justify-content: center;",
      "  padding: 12px; box-sizing: border-box;",
      "}",
      "#fbReferModal.hidden { display: none !important; }",
      ".fb-ref-sheet {",
      "  width: 100%; max-width: 440px; max-height: 88vh; overflow-y: auto;",
      "  background: #0f172a; color: #f1f5f9;",
      "  border: 1px solid rgba(245, 158, 11, 0.35);",
      "  border-radius: 20px; padding: 16px; box-sizing: border-box;",
      "  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);",
      "}",
      "body.light-mode .fb-ref-sheet { background: #ffffff; color: #0f172a; border-color: #fbbf24; }",
      ".fb-ref-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }",
      ".fb-ref-close { border: none; background: rgba(148,163,184,0.18); color: inherit; width: 32px; height: 32px; border-radius: 50%; font-size: 16px; cursor: pointer; }",
      ".fb-ref-hero {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px;",
      "  padding: 14px; border-radius: 16px; margin-bottom: 12px;",
      "  background: linear-gradient(135deg, rgba(245,158,11,0.2), rgba(234,88,12,0.14));",
      "  border: 1px solid rgba(245,158,11,0.4);",
      "}",
      ".fb-ref-bal { font-size: 28px; font-weight: 900; color: #fbbf24; line-height: 1.1; }",
      "body.light-mode .fb-ref-bal { color: #b45309; }",
      ".fb-ref-rule { font-size: 12px; opacity: 0.9; line-height: 1.45; margin-top: 4px; }",
      ".fb-ref-card { padding: 12px; border-radius: 14px; background: rgba(30,41,59,0.65); border: 1px solid rgba(148,163,184,0.18); margin-bottom: 10px; }",
      "body.light-mode .fb-ref-card { background: #f8fafc; border-color: #e2e8f0; }",
      ".fb-ref-code { font-size: 19px; font-weight: 900; letter-spacing: 1px; color: #fde68a; }",
      "body.light-mode .fb-ref-code { color: #92400e; }",
      ".fb-ref-btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }",
      ".fb-ref-btn {",
      "  border: none; border-radius: 11px; padding: 10px 12px; font-size: 13px; font-weight: 800;",
      "  cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "}",
      ".fb-ref-btn.wa { background: #16a34a; color: #fff; }",
      ".fb-ref-btn.copy { background: #2563eb; color: #fff; }",
      ".fb-ref-btn.apply { background: #f59e0b; color: #0f172a; width: 100%; margin-top: 8px; }",
      ".fb-ref-inp { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.35); background: rgba(15,23,42,0.8); color: #f8fafc; font-size: 14px; margin-top: 6px; }",
      "body.light-mode .fb-ref-inp { background: #fff; color: #0f172a; border-color: #cbd5e1; }",
      ".fb-ref-prog-bg { height: 8px; background: rgba(148,163,184,0.22); border-radius: 99px; overflow: hidden; margin-top: 6px; }",
      ".fb-ref-prog-bar { height: 100%; background: linear-gradient(90deg, #f59e0b, #22c55e); width: 0%; transition: width 0.3s ease; }",
      ".fb-ref-hist-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(148,163,184,0.14); font-size: 12.5px; }",
      ".fb-ref-hist-item:last-child { border-bottom: none; }",
      "#fbRefToast {",
      "  position: fixed; left: 50%; bottom: 78px; transform: translateX(-50%);",
      "  z-index: 99999; max-width: 92vw; background: #0f172a; color: #fef3c7;",
      "  border: 1px solid rgba(245,158,11,0.7); padding: 10px 14px; border-radius: 12px;",
      "  font-size: 12.5px; font-weight: 700; box-shadow: 0 8px 24px rgba(0,0,0,0.45); text-align: center;",
      "}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "fbReferCoinsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function showToast(msg) {
    var old = document.getElementById("fbRefToast");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement("div");
    t.id = "fbRefToast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () {
      if (t && t.parentNode) t.parentNode.removeChild(t);
    }, 3800);
  }

  function updateHeaderCoinUI() {
    var numEl = document.getElementById("fbGoldCoinVal");
    if (numEl) numEl.textContent = String(cachedCoins);
    var modalBal = document.getElementById("fbRefModalCoins");
    if (modalBal) modalBal.textContent = String(cachedCoins);
  }

  function ensureHeaderButton() {
    var actions = document.querySelector(".app-header .header-actions");
    if (!actions) return;
    var existing = document.getElementById("fbGoldCoinBtn");
    var bell = actions.querySelector(".bell-btn");
    if (existing) {
      if (bell && existing.nextSibling !== bell) {
        actions.insertBefore(existing, bell);
      }
      updateHeaderCoinUI();
      return;
    }

    var btn = document.createElement("button");
    btn.id = "fbGoldCoinBtn";
    btn.type = "button";
    btn.className = "fb-gold-btn";
    btn.setAttribute("aria-label", "Gold Coins & Refer and Earn");
    btn.innerHTML = coinSvg(19) + '<span id="fbGoldCoinVal">' + cachedCoins + '</span>';
    btn.onclick = function () { openReferModal(); };

    if (bell) {
      actions.insertBefore(btn, bell);
    } else {
      actions.appendChild(btn);
    }
  }

  async function syncMyCoinsFromDb() {
    var myCode = getMyRefCode();
    if (!myCode) return;
    try {
      var res = await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/coins.json");
      if (!res.ok) return;
      var val = await res.json();
      if (typeof val === "number" && val >= 0) {
        cachedCoins = Math.floor(val);
        try { localStorage.setItem(COINS_KEY, String(cachedCoins)); } catch (e) {}
        updateHeaderCoinUI();
      }
    } catch (e) {}
  }

  async function creditReferrerIfQualified(refCode) {
    if (!refCode || rewardInFlight || isRewardAlreadySent()) return;
    var myCode = getMyRefCode();
    if (refCode === myCode) return;

    rewardInFlight = true;
    try {
      var myUid = getMyUid();
      var histUrl = DB_URL + "/referrals/" + encodeURIComponent(refCode) + "/history/" + encodeURIComponent(myUid) + ".json";
      var checkRes = await fetch(histUrl);
      var existingEntry = checkRes.ok ? await checkRes.json() : null;
      if (existingEntry) {
        localStorage.setItem(REWARD_SENT_KEY, "1");
        rewardInFlight = false;
        return;
      }

      var coinsUrl = DB_URL + "/referrals/" + encodeURIComponent(refCode) + "/coins.json";
      var coinsRes = await fetch(coinsUrl);
      var curCoins = coinsRes.ok ? await coinsRes.json() : 0;
      var nextCoins = (typeof curCoins === "number" && curCoins > 0 ? Math.floor(curCoins) : 0) + REWARD_COINS;

      await fetch(histUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          friendName: getMyName(),
          friendUid: myUid,
          friendCode: myCode,
          coins: REWARD_COINS,
          at: Date.now()
        })
      });

      await fetch(coinsUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextCoins)
      });

      localStorage.setItem(REWARD_SENT_KEY, "1");
      resetSession();
      showToast("🎉 बधाई हो! लगातार 10 मिनट क्विज़ पूरा हुआ — " + refCode + " को +10 Gold Coins मिल गए!");
      updateModalProgressUI(REQUIRED_SEC);
    } catch (e) {
      // Retry on next tick if offline
    } finally {
      rewardInFlight = false;
    }
  }

  function updateModalProgressUI(sec) {
    var txt = document.getElementById("fbRefProgTxt");
    var bar = document.getElementById("fbRefProgBar");
    if (isRewardAlreadySent()) {
      if (txt) txt.textContent = "✅ 10:00 / 10:00 — +10 Gold Coins भेज दिए गए!";
      if (bar) bar.style.width = "100%";
      return;
    }
    var s = Math.min(REQUIRED_SEC, Math.max(0, Math.floor(sec || 0)));
    if (txt) txt.textContent = "⏱️ क्विज़ समय: " + formatMMSS(s) + " / 10:00 मिनट";
    if (bar) bar.style.width = Math.round((s / REQUIRED_SEC) * 100) + "%";
  }

  function tick() {
    var pending = getPendingRef();
    if (!pending || isRewardAlreadySent()) return;

    if (!isQuizActive()) {
      // Pause/reset continuous session if student exits quiz screen
      var prev = loadSession();
      if (prev.sec > 0 && Date.now() - prev.lastTick > MAX_RELOAD_GAP_MS) {
        resetSession();
      }
      return;
    }

    if (Date.now() - lastActiveMs > IDLE_LIMIT_MS) return;

    var sess = loadSession();
    sess.sec = Math.min(REQUIRED_SEC, (sess.sec || 0) + 1);
    sess.lastTick = Date.now();
    saveSession(sess);
    updateModalProgressUI(sess.sec);

    if (sess.sec >= REQUIRED_SEC) {
      creditReferrerIfQualified(pending);
    }
  }

  function markActive() {
    lastActiveMs = Date.now();
  }

  async function loadHistoryIntoModal() {
    var box = document.getElementById("fbRefHistoryList");
    if (!box) return;
    box.innerHTML = '<div style="font-size:12px;opacity:0.7;">लोड हो रहा है...</div>';
    var myCode = getMyRefCode();
    try {
      var res = await fetch(DB_URL + "/referrals/" + encodeURIComponent(myCode) + "/history.json");
      var data = res.ok ? await res.json() : null;
      if (!data || typeof data !== "object") {
        box.innerHTML = '<div style="font-size:12px;opacity:0.75;">अभी कोई सफल रेफरल नहीं हुआ है। दोस्त को लिंक शेयर करें!</div>';
        return;
      }
      var items = Object.keys(data).map(function (k) { return data[k]; }).filter(Boolean);
      items.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
      box.innerHTML = "";
      items.slice(0, 20).forEach(function (it) {
        var row = document.createElement("div");
        row.className = "fb-ref-hist-item";
        var dt = it.at ? new Date(it.at).toLocaleDateString("hi-IN") : "";
        var left = document.createElement("div");
        left.innerHTML = "<strong></strong><div style='font-size:11px;opacity:0.7;'>" + dt + "</div>";
        left.querySelector("strong").textContent = it.friendName || "Student";
        var right = document.createElement("div");
        right.style.fontWeight = "800";
        right.style.color = "#fbbf24";
        right.textContent = "+" + (it.coins || REWARD_COINS) + " 🪙";
        row.appendChild(left);
        row.appendChild(right);
        box.appendChild(row);
      });
    } catch (e) {
      box.innerHTML = '<div style="font-size:12px;opacity:0.75;">इंटरनेट उपलब्ध नहीं है।</div>';
    }
  }

  function buildModal() {
    var old = document.getElementById("fbReferModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var myCode = getMyRefCode();
    var shareUrl = APP_URL + "?ref=" + encodeURIComponent(myCode);
    var shareText =
      "Focus Board (Bihar Board Class 10 & 12 Arts) ऐप डाउनलोड/ओपन करो और VVI Quiz खेलो!\n" +
      "मेरा Referral Code: " + myCode + "\n" +
      shareUrl;

    var pending = getPendingRef();
    var sess = loadSession();

    var modal = document.createElement("div");
    modal.id = "fbReferModal";
    modal.innerHTML =
      '<div class="fb-ref-sheet" role="dialog" aria-modal="true" aria-label="Refer and Earn">' +
        '<div class="fb-ref-hdr">' +
          '<div style="display:flex;align-items:center;gap:8px;font-size:17px;font-weight:900;">' + coinSvg(22) + '<span>Refer &amp; Earn</span></div>' +
          '<button type="button" class="fb-ref-close" id="fbRefCloseBtn" aria-label="Close">✕</button>' +
        '</div>' +

        '<div class="fb-ref-hero">' +
          '<div>' +
            '<div style="font-size:11.5px;font-weight:700;opacity:0.85;">कुल Gold Coins</div>' +
            '<div class="fb-ref-bal"><span id="fbRefModalCoins">' + cachedCoins + '</span></div>' +
            '<div class="fb-ref-rule">हर दोस्त के लगातार <b>10 मिनट क्विज़</b> खेलने पर आपको <b>+10 Gold Coins</b> मिलेंगे!</div>' +
          '</div>' +
          coinSvg(46) +
        '</div>' +

        '<div class="fb-ref-card">' +
          '<div style="font-size:11.5px;opacity:0.75;">आपका रेफरल कोड</div>' +
          '<div class="fb-ref-code" id="fbMyRefCodeTxt">' + myCode + '</div>' +
          '<div class="fb-ref-btn-row">' +
            '<button type="button" class="fb-ref-btn copy" id="fbCopyRefBtn">📋 लिंक कॉपी</button>' +
            '<button type="button" class="fb-ref-btn wa" id="fbWaRefBtn">💬 WhatsApp शेयर</button>' +
          '</div>' +
        '</div>' +

        '<div class="fb-ref-card">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">दोस्त का रेफरल कोड लगाएँ</div>' +
          (pending
            ? '<div style="font-size:12px;color:#4ade80;font-weight:700;">✅ जुड़ा हुआ कोड: ' + pending + '</div>' +
              '<div id="fbRefProgTxt" style="font-size:12px;margin-top:6px;"></div>' +
              '<div class="fb-ref-prog-bg"><div class="fb-ref-prog-bar" id="fbRefProgBar"></div></div>'
            : '<input type="text" id="fbFriendRefInp" class="fb-ref-inp" placeholder="उदाहरण: FB-123456" />' +
              '<button type="button" class="fb-ref-btn apply" id="fbApplyRefBtn">कोड लागू करें</button>' +
              '<div id="fbRefApplyMsg" style="font-size:11.5px;margin-top:6px;"></div>'
          ) +
        '</div>' +

        '<div class="fb-ref-card" style="margin-bottom:0;">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">🏆 आपके सफल रेफरल (+10 🪙)</div>' +
          '<div id="fbRefHistoryList"></div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.classList.add("hidden");
    });
    document.getElementById("fbRefCloseBtn").onclick = function () {
      modal.classList.add("hidden");
    };

    document.getElementById("fbCopyRefBtn").onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          showToast("✅ रेफरल लिंक कॉपी हो गया!");
        }).catch(function () {
          showToast("लिंक: " + shareUrl);
        });
      } else {
        showToast("लिंक: " + shareUrl);
      }
    };

    document.getElementById("fbWaRefBtn").onclick = function () {
      var waUrl = "https://wa.me/?text=" + encodeURIComponent(shareText);
      window.open(waUrl, "_blank");
    };

    var applyBtn = document.getElementById("fbApplyRefBtn");
    if (applyBtn) {
      applyBtn.onclick = function () {
        var inp = document.getElementById("fbFriendRefInp");
        var msg = document.getElementById("fbRefApplyMsg");
        var code = normCode(inp ? inp.value : "");
        if (!code || code.length < 5) {
          msg.style.color = "#f87171";
          msg.textContent = "कृपया सही रेफरल कोड डालें (जैसे FB-123456)।";
          return;
        }
        if (code === myCode) {
          msg.style.color = "#f87171";
          msg.textContent = "आप अपना ही रेफरल कोड नहीं लगा सकते।";
          return;
        }
        if (isRewardAlreadySent()) {
          msg.style.color = "#fbbf24";
          msg.textContent = "आपका रेफरल बोनस पहले ही भेजा जा चुका है।";
          return;
        }
        try { localStorage.setItem(PENDING_REF_KEY, code); } catch (e) {}
        showToast("✅ रेफरल कोड जुड़ गया: " + code);
        buildModal();
      };
    }

    if (pending) updateModalProgressUI(sess.sec || 0);
    loadHistoryIntoModal();
  }

  function openReferModal() {
    ensureHeaderButton();
    syncMyCoinsFromDb();
    buildModal();
  }

  window.fbOpenReferModal = openReferModal;
  window.fbGetGoldCoins = function () { return cachedCoins; };

  function init() {
    injectStyles();
    captureUrlReferral();
    ensureHeaderButton();
    syncMyCoinsFromDb();

    setTimeout(ensureHeaderButton, 300);
    setTimeout(ensureHeaderButton, 1000);
    setTimeout(ensureHeaderButton, 2200);

    ["touchstart", "click", "keydown", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, markActive, { passive: true });
    });

    if (!timerHandle) {
      timerHandle = setInterval(tick, 1000);
    }
    setInterval(syncMyCoinsFromDb, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
