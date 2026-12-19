/* Focus Board — 3D Flip Student ID Pass & Certificate Card (student_card.js v1)
 * - Ticket-style golden 3D flip card on Home Screen inspired by Aadhaar/ID Pass
 * - Continuous smooth 3D auto-flip every 4.5s + manual flip button (↻)
 * - Metallic shimmer sweep, left/right ticket notches, golden SIM chip SVG
 * - Shows REAL student name, class, unique Focus Board ID, XP, Streak & Accuracy
 * - Tap "View ID Card" to open full-screen verified Student Certificate & Download PNG
 */
(function () {
  "use strict";

  var STREAK_KEY = "fb_study_streak_v1";
  var CARD_ID = "fbStudentFlipWrap";
  var MODAL_ID = "fbIdCardModal";
  var autoTimer = null;
  var isFlipped = false;
  var pausedByUser = false;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function hashCode(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function getStudentData() {
    var name = "Guest Student";
    var cls = "Class 12 Arts";
    try {
      var prof = JSON.parse(localStorage.getItem("studentProfile") || "null");
      if (prof && prof.name && String(prof.name).trim()) name = String(prof.name).trim();
      if (prof && prof.cls && String(prof.cls).trim()) cls = String(prof.cls).trim();
    } catch (e) {}

    var xp = 0;
    try {
      xp = Math.max(0, parseInt(localStorage.getItem("studentXP") || "0", 10) || 0);
    } catch (e) {}

    var streak = 0;
    try {
      var sr = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
      if (sr && sr.count) streak = Math.max(0, parseInt(sr.count, 10) || 0);
    } catch (e) {}

    var acc = 0, solved = 0;
    try {
      var st = JSON.parse(localStorage.getItem("studentStats") || "null");
      if (st) {
        var c = parseInt(st.correct || 0, 10) || 0;
        var w = parseInt(st.wrong || 0, 10) || 0;
        var sk = parseInt(st.skipped || 0, 10) || 0;
        solved = c + w;
        var tot = solved + sk;
        acc = tot > 0 ? Math.round((c / tot) * 100) : 0;
      }
    } catch (e) {}

    var uid = "";
    try {
      uid = localStorage.getItem("focusBoardStudentId") || localStorage.getItem("focusBoardUserKey") || "";
    } catch (e) {}

    var clsCode = cls.indexOf("10") !== -1 ? "10" : "12A";
    var seed = hashCode((uid || name) + "|" + clsCode);
    var numPart = String((seed % 900000) + 100000);
    var fbId = "FB-" + clsCode + "-" + numPart.slice(0, 3) + "-" + numPart.slice(3);

    return {
      name: name,
      cls: cls,
      xp: xp,
      streak: streak,
      acc: acc,
      solved: solved,
      fbId: fbId
    };
  }

  function injectStyles() {
    if (document.getElementById("fbStudentCardCss")) return;
    var css = [
      ".fb-sc-wrap{perspective:1200px;width:100%;margin:6px 0 14px;position:relative;}",
      ".fb-sc-inner{position:relative;width:100%;height:166px;transform-style:preserve-3d;transition:transform 0.85s cubic-bezier(0.22,0.9,0.28,1);}",
      ".fb-sc-inner.is-flipped{transform:rotateY(180deg);}",
      ".fb-sc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;overflow:hidden;box-sizing:border-box;",
      "  padding:14px 18px;display:flex;flex-direction:column;justify-content:space-between;",
      "  background:radial-gradient(120% 95% at 15% 10%, rgba(251,191,36,0.22) 0%, rgba(120,76,12,0.20) 32%, rgba(15,23,42,0.97) 75%);",
      "  border:1.8px solid rgba(250,204,21,0.72);box-shadow:0 10px 26px rgba(0,0,0,0.42), inset 0 0 0 1px rgba(253,224,71,0.16);}",
      ".fb-sc-back{transform:rotateY(180deg);}",
      /* Metallic moving shimmer */
      ".fb-sc-face::after{content:'';position:absolute;top:-20%;left:-60%;width:44%;height:140%;pointer-events:none;",
      "  background:linear-gradient(110deg,transparent 0%,rgba(254,240,138,0.16) 48%,rgba(255,255,255,0.22) 52%,transparent 100%);",
      "  transform:skewX(-18deg);animation:fbScShimmer 3.6s ease-in-out infinite;}",
      "@keyframes fbScShimmer{0%{left:-65%;}60%,100%{left:145%;}}",
      /* Ticket semicircle notches on left & right */
      ".fb-sc-notch-l,.fb-sc-notch-r{position:absolute;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#070b14;border:1.8px solid rgba(250,204,21,0.72);z-index:3;}",
      ".fb-sc-notch-l{left:-11px;}.fb-sc-notch-r{right:-11px;}",
      "body.light-mode .fb-sc-notch-l,body.light-mode .fb-sc-notch-r{background:#f1f5f9;}",
      "body.light-mode .fb-sc-face{background:radial-gradient(120% 95% at 15% 10%, #fef3c7 0%, #fde68a 34%, #1e293b 100%);border-color:#d97706;}",
      ".fb-sc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2;}",
      ".fb-sc-brand{display:flex;align-items:center;gap:10px;min-width:0;}",
      ".fb-sc-medal{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;",
      "  background:radial-gradient(circle at 30% 30%,#fde047,#eab308 55%,#a16207 100%);color:#451a03;font-size:18px;box-shadow:0 3px 12px rgba(234,179,8,0.45);}",
      ".fb-sc-title{font-size:14.5px;font-weight:800;color:#fef9c3;line-height:1.15;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sc-sub{font-size:10.5px;font-weight:600;color:#e2e8f0;opacity:0.86;margin-top:2px;}",
      ".fb-sc-badge{font-size:10px;font-weight:800;color:#fde68a;border:1px solid rgba(250,204,21,0.65);background:rgba(120,53,15,0.42);padding:4px 9px;border-radius:999px;white-space:nowrap;flex-shrink:0;}",
      ".fb-sc-mid{position:relative;z-index:2;margin-top:2px;}",
      ".fb-sc-label{font-size:9.5px;font-weight:800;letter-spacing:1.1px;color:#fbbf24;text-transform:uppercase;}",
      ".fb-sc-name{font-size:19px;font-weight:900;color:#ffffff;margin-top:1px;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 8px rgba(0,0,0,0.45);}",
      ".fb-sc-bot{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2;}",
      ".fb-sc-chip-row{display:flex;align-items:center;gap:9px;min-width:0;}",
      ".fb-sc-chip{width:34px;height:24px;border-radius:6px;flex-shrink:0;background:linear-gradient(135deg,#fde047,#ca8a04);border:1px solid #fef08a;position:relative;box-shadow:0 2px 6px rgba(0,0,0,0.35);}",
      ".fb-sc-chip::before{content:'';position:absolute;inset:4px 5px;border:1px solid rgba(113,63,18,0.55);border-radius:2px;}",
      ".fb-sc-chip::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(113,63,18,0.45);}",
      ".fb-sc-id{font-size:11px;font-weight:700;color:#fef3c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sc-flip-btn{width:32px;height:32px;border-radius:50%;flex-shrink:0;border:1px solid rgba(250,204,21,0.65);background:rgba(15,23,42,0.58);color:#fde047;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;}",
      ".fb-sc-flip-btn:active{transform:scale(0.9);}",
      ".fb-sc-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;position:relative;z-index:2;}",
      ".fb-sc-pill{background:rgba(15,23,42,0.66);border:1px solid rgba(250,204,21,0.38);border-radius:999px;padding:5px 4px;text-align:center;font-size:10.5px;font-weight:800;color:#fef9c3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".fb-sc-cta{position:relative;z-index:2;width:100%;border:none;border-radius:12px;padding:10px 12px;cursor:pointer;font-size:13px;font-weight:900;color:#451a03;",
      "  background:linear-gradient(90deg,#f59e0b,#facc15,#eab308);box-shadow:0 4px 14px rgba(234,179,8,0.38);display:flex;align-items:center;justify-content:center;gap:6px;}",
      ".fb-sc-cta:active{transform:scale(0.98);}",
      /* Modal full-screen certificate */
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:99950;background:rgba(2,6,23,0.82);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}",
      "#" + MODAL_ID + ".open{display:flex;}",
      ".fb-idm-box{width:100%;max-width:380px;background:#0f172a;border:1.5px solid rgba(250,204,21,0.55);border-radius:22px;padding:16px;box-shadow:0 22px 50px rgba(0,0,0,0.6);}",
      ".fb-idm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}",
      ".fb-idm-head h3{margin:0;font-size:15px;font-weight:800;color:#fef08a;}",
      ".fb-idm-close{width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#fff;font-size:18px;cursor:pointer;}",
      ".fb-idm-canvas{width:100%;border-radius:14px;display:block;border:1px solid rgba(250,204,21,0.45);}",
      ".fb-idm-actions{display:flex;gap:10px;margin-top:14px;}",
      ".fb-idm-dl{flex:1;border:none;border-radius:12px;padding:11px;background:linear-gradient(135deg,#f59e0b,#eab308);color:#451a03;font-size:13px;font-weight:900;cursor:pointer;}",
      ".fb-idm-done{border:1px solid rgba(148,163,184,0.35);border-radius:12px;padding:11px 16px;background:#1e293b;color:#f8fafc;font-size:13px;font-weight:700;cursor:pointer;}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "fbStudentCardCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function flipCard(forceState) {
    var inner = document.querySelector("#" + CARD_ID + " .fb-sc-inner");
    if (!inner) return;
    isFlipped = typeof forceState === "boolean" ? forceState : !isFlipped;
    inner.classList.toggle("is-flipped", isFlipped);
  }

  function startAutoFlip() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(function () {
      if (pausedByUser || document.hidden) return;
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      flipCard();
    }, 4500);
  }

  function drawCertificateCanvas(canvas, d) {
    var W = 900, H = 560;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1e1b0d");
    bg.addColorStop(0.45, "#0f172a");
    bg.addColorStop(1, "#090f1d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle golden glow
    var rad = ctx.createRadialGradient(160, 120, 20, 160, 120, 420);
    rad.addColorStop(0, "rgba(251,191,36,0.28)");
    rad.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Double golden border
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    roundRect(ctx, 22, 22, W - 44, H - 44, 28);
    ctx.stroke();

    ctx.strokeStyle = "rgba(253,224,71,0.35)";
    ctx.lineWidth = 2;
    roundRect(ctx, 38, 38, W - 76, H - 76, 20);
    ctx.stroke();

    // Header badge
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(108, 112, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#451a03";
    ctx.font = "900 34px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FB", 108, 114);

    // Title
    ctx.textAlign = "left";
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("FOCUS BOARD", 170, 98);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 20px sans-serif";
    ctx.fillText("Official Student Identity Card • Bihar Board", 170, 132);

    // Verified stamp pill
    ctx.fillStyle = "rgba(22,163,74,0.24)";
    roundRect(ctx, 648, 82, 184, 48, 24);
    ctx.fill();
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2;
    roundRect(ctx, 648, 82, 184, 48, 24);
    ctx.stroke();
    ctx.fillStyle = "#86efac";
    ctx.font = "800 21px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VERIFIED ✓", 740, 108);

    // Divider
    ctx.strokeStyle = "rgba(250,204,21,0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 178);
    ctx.lineTo(W - 64, 178);
    ctx.stroke();

    // Student Details
    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 18px sans-serif";
    ctx.fillText("STUDENT NAME", 68, 224);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 46px sans-serif";
    ctx.fillText(d.name.slice(0, 24), 68, 272);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 17px sans-serif";
    ctx.fillText("CLASS / STREAM", 68, 336);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(d.cls, 68, 372);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 17px sans-serif";
    ctx.fillText("STUDENT ID NUMBER", 470, 336);
    ctx.fillStyle = "#fde047";
    ctx.font = "800 28px monospace";
    ctx.fillText(d.fbId, 470, 372);

    // Stats strip
    var stats = [
      { label: "TOTAL XP", val: "⚡ " + d.xp },
      { label: "STREAK", val: "🔥 " + d.streak + " Days" },
      { label: "ACCURACY", val: "🎯 " + d.acc + "%" }
    ];
    stats.forEach(function (st, i) {
      var bx = 68 + i * 260;
      ctx.fillStyle = "rgba(30,41,59,0.88)";
      roundRect(ctx, bx, 418, 236, 86, 16);
      ctx.fill();
      ctx.strokeStyle = "rgba(250,204,21,0.38)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, bx, 418, 236, 86, 16);
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "800 15px sans-serif";
      ctx.fillText(st.label, bx + 20, 446);
      ctx.fillStyle = "#fef9c3";
      ctx.font = "900 27px sans-serif";
      ctx.fillText(st.val, bx + 20, 480);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  window.fbOpenStudentIdModal = function () {
    injectStyles();
    var d = getStudentData();
    var modal = document.getElementById(MODAL_ID);
    if (!modal) {
      modal = document.createElement("div");
      modal.id = MODAL_ID;
      modal.innerHTML =
        '<div class="fb-idm-box">' +
          '<div class="fb-idm-head">' +
            '<h3>🪪 Focus Board Student ID</h3>' +
            '<button type="button" class="fb-idm-close" id="fbIdmClose">×</button>' +
          '</div>' +
          '<canvas id="fbIdmCanvas" class="fb-idm-canvas"></canvas>' +
          '<div class="fb-idm-actions">' +
            '<button type="button" class="fb-idm-dl" id="fbIdmDl">📥 Download ID Card</button>' +
            '<button type="button" class="fb-idm-done" id="fbIdmDone">बंद करें</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.onclick = function (e) { if (e.target === modal) modal.classList.remove("open"); };
      document.getElementById("fbIdmClose").onclick = function () { modal.classList.remove("open"); };
      document.getElementById("fbIdmDone").onclick = function () { modal.classList.remove("open"); };
      document.getElementById("fbIdmDl").onclick = function () {
        var cv = document.getElementById("fbIdmCanvas");
        if (!cv) return;
        try {
          var a = document.createElement("a");
          a.download = "Focus-Board-ID-" + d.name.replace(/[^a-zA-Z0-9_-]/g, "_") + ".png";
          a.href = cv.toDataURL("image/png");
          document.body.appendChild(a);
          a.click();
          a.remove();
        } catch (err) {
          alert("Screenshot lekar ID card save kar sakte hain.");
        }
      };
    }
    var canvas = document.getElementById("fbIdmCanvas");
    if (canvas) drawCertificateCanvas(canvas, d);
    modal.classList.add("open");
  };

  function renderCard() {
    injectStyles();
    var home = document.getElementById("homeScreen");
    if (!home) return;
    var d = getStudentData();

    var wrap = document.getElementById(CARD_ID);
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = CARD_ID;
      wrap.className = "fb-sc-wrap";
      var profBar = home.querySelector(".profile-bar");
      if (profBar && profBar.nextSibling) home.insertBefore(wrap, profBar.nextSibling);
      else home.insertBefore(wrap, home.firstChild);
    }

    wrap.innerHTML =
      '<div class="fb-sc-inner' + (isFlipped ? " is-flipped" : "") + '">' +
        /* FRONT — Student ID Card */
        '<div class="fb-sc-face fb-sc-front">' +
          '<span class="fb-sc-notch-l"></span><span class="fb-sc-notch-r"></span>' +
          '<div class="fb-sc-top">' +
            '<div class="fb-sc-brand">' +
              '<div class="fb-sc-medal">🏅</div>' +
              '<div style="min-width:0;">' +
                '<div class="fb-sc-title">Focus Board Pass</div>' +
                '<div class="fb-sc-sub">Official Student Identity Card</div>' +
              '</div>' +
            '</div>' +
            '<span class="fb-sc-badge">Verified ✓</span>' +
          '</div>' +
          '<div class="fb-sc-mid">' +
            '<div class="fb-sc-label">Student Name</div>' +
            '<div class="fb-sc-name">' + esc(d.name) + '</div>' +
          '</div>' +
          '<div class="fb-sc-bot">' +
            '<div class="fb-sc-chip-row">' +
              '<div class="fb-sc-chip"></div>' +
              '<div class="fb-sc-id">' + esc(d.cls) + ' • ' + esc(d.fbId) + '</div>' +
            '</div>' +
            '<button type="button" class="fb-sc-flip-btn" data-flip="1" aria-label="Flip Card">↻</button>' +
          '</div>' +
        '</div>' +
        /* BACK — Verified Certificate Stats + Open/Download ID Card */
        '<div class="fb-sc-face fb-sc-back">' +
          '<span class="fb-sc-notch-l"></span><span class="fb-sc-notch-r"></span>' +
          '<div class="fb-sc-top">' +
            '<div class="fb-sc-brand">' +
              '<div class="fb-sc-medal">🎓</div>' +
              '<div style="min-width:0;">' +
                '<div class="fb-sc-title">Focus Board Student</div>' +
                '<div class="fb-sc-sub">Bihar Board • ' + esc(d.cls) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="fb-sc-flip-btn" data-flip="1" aria-label="Flip Card">↻</button>' +
          '</div>' +
          '<div class="fb-sc-pills">' +
            '<div class="fb-sc-pill">⚡ ' + d.xp + ' XP</div>' +
            '<div class="fb-sc-pill">🔥 ' + d.streak + ' Day</div>' +
            '<div class="fb-sc-pill">🎯 ' + d.acc + '% Acc</div>' +
          '</div>' +
          '<button type="button" class="fb-sc-cta" id="fbScOpenCertBtn">🪪 View &amp; Download ID Card →</button>' +
        '</div>' +
      '</div>';

    var flipBtns = wrap.querySelectorAll("[data-flip]");
    flipBtns.forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        pausedByUser = true;
        flipCard();
        setTimeout(function () { pausedByUser = false; }, 6000);
      };
    });

    var openBtn = document.getElementById("fbScOpenCertBtn");
    if (openBtn) {
      openBtn.onclick = function (e) {
        e.stopPropagation();
        window.fbOpenStudentIdModal();
      };
    }
  }

  function init() {
    renderCard();
    startAutoFlip();
    setTimeout(renderCard, 1200);
    setInterval(function () {
      var home = document.getElementById("homeScreen");
      if (!home || home.classList.contains("hidden")) return;
      var wrap = document.getElementById(CARD_ID);
      if (!wrap) { renderCard(); return; }
      var d = getStudentData();
      var nm = wrap.querySelector(".fb-sc-name");
      if (nm && nm.textContent !== d.name) renderCard();
    }, 3000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
