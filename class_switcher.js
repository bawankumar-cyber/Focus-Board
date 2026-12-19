/* Focus Board — Class 10th & Class 12th Arts Switcher (class_switcher.js v1)
 * - Adds BSEB/NCERT Class 10th (6 subjects) + Class 12th Arts English & Home Science
 * - Keeps ALL existing 12th Arts Firebase data (History, Geography, Political Science, Hindi) 100% safe
 * - Class 10th uses separate Firebase subject keys (10_Science, 10_SocialScience, etc.)
 * - Profile Name & Class Switcher lives inside the top-left 3-line Side Drawer
 * - Home & Study screens dynamically show ONLY the currently selected class
 */
(function () {
  "use strict";

  var STYLE_ID = "fbClassSwitcherStyle";

  var CLASS_12_SUBJECTS = [
    { key: "History", label: "History", studyTitle: "History (इतिहास)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "🏛️", cls: "hist", bg: "linear-gradient(135deg, #4f46e5, #3730a3)" },
    { key: "Geography", label: "Geography", studyTitle: "Geography (भूगोल)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "🌍", cls: "geo", bg: "linear-gradient(135deg, #059669, #065f46)" },
    { key: "Political Science", label: "Political Science", studyTitle: "Political Science (राजनीति विज्ञान)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "⚖️", cls: "pol", bg: "linear-gradient(135deg, #d97706, #92400e)" },
    { key: "Hindi", label: "Hindi", studyTitle: "Hindi (हिंदी)", studyMeta: "गद्य, पद्य, VVI Quiz & PDF Notes", icon: "📖", cls: "hin", bg: "linear-gradient(135deg, #db2777, #9d174d)" },
    { key: "English", label: "English", studyTitle: "English (Rainbow Part-2)", studyMeta: "Prose, Poetry, VVI Quiz & Notes", icon: "📝", cls: "eng", bg: "linear-gradient(135deg, #0284c7, #075985)" },
    { key: "Home Science", label: "Home Science", studyTitle: "Home Science (गृह विज्ञान)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "🏠", cls: "hsc", bg: "linear-gradient(135deg, #9333ea, #6b21a8)" }
  ];

  var CLASS_10_SUBJECTS = [
    { key: "10_Science", label: "Science", studyTitle: "Science (विज्ञान)", studyMeta: "NCERT/BSEB Physics, Chem, Bio", icon: "🔬", cls: "s10-sci", bg: "linear-gradient(135deg, #0284c7, #0369a1)" },
    { key: "10_SocialScience", label: "Social Science", studyTitle: "Social Science (सामाजिक विज्ञान)", studyMeta: "History, Geo, Civics, Economics", icon: "🌏", cls: "s10-sst", bg: "linear-gradient(135deg, #059669, #047857)" },
    { key: "10_Maths", label: "Maths", studyTitle: "Maths (गणित)", studyMeta: "15 NCERT/BSEB Chapters & Quiz", icon: "➗", cls: "s10-mat", bg: "linear-gradient(135deg, #4f46e5, #4338ca)" },
    { key: "10_Hindi", label: "Hindi", studyTitle: "Hindi (हिंदी)", studyMeta: "गोधूलि भाग-2 एवं वर्णिका भाग-2", icon: "📖", cls: "s10-hin", bg: "linear-gradient(135deg, #db2777, #be185d)" },
    { key: "10_English", label: "English", studyTitle: "English (Panorama Part-2)", studyMeta: "Prose, Poetry, VVI Quiz & Notes", icon: "📝", cls: "s10-eng", bg: "linear-gradient(135deg, #d97706, #b45309)" },
    { key: "10_Sanskrit", label: "Sanskrit", studyTitle: "Sanskrit (पीयूषम् भाग-2)", studyMeta: "14 BSEB Chapters & Notes", icon: "🕉️", cls: "s10-san", bg: "linear-gradient(135deg, #9333ea, #7e22ce)" }
  ];

  var DISPLAY_NAMES = {};
  CLASS_12_SUBJECTS.concat(CLASS_10_SUBJECTS).forEach(function (s) {
    DISPLAY_NAMES[s.key] = s.label;
  });

  function isClass10Value(val) {
    return String(val || "").toLowerCase().indexOf("10") !== -1;
  }

  function normalizeClass(val) {
    return isClass10Value(val) ? "10th" : "12th Arts";
  }

  function getSavedProfile() {
    var prof = { name: "Guest Student", cls: "12th Arts", contact: "" };
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile"));
      if (saved && typeof saved === "object") {
        prof.name = saved.name || "Guest Student";
        prof.cls = normalizeClass(saved.cls || "12th Arts");
        prof.contact = saved.contact || "";
      }
    } catch (e) {}
    return prof;
  }

  function getActiveClass() {
    return getSavedProfile().cls;
  }

  function getSubjectsForClass(clsVal) {
    return normalizeClass(clsVal) === "10th" ? CLASS_10_SUBJECTS : CLASS_12_SUBJECTS;
  }

  /* ---------- BSEB / NCERT CHAPTER DATA ---------- */
  function registerSyllabi() {
    if (typeof allQuestions === "undefined" || !allQuestions) return;

    // Class 12th Arts: NEW English (Rainbow Part-2)
    if (!allQuestions["English"]) {
      allQuestions["English"] = {
        "Prose 1: Indian Civilization and Culture": [
          { q: "Who wrote 'Indian Civilization and Culture'?", options: ["Dr. Zakir Hussain", "Mahatma Gandhi", "Manohar Malgonkar", "Martin Luther King Jr."], answer: 1 },
          { q: "According to Mahatma Gandhi, what is the true sign of civilization?", options: ["Luxury", "Performance of duty and moral conduct", "Industrial growth", "Wealth"], answer: 1 },
          { q: "Gandhiji's autobiography is known as:", options: ["Discovery of India", "My Experiments with Truth", "Hind Swaraj", "Gitanjali"], answer: 1 }
        ],
        "Prose 2: Bharat Is My Home": [],
        "Prose 3: A Pinch of Snuff": [],
        "Prose 4: I Have a Dream": [],
        "Prose 5: Ideas That Have Helped Mankind": [],
        "Prose 6: The Artist": [],
        "Prose 7: A Child Is Born": [],
        "Prose 8: How Free Is the Press": [],
        "Prose 9: The Earth": [],
        "Prose 10: India Through a Traveller's Eyes": [],
        "Prose 11: A Marriage Proposal": [],
        "Poetry 1: Sweetest Love I Do Not Goe": [],
        "Poetry 2: Song of Myself": [],
        "Poetry 3: Now the Leaves Are Falling Fast": [],
        "Poetry 4: Ode to Autumn": [],
        "Poetry 5: An Epitaph": [],
        "Poetry 6: The Soldier": [],
        "Poetry 7: Macavity: The Mystery Cat": [],
        "Poetry 8: Fire-Hymn": [],
        "Poetry 9: Snake": [],
        "Poetry 10: My Grandmother's House": []
      };
    }

    // Class 12th Arts: NEW Home Science (NCERT / BSEB)
    if (!allQuestions["Home Science"]) {
      allQuestions["Home Science"] = {
        "कार्य, आजीविका तथा जीविका": [
          { q: "संतुलित आहार में कौन-से तत्व होना आवश्यक हैं?", options: ["केवल कार्बोहाइड्रेट", "केवल वसा", "सभी पोषक तत्व सही अनुपात में", "केवल पानी"], answer: 2 },
          { q: "स्वस्थ जीवन के लिए प्रतिदिन कम से कम कितना पानी पीना चाहिए?", options: ["1-2 गिलास", "6-8 गिलास", "केवल भोजन के साथ", "बिल्कुल नहीं"], answer: 1 }
        ],
        "नैदानिक पोषण और आहारिकी": [],
        "जन पोषण तथा स्वास्थ्य": [],
        "खान-पान व्यवस्था और भोजन सेवा प्रबंधन": [],
        "खाद्य प्रसंस्करण और प्रौद्योगिकी": [],
        "खाद्य गुणवत्ता और खाद्य सुरक्षा": [],
        "प्रारंभिक बाल्यावस्था देखभाल और शिक्षा": [],
        "विशेष शिक्षा और सहायक सेवाएँ": [],
        "बच्चों, युवाओं और वृद्धजनों के लिए सहायक सेवाओं, संस्थानों और कार्यक्रमों का प्रबंधन": [],
        "वस्त्र एवं परिधान के लिए डिज़ाइन": [],
        "फैशन डिज़ाइन और व्यापार": [],
        "संस्थाओं में वस्त्रों की देखभाल और रखरखाव": [],
        "आतिथ्य प्रबंधन": [],
        "उपभोक्ता शिक्षा और संरक्षण": [],
        "विकास संचार तथा पत्रकारिता": [],
        "निगमित संप्रेषण तथा जनसंपर्क": []
      };
    }

    // Class 10th: Science (NCERT / BSEB)
    if (!allQuestions["10_Science"]) {
      allQuestions["10_Science"] = {
        "रासायनिक अभिक्रियाएँ एवं समीकरण": [
          { q: "लोहे पर जंग लगना किस प्रकार की अभिक्रिया है?", options: ["अपचयन", "संक्षारण (ऑक्सीकरण)", "उदासीनीकरण", "विस्थापन"], answer: 1 },
          { q: "संतुलित रासायनिक समीकरण किस नियम का पालन करता है?", options: ["ऊर्जा संरक्षण", "द्रव्यमान संरक्षण", "आवेश संरक्षण", "कोई नहीं"], answer: 1 },
          { q: "श्वसन किस प्रकार की रासायनिक अभिक्रिया है?", options: ["ऊष्माक्षेपी", "ऊष्माशोषी", "संयोजन", "वियोजन"], answer: 0 }
        ],
        "अम्ल, क्षारक एवं लवण": [],
        "धातु एवं अधातु": [],
        "कार्बन एवं उसके यौगिक": [],
        "तत्वों का आवर्त वर्गीकरण": [],
        "जैव प्रक्रम": [],
        "नियंत्रण एवं समन्वय": [],
        "जीव जनन कैसे करते हैं?": [],
        "आनुवंशिकता एवं जैव विकास": [],
        "प्रकाश – परावर्तन तथा अपवर्तन": [],
        "मानव नेत्र तथा रंगबिरंगा संसार": [],
        "विद्युत": [],
        "विद्युत धारा के चुंबकीय प्रभाव": [],
        "ऊर्जा के स्रोत": [],
        "हमारा पर्यावरण": [],
        "प्राकृतिक संसाधनों का प्रबंधन": []
      };
    }

    // Class 10th: Social Science (NCERT / BSEB)
    if (!allQuestions["10_SocialScience"]) {
      allQuestions["10_SocialScience"] = {
        "इतिहास 1: यूरोप में राष्ट्रवाद": [
          { q: "इटली एवं जर्मनी वर्तमान में किस महादेश के अंतर्गत आते हैं?", options: ["एशिया", "यूरोप", "अफ्रीका", "उत्तरी अमेरिका"], answer: 1 },
          { q: "रक्त एवं लौह की नीति का अवलंबन किसने किया था?", options: ["मेजिनी", "हिटलर", "बिस्मार्क", "विलियम प्रथम"], answer: 2 }
        ],
        "इतिहास 2: समाजवाद एवं साम्यवाद": [],
        "इतिहास 3: हिन्द-चीन में राष्ट्रवादी आंदोलन": [],
        "इतिहास 4: भारत में राष्ट्रवाद": [],
        "इतिहास 5: अर्थव्यवस्था और आजीविका": [],
        "इतिहास 6: शहरीकरण एवं शहरी जीवन": [],
        "इतिहास 7: व्यापार और भूमंडलीकरण": [],
        "इतिहास 8: प्रेस-संस्कृति एवं राष्ट्रवाद": [],
        "भूगोल 1: भारत: संसाधन एवं उपयोग": [],
        "भूगोल 2: कृषि": [],
        "भूगोल 3: निर्माण उद्योग": [],
        "भूगोल 4: परिवहन, संचार एवं व्यापार": [],
        "भूगोल 5: बिहार: कृषि एवं वन संसाधन": [],
        "भूगोल 6: मानचित्र अध्ययन": [],
        "राजनीति 1: लोकतंत्र में सत्ता की साझेदारी": [],
        "राजनीति 2: सत्ता में साझेदारी की कार्यप्रणाली": [],
        "राजनीति 3: लोकतंत्र में प्रतिस्पर्धा एवं संघर्ष": [],
        "राजनीति 4: लोकतंत्र की उपलब्धियाँ": [],
        "राजनीति 5: लोकतंत्र की चुनौतियाँ": [],
        "अर्थशास्त्र 1: अर्थव्यवस्था एवं इसके विकास का इतिहास": [],
        "अर्थशास्त्र 2: राज्य एवं राष्ट्र की आय": [],
        "अर्थशास्त्र 3: मुद्रा, बचत एवं साख": [],
        "अर्थशास्त्र 4: हमारी वित्तीय संस्थाएँ": [],
        "अर्थशास्त्र 5: रोजगार एवं सेवाएँ": [],
        "अर्थशास्त्र 6: वैश्वीकरण": [],
        "अर्थशास्त्र 7: उपभोक्ता जागरण एवं संरक्षण": []
      };
    }

    // Class 10th: Maths (NCERT / BSEB)
    if (!allQuestions["10_Maths"]) {
      allQuestions["10_Maths"] = {
        "वास्तविक संख्याएँ": [
          { q: "दो क्रमिक सम संख्याओं का HCF क्या होता है?", options: ["1", "2", "3", "4"], answer: 1 },
          { q: "√2 किस प्रकार की संख्या है?", options: ["परिमेय", "अपरिमेय", "पूर्णांक", "प्राकृत"], answer: 1 }
        ],
        "बहुपद": [],
        "दो चर वाले रैखिक समीकरण युग्म": [],
        "द्विघात समीकरण": [],
        "समांतर श्रेढ़ियाँ": [],
        "त्रिभुज": [],
        "निर्देशांक ज्यामिति": [],
        "त्रिकोणमिति का परिचय": [],
        "त्रिकोणमिति के कुछ अनुप्रयोग": [],
        "वृत्त": [],
        "रचनाएँ": [],
        "वृत्तों से संबंधित क्षेत्रफल": [],
        "पृष्ठीय क्षेत्रफल और आयतन": [],
        "सांख्यिकी": [],
        "प्रायिकता": []
      };
    }

    // Class 10th: Hindi (गोधूलि भाग-2 & वर्णिका भाग-2)
    if (!allQuestions["10_Hindi"]) {
      allQuestions["10_Hindi"] = {
        "गद्य 1: श्रम विभाजन और जाति प्रथा": [
          { q: "'श्रम विभाजन और जाति प्रथा' पाठ के लेखक कौन हैं?", options: ["भीमराव अंबेडकर", "नलिन विलोचन शर्मा", "मैक्स मूलर", "हजारी प्रसाद द्विवेदी"], answer: 0 },
          { q: "डॉ. भीमराव अंबेडकर का जन्म किस राज्य में हुआ था?", options: ["बिहार", "उत्तर प्रदेश", "मध्य प्रदेश (महू)", "महाराष्ट्र"], answer: 2 }
        ],
        "गद्य 2: विष के दाँत": [],
        "गद्य 3: भारत से हम क्या सीखें": [],
        "गद्य 4: नाखून क्यों बढ़ते हैं": [],
        "गद्य 5: नागरी लिपि": [],
        "गद्य 6: बहादुर": [],
        "गद्य 7: परंपरा का मूल्यांकन": [],
        "गद्य 8: जित-जित मैं निरखत हूँ": [],
        "गद्य 9: आविन्यों": [],
        "गद्य 10: मछली": [],
        "गद्य 11: नौबतखाने में इबादत": [],
        "गद्य 12: शिक्षा और संस्कृति": [],
        "काव्य 1: राम नाम बिनु बिरथे जगि जनमा": [],
        "काव्य 2: प्रेम-अयनि श्री राधिका": [],
        "काव्य 3: अति सूधो सनेह को मारग है": [],
        "काव्य 4: स्वदेशी": [],
        "काव्य 5: भारतमाता": [],
        "काव्य 6: जनतंत्र का जन्म": [],
        "काव्य 7: हिरोशिमा": [],
        "काव्य 8: एक वृक्ष की हत्या": [],
        "काव्य 9: हमारी नींद": [],
        "काव्य 10: अक्षर ज्ञान": [],
        "काव्य 11: लौटकर आऊँगा फिर": [],
        "काव्य 12: मेरे बिना तुम प्रभु": [],
        "वर्णिका 1: दही वाली मंगम्मा": [],
        "वर्णिका 2: ढहते विश्वास": [],
        "वर्णिका 3: माँ": [],
        "वर्णिका 4: नगर": [],
        "वर्णिका 5: धरती कब तक घूमेगी": []
      };
    }

    // Class 10th: English (Panorama Part-2)
    if (!allQuestions["10_English"]) {
      allQuestions["10_English"] = {
        "Prose 1: The Pace for Living": [
          { q: "Who is the author of 'The Pace for Living'?", options: ["R.C. Hutchinson", "Joan Lexau", "Mahadevi Verma", "Satyajit Ray"], answer: 0 },
          { q: "The author noticed a corn-merchant's story in which city?", options: ["London", "Dublin", "Paris", "New York"], answer: 1 }
        ],
        "Prose 2: Me and the Ecology Bit": [],
        "Prose 3: Gillu": [],
        "Prose 4: What Is Wrong with Indian Films": [],
        "Prose 5: Acceptance Speech": [],
        "Prose 6: Once Upon a Time": [],
        "Prose 7: The Unity of Indian Culture": [],
        "Prose 8: Little Girls Wiser Than Men": [],
        "Poetry 1: God Made the Country": [],
        "Poetry 2: Ode on Solitude": [],
        "Poetry 3: Polythene Bag": [],
        "Poetry 4: Thinner Than a Crescent": [],
        "Poetry 5: The Empty Heart": [],
        "Poetry 6: Koel": [],
        "Poetry 7: The Sleeping Porter": [],
        "Poetry 8: Martha": []
      };
    }

    // Class 10th: Sanskrit (पीयूषम् भाग-2)
    if (!allQuestions["10_Sanskrit"]) {
      allQuestions["10_Sanskrit"] = {
        "1. मङ्गलम्": [
          { q: "'मङ्गलम्' पाठ में कुल कितने मंत्र संकलित हैं?", options: ["चार", "पाँच", "छह", "सात"], answer: 1 },
          { q: "सत्य का मुख किस पात्र से ढका हुआ है?", options: ["हिरण्मयेन पात्रेण", "रजतपात्रेण", "ताम्रपात्रेण", "मृण्मयपात्रेण"], answer: 0 }
        ],
        "2. पाटलिपुत्रवैभवम्": [],
        "3. अलसकथा": [],
        "4. संस्कृतसाहित्ये लेखिकाः": [],
        "5. भारतमहिमा": [],
        "6. भारतीयसंस्काराः": [],
        "7. नीतिश्लोकाः": [],
        "8. कर्मवीरकथा": [],
        "9. स्वामी दयानन्दः": [],
        "10. मन्दाकिनीवर्णनम्": [],
        "11. व्याघ्रपथिककथा": [],
        "12. कर्णस्य दानवीरता": [],
        "13. विश्वशान्तिः": [],
        "14. शास्त्रकाराः": []
      };
    }
  }

  /* ---------- STYLES ---------- */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".fb-cls-select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.85);color:#f8fafc;font-size:14px;font-weight:600;margin-bottom:10px;box-sizing:border-box;}" +
      "body.light-mode .fb-cls-select{background:#f1f5f9;color:#0f172a;border-color:rgba(15,23,42,0.2);}" +
      ".fb-admin-cls-wrap{margin-bottom:8px;display:flex;align-items:center;gap:8px;}" +
      ".fb-admin-cls-wrap label{font-size:12px;font-weight:700;color:#38bdf8;white-space:nowrap;}" +
      "body.light-mode .fb-admin-cls-wrap label{color:#0369a1;}";
    document.head.appendChild(st);
  }

  /* ---------- DYNAMIC UI RENDERING ---------- */
  function renderForActiveClass() {
    var cls = getActiveClass();
    var subjects = getSubjectsForClass(cls);

    // 1. Update header subtitle
    var subEl = document.querySelector(".brand-text .subtitle");
    if (subEl) {
      subEl.textContent = cls === "10th" ? "Class 10 • Bihar Board" : "Class 12 Arts • Bihar Board";
    }

    // 2. Update document title
    document.title = cls === "10th" ? "Focus Board - Class 10th" : "Focus Board - Class 12th Arts";

    // 3. Render Home screen subject grid (ONLY selected class!)
    var homeGrid = document.querySelector("#homeScreen .subject-grid");
    if (homeGrid) {
      homeGrid.innerHTML = "";
      subjects.forEach(function (s) {
        var btn = document.createElement("button");
        btn.className = "subject-btn " + s.cls;
        btn.style.background = s.bg;
        btn.onclick = function () {
          if (typeof openChapters === "function") openChapters(s.key);
        };
        var ico = document.createElement("span");
        ico.className = "sub-icon";
        ico.textContent = s.icon;
        var lbl = document.createElement("span");
        lbl.textContent = s.label;
        btn.appendChild(ico);
        btn.appendChild(lbl);
        homeGrid.appendChild(btn);
      });
    }

    // 4. Render Study screen cards (ONLY selected class!)
    var studyList = document.querySelector("#studyScreen .study-card-list");
    if (studyList) {
      studyList.innerHTML = "";
      subjects.forEach(function (s) {
        var card = document.createElement("button");
        card.className = "study-sub-card";
        card.onclick = function () {
          if (typeof openChapters === "function") openChapters(s.key);
        };
        card.innerHTML =
          '<div class="study-sub-left">' +
            '<span class="study-sub-ico">' + s.icon + "</span>" +
            '<div>' +
              '<div class="study-sub-title">' + s.studyTitle + "</div>" +
              '<div class="study-sub-meta">' + s.studyMeta + "</div>" +
            "</div>" +
          "</div><span>→</span>";
        studyList.appendChild(card);
      });
    }

    // 5. Update Doubt subject dropdown
    var doubtSel = document.getElementById("doubtSubject");
    if (doubtSel) {
      var prev = doubtSel.value;
      doubtSel.innerHTML = "";
      subjects.forEach(function (s) {
        var opt = document.createElement("option");
        opt.value = cls === "10th" ? ("10th " + s.label) : s.label;
        opt.textContent = cls === "10th" ? ("10th " + s.label) : s.label;
        doubtSel.appendChild(opt);
      });
      if (prev) {
        for (var i = 0; i < doubtSel.options.length; i++) {
          if (doubtSel.options[i].value === prev) { doubtSel.value = prev; break; }
        }
      }
    }

    // 6. Update Home profile bar display cleanly (NO edit button on home bar)
    var prof = getSavedProfile();
    var disp = document.getElementById("profileDisplay");
    if (disp) {
      disp.textContent = prof.name + " (" + prof.cls + ")";
    }
  }

  /* ---------- SIDE DRAWER CLASS DROPDOWN ---------- */
  function upgradeClassInputToSelect(inputId, selectedVal) {
    var el = document.getElementById(inputId);
    if (!el) return null;
    if (el.tagName.toLowerCase() === "select") {
      el.value = normalizeClass(selectedVal || el.value);
      return el;
    }
    var sel = document.createElement("select");
    sel.id = inputId;
    sel.className = "fb-cls-select";
    sel.innerHTML =
      '<option value="12th Arts">Class 12th Arts (Bihar Board)</option>' +
      '<option value="10th">Class 10th (Bihar Board)</option>';
    sel.value = normalizeClass(selectedVal || el.value);
    el.parentNode.replaceChild(sel, el);
    return sel;
  }

  function wrapSideDrawer() {
    var origOpen = window.openSideMenu;
    if (typeof origOpen === "function" && !origOpen._fbWrapped) {
      window.openSideMenu = function () {
        origOpen.apply(this, arguments);
        var prof = getSavedProfile();
        upgradeClassInputToSelect("drawerStudentClass", prof.cls);
      };
      window.openSideMenu._fbWrapped = true;
    }

    var origSave = window.saveProfileFromDrawer;
    if (typeof origSave === "function" && !origSave._fbWrapped) {
      window.saveProfileFromDrawer = function () {
        var cEl = document.getElementById("drawerStudentClass");
        if (cEl) cEl.value = normalizeClass(cEl.value);
        origSave.apply(this, arguments);
        renderForActiveClass();
        var msg = document.getElementById("drawerProfileMsg");
        if (msg) msg.textContent = "✓ Profile और Class (" + getActiveClass() + ") save हो गया!";
      };
      window.saveProfileFromDrawer._fbWrapped = true;
    }

    var origLogin = window.openLoginModal;
    if (typeof origLogin === "function" && !origLogin._fbWrapped) {
      window.openLoginModal = function () {
        origLogin.apply(this, arguments);
        setTimeout(function () {
          upgradeClassInputToSelect("loginClassInput", getActiveClass());
        }, 20);
      };
      window.openLoginModal._fbWrapped = true;
    }

    var origSubmitLogin = window.submitStudentLogin;
    if (typeof origSubmitLogin === "function" && !origSubmitLogin._fbWrapped) {
      window.submitStudentLogin = function () {
        var res = origSubmitLogin.apply(this, arguments);
        setTimeout(renderForActiveClass, 150);
        setTimeout(renderForActiveClass, 800);
        return res;
      };
      window.submitStudentLogin._fbWrapped = true;
    }
  }

  /* ---------- ADMIN PANEL CLASS + SUBJECT SELECTORS ---------- */
  function fillSubjectSelect(selectId, clsVal) {
    var sel = document.getElementById(selectId);
    if (!sel) return;
    var subjects = getSubjectsForClass(clsVal);
    sel.innerHTML = "";
    subjects.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s.key;
      opt.textContent = (clsVal === "10th" ? "10th - " : "12th - ") + s.label;
      sel.appendChild(opt);
    });
  }

  function injectAdminClassSelector(clsId, subId, chId) {
    var subSel = document.getElementById(subId);
    if (!subSel || document.getElementById(clsId)) return;

    var wrap = document.createElement("div");
    wrap.className = "fb-admin-cls-wrap";
    var lbl = document.createElement("label");
    lbl.htmlFor = clsId;
    lbl.textContent = "Class चुनें:";
    var sel = document.createElement("select");
    sel.id = clsId;
    sel.className = "fb-cls-select";
    sel.style.marginBottom = "0";
    sel.innerHTML =
      '<option value="12th Arts">Class 12th Arts</option>' +
      '<option value="10th">Class 10th</option>';
    sel.value = getActiveClass();
    sel.onchange = function () {
      fillSubjectSelect(subId, sel.value);
      if (typeof updateChapterDropdown === "function") {
        updateChapterDropdown(subId, chId);
      }
    };

    wrap.appendChild(lbl);
    wrap.appendChild(sel);
    subSel.parentNode.insertBefore(wrap, subSel);

    fillSubjectSelect(subId, sel.value);
  }

  function setupAdminPanel() {
    injectAdminClassSelector("adminClassSelect", "adminSubject", "adminChapter");
    injectAdminClassSelector("noteAdminClassSelect", "noteAdminSubject", "noteChapter");

    var origOpenAdmin = window.openAdmin;
    if (typeof origOpenAdmin === "function" && !origOpenAdmin._fbWrapped) {
      window.openAdmin = function () {
        var r = origOpenAdmin.apply(this, arguments);
        injectAdminClassSelector("adminClassSelect", "adminSubject", "adminChapter");
        injectAdminClassSelector("noteAdminClassSelect", "noteAdminSubject", "noteChapter");
        var ac = document.getElementById("adminClassSelect");
        var nc = document.getElementById("noteAdminClassSelect");
        if (ac) fillSubjectSelect("adminSubject", ac.value);
        if (nc) fillSubjectSelect("noteAdminSubject", nc.value);
        if (typeof updateChapterDropdown === "function") {
          updateChapterDropdown("adminSubject", "adminChapter");
          updateChapterDropdown("noteAdminSubject", "noteChapter");
        }
        return r;
      };
      window.openAdmin._fbWrapped = true;
    }
  }

  /* ---------- CLEAN CHAPTER TITLES FOR 10th & ENGLISH ---------- */
  function wrapOpenChapters() {
    var orig = window.openChapters;
    if (typeof orig !== "function" || orig._fbWrapped) return;
    window.openChapters = function (subject) {
      var r = orig.apply(this, arguments);
      var titleEl = document.getElementById("chapterTitle");
      if (titleEl && DISPLAY_NAMES[subject]) {
        var is10 = subject.indexOf("10_") === 0;
        titleEl.textContent = DISPLAY_NAMES[subject] + (is10 ? " (Class 10)" : " (Class 12 Arts)") + " - Chapters";
      }
      return r;
    };
    window.openChapters._fbWrapped = true;
  }

  /* ---------- WATCH FOR PROFILE CHANGES ---------- */
  function wrapStartQuizFallback() {
    var origStart = window.startQuiz;
    if (typeof origStart !== "function" || origStart._fbWrapped) return;
    window.startQuiz = function (subject, chapter) {
      return origStart.apply(this, arguments);
    };
    window.startQuiz._fbWrapped = true;
  }

  function init() {
    injectStyles();
    registerSyllabi();
    wrapSideDrawer();
    wrapOpenChapters();
    wrapStartQuizFallback();
    setupAdminPanel();
    renderForActiveClass();

    // Also upgrade login modal if it is already visible on first open
    if (document.getElementById("loginClassInput")) {
      upgradeClassInputToSelect("loginClassInput", getActiveClass());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", function () {
    registerSyllabi();
    wrapSideDrawer();
    wrapOpenChapters();
    setupAdminPanel();
    renderForActiveClass();
  });

  // Expose helper for debugging/other modules
  window.fbRefreshClassUI = renderForActiveClass;
})();
