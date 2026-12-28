/* Focus Board - 1-Day Streak Grace / Alert */
(function () {
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function dayDiff(prevKey, curKey) {
    if (!prevKey) return 0;
    var p = prevKey.split("-").map(Number);
    var c = curKey.split("-").map(Number);
    var t1 = new Date(p[0], p[1] - 1, p[2]).getTime();
    var t2 = new Date(c[0], c[1] - 1, c[2]).getTime();
    return Math.round((t2 - t1) / 86400000);
  }

  window.fbApplyStreakWithGrace = function (storageKey) {
    var key = storageKey || "fb_study_streak_v1";
    var rawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
    var st = { streak: 0, bestStreak: 0, lastActive: "", graceAlert: false };
    try {
      var parsed = JSON.parse(rawGet(key) || "{}");
      if (parsed && typeof parsed === "object") st = Object.assign(st, parsed);
    } catch (e) {}

    var today = todayKey();
    var diff = dayDiff(st.lastActive, today);
    var alertMsg = "";

    if (diff === 2 && st.streak > 0) {
      st.graceAlert = true;
      alertMsg = "⚠️ कल आपकी स्ट्रीक मिस हुई थी! आज पूरी करें, वरना कल टूट जाएगी।";
    } else if (diff >= 3) {
      st.streak = 0;
      st.graceAlert = false;
      alertMsg = "❌ लगातार 2 दिन मिस होने से आपकी स्ट्रीक टूट गई है। आज से नई शुरुआत करें!";
    }

    try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {}
    return { state: st, alertMsg: alertMsg };
  };

  window.fbMarkStreakCompletedToday = function (storageKey) {
    var key = storageKey || "fb_study_streak_v1";
    var rawGet = window.__fbOrigLsGet ? window.__fbOrigLsGet.bind(localStorage) : localStorage.getItem.bind(localStorage);
    var st = { streak: 0, bestStreak: 0, lastActive: "", graceAlert: false };
    try {
      var parsed = JSON.parse(rawGet(key) || "{}");
      if (parsed && typeof parsed === "object") st = Object.assign(st, parsed);
    } catch (e) {}

    var today = todayKey();
    if (st.lastActive !== today) {
      st.streak = (parseInt(st.streak, 10) || 0) + 1;
      st.bestStreak = Math.max(parseInt(st.bestStreak, 10) || 0, st.streak);
      st.lastActive = today;
      st.graceAlert = false;
      try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {}
    }
    return st;
  };
})();
