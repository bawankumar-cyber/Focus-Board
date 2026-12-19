/* Focus Board — Background Push Notifications (push_onesignal.js v4 — Final)
 * - Hides raw ID from students for a clean UI
 * - Uses target_channel: "push" + keepalive: true so push always fires even if app closes immediately
 * - Auto opt-in when permission is already granted
 */
(function () {
  "use strict";

  var ONESIGNAL_APP_ID = "f4f8a036-ba3b-490d-b3a5-0da86499fd3e";
  var SAFARI_WEB_ID = "web.onesignal.auto.20000090-ae08-4d2f-988d-291912c8a9bf";
  var WORKER_PUSH_URL = "https://focus-board-ai.bawanroy855102.workers.dev/push-doubt";
  var SW_PATH = "/Focus-Board/push/onesignal/OneSignalSDKWorker.js";
  var SW_SCOPE = "/Focus-Board/push/onesignal/";

  var sdkLoaded = false;
  var sdkReady = false;
  var isOptedIn = false;
  var lastErr = "";
  var lastPushTs = 0;

  var lastSyncedCls = "";

  function getActiveClass() {
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var raw = String((saved && saved.cls) || "").toLowerCase();
      if (raw.indexOf("10") !== -1 || raw.indexOf("matric") !== -1) return "10th";
    } catch (e) {}
    return "12th Arts";
  }

  function syncPushClassTag(force) {
    var cls = getActiveClass();
    if (!force && cls === lastSyncedCls) return;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        if (OneSignal.User && typeof OneSignal.User.addTag === "function") {
          await OneSignal.User.addTag("cls", cls);
          lastSyncedCls = cls;
        }
      } catch (e) {}
    });
  }
  window.fbSyncPushClassTag = syncPushClassTag;

  function loadOneSignalSDK() {
    if (sdkLoaded) return;
    sdkLoaded = true;

    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.init({
          appId: ONESIGNAL_APP_ID,
          safari_web_id: SAFARI_WEB_ID,
          serviceWorkerPath: SW_PATH,
          serviceWorkerParam: { scope: SW_SCOPE },
          notifyButton: { enable: false }
        });
        sdkReady = true;
        lastErr = "";

        try {
          isOptedIn = Boolean(OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn);
          if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.addEventListener) {
            OneSignal.User.PushSubscription.addEventListener("change", function (ev) {
              isOptedIn = Boolean(ev && ev.current && ev.current.optedIn);
              updatePushButtons();
            });
          }
        } catch (e) {}

        if (("Notification" in window) && Notification.permission === "granted" && !isOptedIn) {
          try {
            if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optIn) {
              await OneSignal.User.PushSubscription.optIn();
            }
            isOptedIn = Boolean(OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn);
          } catch (e) {
            lastErr = (e && e.message) ? e.message : String(e);
          }
        }
      } catch (e) {
        lastErr = (e && e.message) ? e.message : String(e);
      }
      syncPushClassTag(true);
      updatePushButtons();
    });

    var s = document.createElement("script");
    s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
    s.defer = true;
    document.head.appendChild(s);
  }

  function getStatusText() {
    if (!("Notification" in window)) return "सपोर्ट नहीं है";
    if (lastErr) return "⚠️ Error: " + lastErr;
    if (Notification.permission === "denied") return "ब्लॉक है (Browser Settings से Allow करें)";
    if (!sdkReady) return "चालू हो रहा है...";
    if (isOptedIn) return "✓ चालू है (ऐप बंद रहने पर भी आएगा)";
    return "नीचे बटन दबाकर बंद ऐप Alert चालू करें";
  }

  function subscribeNow() {
    lastErr = "";
    loadOneSignalSDK();
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.Notifications.requestPermission();
        if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optIn) {
          await OneSignal.User.PushSubscription.optIn();
        }
        isOptedIn = Boolean(OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn);
      } catch (e) {
        lastErr = (e && e.message) ? e.message : String(e);
      }
      updatePushButtons();
    });
  }

  function updatePushButtons() {
    document.querySelectorAll("[data-fb-push-btn]").forEach(function (btn) {
      btn.textContent = isOptedIn ? "📲 Background Push: ON" : "📲 बंद ऐप में भी Alert चालू करें";
      btn.style.background = isOptedIn ? "#0ea5e9" : "#7c3aed";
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
    status.style.cssText = "font-size:11px;color:#cbd5e1;width:100%;line-height:1.35;";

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
            keepalive: true,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              author: payload.author || "कोई छात्र",
              subject: payload.subject || (getActiveClass() === "10th" ? "Class 10th" : "Class 12 Arts"),
              cls: (payload.cls && String(payload.cls).toLowerCase().indexOf("10") !== -1) ? "10th" : (String(payload.subject || "").indexOf("10th ") === 0 ? "10th" : getActiveClass()),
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
    setInterval(function () { syncPushClassTag(false); }, 3000);
    window.addEventListener("storage", function (ev) {
      if (ev && ev.key === "studentProfile") syncPushClassTag(true);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
