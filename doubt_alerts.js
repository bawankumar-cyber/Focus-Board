/* Focus Board — Live Doubt Alerts & Loud Sound (doubt_alerts.js v3)
 * - Firebase /doubts.json को हल्के ?shallow=true से मॉनिटर करता है (कोई Rule बदलने की ज़रूरत नहीं)
 * - नया Doubt आने पर: तेज़ चाइम साउंड + वाइब्रेशन + मोबाइल ब्राउज़र नोटिफिकेशन + इन-ऐप टोस्ट + घंटी बैज
 * - अपने ही भेजे Doubt पर खुद को अलर्ट नहीं देता
 */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var SEEN_KEY = "focusBoardSeenDoubts_v1";
  var LOG_KEY = "focusBoardDoubtNotifLog_v1";
  var PREF_KEY = "focusBoardDoubtAlertOn_v1";
  var SOUND_KEY = "focusBoardDoubtSoundStyle_v1";
  var MINE_KEY = "focusBoardMyDoubts_v1";
  var POLL_MS_ACTIVE = 10000;
  var POLL_MS_HIDDEN = 25000;

  var audioCtx = null;
  var pollTimer = null;
  var isChecking = false;
  var toastTimer = null;
  var initialized = false;

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function isAlertEnabled() {
    try {
      var v = localStorage.getItem(PREF_KEY);
      return v === null ? true : v === "1";
    } catch (e) {
      return true;
    }
  }

  function setAlertEnabled(on) {
    try {
      localStorage.setItem(PREF_KEY, on ? "1" : "0");
      localStorage.setItem("focusBoardNotifSound", on ? "on" : "off");
    } catch (e) {}
    updateControlButtons();
  }

  function getAudioCtx() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  // Unlock AudioContext on first user touch/click (required by mobile Chrome)
  function unlockAudioOnce() {
    getAudioCtx();
    document.removeEventListener("touchstart", unlockAudioOnce, true);
    document.removeEventListener("click", unlockAudioOnce, true);
  }
  document.addEventListener("touchstart", unlockAudioOnce, true);
  document.addEventListener("click", unlockAudioOnce, true);

  function getSoundStyle() {
    try {
      return localStorage.getItem(SOUND_KEY) || "bell";
    } catch (e) {
      return "bell";
    }
  }

  function setSoundStyle(style) {
    try {
      localStorage.setItem(SOUND_KEY, style);
    } catch (e) {}
  }

  // Helper: single warm bell/chime note with natural harmonic overtone & soft decay
  function playBellNote(ctx, dest, freq, start, dur, gainPeak) {
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var osc3 = ctx.createOscillator();
    var g1 = ctx.createGain();
    var g2 = ctx.createGain();
    var g3 = ctx.createGain();

    // Fundamental + 2x soft octave + 3x crystalline sparkle overtone
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, start);
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 3, start);

    g1.gain.setValueAtTime(0.0001, start);
    g1.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(gainPeak * 0.28, start + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.65);

    g3.gain.setValueAtTime(0.0001, start);
    g3.gain.linearRampToValueAtTime(gainPeak * 0.12, start + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.35);

    osc1.connect(g1); g1.connect(dest);
    osc2.connect(g2); g2.connect(dest);
    osc3.connect(g3); g3.connect(dest);

    osc1.start(start); osc1.stop(start + dur + 0.04);
    osc2.start(start); osc2.stop(start + dur + 0.04);
    osc3.start(start); osc3.stop(start + dur + 0.04);
  }

  // Modern smartphone-grade notification chime (no harsh "pukum-pukum" beeps)
  var _lastSoundTs = 0;
  function playLoudDoubtSound(overrideStyle) {
    var nowMs = Date.now();
    // Skip duplicate chime when bellBadge/updateBanner fire right after a doubt alert
    if (!overrideStyle && nowMs - _lastSoundTs < 1800) return;
    _lastSoundTs = nowMs;
    var style = overrideStyle || getSoundStyle();
    try {
      var ctx = getAudioCtx();
      if (!ctx) return;

      var now = ctx.currentTime;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, now);
      comp.knee.setValueAtTime(16, now);
      comp.ratio.setValueAtTime(6, now);
      comp.attack.setValueAtTime(0.004, now);
      comp.release.setValueAtTime(0.22, now);

      var filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(5200, now);

      var master = ctx.createGain();
      master.gain.setValueAtTime(0.95, now);

      filter.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      if (style === "dingdong") {
        // Classic bright two-note Ding-Dong chime (E5 -> C5 with rich glass tail)
        playBellNote(ctx, filter, 659.25, now + 0.00, 0.72, 0.90);
        playBellNote(ctx, filter, 523.25, now + 0.24, 0.95, 0.95);
      } else if (style === "sparkle") {
        // Clean rising notification pop (G5 -> B5 -> D6 -> G6)
        playBellNote(ctx, filter, 783.99, now + 0.00, 0.42, 0.70);
        playBellNote(ctx, filter, 987.77, now + 0.08, 0.45, 0.75);
        playBellNote(ctx, filter, 1174.66, now + 0.16, 0.55, 0.85);
        playBellNote(ctx, filter, 1567.98, now + 0.24, 0.85, 0.80);
      } else {
        // Default: Crystal Glass Bell (warm C6 + E6 + G6 shimmer chord, WhatsApp/iPhone feel)
        playBellNote(ctx, filter, 1046.50, now + 0.00, 0.80, 0.82);
        playBellNote(ctx, filter, 1318.51, now + 0.11, 0.92, 0.88);
        playBellNote(ctx, filter, 1567.98, now + 0.22, 1.15, 0.85);
      }
    } catch (e) {}

    try {
      if (navigator.vibrate) {
        navigator.vibrate([160, 80, 220]);
      }
    } catch (e) {}
  }

    window.playFocusBoardSound = playLoudDoubtSound;
  window.isFocusBoardSoundOn = isAlertEnabled;

    function recordMyDoubt(author, text) {
    var list = loadJson(MINE_KEY, []);
    var sig = (String(author || "") + "|" + String(text || "")).slice(0, 120);
    list.unshift({ sig: sig, ts: Date.now() });
    list = list.filter(function (x) { return Date.now() - x.ts < 120000; }).slice(0, 15);
    saveJson(MINE_KEY, list);
  }

  function isProbablyMyDoubt(doubtObj) {
    if (!doubtObj) return false;
    var list = loadJson(MINE_KEY, []);
    var now = Date.now();
    var sig = (String(doubtObj.author || "") + "|" + String(doubtObj.text || "")).slice(0, 120);
    for (var i = 0; i < list.length; i++) {
      if (now - list[i].ts < 120000 && list[i].sig === sig) {
        return true;
      }
    }
    return false;
  }

  // Intercept student's own POST /doubts.json so they don't get alerted for their own question
  var origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url ? input.url : "");
      var method = (init && init.method ? String(init.method) : "GET").toUpperCase();
      var promise = origFetch.apply(this, arguments);

      if (method === "POST" && url.indexOf("/doubts.json") !== -1) {
        try {
          var bodyObj = init && init.body ? JSON.parse(init.body) : null;
          if (bodyObj) recordMyDoubt(bodyObj.author, bodyObj.text);
        } catch (e) {}
        promise.then(function (res) {
          if (res && res.ok) {
            res.clone().json().then(function (data) {
              if (data && data.name) {
                var seen = loadJson(SEEN_KEY, []);
                if (seen.indexOf(data.name) === -1) {
                  seen.push(data.name);
                  if (seen.length > 300) seen = seen.slice(-300);
                  saveJson(SEEN_KEY, seen);
                }
              }
            }).catch(function () {});
          }
        }).catch(function () {});
      }
      return promise;
    };
  }

  function injectStyles() {
    if (document.getElementById("fbDoubtAlertStyles")) return;
    var s = document.createElement("style");
    s.id = "fbDoubtAlertStyles";
    s.textContent = [
      ".fb-da-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 12px 0;padding:10px 12px;border-radius:14px;background:rgba(30,41,59,0.72);border:1px solid rgba(56,189,248,0.28);}",
      ".fb-da-btn{border:none;border-radius:999px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;}",
      ".fb-da-btn.on{background:#16a34a;color:#fff;}",
      ".fb-da-btn.off{background:#475569;color:#f1f5f9;}",
      ".fb-da-btn.test{background:rgba(56,189,248,0.18);color:#38bdf8;border:1px solid rgba(56,189,248,0.4);}",
      ".fb-da-note{width:100%;font-size:11px;color:#cbd5e1;line-height:1.35;}",
      ".fb-da-toast{position:fixed;top:12px;left:12px;right:12px;z-index:999999;background:linear-gradient(135deg,#0f172a,#1e293b);color:#f8fafc;border:1.5px solid #38bdf8;border-radius:16px;padding:12px 14px;box-shadow:0 14px 36px rgba(0,0,0,0.45);display:flex;align-items:flex-start;gap:10px;animation:fbDaSlide 0.25s ease;}",
      "@keyframes fbDaSlide{from{transform:translateY(-24px);opacity:0;}to{transform:translateY(0);opacity:1;}}",
      ".fb-da-toast-ico{font-size:24px;line-height:1;flex-shrink:0;margin-top:2px;}",
      ".fb-da-toast-body{flex:1;min-width:0;}",
      ".fb-da-toast-title{font-size:13px;font-weight:800;color:#38bdf8;margin-bottom:2px;}",
      ".fb-da-toast-text{font-size:12.5px;color:#f1f5f9;line-height:1.35;word-break:break-word;}",
      ".fb-da-toast-actions{display:flex;flex-direction:column;gap:5px;flex-shrink:0;}",
      ".fb-da-open{background:#2563eb;color:#fff;border:none;border-radius:10px;padding:6px 10px;font-size:11.5px;font-weight:700;cursor:pointer;}",
      ".fb-da-close{background:rgba(148,163,184,0.2);color:#e2e8f0;border:none;border-radius:10px;padding:4px 8px;font-size:11px;cursor:pointer;}",
      ".fb-da-log-box{margin-bottom:14px;padding:10px;border-radius:14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.3);}",
      ".fb-da-log-head{font-size:12.5px;font-weight:800;color:#38bdf8;margin-bottom:8px;}",
      "body.light-mode .fb-da-bar{background:#f1f5f9;border-color:#93c5fd;}",
      "body.light-mode .fb-da-note{color:#334155;}",
      "body.light-mode .fb-da-btn.test{background:#dbeafe;color:#1d4ed8;border-color:#93c5fd;}"
    ].join("");
    document.head.appendChild(s);
  }

  function showToast(title, bodyText) {
    injectStyles();
    var old = document.getElementById("fbDaToast");
    if (old) old.remove();
    if (toastTimer) clearTimeout(toastTimer);

    var toast = document.createElement("div");
    toast.id = "fbDaToast";
    toast.className = "fb-da-toast";

    var ico = document.createElement("div");
    ico.className = "fb-da-toast-ico";
    ico.textContent = "🚨";

    var body = document.createElement("div");
    body.className = "fb-da-toast-body";
    var t = document.createElement("div");
    t.className = "fb-da-toast-title";
    t.textContent = title;
    var p = document.createElement("div");
    p.className = "fb-da-toast-text";
    p.textContent = bodyText;
    body.appendChild(t);
    body.appendChild(p);

    var actions = document.createElement("div");
    actions.className = "fb-da-toast-actions";
    var openBtn = document.createElement("button");
    openBtn.className = "fb-da-open";
    openBtn.textContent = "देखें";
    openBtn.onclick = function () {
      toast.remove();
      if (typeof window.openDoubts === "function") window.openDoubts();
    };
    var closeBtn = document.createElement("button");
    closeBtn.className = "fb-da-close";
    closeBtn.textContent = "बंद";
    closeBtn.onclick = function () { toast.remove(); };
    actions.appendChild(openBtn);
    actions.appendChild(closeBtn);

    toast.appendChild(ico);
    toast.appendChild(body);
    toast.appendChild(actions);
    document.body.appendChild(toast);

    toastTimer = setTimeout(function () {
      if (toast && toast.parentNode) toast.remove();
    }, 8500);
  }

  function showBrowserNotification(id, title, bodyText) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    var opts = {
      body: bodyText,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: "fb-doubt-" + id,
      renotify: true,
      requireInteraction: true,
      vibrate: [220, 100, 220, 100, 320],
      data: { url: "./index.html" }
    };

    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && typeof reg.showNotification === "function") {
            return reg.showNotification(title, opts);
          }
          new Notification(title, opts);
        }).catch(function () {
          try { new Notification(title, opts); } catch (e) {}
        });
      } else {
        new Notification(title, opts);
      }
    } catch (e) {}
  }

  function pushDoubtLog(id, author, subject, text) {
    var logs = loadJson(LOG_KEY, []);
    logs.unshift({
      id: id,
      text: "🚨 नया Doubt (" + subject + ") — " + author + ": " + text,
      time: new Date().toLocaleString("en-IN")
    });
    if (logs.length > 20) logs = logs.slice(0, 20);
    saveJson(LOG_KEY, logs);

    var badge = document.getElementById("bellBadge");
    if (badge) badge.classList.remove("hidden");
  }

  function getActiveClassForAlert() {
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var raw = String((saved && saved.cls) || "").toLowerCase();
      if (raw.indexOf("10") !== -1 || raw.indexOf("matric") !== -1) return "10th";
    } catch (e) {}
    return "12th Arts";
  }

  function getDoubtClassForAlert(doubt) {
    if (doubt && doubt.cls) {
      return String(doubt.cls).toLowerCase().indexOf("10") !== -1 ? "10th" : "12th Arts";
    }
    var sub = (doubt && doubt.subject) ? String(doubt.subject) : "";
    if (sub.indexOf("10th ") === 0 || sub.indexOf("10_") === 0) return "10th";
    return "12th Arts";
  }

  function triggerNewDoubtAlert(id, doubt) {
    // Only notify students in the SAME class (10th sees only 10th; 12th Arts sees only 12th Arts)
    if (getDoubtClassForAlert(doubt) !== getActiveClassForAlert()) return;

    var author = (doubt && doubt.author) ? String(doubt.author) : "कोई छात्र";
    var subject = (doubt && doubt.subject) ? String(doubt.subject) : (getActiveClassForAlert() === "10th" ? "Class 10th" : "Class 12 Arts");
    var rawText = (doubt && doubt.text) ? String(doubt.text).trim() : "नया सवाल पूछा गया है।";
    var shortText = rawText.length > 90 ? rawText.slice(0, 90) + "..." : rawText;

    var title = "🚨 नया Doubt पूछा गया!";
    var body = author + " (" + subject + "): " + shortText;

    pushDoubtLog(id, author, subject, shortText);

    if (!isAlertEnabled()) return;

    playLoudDoubtSound();
    showToast(title, body);
    showBrowserNotification(id, title, body);
  }

  function checkNewDoubts() {
    if (isChecking) return;
    isChecking = true;

    fetch(DB_URL + "/doubts.json?shallow=true")
      .then(function (r) { return r.json(); })
      .then(function (shallow) {
        if (!shallow || typeof shallow !== "object") {
          if (!initialized) {
            saveJson(SEEN_KEY, []);
            initialized = true;
          }
          return;
        }
        var keys = Object.keys(shallow);
        var seen = loadJson(SEEN_KEY, null);

        // Very first load: remember existing doubts silently without alerting old ones
        if (seen === null) {
          saveJson(SEEN_KEY, keys.slice(-300));
          initialized = true;
          return;
        }

        initialized = true;
        var seenMap = {};
        seen.forEach(function (k) { seenMap[k] = true; });
        var newKeys = keys.filter(function (k) { return !seenMap[k]; });

        if (newKeys.length === 0) return;

        // Fetch only the newly posted doubts
        return Promise.all(newKeys.map(function (id) {
          return fetch(DB_URL + "/doubts/" + encodeURIComponent(id) + ".json")
            .then(function (r) { return r.json(); })
            .then(function (data) { return { id: id, data: data }; })
            .catch(function () { return { id: id, data: null }; });
        })).then(function (items) {
          var updatedSeen = seen.concat(newKeys);
          if (updatedSeen.length > 300) updatedSeen = updatedSeen.slice(-300);
          saveJson(SEEN_KEY, updatedSeen);

          // Alert only the newest 1-2 doubts to avoid sound spam if many arrived offline
          var toAlert = items.filter(function (it) {
            return it.data && !isProbablyMyDoubt(it.data);
          }).slice(-2);

          toAlert.forEach(function (it, idx) {
            setTimeout(function () {
              triggerNewDoubtAlert(it.id, it.data);
            }, idx * 1400);
          });
        });
      })
      .catch(function () {})
      .finally(function () {
        isChecking = false;
      });
  }

  function schedulePoll() {
    if (pollTimer) clearTimeout(pollTimer);
    var ms = document.hidden ? POLL_MS_HIDDEN : POLL_MS_ACTIVE;
    pollTimer = setTimeout(function () {
      checkNewDoubts();
      schedulePoll();
    }, ms);
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      checkNewDoubts();
    }
    schedulePoll();
  });

  function requestPermissionAndEnable() {
    getAudioCtx();
    setAlertEnabled(true);
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then(function () {
        updateControlButtons();
        playLoudDoubtSound();
      }).catch(function () {
        playLoudDoubtSound();
      });
    } else {
      playLoudDoubtSound();
    }
  }

  function createControlBar(idPrefix) {
    var bar = document.createElement("div");
    bar.className = "fb-da-bar";
    bar.id = idPrefix + "Bar";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "fb-da-btn";
    toggle.setAttribute("data-fb-da-toggle", "1");
    toggle.onclick = function () {
      if (isAlertEnabled()) {
        setAlertEnabled(false);
      } else {
        requestPermissionAndEnable();
      }
    };

    var testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.className = "fb-da-btn test";
    testBtn.textContent = "🔊 आवाज़ टेस्ट करें";
    testBtn.onclick = function () {
      getAudioCtx();
      playLoudDoubtSound();
      showToast("🚨 टेस्ट अलर्ट", "नया Doubt आने पर यही तेज़ आवाज़ और नोटिफिकेशन सभी को दिखेगा!");
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then(updateControlButtons).catch(function () {});
      }
    };

    var note = document.createElement("div");
    note.className = "fb-da-note";
    note.setAttribute("data-fb-da-note", "1");

    var sel = document.createElement("select");
    sel.setAttribute("data-fb-da-sound", "1");
    sel.style.cssText = "border-radius:999px;padding:6px 10px;font-size:12px;font-weight:600;border:1px solid rgba(56,189,248,0.45);background:rgba(15,23,42,0.85);color:#f8fafc;width:auto;";
    [
      { val: "bell", label: "🔔 क्रिस्टल बेल" },
      { val: "dingdong", label: "🎵 टिंग-टोंग" },
      { val: "sparkle", label: "✨ स्पार्कल चाइम" }
    ].forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt.val;
      o.textContent = opt.label;
      if (getSoundStyle() === opt.val) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = function () {
      var chosen = sel.value;
      setSoundStyle(chosen);
      document.querySelectorAll("[data-fb-da-sound]").forEach(function (el) { el.value = chosen; });
      getAudioCtx();
      playLoudDoubtSound(chosen);
    };

    bar.appendChild(toggle);
    bar.appendChild(sel);
    bar.appendChild(testBtn);
    bar.appendChild(note);
    return bar;
  }

  function updateControlButtons() {
    var on = isAlertEnabled();
    var perm = ("Notification" in window) ? Notification.permission : "unsupported";

    document.querySelectorAll("[data-fb-da-toggle]").forEach(function (btn) {
      btn.className = "fb-da-btn " + (on ? "on" : "off");
      btn.textContent = on ? "🔔 सभी Alert Sound: ON" : "🔕 सभी Alert Sound: OFF";
    });

    document.querySelectorAll("[data-fb-da-note]").forEach(function (el) {
      if (!on) {
        el.textContent = "अलर्ट बंद है — नए Note, Question या Doubt पर आवाज़ नहीं बजेगी।";
      } else if (perm === "granted") {
        el.textContent = "✓ नए Note, Question और Doubt सभी पर यही साउंड बजेगा।";
      } else if (perm === "denied") {
        el.textContent = "ब्राउज़र नोटिफिकेशन ब्लॉक है — ऐप खुला रहने पर फिर भी तेज़ आवाज़ और बैनर मिलेगा।";
      } else {
        el.textContent = "एक ही सेटिंग से Note, Question और Doubt सभी पर यही आवाज़ बजेगी।";
      }
    });
  }

  function injectControlBars() {
    injectStyles();
    // Remove old sound bar from #doubtScreen if present
    var oldDoubtBar = document.getElementById("fbDaDoubtBar");
    if (oldDoubtBar && oldDoubtBar.parentNode) oldDoubtBar.parentNode.removeChild(oldDoubtBar);

    // Place Alert Sound chooser cleanly inside .side-drawer-panel (NEVER on backdrop!)
    var drawer = document.getElementById("sideDrawer");
    var panel = drawer ? drawer.querySelector(".side-drawer-panel") : null;
    var switchBtn = panel ? panel.querySelector('button[onclick*="openLoginModal"]') : null;
    var logoutBtn = panel ? panel.querySelector("#fbStuLogoutDrawerBtn") : null;
    var anchor = (switchBtn && switchBtn.parentNode === panel) ? switchBtn : (logoutBtn && logoutBtn.parentNode === panel ? logoutBtn : null);
    var existingDrawerBar = document.getElementById("fbDaDrawerBar");
    if (existingDrawerBar && panel) {
      if (anchor) panel.insertBefore(existingDrawerBar, anchor);
      else if (existingDrawerBar.parentNode !== panel) panel.appendChild(existingDrawerBar);
    }
    if (panel && !document.getElementById("fbDaDrawerBar")) {
      var bar = createControlBar("fbDaDrawer");
      bar.style.cssText =
        "width:100%;box-sizing:border-box;margin:8px 0 10px 0;padding:10px 12px;" +
        "border-radius:14px;display:flex;flex-direction:column;gap:8px;align-items:stretch;";
      // Keep inner buttons compact & stacked nicely inside narrow drawer
      var btns = bar.querySelectorAll("button, select");
      for (var i = 0; i < btns.length; i++) {
        btns[i].style.width = "100%";
        btns[i].style.boxSizing = "border-box";
        btns[i].style.justifyContent = "center";
      }
      if (anchor) panel.insertBefore(bar, anchor);
      else panel.appendChild(bar);
    }
    // Always keep Switch / Login Account and Logout Account paired at the very bottom
    if (panel) {
      switchBtn = panel.querySelector('button[onclick*="openLoginModal"]');
      logoutBtn = panel.querySelector("#fbStuLogoutDrawerBtn");
      if (switchBtn && switchBtn.parentNode === panel) panel.appendChild(switchBtn);
      if (logoutBtn && logoutBtn.parentNode === panel) panel.appendChild(logoutBtn);
    }

    var notifScreen = document.getElementById("notifScreen");
    if (notifScreen && !document.getElementById("fbDaNotifBar")) {
      var nh2 = notifScreen.querySelector("h2");
      var nbar = createControlBar("fbDaNotif");
      if (nh2 && nh2.nextSibling) notifScreen.insertBefore(nbar, nh2.nextSibling);
      else notifScreen.appendChild(nbar);
    }

    updateControlButtons();
  }

  // Also show recent live doubt alerts inside Notifications screen
  function prependDoubtLogToNotifFeed() {
    var feed = document.getElementById("notifFeed");
    if (!feed || document.getElementById("fbDaLogBox")) return;
    var logs = loadJson(LOG_KEY, []);
    if (!logs.length) return;

    var box = document.createElement("div");
    box.id = "fbDaLogBox";
    box.className = "fb-da-log-box";

    var head = document.createElement("div");
    head.className = "fb-da-log-head";
    head.textContent = "🚨 हाल ही में पूछे गए Doubts";
    box.appendChild(head);

    logs.slice(0, 10).forEach(function (item) {
      var card = document.createElement("div");
      card.className = "doubt-card";
      card.style.marginBottom = "8px";
      card.style.cursor = "pointer";
      card.onclick = function () {
        if (typeof window.openDoubts === "function") window.openDoubts();
      };
      var msg = document.createElement("strong");
      msg.style.fontSize = "12.5px";
      msg.textContent = item.text;
      var t = document.createElement("p");
      t.style.fontSize = "11px";
      t.style.color = "#94a3b8";
      t.style.marginTop = "3px";
      t.textContent = item.time || "";
      card.appendChild(msg);
      card.appendChild(t);
      box.appendChild(card);
    });

    feed.insertBefore(box, feed.firstChild);
  }

  var origOpenSideMenu = window.openSideMenu;
  if (typeof origOpenSideMenu === "function") {
    window.openSideMenu = function () {
      var r = origOpenSideMenu.apply(this, arguments);
      setTimeout(injectControlBars, 60);
      return r;
    };
  }

  var origOpenNotif = window.openNotifications;
  if (typeof origOpenNotif === "function") {
    window.openNotifications = async function () {
      var res = await origOpenNotif.apply(this, arguments);
      injectControlBars();
      setTimeout(prependDoubtLogToNotifFeed, 120);
      return res;
    };
  }

  function init() {
    injectControlBars();
    checkNewDoubts();
    schedulePoll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
