/* Focus Board - Admin Gmail Lock (Google Sign-In + PIN) & 👑 Admin Badge + Secure Write Token v3 */
(function () {
  var ALLOWED_ADMINS = [
    "bawanroy200902@gmail.com"
  ];

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDzUjrQzaouUa19ifGqB6xOHjFbilNa5YA",
    authDomain: "class-12th-quiz-8a614.firebaseapp.com",
    databaseURL: "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com",
    projectId: "class-12th-quiz-8a614",
    storageBucket: "class-12th-quiz-8a614.firebasestorage.app",
    messagingSenderId: "613035040261",
    appId: "1:613035040261:web:96beb2961d70c1f922866c",
    measurementId: "G-1Y6J8LLZM2"
  };

  var ADMIN_BADGE_KEY = "focusBoardIsAdmin";
  var PENDING_OPEN_KEY = "focusBoardAdminPendingOpen";
  var SDK_VER = "10.14.1";
  var authInstance = null;
  var sdkPromise = null;
  var currentAdminEmail = "";
  var tapCnt = 0;
  var tapTmr = null;

  function isAllowedEmail(email) {
    if (!email) return false;
    var norm = String(email).trim().toLowerCase();
    return ALLOWED_ADMINS.indexOf(norm) !== -1;
  }

  /* ---------- STYLES ---------- */
  function ensureStyles() {
    if (document.getElementById("adminAuthStyles")) return;
    var st = document.createElement("style");
    st.id = "adminAuthStyles";
    st.textContent = `
      .adm-auth-overlay {
        position: fixed; inset: 0; z-index: 10050;
        background: rgba(2, 6, 23, 0.78); backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
      }
      .adm-auth-box {
        width: 100%; max-width: 340px; border-radius: 18px; padding: 20px 18px;
        background: linear-gradient(180deg, #111827 0%, #0f172a 100%);
        border: 1px solid rgba(148, 163, 184, 0.22);
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.6); text-align: center;
      }
      .adm-auth-title { margin: 0 0 6px; font-size: 16.5px; font-weight: 700; color: #f8fafc; }
      .adm-auth-sub { margin: 0 0 14px; font-size: 12.5px; line-height: 1.5; color: #94a3b8; }
      .adm-google-btn {
        width: 100%; padding: 11px 14px; border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: #ffffff; color: #0f172a;
        font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 9px;
      }
      .adm-google-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      .adm-cancel-btn {
        width: 100%; margin-top: 9px; padding: 9px; border-radius: 11px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: transparent; color: #cbd5e1; font-size: 12.5px; font-weight: 600; cursor: pointer;
      }
      .adm-auth-msg { margin: 10px 0 0; font-size: 12px; line-height: 1.45; min-height: 16px; }
      .fb-admin-badge {
        display: inline-flex; align-items: center; gap: 3px;
        margin-left: 6px; padding: 1.5px 7px; border-radius: 999px;
        background: linear-gradient(135deg, #f59e0b, #fbbf24);
        color: #1c1917; font-size: 10px; font-weight: 800; letter-spacing: 0.3px;
        vertical-align: middle; box-shadow: 0 2px 8px rgba(245, 158, 11, 0.45);
      }
      .adm-logout-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; margin-bottom: 12px; border-radius: 12px;
        background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.3);
        font-size: 11.5px; color: #a7f3d0;
      }
      .adm-logout-btn {
        padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(248, 113, 113, 0.45);
        background: rgba(239, 68, 68, 0.16); color: #fecaca;
        font-size: 11px; font-weight: 700; cursor: pointer; flex-shrink: 0;
      }
    `;
    document.head.appendChild(st);
  }

  /* ---------- LAZY LOAD FIREBASE AUTH SDK ---------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("SDK load failed")); };
      document.head.appendChild(s);
    });
  }

  function ensureFirebaseAuth() {
    if (authInstance) return Promise.resolve(authInstance);
    if (sdkPromise) return sdkPromise;
    sdkPromise = Promise.resolve()
      .then(function () {
        if (window.firebase && window.firebase.apps) return;
        return loadScript("https://www.gstatic.com/firebasejs/" + SDK_VER + "/firebase-app-compat.js");
      })
      .then(function () {
        if (window.firebase && window.firebase.auth) return;
        return loadScript("https://www.gstatic.com/firebasejs/" + SDK_VER + "/firebase-auth-compat.js");
      })
      .then(function () {
        if (!window.firebase.apps.length) {
          window.firebase.initializeApp(FIREBASE_CONFIG);
        }
        authInstance = window.firebase.auth();
        authInstance.onAuthStateChanged(function (user) {
          if (user && isAllowedEmail(user.email)) {
            currentAdminEmail = String(user.email).toLowerCase();
            try { localStorage.setItem(ADMIN_BADGE_KEY, "1"); } catch (e) {}
            applyAdminBadge();
            updateAdminHeaderBar();
          } else {
            currentAdminEmail = "";
            try { localStorage.removeItem(ADMIN_BADGE_KEY); } catch (e) {}
            removeAdminBadge();
            updateAdminHeaderBar();
          }
        });
        return authInstance;
      })
      .catch(function (err) {
        sdkPromise = null;
        throw err;
      });
    return sdkPromise;
  }

  /* ---------- 👑 ADMIN BADGE ---------- */
  function applyAdminBadge() {
    var el = document.getElementById("profileDisplay");
    if (!el) return;
    if (el.parentNode && !el.parentNode.querySelector(".fb-admin-badge")) {
      var badge = document.createElement("span");
      badge.className = "fb-admin-badge";
      badge.textContent = "👑 ADMIN";
      el.insertAdjacentElement("afterend", badge);
    }
  }

  function removeAdminBadge() {
    var badges = document.querySelectorAll(".fb-admin-badge");
    badges.forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); });
  }

  function updateAdminHeaderBar() {
    var adminSc = document.getElementById("adminScreen");
    if (!adminSc) return;
    var existing = document.getElementById("admAuthStatusBar");
    if (!currentAdminEmail) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "admAuthStatusBar";
      existing.className = "adm-logout-bar";
      var h2 = adminSc.querySelector("h2");
      if (h2 && h2.parentNode) h2.insertAdjacentElement("afterend", existing);
      else adminSc.insertBefore(existing, adminSc.firstChild);
    }
    existing.innerHTML =
      '<span>✓ Verified: <strong>' + currentAdminEmail + '</strong></span>' +
      '<button type="button" class="adm-logout-btn" onclick="adminSignOut()">Logout</button>';
  }

  window.adminSignOut = async function () {
    try {
      var auth = await ensureFirebaseAuth();
      await auth.signOut();
    } catch (e) {}
    currentAdminEmail = "";
    try { localStorage.removeItem(ADMIN_BADGE_KEY); } catch (e) {}
    removeAdminBadge();
    updateAdminHeaderBar();
    if (typeof window.goHome === "function") window.goHome();
  };

  /* ---------- VERIFICATION MODAL ---------- */
  function closeAuthModal() {
    var ov = document.getElementById("admAuthOverlay");
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function openAuthModal() {
    ensureStyles();
    closeAuthModal();

    var ov = document.createElement("div");
    ov.id = "admAuthOverlay";
    ov.className = "adm-auth-overlay";
    ov.innerHTML =
      '<div class="adm-auth-box">' +
      '  <h3 class="adm-auth-title">🔐 Admin Verification</h3>' +
      '  <p class="adm-auth-sub">Admin Panel खोलने के लिए अपनी अधिकृत Gmail आईडी से साइन-इन करें।</p>' +
      '  <button type="button" id="admGoogleBtn" class="adm-google-btn">' +
      '    <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.4 5.8c4.3-4 7.1-9.9 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.3 0 11.7-2.1 15.6-5.7l-7.4-5.8c-2.1 1.4-4.8 2.3-8.2 2.3-6.3 0-11.6-4-13.5-9.6l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>' +
      '    <span>Continue with Google</span>' +
      '  </button>' +
      '  <button type="button" id="admCancelBtn" class="adm-cancel-btn">रद्द करें</button>' +
      '  <p id="admAuthMsg" class="adm-auth-msg"></p>' +
      '</div>';

    document.body.appendChild(ov);

    var btn = document.getElementById("admGoogleBtn");
    var cancel = document.getElementById("admCancelBtn");
    var msg = document.getElementById("admAuthMsg");

    cancel.onclick = closeAuthModal;

    btn.onclick = async function () {
      btn.disabled = true;
      msg.style.color = "#94a3b8";
      msg.textContent = "Google लॉगिन खुल रहा है...";
      try {
        var auth = await ensureFirebaseAuth();
        var provider = new window.firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        var cred = await auth.signInWithPopup(provider);
        var email = cred && cred.user ? cred.user.email : "";
        if (!isAllowedEmail(email)) {
          await auth.signOut();
          msg.style.color = "#f87171";
          msg.textContent = "Access Denied: यह Gmail अधिकृत Admin नहीं है।";
          btn.disabled = false;
          return;
        }
        currentAdminEmail = String(email).toLowerCase();
        try { localStorage.setItem(ADMIN_BADGE_KEY, "1"); } catch (e) {}
        applyAdminBadge();
        closeAuthModal();
        promptPinAndOpen();
      } catch (err) {
        var code = err && err.code ? err.code : "";
        if (code === "auth/popup-blocked") {
          msg.style.color = "#fbbf24";
          msg.textContent = "Popup ब्लॉक हुआ, redirect से खुल रहा है...";
          try {
            var a2 = await ensureFirebaseAuth();
            var p2 = new window.firebase.auth.GoogleAuthProvider();
            p2.setCustomParameters({ prompt: "select_account" });
            try { sessionStorage.setItem(PENDING_OPEN_KEY, "1"); } catch (e2) {}
            await a2.signInWithRedirect(p2);
            return;
          } catch (e3) {}
        }
        msg.style.color = "#f87171";
        msg.textContent = "लॉगिन पूरा नहीं हुआ। कृपया दोबारा प्रयास करें।";
        btn.disabled = false;
      }
    };
  }

  async function promptPinAndOpen() {
    var activePin = (typeof ADMIN_PIN !== "undefined") ? ADMIN_PIN : "Arts@2026";
    var entered = (typeof window.fbAskAdminPin === "function")
      ? await window.fbAskAdminPin("Verified Admin (" + currentAdminEmail + ")")
      : window.prompt("Verified Admin (" + currentAdminEmail + ")\nAdmin PIN डालें:");
    if (entered === activePin) {
      updateAdminHeaderBar();
      if (typeof window.openAdmin === "function") window.openAdmin();
    } else if (entered !== null) {
      window.alert("Galat PIN!");
    }
  }

  /* ---------- OVERRIDE 5-TAP SECRET TRIGGER ---------- */
  window.secretTap = function () {
    tapCnt++;
    clearTimeout(tapTmr);
    tapTmr = setTimeout(function () { tapCnt = 0; }, 2000);

    if (tapCnt >= 5) {
      tapCnt = 0;
      if (currentAdminEmail && isAllowedEmail(currentAdminEmail)) {
        promptPinAndOpen();
      } else {
        openAuthModal();
      }
    }
  };

  /* ---------- AUTO-ATTACH ADMIN ID TOKEN TO PROTECTED RTDB WRITES ---------- */
  function installAuthFetchInterceptor() {
    if (window.__fbAdminFetchPatched || typeof window.fetch !== "function") return;
    window.__fbAdminFetchPatched = true;
    var origFetch = window.fetch.bind(window);
    var protectedBase = FIREBASE_CONFIG.databaseURL.replace(/\/+$/, "");

    window.fetch = function (input, init) {
      try {
        var rawUrl = (typeof input === "string") ? input : (input && input.url ? input.url : "");
        var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
        var isWrite = (method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE");
        var isProtectedWrite = isWrite && (
          rawUrl.indexOf(protectedBase + "/questions") === 0 ||
          rawUrl.indexOf(protectedBase + "/notes") === 0 ||
          rawUrl.indexOf(protectedBase + "/xp_season") === 0
        );
        var isAiUsageAdminOp =
          rawUrl.indexOf(protectedBase + "/ai_usage") === 0 &&
          (method === "GET" || method === "DELETE" || method === "PUT" || method === "PATCH");

        if ((isProtectedWrite || isAiUsageAdminOp) && rawUrl.indexOf("auth=") === -1) {
          return ensureFirebaseAuth()
            .then(function (auth) {
              var u = auth && auth.currentUser;
              if (!u || !isAllowedEmail(u.email)) return null;
              return u.getIdToken();
            })
            .then(function (token) {
              if (!token) return origFetch(input, init);
              var sep = rawUrl.indexOf("?") === -1 ? "?" : "&";
              var authedUrl = rawUrl + sep + "auth=" + encodeURIComponent(token);
              if (typeof input === "string") return origFetch(authedUrl, init);
              return origFetch(authedUrl, init);
            })
            .catch(function () { return origFetch(input, init); });
        }
      } catch (e) {}
      return origFetch(input, init);
    };
  }

  /* ---------- INIT ON PAGE LOAD ---------- */
  function init() {
    ensureStyles();
    installAuthFetchInterceptor();
    try {
      if (localStorage.getItem(ADMIN_BADGE_KEY) === "1") applyAdminBadge();
    } catch (e) {}

    // Silently check existing Firebase session + handle mobile redirect return
    ensureFirebaseAuth()
      .then(function (auth) {
        return auth.getRedirectResult().catch(function () { return null; });
      })
      .then(function (res) {
        var wasPending = false;
        try {
          wasPending = sessionStorage.getItem(PENDING_OPEN_KEY) === "1";
          sessionStorage.removeItem(PENDING_OPEN_KEY);
        } catch (e) {}
        if (wasPending && res && res.user) {
          if (isAllowedEmail(res.user.email)) {
            currentAdminEmail = String(res.user.email).toLowerCase();
            applyAdminBadge();
            promptPinAndOpen();
          } else {
            ensureFirebaseAuth().then(function (a) { a.signOut(); });
            window.alert("Access Denied: यह Gmail अधिकृत Admin नहीं है।");
          }
        }
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
