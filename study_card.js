/* Focus Board — AI Guru Pro Topper Study Card Module (study_card.js v3)
 * Generates magazine-grade, notebook-style visual Study Cards for any topic/chapter
 * directly inside AI Guru, using the existing Focus Board AI worker with offline fallback.
 * Zero modifications required to ai_bubble.js, script.js, or result.js.
 */
(function () {
  "use strict";
  if (window.__fbStudyCardLoaded) return;
  window.__fbStudyCardLoaded = true;

  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";

  var HARAPPA_SVG =
    '<svg id="fbScDiagramSvg" viewBox="0 0 480 252" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="हड़प्पा सभ्यता नगर नियोजन और व्यापार आरेख">' +
    '<defs>' +
    '<linearGradient id="fbScSky" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fefce8"/></linearGradient>' +
    '<linearGradient id="fbScRiver" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0284c7"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>' +
    '<linearGradient id="fbScWall" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d97706"/><stop offset="100%" stop-color="#92400e"/></linearGradient>' +
    '<linearGradient id="fbScPool" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>' +
    '</defs>' +
    '<rect width="480" height="252" rx="10" fill="url(#fbScSky)"/>' +
    '<rect x="112" y="10" width="256" height="24" rx="12" fill="#1e1b4b"/>' +
    '<text x="240" y="26" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fbbf24">हड़प्पा नगर नियोजन एवं व्यापार संरचना</text>' +
    '<path d="M0,152 Q65,112 135,148 T275,142 T410,148 L480,140 L480,192 L0,192 Z" fill="#e7e5e4" opacity="0.7"/>' +
    '<polygon points="24,162 174,162 168,176 30,176" fill="#78350f"/>' +
    '<rect x="24" y="84" width="150" height="78" rx="4" fill="#fef3c7" stroke="url(#fbScWall)" stroke-width="3"/>' +
    '<rect x="24" y="79" width="14" height="6" fill="#b45309"/><rect x="48" y="79" width="14" height="6" fill="#b45309"/><rect x="72" y="79" width="14" height="6" fill="#b45309"/>' +
    '<rect x="96" y="79" width="14" height="6" fill="#b45309"/><rect x="120" y="79" width="14" height="6" fill="#b45309"/><rect x="144" y="79" width="14" height="6" fill="#b45309"/>' +
    '<rect x="36" y="102" width="58" height="44" rx="4" fill="url(#fbScPool)" stroke="#0c4a6e" stroke-width="1.8"/>' +
    '<text x="65" y="127" text-anchor="middle" font-size="8.8" font-weight="800" fill="#ffffff">स्नानागार</text>' +
    '<rect x="104" y="102" width="58" height="44" rx="4" fill="#ea580c" stroke="#7c2d12" stroke-width="1.8"/>' +
    '<text x="133" y="127" text-anchor="middle" font-size="8.8" font-weight="800" fill="#ffffff">अन्नागार</text>' +
    '<rect x="39" y="50" width="120" height="20" rx="10" fill="#b45309"/>' +
    '<text x="99" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">1. दुर्ग (ऊपरी नगर)</text>' +
    '<line x1="99" y1="70" x2="99" y2="80" stroke="#b45309" stroke-width="2"/>' +
    '<rect x="196" y="92" width="154" height="78" rx="5" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>' +
    '<rect x="244" y="92" width="7" height="78" fill="#475569"/><rect x="296" y="92" width="7" height="78" fill="#475569"/><rect x="196" y="127" width="154" height="7" fill="#475569"/>' +
    '<rect x="206" y="102" width="30" height="19" rx="2" fill="#f97316" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="258" y="102" width="30" height="19" rx="2" fill="#fb923c" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="310" y="102" width="30" height="19" rx="2" fill="#f97316" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="206" y="141" width="30" height="21" rx="2" fill="#fb923c" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="258" y="141" width="30" height="21" rx="2" fill="#f97316" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="310" y="141" width="30" height="21" rx="2" fill="#fb923c" stroke="#9a3412" stroke-width="1"/>' +
    '<rect x="201" y="50" width="144" height="20" rx="10" fill="#1e293b"/>' +
    '<text x="273" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#f8fafc">2. निचला नगर (ग्रिड सड़कें)</text>' +
    '<line x1="273" y1="70" x2="273" y2="90" stroke="#1e293b" stroke-width="2"/>' +
    '<rect x="372" y="100" width="88" height="68" rx="5" fill="#dcfce7" stroke="#15803d" stroke-width="2.2"/>' +
    '<rect x="382" y="112" width="68" height="44" rx="4" fill="url(#fbScPool)" stroke="#0369a1" stroke-width="1.4"/>' +
    '<path d="M398,136 Q416,144 434,136 L430,128 L402,128 Z" fill="#fef3c7" stroke="#92400e" stroke-width="1.2"/>' +
    '<line x1="416" y1="128" x2="416" y2="117" stroke="#78350f" stroke-width="1.5"/>' +
    '<polygon points="416,117 428,125 416,126" fill="#f59e0b"/>' +
    '<text x="416" y="152" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">गोदीबाड़ा</text>' +
    '<rect x="366" y="50" width="100" height="20" rx="10" fill="#15803d"/>' +
    '<text x="416" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">3. लोथल (गुजरात)</text>' +
    '<line x1="416" y1="70" x2="416" y2="98" stroke="#15803d" stroke-width="2"/>' +
    '<path d="M0 198 Q100 184 220 202 T480 194 L480 242 Q480 252 470 252 L10 252 Q0 252 0 242 Z" fill="url(#fbScRiver)"/>' +
    '<rect x="118" y="218" width="244" height="22" rx="11" fill="#0f172a" opacity="0.8"/>' +
    '<text x="240" y="233" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e0f2fe">सिंधु • रावी • भोगवा नदी (जल व समुद्री व्यापार)</text>' +
    '</svg>';

  var HARAPPA_PRESET = {
    badge: "Topper Short Notes • Ch 01",
    pyq: "PYQ: 2022, 2025, 2026",
    title: "हड़प्पा सभ्यता",
    subtitle: "ईंटें, मनके तथा अस्थियाँ • Class 12 History (Bihar Board)",
    stats: [
      { label: "परिपक्व काल", val: "2600–1900 ई.पू." },
      { label: "प्रथम खोज", val: "1921 (रावी नदी)" },
      { label: "सभ्यता का युग", val: "कांस्य युगीन नगरीय" }
    ],
    points: [
      { head: "खोजकर्ता:", body: "हड़प्पा की खोज दयाराम साहनी (1921) और मोहनजोदड़ो की राखालदास बनर्जी (1922) ने जॉन मार्शल के निर्देशन में की।" },
      { head: "नगर नियोजन:", body: "बस्तियाँ दो भागों में थीं—दुर्ग (ऊँचा/छोटा) और निचला नगर (आवासीय)। सड़कें ग्रिड पद्धति (90° समकोण) पर थीं।" },
      { head: "प्रमुख स्थल:", body: "लोथल (गोदीबाड़ा/बंदरगाह), कालीबंगा (जुते हुए खेत), धौलावीरा (उन्नत जल संरक्षण)।" },
      { head: "व्यापार व माप:", body: "मेसोपोटामिया (मेलुहा) से समुद्री व्यापार, चर्ट पत्थर के घनाकार बाट एवं सेलखड़ी की मुहरें।" }
    ],
    conclusion: "सटीक नगर नियोजन, ढकी हुई जल निकासी, पक्की ईंटों (4:2:1 अनुपात) और विदेशी व्यापार के कारण हड़प्पा सभ्यता प्राचीन विश्व की सबसे उन्नत व सुव्यवस्थित नगरीय सभ्यता थी।",
    chips: ["ईंट अनुपात: 4:2:1", "बाट: चर्ट पत्थर", "लिपि: भावचित्रात्मक", "पतन: ~1900 ई.पू."],
    svg: HARAPPA_SVG
  };

  function getCurrentClassKey() {
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var raw = String((saved && saved.cls) || "").toLowerCase();
      if (raw.indexOf("10") !== -1 || raw.indexOf("matric") !== -1) return "10";
      if (raw.indexOf("12") !== -1 || raw.indexOf("inter") !== -1 || raw.indexOf("arts") !== -1) return "12";
    } catch (e) {}
    try {
      var sel = String(localStorage.getItem("fb_selected_class") || window.fbSelectedClass || "").toLowerCase();
      if (sel.indexOf("10") !== -1 || sel.indexOf("matric") !== -1) return "10";
    } catch (e) {}
    return "12";
  }

  function getActiveClassLabel() {
    return getCurrentClassKey() === "10" ? "Class 10 (Matric)" : "Class 12 Arts";
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function sanitizeSvg(raw) {
    if (!raw || !/<svg[\s>]/i.test(raw)) return "";
    var s = String(raw).trim();
    var m = s.match(/<svg[\s\S]*?<\/svg>/i);
    if (!m) return "";
    s = m[0];
    // Strip any unsafe tags/handlers
    s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
    s = s.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    s = s.replace(/javascript:/gi, "");
    if (!/xmlns=/i.test(s)) s = s.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    if (!/id=/i.test(s)) s = s.replace(/<svg/i, '<svg id="fbScDiagramSvg"');
    return s;
  }

  function buildFlowchartSvg(data) {
    var title = esc(data.title || "टॉपिक सार आरेख");
    var pts = Array.isArray(data.points) ? data.points.slice(0, 4) : [];
    var colors = ["#4f46e5", "#d97706", "#059669", "#e11d48"];
    var labels = pts.map(function (p) {
      var h = (p.head || "").replace(/[:：]\s*$/, "").trim();
      return h.length > 16 ? h.slice(0, 15) + "…" : h;
    });
    while (labels.length < 4) labels.push("मुख्य बिंदु " + (labels.length + 1));

    return (
      '<svg id="fbScDiagramSvg" viewBox="0 0 480 185" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="fbFlowBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#eef2ff"/></linearGradient></defs>' +
      '<rect width="480" height="185" rx="10" fill="url(#fbFlowBg)"/>' +
      '<rect x="130" y="16" width="220" height="36" rx="18" fill="#1e1b4b"/>' +
      '<text x="240" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#fbbf24">' + title + '</text>' +
      '<line x1="240" y1="52" x2="240" y2="76" stroke="#475569" stroke-width="2"/>' +
      '<line x1="65" y1="76" x2="415" y2="76" stroke="#475569" stroke-width="2"/>' +
      labels.map(function (lb, i) {
        var cx = 65 + i * 116;
        return (
          '<line x1="' + cx + '" y1="76" x2="' + cx + '" y2="96" stroke="' + colors[i] + '" stroke-width="2.2"/>' +
          '<rect x="' + (cx - 51) + '" y="96" width="102" height="58" rx="10" fill="#ffffff" stroke="' + colors[i] + '" stroke-width="2"/>' +
          '<circle cx="' + cx + '" cy="112" r="10" fill="' + colors[i] + '"/>' +
          '<text x="' + cx + '" y="116" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">0' + (i + 1) + '</text>' +
          '<text x="' + cx + '" y="139" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">' + esc(lb) + '</text>'
        );
      }).join("") +
      '</svg>'
    );
  }

  function injectStyles() {
    if (document.getElementById("fbStudyCardCss")) return;
    var css =
      '.fb-sc-trigger-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(245,158,11,0.45);background:linear-gradient(135deg,rgba(245,158,11,0.16),rgba(99,102,241,0.16));color:#fcd34d;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;margin-left:6px;}' +
      'body.light-mode .fb-sc-trigger-btn{color:#b45309;background:rgba(254,243,199,0.9);border-color:#f59e0b;}' +
      '.fb-sc-overlay{position:fixed;inset:0;z-index:100020;background:rgba(5,8,20,0.82);backdrop-filter:blur(6px);display:none;flex-direction:column;align-items:center;justify-content:flex-start;padding:14px 10px 32px;overflow-y:auto;-webkit-overflow-scrolling:touch;}' +
      '.fb-sc-overlay.open{display:flex;}' +
      '.fb-sc-prompt-box{width:100%;max-width:440px;margin-top:14vh;background:#0f172a;border:1px solid rgba(148,163,184,0.28);border-radius:18px;padding:18px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.6);}' +
      '.fb-sc-prompt-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}' +
      '.fb-sc-prompt-title{font-size:16px;font-weight:800;color:#fbbf24;}' +
      '.fb-sc-close{background:rgba(255,255,255,0.1);border:none;color:#f8fafc;width:30px;height:30px;border-radius:50%;font-size:18px;cursor:pointer;line-height:1;}' +
      '.fb-sc-input{width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #475569;background:#1e293b;color:#f8fafc;font-size:14px;outline:none;margin-bottom:10px;}' +
      '.fb-sc-input:focus{border-color:#f59e0b;}' +
      '.fb-sc-quick-row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}' +
      '.fb-sc-qchip{background:rgba(99,102,241,0.18);border:1px solid rgba(129,140,248,0.4);color:#c7d2fe;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;}' +
      '.fb-sc-gen-btn{width:100%;border:none;border-radius:12px;padding:11px;font-size:14px;font-weight:800;color:#fff;background:linear-gradient(135deg,#f59e0b,#ea580c);cursor:pointer;box-shadow:0 8px 20px rgba(245,158,11,0.35);}' +
      '.fb-sc-toolbar{width:100%;max-width:540px;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;}' +
      '.fb-sc-tbtn{border:none;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;color:#fff;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.2);}' +
      '.fb-sc-tbtn.gold{background:linear-gradient(135deg,#f59e0b,#ea580c);border:none;}' +
      '.fb-sc-stack{position:relative;width:100%;max-width:540px;}' +
      '.fb-sc-card{position:relative;z-index:2;background-color:#fffdf7;background-image:linear-gradient(to right,transparent 0,transparent 40px,rgba(244,63,94,0.28) 40px,rgba(244,63,94,0.28) 41.5px,transparent 41.5px),repeating-linear-gradient(to bottom,transparent 0,transparent 31px,rgba(59,130,246,0.09) 32px);border-radius:18px;overflow:hidden;box-shadow:0 22px 54px rgba(0,0,0,0.55);color:#0f172a;font-family:"Noto Sans Devanagari",system-ui,sans-serif;}' +
      '.fb-sc-hero{background:linear-gradient(135deg,#1e1b4b 0%,#312e81 55%,#0f172a 100%);padding:16px 18px 14px 50px;color:#fff;position:relative;border-bottom:3px solid #f59e0b;}' +
      '.fb-sc-spiral{position:absolute;left:13px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:space-evenly;}' +
      '.fb-sc-sdot{width:10px;height:10px;border-radius:50%;background:#0f172a;border:2px solid #94a3b8;}' +
      '.fb-sc-hrow{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px;}' +
      '.fb-sc-pill-g{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1e1b4b;font-size:10px;font-weight:800;padding:2px 9px;border-radius:999px;}' +
      '.fb-sc-pill-p{background:rgba(239,68,68,0.22);border:1px solid rgba(252,165,165,0.55);color:#fecaca;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;}' +
      '.fb-sc-htitle{font-size:21px;font-weight:900;line-height:1.25;margin:0;color:#fff;}' +
      '.fb-sc-hsub{font-size:12px;color:#c7d2fe;margin:2px 0 0;font-weight:500;}' +
      '.fb-sc-body{padding:14px 16px 18px 50px;}' +
      '.fb-sc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:12px;}' +
      '.fb-sc-stat{background:#fff;border:1px solid #e2e8f0;border-top:3px solid #4f46e5;border-radius:10px;padding:7px 5px;text-align:center;}' +
      '.fb-sc-stat:nth-child(2){border-top-color:#f59e0b;}' +
      '.fb-sc-stat:nth-child(3){border-top-color:#10b981;}' +
      '.fb-sc-slabel{font-size:9.5px;color:#64748b;font-weight:700;}' +
      '.fb-sc-sval{font-size:11.5px;color:#0f172a;font-weight:800;margin-top:2px;line-height:1.25;}' +
      '.fb-sc-sechead{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:#1e293b;margin:2px 0 8px;}' +
      '.fb-sc-secbar{width:4px;height:14px;border-radius:3px;background:linear-gradient(180deg,#4f46e5,#ec4899);}' +
      '.fb-sc-points{display:grid;gap:7px;margin-bottom:12px;}' +
      '.fb-sc-pt{display:flex;gap:9px;align-items:flex-start;background:rgba(255,255,255,0.94);border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;}' +
      '.fb-sc-pnum{flex-shrink:0;width:23px;height:23px;border-radius:7px;background:#eef2ff;color:#4338ca;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;}' +
      '.fb-sc-pt:nth-child(2) .fb-sc-pnum{background:#fef3c7;color:#b45309;}' +
      '.fb-sc-pt:nth-child(3) .fb-sc-pnum{background:#d1fae5;color:#047857;}' +
      '.fb-sc-pt:nth-child(4) .fb-sc-pnum{background:#ffe4e6;color:#be123c;}' +
      '.fb-sc-ptxt{font-size:12.5px;line-height:1.48;color:#334155;}' +
      '.fb-sc-ptxt strong{color:#0f172a;font-weight:800;}' +
      '.fb-sc-diag{background:linear-gradient(180deg,#f8fafc,#eff6ff);border:1.5px solid #bfdbfe;border-radius:12px;padding:8px 6px;margin-bottom:12px;}' +
      '.fb-sc-diag svg{width:100%;height:auto;display:block;border-radius:7px;}' +
      '.fb-sc-conc{background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;border-left:4px solid #d97706;border-radius:11px;padding:10px 12px;margin-bottom:10px;}' +
      '.fb-sc-ctitle{font-size:11.5px;font-weight:900;color:#92400e;margin-bottom:2px;}' +
      '.fb-sc-ctxt{font-size:12.5px;line-height:1.5;color:#78350f;font-weight:600;}' +
      '#fbStudyCardOverlay .fb-sc-chips{display:flex!important;flex-wrap:wrap!important;gap:6px!important;align-items:center!important;margin-top:8px!important;}' +
      '#fbStudyCardOverlay .fb-sc-chip{display:inline-flex!important;align-items:center!important;width:auto!important;height:auto!important;min-height:0!important;max-width:none!important;font-size:11px!important;font-weight:700!important;line-height:1.35!important;padding:4px 10px!important;border-radius:999px!important;background:#f1f5f9!important;background-image:none!important;color:#1e293b!important;border:1px solid #cbd5e1!important;box-shadow:none!important;text-shadow:none!important;white-space:nowrap!important;margin:0!important;transform:none!important;}' +
      '.fb-sc-foot{display:flex;justify-content:space-between;margin-top:12px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:10px;font-weight:700;color:#64748b;}' +
      '.fb-sc-foot span:first-child{color:#4338ca;}' +
      '.fb-sc-load{padding:28px 16px;text-align:center;color:#e2e8f0;font-size:14px;font-weight:700;}' +
      '@media print{body *{visibility:hidden;}#fbStudyCardOverlay,#fbStudyCardOverlay .fb-sc-card,#fbStudyCardOverlay .fb-sc-card *{visibility:visible;}#fbStudyCardOverlay{position:absolute;inset:0;background:#fff;padding:0;}.fb-sc-toolbar{display:none!important;}}';
    var st = document.createElement("style");
    st.id = "fbStudyCardCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function ensureOverlay() {
    var ov = document.getElementById("fbStudyCardOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "fbStudyCardOverlay";
    ov.className = "fb-sc-overlay";
    ov.addEventListener("click", function (e) {
      if (e.target === ov) closeStudyCard();
    });
    document.body.appendChild(ov);
    return ov;
  }

  function closeStudyCard() {
    var ov = document.getElementById("fbStudyCardOverlay");
    if (ov) ov.classList.remove("open");
  }

  function renderCardHtml(data) {
    var stats = Array.isArray(data.stats) ? data.stats.slice(0, 3) : [];
    var points = Array.isArray(data.points) ? data.points.slice(0, 4) : [];
    var chips = Array.isArray(data.chips) ? data.chips.slice(0, 5) : [];
    var svg = sanitizeSvg(data.svg) || buildFlowchartSvg(data);

    return (
      '<div class="fb-sc-toolbar">' +
      '  <button type="button" class="fb-sc-tbtn" onclick="window.openFbStudyCardModal()">← नया कार्ड</button>' +
      '  <div style="display:flex;gap:6px;">' +
      '    <button type="button" class="fb-sc-tbtn" onclick="window.downloadFbStudyCardSvg()">Save Diagram</button>' +
      '    <button type="button" class="fb-sc-tbtn gold" onclick="window.print()">Print / PDF</button>' +
      '    <button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()" aria-label="Close">×</button>' +
      '  </div>' +
      '</div>' +
      '<div class="fb-sc-stack">' +
      '  <article class="fb-sc-card">' +
      '    <header class="fb-sc-hero">' +
      '      <div class="fb-sc-spiral" aria-hidden="true"><div class="fb-sc-sdot"></div><div class="fb-sc-sdot"></div><div class="fb-sc-sdot"></div></div>' +
      '      <div class="fb-sc-hrow">' +
      '        <span class="fb-sc-pill-g">★ ' + esc(data.badge || "Topper Short Notes") + '</span>' +
      '        <span class="fb-sc-pill-p">' + esc(data.pyq || "VVI • 2027") + '</span>' +
      '      </div>' +
      '      <h2 class="fb-sc-htitle">' + esc(data.title || "अध्ययन कार्ड") + '</h2>' +
      '      <p class="fb-sc-hsub">' + esc(data.subtitle || (getActiveClassLabel() + " • Bihar Board")) + '</p>' +
      '    </header>' +
      '    <div class="fb-sc-body">' +
      (stats.length ? '<section class="fb-sc-stats">' + stats.map(function (s) {
        return '<div class="fb-sc-stat"><div class="fb-sc-slabel">' + esc(s.label) + '</div><div class="fb-sc-sval">' + esc(s.val) + '</div></div>';
      }).join("") + '</section>' : '') +
      '      <div class="fb-sc-sechead"><span class="fb-sc-secbar"></span><span>मुख्य परीक्षा बिंदु (एक नज़र में)</span></div>' +
      '      <div class="fb-sc-points">' + points.map(function (p, i) {
        return '<div class="fb-sc-pt"><div class="fb-sc-pnum">0' + (i + 1) + '</div><div class="fb-sc-ptxt"><strong>' + esc(p.head) + '</strong> ' + esc(p.body) + '</div></div>';
      }).join("") + '</div>' +
      '      <div class="fb-sc-diag">' + svg + '</div>' +
      '      <div class="fb-sc-conc"><div class="fb-sc-ctitle">💡 निष्कर्ष (परीक्षा में लिखने लायक सार)</div><div class="fb-sc-ctxt">' + esc(data.conclusion || "") + '</div></div>' +
      (chips.length ? '<div class="fb-sc-chips">' + chips.map(function (c) { return '<span class="fb-sc-chip">' + esc(c) + '</span>'; }).join("") + '</div>' : '') +
      '      <footer class="fb-sc-foot"><span>★ Focus Board • AI Guru</span><span>' + esc(getActiveClassLabel()) + '</span></footer>' +
      '    </div>' +
      '  </article>' +
      '</div>'
    );
  }

  function cleanField(val) {
    return String(val || "")
      .replace(/^```[a-z]*\s*/i, "")
      .replace(/```$/g, "")
      .replace(/\*\*/g, "")
      .replace(/^["'\s]+|["',\s]+$/g, "")
      .trim();
  }

  function parseStudyCardReply(rawText, fallbackTopic, clsLabel) {
    var txt = String(rawText || "").replace(/```(?:json|text|md|markdown)?/gi, "").replace(/```/g, "").trim();
    if (!txt) return null;

    var badge = "Topper Short Notes";
    var pyq = "VVI • 2027";
    var title = fallbackTopic;
    var subtitle = clsLabel + " • Bihar Board";
    var stats = [];
    var points = [];
    var conclusion = "";
    var chips = [];

    // 1) Try full JSON first
    var first = txt.indexOf("{");
    var last = txt.lastIndexOf("}");
    if (first !== -1 && last > first) {
      try {
        var obj = JSON.parse(txt.slice(first, last + 1));
        if (obj && Array.isArray(obj.points) && obj.points.length >= 2) {
          return {
            badge: cleanField(obj.badge || badge),
            pyq: cleanField(obj.pyq || pyq),
            title: cleanField(obj.title || title),
            subtitle: cleanField(obj.subtitle || subtitle),
            stats: Array.isArray(obj.stats) ? obj.stats.slice(0, 3) : [],
            points: obj.points.slice(0, 4).map(function (p) {
              return { head: cleanField(p.head), body: cleanField(p.body) };
            }).filter(function (p) { return p.head || p.body; }),
            conclusion: cleanField(obj.conclusion),
            chips: Array.isArray(obj.chips) ? obj.chips.map(cleanField).filter(Boolean).slice(0, 4) : []
          };
        }
      } catch (e) {}
    }

    // 2) Try line-based structured tags (TITLE:, STAT1:, P1:, CONC:, CHIP1:)
    var lines = txt.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var m;
      if ((m = line.match(/^BADGE\s*:\s*(.+)$/i))) badge = cleanField(m[1]);
      else if ((m = line.match(/^PYQ\s*:\s*(.+)$/i))) pyq = cleanField(m[1]);
      else if ((m = line.match(/^TITLE\s*:\s*(.+)$/i))) title = cleanField(m[1]);
      else if ((m = line.match(/^SUB(?:TITLE)?\s*:\s*(.+)$/i))) subtitle = cleanField(m[1]);
      else if ((m = line.match(/^STAT\s*\d*\s*:\s*([^|]+)\|\s*(.+)$/i))) {
        stats.push({ label: cleanField(m[1]), val: cleanField(m[2]) });
      } else if ((m = line.match(/^P\s*\d+\s*:\s*([^|]+)\|\s*(.+)$/i))) {
        points.push({ head: cleanField(m[1]), body: cleanField(m[2]) });
      } else if ((m = line.match(/^CONC(?:LUSION)?\s*:\s*(.+)$/i))) {
        conclusion = cleanField(m[1]);
      } else if ((m = line.match(/^CHIPS?\s*\d*\s*:\s*(.+)$/i))) {
        var parts = m[1].split(/[|,]/);
        for (var k = 0; k < parts.length; k++) {
          var c = cleanField(parts[k]);
          if (c && c.length <= 32) chips.push(c);
        }
      }
    }
    if (points.length >= 2) {
      return {
        badge: badge,
        pyq: pyq,
        title: title,
        subtitle: subtitle,
        stats: stats.slice(0, 3),
        points: points.slice(0, 4),
        conclusion: conclusion || (fallbackTopic + " के इन मुख्य बिंदुओं का संक्षिप्त अभ्यास परीक्षा के लिए अत्यंत उपयोगी है।"),
        chips: chips.slice(0, 4)
      };
    }

    // 3) Partial JSON regex recovery (if worker cut off JSON mid-way)
    if (/"head"\s*:/.test(txt)) {
      var statRe = /"label"\s*:\s*"([^"]+)"\s*,\s*"val"\s*:\s*"([^"]+)"/g;
      var sm;
      while ((sm = statRe.exec(txt)) !== null && stats.length < 3) {
        stats.push({ label: cleanField(sm[1]), val: cleanField(sm[2]) });
      }
      var ptRe = /"head"\s*:\s*"([^"]+)"\s*,\s*"body"\s*:\s*"([^"]+)"/g;
      var pm;
      while ((pm = ptRe.exec(txt)) !== null && points.length < 4) {
        points.push({ head: cleanField(pm[1]), body: cleanField(pm[2]) });
      }
      var cm = txt.match(/"conclusion"\s*:\s*"([^"]+)"/);
      if (cm) conclusion = cleanField(cm[1]);
      if (points.length >= 1) {
        return {
          badge: badge, pyq: pyq, title: title, subtitle: subtitle,
          stats: stats, points: points,
          conclusion: conclusion || (fallbackTopic + " के ये बिंदु बोर्ड परीक्षा के लिए मुख्य सार हैं।"),
          chips: chips.slice(0, 4)
        };
      }
    }

    // 4) Never leak raw JSON/code — return null so UI shows clean retry message
    if (/^\s*[\{\[]/.test(txt) || /"badge"\s*:|"subtitle"\s*:|"stats"\s*:/.test(txt)) {
      return null;
    }

    // 5) Plain Hindi bullet-point fallback (clean prose/bullets, zero code)
    var cleanLines = txt.split(/\r?\n/).map(function (l) {
      return l.replace(/^[\-\*•\d\.\)]+\s*/, "").replace(/\*\*/g, "").trim();
    }).filter(function (l) { return l.length > 10 && !/[\{\}"]/.test(l); });

    if (cleanLines.length >= 2) {
      var parsedPts = cleanLines.slice(0, 4).map(function (l, idx) {
        var ci = l.indexOf(":");
        if (ci > 2 && ci < 28) {
          return { head: l.slice(0, ci + 1).trim(), body: l.slice(ci + 1).trim() };
        }
        return { head: "बिंदु " + (idx + 1) + ":", body: l };
      });
      return {
        badge: badge,
        pyq: pyq,
        title: fallbackTopic,
        subtitle: subtitle,
        stats: [
          { label: "कक्षा", val: clsLabel },
          { label: "बोर्ड", val: "Bihar Board" },
          { label: "प्रकार", val: "शॉर्ट नोट्स" }
        ],
        points: parsedPts,
        conclusion: cleanLines[cleanLines.length - 1] !== cleanLines[0] && cleanLines.length > 4
          ? cleanLines[cleanLines.length - 1]
          : (fallbackTopic + " का यह संक्षिप्त सार बोर्ड परीक्षा रिवीजन के लिए अत्यंत उपयोगी है।"),
        chips: []
      };
    }
    return null;
  }

  function generateStudyCard(topic) {
    var clean = String(topic || "").trim();
    if (!clean) return;
    injectStyles();
    var ov = ensureOverlay();
    ov.classList.add("open");

    // Instant rich preset for Harappan Civilization (Class 12)
    if (getCurrentClassKey() === "12" && /हड़प्पा|सिंधु|harappa|indus/i.test(clean)) {
      ov.innerHTML = renderCardHtml(HARAPPA_PRESET);
      return;
    }

    ov.innerHTML =
      '<div class="fb-sc-prompt-box">' +
      '  <div class="fb-sc-load">★ “' + esc(clean) + '” का Pro Study Card तैयार हो रहा है...</div>' +
      '</div>';

    var cls = getActiveClassLabel();
    var prompt =
      "तुम Bihar Board (" + cls + ") के अनुभवी शिक्षक हो। '" + clean + "' टॉपिक/अध्याय के लिए संक्षिप्त, सटीक Topper Quick Revision Card बनाओ। " +
      "कोई JSON, backticks या अतिरिक्त बात मत लिखना। केवल इसी फॉर्मेट में छोटी-छोटी लाइनें लिखो:\n" +
      "TITLE: " + clean + "\n" +
      "SUB: अध्याय का हिंदी नाम • " + cls + "\n" +
      "PYQ: VVI • 2027\n" +
      "STAT1: लेबल | छोटा मान\n" +
      "STAT2: लेबल | छोटा मान\n" +
      "STAT3: लेबल | छोटा मान\n" +
      "P1: मुख्य शीर्षक: | 1 संक्षिप्त तथ्यपूर्ण वाक्य\n" +
      "P2: मुख्य शीर्षक: | 1 संक्षिप्त तथ्यपूर्ण वाक्य\n" +
      "P3: मुख्य शीर्षक: | 1 संक्षिप्त तथ्यपूर्ण वाक्य\n" +
      "P4: मुख्य शीर्षक: | 1 संक्षिप्त तथ्यपूर्ण वाक्य\n" +
      "CONC: 1-2 लाइनों में परीक्षा उपयोगी निष्कर्ष\n" +
      "CHIPS: तथ्य1 | तथ्य2 | तथ्य3 | तथ्य4";

    fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        userClass: cls
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var reply =
          (json && json.reply) ||
          (json && json.text) ||
          (json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text) ||
          "";
        var parsed = parseStudyCardReply(reply, clean, cls);
        if (!parsed) {
          ov.innerHTML =
            '<div class="fb-sc-prompt-box">' +
            '  <div class="fb-sc-prompt-head"><span class="fb-sc-prompt-title">दोबारा प्रयास करें</span><button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()">×</button></div>' +
            '  <p style="font-size:13px;color:#cbd5e1;margin-bottom:12px;">“' + esc(clean) + '” का कार्ड पूरा तैयार नहीं हो सका। कृपया अध्याय का नाम हिंदी में लिखकर दोबारा बनाएं।</p>' +
            '  <button type="button" class="fb-sc-gen-btn" onclick="window.generateFbStudyCard(' + JSON.stringify(clean).replace(/"/g, "&quot;") + ')">↻ दोबारा बनाएं</button>' +
            '</div>';
          return;
        }
        ov.innerHTML = renderCardHtml(parsed);
      })
      .catch(function () {
        ov.innerHTML =
          '<div class="fb-sc-prompt-box">' +
          '  <div class="fb-sc-prompt-head"><span class="fb-sc-prompt-title">कनेक्शन समस्या</span><button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()">×</button></div>' +
          '  <p style="font-size:13px;color:#cbd5e1;margin-bottom:12px;">इंटरनेट उपलब्ध नहीं होने के कारण अभी कार्ड नहीं बन सका।</p>' +
          '  <button type="button" class="fb-sc-gen-btn" onclick="window.openFbStudyCardModal()">← वापस जाएं</button>' +
          '</div>';
      });
  }

  function openStudyCardModal() {
    injectStyles();
    var is10 = getCurrentClassKey() === "10";
    var ov = ensureOverlay();
    ov.classList.add("open");
    ov.innerHTML =
      '<div class="fb-sc-prompt-box">' +
      '  <div class="fb-sc-prompt-head">' +
      '    <span class="fb-sc-prompt-title">📒 Pro Study Card (' + (is10 ? "Class 10" : "Class 12") + ')</span>' +
      '    <button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()" aria-label="Close">×</button>' +
      '  </div>' +
      '  <p style="font-size:12.5px;color:#94a3b8;margin-bottom:10px;">किसी भी चैप्टर या टॉपिक का नाम लिखें — AI Guru उसे आकर्षक Topper Notebook Card में बदल देगा।</p>' +
      '  <input type="text" id="fbScTopicInput" class="fb-sc-input" placeholder="' + (is10 ? 'जैसे: प्रकाश का परावर्तन, यूरोप में राष्ट्रवाद, त्रिकोणमिति...' : 'जैसे: मौर्य साम्राज्य, 1857 की क्रांति, मानव भूगोल...') + '" />' +
      '  <div class="fb-sc-quick-row">' +
      (is10
        ? '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'यूरोप में राष्ट्रवाद\')">यूरोप में राष्ट्रवाद</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'प्रकाश का परावर्तन\')">प्रकाश का परावर्तन</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'रासायनिक अभिक्रियाएँ\')">रासायनिक अभिक्रियाएँ</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'त्रिकोणमिति\')">त्रिकोणमिति</button>'
        : '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'हड़प्पा सभ्यता\')">हड़प्पा सभ्यता</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'मौर्य साम्राज्य\')">मौर्य साम्राज्य</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'1857 की क्रांति\')">1857 की क्रांति</button>' +
          '    <button type="button" class="fb-sc-qchip" onclick="window.generateFbStudyCard(\'मानव भूगोल\')">मानव भूगोल</button>') +
      '  </div>' +
      '  <button type="button" class="fb-sc-gen-btn" onclick="window.generateFbStudyCard(document.getElementById(\'fbScTopicInput\').value)">★ Pro Study Card बनाएं</button>' +
      '</div>';

    setTimeout(function () {
      var inp = document.getElementById("fbScTopicInput");
      if (inp) {
        inp.focus();
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") generateStudyCard(inp.value);
        });
      }
    }, 50);
  }

  function downloadSvg() {
    var svg = document.getElementById("fbScDiagramSvg");
    if (!svg) return;
    var xml = new XMLSerializer().serializeToString(svg);
    var blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "focus-board-study-card-diagram.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function attachComposerButton() {
    var bars = document.querySelectorAll(".aig-composer-actions");
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      if (bar.querySelector(".fb-sc-trigger-btn")) continue;
      injectStyles();
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-sc-trigger-btn";
      btn.textContent = "📒 Notes Card";
      btn.title = "Pro Study Card बनाएं";
      btn.addEventListener("click", openStudyCardModal);
      var right = bar.querySelector(".aig-composer-right");
      if (right) bar.insertBefore(btn, right);
      else bar.appendChild(btn);
    }
  }

  window.openFbStudyCardModal = openStudyCardModal;
  window.closeFbStudyCard = closeStudyCard;
  window.generateFbStudyCard = generateStudyCard;
  window.downloadFbStudyCardSvg = downloadSvg;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachComposerButton);
  } else {
    attachComposerButton();
  }
  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(attachComposerButton).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
})();
