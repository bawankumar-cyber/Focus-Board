/* Focus Board — Complete Class 10th vs Class 12th Data Isolation (class_isolation.js v2)
 * - Loads FIRST before all app modules (right before script.js)
 * - Guarantees 100% SEPARATE data buckets for Class 10th and Class 12th Arts:
 *     • XP points, Level, Gold Coins, Scratch Card, Rapid-Fire Best, Unlocks
 *     • Daily Study Streak, Daily Missions, Board Goal, Badges
 *     • Study Resume, Subject Progress, Active Quiz Resume, Offline Downloads
 *     • Performance / Stats, Reels Quiz, Referral Quiz Session
 *     • Notifications, Doubt Alert Logs, Seen Doubts, My Doubts, Alert Sound & Style, Update Banner
 *     • AI Guru Chat History, Active Session & Saved Sessions
 *     • Firebase XP Leaderboard (/xp_leaderboard vs /xp_leaderboard_10)
 *     • Firebase 1v1 Challenges (/id_challenges vs /id_challenges_10)
 *     • Firebase Notifications & Latest Update (/notes/_notifications vs /notes/_notifications_10, /notes/_latest_update vs /notes/_latest_update_10)
 * - Keeps ALL existing Class 12th Arts data & keys 100% UNTOUCHED (no suffix).
 * - Uses "__c10" suffix for Class 10th keys so NOTHING ever leaks between 10th and 12th.
 * - Identity/Account keys (login, password, student ID, avatar, app lock, theme) remain shared.
 */
(function () {
  "use strict";

  if (window.__fbClassIsolationLoaded) return;
  window.__fbClassIsolationLoaded = true;

  var DB_HOST = "class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var C10_SUFFIX = "__c10";

  /* Exact keys strictly isolated per class (12th = original key, 10th = key + "__c10") */
  var ISOLATED_KEYS = {
    /* XP & Level */
    studentXP: true,
    fb_xp: true,
    userXP: true,
    fb_leaderboard_level_v1: true,

    /* Coins, Power Hub & Unlocks */
    fb_gold_coins_v1: true,
    fb_unlocked_items_v1: true,
    fb_vip_card_theme_v1: true,
    fb_power_scratch_date_v1: true,
    fb_power_scratch_reward_v1: true,
    fb_power_rf_best_v1: true,

    /* Daily Streak */
    fb_study_streak_v1: true,

    /* Study Progress, Active Quiz & Offline Downloads */
    fb_last_study_v1: true,
    fb_study_subject_hits_v1: true,
    fb_active_quiz_v1: true,
    focusBoardOfflineChapters: true,

    /* Performance & Stats */
    studentStats: true,
    performance: true,
    quizPerf: true,

    /* Reels Quiz & Referral Quiz Session */
    fb_reels_saved_v1: true,
    fb_reels_today_v1: true,
    fb_ref_quiz_session_v1: true,

    /* Student Card / Missions / Goal / Badge */
    fb_daily_mission_v1: true,
    fb_board_goal_v1: true,
    fb_my_badge_v1: true,

    /* Notifications, Updates & Doubt Alerts */
    focusBoardSeenDoubts_v1: true,
    focusBoardDoubtNotifLog_v1: true,
    focusBoardMyDoubts_v1: true,
    focusBoardDoubtAlertOn_v1: true,
    focusBoardNotifSound: true,
    focusBoardDoubtSoundStyle_v1: true,
    seenUpdateId: true,

    /* AI Guru Chat History & Sessions */
    focusBoardAiGuruActiveSession_v2: true,
    focusBoardAiGuruHistory_v1: true,
    focusBoardAiGuruSessions_v2: true
  };

  /* Keep originals safely so our class check never recurses */
  var origGetItem = Storage.prototype.getItem;
  var origSetItem = Storage.prototype.setItem;
  var origRemoveItem = Storage.prototype.removeItem;

  function detectClass10Raw() {
    try {
      var profRaw = origGetItem.call(window.localStorage, "studentProfile");
      if (profRaw) {
        var prof = JSON.parse(profRaw);
        if (prof && prof.cls && String(prof.cls).toLowerCase().indexOf("10") !== -1) {
          return true;
        }
        if (prof && prof.cls && String(prof.cls).toLowerCase().indexOf("12") !== -1) {
          return false;
        }
      }
    } catch (e) {}

    try {
      var sel = origGetItem.call(window.localStorage, "fb_selected_class") ||
                origGetItem.call(window.localStorage, "fbSelectedClass") ||
                origGetItem.call(window.localStorage, "selectedClass") || "";
      if (String(sel).toLowerCase().indexOf("10") !== -1) return true;
    } catch (e) {}

    return false;
  }

  function mapKey(storageObj, key) {
    if (storageObj !== window.localStorage) return key;
    if (!key || !ISOLATED_KEYS[key]) return key;
    if (detectClass10Raw()) return key + C10_SUFFIX;
    return key;
  }

  var lastKnownC10 = detectClass10Raw();

  function notifyIfClassSwitched() {
    var nowC10 = detectClass10Raw();
    if (nowC10 !== lastKnownC10) {
      lastKnownC10 = nowC10;
      try {
        window.dispatchEvent(new CustomEvent("fb:classChanged", {
          detail: { isClass10: nowC10, cls: nowC10 ? "10th" : "12th Arts" }
        }));
      } catch (e) {}
    }
  }

  /* Patch localStorage methods transparently */
  Storage.prototype.getItem = function (key) {
    return origGetItem.call(this, mapKey(this, key));
  };

  Storage.prototype.setItem = function (key, value) {
    var res = origSetItem.call(this, mapKey(this, key), value);
    if (this === window.localStorage && (key === "studentProfile" || key === "fb_selected_class" || key === "fbSelectedClass" || key === "selectedClass")) {
      notifyIfClassSwitched();
    }
    return res;
  };

  Storage.prototype.removeItem = function (key) {
    return origRemoveItem.call(this, mapKey(this, key));
  };

  /* Patch window.fetch to partition Firebase nodes for Class 10th */
  if (typeof window.fetch === "function") {
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        if (detectClass10Raw()) {
          var urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
          if (urlStr && urlStr.indexOf(DB_HOST) !== -1) {
            var newUrl = urlStr;

            /* Route Class 10th XP Leaderboard to separate node */
            if (newUrl.indexOf("/xp_leaderboard_10") === -1) {
              newUrl = newUrl
                .replace("/xp_leaderboard.json", "/xp_leaderboard_10.json")
                .replace("/xp_leaderboard/", "/xp_leaderboard_10/");
            }

            /* Route Class 10th 1v1 Battleground challenges to separate node */
            if (newUrl.indexOf("/id_challenges_10") === -1) {
              newUrl = newUrl
                .replace("/id_challenges.json", "/id_challenges_10.json")
                .replace("/id_challenges/", "/id_challenges_10/");
            }

            /* Route Class 10th Notifications & Latest Update banner to separate nodes */
            if (newUrl.indexOf("/notes/_notifications_10") === -1) {
              newUrl = newUrl
                .replace("/notes/_notifications.json", "/notes/_notifications_10.json")
                .replace("/notes/_notifications/", "/notes/_notifications_10/");
            }
            if (newUrl.indexOf("/notes/_latest_update_10") === -1) {
              newUrl = newUrl
                .replace("/notes/_latest_update.json", "/notes/_latest_update_10.json")
                .replace("/notes/_latest_update/", "/notes/_latest_update_10/");
            }

            if (newUrl !== urlStr) {
              if (typeof input === "string") {
                return origFetch(newUrl, init);
              } else if (typeof Request !== "undefined" && input instanceof Request) {
                return origFetch(new Request(newUrl, input), init);
              }
            }
          }
        }
      } catch (e) {}
      return origFetch(input, init);
    };
  }

  /* Public helpers for any module that wants to check class explicitly */
  window.fbIsClass10 = detectClass10Raw;
  window.fbGetActiveClassKey = function () { return detectClass10Raw() ? "10" : "12"; };
  window.fbClassStorageKey = function (baseKey) {
    return (detectClass10Raw() && ISOLATED_KEYS[baseKey]) ? (baseKey + C10_SUFFIX) : baseKey;
  };
  window.fbRawGetItem = function (k) { return origGetItem.call(window.localStorage, k); };
  window.fbRawSetItem = function (k, v) { return origSetItem.call(window.localStorage, k, v); };
})();
