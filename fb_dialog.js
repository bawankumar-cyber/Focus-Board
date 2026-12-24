/* Focus Board — Custom Professional Dialog System (fb_dialog.js v1)
 * - Replaces ugly browser alert() / confirm() boxes ("bawankumar-cyber.github.io says")
 *   with sleek Focus Board Dark/Light theme modals across the entire app.
 * - Zero edits needed to script.js, result.js, or ai_bubble.js.
 * - Supports window.fbAlert(msg, opts) and window.fbConfirm(msg, opts) -> Promise<boolean>.
 */
(function () {
  "use strict";
  if (window.__fbDialogInstalled) return;
  window.__fbDialogInstalled = true;

  var CSS_ID = "fbDialogStyles";
  var OVL_ID = "fbDialogOverlay";
  var _nativeConfirm = window.confirm ? window.confirm.bind(window) : function () { return true; };
  var _nativeAlert = window.alert ? window.alert.bind(window) : function () {};
  var _bypassConfirmOnce = false;
  var _queue = [];
  var _active = false;

  function injectStyles() {
    if (document.getElementById(CSS_ID)) return;
    var css = [
      "#" + OVL_ID + "{position:fixed;inset:0;z-index:2147483000;background:rgba(2,6,23,0.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;opacity:0;transition:opacity 0.18s ease;}",
      "#" + OVL_ID + ".open{opacity:1;}",
      ".fb-dlg-card{width:100%;max-width:360px;background:linear-gradient(175deg,#131d35 0%,#0b1222 100%);color:#f8fafc;border:1px solid rgba(99,102,241,0.38);border-radius:22px;padding:22px 20px 18px;box-sizing:border-box;box-shadow:0 24px 56px rgba(0,0,0,0.58),0 0 0 1px rgba(148,163,184,0.1);transform:translateY(12px) scale(0.96);transition:transform 0.2s cubic-bezier(0.22,1,0.36,1);text-align:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Devanagari',sans-serif;}",
      "#" + OVL_ID + ".open .fb-dlg-card{transform:translateY(0) scale(1);}",
      "body.light-mode .fb-dlg-card{background:linear-gradient(175deg,#ffffff 0%,#f8fafc 100%);color:#0f172a;border-color:rgba(99,102,241,0.28);box-shadow:0 20px 50px rgba(15,23,42,0.22);}",
      ".fb-dlg-card.warn{border-color:rgba(245,158,11,0.48);}",
      ".fb-dlg-card.danger{border-color:rgba(244,63,94,0.5);}",
      ".fb-dlg-card.ok{border-color:rgba(34,197,94,0.45);}",
      ".fb-dlg-icon{width:54px;height:54px;margin:0 auto 12px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;background:rgba(99,102,241,0.18);border:1.5px solid rgba(129,140,248,0.42);}",
      ".fb-dlg-card.warn .fb-dlg-icon{background:rgba(245,158,11,0.16);border-color:rgba(251,191,36,0.48);}",
      ".fb-dlg-card.danger .fb-dlg-icon{background:rgba(244,63,94,0.16);border-color:rgba(251,113,133,0.48);}",
      ".fb-dlg-card.ok .fb-dlg-icon{background:rgba(34,197,94,0.16);border-color:rgba(74,222,128,0.45);}",
      ".fb-dlg-title{margin:0 0 8px;font-size:17px;font-weight:800;letter-spacing:0.2px;color:#ffffff;}",
      "body.light-mode .fb-dlg-title{color:#0f172a;}",
      ".fb-dlg-msg{margin:0;font-size:13.5px;line-height:1.55;color:#cbd5e1;white-space:pre-line;word-break:break-word;}",
      "body.light-mode .fb-dlg-msg{color:#334155;}",
      ".fb-dlg-stats{display:flex;gap:8px;justify-content:center;margin:14px 0 4px;}",
      ".fb-dlg-chip{flex:1;padding:8px 10px;border-radius:12px;background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.2);font-size:12px;font-weight:800;}",
      "body.light-mode .fb-dlg-chip{background:#f1f5f9;border-color:#cbd5e1;}",
      ".fb-dlg-chip small{display:block;font-size:10px;font-weight:700;color:#94a3b8;margin-bottom:2px;}",
      ".fb-dlg-chip.done{color:#4ade80;border-color:rgba(74,222,128,0.32);}",
      ".fb-dlg-chip.left{color:#fbbf24;border-color:rgba(251,191,36,0.35);}",
      ".fb-dlg-actions{display:flex;gap:10px;margin-top:18px;}",
      ".fb-dlg-btn{flex:1;padding:11px 14px;border-radius:13px;font-size:13.5px;font-weight:800;cursor:pointer;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.85);color:#e2e8f0;transition:transform 0.12s ease,opacity 0.12s ease;}",
      ".fb-dlg-btn:active{transform:scale(0.96);}",
      "body.light-mode .fb-dlg-btn{background:#e2e8f0;color:#0f172a;border-color:#cbd5e1;}",
      ".fb-dlg-btn.primary{background:linear-gradient(135deg,#6366f1,#4f46e5);border-color:rgba(165,180,252,0.5);color:#ffffff;box-shadow:0 6px 16px rgba(79,70,229,0.38);}",
      ".fb-dlg-btn.warn{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:rgba(253,224,71,0.5);color:#111827;box-shadow:0 6px 16px rgba(217,119,6,0.35);}",
      ".fb-dlg-btn.danger{background:linear-gradient(135deg,#ef4444,#dc2626);border-color:rgba(252,165,165,0.5);color:#ffffff;box-shadow:0 6px 16px rgba(220,38,38,0.35);}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = CSS_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function detectMeta(msg, isConfirm) {
    var s = String(msg || "");
    var tone = "info";
    var icon = isConfirm ? "❓" : "ℹ️";
    var title = isConfirm ? "पुष्टि करें" : "Focus Board";

    if (/chhute|submit|टेस्ट|test/i.test(s)) {
      tone = "warn";
      icon = "📝";
      title = "टेस्ट Submit करें?";
    } else if (/reset|रीसेट|delete|डिलीट|हटा/i.test(s)) {
      tone = "danger";
      icon = "🗑️";
      title = "कृपया पुष्टि करें";
    } else if (/lock|लॉक|password|पासवर्ड/i.test(s)) {
      tone = "info";
      icon = "🔒";
      title = "सुरक्षा सूचना";
    } else if (/galat|गलत|error|dikkat|दिक्कत|failed|nahin mila|नहीं मिला/i.test(s)) {
      tone = "danger";
      icon = "⚠️";
      title = "ध्यान दें";
    } else if (/welcome|copy|installed|badal gaya|हटा दिया|वेरीफ़ाई|success|हो गया|सफल/i.test(s)) {
      tone = "ok";
      icon = "✅";
      title = "हो गया!";
    } else if (/install|chrome|dots|ऐप/i.test(s)) {
      tone = "info";
      icon = "📲";
      title = "Focus Board इंस्टॉल करें";
    }
    return { tone: tone, icon: icon, title: title };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function getExamCounts() {
    try {
      var btns = document.querySelectorAll(".pal-btn");
      if (btns && btns.length > 0) {
        var total = btns.length;
        var answered = 0;
        for (var i = 0; i < btns.length; i++) {
          var cl = " " + (btns[i].className || "") + " ";
          if (cl.indexOf(" pal-answered ") !== -1 || cl.indexOf(" pal-ans-mark ") !== -1) answered++;
        }
        return { total: total, answered: answered, unanswered: Math.max(0, total - answered) };
      }
    } catch (e) {}
    return null;
  }

  function nextInQueue() {
    if (_active || _queue.length === 0) return;
    _active = true;
    var item = _queue.shift();
    showDialog(item.opts, item.resolve);
  }

  function showDialog(opts, resolve) {
    injectStyles();
    var old = document.getElementById(OVL_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var isConfirm = !!opts.isConfirm;
    var meta = detectMeta(opts.message, isConfirm);
    var tone = opts.tone || meta.tone;
    var icon = opts.icon || meta.icon;
    var title = opts.title || meta.title;
    var okText = opts.okText || (isConfirm ? "हाँ, आगे बढ़ें" : "ठीक है");
    var cancelText = opts.cancelText || "वापस जाएँ";
    var okClass = tone === "danger" ? "danger" : (tone === "warn" ? "warn" : "primary");

    var chipsHtml = "";
    if (opts.stats && typeof opts.stats.total === "number" && opts.stats.total > 0) {
      chipsHtml =
        '<div class="fb-dlg-stats">' +
          '<div class="fb-dlg-chip done"><small>हल किए गए</small>✅ ' + opts.stats.answered + '</div>' +
          '<div class="fb-dlg-chip left"><small>छूटे हुए</small>⏳ ' + opts.stats.unanswered + '</div>' +
        '</div>';
    }

    var ov = document.createElement("div");
    ov.id = OVL_ID;
    ov.innerHTML =
      '<div class="fb-dlg-card ' + tone + '" role="dialog" aria-modal="true">' +
        '<div class="fb-dlg-icon">' + icon + '</div>' +
        '<h3 class="fb-dlg-title">' + esc(title) + '</h3>' +
        '<p class="fb-dlg-msg">' + esc(opts.message) + '</p>' +
        chipsHtml +
        '<div class="fb-dlg-actions">' +
          (isConfirm ? '<button type="button" class="fb-dlg-btn" id="fbDlgCancelBtn">' + esc(cancelText) + '</button>' : '') +
          '<button type="button" class="fb-dlg-btn ' + okClass + '" id="fbDlgOkBtn">' + esc(okText) + '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add("open"); });

    function close(val) {
      ov.classList.remove("open");
      setTimeout(function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        _active = false;
        resolve(val);
        nextInQueue();
      }, 160);
    }

    var okBtn = ov.querySelector("#fbDlgOkBtn");
    var cBtn = ov.querySelector("#fbDlgCancelBtn");
    if (okBtn) okBtn.onclick = function () { close(true); };
    if (cBtn) cBtn.onclick = function () { close(false); };
    ov.onclick = function (e) {
      if (e.target === ov) close(!isConfirm);
    };
  }

  function fbAlert(message, opts) {
    return new Promise(function (resolve) {
      _queue.push({ opts: Object.assign({ message: String(message || ""), isConfirm: false }, opts || {}), resolve: resolve });
      nextInQueue();
    });
  }

  function fbConfirm(message, opts) {
    return new Promise(function (resolve) {
      _queue.push({ opts: Object.assign({ message: String(message || ""), isConfirm: true }, opts || {}), resolve: resolve });
      nextInQueue();
    });
  }

  window.fbAlert = fbAlert;
  window.fbConfirm = fbConfirm;

  // Replace EVERY browser alert() across the entire app
  window.alert = function (msg) {
    fbAlert(msg);
  };

  // Safe bypass wrapper for native confirm (only used internally after custom modal OK)
  window.confirm = function (msg) {
    if (_bypassConfirmOnce) {
      _bypassConfirmOnce = false;
      return true;
    }
    return _nativeConfirm(msg);
  };

  function runWithConfirmBypass(fn) {
    _bypassConfirmOnce = true;
    try {
      return fn();
    } finally {
      setTimeout(function () { _bypassConfirmOnce = false; }, 120);
    }
  }

  // Upgrade Submit Test modal (zero edits to result.js!)
  function hookSubmitExamTest() {
    if (typeof window.submitExamTest !== "function" || window.submitExamTest.__fbWrapped) return;
    var origSubmit = window.submitExamTest;
    var wrapped = async function (auto) {
      if (auto) return origSubmit.apply(this, arguments);
      var counts = getExamCounts();
      if (!counts) {
        // Parse unanswered directly by letting a dry probe run? Better: always show clean confirm.
        var okGeneric = await fbConfirm("क्या आप यह टेस्ट अभी Submit करना चाहते हैं?", {
          title: "टेस्ट Submit करें?",
          icon: "📝",
          tone: "warn",
          okText: "हाँ, Submit करें",
          cancelText: "वापस जाएँ"
        });
        if (!okGeneric) return;
        return runWithConfirmBypass(function () { return origSubmit.call(this, false); }.bind(this));
      }
      if (counts.unanswered > 0) {
        var self = this;
        var okLeft = await fbConfirm(
          "अभी " + counts.unanswered + " सवाल छूटे हुए हैं। क्या आप टेस्ट Submit करना चाहते हैं?",
          {
            title: "टेस्ट Submit करें?",
            icon: "📝",
            tone: "warn",
            stats: counts,
            okText: "हाँ, Submit करें",
            cancelText: "वापस जाएँ"
          }
        );
        if (!okLeft) return;
        return runWithConfirmBypass(function () { return origSubmit.call(self, false); });
      }
      return origSubmit.apply(this, arguments);
    };
    wrapped.__fbWrapped = true;
    window.submitExamTest = wrapped;
  }

  // Upgrade Reset Performance modal (zero edits to script.js!)
  function hookResetPerformance() {
    if (typeof window.resetPerformance !== "function" || window.resetPerformance.__fbWrapped) return;
    var origReset = window.resetPerformance;
    var wrappedReset = async function () {
      var ok = await fbConfirm("क्या आप अपना पूरा Performance रिकॉर्ड (Solved, Sahi, Galat, Skip) रीसेट करना चाहते हैं?", {
        title: "Performance रीसेट करें?",
        icon: "🗑️",
        tone: "danger",
        okText: "हाँ, रीसेट करें",
        cancelText: "नहीं, रहने दें"
      });
      if (!ok) return;
      return runWithConfirmBypass(function () { return origReset(); });
    };
    wrappedReset.__fbWrapped = true;
    window.resetPerformance = wrappedReset;
  }

  // Extra safety: capture clicks on Submit Test button even if DOM/script reloads late
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button, [role="button"]') : null;
    if (!btn) return;
    var oc = btn.getAttribute("onclick") || "";
    var txt = (btn.textContent || "").trim();
    if (/submitExamTest/i.test(oc) || /^submit test$/i.test(txt)) {
      hookSubmitExamTest();
    } else if (/resetPerformance/i.test(oc)) {
      hookResetPerformance();
    }
  }, true);

  function init() {
    injectStyles();
    hookSubmitExamTest();
    hookResetPerformance();
    // Re-check briefly in case result.js / script.js loaded async or late
    setTimeout(function () { hookSubmitExamTest(); hookResetPerformance(); }, 600);
    setTimeout(function () { hookSubmitExamTest(); hookResetPerformance(); }, 1800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
