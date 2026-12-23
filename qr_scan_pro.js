/* Focus Board — Live QR Camera Scanner, Public Profile Viewer & Scan History (v=1) */
(function () {
  "use strict";

  var DB_URL = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var HIST_KEY = "fb_qr_scan_history_v1";
  var CSS_ID = "fbQrScanProCss";
  var activeStream = null;
  var scanRafId = 0;
  var scannerRunning = false;

  var V_TICK_SVG =
    '<svg class="fb-prof-vtick" width="23" height="23" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" title="Focus Board Verified Student" aria-label="Verified">' +
      '<defs><linearGradient id="fbPubTickG" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#2563eb"/>' +
      '</linearGradient></defs>' +
      '<path d="M 24.00,2.60 L 25.75,3.98 L 27.04,6.77 L 28.19,8.35 L 29.99,7.56 L 32.49,5.78 L 34.70,5.47 L 35.53,7.54 L 35.25,10.59 L 35.46,12.54 L 37.41,12.75 L 40.46,12.47 L 42.53,13.30 L 42.22,15.51 L 40.44,18.01 L 39.65,19.81 L 41.23,20.96 L 44.02,22.25 L 45.40,24.00 L 44.02,25.75 L 41.23,27.04 L 39.65,28.19 L 40.44,29.99 L 42.22,32.49 L 42.53,34.70 L 40.46,35.53 L 37.41,35.25 L 35.46,35.46 L 35.25,37.41 L 35.53,40.46 L 34.70,42.53 L 32.49,42.22 L 29.99,40.44 L 28.19,39.65 L 27.04,41.23 L 25.75,44.02 L 24.00,45.40 L 22.25,44.02 L 20.96,41.23 L 19.81,39.65 L 18.01,40.44 L 15.51,42.22 L 13.30,42.53 L 12.47,40.46 L 12.75,37.41 L 12.54,35.46 L 10.59,35.25 L 7.54,35.53 L 5.47,34.70 L 5.78,32.49 L 7.56,29.99 L 8.35,28.19 L 6.77,27.04 L 3.98,25.75 L 2.60,24.00 L 3.98,22.25 L 6.77,20.96 L 8.35,19.81 L 7.56,18.01 L 5.78,15.51 L 5.47,13.30 L 7.54,12.47 L 10.59,12.75 L 12.54,12.54 L 12.75,10.59 L 12.47,7.54 L 13.30,5.47 L 15.51,5.78 L 18.01,7.56 L 19.81,8.35 L 20.96,6.77 L 22.25,3.98 Z" fill="url(#fbPubTickG)" stroke="#bae6fd" stroke-width="1.4"/>' +
      '<path d="M16 24.5 L21.6 30.2 L32.8 18.4" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var DEFAULT_AV_SVG =
    '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="50" cy="50" r="50" fill="#e0e7ff"/>' +
      '<path d="M22 92 C24 68 76 68 78 92 Z" fill="#6366f1"/>' +
      '<path d="M40 70 L50 82 L60 70" fill="none" stroke="#fde047" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="43" r="21" fill="#d99a6c"/>' +
      '<path d="M29 41 C29 22 71 22 71 41 C66 32 34 32 29 41 Z" fill="#1e293b"/>' +
      '<circle cx="42" cy="44" r="2.7" fill="#1e293b"/>' +
      '<circle cx="58" cy="44" r="2.7" fill="#1e293b"/>' +
      '<path d="M42 53 Q50 59 58 53" fill="none" stroke="#7c2d12" stroke-width="2.6" stroke-linecap="round"/>' +
    '</svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function injectCss() {
    if (document.getElementById(CSS_ID)) return;
    var css = [
      ".fb-qrs-ov{position:fixed;inset:0;z-index:100200;background:#070b14;color:#f8fafc;display:flex;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;}",
      ".fb-qrs-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 14px;background:linear-gradient(90deg,#252068 0%,#172554 100%);border-bottom:1px solid rgba(165,180,252,0.18);}",
      ".fb-qrs-bar-l{display:flex;align-items:center;gap:10px;}",
      ".fb-qrs-back{width:36px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.1);color:#fff;font-size:20px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}",
      ".fb-qrs-title{font-size:17px;font-weight:800;color:#fff;margin:0;}",
      ".fb-qrs-body{padding:18px 16px 40px;max-width:460px;width:100%;margin:0 auto;box-sizing:border-box;}",
      ".fb-qrs-cam-box{position:relative;width:100%;aspect-ratio:1/1;max-height:340px;background:#020617;border-radius:20px;overflow:hidden;border:2px solid rgba(99,102,241,0.55);display:flex;align-items:center;justify-content:center;box-shadow:0 12px 32px rgba(0,0,0,0.45);}",
      ".fb-qrs-cam-box video{width:100%;height:100%;object-fit:cover;display:block;}",
      ".fb-qrs-frame{position:absolute;inset:18%;border:2.5px solid #fde047;border-radius:18px;box-shadow:0 0 0 999px rgba(2,6,23,0.42);pointer-events:none;}",
      ".fb-qrs-laser{position:absolute;left:18%;right:18%;height:2.5px;background:linear-gradient(90deg,transparent,#38bdf8,#fde047,transparent);animation:fbQrScanLine 2.1s ease-in-out infinite;pointer-events:none;}",
      "@keyframes fbQrScanLine{0%{top:20%;}50%{top:78%;}100%{top:20%;}}",
      ".fb-qrs-status{text-align:center;font-size:12.5px;color:#cbd5e1;margin:12px 0 14px;font-weight:600;min-height:18px;}",
      ".fb-qrs-btn-row{display:flex;gap:10px;margin-bottom:14px;}",
      ".fb-qrs-btn{flex:1;padding:12px 12px;border-radius:13px;border:1px solid rgba(148,163,184,0.32);background:rgba(30,41,59,0.9);color:#f8fafc;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;}",
      ".fb-qrs-btn.gold{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:#fde68a;color:#0f172a;}",
      ".fb-qrs-id-card{background:#0f172a;border:1px solid rgba(148,163,184,0.24);border-radius:16px;padding:14px;margin-bottom:14px;}",
      ".fb-qrs-id-row{display:flex;gap:8px;margin-top:8px;}",
      ".fb-qrs-id-row input{flex:1;min-width:0;padding:10px 12px;border-radius:11px;border:1px solid rgba(148,163,184,0.35);background:#020617;color:#fff;font-size:13.5px;font-weight:700;text-transform:uppercase;}",
      ".fb-qrs-id-row button{padding:10px 16px;border-radius:11px;border:none;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;}",
      ".fb-qrs-safe{font-size:11px;line-height:1.5;color:#86efac;background:rgba(20,83,45,0.28);border:1px solid rgba(74,222,128,0.35);border-radius:12px;padding:9px 11px;}",
      /* Scan History rows */
      ".fb-sh-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;}",
      ".fb-sh-priv-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;background:rgba(20,83,45,0.35);border:1px solid rgba(74,222,128,0.45);color:#86efac;font-size:11px;font-weight:800;cursor:pointer;}",
      ".fb-sh-clr-btn{padding:6px 10px;border-radius:999px;background:rgba(127,29,29,0.32);border:1px solid rgba(248,113,113,0.45);color:#fca5a5;font-size:11px;font-weight:800;cursor:pointer;}",
      ".fb-sh-item{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(148,163,184,0.2);border-radius:13px;padding:10px 12px;margin-bottom:8px;}",
      ".fb-sh-info{min-width:0;flex:1;cursor:pointer;}",
      ".fb-sh-nm{font-size:14px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sh-meta{font-size:11px;color:#94a3b8;margin-top:2px;}",
      ".fb-sh-del{width:34px;height:34px;border-radius:10px;border:1px solid rgba(248,113,113,0.38);background:rgba(127,29,29,0.28);color:#fca5a5;font-size:15px;cursor:pointer;flex-shrink:0;}",
      /* Public Profile View (exact 1000187095.jpg style, NO top 3 buttons) */
      ".fb-pub-top{background:linear-gradient(165deg,#252068 0%,#172554 58%,#111c3a 100%);padding:22px 16px 24px;border-radius:0 0 28px 28px;border-bottom:1.5px solid rgba(251,191,36,0.42);box-shadow:0 12px 30px rgba(0,0,0,0.38);max-width:480px;width:100%;margin:0 auto;box-sizing:border-box;}",
      ".fb-pub-av{width:114px;height:114px;margin:0 auto 12px;border-radius:50%;overflow:hidden;border:3px solid #67d5ff;background:#1e293b;box-shadow:0 0 18px rgba(103,213,255,0.34),0 8px 24px rgba(0,0,0,0.35);}",
      ".fb-pub-av svg,.fb-pub-av img{width:100%;height:100%;display:block;object-fit:cover;border-radius:50%;}",
      ".fb-pub-name-row{display:flex;align-items:center;justify-content:center;gap:7px;margin-bottom:9px;}",
      ".fb-pub-name{font-size:23px;font-weight:900;color:#fff;margin:0;}",
      ".fb-pub-pills{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;}",
      ".fb-pub-pill{font-size:12px;font-weight:800;padding:5px 12px;border-radius:999px;display:inline-flex;align-items:center;gap:5px;}",
      ".fb-pub-pill.lvl{background:rgba(245,158,11,0.2);border:1px solid rgba(251,191,36,0.52);color:#fde047;}",
      ".fb-pub-pill.cls{background:rgba(99,102,241,0.28);border:1px solid rgba(165,180,252,0.5);color:#e0e7ff;}",
      ".fb-pub-id{text-align:center;font-size:11.5px;font-weight:800;color:#93c5fd;letter-spacing:0.6px;margin-bottom:18px;}",
      ".fb-pub-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}",
      ".fb-pub-stat{background:rgba(255,255,255,0.08);border:1px solid rgba(199,210,254,0.24);border-radius:16px;padding:14px 15px;}",
      ".fb-pub-stat-lbl{font-size:11.5px;color:#c7d2fe;font-weight:600;margin-bottom:6px;}",
      ".fb-pub-stat-val{font-size:21px;font-weight:900;color:#ffffff;}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = CSS_ID;
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function stopCamera() {
    scannerRunning = false;
    if (scanRafId) {
      try { cancelAnimationFrame(scanRafId); } catch (e) {}
      scanRafId = 0;
    }
    if (activeStream) {
      try {
        activeStream.getTracks().forEach(function (tr) { tr.stop(); });
      } catch (e) {}
      activeStream = null;
    }
  }

  function getHistory() {
    try {
      var arr = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(arr) {
    try {
      localStorage.setItem(HIST_KEY, JSON.stringify(arr.slice(0, 30)));
    } catch (e) {}
  }

  function pushHistory(entry) {
    if (!entry || !entry.fbId) return;
    var arr = getHistory().filter(function (x) { return x && x.fbId !== entry.fbId; });
    arr.unshift({
      fbId: entry.fbId,
      name: entry.name || "Focus Board Student",
      cls: entry.cls || "12th Arts",
      ts: Date.now()
    });
    saveHistory(arr);
  }

  function extractFbId(rawText) {
    var s = String(rawText || "").trim();
    if (!s) return "";
    var mUrl = s.match(/[?&]verify=([A-Za-z0-9\-]+)/i);
    if (mUrl && mUrl[1]) return mUrl[1].toUpperCase();
    var mId = s.match(/FB-[A-Za-z0-9]+-\d{3}-\d{3}/i);
    if (mId && mId[0]) return mId[0].toUpperCase();
    return s.toUpperCase().replace(/[^A-Z0-9\-]/g, "");
  }

  function formatTime(ts) {
    try {
      var d = new Date(ts);
      return d.toLocaleDateString("hi-IN") + " • " + d.toLocaleTimeString("hi-IN", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  async function fetchPublicProfile(fbId) {
    var id = extractFbId(fbId);
    if (!id) return null;
    try {
      var r = await fetch(DB_URL + "/student_ids/" + encodeURIComponent(id) + ".json");
      if (r && r.ok) {
        var d = await r.json();
        if (d && (d.name || d.fbId)) {
          return {
            fbId: d.fbId || id,
            avatarId: d.avatarId || "",
            name: d.name || "Focus Board Student",
            cls: d.cls || "12th Arts",
            xp: Math.max(0, parseInt(d.xp || 0, 10) || 0),
            streak: Math.max(0, parseInt(d.streak || 0, 10) || 0),
            bestStreak: Math.max(parseInt(d.streak || 0, 10) || 0, parseInt(d.bestStreak || 0, 10) || 0),
            solved: Math.max(0, parseInt(d.solved || 0, 10) || 0),
            acc: (typeof d.acc === "number" ? d.acc + "%" : (d.acc || "0%")),
            level: Math.max(1, parseInt(d.lvlNum || 1, 10) || Math.floor((parseInt(d.xp || 0, 10) || 0) / 500) + 1)
          };
        }
      }
    } catch (e) {}
    return null;
  }

  function openPrivacyInfoModal() {
    injectCss();
    var old = document.getElementById("fbScanPrivInfoModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = document.createElement("div");
    ov.id = "fbScanPrivInfoModal";
    ov.className = "fb-ms-backdrop";
    ov.style.zIndex = "100350";
    ov.innerHTML =
      '<div class="fb-ms-sheet" style="max-width:370px;">' +
        '<div class="fb-ms-head">' +
          '<div><h3>🔒 आपकी प्राइवेसी और सुरक्षा की गारंटी</h3><p>Focus Board Privacy Promise</p></div>' +
          '<button type="button" class="fb-ms-close" id="fbSpiCloseBtn">×</button>' +
        '</div>' +
        '<div style="font-size:12.8px;line-height:1.6;color:#e2e8f0;text-align:left;">' +
          '<p style="margin:0 0 9px;"><b>1. कोई फोटो सेव नहीं होती:</b> जब आप कैमरे से QR कोड स्कैन करते हैं या गैलरी से कोई फोटो चुनते हैं, तो वह फोटो <b>सिर्फ आपके अपने फोन की अस्थायी मेमोरी (RAM)</b> में ही पढ़ी जाती है। स्कैन पूरा होते ही वह तुरंत हट जाती है — <b>हमारी या किसी भी सर्वर (Firebase) पर कोई भी फोटो कभी अपलोड या सेव नहीं होती।</b></p>' +
          '<p style="margin:0 0 9px;"><b>2. कैमरा और गैलरी सुरक्षित हैं:</b> अनुमति देने के बाद भी कैमरा या गैलरी का उपयोग केवल QR कोड पढ़ने के लिए होता है। आपकी बाकी निजी फोटो, वीडियो, फ़ोन नंबर, ईमेल या पासवर्ड को कभी एक्सेस नहीं किया जाता।</p>' +
          '<p style="margin:0 0 9px;"><b>3. स्कैन हिस्ट्री सिर्फ आपके फोन पर रहती है:</b> इस लिस्ट में दिखने वाले नाम और FB ID केवल आपके <b>अपने डिवाइस के ब्राउज़र</b> में सेव होते हैं, किसी सर्वर पर नहीं। आप <b>🗑️ Delete</b> या <b>Clear All</b> दबाकर इन्हें कभी भी हमेशा के लिए हटा सकते हैं।</p>' +
          '<p style="margin:0;"><b>4. पब्लिक पढ़ाई डेटा ही दिखता है:</b> दूसरे छात्र का QR स्कैन करने पर केवल उसका नाम, क्लास, FB ID, Total XP, Streak, Solved सवाल और Accuracy ही दिखाई देते हैं।</p>' +
        '</div>' +
      '</div>';
    var closeIt = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    ov.onclick = function (e) { if (e.target === ov) closeIt(); };
    document.body.appendChild(ov);
    document.getElementById("fbSpiCloseBtn").onclick = closeIt;
  }

  function openScanHistoryModal() {
    injectCss();
    var old = document.getElementById("fbScanHistModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "fbScanHistModal";
    ov.className = "fb-ms-backdrop";
    ov.style.zIndex = "100250";

    function renderList() {
      var list = getHistory();
      var rowsHtml = list.length === 0
        ? '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:24px 10px;">अभी कोई स्कैन हिस्ट्री नहीं है।</div>'
        : list.map(function (it, idx) {
            return (
              '<div class="fb-sh-item">' +
                '<div class="fb-sh-info" data-open-id="' + esc(it.fbId) + '">' +
                  '<div class="fb-sh-nm">' + esc(it.name) + '</div>' +
                  '<div class="fb-sh-meta">' + esc(it.cls) + ' • ' + esc(it.fbId) + (it.ts ? ' • ' + formatTime(it.ts) : '') + '</div>' +
                '</div>' +
                '<button type="button" class="fb-sh-del" data-del-idx="' + idx + '" title="Delete">🗑️</button>' +
              '</div>'
            );
          }).join("");

      ov.innerHTML =
        '<div class="fb-ms-sheet" style="max-width:380px;">' +
          '<div class="fb-ms-head">' +
            '<div><h3>🕒 Scan History</h3><p>केवल आपके फोन पर सेव (बिना फोटो)</p></div>' +
            '<button type="button" class="fb-ms-close" id="fbShCloseBtn">×</button>' +
          '</div>' +
          '<div class="fb-sh-head">' +
            '<button type="button" class="fb-sh-priv-btn" id="fbShPrivBtn">🔒 प्राइवेसी जानकारी</button>' +
            (list.length > 0 ? '<button type="button" class="fb-sh-clr-btn" id="fbShClrBtn">Clear All</button>' : '') +
          '</div>' +
          '<div style="max-height:52vh;overflow-y:auto;">' + rowsHtml + '</div>' +
        '</div>';

      document.getElementById("fbShCloseBtn").onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
      document.getElementById("fbShPrivBtn").onclick = openPrivacyInfoModal;
      var clr = document.getElementById("fbShClrBtn");
      if (clr) {
        clr.onclick = function () {
          saveHistory([]);
          renderList();
        };
      }
      ov.querySelectorAll("[data-del-idx]").forEach(function (btn) {
        btn.onclick = function () {
          var i = parseInt(btn.getAttribute("data-del-idx"), 10);
          var arr = getHistory();
          if (!isNaN(i)) {
            arr.splice(i, 1);
            saveHistory(arr);
            renderList();
          }
        };
      });
      ov.querySelectorAll("[data-open-id]").forEach(function (el) {
        el.onclick = function () {
          var id = el.getAttribute("data-open-id");
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          openPublicProfileView(id);
        };
      });
    }

    ov.onclick = function (e) { if (e.target === ov && ov.parentNode) ov.parentNode.removeChild(ov); };
    document.body.appendChild(ov);
    renderList();
  }

  async function openPublicProfileView(rawId) {
    injectCss();
    stopCamera();
    var oldScan = document.getElementById("fbLiveQrOverlay");
    if (oldScan && oldScan.parentNode) oldScan.parentNode.removeChild(oldScan);

    var fbId = extractFbId(rawId);
    var old = document.getElementById("fbPubProfOverlay");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "fbPubProfOverlay";
    ov.className = "fb-qrs-ov";
    ov.innerHTML =
      '<div class="fb-qrs-bar">' +
        '<div class="fb-qrs-bar-l">' +
          '<button type="button" class="fb-qrs-back" id="fbPubBackBtn" aria-label="Back">←</button>' +
        '</div>' +
      '</div>' +
      '<div id="fbPubBody" style="padding:36px 20px;text-align:center;color:#cbd5e1;font-size:14px;">छात्र की वेरिफाइड प्रोफ़ाइल लोड हो रही है...</div>';
    document.body.appendChild(ov);
    document.getElementById("fbPubBackBtn").onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };

    var data = await fetchPublicProfile(fbId);
    var body = document.getElementById("fbPubBody");
    if (!body) return;
    if (!data) {
      body.innerHTML =
        '<div style="max-width:340px;margin:0 auto;background:#0f172a;border:1px solid rgba(248,113,113,0.4);border-radius:16px;padding:20px;">' +
          '<div style="font-size:32px;margin-bottom:8px;">⚠️</div>' +
          '<div style="font-size:15px;font-weight:800;color:#fca5a5;margin-bottom:6px;">यह ID नहीं मिली</div>' +
          '<div style="font-size:12.5px;color:#cbd5e1;">ID: <b>' + esc(fbId || "-") + '</b><br/>कृपया सही Focus Board QR कोड या FB ID डालें।</div>' +
        '</div>';
      return;
    }

    pushHistory(data);

    var tier = (typeof window.fbGetStreakTier === "function") ? window.fbGetStreakTier(data.bestStreak) : null;
    var badgeSvg = (tier && typeof window.fbRenderStreakBadge === "function") ? window.fbRenderStreakBadge(tier.id, 18) : "";
    var streakChip = tier
      ? '<span class="fb-pub-pill" style="background:rgba(250,204,21,0.16);border:1px solid rgba(251,191,36,0.55);color:#fef08a;">' + badgeSvg + ' ' + esc(tier.name) + '</span>'
      : '';

    body.style.padding = "0 0 36px";
    body.innerHTML =
      '<div class="fb-pub-top">' +
        '<div class="fb-pub-av">' + (function () {
          var avId = data.avatarId || "";
          if (!avId && typeof window.fbGetMyAvatarId === "function") {
            try {
              var myAcct = (localStorage.getItem("fb_account_fbid_v1") || "").trim().toUpperCase();
              var myPerm = (localStorage.getItem("fb_permanent_id_v1") || "").trim();
              var qId = String(data.fbId || "").trim().toUpperCase();
              if (qId && (qId === myAcct || (myPerm && qId.replace(/-/g, "").indexOf(myPerm) !== -1))) {
                avId = window.fbGetMyAvatarId();
              }
            } catch (e) {}
          }
          if (typeof window.fbGetAvatarHtml === "function") {
            return window.fbGetAvatarHtml(avId || "b1");
          }
          return DEFAULT_AV_SVG;
        })() + '</div>' +
        '<div class="fb-pub-name-row">' +
          '<h1 class="fb-pub-name">' + esc(data.name) + '</h1>' +
          V_TICK_SVG +
        '</div>' +
        '<div class="fb-pub-pills">' +
          '<span class="fb-pub-pill lvl">🏅 Level ' + data.level + '</span>' +
          '<span class="fb-pub-pill cls">✅ ' + esc(data.cls) + '</span>' +
          streakChip +
        '</div>' +
        '<div class="fb-pub-id">' + esc(data.fbId) + '</div>' +
        '<div class="fb-pub-grid">' +
          '<div class="fb-pub-stat">' +
            '<div class="fb-pub-stat-lbl">Total XP</div>' +
            '<div class="fb-pub-stat-val">⚡ ' + data.xp + '</div>' +
          '</div>' +
          '<div class="fb-pub-stat">' +
            '<div class="fb-pub-stat-lbl">Current Streak</div>' +
            '<div class="fb-pub-stat-val">🔥 ' + data.streak + ' दिन</div>' +
          '</div>' +
          '<div class="fb-pub-stat">' +
            '<div class="fb-pub-stat-lbl">Questions Solved</div>' +
            '<div class="fb-pub-stat-val">📝 ' + data.solved + '</div>' +
          '</div>' +
          '<div class="fb-pub-stat">' +
            '<div class="fb-pub-stat-lbl">Accuracy</div>' +
            '<div class="fb-pub-stat-val">🎯 ' + esc(data.acc) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div style="max-width:440px;margin:16px auto 0;padding:0 16px;">' +
        '<div class="fb-qrs-safe">🔒 <b>Focus Board Verified Public Profile:</b> केवल पढ़ाई के पब्लिक आँकड़े दिखाए जा रहे हैं। कोई निजी डेटा या फोटो शेयर नहीं की गई।</div>' +
      '</div>';
  }

  async function decodeImageFileLocally(file) {
    if (!file) return "";
    if (!("BarcodeDetector" in window)) return "";
    var url = URL.createObjectURL(file);
    try {
      var img = new Image();
      await new Promise(function (resolve, reject) {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      var canvas = document.createElement("canvas");
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      var detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      var codes = await detector.detect(canvas);
      // Immediately clear image from RAM
      ctx.clearRect(0, 0, w, h);
      canvas.width = 0;
      canvas.height = 0;
      if (codes && codes.length > 0 && codes[0].rawValue) {
        return codes[0].rawValue;
      }
      return "";
    } catch (e) {
      return "";
    } finally {
      try { URL.revokeObjectURL(url); } catch (e) {}
    }
  }

  function openLiveQrScanner() {
    injectCss();
    stopCamera();
    var old = document.getElementById("fbLiveQrOverlay");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "fbLiveQrOverlay";
    ov.className = "fb-qrs-ov";
    ov.innerHTML =
      '<div class="fb-qrs-bar">' +
        '<div class="fb-qrs-bar-l">' +
          '<button type="button" class="fb-qrs-back" id="fbQrsBackBtn" aria-label="Back">←</button>' +
          '<h3 class="fb-qrs-title">📷 Live QR Scanner</h3>' +
        '</div>' +
      '</div>' +
      '<div class="fb-qrs-body">' +
        '<div class="fb-qrs-cam-box" id="fbQrsCamBox">' +
          '<video id="fbQrsVideo" playsinline autoplay muted></video>' +
          '<div class="fb-qrs-frame"></div>' +
          '<div class="fb-qrs-laser"></div>' +
        '</div>' +
        '<div class="fb-qrs-status" id="fbQrsStatus">कैमरा शुरू हो रहा है...</div>' +
        '<div class="fb-qrs-btn-row">' +
          '<button type="button" class="fb-qrs-btn gold" id="fbQrsGalleryBtn">🖼️ गैलरी से QR चुनें</button>' +
          '<button type="button" class="fb-qrs-btn" id="fbQrsHistBtn">🕒 Scan History</button>' +
        '</div>' +
        '<input type="file" id="fbQrsGalleryInput" accept="image/*" style="display:none;" />' +
        '<div class="fb-qrs-id-card">' +
          '<div style="font-size:12px;font-weight:800;color:#cbd5e1;">या सीधे FB ID लिखकर प्रोफ़ाइल देखें:</div>' +
          '<div class="fb-qrs-id-row">' +
            '<input type="text" id="fbQrsIdInput" placeholder="जैसे: FB-12A-842-190" />' +
            '<button type="button" id="fbQrsIdGoBtn">देखें →</button>' +
          '</div>' +
        '</div>' +
        '<div class="fb-qrs-safe">🔒 <b>Zero-Save Privacy:</b> आपका कैमरा या गैलरी फोटो केवल आपके फोन की RAM में पढ़ी जाती है। कहीं भी (Firebase पर भी) कोई फोटो अपलोड या सेव नहीं होती।</div>' +
      '</div>';

    document.body.appendChild(ov);

    var statusEl = document.getElementById("fbQrsStatus");
    var closeScanner = function () {
      stopCamera();
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    document.getElementById("fbQrsBackBtn").onclick = closeScanner;
    document.getElementById("fbQrsHistBtn").onclick = function () {
      openScanHistoryModal();
    };
    document.getElementById("fbQrsIdGoBtn").onclick = function () {
      var v = (document.getElementById("fbQrsIdInput").value || "").trim();
      if (!v) return;
      openPublicProfileView(v);
    };

    var galInput = document.getElementById("fbQrsGalleryInput");
    document.getElementById("fbQrsGalleryBtn").onclick = function () {
      galInput.click();
    };
    galInput.onchange = async function () {
      var f = galInput.files && galInput.files[0];
      if (!f) return;
      statusEl.textContent = "फोटो में QR कोड पढ़ा जा रहा है (सिर्फ आपके फोन में)...";
      var raw = await decodeImageFileLocally(f);
      galInput.value = "";
      if (raw) {
        statusEl.textContent = "✓ QR मिल गया!";
        openPublicProfileView(raw);
      } else {
        statusEl.textContent = "इस फोटो में साफ QR कोड नहीं मिला — कृपया दूसरी फोटो या FB ID डालें।";
      }
    };

    // Start live rear camera
    (async function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = "इस ब्राउज़र में लाइव कैमरा सपोर्ट नहीं है — गैलरी से QR चुनें या FB ID डालें।";
        return;
      }
      try {
        var stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
        activeStream = stream;
        var video = document.getElementById("fbQrsVideo");
        if (!video) { stopCamera(); return; }
        video.srcObject = stream;
        await video.play();
        if (!("BarcodeDetector" in window)) {
          statusEl.textContent = "लाइव कैमरा खुला है। ऑटो QR रीडर न हो तो गैलरी फोटो या FB ID से खोलें।";
          return;
        }
        statusEl.textContent = "दूसरे फोन का Focus Board QR कोड फ्रेम के अंदर लाएँ...";
        var detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        scannerRunning = true;
        var lastTick = 0;
        var tick = async function (now) {
          if (!scannerRunning) return;
          if (now - lastTick > 220 && video.readyState >= 2) {
            lastTick = now;
            try {
              var found = await detector.detect(video);
              if (found && found.length > 0 && found[0].rawValue) {
                statusEl.textContent = "✓ QR मिल गया! प्रोफ़ाइल खुल रही है...";
                openPublicProfileView(found[0].rawValue);
                return;
              }
            } catch (e) {}
          }
          scanRafId = requestAnimationFrame(tick);
        };
        scanRafId = requestAnimationFrame(tick);
      } catch (err) {
        statusEl.textContent = "कैमरा अनुमति नहीं मिली — आप गैलरी से QR फोटो या FB ID से देख सकते हैं।";
      }
    })();
  }

  window.fbOpenLiveQrScanner = openLiveQrScanner;
  window.fbOpenPublicProfileView = openPublicProfileView;
  window.fbOpenScanHistoryModal = openScanHistoryModal;
  window.fbOpenScanPrivacyInfo = openPrivacyInfoModal;
})();
