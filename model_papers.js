/* Focus Board — Model Papers Module (model_papers.js v5)
 * - Adds a matching "Model Paper" card directly on #homeScreen:
 *     BELOW #homeScreen .subject-grid (below English/subject cards)
 *     ABOVE .doubt-main-btn (Ask a Doubt)
 * - Does NOT modify the 3-line side drawer menu at all.
 * - Strict Class 10th & Class 12th Arts separation:
 *     Firebase RTDB: /notes/_model_papers_12 and /notes/_model_papers_10
 *     Local Cache:   fb_model_papers_v1_12 and fb_model_papers_v1_10
 * - Reads real student class via window.fbGetActiveClassKey() ("10" | "12")
 *   so Class 10th students ALWAYS open Class 10th papers directly and
 *   Class 12th students ALWAYS open Class 12th papers directly.
 * - Admin-only Class 10th / Class 12th switcher inside Model Papers view
 *   + Class selector inside Add / Edit modal (switches subjects dynamically).
 * - Strict targetClass & subject filter prevents 12th papers from leaking into 10th.
 * - Supports Google Drive PDF links (in-app /preview modal + open externally).
 */
(function () {
  "use strict";

  if (window.__fbModelPapersLoaded) return;
  window.__fbModelPapersLoaded = true;

  var DB_BASE = "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";
  var ADMIN_BADGE_KEY = "focusBoardIsAdmin";
  var ADMIN_LOGOUT_KEY = "fb_admin_logged_out_v1";
  var STYLE_ID = "fbModelPapersStyle";
  var HOME_CARD_ID = "fbModelPaperHomeCard";
  var OVERLAY_ID = "fbModelPaperOverlay";

  var SUBJECTS_12 = [
    { key: "History", label: "History", hi: "इतिहास", icon: "🏛️" },
    { key: "Geography", label: "Geography", hi: "भूगोल", icon: "🌍" },
    { key: "Political Science", label: "Political Science", hi: "राजनीति विज्ञान", icon: "⚖️" },
    { key: "Hindi", label: "Hindi", hi: "हिंदी", icon: "📖" },
    { key: "English", label: "English", hi: "अंग्रेज़ी", icon: "🔤" },
    { key: "Home Science", label: "Home Science", hi: "गृह विज्ञान", icon: "🏠" }
  ];

  var SUBJECTS_10 = [
    { key: "Science", label: "Science", hi: "विज्ञान", icon: "🔬" },
    { key: "Social Science", label: "Social Science", hi: "सामाजिक विज्ञान", icon: "🌍" },
    { key: "Mathematics", label: "Mathematics", hi: "गणित", icon: "📐" },
    { key: "Hindi", label: "Hindi", hi: "हिंदी", icon: "📖" },
    { key: "English", label: "English", hi: "अंग्रेज़ी", icon: "🔤" },
    { key: "Sanskrit", label: "Sanskrit", hi: "संस्कृत", icon: "🕉️" }
  ];

  var SUBJECTS_12_ONLY = {
    "History": true,
    "Geography": true,
    "Political Science": true,
    "Home Science": true
  };

  var SUBJECTS_10_ONLY = {
    "Science": true,
    "Social Science": true,
    "Mathematics": true,
    "Sanskrit": true
  };

  var state = {
    papers: [],
    homePapersCount: 0,
    loading: false,
    filterSub: "ALL",
    adminClass: null,
    editingId: null,
    editingOriginClass: null,
    activeSolPaper: null
  };

  function normalizeClass(val) {
    var s = String(val == null ? "" : val).toLowerCase().trim();
    if (s === "10" || s === "10th" || s.indexOf("10") !== -1) return "10th";
    return "12th";
  }

  function getActiveClass() {
    try {
      if (typeof window.fbGetActiveClassKey === "function") {
        return String(window.fbGetActiveClassKey()) === "10" ? "10th" : "12th";
      }
      if (typeof window.fbGetActiveClass === "function") {
        return normalizeClass(window.fbGetActiveClass());
      }
      var keys = ["fb_selected_class", "fbSelectedClass", "selectedClass", "fb_active_class_v1"];
      for (var i = 0; i < keys.length; i++) {
        var raw = localStorage.getItem(keys[i]);
        if (raw && String(raw).indexOf("10") !== -1) return "10th";
        if (raw && String(raw).indexOf("12") !== -1) return "12th";
      }
      var profRaw = localStorage.getItem("studentProfile");
      if (profRaw) {
        var p = JSON.parse(profRaw);
        var cls = p && (p.cls || p.class || p.studentClass);
        if (cls) return normalizeClass(cls);
      }
    } catch (e) {}
    return "12th";
  }

  function isAdmin() {
    try {
      if (localStorage.getItem(ADMIN_LOGOUT_KEY) === "1") return false;
      return localStorage.getItem(ADMIN_BADGE_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function getViewClass() {
    if (isAdmin() && (state.adminClass === "10th" || state.adminClass === "12th")) {
      return state.adminClass;
    }
    return getActiveClass();
  }

  function getSubjects(cls) {
    return (cls || getViewClass()) === "10th" ? SUBJECTS_10 : SUBJECTS_12;
  }

  function getDbNode(cls) {
    return (cls || getViewClass()) === "10th" ? "notes/_model_papers_10" : "notes/_model_papers_12";
  }

  function getCacheKey(cls) {
    return (cls || getViewClass()) === "10th" ? "fb_model_papers_v1_10" : "fb_model_papers_v1_12";
  }

  function isPaperAllowedForClass(item, cls) {
    if (!item || typeof item !== "object") return false;
    var tc = item.targetClass ? normalizeClass(item.targetClass) : "";
    if (tc && tc !== cls) return false;
    var sub = String(item.subject || "").trim();
    if (cls === "10th" && SUBJECTS_12_ONLY[sub]) return false;
    if (cls === "12th" && SUBJECTS_10_ONLY[sub]) return false;
    return true;
  }


  function getAiGuruLogoSrc() {
    var img = document.querySelector("#aiGuruFloat img, .aig-avatar-wrap img, .aig-think-avatar-pic img");
    return img && img.src ? img.src : "";
  }
  function aiGuruIconHtml(sizePx) {
    var sz = sizePx || 20;
    var src = getAiGuruLogoSrc();
    if (src) {
      return '<img src="' + src + '" alt="AI Guru" class="fb-mp-ai-logo" style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;flex-shrink:0;pointer-events:none;" />';
    }
    return '<span class="fb-mp-ai-slot" data-size="' + sz + '" style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:' + Math.max(9, Math.round(sz * 0.44)) + 'px;font-weight:900;background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;flex-shrink:0;vertical-align:middle;">AI</span>';
  }
  function hydrateAiGuruIcons(root) {
    var src = getAiGuruLogoSrc();
    if (!src) return;
    (root || document).querySelectorAll(".fb-mp-ai-slot").forEach(function (el) {
      var sz = el.getAttribute("data-size") || "20";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "AI Guru";
      img.className = "fb-mp-ai-logo";
      img.style.cssText = "width:" + sz + "px;height:" + sz + "px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;flex-shrink:0;pointer-events:none;";
      el.parentNode.replaceChild(img, el);
    });
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toDrivePreviewUrl(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    var m = u.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return "https://drive.google.com/file/d/" + m[1] + "/preview";
    var m2 = u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m2 && m2[1] && u.indexOf("drive.google.com") !== -1) {
      return "https://drive.google.com/file/d/" + m2[1] + "/preview";
    }
    return u;
  }

  function toDriveOpenUrl(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    return u;
  }

  function findSubjectMeta(key, cls) {
    var list = getSubjects(cls);
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    var other = cls === "10th" ? SUBJECTS_12 : SUBJECTS_10;
    for (var j = 0; j < other.length; j++) {
      if (other[j].key === key) return other[j];
    }
    return { key: key || "Other", label: key || "Other", hi: "", icon: "📄" };
  }

  function hasAnySolution(p) {
    if (!p) return false;
    return !!String(p.answerPdfUrl || "").trim();
  }

  function loadCache(cls) {
    var targetCls = cls || getViewClass();
    try {
      var raw = localStorage.getItem(getCacheKey(targetCls));
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (item) {
        return isPaperAllowedForClass(item, targetCls);
      });
    } catch (e) {
      return [];
    }
  }

  function saveCache(list, cls) {
    var targetCls = cls || getViewClass();
    try {
      localStorage.setItem(getCacheKey(targetCls), JSON.stringify(list || []));
    } catch (e) {}
  }

  function updateHomeBadge() {
    var badge = document.getElementById("fbMpHomeCount");
    if (!badge) return;
    var cnt = state.homePapersCount || 0;
    badge.textContent = cnt > 0 ? cnt + " PDF" : "PDF • हल";
  }

  function fetchPapers(cls, isHomeOnly) {
    var targetCls = cls || getViewClass();
    if (!isHomeOnly) state.loading = true;
    var url = DB_BASE + "/" + getDbNode(targetCls) + ".json?t=" + Date.now();
    return fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var list = [];
        if (data && typeof data === "object") {
          Object.keys(data).forEach(function (id) {
            var item = data[id];
            if (item && typeof item === "object" && (item.title || item.driveUrl)) {
              item.id = id;
              if (isPaperAllowedForClass(item, targetCls)) {
                list.push(item);
              }
            }
          });
        }
        list.sort(function (a, b) {
          return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
        });
        saveCache(list, targetCls);

        if (targetCls === getActiveClass()) {
          state.homePapersCount = list.length;
          updateHomeBadge();
        }
        if (!isHomeOnly && targetCls === getViewClass()) {
          state.papers = list;
          state.loading = false;
          var ov = document.getElementById(OVERLAY_ID);
          if (ov && !ov.classList.contains("fb-mp-hidden")) {
            renderList();
          }
        }
      })
      .catch(function () {
        if (!isHomeOnly && targetCls === getViewClass()) {
          state.loading = false;
          var ov = document.getElementById(OVERLAY_ID);
          if (ov && !ov.classList.contains("fb-mp-hidden")) {
            renderList();
          }
        }
      });
  }

  function toast(msg) {
    var old = document.getElementById("fbMpToast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "fbMpToast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      if (el && el.parentNode) el.remove();
    }, 2400);
  }

  /* ---------- STYLES ---------- */
  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + HOME_CARD_ID + "{" +
        "width:100%;margin:10px 0 12px 0;padding:15px 16px;" +
        "border:1px solid rgba(129,140,248,0.45);border-radius:16px;" +
        "background:linear-gradient(135deg,#312e81 0%,#4f46e5 52%,#0284c7 100%);" +
        "color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;" +
        "cursor:pointer;text-align:left;box-shadow:0 8px 20px rgba(49,46,129,0.38);" +
        "transition:transform .16s ease,box-shadow .16s ease;" +
      "}" +
      "#" + HOME_CARD_ID + ":active{transform:scale(0.985);}" +
      ".fb-mp-hc-left{display:flex;align-items:center;gap:12px;min-width:0;}" +
      ".fb-mp-hc-ico{width:44px;height:44px;border-radius:13px;background:rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:center;font-size:23px;flex-shrink:0;}" +
      ".fb-mp-hc-title{font-size:16px;font-weight:800;letter-spacing:.2px;line-height:1.2;}" +
      ".fb-mp-hc-sub{font-size:12px;color:rgba(255,255,255,0.88);margin-top:3px;font-weight:600;}" +
      ".fb-mp-hc-right{display:flex;align-items:center;gap:8px;flex-shrink:0;}" +
      ".fb-mp-hc-badge{font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;background:rgba(15,23,42,0.32);border:1px solid rgba(255,255,255,0.28);white-space:nowrap;}" +
      ".fb-mp-hc-arrow{font-size:18px;font-weight:800;opacity:.92;}" +

      ".fb-mp-hidden{display:none!important;}" +
      "#" + OVERLAY_ID + "{" +
        "position:fixed;inset:0;z-index:9940;background:#0b1220;color:#f1f5f9;" +
        "display:flex;flex-direction:column;overflow:hidden;font-family:inherit;" +
      "}" +
      "body.light-mode #" + OVERLAY_ID + ",body.light-theme #" + OVERLAY_ID + ",[data-theme='light'] #" + OVERLAY_ID + "{background:#f1f5f9;color:#0f172a;}" +
      ".fb-mp-header{" +
        "display:flex;align-items:center;justify-content:space-between;gap:10px;" +
        "padding:12px 14px;background:rgba(15,23,42,0.96);border-bottom:1px solid rgba(148,163,184,0.18);flex-shrink:0;" +
      "}" +
      "body.light-mode .fb-mp-header,body.light-theme .fb-mp-header,[data-theme='light'] .fb-mp-header{background:#ffffff;border-bottom-color:#e2e8f0;}" +
      ".fb-mp-hleft{display:flex;align-items:center;gap:10px;min-width:0;}" +
      ".fb-mp-back{width:38px;height:38px;border-radius:11px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.75);color:#f8fafc;font-size:19px;font-weight:800;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-mp-back,body.light-theme .fb-mp-back,[data-theme='light'] .fb-mp-back{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-mp-htitle{font-size:17px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".fb-mp-hsub{font-size:11px;color:#94a3b8;font-weight:600;}" +
      ".fb-mp-add-btn{padding:8px 12px;border:none;border-radius:11px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;}" +

      ".fb-mp-adm-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 14px 2px 14px;flex-shrink:0;}" +
      ".fb-mp-adm-tab{padding:9px 10px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.78);color:#cbd5e1;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .15s ease;}" +
      "body.light-mode .fb-mp-adm-tab,body.light-theme .fb-mp-adm-tab,[data-theme='light'] .fb-mp-adm-tab{background:#fff;color:#334155;border-color:#cbd5e1;}" +
      ".fb-mp-adm-tab.active{background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;border-color:transparent;box-shadow:0 4px 12px rgba(245,158,11,0.32);}" +

      ".fb-mp-chips{display:flex;gap:8px;overflow-x:auto;padding:10px 14px;flex-shrink:0;-webkit-overflow-scrolling:touch;}" +
      ".fb-mp-chips::-webkit-scrollbar{display:none;}" +
      ".fb-mp-chip{padding:7px 13px;border-radius:999px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.72);color:#cbd5e1;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-mp-chip,body.light-theme .fb-mp-chip,[data-theme='light'] .fb-mp-chip{background:#fff;color:#334155;border-color:#cbd5e1;}" +
      ".fb-mp-chip.active{background:linear-gradient(135deg,#4f46e5,#0284c7);color:#fff;border-color:transparent;}" +

      ".fb-mp-body{flex:1;overflow-y:auto;padding:4px 14px 28px 14px;}" +
      ".fb-mp-empty{margin-top:34px;text-align:center;padding:24px 16px;border-radius:16px;background:rgba(30,41,59,0.55);border:1px dashed rgba(148,163,184,0.32);}" +
      "body.light-mode .fb-mp-empty,body.light-theme .fb-mp-empty,[data-theme='light'] .fb-mp-empty{background:#fff;border-color:#cbd5e1;}" +
      ".fb-mp-empty-ico{font-size:38px;margin-bottom:8px;}" +
      ".fb-mp-empty-t{font-size:15px;font-weight:800;margin-bottom:5px;}" +
      ".fb-mp-empty-d{font-size:12.5px;color:#94a3b8;line-height:1.5;}" +

      ".fb-mp-card{background:#131d31;border:1px solid rgba(148,163,184,0.2);border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 6px 16px rgba(0,0,0,0.22);}" +
      "body.light-mode .fb-mp-card,body.light-theme .fb-mp-card,[data-theme='light'] .fb-mp-card{background:#fff;border-color:#e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.06);}" +
      ".fb-mp-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}" +
      ".fb-mp-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px;}" +
      ".fb-mp-tag{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(79,70,229,0.22);color:#c7d2fe;}" +
      "body.light-mode .fb-mp-tag,body.light-theme .fb-mp-tag,[data-theme='light'] .fb-mp-tag{background:#eef2ff;color:#4338ca;}" +
      ".fb-mp-tag.ok{background:rgba(16,185,129,0.2);color:#6ee7b7;}" +
      "body.light-mode .fb-mp-tag.ok,body.light-theme .fb-mp-tag.ok,[data-theme='light'] .fb-mp-tag.ok{background:#ecfdf5;color:#047857;}" +
      ".fb-mp-tag.yr{background:rgba(245,158,11,0.18);color:#fde68a;}" +
      "body.light-mode .fb-mp-tag.yr,body.light-theme .fb-mp-tag.yr,[data-theme='light'] .fb-mp-tag.yr{background:#fffbeb;color:#b45309;}" +
      ".fb-mp-tag.cls{background:rgba(14,165,233,0.18);color:#7dd3fc;}" +
      "body.light-mode .fb-mp-tag.cls,body.light-theme .fb-mp-tag.cls,[data-theme='light'] .fb-mp-tag.cls{background:#e0f2fe;color:#0369a1;}" +
      ".fb-mp-title{font-size:15px;font-weight:800;line-height:1.35;margin-bottom:11px;}" +
      ".fb-mp-adm-icons{display:flex;gap:6px;flex-shrink:0;}" +
      ".fb-mp-icon-btn{width:30px;height:30px;border-radius:9px;border:1px solid rgba(148,163,184,0.26);background:rgba(30,41,59,0.7);color:#e2e8f0;font-size:13px;cursor:pointer;}" +
      "body.light-mode .fb-mp-icon-btn,body.light-theme .fb-mp-icon-btn,[data-theme='light'] .fb-mp-icon-btn{background:#f8fafc;color:#334155;border-color:#cbd5e1;}" +
      ".fb-mp-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}" +
      ".fb-mp-act{border:none;border-radius:11px;padding:10px 8px;font-size:12.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;}" +
      ".fb-mp-act.pdf{background:rgba(56,189,248,0.16);color:#7dd3fc;border:1px solid rgba(56,189,248,0.34);}" +
      "body.light-mode .fb-mp-act.pdf,body.light-theme .fb-mp-act.pdf,[data-theme='light'] .fb-mp-act.pdf{background:#e0f2fe;color:#0369a1;border-color:#7dd3fc;}" +
      ".fb-mp-act.ai{background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;box-shadow:0 4px 12px rgba(79,70,229,0.32);}" +

      ".fb-mp-modal-bg{position:fixed;inset:0;z-index:9960;background:rgba(2,6,23,0.82);display:flex;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(4px);}" +
      ".fb-mp-modal{width:100%;max-width:520px;max-height:92vh;background:#0f172a;color:#f1f5f9;border:1px solid rgba(148,163,184,0.28);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;}" +
      "body.light-mode .fb-mp-modal,body.light-theme .fb-mp-modal,[data-theme='light'] .fb-mp-modal{background:#fff;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-mp-modal.full{max-width:720px;height:90vh;}" +
      ".fb-mp-mhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(148,163,184,0.2);flex-shrink:0;}" +
      ".fb-mp-mtitle{font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".fb-mp-mclose{width:34px;height:34px;border-radius:10px;border:1px solid rgba(148,163,184,0.25);background:rgba(30,41,59,0.8);color:#fff;font-size:16px;font-weight:800;cursor:pointer;flex-shrink:0;}" +
      "body.light-mode .fb-mp-mclose,body.light-theme .fb-mp-mclose,[data-theme='light'] .fb-mp-mclose{background:#f1f5f9;color:#0f172a;}" +
      ".fb-mp-mbody{flex:1;overflow-y:auto;padding:14px;}" +
      ".fb-mp-iframe{width:100%;height:100%;border:none;background:#fff;}" +
      ".fb-mp-pdf-bar{display:flex;gap:8px;padding:10px 14px;border-top:1px solid rgba(148,163,184,0.2);flex-shrink:0;}" +
      ".fb-mp-pdf-bar a,.fb-mp-pdf-bar button{flex:1;text-align:center;text-decoration:none;border:none;border-radius:11px;padding:10px;font-size:12.5px;font-weight:800;cursor:pointer;}" +
      ".fb-mp-pdf-ext{background:#0284c7;color:#fff;}" +
      ".fb-mp-pdf-ai{background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;}" +

      ".fb-mp-ai-card{background:linear-gradient(145deg,rgba(99,102,241,0.16),rgba(14,165,233,0.12));border:1px solid rgba(129,140,248,0.38);border-radius:16px;padding:16px;margin-top:4px;text-align:center;}" +
      "body.light-mode .fb-mp-ai-card,body.light-theme .fb-mp-ai-card,[data-theme='light'] .fb-mp-ai-card{background:linear-gradient(145deg,#eef2ff,#e0f2fe);border-color:#c7d2fe;}" +
      ".fb-mp-ai-av{width:54px;height:54px;border-radius:16px;background:linear-gradient(135deg,#6366f1,#0284c7);color:#fff;font-size:28px;display:flex;align-items:center;justify-content:center;margin:0 auto 10px auto;box-shadow:0 6px 16px rgba(79,70,229,0.35);}" +
      ".fb-mp-ai-t{font-size:15.5px;font-weight:800;margin-bottom:6px;line-height:1.35;}" +
      ".fb-mp-ai-d{font-size:13px;color:#cbd5e1;line-height:1.58;margin-bottom:14px;}" +
      "body.light-mode .fb-mp-ai-d,body.light-theme .fb-mp-ai-d,[data-theme='light'] .fb-mp-ai-d{color:#334155;}" +
      ".fb-mp-open-ans{width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 6px 16px rgba(16,185,129,0.3);}" +
      ".fb-mp-ext-ans{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;margin-top:9px;padding:11px;border-radius:12px;background:rgba(56,189,248,0.16);color:#7dd3fc;border:1px solid rgba(56,189,248,0.36);font-size:13px;font-weight:800;text-decoration:none;}" +
      "body.light-mode .fb-mp-ext-ans,body.light-theme .fb-mp-ext-ans,[data-theme='light'] .fb-mp-ext-ans{background:#e0f2fe;color:#0369a1;border-color:#7dd3fc;}" +
      ".fb-mp-ask-ai{width:100%;margin-top:12px;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#6366f1,#0284c7);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;}" +

      ".fb-mp-lbl{display:block;font-size:12px;font-weight:700;color:#cbd5e1;margin:10px 0 4px 0;}" +
      "body.light-mode .fb-mp-lbl,body.light-theme .fb-mp-lbl,[data-theme='light'] .fb-mp-lbl{color:#334155;}" +
      ".fb-mp-inp,.fb-mp-sel,.fb-mp-ta{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#f8fafc;padding:9px 11px;font-size:13px;font-family:inherit;}" +
      "body.light-mode .fb-mp-inp,body.light-mode .fb-mp-sel,body.light-mode .fb-mp-ta,body.light-theme .fb-mp-inp,body.light-theme .fb-mp-sel,body.light-theme .fb-mp-ta{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}" +
      ".fb-mp-save-btn{width:100%;margin-top:14px;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:14px;font-weight:800;cursor:pointer;}" +
      "#fbMpToast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9999;background:#0f172a;color:#fff;border:1px solid rgba(148,163,184,0.35);padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:700;box-shadow:0 8px 22px rgba(0,0,0,0.4);max-width:90vw;text-align:center;}";
    document.head.appendChild(st);
  }

  /* ---------- HOME SCREEN CARD ---------- */
  function ensureHomeCard() {
    var home = document.getElementById("homeScreen");
    if (!home) return;
    var grid = home.querySelector(".subject-grid");
    var doubtBtn = home.querySelector(".doubt-main-btn");
    if (!grid && !doubtBtn) return;

    var card = document.getElementById(HOME_CARD_ID);
    if (!card) {
      card = document.createElement("button");
      card.type = "button";
      card.id = HOME_CARD_ID;
      card.innerHTML =
        '<div class="fb-mp-hc-left">' +
          '<div class="fb-mp-hc-ico">📄</div>' +
          '<div>' +
            '<div class="fb-mp-hc-title">Model Paper</div>' +
            '<div class="fb-mp-hc-sub">Bihar Board PDF • AI Guru हल</div>' +
          '</div>' +
        '</div>' +
        '<div class="fb-mp-hc-right">' +
          '<span class="fb-mp-hc-badge" id="fbMpHomeCount">PDF • हल</span>' +
          '<span class="fb-mp-hc-arrow">→</span>' +
        '</div>';
      card.addEventListener("click", openModelPapers);
    }

    if (doubtBtn && doubtBtn.parentNode) {
      if (card.nextElementSibling !== doubtBtn) {
        doubtBtn.parentNode.insertBefore(card, doubtBtn);
      }
    } else if (grid && grid.parentNode) {
      if (grid.nextElementSibling !== card) {
        grid.parentNode.insertBefore(card, grid.nextElementSibling);
      }
    }
    updateHomeBadge();
  }

  /* ---------- MAIN OVERLAY ---------- */
  function ensureOverlay() {
    var ov = document.getElementById(OVERLAY_ID);
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = OVERLAY_ID;
    ov.className = "fb-mp-hidden";
    ov.innerHTML =
      '<div class="fb-mp-header">' +
        '<div class="fb-mp-hleft">' +
          '<button type="button" class="fb-mp-back" id="fbMpCloseBtn" aria-label="Back">←</button>' +
          '<div>' +
            '<div class="fb-mp-htitle">📄 Model Papers</div>' +
            '<div class="fb-mp-hsub" id="fbMpClassLbl">Class 12 Arts • Bihar Board</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="fb-mp-add-btn fb-mp-hidden" id="fbMpAddBtn">+ Add Paper</button>' +
      '</div>' +
      '<div class="fb-mp-adm-tabs fb-mp-hidden" id="fbMpAdminClassTabs">' +
        '<button type="button" class="fb-mp-adm-tab" data-cls="10th">🎒 Class 10th</button>' +
        '<button type="button" class="fb-mp-adm-tab" data-cls="12th">🎓 Class 12th</button>' +
      '</div>' +
      '<div class="fb-mp-chips" id="fbMpChips"></div>' +
      '<div class="fb-mp-body" id="fbMpBody"></div>';
    document.body.appendChild(ov);

    ov.querySelector("#fbMpCloseBtn").addEventListener("click", closeModelPapers);
    ov.querySelector("#fbMpAddBtn").addEventListener("click", function () {
      openAdminModal(null);
    });
    ov.querySelectorAll("#fbMpAdminClassTabs .fb-mp-adm-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        if (!isAdmin()) return;
        var nextCls = tab.getAttribute("data-cls") === "10th" ? "10th" : "12th";
        if (state.adminClass === nextCls) return;
        state.adminClass = nextCls;
        state.filterSub = "ALL";
        renderAdminClassTabs();
        renderChips();
        state.papers = loadCache(nextCls);
        renderList();
        fetchPapers(nextCls, false);
      });
    });
    return ov;
  }

  function renderAdminClassTabs() {
    var wrap = document.getElementById("fbMpAdminClassTabs");
    if (!wrap) return;
    var adm = isAdmin();
    wrap.classList.toggle("fb-mp-hidden", !adm);
    if (!adm) return;
    var cur = getViewClass();
    wrap.querySelectorAll(".fb-mp-adm-tab").forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-cls") === cur);
    });
  }

  function renderChips() {
    var wrap = document.getElementById("fbMpChips");
    if (!wrap) return;
    var subs = getSubjects(getViewClass());
    var html = '<button type="button" class="fb-mp-chip' + (state.filterSub === "ALL" ? " active" : "") + '" data-sub="ALL">सभी विषय</button>';
    subs.forEach(function (s) {
      var act = state.filterSub === s.key ? " active" : "";
      html += '<button type="button" class="fb-mp-chip' + act + '" data-sub="' + esc(s.key) + '">' + s.icon + " " + esc(s.label) + "</button>";
    });
    wrap.innerHTML = html;
    wrap.querySelectorAll(".fb-mp-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.filterSub = btn.getAttribute("data-sub") || "ALL";
        renderChips();
        renderList();
      });
    });
  }

  function renderList() {
    var body = document.getElementById("fbMpBody");
    var addBtn = document.getElementById("fbMpAddBtn");
    var clsLbl = document.getElementById("fbMpClassLbl");
    if (!body) return;

    var adm = isAdmin();
    var viewCls = getViewClass();
    renderAdminClassTabs();
    if (addBtn) addBtn.classList.toggle("fb-mp-hidden", !adm);
    if (clsLbl) {
      clsLbl.textContent = viewCls === "10th"
        ? (adm ? "Admin View • Class 10th • Bihar Board" : "Class 10 • Bihar Board")
        : (adm ? "Admin View • Class 12 Arts • Bihar Board" : "Class 12 Arts • Bihar Board");
    }

    var filtered = state.papers.filter(function (p) {
      if (!isPaperAllowedForClass(p, viewCls)) return false;
      if (state.filterSub === "ALL") return true;
      return p.subject === state.filterSub;
    });

    if (!filtered.length) {
      body.innerHTML =
        '<div class="fb-mp-empty">' +
          '<div class="fb-mp-empty-ico">📄</div>' +
          '<div class="fb-mp-empty-t">' + (state.loading ? "मॉडल पेपर लोड हो रहे हैं..." : (viewCls === "10th" ? "Class 10th के लिए अभी कोई मॉडल पेपर नहीं है" : "Class 12th के लिए अभी कोई मॉडल पेपर नहीं है")) + '</div>' +
          '<div class="fb-mp-empty-d">' +
            (adm
              ? 'ऊपर "+ Add Paper" दबाकर ' + (viewCls === "10th" ? "Class 10th" : "Class 12th") + ' का प्रश्न PDF और पूरा हल PDF (Google Drive) लिंक जोड़ें।'
              : 'जल्द ही यहाँ सभी विषयों के Bihar Board मॉडल पेपर और AI Guru हल उपलब्ध होंगे।') +
          '</div>' +
        '</div>';
      return;
    }

    var html = "";
    filtered.forEach(function (p) {
      var meta = findSubjectMeta(p.subject, viewCls);
      var solved = hasAnySolution(p);
      html +=
        '<div class="fb-mp-card" data-id="' + esc(p.id) + '">' +
          '<div class="fb-mp-card-top">' +
            '<div style="min-width:0;flex:1;">' +
              '<div class="fb-mp-tags">' +
                '<span class="fb-mp-tag">' + meta.icon + " " + esc(p.subject) + '</span>' +
                '<span class="fb-mp-tag cls">' + (viewCls === "10th" ? "Class 10th" : "Class 12th") + '</span>' +
                (p.year ? '<span class="fb-mp-tag yr">' + esc(p.year) + '</span>' : "") +
                '<span class="fb-mp-tag' + (solved ? " ok" : "") + '">' + (solved ? "✓ हल PDF तैयार" : "AI चैट तैयार") + '</span>' +
              '</div>' +
              '<div class="fb-mp-title">' + esc(p.title || "Model Paper") + '</div>' +
            '</div>' +
            (adm
              ? '<div class="fb-mp-adm-icons">' +
                  '<button type="button" class="fb-mp-icon-btn" data-act="edit" data-id="' + esc(p.id) + '" title="Edit">✏️</button>' +
                  '<button type="button" class="fb-mp-icon-btn" data-act="del" data-id="' + esc(p.id) + '" title="Delete">🗑️</button>' +
                '</div>'
              : "") +
          '</div>' +
          '<div class="fb-mp-actions">' +
            '<button type="button" class="fb-mp-act pdf" data-act="pdf" data-id="' + esc(p.id) + '">📄 पेपर खोलें</button>' +
            '<button type="button" class="fb-mp-act ai" data-act="ai" data-id="' + esc(p.id) + '">' + aiGuruIconHtml(20) + ' AI Guru हल</button>' +
          '</div>' +
        '</div>';
    });
    body.innerHTML = html;
    hydrateAiGuruIcons(body);

    body.querySelectorAll("button[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var act = btn.getAttribute("data-act");
        var paper = findPaper(id);
        if (!paper) return;
        if (act === "pdf") openPdfModal(paper);
        else if (act === "ai") openSolutionModal(paper);
        else if (act === "edit") openAdminModal(paper);
        else if (act === "del") deletePaper(paper);
      });
    });
  }

  function findPaper(id) {
    for (var i = 0; i < state.papers.length; i++) {
      if (state.papers[i].id === id) return state.papers[i];
    }
    return null;
  }

  function openModelPapers() {
    ensureStyles();
    var ov = ensureOverlay();
    state.filterSub = "ALL";
    state.adminClass = getActiveClass();
    var viewCls = getViewClass();
    ov.classList.remove("fb-mp-hidden");
    renderAdminClassTabs();
    renderChips();
    state.papers = loadCache(viewCls);
    renderList();
    fetchPapers(viewCls, false);
    try { history.pushState({ fbMp: true }, ""); } catch (e) {}
  }

  function closeModelPapers() {
    var ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.classList.add("fb-mp-hidden");
  }

  /* ---------- PDF PREVIEW MODAL ---------- */
  function openPdfModal(paper) {
    var old = document.getElementById("fbMpPdfModal");
    if (old) old.remove();
    var rawUrl = toDriveOpenUrl(paper.driveUrl);
    var previewUrl = toDrivePreviewUrl(rawUrl);
    if (!rawUrl) {
      toast("इस मॉडल पेपर का PDF लिंक अभी नहीं जुड़ा है।");
      return;
    }

    var bg = document.createElement("div");
    bg.id = "fbMpPdfModal";
    bg.className = "fb-mp-modal-bg";
    bg.innerHTML =
      '<div class="fb-mp-modal full">' +
        '<div class="fb-mp-mhead">' +
          '<div class="fb-mp-mtitle">📄 ' + esc(paper.title) + '</div>' +
          '<button type="button" class="fb-mp-mclose" id="fbMpPdfClose">✕</button>' +
        '</div>' +
        '<div class="fb-mp-mbody" style="padding:0;">' +
          '<iframe class="fb-mp-iframe" src="' + esc(previewUrl) + '" allow="autoplay"></iframe>' +
        '</div>' +
        '<div class="fb-mp-pdf-bar">' +
          '<a class="fb-mp-pdf-ext" href="' + esc(rawUrl) + '" target="_blank" rel="noopener">↗ बाहर खोलें / डाउनलोड</a>' +
          '<button type="button" class="fb-mp-pdf-ai" id="fbMpPdfToAi">' + (paper.isAnswerPdf ? "💬 AI Guru से पूछें" : aiGuruIconHtml(18) + ' AI Guru हल') + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bg);
    hydrateAiGuruIcons(bg);

    bg.querySelector("#fbMpPdfClose").addEventListener("click", function () { bg.remove(); });
    bg.addEventListener("click", function (ev) { if (ev.target === bg) bg.remove(); });
    bg.querySelector("#fbMpPdfToAi").addEventListener("click", function () {
      bg.remove();
      if (paper.isAnswerPdf) {
        askAiGuruForPaper(paper, "पूरा मॉडल पेपर");
      } else {
        openSolutionModal(paper);
      }
    });
  }

  /* ---------- AI GURU SOLVED PDF MODAL ---------- */
  function openSolutionModal(paper) {
    state.activeSolPaper = paper;
    var old = document.getElementById("fbMpSolModal");
    if (old) old.remove();

    var ansRaw = toDriveOpenUrl(paper.answerPdfUrl);
    var bodyHtml = "";
    if (ansRaw) {
      bodyHtml =
        '<div class="fb-mp-ai-card">' +
          '<div class="fb-mp-ai-av" style="padding:0;overflow:hidden;border-radius:50%;">' + aiGuruIconHtml(54) + '</div>' +
          '<div class="fb-mp-ai-t">AI Guru: इस मॉडल पेपर का पूरा हल तैयार है!</div>' +
          '<div class="fb-mp-ai-d">' +
            '<strong>' + esc(paper.title) + '</strong> के सभी <strong>Objective, Short (लघु) और Long (दीर्घ)</strong> प्रश्नों का पूरा हल PDF में उपलब्ध है। नीचे क्लिक करके तुरंत खोलें या डाउनलोड करें।' +
          '</div>' +
          '<button type="button" class="fb-mp-open-ans" id="fbMpOpenAnsPdfBtn">📄 पूरा हल PDF खोलें</button>' +
          '<a class="fb-mp-ext-ans" href="' + esc(ansRaw) + '" target="_blank" rel="noopener">↗ Google Drive में खोलें / डाउनलोड</a>' +
          '<button type="button" class="fb-mp-ask-ai" id="fbMpAskAiGuruBtn">💬 AI Guru से अलग सवाल पूछें</button>' +
        '</div>';
    } else {
      bodyHtml =
        '<div class="fb-mp-ai-card">' +
          '<div class="fb-mp-ai-av" style="padding:0;overflow:hidden;border-radius:50%;">' + aiGuruIconHtml(54) + '</div>' +
          '<div class="fb-mp-ai-t">Solved PDF लिंक अभी नहीं जुड़ा है</div>' +
          '<div class="fb-mp-ai-d">' +
            'जल्द ही इस मॉडल पेपर का पूरा हल PDF यहाँ जोड़ा जाएगा। तब तक नीचे बटन दबाकर सीधे <strong>AI Guru</strong> से किसी भी प्रश्न का हल पूछ सकते हैं।' +
          '</div>' +
          '<button type="button" class="fb-mp-ask-ai" id="fbMpAskAiGuruBtn">💬 AI Guru से सवाल पूछें</button>' +
        '</div>';
    }

    var bg = document.createElement("div");
    bg.id = "fbMpSolModal";
    bg.className = "fb-mp-modal-bg";
    bg.innerHTML =
      '<div class="fb-mp-modal">' +
        '<div class="fb-mp-mhead">' +
          '<div class="fb-mp-mtitle">' + aiGuruIconHtml(20) + ' AI Guru हल — ' + esc(paper.title) + '</div>' +
          '<button type="button" class="fb-mp-mclose" id="fbMpSolClose">✕</button>' +
        '</div>' +
        '<div class="fb-mp-mbody">' + bodyHtml + '</div>' +
      '</div>';
    document.body.appendChild(bg);
    hydrateAiGuruIcons(bg);

    bg.querySelector("#fbMpSolClose").addEventListener("click", function () { bg.remove(); });
    bg.addEventListener("click", function (ev) { if (ev.target === bg) bg.remove(); });

    var openAnsBtn = bg.querySelector("#fbMpOpenAnsPdfBtn");
    if (openAnsBtn) {
      openAnsBtn.addEventListener("click", function () {
        bg.remove();
        openPdfModal({
          id: paper.id,
          subject: paper.subject,
          year: paper.year,
          title: paper.title + " — पूरा हल",
          driveUrl: paper.answerPdfUrl,
          isAnswerPdf: true
        });
      });
    }

    var askBtn = bg.querySelector("#fbMpAskAiGuruBtn");
    if (askBtn) {
      askBtn.addEventListener("click", function () {
        askAiGuruForPaper(paper, "पूरा मॉडल पेपर");
      });
    }
  }

  function askAiGuruForPaper(paper, tabLabel) {
    var sm = document.getElementById("fbMpSolModal");
    if (sm) sm.remove();
    closeModelPapers();

    var clsText = getViewClass() === "10th" ? "Bihar Board Class 10" : "Bihar Board Class 12 Arts";
    var prompt =
      clsText + " के \"" + paper.subject + "\" विषय के मॉडल पेपर \"" + paper.title +
      (paper.year ? " (" + paper.year + ")" : "") + "\" के " + tabLabel +
      " का सटीक और बोर्ड परीक्षा में लिखने लायक पूरा हल हिंदी में बताओ। मैं प्रश्न की फोटो या सवाल नंबर भी भेज रहा हूँ।";

    try {
      if (typeof window.switchBottomTab === "function") {
        window.switchBottomTab("ai");
      }
      setTimeout(function () {
        if (typeof window.askQuickGuru === "function") {
          window.askQuickGuru(prompt);
        } else {
          var inp = document.getElementById("aiGuruInput");
          if (inp) {
            inp.value = prompt;
            if (typeof window.askAiGuru === "function") window.askAiGuru();
          }
        }
      }, 220);
    } catch (e) {}
  }

  /* ---------- ADMIN ADD / EDIT MODAL ---------- */
  function buildSubjectOptions(cls, selectedKey) {
    var subs = getSubjects(cls);
    var opts = "";
    subs.forEach(function (s) {
      var sel = (selectedKey === s.key) ? " selected" : "";
      opts += '<option value="' + esc(s.key) + '"' + sel + ">" + s.icon + " " + esc(s.label) + "</option>";
    });
    return opts;
  }

  function openAdminModal(paper) {
    if (!isAdmin()) {
      toast("सिर्फ़ Admin ही मॉडल पेपर जोड़ या बदल सकते हैं।");
      return;
    }
    var viewCls = getViewClass();
    var initialCls = paper && paper.targetClass ? normalizeClass(paper.targetClass) : viewCls;
    state.editingId = paper ? paper.id : null;
    state.editingOriginClass = paper ? viewCls : null;

    var old = document.getElementById("fbMpAdminModal");
    if (old) old.remove();

    var bg = document.createElement("div");
    bg.id = "fbMpAdminModal";
    bg.className = "fb-mp-modal-bg";
    bg.innerHTML =
      '<div class="fb-mp-modal">' +
        '<div class="fb-mp-mhead">' +
          '<div class="fb-mp-mtitle">' + (paper ? "✏️ Edit Model Paper" : "➕ नया Model Paper जोड़ें") + '</div>' +
          '<button type="button" class="fb-mp-mclose" id="fbMpAdmClose">✕</button>' +
        '</div>' +
        '<div class="fb-mp-mbody">' +
          '<label class="fb-mp-lbl">कक्षा चुनें (Class 10th / Class 12th)</label>' +
          '<select class="fb-mp-sel" id="fbMpFClass">' +
            '<option value="10th"' + (initialCls === "10th" ? " selected" : "") + '>🎒 Class 10th (कक्षा 10वीं)</option>' +
            '<option value="12th"' + (initialCls === "12th" ? " selected" : "") + '>🎓 Class 12th Arts (कक्षा 12वीं)</option>' +
          '</select>' +

          '<label class="fb-mp-lbl">विषय चुनें (Subject)</label>' +
          '<select class="fb-mp-sel" id="fbMpFSub">' + buildSubjectOptions(initialCls, paper ? paper.subject : "") + '</select>' +

          '<label class="fb-mp-lbl">मॉडल पेपर का नाम (Title)</label>' +
          '<input class="fb-mp-inp" id="fbMpFTitle" placeholder="जैसे: History Official Model Paper Set 1" value="' + esc(paper ? paper.title : "") + '">' +

          '<label class="fb-mp-lbl">साल / सेट (Optional)</label>' +
          '<input class="fb-mp-inp" id="fbMpFYear" placeholder="जैसे: 2027 • Official" value="' + esc(paper ? (paper.year || "") : "") + '">' +

          '<label class="fb-mp-lbl">प्रश्न पेपर PDF लिंक (Google Drive)</label>' +
          '<input class="fb-mp-inp" id="fbMpFUrl" placeholder="https://drive.google.com/file/d/.../view" value="' + esc(paper ? (paper.driveUrl || "") : "") + '">' +

          '<label class="fb-mp-lbl">Solved Answer PDF लिंक — पूरा हल (Google Drive, Optional)</label>' +
          '<input class="fb-mp-inp" id="fbMpFAnsUrl" placeholder="https://drive.google.com/file/d/.../view" value="' + esc(paper ? (paper.answerPdfUrl || "") : "") + '">' +

          '<button type="button" class="fb-mp-save-btn" id="fbMpFSave">💾 सेव करें</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bg);
    hydrateAiGuruIcons(bg);

    var clsSel = bg.querySelector("#fbMpFClass");
    var subSel = bg.querySelector("#fbMpFSub");
    clsSel.addEventListener("change", function () {
      var chosen = clsSel.value === "10th" ? "10th" : "12th";
      subSel.innerHTML = buildSubjectOptions(chosen, "");
    });

    bg.querySelector("#fbMpAdmClose").addEventListener("click", function () { bg.remove(); });
    bg.addEventListener("click", function (ev) { if (ev.target === bg) bg.remove(); });
    bg.querySelector("#fbMpFSave").addEventListener("click", function () {
      savePaperFromForm(bg);
    });
  }

  function savePaperFromForm(bg) {
    var targetCls = bg.querySelector("#fbMpFClass").value === "10th" ? "10th" : "12th";
    var sub = bg.querySelector("#fbMpFSub").value.trim();
    var title = bg.querySelector("#fbMpFTitle").value.trim();
    var year = bg.querySelector("#fbMpFYear").value.trim();
    var driveUrl = bg.querySelector("#fbMpFUrl").value.trim();
    var answerPdfUrl = bg.querySelector("#fbMpFAnsUrl").value.trim();

    if (!title) { toast("कृपया मॉडल पेपर का नाम लिखें।"); return; }
    if (!driveUrl) { toast("कृपया Google Drive PDF लिंक डालें।"); return; }

    var id = state.editingId || ("mp_" + Date.now());
    var oldPaper = state.editingId ? findPaper(state.editingId) : null;
    var oldCls = state.editingOriginClass;
    var payload = {
      id: id,
      targetClass: targetCls,
      subject: sub,
      title: title,
      year: year,
      driveUrl: driveUrl,
      answerPdfUrl: answerPdfUrl,
      createdAt: (oldPaper && oldPaper.createdAt) || Date.now(),
      updatedAt: Date.now()
    };

    var btn = bg.querySelector("#fbMpFSave");
    if (btn) { btn.disabled = true; btn.textContent = "सेव हो रहा है..."; }

    fetch(DB_BASE + "/" + getDbNode(targetCls) + "/" + encodeURIComponent(id) + ".json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        if (!r.ok) throw new Error("Save failed " + r.status);
        return r.json();
      })
      .then(function () {
        var cleanup = Promise.resolve();
        if (state.editingId && oldCls && oldCls !== targetCls) {
          cleanup = fetch(DB_BASE + "/" + getDbNode(oldCls) + "/" + encodeURIComponent(id) + ".json", {
            method: "DELETE"
          }).catch(function () {});
        }
        return cleanup;
      })
      .then(function () {
        bg.remove();
        state.adminClass = targetCls;
        state.filterSub = "ALL";
        toast("✓ " + (targetCls === "10th" ? "Class 10th" : "Class 12th") + " मॉडल पेपर सेव हो गया!");
        renderAdminClassTabs();
        renderChips();
        fetchPapers(targetCls, false);
        if (targetCls !== getActiveClass()) {
          fetchPapers(getActiveClass(), true);
        }
      })
      .catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = "💾 सेव करें"; }
        var code = err && err.message ? err.message : "";
        toast(code.indexOf("401") !== -1 || code.indexOf("403") !== -1 ? "Admin Google लॉगिन दोबारा करें (Permission denied)." : "सेव नहीं हो पाया (" + (code || "network error") + ")।");
      });
  }

  function deletePaper(paper) {
    if (!isAdmin()) return;
    var viewCls = getViewClass();
    if (!window.confirm('"' + paper.title + '" को हमेशा के लिए हटा दें?')) return;
    fetch(DB_BASE + "/" + getDbNode(viewCls) + "/" + encodeURIComponent(paper.id) + ".json", {
      method: "DELETE"
    })
      .then(function (r) {
        if (!r.ok) throw new Error("Delete failed");
        toast("🗑️ मॉडल पेपर हट गया।");
        fetchPapers(viewCls, false);
      })
      .catch(function () {
        toast("हटाने में दिक्कत आई — Admin लॉगिन चेक करें।");
      });
  }

  /* ---------- INIT & CLASS SYNC ---------- */
  function init() {
    ensureStyles();
    ensureHomeCard();
    var homeCls = getActiveClass();
    var cached = loadCache(homeCls);
    state.homePapersCount = cached.length;
    state.papers = cached;
    updateHomeBadge();
    fetchPapers(homeCls, true);

    // Re-ensure placement & keep class synced if class_switcher refreshes #homeScreen
    var lastCls = homeCls;
    setInterval(function () {
      ensureHomeCard();
      hydrateAiGuruIcons(document);
      var curCls = getActiveClass();
      if (curCls !== lastCls) {
        lastCls = curCls;
        var nextCache = loadCache(curCls);
        state.homePapersCount = nextCache.length;
        updateHomeBadge();
        fetchPapers(curCls, true);
        var ov = document.getElementById(OVERLAY_ID);
        if (ov && !ov.classList.contains("fb-mp-hidden") && !isAdmin()) {
          state.filterSub = "ALL";
          state.papers = nextCache;
          renderChips();
          renderList();
          fetchPapers(curCls, false);
        }
      }
    }, 1200);

    window.addEventListener("popstate", function () {
      var sm = document.getElementById("fbMpSolModal");
      var pm = document.getElementById("fbMpPdfModal");
      var am = document.getElementById("fbMpAdminModal");
      if (am) { am.remove(); return; }
      if (sm) { sm.remove(); return; }
      if (pm) { pm.remove(); return; }
      var ov = document.getElementById(OVERLAY_ID);
      if (ov && !ov.classList.contains("fb-mp-hidden")) closeModelPapers();
    });
  }

  window.fbOpenModelPapers = openModelPapers;
  window.fbCloseModelPapers = closeModelPapers;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
