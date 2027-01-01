const CACHE_NAME = "focus-board-v302";
const APP_SHELL = [
  "./",
  "./index.html",
  "./ai_guru_avatar.png?v=3",
  "./squad_battle.js?v=22",
  "./battle_fx_pro.js?v=4",
  "./logo.png?v=4",
  "./bseb_logo.png",
  "./hist_gate.png",
  "./geo_globe.png",
  "./pol_scale.png",
  "./hin_book.png",
  "./eng_note.png",
  "./hsc_house.png",
  "./new_year_2027.js?v=3",
  "./icon-192.png?v=4",
  "./splash-icon-512.png?v=3",
  "./manifest.json?v=16",
  "./style.css?v=11",
  "./result.css?v=10",
  "./nav_ai.css?v=10",
  "./class_isolation.js?v=3",
  "./script.js?v=10",
  "./result.js?v=17",
  "./fb_dialog.js?v=2",
  "./streak_badges.js?v=6",
  "./nav_ai.js?v=47",
  "./offline_dl.js?v=7",
  "./ai_bubble.js?v=61",
  "./ai_guru_plugins_easy.js?v=2",
  "./admin_manage.js?v=4",
  "./admin_auth.js?v=6",
  "./theme_toggle.js?v=3",
  "./ai_tracker.js?v=3",
  "./doubt_alerts.js?v=9",
  "./push_onesignal.js?v=7",
  "./class_switcher.js?v=8",
  "./safe_login.js?v=10",
  "./qbank_12_eng_hsc.js?v=2",
  "./qbank_12_hist_ch1.js?v=4",
  "./qbank_12_hist_ch2.js?v=4",
  "./qbank_12_hist_ch3.js?v=4",
  "./qbank_12_hist_ch4.js?v=4",
  "./qbank_12_hist_ch5.js?v=4",
  "./qbank_12_hist_ch6.js?v=4",
  "./qbank_12_hist_ch7.js?v=4",
  "./qbank_12_hist_ch8.js?v=4",
  "./qbank_12_hist_ch9.js?v=4",
  "./qbank_12_hist_ch10.js?v=4",
  "./qbank_12_hist_ch11.js?v=4",
  "./qbank_12_hist_ch12.js?v=4",
  "./qbank_12_hist_ch13.js?v=4",
  "./qbank_12_hist_ch14.js?v=4",
  "./qbank_12_hist_ch15.js?v=4",
  "./qbank_12_hsc_ch1.js?v=2",
  "./qbank_12_hsc_ch2.js?v=2",
  "./qbank_12_hsc_ch3.js?v=2",
  "./qbank_12_hsc_ch4.js?v=2",
  "./qbank_12_hsc_ch5.js?v=2",
  "./qbank_12_hsc_ch6.js?v=2",
  "./qbank_12_hsc_ch7.js?v=2",
  "./qbank_12_hsc_ch8.js?v=2",
  "./qbank_12_hsc_ch9.js?v=3",
  "./qbank_12_hsc_ch10.js?v=2",
  "./qbank_12_hsc_ch11.js?v=2",
  "./qbank_12_hsc_ch12.js?v=2",
  "./qbank_12_hsc_ch13.js?v=2",
  "./qbank_12_hsc_ch14.js?v=2",
  "./qbank_12_hsc_ch15.js?v=2",
  "./qbank_12_hsc_ch16.js?v=2",
  "./qbank_12_geo_ch1.js?v=2",
  "./qbank_12_geo_ch2.js?v=2",
  "./qbank_12_geo_ch3.js?v=2",
  "./qbank_12_geo_ch4.js?v=2",
  "./qbank_12_geo_ch5.js?v=2",
  "./qbank_12_geo_ch6.js?v=2",
  "./qbank_12_geo_ch7.js?v=2",
  "./qbank_12_geo_ch8.js?v=2",
  "./qbank_12_geo_ch9.js?v=2",
  "./qbank_12_geo_ch10.js?v=2",
  "./qbank_12_geo_ch11.js?v=2",
  "./qbank_12_geo_ch12.js?v=2",
  "./qbank_12_geo_ch13.js?v=2",
  "./qbank_12_geo_ch14.js?v=2",
  "./qbank_12_geo_ch15.js?v=2",
  "./qbank_12_geo_ch16.js?v=2",
  "./qbank_12_geo_ch17.js?v=2",
  "./qbank_12_geo_ch18.js?v=2",
  "./qbank_12_geo_ch19.js?v=2",
  "./qbank_12_geo_ch20.js?v=2",
  "./qbank_12_geo_ch21.js?v=2",
  "./qbank_12_geo_ch22.js?v=2",
  "./qyear_badge.js?v=2",
  "./qbank_12_pol_ch1.js?v=3",
  "./qbank_12_pol_ch2.js?v=3",
  "./qbank_12_pol_ch3.js?v=3",
  "./qbank_12_pol_ch4.js?v=3",
  "./qbank_12_pol_ch5.js?v=3",
  "./qbank_12_pol_ch6.js?v=3",
  "./qbank_12_pol_ch7.js?v=3",
  "./qbank_12_pol_ch8.js?v=3",
  "./qbank_12_pol_ch9.js?v=3",
  "./qbank_12_pol_ch10.js?v=3",
  "./qbank_12_pol_ch11.js?v=3",
  "./qbank_12_pol_ch12.js?v=3",
  "./qbank_12_pol_ch13.js?v=3",
  "./qbank_12_pol_ch14.js?v=3",
  "./qbank_12_pol_ch15.js?v=3",
  "./qbank_12_pol_ch16.js?v=3",
  "./qbank_12_pol_ch17.js?v=3",
  "./qbank_12_pol_ch18.js?v=3",
  "./qbank_12_hin_ch1.js?v=2",
  "./qbank_12_hin_ch2.js?v=2",
  "./qbank_12_hin_ch3.js?v=2",
  "./qbank_12_hin_ch4.js?v=2",
  "./qbank_12_hin_ch5.js?v=2",
  "./qbank_12_hin_ch6.js?v=2",
  "./qbank_12_hin_ch7.js?v=2",
  "./qbank_12_hin_ch8.js?v=2",
  "./qbank_12_hin_ch9.js?v=2",
  "./qbank_12_hin_ch10.js?v=2",
  "./qbank_12_hin_ch11.js?v=2",
  "./qbank_12_hin_ch12.js?v=2",
  "./qbank_12_hin_ch13.js?v=2",
  "./qbank_10_hist_ch1.js?v=2",
  "./qbank_10_hist_ch2.js?v=2",
  "./qbank_10_hist_ch3.js?v=2",
  "./qbank_10_hist_ch4.js?v=2",
  "./qbank_10_hist_ch5.js?v=2",
  "./qbank_10_hist_ch6.js?v=2",
  "./qbank_10_hist_ch7.js?v=2",
  "./qbank_10_hist_ch8.js?v=2",
  "./qbank_10_bio_ch1.js?v=2",
  "./qbank_10_bio_ch2.js?v=2",
  "./qbank_10_bio_ch3.js?v=2",
  "./qbank_10_bio_ch4.js?v=2",
  "./qbank_10_bio_ch5.js?v=2",
  "./qbank_10_bio_ch6.js?v=2",
  "./mindmaps_12_history.js?v=2",
  "./mindmaps_12_geo.js?v=2",
  "./mindmaps_12_pol.js?v=2",
  "./mindmaps_12_hindi.js?v=2",
  "./mindmaps_12_english.js?v=2",
  "./mindmaps_12_hsc.js?v=2",
  "./mindmap.js?v=5",
  "./logo_anim.js?v=6",
  "./streak.js?v=9",
  "./streak_grace.js?v=2",
  "./header_fix.js?v=5",
  "./profile_page.js?v=32",
  "./qr_scan_pro.js?v=3",
  "./back_resume.js?v=14",
  "./battle_1v1.js?v=6",
  "./student_card.js?v=23",
  "./refer_coins.js?v=8",
  "./power_hub.js?v=10",
  "./reels_quiz.js?v=5",
  "./study_pro.js?v=4",
  "./ui_polish.js?v=4",
  "./doubt_forum_ui.js?v=3",
  "./omr_mode.js?v=4",
  "./model_papers.js?v=6",
  "./wrong_copy.js?v=3",
  "./daily_sets.js?v=3",
  "./study_card.js?v=7"
];

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      const core = APP_SHELL.filter((u) => !u.includes("qbank_") && !u.includes("mindmaps_"));
      const rest = APP_SHELL.filter((u) => u.includes("qbank_") || u.includes("mindmaps_"));
      const saveAll = async (list) => {
        for (let i = 0; i < list.length; i += 6) {
          const batch = list.slice(i, i + 6);
          await Promise.allSettled(
            batch.map((url) =>
              fetch(url, { cache: "reload" })
                .then((res) => (res && res.ok ? cache.put(url, res) : null))
                .catch(() => null)
            )
          );
        }
      };
      await saveAll(core);
      saveAll(rest);
    }).then(() => self.skipWaiting())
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

  try {
    if (new URL(req.url).pathname.indexOf("/.well-known/") !== -1) {
      return;
    }
  } catch (e) {}

  if (req.mode === "navigate") {
    event.respondWith(
      caches.match("./index.html", { ignoreSearch: true })
        .then((m) => m || caches.match(req, { ignoreSearch: true }))
        .then((cached) => {
          const netUpdate = fetchWithTimeout(req, 4000)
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
            .catch(() => cached);
          if (cached) {
            event.waitUntil(netUpdate);
            return cached;
          }
          return netUpdate;
        })
    );
    return;
  }

  const isSameOrigin = req.url.startsWith(self.location.origin);

  if (isSameOrigin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) {
          fetch(req)
            .then((res) => {
              if (res && res.ok) {
                const clone = res.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(req, clone).catch(() => {}));
              }
            })
            .catch(() => {});
          return cached;
        }
        return fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone).catch(() => {}));
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true }));
      })
    );
    return;
  }

  event.respondWith(fetch(req));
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
