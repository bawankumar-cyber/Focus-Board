(function () {
  "use strict";

  var ONESIGNAL_APP_ID = "f4f8a036-ba3b-490d-b3a5-0da86499fd3e";
  var WORKER_PUSH_URL = "https://focus-board-ai.bawanroy855102.workers.dev/push-doubt";
  var SW_PATH = "push/onesignal/OneSignalSDKWorker.js";
  var SW_SCOPE = "/Focus-Board/push/onesignal/";

  var sdkLoaded = false;
  var lastPushTs = 0;

  function isConfigured() {
    return (
      typeof ONESIGNAL_APP_ID === "string" &&
      ONESIGNAL_APP_ID.trim() !== "" &&
      ONESIGNAL_APP_ID.indexOf("YOUR_") === -1
    );
  }

  function loadOneSignalSDK() {
    if (sdkLoaded || !isConfigured()) return;
    sdkLoaded = true;

    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.init({
          appId: ONESIGNAL_APP_ID.trim(),
          serviceWorkerPath: SW_PATH,
          serviceWorkerParam: { scope: SW_SCOPE },
          notifyButton: { enable: false }
        });
        updatePushButtons();
      } catch (e) {}
    });

    var s = document.createElement("script");
    s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
    s.defer = true;
    document.head.appendChild(s);
  }

  function getStatusText() {
    if (!isConfigured()) return "सेटअप बाकी (App ID जोड़ें)";
    if (!("Notification" in window)) return "सपोर्ट नहीं है";
    if (Notification.permission === "granted") return "✓ चालू है (ऐप बंद रहने पर भी)";
    if (Notification.permission === "denied") return "ब्लॉक है (Browser Settings से Allow करें)";
    return "चालू करें (ऐप बंद रहने पर भी)";
  }

  function subscribeNow() {
    if (!isConfigured()) {
      alert("पहले push_onesignal.js में अपनी OneSignal App ID पेस्ट करें।");
      return;
    }
    loadOneSignalSDK();
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.Notifications.requestPermission();
        if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optIn) {
          await OneSignal.User.PushSubscription.optIn();
        }
      } catch (e) {}
      updatePushButtons();
    });
  }

  function updatePushButtons() {
    var granted = ("Notification" in window) && Notification.permission === "granted" && isConfigured();
    document.querySelectorAll("[data-fb-push-btn]").forEach(function (btn) {
      btn.textContent = granted ? "📲 Background Push: ON" : "📲 बंद ऐप में भी Alert चालू करें";
      btn.style.background = granted ? "#0ea5e9" : "#7c3aed";
      btn.style.color = "#fff";
    });
    document.querySelectorAll("[data-fb-push-status]").forEach(function (el) {
      el.textContent = getStatusText();
    });
  }

  function injectPushButtonInto(containerId, barId) {
    var box = document.getElementById(containerId);
    if (!box || document.getElementById(barId)) return;

    var wrap = document.createElement("div");
    wrap.id = barId;
    wrap.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 10px 0;padding:9px 12px;border-radius:12px;background:rgba(124,58,237,0.12);border:1px solid rgba(167,139,250,0.35);";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-fb-push-btn", "1");
    btn.style.cssText = "border:none;border-radius:999px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;";
    btn.onclick = subscribeNow;

    var status = document.createElement("span");
    status.setAttribute("data-fb-push-status", "1");
    status.style.cssText = "font-size:11px;color:#cbd5e1;";

    wrap.appendChild(btn);
    wrap.appendChild(status);

    var daBar = box.querySelector(".fb-da-bar");
    if (daBar && daBar.nextSibling) box.insertBefore(wrap, daBar.nextSibling);
    else {
      var h2 = box.querySelector("h2");
      if (h2 && h2.nextSibling) box.insertBefore(wrap, h2.nextSibling);
      else box.appendChild(wrap);
    }

    updatePushButtons();
  }

  function injectAll() {
    injectPushButtonInto("doubtScreen", "fbPushDoubtBar");
    injectPushButtonInto("notifScreen", "fbPushNotifBar");
    updatePushButtons();
  }

  var origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url ? input.url : "");
      var method = (init && init.method ? String(init.method) : "GET").toUpperCase();
      var promise = origFetch.apply(this, arguments);

      if (method === "POST" && url.indexOf("/doubts.json") !== -1) {
        var payload = null;
        try { payload = init && init.body ? JSON.parse(init.body) : null; } catch (e) {}

        promise.then(function (res) {
          if (!res || !res.ok || !payload) return;
          var now = Date.now();
          if (now - lastPushTs < 4000) return;
          lastPushTs = now;

          origFetch(WORKER_PUSH_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              author: payload.author || "कोई छात्र",
              subject: payload.subject || "Class 12 Arts",
              text: payload.text || "नया Doubt पूछा गया है।"
            })
          }).catch(function () {});
        }).catch(function () {});
      }

      return promise;
    };
  }

  function init() {
    loadOneSignalSDK();
    injectAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
