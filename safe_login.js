/* Focus Board — Privacy-First Login (safe_login.js v8)
 * - ONE-TIME forced reset (fb_safe_reset_v3) on every student's phone:
 *   wipes old ph_/em_ accounts, old XP, old stats & old profile, and opens the fresh Login screen at 0 XP
 * - ZERO Mobile Number, ZERO Gmail required or saved
 * - Unique Login Name (Username) + SHA-256 hashed Password (never stored in plain text)
 * - Same Login Name restores full XP, class & quiz stats; new Login Name creates a separate account at 0 XP
 * - Display Profile Name & Class can still be changed anytime inside the 3-line Side Drawer
 * - Strips contact & plain password from ALL outgoing /users/*.json writes
 * - Blocks legacy ph_/em_ keys from ever being written back to /users/ or /xp_leaderboard/
 */
(function () {
  "use strict";

  var FORCE_RESET_VER = "fb_safe_reset_v3";
  var STUDENT_LOGGED_OUT_KEY = "fb_student_logged_out_v1";

  function isLegacyKey(k) {
    var s = String(k || "").trim().toLowerCase();
    return s.indexOf("ph_") === 0 || s.indexOf("em_") === 0;
  }

  function wipeLocalAccountData() {
    var keysToWipe = [
      "studentXP",
      "studentStats",
      "studentProfile",
      "focusBoardUserKey",
      "focusBoardStudentId",
      "focusBoardPass",
      "focusBoardPassHash",
      "focusBoardLoginName",
      "fb_account_fbid_v1",
      "fb_permanent_id_v1"
    ];
    for (var i = 0; i < keysToWipe.length; i++) {
      try { localStorage.removeItem(keysToWipe[i]); } catch (e) {}
    }
    try { localStorage.setItem("studentXP", "0"); } catch (e) {}
  }

  function runOneTimeSafeReset() {
    try {
      var curVer = localStorage.getItem("fbSafeResetVer");
      var savedKey = localStorage.getItem("focusBoardUserKey") || localStorage.getItem("focusBoardStudentId") || "";
      if (curVer !== FORCE_RESET_VER || isLegacyKey(savedKey)) {
        wipeLocalAccountData();
        localStorage.setItem("fbSafeResetVer", FORCE_RESET_VER);
        return true;
      }
    } catch (e) {}
    return false;
  }

  var didForceReset = runOneTimeSafeReset();

  function makeLoginKey(rawName) {
    var s = String(rawName || "").trim().toLowerCase();
    // Keep letters (English/Devanagari), digits, underscore, hyphen
    s = s.replace(/\s+/g, "_").replace(/[^a-z0-9_\-\u0900-\u097f]/g, "");
    if (s.length < 2) return "";
    return "u_" + s.slice(0, 32);
  }

  async function sha256Hex(text) {
    var str = String(text || "");
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      var buf = new TextEncoder().encode("fb_salt_v1:" + str);
      var hashBuf = await window.crypto.subtle.digest("SHA-256", buf);
      var arr = Array.prototype.slice.call(new Uint8Array(hashBuf));
      return arr.map(function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    }
    // Simple non-plain fallback hash if SubtleCrypto is unavailable
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fnv_" + (h >>> 0).toString(16);
  }

  function getSavedXP() {
    try {
      var v = localStorage.getItem("studentXP");
      return v !== null ? Math.max(0, parseInt(v, 10) || 0) : 0;
    } catch (e) {
      return 0;
    }
  }

  function getSavedPassHash() {
    try {
      return localStorage.getItem("focusBoardPassHash") || "";
    } catch (e) {
      return "";
    }
  }

  function getLevelLabel(xp) {
    if (xp >= 1000) return "👑 Board Legend";
    if (xp >= 600) return "🏆 Topper";
    if (xp >= 300) return "🔥 Scholar";
    if (xp >= 100) return "📖 Learner";
    return "🌱 Beginner";
  }
  function makeUniqueFbId(clsVal) {
    var clsCode = String(clsVal || "").indexOf("10") !== -1 ? "10" : "12A";
    var numPart = "";
    try {
      var savedCode = localStorage.getItem("fb_permanent_id_v1") || "";
      if (/^\d{6}$/.test(savedCode)) {
        numPart = savedCode;
      } else {
        var randVal = 0;
        if (window.crypto && window.crypto.getRandomValues) {
          var arr = new Uint32Array(1);
          window.crypto.getRandomValues(arr);
          randVal = arr[0];
        } else {
          randVal = Math.floor(Math.random() * 4294967295) ^ Date.now();
        }
        var mixed = (randVal ^ Date.now() ^ Math.floor(Math.random() * 999999)) >>> 0;
        numPart = String((mixed % 900000) + 100000);
      }
    } catch (e) {
      numPart = String((Math.floor(Math.random() * 900000)) + 100000);
    }
    return "FB-" + clsCode + "-" + numPart.slice(0, 3) + "-" + numPart.slice(3);
  }

  function persistAccountFbId(fbId) {
    if (!fbId) return;
    try {
      localStorage.setItem("fb_account_fbid_v1", fbId);
      var digits = String(fbId).replace(/[^0-9]/g, "");
      if (digits.length >= 6) {
        localStorage.setItem("fb_permanent_id_v1", digits.slice(-6));
      }
    } catch (e) {}
  }


  /* ---------- PRIVACY & RESET GUARD ---------- */
  var _origFetch = window.fetch;
  if (typeof _origFetch === "function") {
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url ? input.url : "");
        var method = (init && init.method ? String(init.method) : "GET").toUpperCase();

        // Block legacy ph_/em_ records from ever being written back to Firebase
        if (method === "PUT" && (url.indexOf("/users/") !== -1 || url.indexOf("/xp_leaderboard/") !== -1)) {
          if (url.indexOf("/users/ph_") !== -1 || url.indexOf("/users/em_") !== -1 ||
              url.indexOf("/xp_leaderboard/ph_") !== -1 || url.indexOf("/xp_leaderboard/em_") !== -1) {
            return Promise.resolve(new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }));
          }
          // Block leaderboard sync until student has logged in with a valid u_ key
          var activeKey = "";
          try { activeKey = localStorage.getItem("focusBoardUserKey") || ""; } catch (e) {}
          if (url.indexOf("/xp_leaderboard/") !== -1 && (!activeKey || activeKey.indexOf("u_") !== 0)) {
            return Promise.resolve(new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }));
          }
        }

        if (method === "PUT" && url.indexOf("/users/") !== -1 && init && typeof init.body === "string") {
          var body = JSON.parse(init.body);
          if (body && typeof body === "object") {
            delete body.contact;
            delete body.password;
            var savedHash = getSavedPassHash();
            if (savedHash && !body.passHash) body.passHash = savedHash;
            var savedFbId = "";
            try { savedFbId = localStorage.getItem("fb_account_fbid_v1") || ""; } catch (e) {}
            if (savedFbId && !body.fbId) body.fbId = savedFbId;
            init = Object.assign({}, init, { body: JSON.stringify(body) });
          }
        }
      } catch (e) {}
      return _origFetch.call(this, input, init);
    };
  }

  /* ---------- PRIVACY-FIRST LOGIN MODAL ---------- */
  function buildSafeLoginModal(showResetNotice) {
    var modal = document.getElementById("fbLoginModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "fbLoginModal";
      modal.className = "fb-login-backdrop hidden";
      document.body.appendChild(modal);
    }

    var savedCls = "12th Arts";
    try {
      var p = JSON.parse(localStorage.getItem("studentProfile"));
      if (p && String(p.cls || "").indexOf("10") !== -1) savedCls = "10th";
    } catch (e) {}

    var savedLogin = "";
    try {
      savedLogin = localStorage.getItem("focusBoardLoginName") || "";
    } catch (e) {}

    var noticeHtml = showResetNotice
      ? '<div style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.45);border-radius:10px;padding:8px 10px;margin-bottom:10px;font-size:12px;color:#e0f2fe;line-height:1.4;">🔄 <strong>नया सुरक्षित अपडेट!</strong> सभी छात्रों का पुराना लॉगिन व पुराना XP रीसेट कर दिया गया है। कृपया अपना नया <strong>Login Name</strong> और <strong>Password</strong> बनाकर <strong>0 XP</strong> से शुरू करें।</div>'
      : "";

    modal.innerHTML =
      '<div class="fb-login-card">' +
      "<h2>🎓 Focus Board Login</h2>" +
      noticeHtml +
      "<p>कोई Mobile Number या Gmail नहीं चाहिए! बस अपना एक <strong>Login Name</strong> और <strong>Password</strong> डालें — वही Login Name दोबारा डालने पर पूरा डेटा वापस आ जाएगा।</p>" +
      '<input type="text" id="safeLoginUserInput" value="' + savedLogin.replace(/"/g, "&quot;") + '" placeholder="Login Name / Username (उदा: rohit123)" autocomplete="username" />' +
      '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">' +
      '<input type="password" id="safeLoginPassInput" placeholder="Password (सुरक्षित encrypted सेव होगा)" style="margin:0;flex:1;" autocomplete="current-password" />' +
      '<button type="button" onclick="if(window.togglePassVis)togglePassVis(\'safeLoginPassInput\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
      "</div>" +
      '<input type="text" id="safeLoginDisplayName" placeholder="Profile Name (नए अकाउंट के लिए — बाद में बदल सकते हैं)" />' +
      '<select id="safeLoginClassSelect" class="fb-cls-select" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.85);color:#f8fafc;font-size:14px;font-weight:600;margin-bottom:10px;">' +
      '<option value="12th Arts"' + (savedCls === "12th Arts" ? " selected" : "") + '>Class 12th Arts (Bihar Board)</option>' +
      '<option value="10th"' + (savedCls === "10th" ? " selected" : "") + '>Class 10th (Bihar Board)</option>' +
      "</select>" +
      '<input type="text" id="safeLoginInviteId" placeholder="दोस्त का FB ID (Optional — दोनों को +10 XP व 🔥 Monster Badge)" style="width:100%;padding:10px 12px;border-radius:10px;border:1px dashed rgba(250,204,21,0.55);background:rgba(15,23,42,0.85);color:#fef08a;font-size:12.5px;font-weight:700;margin-bottom:8px;box-sizing:border-box;" />' +
      '<input type="text" id="safeLoginRefCode" value="' + (function(){try{var p=new URLSearchParams(window.location.search||"").get("ref")||localStorage.getItem("fb_pending_ref_v1")||"";return String(p).replace(/"/g,"&quot;");}catch(e){return "";}})() + '" placeholder="Referral Code (Optional — 10 मिनट क्विज़ पर +10 Gold Coins)" style="width:100%;padding:10px 12px;border-radius:10px;border:1px dashed rgba(245,158,11,0.65);background:rgba(15,23,42,0.85);color:#fde68a;font-size:12.5px;font-weight:700;margin-bottom:10px;box-sizing:border-box;" />' +
      '<button id="safeLoginSubmitBtn" class="primary-btn" onclick="submitSafeLogin()">Login / शुरू करें →</button>' +
      '<button type="button" onclick="toggleSafeForgot(true)" style="width:100%;margin-top:8px;padding:8px 10px;border-radius:10px;border:1px solid rgba(56,189,248,0.35);background:rgba(15,23,42,0.55);color:#7dd3fc;font-size:12.5px;font-weight:700;cursor:pointer;">❓ Password भूल गए? नया Password बनाएँ</button>' +
      '<p id="safeLoginMsg" class="fb-login-msg"></p>' +
      '<div id="safeForgotBox" style="display:none;margin-top:10px;padding-top:10px;border-top:1px dashed rgba(148,163,184,0.35);">' +
      '<div style="font-size:14px;font-weight:800;color:#fde68a;margin-bottom:6px;">🔐 Password Reset करें</div>' +
      '<p style="font-size:11.5px;color:#cbd5e1;margin:0 0 8px 0;line-height:1.35;">अपना <strong>Login User ID</strong> और <strong>स्थायी FB ID</strong> (Student ID Card पर लिखा कोड) डालें। सही मिलने पर तुरंत नया Password बन जाएगा।</p>' +
      '<input type="text" id="safeForgotUser" placeholder="Login User ID (उदा: focusboard12)" autocomplete="username" />' +
      '<input type="text" id="safeForgotFbId" placeholder="स्थायी FB ID (उदा: FB-123456 या 123456)" />' +
      '<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;">' +
      '<input type="password" id="safeForgotNewPass" placeholder="नया Password (कम से कम 3 अक्षर)" style="margin:0;flex:1;" autocomplete="new-password" />' +
      '<button type="button" onclick="if(window.togglePassVis)togglePassVis(\'safeForgotNewPass\')" style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.3);color:#f8fafc;height:42px;padding:0 12px;border-radius:10px;cursor:pointer;">👁️</button>' +
      '</div>' +
      '<input type="password" id="safeForgotConfirmPass" placeholder="नया Password दोबारा लिखें" autocomplete="new-password" />' +
      '<button id="safeForgotSubmitBtn" class="primary-btn" style="background:linear-gradient(135deg,#f59e0b,#d97706);" onclick="submitSafeForgotReset()">Password बदलें व Login करें →</button>' +
      '<button type="button" onclick="toggleSafeForgot(false)" style="width:100%;margin-top:8px;padding:7px;border-radius:10px;border:none;background:transparent;color:#94a3b8;font-size:12px;font-weight:700;cursor:pointer;">← वापस Login पर जाएँ</button>' +
      '<p id="safeForgotMsg" class="fb-login-msg"></p>' +
      '<p style="font-size:10.5px;color:#94a3b8;margin-top:4px;line-height:1.3;">💡 अगर FB ID भी याद न हो, तो Admin से संपर्क करें।</p>' +
      '</div>' +
      '<p style="font-size:11px;color:#94a3b8;margin-top:8px;line-height:1.35;">🔒 आपका पासवर्ड SHA-256 से सुरक्षित (hashed) सेव होता है — कोई भी मोबाइल नंबर या ईमेल स्टोर नहीं किया जाता।</p>' +
      "</div>";

    return modal;
  }

  function applySafeProfile(displayName, cls, loginName) {
    var cleanCls = String(cls || "").indexOf("10") !== -1 ? "10th" : "12th Arts";
    try {
      localStorage.setItem("studentProfile", JSON.stringify({
        name: displayName,
        cls: cleanCls,
        contact: ""
      }));
      if (loginName) localStorage.setItem("focusBoardLoginName", loginName);
    } catch (e) {}

    var disp = document.getElementById("profileDisplay");
    if (disp) disp.textContent = displayName + " (" + cleanCls + ")";
    if (typeof window.fbRefreshClassUI === "function") window.fbRefreshClassUI();
    var xpBadge = document.getElementById("homeXpBadge");
    if (xpBadge) xpBadge.textContent = "⚡ " + getSavedXP() + " XP 🏆";
  }

  async function saveSafeUserRecord(userKey, payload) {
    if (typeof dbURL === "undefined") return;
    try {
      await _origFetch(dbURL + "/users/" + encodeURIComponent(userKey) + ".json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await _origFetch(dbURL + "/xp_leaderboard/" + encodeURIComponent(userKey) + ".json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userKey,
          name: payload.name,
          cls: payload.cls,
          xp: payload.xp,
          level: payload.level,
          updatedAt: payload.updatedAt
        })
      });
    } catch (e) {}
  }

  window.openLoginModal = function (showNotice) {
    var modal = buildSafeLoginModal(Boolean(showNotice));
    var msg = document.getElementById("safeLoginMsg");
    if (msg) msg.textContent = "";
    modal.classList.remove("hidden");
  };


  async function resolveBestXp(userKey, fbId, userXp) {
    var best = Math.max(0, parseInt(userXp, 10) || 0);
    if (typeof dbURL === "undefined") return best;
    var tasks = [];
    if (fbId) {
      tasks.push(
        _origFetch(dbURL + "/student_ids/" + encodeURIComponent(fbId) + "/xp.json")
          .then(function (r) { return r && r.ok ? r.json() : 0; })
          .catch(function () { return 0; })
      );
    } else {
      tasks.push(Promise.resolve(0));
    }
    if (userKey) {
      tasks.push(
        _origFetch(dbURL + "/xp_leaderboard/" + encodeURIComponent(userKey) + "/xp.json")
          .then(function (r) { return r && r.ok ? r.json() : 0; })
          .catch(function () { return 0; })
      );
    } else {
      tasks.push(Promise.resolve(0));
    }
    try {
      var res = await Promise.all(tasks);
      var fbXp = Math.max(0, parseInt(res[0], 10) || 0);
      var lbXp = Math.max(0, parseInt(res[1], 10) || 0);
      best = Math.max(best, fbXp, lbXp);
    } catch (e) {}
    return best;
  }

  window.submitSafeLogin = async function () {
    var uInp = document.getElementById("safeLoginUserInput");
    var pInp = document.getElementById("safeLoginPassInput");
    var dInp = document.getElementById("safeLoginDisplayName");
    var cSel = document.getElementById("safeLoginClassSelect");
    var msg = document.getElementById("safeLoginMsg");
    var btn = document.getElementById("safeLoginSubmitBtn");

    var rawLogin = uInp ? uInp.value.trim() : "";
    var rawPass = pInp ? pInp.value : "";
    var userKey = makeLoginKey(rawLogin);

    if (!userKey) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "कम से कम 2 अक्षर का Login Name लिखें!"; }
      return;
    }
    if (!rawPass || rawPass.length < 3) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "कम से कम 3 अक्षर का Password डालें!"; }
      return;
    }

    if (btn) btn.disabled = true;
    if (msg) { msg.style.color = "#38bdf8"; msg.textContent = "⏳ अकाउंट चेक हो रहा है..."; }

    var passHash = await sha256Hex(rawPass);
    var remote = null;
    try {
      var res = await _origFetch(dbURL + "/users/" + encodeURIComponent(userKey) + ".json");
      remote = await res.json();
    } catch (e) {}

    // Existing account found
    if (remote && remote.name) {
      var hashOk = false;
      if (remote.passHash) {
        hashOk = remote.passHash === passHash;
      } else if (remote.password) {
        hashOk = remote.password === rawPass;
      } else {
        hashOk = true;
      }

      if (!hashOk) {
        if (btn) btn.disabled = false;
        if (msg) { msg.style.color = "#f87171"; msg.textContent = "❌ Password गलत है! सही Password डालें।"; }
        return;
      }

      var clsVal = remote.cls || (cSel ? cSel.value : "12th Arts");
      var acctFbId = remote.fbId ? String(remote.fbId).trim().toUpperCase() : makeUniqueFbId(clsVal);
      var restoredXP = await resolveBestXp(userKey, acctFbId, remote.xp);
      var stats = remote.stats || { correct: 0, wrong: 0, skipped: 0 };
      try {
        localStorage.setItem("focusBoardUserKey", userKey);
        try { localStorage.removeItem(STUDENT_LOGGED_OUT_KEY); } catch (e) {}
        localStorage.setItem("focusBoardStudentId", userKey);
        localStorage.setItem("focusBoardPassHash", passHash);
        localStorage.removeItem("focusBoardPass");
        localStorage.setItem("studentXP", String(restoredXP));
        if (typeof saveStats === "function") saveStats(stats);
      } catch (e) {}
      persistAccountFbId(acctFbId);
      if (remote.badge) {
        try { localStorage.setItem("fb_my_badge_v1", String(remote.badge)); } catch (e) {}
      }
      applySafeProfile(remote.name, clsVal, rawLogin);

      await saveSafeUserRecord(userKey, {
        id: userKey,
        fbId: acctFbId,
        loginName: rawLogin.toLowerCase(),
        passHash: passHash,
        name: remote.name,
        cls: String(clsVal).indexOf("10") !== -1 ? "10th" : "12th Arts",
        xp: restoredXP,
        level: getLevelLabel(restoredXP),
        stats: stats,
        badge: remote.badge || "",
        updatedAt: Date.now()
      });
      if (typeof window.fbSyncStudentCard === "function") {
        try { window.fbSyncStudentCard(); } catch (e) {}
      }

      if (btn) btn.disabled = false;
      var m1 = document.getElementById("fbLoginModal");
      if (m1) m1.classList.add("hidden");
      if (typeof window.openHome === "function") window.openHome();
      alert("वापसी पर स्वागत है, " + remote.name + "! आपका ⚡ " + restoredXP + " XP और पूरा डेटा वापस आ गया।");
      return;
    }

    // New account creation — 0 XP default, or +10 XP & 🔥 Monster Badge with valid friend FB ID
    var displayName = dInp && dInp.value.trim() ? dInp.value.trim() : rawLogin;
    var chosenCls = cSel ? cSel.value : "12th Arts";
    var iInp = document.getElementById("safeLoginInviteId");
    var rawInvite = iInp ? iInp.value.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, "") : "";
    var xpNow = 0;
    var myStats = { correct: 0, wrong: 0, skipped: 0 };
    var inviteResultNote = "";

    if (rawInvite) {
      var alreadyUsed = false;
      try { alreadyUsed = localStorage.getItem("fb_invite_used_v1") === "1"; } catch (e) {}
      if (!alreadyUsed && typeof dbURL !== "undefined") {
        if (msg) { msg.style.color = "#fde047"; msg.textContent = "🎁 दोस्त का FB ID जाँचा जा रहा है..."; }
        try {
          var fData = await _origFetch(dbURL + "/student_ids/" + encodeURIComponent(rawInvite) + ".json").then(function (r) { return r.json(); });
          if (fData && fData.fbId) {
            xpNow = 10;
            try {
              localStorage.setItem("fb_invite_used_v1", "1");
              localStorage.setItem("fb_my_badge_v1", "🔥 Monster Badge");
            } catch (e) {}
            await _origFetch(dbURL + "/student_ids/" + encodeURIComponent(rawInvite) + ".json", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                xp: (parseInt(fData.xp || 0, 10) || 0) + 10,
                invites: (parseInt(fData.invites || 0, 10) || 0) + 1,
                badge: "🔥 Monster Badge",
                inviteBonusApplied: true
              })
            });
            inviteResultNote = "\n🎁 Invite सफल! आपको और " + (fData.name || "दोस्त") + " दोनों को +10 Bonus XP और 🔥 Monster Badge मिला!";
          } else {
            inviteResultNote = "\n⚠️ डाला गया FB ID (" + rawInvite + ") नहीं मिला, इसलिए अकाउंट 0 XP से बना।";
          }
        } catch (e) {
          inviteResultNote = "\n⚠️ Invite जांचते समय नेटवर्क समस्या आई।";
        }
      }
    }

    try {
      localStorage.setItem("focusBoardUserKey", userKey);
        try { localStorage.removeItem(STUDENT_LOGGED_OUT_KEY); } catch (e) {}
      localStorage.setItem("focusBoardStudentId", userKey);
      localStorage.setItem("focusBoardPassHash", passHash);
      localStorage.removeItem("focusBoardPass");
      localStorage.setItem("studentXP", String(xpNow));
      if (typeof saveStats === "function") saveStats(myStats);
    } catch (e) {}

    var newAcctFbId = makeUniqueFbId(chosenCls);
    persistAccountFbId(newAcctFbId);
    try {
      var refEl = document.getElementById("safeLoginRefCode");
      var rawRef = refEl ? String(refEl.value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "") : "";
      if (/^\d{4,10}$/.test(rawRef)) rawRef = "FB-" + rawRef;
      else if (/^FB\d{4,10}$/.test(rawRef)) rawRef = "FB-" + rawRef.slice(2);
      if (rawRef && rawRef.length >= 5 && rawRef !== String(newAcctFbId).toUpperCase() && localStorage.getItem("fb_ref_reward_sent_v1") !== "1") {
        localStorage.setItem("fb_pending_ref_v1", rawRef);
      }
    } catch (e) {}
    applySafeProfile(displayName, chosenCls, rawLogin);
    await saveSafeUserRecord(userKey, {
      id: userKey,
      fbId: newAcctFbId,
      loginName: rawLogin.toLowerCase(),
      passHash: passHash,
      name: displayName,
      cls: String(chosenCls).indexOf("10") !== -1 ? "10th" : "12th Arts",
      xp: xpNow,
      level: getLevelLabel(xpNow),
      stats: myStats,
      badge: xpNow >= 10 ? "🔥 Monster Badge" : "",
      updatedAt: Date.now()
    });

    if (typeof window.fbSyncStudentCard === "function") {
      try { window.fbSyncStudentCard(); } catch (e) {}
    }

    if (btn) btn.disabled = false;
    var m2 = document.getElementById("fbLoginModal");
    if (m2) m2.classList.add("hidden");
    alert("🎉 नया अकाउंट बन गया (" + xpNow + " XP)! अगली बार यही Login Name (" + rawLogin + ") डालें।" + inviteResultNote);
  };

  function enforceFreshLoginUI() {
    // Always remove any leftover plain password
    try { localStorage.removeItem("focusBoardPass"); } catch (e) {}

    var activeKey = "";
    try { activeKey = localStorage.getItem("focusBoardUserKey") || ""; } catch (e) {}

    var explicitLoggedOut = false;
    try { explicitLoggedOut = localStorage.getItem(STUDENT_LOGGED_OUT_KEY) === "1"; } catch (e) {}
    if (explicitLoggedOut || didForceReset || !activeKey || activeKey.indexOf("u_") !== 0) {
      if (explicitLoggedOut) {
        wipeLocalAccountData();
      }
      var disp = document.getElementById("profileDisplay");
      if (disp) disp.textContent = "Guest Student";
      var xpBadge = document.getElementById("homeXpBadge");
      if (xpBadge) xpBadge.textContent = "⚡ 0 XP 🏆";
      window.openLoginModal(didForceReset);
      return;
    }

    var oldModal = document.getElementById("fbLoginModal");
    if (oldModal && !oldModal.classList.contains("hidden")) {
      buildSafeLoginModal(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enforceFreshLoginUI);
  } else {
    enforceFreshLoginUI();
  }
  window.addEventListener("load", enforceFreshLoginUI);

  function normFbIdForCheck(raw) {
    var s = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!s) return "";
    if (/^\d{4,10}$/.test(s)) return "FB-" + s;
    if (/^FB\d{4,10}$/.test(s)) return "FB-" + s.slice(2);
    return s;
  }

  window.toggleSafeForgot = function (show) {
    var box = document.getElementById("safeForgotBox");
    var loginBtn = document.getElementById("safeLoginSubmitBtn");
    var msg = document.getElementById("safeForgotMsg");
    if (!box) return;
    if (show) {
      box.style.display = "block";
      var curU = document.getElementById("safeLoginUserInput");
      var fU = document.getElementById("safeForgotUser");
      if (fU && curU && curU.value.trim() && !fU.value.trim()) {
        fU.value = curU.value.trim();
      }
      if (loginBtn) loginBtn.style.opacity = "0.55";
      if (msg) msg.textContent = "";
    } else {
      box.style.display = "none";
      if (loginBtn) loginBtn.style.opacity = "1";
    }
  };

  window.submitSafeForgotReset = async function () {
    var uInp = document.getElementById("safeForgotUser");
    var idInp = document.getElementById("safeForgotFbId");
    var p1Inp = document.getElementById("safeForgotNewPass");
    var p2Inp = document.getElementById("safeForgotConfirmPass");
    var msg = document.getElementById("safeForgotMsg");
    var btn = document.getElementById("safeForgotSubmitBtn");

    var rawLogin = uInp ? uInp.value.trim() : "";
    var rawFbId = idInp ? idInp.value.trim() : "";
    var p1 = p1Inp ? p1Inp.value : "";
    var p2 = p2Inp ? p2Inp.value : "";
    var userKey = makeLoginKey(rawLogin);

    if (!userKey) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "कृपया सही Login User ID डालें।"; }
      return;
    }
    var enteredFb = normFbIdForCheck(rawFbId);
    if (!enteredFb || enteredFb.length < 5) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "सुरक्षा के लिए अपना स्थायी FB ID डालें (जैसे FB-123456)।"; }
      return;
    }
    if (!p1 || p1.length < 3) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "नया Password कम से कम 3 अक्षर का रखें।"; }
      return;
    }
    if (p1 !== p2) {
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "दोनों Password एक जैसे नहीं हैं।"; }
      return;
    }

    if (btn) btn.disabled = true;
    if (msg) { msg.style.color = "#38bdf8"; msg.textContent = "⏳ पहचान की जाँच हो रही है..."; }

    try {
      var res = await _origFetch(dbURL + "/users/" + encodeURIComponent(userKey) + ".json");
      var remote = await res.json();
      if (!remote || !remote.name) {
        if (btn) btn.disabled = false;
        if (msg) { msg.style.color = "#f87171"; msg.textContent = "❌ यह Login User ID (" + rawLogin + ") नहीं मिला।"; }
        return;
      }

      var savedFb = normFbIdForCheck(remote.fbId || "");
      var savedDigits = savedFb.replace(/[^0-9]/g, "");
      var enteredDigits = enteredFb.replace(/[^0-9]/g, "");
      var fbMatched = savedFb && (enteredFb === savedFb || (savedDigits.length >= 4 && enteredDigits === savedDigits));

      if (!fbMatched) {
        if (btn) btn.disabled = false;
        if (msg) {
          msg.style.color = "#f87171";
          msg.textContent = savedFb
            ? "❌ स्थायी FB ID इस अकाउंट से मैच नहीं हुआ।"
            : "⚠️ इस पुराने अकाउंट पर FB ID सेव नहीं है। कृपया Admin से संपर्क करें।";
        }
        return;
      }

      var newHash = await sha256Hex(p1);
      await _origFetch(dbURL + "/users/" + encodeURIComponent(userKey) + ".json", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passHash: newHash,
          password: null,
          updatedAt: Date.now()
        })
      });

      // Auto-login with restored profile — preserve HIGHEST XP across User ID, Permanent FB ID & Leaderboard
      var restoredXP = await resolveBestXp(userKey, savedFb, remote.xp);
      var stats = remote.stats || { correct: 0, wrong: 0, skipped: 0 };
      var clsVal = remote.cls || "12th Arts";
      try {
        localStorage.setItem("focusBoardUserKey", userKey);
        try { localStorage.removeItem(STUDENT_LOGGED_OUT_KEY); } catch (e) {}
        localStorage.setItem("focusBoardStudentId", userKey);
        localStorage.setItem("focusBoardPassHash", newHash);
        localStorage.removeItem("focusBoardPass");
        localStorage.setItem("studentXP", String(restoredXP));
        if (typeof saveStats === "function") saveStats(stats);
        if (remote.badge) localStorage.setItem("fb_my_badge_v1", String(remote.badge));
      } catch (e) {}

      persistAccountFbId(savedFb);
      applySafeProfile(remote.name, clsVal, rawLogin);
      await saveSafeUserRecord(userKey, {
        id: userKey,
        fbId: savedFb,
        loginName: rawLogin.toLowerCase(),
        passHash: newHash,
        name: remote.name,
        cls: String(clsVal).indexOf("10") !== -1 ? "10th" : "12th Arts",
        xp: restoredXP,
        level: getLevelLabel(restoredXP),
        stats: stats,
        badge: remote.badge || "",
        updatedAt: Date.now()
      });

      if (msg) {
        msg.style.color = "#4ade80";
        msg.textContent = "✅ Password बदल गया! आपका अकाउंट (" + remote.name + " • " + restoredXP + " XP) वापस आ गया।";
      }
      if (typeof window.fbSyncStudentCard === "function") {
        try { window.fbSyncStudentCard(); } catch (e) {}
      }
      setTimeout(function () {
        var m = document.getElementById("loginModal");
        if (m) m.classList.add("hidden");
        toggleSafeForgot(false);
        if (btn) btn.disabled = false;
      }, 1200);
    } catch (e) {
      if (btn) btn.disabled = false;
      if (msg) { msg.style.color = "#f87171"; msg.textContent = "⚠️ नेटवर्क समस्या! इंटरनेट चेक करके दोबारा प्रयास करें।"; }
    }
  };

  /* ---------- STUDENT LOGOUT CONFIRMATION & PERMANENT GUARD (v9) ---------- */
  window.fbPerformStudentLogout = function () {
    wipeLocalAccountData();
    try {
      localStorage.setItem(STUDENT_LOGGED_OUT_KEY, "1");
    } catch (e) {}
    var disp = document.getElementById("profileDisplay");
    if (disp) disp.textContent = "Guest Student";
    var xpBadge = document.getElementById("homeXpBadge");
    if (xpBadge) xpBadge.textContent = "⚡ 0 XP 🏆";
    if (typeof window.closeSideMenu === "function") window.closeSideMenu();
    if (typeof window.goHome === "function") window.goHome();
    if (typeof window.openLoginModal === "function") window.openLoginModal(false);
  };

  window.fbConfirmStudentLogout = function () {
    var old = document.getElementById("fbStudentLogoutConfirm");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "fbStudentLogoutConfirm";
    ov.style.cssText = "position:fixed;inset:0;z-index:1000000;background:rgba(2,6,23,0.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;";
    ov.onclick = function (e) {
      if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov);
    };
    ov.innerHTML =
      '<div style="width:100%;max-width:340px;background:linear-gradient(180deg,#0f172a,#1e293b);border:1px solid rgba(248,113,113,0.38);border-radius:18px;padding:20px 18px;text-align:center;color:#f8fafc;box-shadow:0 20px 45px rgba(0,0,0,0.55);">' +
        '<div style="font-size:32px;margin-bottom:6px;">🚪</div>' +
        '<h3 style="margin:0 0 6px;font-size:18px;font-weight:800;color:#f8fafc;">लॉग आउट करें?</h3>' +
        '<p style="margin:0 0 16px;font-size:12.5px;color:#cbd5e1;line-height:1.45;">क्या आप सच में अपने अकाउंट से लॉग आउट करना चाहते हैं? आपका XP और सारा डेटा आपके Login Name पर सुरक्षित रहेगा।</p>' +
        '<button type="button" id="fbStuLogoutYes" style="width:100%;border:none;border-radius:12px;padding:12px 14px;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-size:14px;font-weight:800;cursor:pointer;margin-bottom:8px;">हाँ, लॉग आउट करें</button>' +
        '<button type="button" id="fbStuLogoutNo" style="width:100%;border:1px solid rgba(148,163,184,0.35);border-radius:12px;padding:11px 14px;background:transparent;color:#e2e8f0;font-size:13.5px;font-weight:700;cursor:pointer;">रद्द करें</button>' +
      '</div>';
    document.body.appendChild(ov);

    document.getElementById("fbStuLogoutNo").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    document.getElementById("fbStuLogoutYes").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      window.fbPerformStudentLogout();
    };
  };

  function injectStudentLogoutIntoDrawer() {
    var drawer = document.getElementById("sideDrawer");
    if (!drawer || document.getElementById("fbStuLogoutDrawerBtn")) return;
    var items = drawer.querySelectorAll(".drawer-menu-item");
    if (!items.length) return;
    var lastItem = items[items.length - 1];
    var btn = document.createElement("button");
    btn.id = "fbStuLogoutDrawerBtn";
    btn.type = "button";
    btn.className = "drawer-menu-item";
    btn.style.cssText = "color:#fca5a5;border-color:rgba(248,113,113,0.35);background:rgba(239,68,68,0.10);margin-top:6px;";
    btn.innerHTML = '<span>🚪 Logout Account</span><span>→</span>';
    btn.onclick = function () {
      if (typeof window.closeSideMenu === "function") window.closeSideMenu();
      window.fbConfirmStudentLogout();
    };
    if (lastItem && lastItem.parentNode) {
      lastItem.parentNode.insertBefore(btn, lastItem.nextSibling);
    }
  }

  var prevOpenSideMenu = window.openSideMenu;
  if (typeof prevOpenSideMenu === "function") {
    window.openSideMenu = function () {
      var res = prevOpenSideMenu.apply(this, arguments);
      setTimeout(injectStudentLogoutIntoDrawer, 20);
      return res;
    };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(injectStudentLogoutIntoDrawer, 300);
    });
  } else {
    setTimeout(injectStudentLogoutIntoDrawer, 300);
  }

})();
