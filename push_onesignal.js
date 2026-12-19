/* Focus Board — Background Push Notifications (push_onesignal.js v6 — Silent Auto-On, No Button UI)
 * - Removes the visible ON/OFF button bar completely for a clean app UI
 * - Automatically requests Chrome's one-time native Allow popup & opts in with class tag
 * - Uses keepalive: true so /push-doubt fires even if app closes immediately
 */
(function () {
  "use strict";

  var ONESIGNAL_APP_ID = "f4f8a036-ba3b-490d-b3a5-0da86499fd3e";
  var SAFARI_WEB_ID = "web.onesignal.auto.20000090-ae08-4d2f-988d-291912c8a9bf";
  var WORKER_PUSH_URL = "https://focus-board-ai.bawanroy855102.workers.dev/push-doubt";
  var SW_PATH = "/Focus-Board/push/onesignal/OneSignalSDKWorker.js";
  var SW_SCOPE = "/Focus-Board/push/onesignal/";

  var sdkLoaded = false;
  var lastPushTs = 0;
  var lastSyncedCls = "";
  var autoPromptTried = false;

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

  async function ensureOptedInAndTagged(OneSignal) {
    try {
      if (("Notification" in window) && Notification.permission === "granted") {
        if (OneSignal.User && OneSignal.User.PushSubscription) {
          if (!OneSignal.User.PushSubscription.optedIn && typeof OneSignal.User.PushSubscription.optIn === "function") {
            await OneSignal.User.PushSubscription.optIn();
          }
        }
        var cls = getActiveClass();
        if (OneSignal.User && typeof OneSignal.User.addTag === "function") {
          await OneSignal.User.addTag("cls", cls);
          lastSyncedCls = cls;
        }
      }
    } catch (e) {}
  }

  function tryAutoPrompt(OneSignal) {
    if (autoPromptTried) return;
    if (!("Notification" in window) || Notification.permission !== "default") return;
    autoPromptTried = true;
    try {
      OneSignal.Notifications.requestPermission()
        .then(function () { return ensureOptedInAndTagged(OneSignal); })
        .catch(function () {});
    } catch (e) {}
  }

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

        try {
          if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.addEventListener) {
            OneSignal.User.PushSubscription.addEventListener("change", function (ev) {
              if (ev && ev.current && ev.current.optedIn) {
                syncPushClassTag(true);
              }
            });
          }
        } catch (e) {}

        // 1) If already allowed, silently opt-in & sync class tag
        await ensureOptedInAndTagged(OneSignal);

        // 2) If not yet asked, ask once via browser native popup on first touch/click (Chrome requires a gesture on many phones)
        if (("Notification" in window) && Notification.permission === "default") {
          var onFirstGesture = function () {
            document.removeEventListener("click", onFirstGesture, true);
            document.removeEventListener("touchend", onFirstGesture, true);
            tryAutoPrompt(OneSignal);
          };
          document.addEventListener("click", onFirstGesture, true);
          document.addEventListener("touchend", onFirstGesture, true);

          // Also try once automatically after splash screen clears (~3s)
          setTimeout(function () { tryAutoPrompt(OneSignal); }, 3200);
        }
      } catch (e) {}
    });

    var s = document.createElement("script");
    s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
    s.defer = true;
    document.head.appendChild(s);
  }

  // Forward outgoing doubts to Cloudflare Worker /push-doubt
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

  // Remove any old cached button bars if present
  function removeLegacyBars() {
    ["fbPushDoubtBar", "fbPushNotifBar"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function init() {
    removeLegacyBars();
    loadOneSignalSDK();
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
