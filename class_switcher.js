/* Focus Board — Class 10th & Class 12th Arts Switcher (class_switcher.js v7 — Added Hindi Gadya/Padya folders)
 * - Adds BSEB/NCERT Class 10th (6 subjects) + Class 12th Arts English (Rainbow + Story of English) & Home Science
 * - Sub-book picker inside Chapters screen for:
 *     • Class 10 Science: Physics | Chemistry | Biology
 *     • Class 10 Social Science: History | Geography | Political Science | Economics
 *     • Class 12 English: Prose | Poetry | Story of English
 *     • Class 12 Hindi: गद्य खण्ड | पद्य खण्ड
 * - Keeps ALL existing 12th Arts Firebase data (History, Geography, Political Science, Hindi) 100% safe
 * - Profile Name & Class Switcher lives inside the top-left 3-line Side Drawer
 */
(function () {
  "use strict";

  var STYLE_ID = "fbClassSwitcherStyle";

  var CLASS_12_SUBJECTS = [
    { key: "History", label: "History", studyTitle: "History (इतिहास)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "🏛️", cls: "hist", bg: "linear-gradient(135deg, #4f46e5, #3730a3)" },
    { key: "Geography", label: "Geography", studyTitle: "Geography (भूगोल)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "🌍", cls: "geo", bg: "linear-gradient(135deg, #059669, #065f46)" },
    { key: "Political Science", label: "Political Science", studyTitle: "Political Science (राजनीति विज्ञान)", studyMeta: "Chapters, VVI Quiz & PDF Notes", icon: "⚖️", cls: "pol", bg: "linear-gradient(135deg, #d97706, #92400e)" },
    { key: "Hindi", label: "Hindi", studyTitle: "Hindi (हिंदी)", studyMeta: "गद्य, पद्य, VVI Quiz & PDF Notes", icon: "📖", cls: "hin", bg: "linear-gradient(135deg, #db2777, #9d174d)" },
    { key: "English", label: "English", studyTitle: "English (Rainbow + Story of English)", studyMeta: "Prose, Poetry & Story of English", icon: "📝", cls: "eng", bg: "linear-gradient(135deg, #0284c7, #075985)" },
    { key: "Home Science", label: "Home Science", studyTitle: "Home Science (गृह विज्ञान)", studyMeta: "16 NCERT/BSEB Chapters & Notes", icon: "🏠", cls: "hsc", bg: "linear-gradient(135deg, #9333ea, #6b21a8)" }
  ];

  var CLASS_10_SUBJECTS = [
    { key: "10_Science", label: "Science", studyTitle: "Science (विज्ञान)", studyMeta: "Physics, Chemistry & Biology", icon: "🔬", cls: "s10-sci", bg: "linear-gradient(135deg, #0284c7, #0369a1)" },
    { key: "10_SocialScience", label: "Social Science", studyTitle: "Social Science (सामाजिक विज्ञान)", studyMeta: "History, Geo, Civics & Economics", icon: "🌏", cls: "s10-sst", bg: "linear-gradient(135deg, #059669, #047857)" },
    { key: "10_Maths", label: "Maths", studyTitle: "Maths (गणित)", studyMeta: "15 NCERT/BSEB Chapters & Quiz", icon: "➗", cls: "s10-mat", bg: "linear-gradient(135deg, #4f46e5, #4338ca)" },
    { key: "10_Hindi", label: "Hindi", studyTitle: "Hindi (हिंदी)", studyMeta: "गोधूलि भाग-2 एवं वर्णिका भाग-2", icon: "📖", cls: "s10-hin", bg: "linear-gradient(135deg, #db2777, #be185d)" },
    { key: "10_English", label: "English", studyTitle: "English (Panorama Part-2)", studyMeta: "Prose, Poetry, VVI Quiz & Notes", icon: "📝", cls: "s10-eng", bg: "linear-gradient(135deg, #d97706, #b45309)" },
    { key: "10_Sanskrit", label: "Sanskrit", studyTitle: "Sanskrit (पीयूषम् भाग-2)", studyMeta: "14 BSEB Chapters & Notes", icon: "🕉️", cls: "s10-san", bg: "linear-gradient(135deg, #9333ea, #7e22ce)" }
  ];

  // Sub-book groupings shown as interactive picker cards inside Chapters screen
  var SUB_GROUPS = {
    "10_Science": [
      { id: "phy", label: "Physics (भौतिकी)", icon: "⚡", match: function (ch) { return ch.indexOf("भौतिकी:") === 0; } },
      { id: "che", label: "Chemistry (रसायन)", icon: "🧪", match: function (ch) { return ch.indexOf("रसायन:") === 0; } },
      { id: "bio", label: "Biology (जीव विज्ञान)", icon: "🧬", match: function (ch) { return ch.indexOf("जीव विज्ञान:") === 0; } }
    ],
    "10_SocialScience": [
      { id: "his", label: "History (इतिहास)", icon: "🏛️", match: function (ch) { return ch.indexOf("इतिहास ") === 0; } },
      { id: "geo", label: "Geography (भूगोल)", icon: "🌍", match: function (ch) { return ch.indexOf("भूगोल ") === 0; } },
      { id: "pol", label: "Political Sci (राजनीति)", icon: "⚖️", match: function (ch) { return ch.indexOf("राजनीति ") === 0; } },
      { id: "eco", label: "Economics (अर्थशास्त्र)", icon: "💰", match: function (ch) { return ch.indexOf("अर्थशास्त्र ") === 0; } }
    ],
    "English": [
      { id: "prose", label: "Prose (गद्य)", icon: "📖", match: function (ch) { return ch.indexOf("Prose ") === 0; } },
      { id: "poetry", label: "Poetry (कविता)", icon: "✍️", match: function (ch) { return ch.indexOf("Poetry ") === 0; } },
      { id: "story", label: "Story of English", icon: "📚", match: function (ch) { return ch.indexOf("Story of English ") === 0; } }
    ],
    "Hindi": [
      { id: "gadya", label: "गद्य खण्ड (कहानी / निबंध)", icon: "📖", match: function (ch, idx) { return idx < 13; } },
      { id: "padya", label: "पद्य खण्ड (कविता / काव्य)", icon: "✍️", match: function (ch, idx) { return idx >= 13; } }
    ]
  };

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
  function mergeSubjectDefaults(subjectKey, defaultsObj) {
    var existing = (allQuestions[subjectKey] && typeof allQuestions[subjectKey] === "object") ? allQuestions[subjectKey] : {};
    var merged = {};
    // 1) Preserve exact canonical number-wise order from defaultsObj
    Object.keys(defaultsObj).forEach(function (ch) {
      if (Array.isArray(existing[ch]) && existing[ch].length > 0) {
        merged[ch] = existing[ch];
      } else {
        merged[ch] = defaultsObj[ch];
      }
    });
    // 2) Keep any extra custom/qbank chapters not listed in defaultsObj
    Object.keys(existing).forEach(function (ch) {
      if (!Object.prototype.hasOwnProperty.call(merged, ch)) {
        merged[ch] = existing[ch];
      }
    });
    allQuestions[subjectKey] = merged;
  }

  function registerSyllabi() {
    if (typeof allQuestions === "undefined" || !allQuestions) return;

    // Class 12th Arts: English (Rainbow Part-2 Prose + Poetry + Story of English)
    mergeSubjectDefaults("English", {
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
      "Poetry 1: Sweetest Love I Do Not Goe": [
        { q: "Who composed 'Sweetest Love I Do Not Goe'?", options: ["John Donne", "Walt Whitman", "W.H. Auden", "John Keats"], answer: 0 }
      ],
      "Poetry 2: Song of Myself": [],
      "Poetry 3: Now the Leaves Are Falling Fast": [],
      "Poetry 4: Ode to Autumn": [],
      "Poetry 5: An Epitaph": [],
      "Poetry 6: The Soldier": [],
      "Poetry 7: Macavity: The Mystery Cat": [],
      "Poetry 8: Fire-Hymn": [],
      "Poetry 9: Snake": [],
      "Poetry 10: My Grandmother's House": [],
      "Story of English 1: Old English": [
        { q: "Which period is known as the Old English period?", options: ["AD 449 – AD 1066", "AD 1150 – AD 1500", "AD 1500 – AD 1800", "AD 1800 – Present"], answer: 0 }
      ],
      "Story of English 2: Middle English": [],
      "Story of English 3: Modern English": [],
      "Story of English 4: English as a World Language": [],
      "Story of English 5: Story of English Drama": [],
      "Story of English 6: Story of the Novel in English": []
    });

    // Class 12th Arts: Home Science (Serial 1-16, NCERT / BSEB)
    mergeSubjectDefaults("Home Science", {
      "1. कार्य, आजीविका तथा जीविका": [
        { q: "संतुलित आहार में कौन-से तत्व होना आवश्यक हैं?", options: ["केवल कार्बोहाइड्रेट", "केवल वसा", "सभी पोषक तत्व सही अनुपात में", "केवल पानी"], answer: 2 },
        { q: "स्वस्थ जीवन के लिए प्रतिदिन कम से कम कितना पानी पीना चाहिए?", options: ["1-2 गिलास", "6-8 गिलास", "केवल भोजन के साथ", "बिल्कुल नहीं"], answer: 1 }
      ],
      "2. नैदानिक पोषण और आहारिकी": [],
      "3. जन पोषण तथा स्वास्थ्य": [],
      "4. खान-पान व्यवस्था और भोजन सेवा प्रबंधन": [],
      "5. खाद्य प्रसंस्करण और प्रौद्योगिकी": [],
      "6. खाद्य गुणवत्ता और खाद्य सुरक्षा": [],
      "7. प्रारंभिक बाल्यावस्था देखभाल और शिक्षा": [],
      "8. विशेष शिक्षा और सहायक सेवाएँ": [],
      "9. बच्चों, युवाओं और वृद्धजनों के लिए सहायक सेवाओं का प्रबंधन": [],
      "10. वस्त्र एवं परिधान के लिए डिज़ाइन": [],
      "11. फैशन डिज़ाइन और व्यापार": [],
      "12. संस्थाओं में वस्त्रों की देखभाल और रखरखाव": [],
      "13. आतिथ्य प्रबंधन": [],
      "14. उपभोक्ता शिक्षा और संरक्षण": [],
      "15. विकास संचार तथा पत्रकारिता": [],
      "16. निगमित संप्रेषण तथा जनसंपर्क": []
    });

    // Class 10th: Science (Split into Physics / Chemistry / Biology)
    mergeSubjectDefaults("10_Science", {
      "भौतिकी: 1. प्रकाश – परावर्तन तथा अपवर्तन": [
        { q: "समतल दर्पण द्वारा बना प्रतिबिंब कैसा होता है?", options: ["वास्तविक", "काल्पनिक (आभासी)", "दोनों", "इनमें से कोई नहीं"], answer: 1 },
        { q: "प्रकाश के परावर्तन के कितने नियम होते हैं?", options: ["1", "2", "3", "4"], answer: 1 }
      ],
      "भौतिकी: 2. मानव नेत्र तथा रंगबिरंगा संसार": [],
      "भौतिकी: 3. विद्युत": [],
      "भौतिकी: 4. विद्युत धारा के चुंबकीय प्रभाव": [],
      "भौतिकी: 5. ऊर्जा के स्रोत": [],
      "रसायन: 1. रासायनिक अभिक्रियाएँ एवं समीकरण": [
        { q: "लोहे पर जंग लगना किस प्रकार की अभिक्रिया है?", options: ["अपचयन", "संक्षारण (ऑक्सीकरण)", "उदासीनीकरण", "विस्थापन"], answer: 1 },
        { q: "श्वसन किस प्रकार की रासायनिक अभिक्रिया है?", options: ["ऊष्माक्षेपी", "ऊष्माशोषी", "संयोजन", "वियोजन"], answer: 0 }
      ],
      "रसायन: 2. अम्ल, क्षारक एवं लवण": [],
      "रसायन: 3. धातु एवं अधातु": [],
      "रसायन: 4. कार्बन एवं उसके यौगिक": [],
      "रसायन: 5. तत्वों का आवर्त वर्गीकरण": [],
      "जीव विज्ञान: 1. जैव प्रक्रम": [
        { q: "मनुष्य में मुख्य श्वसन अंग क्या है?", options: ["फेफड़ा", "गिल्स", "त्वचा", "ट्रैकिया"], answer: 0 },
        { q: "प्रकाश संश्लेषण किस अंग में होता है?", options: ["जड़", "तना", "पत्ती (क्लोरोप्लास्ट)", "फूल"], answer: 2 }
      ],
      "जीव विज्ञान: 2. नियंत्रण एवं समन्वय": [],
      "जीव विज्ञान: 3. जीव जनन कैसे करते हैं?": [],
      "जीव विज्ञान: 4. आनुवंशिकता एवं जैव विकास": [],
      "जीव विज्ञान: 5. हमारा पर्यावरण": [],
      "जीव विज्ञान: 6. प्राकृतिक संसाधनों का प्रबंधन": []
    });

    // Class 10th: Social Science (History / Geography / Political Science / Economics)
    mergeSubjectDefaults("10_SocialScience", {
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
    });

    // Class 10th: Maths (NCERT / BSEB)
    if (!allQuestions["10_Maths"]) {
      allQuestions["10_Maths"] = {
        "1. वास्तविक संख्याएँ": [
          { q: "दो क्रमिक सम संख्याओं का HCF क्या होता है?", options: ["1", "2", "3", "4"], answer: 1 },
          { q: "√2 किस प्रकार की संख्या है?", options: ["परिमेय", "अपरिमेय", "पूर्णांक", "प्राकृत"], answer: 1 }
        ],
        "2. बहुपद": [],
        "3. दो चर वाले रैखिक समीकरण युग्म": [],
        "4. द्विघात समीकरण": [],
        "5. समांतर श्रेढ़ियाँ": [],
        "6. त्रिभुज": [],
        "7. निर्देशांक ज्यामिति": [],
        "8. त्रिकोणमिति का परिचय": [],
        "9. त्रिकोणमिति के कुछ अनुप्रयोग": [],
        "10. वृत्त": [],
        "11. रचनाएँ": [],
        "12. वृत्तों से संबंधित क्षेत्रफल": [],
        "13. पृष्ठीय क्षेत्रफल और आयतन": [],
        "14. सांख्यिकी": [],
        "15. प्रायिकता": []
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
      "body.light-mode .fb-admin-cls-wrap label{color:#0369a1;}" +
      ".fb-sub-picker{display:grid;grid-template-columns:1fr;gap:10px;margin:10px 0 14px 0;}" +
      ".fb-sub-pick-card{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:14px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.85);color:#f8fafc;font-size:15px;font-weight:700;cursor:pointer;text-align:left;}" +
      "body.light-mode .fb-sub-pick-card{background:#f8fafc;color:#0f172a;border-color:rgba(15,23,42,0.16);}" +
      ".fb-sub-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 12px 0;}" +
      ".fb-sub-tab{border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.75);color:#cbd5e1;padding:7px 11px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;}" +
      ".fb-sub-tab.active{background:#0284c7;border-color:#38bdf8;color:#fff;}" +
      "body.light-mode .fb-sub-tab{background:#e2e8f0;color:#0f172a;border-color:rgba(15,23,42,0.15);}" +
      "body.light-mode .fb-sub-tab.active{background:#0284c7;color:#fff;}";
    document.head.appendChild(st);
  }

  /* ---------- DYNAMIC UI RENDERING ---------- */
  function renderForActiveClass() {
    var cls = getActiveClass();
    var subjects = getSubjectsForClass(cls);

    var subEl = document.querySelector(".brand-text .subtitle");
    if (subEl) {
      subEl.textContent = cls === "10th" ? "Class 10 • Bihar Board" : "Class 12 Arts • Bihar Board";
    }
    document.title = cls === "10th" ? "Focus Board - Class 10th" : "Focus Board - Class 12th Arts";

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

    var prof = getSavedProfile();
    var disp = document.getElementById("profileDisplay");
    if (disp) {
      disp.textContent = prof.name + " (" + prof.cls + ")";
    }
  }

  /* ---------- SUB-BOOK PICKER INSIDE CHAPTERS SCREEN ---------- */
  function renderChapterCards(subject, chapterNames, listDiv) {
    chapterNames.forEach(function (chapterName) {
      var card = document.createElement("div");
      card.className = "chapter-card";

      var title = document.createElement("strong");
      title.textContent = chapterName;

      var actions = document.createElement("div");
      actions.className = "chapter-actions";

      var quizBtn = document.createElement("button");
      quizBtn.textContent = "Play Quiz";
      quizBtn.className = "quiz-mini-btn";
      quizBtn.onclick = function () {
        if (typeof startQuiz === "function") startQuiz(subject, chapterName);
      };

      var notesBtn = document.createElement("button");
      notesBtn.textContent = "Read Notes";
      notesBtn.className = "notes-mini-btn";
      notesBtn.onclick = function () {
        if (typeof openNotes === "function") openNotes(subject, chapterName);
      };

      actions.appendChild(quizBtn);
      actions.appendChild(notesBtn);
      card.appendChild(title);
      card.appendChild(actions);
      listDiv.appendChild(card);
    });
  }

  function renderSubGroupPicker(subject, groups, activeGroupId) {
    var listDiv = document.getElementById("chapterList");
    var titleEl = document.getElementById("chapterTitle");
    if (!listDiv) return;

    listDiv.innerHTML = "";
    var is10 = subject.indexOf("10_") === 0;
    var baseTitle = (DISPLAY_NAMES[subject] || subject) + (is10 ? " (Class 10)" : " (Class 12 Arts)");

    // First view: ask student which book/branch they want to study
    if (!activeGroupId) {
      if (titleEl) titleEl.textContent = baseTitle + " - चुनें";
      var prompt = document.createElement("p");
      prompt.style.cssText = "font-size:12px;color:#94a3b8;margin:4px 0 8px 0;";
      prompt.textContent = "आप किस भाग का टेस्ट या नोट्स खोलना चाहते हैं?";
      listDiv.appendChild(prompt);

      var picker = document.createElement("div");
      picker.className = "fb-sub-picker";
      groups.forEach(function (g) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "fb-sub-pick-card";
        card.innerHTML = "<span>" + g.icon + " " + g.label + "</span><span>→</span>";
        card.onclick = function () {
          renderSubGroupPicker(subject, groups, g.id);
        };
        picker.appendChild(card);
      });
      listDiv.appendChild(picker);
      return;
    }

    // Selected sub-book view: show quick switcher tabs + ONLY that book's chapters
    var activeGroup = groups.filter(function (g) { return g.id === activeGroupId; })[0] || groups[0];
    if (titleEl) titleEl.textContent = activeGroup.icon + " " + activeGroup.label;

    var tabBar = document.createElement("div");
    tabBar.className = "fb-sub-tabs";
    groups.forEach(function (g) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.className = "fb-sub-tab" + (g.id === activeGroup.id ? " active" : "");
      tb.textContent = g.icon + " " + g.label.split(" (")[0];
      tb.onclick = function () {
        renderSubGroupPicker(subject, groups, g.id);
      };
      tabBar.appendChild(tb);
    });
    listDiv.appendChild(tabBar);

    var allNames = Object.keys(allQuestions[subject] || {});
    var filtered = allNames.filter(activeGroup.match);
    renderChapterCards(subject, filtered, listDiv);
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
        upgradeClassInputToSelect("drawerStudentClass", getActiveClass());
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

  /* ---------- WRAP openChapters FOR SUB-BOOK PICKER & CLEAN TITLES ---------- */
  function wrapOpenChapters() {
    var orig = window.openChapters;
    if (typeof orig !== "function" || orig._fbWrapped) return;
    window.openChapters = function (subject) {
      var r = orig.apply(this, arguments);
      if (SUB_GROUPS[subject]) {
        renderSubGroupPicker(subject, SUB_GROUPS[subject], null);
        return r;
      }
      var titleEl = document.getElementById("chapterTitle");
      if (titleEl && DISPLAY_NAMES[subject]) {
        var is10 = subject.indexOf("10_") === 0;
        titleEl.textContent = DISPLAY_NAMES[subject] + (is10 ? " (Class 10)" : " (Class 12 Arts)") + " - Chapters";
      }
      return r;
    };
    window.openChapters._fbWrapped = true;
  }


  /* ---------- CLASS-SEPARATED DOUBT FORUM ---------- */
  function getDoubtClass(item) {
    if (item && item.cls) {
      return String(item.cls).indexOf("10") !== -1 ? "10th" : "12th Arts";
    }
    var subj = item && item.subject ? String(item.subject) : "";
    return subj.indexOf("10_") === 0 ? "10th" : "12th Arts";
  }

  function formatDoubtSubject(subj) {
    var s = String(subj || "");
    if (DISPLAY_NAMES && DISPLAY_NAMES[s]) return DISPLAY_NAMES[s];
    if (s.indexOf("10_") === 0) return s.slice(3).replace(/SocialScience/, "Social Science");
    return s;
  }

  function syncDoubtSubjectUI() {
    var cls = getActiveClass();
    var is10 = cls === "10th";
    var titleEl = document.querySelector("#doubtScreen h2");
    if (titleEl) {
      titleEl.textContent = "💬 Ask a Doubt • " + (is10 ? "Class 10th" : "Class 12th");
    }
    var sel = document.getElementById("doubtSubject");
    if (!sel) return;
    var opts = is10
      ? [
          { val: "10_Science", label: "Science (विज्ञान)" },
          { val: "10_SocialScience", label: "Social Science (सामाजिक विज्ञान)" },
          { val: "10_Maths", label: "Maths (गणित)" },
          { val: "10_Hindi", label: "Hindi (हिंदी)" },
          { val: "10_English", label: "English (अंग्रेज़ी)" },
          { val: "10_Sanskrit", label: "Sanskrit (संस्कृत)" }
        ]
      : [
          { val: "History", label: "History (इतिहास)" },
          { val: "Geography", label: "Geography (भूगोल)" },
          { val: "Political Science", label: "Political Science (राजनीति विज्ञान)" },
          { val: "Hindi", label: "Hindi (हिंदी)" },
          { val: "English", label: "English (अंग्रेज़ी)" },
          { val: "Home Science", label: "Home Science (गृह विज्ञान)" }
        ];
    var prevVal = sel.value;
    sel.innerHTML = opts.map(function (o) {
      return '<option value="' + o.val + '">' + o.label + '</option>';
    }).join("");
    var hasPrev = opts.some(function (o) { return o.val === prevVal; });
    if (hasPrev) sel.value = prevVal;
  }

  // Attach active class to every outgoing POST /doubts.json without modifying script.js
  if (typeof window.fetch === "function" && !window._fbDoubtClsGuard) {
    var _prevDoubtFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url ? input.url : "");
        var method = (init && init.method ? String(init.method) : "GET").toUpperCase();
        if (method === "POST" && url.indexOf("/doubts.json") !== -1 && init && typeof init.body === "string") {
          var payload = JSON.parse(init.body);
          if (payload && typeof payload === "object" && !payload.cls) {
            payload.cls = getActiveClass();
            init = Object.assign({}, init, { body: JSON.stringify(payload) });
          }
        }
      } catch (e) {}
      return _prevDoubtFetch.call(this, input, init);
    };
    window._fbDoubtClsGuard = true;
  }

  function installClassDoubtForum() {
    var origOpenDoubts = window.openDoubts;
    if (typeof origOpenDoubts === "function" && !origOpenDoubts._fbWrapped) {
      window.openDoubts = function () {
        syncDoubtSubjectUI();
        return origOpenDoubts.apply(this, arguments);
      };
      window.openDoubts._fbWrapped = true;
    }
    window.renderDoubts = async function () {
      syncDoubtSubjectUI();
      var feed = document.getElementById("doubtFeed");
      if (!feed) return;
      var activeCls = getActiveClass();
      feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;'>Loading doubts...</p>";

      var data = null;
      try {
        var res = await fetch(dbURL + "/doubts.json");
        data = await res.json();
      } catch (e) {}
      feed.innerHTML = "";

      if (!data) {
        feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;'>" + (activeCls === "10th" ? "Class 10th" : "Class 12th") + " में अभी कोई doubt नहीं है।</p>";
        return;
      }

      var keys = Object.keys(data).reverse().filter(function (id) {
        var item = data[id];
        return item && typeof item === "object" && getDoubtClass(item) === activeCls;
      });

      if (keys.length === 0) {
        feed.innerHTML = "<p style='color:#94a3b8;font-size:13px;'>" + (activeCls === "10th" ? "Class 10th" : "Class 12th") + " में अभी कोई doubt नहीं है।</p>";
        return;
      }

      keys.forEach(function (doubtId) {
        var d = data[doubtId];
        var card = document.createElement("div");
        card.className = "doubt-card";

        var header = document.createElement("strong");
        header.textContent = (d.author || "Student") + " (" + formatDoubtSubject(d.subject) + "):";

        var body = document.createElement("p");
        body.style.margin = "4px 0 6px 0";
        body.textContent = d.text || "";

        card.appendChild(header);
        card.appendChild(body);

        if (d.replies) {
          Object.values(d.replies).forEach(function (r) {
            var replyEl = document.createElement("p");
            replyEl.style.margin = "4px 0 0 10px";
            replyEl.style.fontSize = "13px";
            replyEl.style.color = "#34d399";
            replyEl.textContent = "↳ " + (r.author || "Student") + ": " + (r.text || "");
            card.appendChild(replyEl);
          });
        }

        var replyBtn = document.createElement("button");
        replyBtn.textContent = "Reply";
        replyBtn.className = "small-btn";
        replyBtn.style.marginTop = "6px";

        var replyBox = document.createElement("div");
        replyBox.className = "hidden";
        replyBox.style.marginTop = "6px";

        var replyInput = document.createElement("input");
        replyInput.type = "text";
        replyInput.placeholder = "Jawab likhein...";

        var sendReplyBtn = document.createElement("button");
        sendReplyBtn.textContent = "Send";
        sendReplyBtn.className = "small-btn";
        sendReplyBtn.onclick = async function () {
          var rText = replyInput.value.trim();
          if (rText === "") return;
          var rAuthor = "Guest Student";
          try {
            var sp = localStorage.getItem("studentProfile");
            if (sp) rAuthor = JSON.parse(sp).name || "Guest Student";
          } catch (e) {}
          await fetch(dbURL + "/doubts/" + encodeURIComponent(doubtId) + "/replies.json", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ author: rAuthor, text: rText })
          });
          window.renderDoubts();
        };

        replyBtn.onclick = function () {
          replyBox.classList.toggle("hidden");
        };

        replyBox.appendChild(replyInput);
        replyBox.appendChild(sendReplyBtn);
        card.appendChild(replyBtn);
        card.appendChild(replyBox);
        feed.appendChild(card);
      });
    };
  }

  function init() {
    injectStyles();
    registerSyllabi();
    wrapSideDrawer();
    wrapOpenChapters();
    setupAdminPanel();
    installClassDoubtForum();
    syncDoubtSubjectUI();
    renderForActiveClass();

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

  window.fbRefreshClassUI = function () {
    renderForActiveClass();
    syncDoubtSubjectUI();
    var ds = document.getElementById("doubtScreen");
    if (ds && !ds.classList.contains("hidden") && typeof window.renderDoubts === "function") {
      window.renderDoubts();
    }
  };
})();
