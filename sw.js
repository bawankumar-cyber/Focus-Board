const CACHE_NAME = "focus-board-v124";
const APP_SHELL = [
  "./",
  "./index.html",
  "./logo.png?v=2",
  "./manifest.json?v=13",
  "./style.css?v=9",
  "./result.css?v=9",
  "./nav_ai.css?v=9",
  "./script.js?v=9",
  "./result.js?v=15",
  "./nav_ai.js?v=20",
  "./offline_dl.js?v=6",
  "./ai_bubble.js?v=27",
  "./admin_manage.js?v=2",
  "./admin_auth.js?v=3",
  "./theme_toggle.js?v=2",
  "./ai_tracker.js?v=1",
  "./doubt_alerts.js?v=4",
  "./push_onesignal.js?v=6",
  "./class_switcher.js?v=4",
  "./safe_login.js?v=8",
  "./qbank_12_eng_hsc.js?v=1",
  "./qbank_12_hist_ch1.js?v=1",
  "./qbank_12_hist_ch2.js?v=2",
  "./qbank_12_hist_ch3.js?v=2",
  "./qbank_12_hist_ch4.js?v=2",
  "./qbank_12_hist_ch5.js?v=2",
  "./qbank_12_hist_ch6.js?v=2",
  "./qbank_12_hist_ch7.js?v=2",
  "./qbank_12_hist_ch8.js?v=2",
  "./qbank_12_hist_ch9.js?v=2",
  "./qbank_12_hist_ch10.js?v=2",
  "./qbank_12_hist_ch11.js?v=1",
  "./qbank_12_hist_ch12.js?v=1",
  "./qbank_12_hist_ch13.js?v=1",
  "./qbank_12_hist_ch14.js?v=1",
  "./qbank_12_hist_ch15.js?v=1",
  "./mindmaps_12_history.js?v=1",
  "./mindmaps_12_geo.js?v=1",
  "./mindmaps_12_pol.js?v=1",
  "./mindmaps_12_hindi.js?v=1",
  "./mindmaps_12_english.js?v=1",
  "./mindmaps_12_hsc.js?v=1",
  "./mindmap.js?v=4",
  "./logo_anim.js?v=5",
  "./streak.js?v=4",
  "./header_fix.js?v=4",
  "./profile_page.js?v=4",
  "./back_resume.js?v=4",
  "./battle_1v1.js?v=2",
  "./student_card.js?v=10",
  "./refer_coins.js?v=5",
  "./power_hub.js?v=8",
  "./reels_quiz.js?v=2",
  "./study_pro.js?v=3",
  "./ui_polish.js?v=1"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        APP_SHELL.map((url) =>
          fetch(url, { cache: "reload" })
            .then((res) => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) return caches.delete(key);
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (!req.url.startsWith("http")) return;

  // Navigation (opening app / index.html offline): NEVER show ERR_FAILED
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => {
              c.put("./index.html", clone.clone()).catch(() => {});
              c.put(req, clone).catch(() => {});
            });
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then((m) => m || caches.match("./index.html", { ignoreSearch: true }))
            .then((m) => m || caches.match("./", { ignoreSearch: true }))
        )
    );
    return;
  }

  const url = req.url;
  const isSameOrigin = url.startsWith(self.location.origin);

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && isSameOrigin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(req, clone).catch(() => {});
          });
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((m) => m || caches.match(req, { ignoreSearch: true }))
      )
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes("Focus-Board") && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow("./index.html");
    })
  );
});
