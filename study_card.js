/* Focus Board — AI Guru Pro Topper Study Card Module (study_card.js v6)
 * Dark Pro Notebook Study Card with LIVE Subject & Chapter Picker (Class 12 & Class 10).
 * - Automatically reads ALL subjects and ALL chapters from allQuestions[subjectKey].
 * - Picking any Subject -> Chapter instantly builds a Dark Pro Topper Study Card.
 * - Built-in rich illustrated SVG Pro Study Cards for Harappa (Ch 1) & Raja, Kisan aur Nagar (Ch 2).
 * - 2-part parallel short-prompt AI engine for ALL other chapters so Cloudflare Worker never truncates.
 * - Strict anti-leak parser: NEVER shows raw JSON, backticks, or field labels.
 * - Zero modifications required to ai_bubble.js, script.js, or result.js.
 */
(function () {
  "use strict";
  if (window.__fbStudyCardLoaded) return;
  window.__fbStudyCardLoaded = true;

  var WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";

  var SUBJECTS_12 = [
    { key: "History", label: "🏛️ History (इतिहास)" },
    { key: "Geography", label: "🌍 Geography (भूगोल)" },
    { key: "Political Science", label: "⚖️ Political Science (राजनीति विज्ञान)" },
    { key: "Hindi", label: "📖 Hindi (हिंदी)" },
    { key: "English", label: "📝 English (अंग्रेज़ी)" },
    { key: "Home Science", label: "🏠 Home Science (गृह विज्ञान)" }
  ];

  var SUBJECTS_10 = [
    { key: "10_Science", label: "🔬 Science (विज्ञान)" },
    { key: "10_SocialScience", label: "🌏 Social Science (सामाजिक विज्ञान)" },
    { key: "10_Maths", label: "➗ Maths (गणित)" },
    { key: "10_Hindi", label: "📖 Hindi (हिंदी)" },
    { key: "10_English", label: "📝 English (अंग्रेज़ी)" },
    { key: "10_Sanskrit", label: "🕉️ Sanskrit (संस्कृत)" }
  ];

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
    '<g transform="translate(450, 26)"><circle r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><polygon points="0,-9 2.5,-2 -2.5,-2" fill="#dc2626"/><polygon points="0,9 2.5,2 -2.5,2" fill="#64748b"/><text x="0" y="-14" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">उ</text></g>' +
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
    '<rect x="118" y="218" width="244" height="22" rx="11" fill="#0f172a" opacity="0.82"/>' +
    '<text x="240" y="233" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e0f2fe">सिंधु • रावी • भोगवा नदी (जल व समुद्री व्यापार)</text>' +
    '<line x1="99" y1="176" x2="99" y2="193" stroke="#0369a1" stroke-width="2" stroke-dasharray="3,2"/>' +
    '<line x1="273" y1="170" x2="273" y2="197" stroke="#0369a1" stroke-width="2" stroke-dasharray="3,2"/>' +
    '<line x1="416" y1="168" x2="416" y2="194" stroke="#f59e0b" stroke-width="2.4"/>' +
    '<polygon points="416,199 411,191 421,191" fill="#f59e0b"/>' +
    '</svg>';

  var RAJA_KISAN_SVG =
    '<svg id="fbScDiagramSvg" viewBox="0 0 480 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="मौर्य साम्राज्य और महाजनपद व्यवस्था आरेख">' +
    '<defs>' +
    '<linearGradient id="rkBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>' +
    '<linearGradient id="rkGold" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fbbf24"/></linearGradient>' +
    '</defs>' +
    '<rect width="480" height="240" rx="10" fill="url(#rkBg)"/>' +
    '<rect x="92" y="10" width="296" height="24" rx="12" fill="url(#rkGold)"/>' +
    '<text x="240" y="26" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e1b4b">600 ई.पू.–600 ई. : राज्य एवं प्रशासन संरचना</text>' +
    '<rect x="18" y="52" width="136" height="90" rx="10" fill="#1e293b" stroke="#6366f1" stroke-width="2"/>' +
    '<rect x="30" y="44" width="112" height="18" rx="9" fill="#4f46e5"/>' +
    '<text x="86" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">1. 16 महाजनपद</text>' +
    '<text x="86" y="79" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fbbf24">सर्वश्रेष्ठ: मगध</text>' +
    '<text x="86" y="96" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• उपजाऊ गंगा मैदान</text>' +
    '<text x="86" y="110" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• लौह खदान व हाथी</text>' +
    '<text x="86" y="124" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• राजधानी: पाटलिपुत्र</text>' +
    '<line x1="154" y1="97" x2="170" y2="97" stroke="#fbbf24" stroke-width="2.2"/>' +
    '<polygon points="172,97 166,93 166,101" fill="#fbbf24"/>' +
    '<rect x="172" y="52" width="136" height="90" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>' +
    '<rect x="184" y="44" width="112" height="18" rx="9" fill="#d97706"/>' +
    '<text x="240" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">2. मौर्य साम्राज्य</text>' +
    '<text x="240" y="79" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fde68a">चंद्रगुप्त व अशोक</text>' +
    '<text x="240" y="96" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• 5 राजनीतिक केंद्र</text>' +
    '<text x="240" y="110" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• धम्म नीति व अभिलेख</text>' +
    '<text x="240" y="124" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• अर्थशास्त्र (कौटिल्य)</text>' +
    '<line x1="308" y1="97" x2="324" y2="97" stroke="#10b981" stroke-width="2.2"/>' +
    '<polygon points="326,97 320,93 320,101" fill="#10b981"/>' +
    '<rect x="326" y="52" width="136" height="90" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/>' +
    '<rect x="338" y="44" width="112" height="18" rx="9" fill="#059669"/>' +
    '<text x="394" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">3. कृषि व व्यापार</text>' +
    '<text x="394" y="79" text-anchor="middle" font-size="10.5" font-weight="800" fill="#6ee7b7">अर्थव्यवस्था आधार</text>' +
    '<text x="394" y="96" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• लोहे के फाल वाला हल</text>' +
    '<text x="394" y="110" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• भूमिदान (अग्रहार)</text>' +
    '<text x="394" y="124" text-anchor="middle" font-size="8.8" fill="#cbd5e1">• आहत व स्वर्ण सिक्के</text>' +
    '<line x1="40" y1="186" x2="440" y2="186" stroke="#475569" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="70" cy="186" r="7" fill="#6366f1"/><text x="70" y="172" text-anchor="middle" font-size="8.5" font-weight="800" fill="#a5b4fc">600 ई.पू.</text><text x="70" y="206" text-anchor="middle" font-size="8" fill="#cbd5e1">महाजनपद</text>' +
    '<circle cx="185" cy="186" r="7" fill="#f59e0b"/><text x="185" y="172" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fcd34d">321 ई.पू.</text><text x="185" y="206" text-anchor="middle" font-size="8" fill="#cbd5e1">मौर्य स्थापना</text>' +
    '<circle cx="300" cy="186" r="7" fill="#10b981"/><text x="300" y="172" text-anchor="middle" font-size="8.5" font-weight="800" fill="#6ee7b7">272-231 ई.पू.</text><text x="300" y="206" text-anchor="middle" font-size="8" fill="#cbd5e1">अशोक काल</text>' +
    '<circle cx="410" cy="186" r="7" fill="#f43f5e"/><text x="410" y="172" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fda4af">1837 ई.</text><text x="410" y="206" text-anchor="middle" font-size="8" fill="#cbd5e1">प्रिंसेप खोज</text>' +
    '<text x="240" y="228" text-anchor="middle" font-size="8.8" font-weight="700" fill="#94a3b8">मुख्य स्रोत: ब्राह्मी/खरोष्ठी अभिलेख • अर्थशास्त्र • मेगस्थनीज की इंडिका</text>' +
    '</svg>';

  var BUILTIN_PRESETS = [
    {
      cls: "12",
      re: /हड़प्पा|सिंधु|harappa|indus|ईंटें|मनके/i,
      data: {
        badge: "Topper Short Notes • Ch 01",
        pyq: "PYQ: 2022, 2025, 2026",
        title: "हड़प्पा सभ्यता",
        subtitle: "ईंटें, मनके तथा अस्थियाँ • Class 12 History (Bihar Board)",
        stats: [
          { label: "परिपक्व काल", val: "2600–1900 ई.पू." },
          { label: "प्रथम खोज", val: "1921 ई. हड़प्पा (रावी)" },
          { label: "सभ्यता का युग", val: "कांस्य युगीन नगरीय" }
        ],
        points: [
          { head: "खोजकर्ता:", body: "हड़प्पा की खोज दयाराम साहनी (1921) और मोहनजोदड़ो की राखालदास बनर्जी (1922) ने जॉन मार्शल के निर्देशन में की।" },
          { head: "नगर नियोजन:", body: "बस्तियाँ दो भागों में थीं—दुर्ग (ऊँचा/छोटा) और निचला नगर (आवासीय)। सड़कें ग्रिड पद्धति (90° समकोण) पर थीं।" },
          { head: "प्रमुख स्थल:", body: "लोथल (गोदीबाड़ा/बंदरगाह), कालीबंगा (जुते हुए खेत), धौलावीरा (उन्नत जल संरक्षण)।" },
          { head: "व्यापार व माप:", body: "मेसोपोटामिया (लेखों में मेलुहा) से समुद्री व्यापार, चर्ट पत्थर के घनाकार बाट एवं सेलखड़ी की मुहरें।" }
        ],
        conclusion: "सटीक नगर नियोजन, ढकी हुई जल निकासी, पक्की ईंटों (4:2:1 अनुपात) और विदेशी व्यापार के कारण हड़प्पा सभ्यता प्राचीन विश्व की सबसे उन्नत व सुव्यवस्थित नगरीय सभ्यता थी।",
        chips: ["🧱 ईंट अनुपात: 4:2:1", "⚖️ बाट पत्थर: चर्ट", "✍️ लिपि: भावचित्रात्मक", "📉 पतन: ~1900 ई.पू."],
        svg: HARAPPA_SVG
      }
    },
    {
      cls: "12",
      re: /राजा.*किसान|raja.*kisan|मौर्य|maurya|महाजनपद|ashok|अशोक/i,
      data: {
        badge: "Topper Short Notes • Ch 02",
        pyq: "VVI • 2027",
        title: "राजा, किसान और नगर",
        subtitle: "आरंभिक राज्य और अर्थव्यवस्थाएँ • Class 12 History (Bihar Board)",
        stats: [
          { label: "कालखंड", val: "600 ई.पू.–600 ई." },
          { label: "प्रमुख महाजनपद", val: "मगध (16 में श्रेष्ठ)" },
          { label: "ब्राह्मी लिपि अर्थ", val: "1837 (जेम्स प्रिंसेप)" }
        ],
        points: [
          { head: "प्रारंभिक राज्य:", body: "1837 में जेम्स प्रिंसेप ने ब्राह्मी और खरोष्ठी लिपियों का अर्थ निकाला। छठी शताब्दी ई.पू. में 16 महाजनपद उभरे, जिनमें मगध सबसे शक्तिशाली बना।" },
          { head: "मौर्य साम्राज्य:", body: "321 ई.पू. में चंद्रगुप्त मौर्य ने स्थापना की। मेगस्थनीज की 'इंडिका', कौटिल्य का 'अर्थशास्त्र' व अशोक के अभिलेख इसके प्रमुख स्रोत हैं।" },
          { head: "अशोक का धम्म:", body: "बड़ों का सम्मान, संन्यासियों के प्रति उदारता, अहिंसा और धार्मिक सहिष्णुता के प्रचार के लिए अशोक ने 'धम्म महामात्त' नियुक्त किए।" },
          { head: "कृषि व नगर:", body: "लोहे के फाल वाले हल व सिंचाई से उपज बढ़ी। गुप्तकाल में सोने के सिक्के और भूमिदान (प्रभावती गुप्त का अभिलेख) का विशेष प्रचलन हुआ।" }
        ],
        conclusion: "मगध के उत्कर्ष, मौर्यों की सुव्यवस्थित प्रशासनिक प्रणाली, अशोक के धम्म और कृषि-व्यापार विस्तार ने प्राचीन भारत की राजनीतिक व आर्थिक नींव को अत्यंत सुदृढ़ बनाया।",
        chips: ["📜 अर्थशास्त्र: कौटिल्य", "🏛️ राजधानी: पाटलिपुत्र", "🪙 सिक्के: आहत व स्वर्ण", "👑 कुल केंद्र: 5 प्रमुख"],
        svg: RAJA_KISAN_SVG
      }
    }
  ];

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

  function getAllQuestionsObj() {
    try {
      if (typeof allQuestions !== "undefined" && allQuestions) return allQuestions;
    } catch (e) {}
    return window.allQuestions || {};
  }

  function getSubjectsForCurrentClass() {
    return getCurrentClassKey() === "10" ? SUBJECTS_10 : SUBJECTS_12;
  }

  function getChaptersForSubject(subjectKey) {
    var aq = getAllQuestionsObj();
    var map = aq && aq[subjectKey];
    if (!map || typeof map !== "object") return [];
    return Object.keys(map);
  }

  function getSubjectDisplayName(subjectKey) {
    var list = SUBJECTS_12.concat(SUBJECTS_10);
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === subjectKey) return list[i].label.replace(/^[^\s]+\s+/, "");
    }
    return subjectKey || "";
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function buildDarkFlowchartSvg(data) {
    var title = esc((data.title || "टॉपिक सार आरेख").slice(0, 28));
    var pts = Array.isArray(data.points) ? data.points.slice(0, 4) : [];
    var colors = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e"];
    var labels = pts.map(function (p) {
      var h = (p.head || "").replace(/[:：]\s*$/, "").trim();
      return h.length > 15 ? h.slice(0, 14) + "…" : h;
    });
    while (labels.length < 4) labels.push("बिंदु " + (labels.length + 1));

    return (
      '<svg id="fbScDiagramSvg" viewBox="0 0 480 185" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="fbDarkFlowBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs>' +
      '<rect width="480" height="185" rx="10" fill="url(#fbDarkFlowBg)"/>' +
      '<rect x="118" y="16" width="244" height="34" rx="17" fill="#f59e0b"/>' +
      '<text x="240" y="38" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e1b4b">' + title + '</text>' +
      '<line x1="240" y1="50" x2="240" y2="74" stroke="#64748b" stroke-width="2"/>' +
      '<line x1="65" y1="74" x2="415" y2="74" stroke="#64748b" stroke-width="2"/>' +
      labels.map(function (lb, i) {
        var cx = 65 + i * 116;
        return (
          '<line x1="' + cx + '" y1="74" x2="' + cx + '" y2="96" stroke="' + colors[i] + '" stroke-width="2.2"/>' +
          '<rect x="' + (cx - 51) + '" y="96" width="102" height="60" rx="10" fill="#1e293b" stroke="' + colors[i] + '" stroke-width="2"/>' +
          '<circle cx="' + cx + '" cy="113" r="10" fill="' + colors[i] + '"/>' +
          '<text x="' + cx + '" y="117" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">0' + (i + 1) + '</text>' +
          '<text x="' + cx + '" y="142" text-anchor="middle" font-size="9.8" font-weight="800" fill="#f1f5f9">' + esc(lb) + '</text>'
        );
      }).join("") +
      '</svg>'
    );
  }

  function injectStyles() {
    var old = document.getElementById("fbStudyCardCss");
    if (old) old.remove();
    var css =
      '.fb-sc-trigger-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(245,158,11,0.5);background:linear-gradient(135deg,rgba(245,158,11,0.18),rgba(99,102,241,0.2));color:#fcd34d;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;margin-left:6px;}' +
      'body.light-mode .fb-sc-trigger-btn{color:#b45309;background:rgba(254,243,199,0.9);border-color:#f59e0b;}' +
      '#fbStudyCardOverlay{position:fixed;inset:0;z-index:100020;background:radial-gradient(circle at top center,#1e293b 0%,#0b1120 65%,#050814 100%);display:none;flex-direction:column;align-items:center;justify-content:flex-start;padding:12px 10px 36px;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:"Noto Sans Devanagari","Kohinoor Devanagari",system-ui,sans-serif;}' +
      '#fbStudyCardOverlay.open{display:flex;}' +
      '#fbStudyCardOverlay *{box-sizing:border-box;}' +
      '#fbStudyCardOverlay .fb-sc-prompt-box{width:100%;max-width:440px;margin-top:9vh;background:#0f172a;border:1px solid rgba(148,163,184,0.26);border-radius:18px;padding:18px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.65);}' +
      '#fbStudyCardOverlay .fb-sc-prompt-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;}' +
      '#fbStudyCardOverlay .fb-sc-prompt-title{font-size:16px;font-weight:800;color:#fbbf24;}' +
      '#fbStudyCardOverlay .fb-sc-close{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.18);color:#f8fafc;width:30px;height:30px;border-radius:50%;font-size:18px;cursor:pointer;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0;}' +
      '#fbStudyCardOverlay .fb-sc-label{display:block;font-size:11.5px;font-weight:700;color:#cbd5e1;margin:8px 0 5px;}' +
      '#fbStudyCardOverlay .fb-sc-select,#fbStudyCardOverlay .fb-sc-input{width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #475569;background:#1e293b;color:#f8fafc;font-size:13.5px;font-weight:600;outline:none;margin-bottom:6px;appearance:auto;}' +
      '#fbStudyCardOverlay .fb-sc-select:focus,#fbStudyCardOverlay .fb-sc-input:focus{border-color:#f59e0b;}' +
      '#fbStudyCardOverlay .fb-sc-divider{display:flex;align-items:center;gap:8px;margin:10px 0 8px;color:#64748b;font-size:11px;font-weight:700;}' +
      '#fbStudyCardOverlay .fb-sc-divider::before,#fbStudyCardOverlay .fb-sc-divider::after{content:"";flex:1;height:1px;background:rgba(148,163,184,0.2);}' +
      '#fbStudyCardOverlay .fb-sc-gen-btn{width:100%;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;color:#fff;background:linear-gradient(135deg,#f59e0b,#ea580c);cursor:pointer;box-shadow:0 8px 20px rgba(245,158,11,0.35);margin-top:8px;}' +
      '#fbStudyCardOverlay .fb-sc-toolbar{width:100%;max-width:540px;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;}' +
      '#fbStudyCardOverlay .fb-sc-brand{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);padding:5px 11px;border-radius:999px;color:#f8fafc;font-size:11.5px;font-weight:700;cursor:pointer;}' +
      '#fbStudyCardOverlay .fb-sc-bdot{width:7px;height:7px;border-radius:50%;background:#f59e0b;box-shadow:0 0 8px #f59e0b;}' +
      '#fbStudyCardOverlay .fb-sc-tbtn{border:1px solid rgba(255,255,255,0.2)!important;border-radius:10px!important;padding:6px 11px!important;font-size:11.5px!important;font-weight:700!important;cursor:pointer;color:#f1f5f9!important;background:rgba(255,255,255,0.1)!important;background-image:none!important;width:auto!important;height:auto!important;box-shadow:none!important;}' +
      '#fbStudyCardOverlay .fb-sc-tbtn.gold{background:linear-gradient(135deg,#f59e0b,#ea580c)!important;color:#fff!important;border:none!important;box-shadow:0 6px 16px rgba(245,158,11,0.32)!important;}' +
      '#fbStudyCardOverlay .fb-sc-stack{position:relative;width:100%;max-width:540px;}' +
      '#fbStudyCardOverlay .fb-sc-card{position:relative;z-index:2;background-color:#17181c;background-image:linear-gradient(to right,transparent 0,transparent 38px,rgba(244,63,94,0.22) 38px,rgba(244,63,94,0.22) 39px,transparent 39px),repeating-linear-gradient(to bottom,transparent 0,transparent 31px,rgba(148,163,184,0.06) 32px);border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.65),0 0 0 1px rgba(148,163,184,0.18);color:#e2e8f0;}' +
      '#fbStudyCardOverlay .fb-sc-hero{background:linear-gradient(135deg,#1e1b4b 0%,#312e81 52%,#0f172a 100%);padding:16px 18px 14px 48px;color:#fff;position:relative;border-bottom:3px solid #f59e0b;}' +
      '#fbStudyCardOverlay .fb-sc-spiral{position:absolute;left:13px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;}' +
      '#fbStudyCardOverlay .fb-sc-sdot{width:10px;height:10px;border-radius:50%;background:#0b1120;border:2px solid #94a3b8;box-shadow:inset 0 1px 2px rgba(0,0,0,0.8);}' +
      '#fbStudyCardOverlay .fb-sc-hrow{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin-bottom:8px;}' +
      '#fbStudyCardOverlay .fb-sc-pill-g{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1e1b4b;font-size:10px;font-weight:900;padding:3px 10px;border-radius:999px;letter-spacing:0.3px;text-transform:uppercase;}' +
      '#fbStudyCardOverlay .fb-sc-pill-p{background:rgba(168,85,247,0.22);border:1px solid rgba(216,180,254,0.45);color:#f3e8ff;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;}' +
      '#fbStudyCardOverlay .fb-sc-htitle{font-size:21px;font-weight:900;line-height:1.25;margin:0;color:#ffffff;}' +
      '#fbStudyCardOverlay .fb-sc-hsub{font-size:11.5px;color:#c7d2fe;margin:3px 0 0;font-weight:500;}' +
      '#fbStudyCardOverlay .fb-sc-body{padding:14px 14px 18px 46px;}' +
      '#fbStudyCardOverlay .fb-sc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:13px;}' +
      '#fbStudyCardOverlay .fb-sc-stat{background:#12151c;border:1px solid rgba(148,163,184,0.22);border-top:3px solid #6366f1;border-radius:10px;padding:8px 5px;text-align:center;}' +
      '#fbStudyCardOverlay .fb-sc-stat:nth-child(2){border-top-color:#f59e0b;}' +
      '#fbStudyCardOverlay .fb-sc-stat:nth-child(3){border-top-color:#10b981;}' +
      '#fbStudyCardOverlay .fb-sc-slabel{font-size:9.2px;color:#94a3b8;font-weight:700;}' +
      '#fbStudyCardOverlay .fb-sc-sval{font-size:11px;color:#f8fafc;font-weight:800;margin-top:3px;line-height:1.28;}' +
      '#fbStudyCardOverlay .fb-sc-sechead{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:#e2e8f0;margin:2px 0 9px;}' +
      '#fbStudyCardOverlay .fb-sc-secbar{width:4px;height:14px;border-radius:3px;background:linear-gradient(180deg,#6366f1,#ec4899);flex-shrink:0;}' +
      '#fbStudyCardOverlay .fb-sc-points{display:grid;gap:8px;margin-bottom:13px;}' +
      '#fbStudyCardOverlay .fb-sc-pt{display:flex;gap:9px;align-items:flex-start;background:#1f2128;border:1px solid rgba(148,163,184,0.2);border-radius:11px;padding:9px 10px;}' +
      '#fbStudyCardOverlay .fb-sc-pnum{flex-shrink:0;width:23px;height:23px;border-radius:7px;background:rgba(99,102,241,0.22);color:#a5b4fc;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;margin-top:1px;}' +
      '#fbStudyCardOverlay .fb-sc-pt:nth-child(2) .fb-sc-pnum{background:rgba(245,158,11,0.22);color:#fcd34d;}' +
      '#fbStudyCardOverlay .fb-sc-pt:nth-child(3) .fb-sc-pnum{background:rgba(16,185,129,0.22);color:#6ee7b7;}' +
      '#fbStudyCardOverlay .fb-sc-pt:nth-child(4) .fb-sc-pnum{background:rgba(244,63,94,0.22);color:#fda4af;}' +
      '#fbStudyCardOverlay .fb-sc-ptxt{font-size:12.2px;line-height:1.5;color:#cbd5e1;}' +
      '#fbStudyCardOverlay .fb-sc-ptxt strong{color:#f8fafc;font-weight:800;}' +
      '#fbStudyCardOverlay .fb-sc-diag{background:#121722;border:1.5px solid rgba(148,163,184,0.28);border-radius:12px;padding:7px;margin-bottom:13px;}' +
      '#fbStudyCardOverlay .fb-sc-diag svg{width:100%;height:auto;display:block;border-radius:8px;}' +
      '#fbStudyCardOverlay .fb-sc-conc{background:linear-gradient(135deg,rgba(120,53,15,0.38),rgba(69,26,3,0.48));border:1px solid rgba(251,191,36,0.35);border-left:4px solid #f59e0b;border-radius:11px;padding:10px 12px;margin-bottom:11px;}' +
      '#fbStudyCardOverlay .fb-sc-ctitle{font-size:11.5px;font-weight:900;color:#fcd34d;margin-bottom:3px;}' +
      '#fbStudyCardOverlay .fb-sc-ctxt{font-size:12.2px;line-height:1.52;color:#fde68a;font-weight:600;}' +
      '#fbStudyCardOverlay .fb-sc-chips{display:flex!important;flex-wrap:wrap!important;gap:6px!important;align-items:center!important;margin-top:8px!important;}' +
      '#fbStudyCardOverlay .fb-sc-chip{display:inline-flex!important;align-items:center!important;width:auto!important;height:auto!important;min-height:0!important;max-width:none!important;font-size:10.8px!important;font-weight:700!important;line-height:1.35!important;padding:4px 10px!important;border-radius:999px!important;background:#1e293b!important;background-image:none!important;color:#e2e8f0!important;border:1px solid rgba(148,163,184,0.32)!important;box-shadow:none!important;text-shadow:none!important;white-space:nowrap!important;margin:0!important;transform:none!important;}' +
      '#fbStudyCardOverlay .fb-sc-foot{display:flex;justify-content:space-between;margin-top:12px;padding-top:9px;border-top:1px dashed rgba(148,163,184,0.25);font-size:10px;font-weight:700;color:#94a3b8;}' +
      '#fbStudyCardOverlay .fb-sc-foot span:first-child{color:#a5b4fc;}' +
      '#fbStudyCardOverlay .fb-sc-load{padding:26px 14px;text-align:center;color:#fde68a;font-size:14px;font-weight:700;line-height:1.5;}' +
      '@media print{body *{visibility:hidden;}#fbStudyCardOverlay,#fbStudyCardOverlay .fb-sc-card,#fbStudyCardOverlay .fb-sc-card *{visibility:visible;}#fbStudyCardOverlay{position:absolute;inset:0;background:#111;padding:0;}.fb-sc-toolbar{display:none!important;}}';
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
    window.__fbLastStudyCardData = data;
    var stats = Array.isArray(data.stats) ? data.stats.slice(0, 3) : [];
    var points = Array.isArray(data.points) ? data.points.slice(0, 4) : [];
    var chips = Array.isArray(data.chips) ? data.chips.slice(0, 4) : [];
    var svg = data.svg || buildDarkFlowchartSvg(data);

    return (
      '<div class="fb-sc-toolbar">' +
      '  <button type="button" class="fb-sc-brand" onclick="window.openFbStudyCardModal()"><span class="fb-sc-bdot"></span><span>← नया कार्ड</span></button>' +
      '  <div style="display:flex;gap:6px;align-items:center;">' +
      '    <button type="button" class="fb-sc-tbtn" onclick="window.print()">Print / PDF</button>' +
      '    <button type="button" class="fb-sc-tbtn gold" onclick="window.downloadFbStudyCardPng()">Save PNG</button>' +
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
      '      <footer class="fb-sc-foot"><span>★ Focus Board • AI Guru</span><span>Page 01 / ' + esc(getActiveClassLabel()) + '</span></footer>' +
      '    </div>' +
      '  </article>' +
      '</div>'
    );
  }

  function extractWorkerText(json) {
    return (
      (json && json.reply) ||
      (json && json.text) ||
      (json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text) ||
      ""
    );
  }

  function isJunkLine(line) {
    if (!line || line.length < 6) return true;
    if (/^(TITLE|SUB|SUBTITLE|PYQ|BADGE|STAT\d*|P\d+|CONC|CONCLUSION|CHIPS?\d*)\s*:/i.test(line)) return true;
    if (/[\{\}\[\]`]/.test(line)) return true;
    if (/"badge"|"subtitle"|"stats"|"points"/i.test(line)) return true;
    return false;
  }

  function cleanText(s) {
    return String(s || "")
      .replace(/```[a-z]*\s*/gi, "")
      .replace(/```/g, "")
      .replace(/\*\*/g, "")
      .replace(/^[\-\*•\d\.\)]+\s*/, "")
      .replace(/^(TITLE|SUB|SUBTITLE|PYQ|BADGE|STAT\d*|P\d+|CONC|CONCLUSION|CHIPS?\d*)\s*:\s*/i, "")
      .trim();
  }

  function parsePointsReply(raw) {
    var lines = String(raw || "").split(/\r?\n/);
    var pts = [];
    for (var i = 0; i < lines.length; i++) {
      var l = cleanText(lines[i]);
      if (isJunkLine(l)) continue;
      var ci = l.indexOf(":");
      if (ci > 1 && ci < 28 && ci < l.length - 4) {
        pts.push({ head: l.slice(0, ci + 1).trim(), body: l.slice(ci + 1).trim() });
      } else if (l.length > 14) {
        pts.push({ head: "मुख्य बिंदु:", body: l });
      }
      if (pts.length >= 4) break;
    }
    return pts;
  }

  function parseMetaReply(raw, fallbackTopic, clsLabel) {
    var lines = String(raw || "").split(/\r?\n/).map(cleanText).filter(function (l) { return !isJunkLine(l); });
    var stats = [];
    var conclusion = "";
    var chips = [];

    if (lines[0] && lines[0].indexOf("|") !== -1) {
      var sparts = lines[0].split(/[;；]/);
      for (var i = 0; i < sparts.length && stats.length < 3; i++) {
        var kv = sparts[i].split("|");
        if (kv.length >= 2) {
          stats.push({ label: kv[0].trim().slice(0, 18), val: kv[1].trim().slice(0, 26) });
        }
      }
    }
    if (lines[1] && lines[1].length > 14) conclusion = lines[1];
    if (lines[2] && lines[2].indexOf("|") !== -1) {
      chips = lines[2].split("|").map(function (c) { return c.trim(); }).filter(function (c) { return c.length > 1 && c.length <= 26; }).slice(0, 4);
    }

    if (stats.length < 3) {
      stats = [
        { label: "कक्षा", val: clsLabel },
        { label: "बोर्ड", val: "Bihar Board" },
        { label: "महत्व", val: "VVI रिवीजन" }
      ];
    }
    if (!conclusion) {
      conclusion = fallbackTopic + " के इन मुख्य बिंदुओं को क्रमबद्ध रूप से याद करने से परीक्षा में सटीक उत्तर लिखने में सहायता मिलती है।";
    }
    return { stats: stats, conclusion: conclusion, chips: chips };
  }

  function askWorker(prompt, cls) {
    return fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        userClass: cls
      })
    }).then(function (r) { return r.json(); }).then(extractWorkerText);
  }

  function generateStudyCard(topic, subjectName) {
    var clean = String(topic || "").trim();
    if (!clean) return;
    injectStyles();
    var ov = ensureOverlay();
    ov.classList.add("open");

    var clsKey = getCurrentClassKey();
    for (var i = 0; i < BUILTIN_PRESETS.length; i++) {
      var p = BUILTIN_PRESETS[i];
      if (p.cls === clsKey && p.re.test(clean)) {
        ov.innerHTML = renderCardHtml(p.data);
        return;
      }
    }

    var cls = getActiveClassLabel();
    var subText = subjectName ? (subjectName + " • " + cls + " • Bihar Board") : (cls + " • Bihar Board");

    ov.innerHTML =
      '<div class="fb-sc-prompt-box">' +
      '  <div class="fb-sc-load">★ “' + esc(clean) + '” का Dark Pro Study Card तैयार हो रहा है...</div>' +
      '</div>';

    var ctx = subjectName ? (subjectName + " विषय के ") : "";
    var pPoints =
      "Bihar Board (" + cls + ") के " + ctx + "'" + clean + "' अध्याय के केवल 4 सबसे महत्वपूर्ण परीक्षा बिंदु हिंदी में लिखो। " +
      "कोई भूमिका, JSON या कोड मत लिखो। हर लाइन ठीक इस तरह हो:\nशीर्षक: एक छोटा सटीक तथ्य वाक्य";

    var pMeta =
      "Bihar Board (" + cls + ") के " + ctx + "'" + clean + "' अध्याय के लिए ठीक 3 छोटी लाइनें हिंदी में लिखो (कोई लेबल या JSON मत लिखना):\n" +
      "लाइन 1: तीन छोटे तथ्य इस फॉर्मेट में -> विषय/काल|मान ; मुख्य|मान ; महत्व|मान\n" +
      "लाइन 2: 1 वाक्य में परीक्षा उपयोगी निष्कर्ष\n" +
      "लाइन 3: तीन छोटे कीवर्ड इस फॉर्मेट में -> शब्द1 | शब्द2 | शब्द3";

    Promise.all([askWorker(pPoints, cls), askWorker(pMeta, cls)])
      .then(function (res) {
        var points = parsePointsReply(res[0]);
        if (points.length < 2) {
          ov.innerHTML =
            '<div class="fb-sc-prompt-box">' +
            '  <div class="fb-sc-prompt-head"><span class="fb-sc-prompt-title">दोबारा प्रयास करें</span><button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()">×</button></div>' +
            '  <p style="font-size:13px;color:#cbd5e1;margin-bottom:12px;">“' + esc(clean) + '” का कार्ड अभी पूरा प्राप्त नहीं हुआ। कृपया दोबारा बटन दबाएं।</p>' +
            '  <button type="button" class="fb-sc-gen-btn" onclick="window.generateFbStudyCard(' + JSON.stringify(clean).replace(/"/g, "&quot;") + ',' + JSON.stringify(subjectName || "").replace(/"/g, "&quot;") + ')">↻ दोबारा बनाएं</button>' +
            '</div>';
          return;
        }
        var meta = parseMetaReply(res[1], clean, cls);
        ov.innerHTML = renderCardHtml({
          badge: "Topper Short Notes",
          pyq: "VVI • 2027",
          title: clean,
          subtitle: subText,
          stats: meta.stats,
          points: points,
          conclusion: meta.conclusion,
          chips: meta.chips
        });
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

  function populateChapterDropdown(subjectKey) {
    var chSel = document.getElementById("fbScChapterSelect");
    if (!chSel) return;
    var chapters = getChaptersForSubject(subjectKey);
    if (!chapters.length) {
      chSel.innerHTML = '<option value="">— इस विषय में अभी कोई चैप्टर लोड नहीं है —</option>';
      return;
    }
    var opts = ['<option value="">— चैप्टर चुनें (चुनते ही कार्ड बनेगा) —</option>'];
    for (var i = 0; i < chapters.length; i++) {
      opts.push('<option value="' + esc(chapters[i]) + '">' + (i + 1) + ". " + esc(chapters[i]) + "</option>");
    }
    chSel.innerHTML = opts.join("");
  }

  function openStudyCardModal() {
    injectStyles();
    var is10 = getCurrentClassKey() === "10";
    var subjects = getSubjectsForCurrentClass();
    var ov = ensureOverlay();
    ov.classList.add("open");

    var subOpts = subjects.map(function (s) {
      return '<option value="' + esc(s.key) + '">' + esc(s.label) + '</option>';
    }).join("");

    ov.innerHTML =
      '<div class="fb-sc-prompt-box">' +
      '  <div class="fb-sc-prompt-head">' +
      '    <span class="fb-sc-prompt-title">📒 Pro Study Card (' + (is10 ? "Class 10" : "Class 12") + ')</span>' +
      '    <button type="button" class="fb-sc-close" onclick="window.closeFbStudyCard()" aria-label="Close">×</button>' +
      '  </div>' +
      '  <p style="font-size:12px;color:#94a3b8;margin-bottom:8px;">विषय और चैप्टर चुनें — चुनते ही उसका <strong>Dark Pro Topper Card</strong> तैयार हो जाएगा।</p>' +
      '  <label class="fb-sc-label" for="fbScSubjectSelect">1. विषय (Subject) चुनें</label>' +
      '  <select id="fbScSubjectSelect" class="fb-sc-select">' + subOpts + '</select>' +
      '  <label class="fb-sc-label" for="fbScChapterSelect">2. अध्याय (Chapter) चुनें</label>' +
      '  <select id="fbScChapterSelect" class="fb-sc-select"></select>' +
      '  <div class="fb-sc-divider">या खुद टॉपिक लिखें</div>' +
      '  <input type="text" id="fbScTopicInput" class="fb-sc-input" placeholder="' + (is10 ? 'जैसे: प्रकाश का परावर्तन, त्रिकोणमिति...' : 'जैसे: मौर्य साम्राज्य, 1857 की क्रांति...') + '" />' +
      '  <button type="button" id="fbScBuildBtn" class="fb-sc-gen-btn">★ Dark Pro Card बनाएं</button>' +
      '</div>';

    var subSel = document.getElementById("fbScSubjectSelect");
    var chSel = document.getElementById("fbScChapterSelect");
    var inp = document.getElementById("fbScTopicInput");
    var buildBtn = document.getElementById("fbScBuildBtn");

    if (subSel) {
      populateChapterDropdown(subSel.value);
      subSel.addEventListener("change", function () {
        populateChapterDropdown(subSel.value);
      });
    }

    if (chSel) {
      chSel.addEventListener("change", function () {
        if (chSel.value) {
          generateStudyCard(chSel.value, getSubjectDisplayName(subSel ? subSel.value : ""));
        }
      });
    }

    if (buildBtn) {
      buildBtn.addEventListener("click", function () {
        var typed = inp ? inp.value.trim() : "";
        var picked = chSel ? chSel.value.trim() : "";
        var subName = getSubjectDisplayName(subSel ? subSel.value : "");
        if (typed) generateStudyCard(typed, subName);
        else if (picked) generateStudyCard(picked, subName);
      });
    }

    if (inp) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && inp.value.trim()) {
          generateStudyCard(inp.value.trim(), getSubjectDisplayName(subSel ? subSel.value : ""));
        }
      });
    }
  }


  function wrapCanvasText(ctx, text, maxWidth) {
    var words = String(text || "").split(/\s+/);
    var lines = [];
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function showToast(msg) {
    var t = document.getElementById("fbScToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "fbScToast";
      t.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:100050;background:#0f172a;color:#fde68a;border:1px solid #f59e0b;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;box-shadow:0 12px 30px rgba(0,0,0,0.55);";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(window.__fbScToastTimer);
    window.__fbScToastTimer = setTimeout(function () { t.style.display = "none"; }, 2600);
  }

  function loadSvgAsImage(svgEl) {
    return new Promise(function (resolve) {
      if (!svgEl) return resolve(null);
      try {
        var xml = new XMLSerializer().serializeToString(svgEl);
        if (!/xmlns=/.test(xml)) xml = xml.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
        var src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = src;
      } catch (e) { resolve(null); }
    });
  }

  function downloadCardAsPng() {
    var data = window.__fbLastStudyCardData;
    if (!data) {
      showToast("पहले कोई Study Card खोलें।");
      return;
    }
    showToast("PNG तैयार हो रहा है...");

    var svgEl = document.getElementById("fbScDiagramSvg");
    loadSvgAsImage(svgEl).then(function (diagImg) {
      var W = 1080;
      var PAD = 44;
      var CARD_X = PAD;
      var CARD_W = W - PAD * 2;
      var BODY_L = CARD_X + 76;
      var BODY_R = CARD_X + CARD_W - 36;
      var CONTENT_W = BODY_R - BODY_L;
      var font = '"Noto Sans Devanagari","Kohinoor Devanagari",system-ui,sans-serif';

      var stats = Array.isArray(data.stats) ? data.stats.slice(0, 3) : [];
      var points = Array.isArray(data.points) ? data.points.slice(0, 4) : [];
      var chips = Array.isArray(data.chips) ? data.chips.slice(0, 4) : [];

      // Measure height on dummy canvas
      var mCanvas = document.createElement("canvas");
      var mCtx = mCanvas.getContext("2d");

      var ptLayouts = points.map(function (p) {
        mCtx.font = "500 24px " + font;
        var full = (p.head ? p.head + " " : "") + (p.body || "");
        var lines = wrapCanvasText(mCtx, full, CONTENT_W - 84);
        return { head: p.head || "", body: p.body || "", lines: lines, h: Math.max(82, lines.length * 36 + 34) };
      });

      mCtx.font = "600 24px " + font;
      var concLines = wrapCanvasText(mCtx, data.conclusion || "", CONTENT_W - 52);
      var concH = Math.max(106, concLines.length * 36 + 74);

      var diagW = CONTENT_W - 24;
      var diagH = diagImg && diagImg.naturalWidth ? Math.round(diagW * (diagImg.naturalHeight / diagImg.naturalWidth)) : (diagImg ? Math.round(diagW * 0.52) : 0);

      var chipRows = 0;
      if (chips.length) {
        mCtx.font = "700 21px " + font;
        var rx = 0;
        chipRows = 1;
        for (var ci = 0; ci < chips.length; ci++) {
          var cw = mCtx.measureText(chips[ci]).width + 38;
          if (rx + cw > CONTENT_W && rx > 0) { chipRows++; rx = 0; }
          rx += cw + 14;
        }
      }

      var yCur = 44 + 210 + 30;
      if (stats.length) yCur += 118 + 26;
      yCur += 46; // section head
      for (var pi = 0; pi < ptLayouts.length; pi++) yCur += ptLayouts[pi].h + 16;
      if (diagH) yCur += diagH + 46;
      yCur += concH + 26;
      if (chipRows) yCur += chipRows * 52 + 12;
      yCur += 82 + 44; // footer + bottom pad

      var H = yCur;
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext("2d");

      // Outer dark gradient background
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#1e293b");
      bg.addColorStop(0.55, "#0b1120");
      bg.addColorStop(1, "#050814");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Card container
      var cardY = 44;
      var cardH = H - 88;
      ctx.save();
      rrect(ctx, CARD_X, cardY, CARD_W, cardH, 32);
      ctx.fillStyle = "#17181c";
      ctx.fill();
      ctx.clip();

      // Subtle ruled lines + left margin line
      ctx.strokeStyle = "rgba(148,163,184,0.06)";
      ctx.lineWidth = 2;
      for (var ly = cardY + 210; ly < cardY + cardH; ly += 52) {
        ctx.beginPath(); ctx.moveTo(CARD_X, ly); ctx.lineTo(CARD_X + CARD_W, ly); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(244,63,94,0.22)";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(CARD_X + 58, cardY + 210); ctx.lineTo(CARD_X + 58, cardY + cardH); ctx.stroke();

      // Hero banner
      var heroH = 210;
      var hGrad = ctx.createLinearGradient(CARD_X, cardY, CARD_X + CARD_W, cardY + heroH);
      hGrad.addColorStop(0, "#1e1b4b");
      hGrad.addColorStop(0.55, "#312e81");
      hGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = hGrad;
      ctx.fillRect(CARD_X, cardY, CARD_W, heroH);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(CARD_X, cardY + heroH - 6, CARD_W, 6);

      // Spiral dots
      for (var sd = 0; sd < 3; sd++) {
        ctx.beginPath();
        ctx.arc(CARD_X + 29, cardY + 48 + sd * 56, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#0b1120";
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#94a3b8";
        ctx.stroke();
      }

      // Gold badge
      var badgeTxt = "★ " + (data.badge || "TOPPER SHORT NOTES").toUpperCase();
      ctx.font = "800 19px " + font;
      var bw = ctx.measureText(badgeTxt).width + 36;
      rrect(ctx, BODY_L, cardY + 26, bw, 36, 18);
      ctx.fillStyle = "#f59e0b";
      ctx.fill();
      ctx.fillStyle = "#1e1b4b";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeTxt, BODY_L + 18, cardY + 45);

      // PYQ pill
      var pyqTxt = data.pyq || "VVI • 2027";
      ctx.font = "700 19px " + font;
      var pw = ctx.measureText(pyqTxt).width + 32;
      rrect(ctx, BODY_L, cardY + 72, pw, 32, 16);
      ctx.fillStyle = "rgba(168,85,247,0.28)";
      ctx.fill();
      ctx.strokeStyle = "rgba(216,180,254,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f3e8ff";
      ctx.fillText(pyqTxt, BODY_L + 16, cardY + 89);

      // Title & subtitle
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 42px " + font;
      ctx.fillText(String(data.title || "").slice(0, 32), BODY_L, cardY + 138);
      ctx.fillStyle = "#c7d2fe";
      ctx.font = "500 22px " + font;
      ctx.fillText(String(data.subtitle || (getActiveClassLabel() + " • Bihar Board")).slice(0, 56), BODY_L, cardY + 178);

      var y = cardY + heroH + 30;

      // Stats grid
      if (stats.length) {
        var gap = 16;
        var sw = (CONTENT_W - gap * (stats.length - 1)) / stats.length;
        var topCols = ["#6366f1", "#f59e0b", "#10b981"];
        for (var si = 0; si < stats.length; si++) {
          var sx = BODY_L + si * (sw + gap);
          rrect(ctx, sx, y, sw, 112, 18);
          ctx.fillStyle = "#12151c";
          ctx.fill();
          ctx.strokeStyle = "rgba(148,163,184,0.24)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = topCols[si % 3];
          ctx.fillRect(sx + 2, y, sw - 4, 6);
          ctx.textAlign = "center";
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 18px " + font;
          ctx.fillText(String(stats[si].label || "").slice(0, 18), sx + sw / 2, y + 36);
          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 22px " + font;
          ctx.fillText(String(stats[si].val || "").slice(0, 22), sx + sw / 2, y + 76);
        }
        ctx.textAlign = "left";
        y += 118 + 26;
      }

      // Section heading
      ctx.fillStyle = "#6366f1";
      rrect(ctx, BODY_L, y, 8, 28, 4);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "800 24px " + font;
      ctx.fillText("मुख्य परीक्षा बिंदु (एक नज़र में)", BODY_L + 20, y + 15);
      y += 46;

      // Numbered points
      var badgeBgs = ["rgba(99,102,241,0.24)", "rgba(245,158,11,0.22)", "rgba(16,185,129,0.22)", "rgba(244,63,94,0.22)"];
      var badgeFgs = ["#a5b4fc", "#fcd34d", "#6ee7b7", "#fda4af"];
      for (var k = 0; k < ptLayouts.length; k++) {
        var pl = ptLayouts[k];
        rrect(ctx, BODY_L, y, CONTENT_W, pl.h, 20);
        ctx.fillStyle = "#1f2128";
        ctx.fill();
        ctx.strokeStyle = "rgba(148,163,184,0.2)";
        ctx.lineWidth = 2;
        ctx.stroke();

        rrect(ctx, BODY_L + 18, y + 18, 44, 44, 12);
        ctx.fillStyle = badgeBgs[k % 4];
        ctx.fill();
        ctx.fillStyle = badgeFgs[k % 4];
        ctx.font = "800 21px " + font;
        ctx.textAlign = "center";
        ctx.fillText("0" + (k + 1), BODY_L + 40, y + 41);
        ctx.textAlign = "left";

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "500 24px " + font;
        for (var li = 0; li < pl.lines.length; li++) {
          ctx.fillText(pl.lines[li], BODY_L + 78, y + 36 + li * 36);
        }
        y += pl.h + 16;
      }

      // Diagram
      if (diagImg && diagH) {
        rrect(ctx, BODY_L, y, CONTENT_W, diagH + 22, 22);
        ctx.fillStyle = "#121722";
        ctx.fill();
        ctx.strokeStyle = "rgba(148,163,184,0.28)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(diagImg, BODY_L + 12, y + 11, diagW, diagH);
        y += diagH + 46;
      }

      // Conclusion callout
      rrect(ctx, BODY_L, y, CONTENT_W, concH, 20);
      ctx.fillStyle = "rgba(120,53,15,0.42)";
      ctx.fill();
      ctx.strokeStyle = "rgba(251,191,36,0.38)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(BODY_L, y + 4, 8, concH - 8);
      ctx.fillStyle = "#fcd34d";
      ctx.font = "800 22px " + font;
      ctx.fillText("💡 निष्कर्ष (परीक्षा में लिखने लायक सार)", BODY_L + 26, y + 32);
      ctx.fillStyle = "#fde68a";
      ctx.font = "600 24px " + font;
      for (var cli = 0; cli < concLines.length; cli++) {
        ctx.fillText(concLines[cli], BODY_L + 26, y + 72 + cli * 36);
      }
      y += concH + 26;

      // Revision chips
      if (chips.length) {
        ctx.font = "700 21px " + font;
        var cx = BODY_L;
        for (var ch = 0; ch < chips.length; ch++) {
          var ctxt = chips[ch];
          var cww = ctx.measureText(ctxt).width + 38;
          if (cx + cww > BODY_L + CONTENT_W && cx > BODY_L) {
            cx = BODY_L;
            y += 52;
          }
          rrect(ctx, cx, y, cww, 40, 20);
          ctx.fillStyle = "#1e293b";
          ctx.fill();
          ctx.strokeStyle = "rgba(148,163,184,0.32)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(ctxt, cx + 19, y + 21);
          cx += cww + 14;
        }
        y += 52 + 12;
      }

      // Footer
      ctx.strokeStyle = "rgba(148,163,184,0.28)";
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(BODY_L, y + 8); ctx.lineTo(BODY_R, y + 8); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#a5b4fc";
      ctx.font = "700 20px " + font;
      ctx.fillText("★ Focus Board • AI Guru", BODY_L, y + 40);
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "right";
      ctx.fillText("Page 01 / " + getActiveClassLabel(), BODY_R, y + 40);
      ctx.textAlign = "left";

      ctx.restore();

      // Card outer border
      rrect(ctx, CARD_X, cardY, CARD_W, cardH, 32);
      ctx.strokeStyle = "rgba(148,163,184,0.24)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      var safeName = String(data.title || "study-card").replace(/[^\w\u0900-\u097F]+/g, "-").slice(0, 40);
      var fname = "focus-board-" + (safeName || "card") + ".png";

      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (!blob) { showToast("PNG सेव नहीं हो सका।"); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          showToast("✅ PNG फ़ोन में सेव हो गया!");
        }, "image/png");
      } else {
        var a2 = document.createElement("a");
        a2.href = canvas.toDataURL("image/png");
        a2.download = fname;
        document.body.appendChild(a2);
        a2.click();
        document.body.removeChild(a2);
        showToast("✅ PNG फ़ोन में सेव हो गया!");
      }
    });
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
  window.downloadFbStudyCardPng = downloadCardAsPng;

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
