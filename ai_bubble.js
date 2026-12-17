/* Focus Board - Draggable Floating AI Guru Avatar Bubble (Smart v3: Memory + Friendly + 26 VVI Board Topics + Typo Fix) */
(function () {
  var POS_KEY = "focusBoardAiBubblePos";
  var MEM = { lastTopic: null, mcqOffset: 0, lastQuery: "" };

  function ensureBubbleStyles() {
    if (document.getElementById("aiBubbleStyles")) return;
    var st = document.createElement("style");
    st.id = "aiBubbleStyles";
    st.textContent = `
      #aiGuruFloat {
        position: fixed; width: 58px; height: 58px; border-radius: 50%; padding: 0;
        border: 2.5px solid #c4b5fd;
        background: radial-gradient(circle at 35% 30%, #ede9fe, #c4b5fd 70%, #a78bfa 100%);
        box-shadow: 0 8px 22px rgba(124, 58, 237, 0.45), 0 0 0 3px rgba(196, 181, 253, 0.22);
        z-index: 9998; cursor: grab; display: flex; align-items: center; justify-content: center;
        overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none;
        transition: box-shadow 0.2s, transform 0.15s;
      }
      #aiGuruFloat.dragging {
        cursor: grabbing; transform: scale(1.08); transition: none;
        box-shadow: 0 12px 28px rgba(124, 58, 237, 0.65), 0 0 0 4px rgba(196, 181, 253, 0.35);
      }
      #aiGuruFloat.snapping { transition: left 0.22s ease, top 0.22s ease, transform 0.15s; }
      #aiGuruFloat svg { width: 100%; height: 100%; pointer-events: none; display: block; }
      #aiGuruFloat.hidden-on-ai { opacity: 0; pointer-events: none; transform: scale(0.75); }
      .ai-smart-card {
        margin-top: 6px; padding: 8px 10px; border-radius: 10px;
        background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(56, 189, 248, 0.25);
        font-size: 12.5px; line-height: 1.48;
      }
      .ai-smart-ans { color: #4ade80; font-weight: 700; display: block; margin-top: 3px; }
      .ai-typo-hint { color: #fbbf24; font-size: 11.5px; display: block; margin-bottom: 5px; }
      .ai-follow-tip { color: #a5b4fc; font-size: 11px; display: block; margin-top: 7px; }
    `;
    document.head.appendChild(st);
  }

  function avatarSvg() {
    return (
      '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="AI Guru">' +
      '  <circle cx="50" cy="50" r="50" fill="#ddd6fe"/>' +
      '  <ellipse cx="50" cy="96" rx="28" ry="18" fill="#6366f1"/>' +
      '  <path d="M41 72 L59 72 L61 84 L50 90 L39 84 Z" fill="#f1c29b"/>' +
      '  <path d="M41 76 Q50 86 59 76 L62 84 L50 91 L38 84 Z" fill="#e0e7ff"/>' +
      '  <rect x="44" y="64" width="12" height="12" rx="5" fill="#e5b08a"/>' +
      '  <circle cx="30" cy="52" r="5.5" fill="#f1c29b"/>' +
      '  <circle cx="70" cy="52" r="5.5" fill="#f1c29b"/>' +
      '  <path d="M31 44 C31 28 69 28 69 44 L69 55 C69 66 59 72 50 72 C41 72 31 66 31 55 Z" fill="#f6cba8"/>' +
      '  <path d="M28 45 C27 25 46 18 65 23 C73 25 76 31 72 44 C68 36 58 33 49 34 C40 35 33 38 28 45 Z" fill="#27272a"/>' +
      '  <path d="M34 31 C45 20 67 22 72 34 C66 28 53 26 42 30 Z" fill="#3f3f46"/>' +
      '  <path d="M36 44 Q41 42 46 44" stroke="#27272a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '  <path d="M54 44 Q59 42 64 44" stroke="#27272a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '  <rect x="34" y="47" width="13" height="10" rx="4" fill="#ffffff" fill-opacity="0.35" stroke="#18181b" stroke-width="2.2"/>' +
      '  <rect x="53" y="47" width="13" height="10" rx="4" fill="#ffffff" fill-opacity="0.35" stroke="#18181b" stroke-width="2.2"/>' +
      '  <line x1="47" y1="51.5" x2="53" y2="51.5" stroke="#18181b" stroke-width="2.2"/>' +
      '  <line x1="31" y1="50" x2="34" y2="50" stroke="#18181b" stroke-width="2"/>' +
      '  <line x1="66" y1="50" x2="69" y2="50" stroke="#18181b" stroke-width="2"/>' +
      '  <circle cx="40.5" cy="52" r="2.2" fill="#18181b"/>' +
      '  <circle cx="59.5" cy="52" r="2.2" fill="#18181b"/>' +
      '  <circle cx="41.2" cy="51.2" r="0.7" fill="#ffffff"/>' +
      '  <circle cx="60.2" cy="51.2" r="0.7" fill="#ffffff"/>' +
      '  <path d="M50 54 L49 59 L51.5 59.5" stroke="#d49b76" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '  <path d="M44 63 Q50 67.5 56 63" stroke="#9a5d42" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '  <circle cx="36" cy="60" r="3" fill="#fca5a5" opacity="0.35"/>' +
      '  <circle cx="64" cy="60" r="3" fill="#fca5a5" opacity="0.35"/>' +
      '</svg>'
    );
  }

  /* ---------- 26 BIHAR BOARD CLASS 12 ARTS VVI TOPICS ---------- */
  var KNOWLEDGE = [
    {
      title: "हड़प्पा सभ्यता (सिंधु घाटी सभ्यता)",
      keys: ["harappa", "hadappa", "harrapa", "hadpa", "sindhu", "indus", "mohenjodaro", "mohanjodaro", "हड़प्पा", "हडप्पा", "सिंधु", "मोहनजोदड़ो", "मंके", "ईंटें", "अस्थियाँ"],
      answer: "हड़प्पा सभ्यता (2600–1900 ई.पू.) एक उन्नत नगरीय सभ्यता थी। खोज: हड़प्पा — दयाराम साहनी (1921, रावी नदी), मोहनजोदड़ो — राखालदास बनर्जी (1922, सिंधु नदी)। प्रमुख विशेषताएँ: ग्रिड प्रणाली सड़कें, पक्की ईंटें, ढँकी नालियाँ, विशाल स्नानागार व अन्नागार। लोथल (गुजरात) बंदरगाह और कालीबंगा (राजस्थान) जुते हुए खेत के लिए प्रसिद्ध हैं।",
      more: "हड़प्पा की मुहरें सेलखड़ी (Steatite) से बनती थीं, लिपि भावचित्रात्मक (अभी तक पढ़ी नहीं गई) थी, और मातृदेवी व पशुपतिनाथ की पूजा होती थी।"
    },
    {
      title: "मौर्य साम्राज्य और सम्राट अशोक",
      keys: ["maurya", "morya", "ashok", "ashoka", "chanakya", "kautilya", "arthashastra", "indica", "मौर्य", "अशोक", "चाणक्य", "कौटिल्य", "अर्थशास्त्र", "चंद्रगुप्त", "पाटलिपुत्र", "मेगास्थनीज", "इंडिका"],
      answer: "मौर्य साम्राज्य की स्थापना 321 ई.पू. में चंद्रगुप्त मौर्य ने चाणक्य (कौटिल्य) की मदद से की। प्रमुख ग्रंथ: 'अर्थशास्त्र' (कौटिल्य) और 'इंडिका' (मेगास्थनीज)। सम्राट अशोक ने 261 ई.पू. के कलिंग युद्ध के बाद अहिंसा और 'धम्म' नीति अपनाई।",
      more: "जेम्स प्रिंसेप ने 1837 में ब्राह्मी व खरोष्ठी लिपियों का अर्थ निकाला। अशोक के अधिकांश अभिलेख प्राकृत भाषा और ब्राह्मी लिपि में मिलते हैं।"
    },
    {
      title: "महाभारत (बंधुत्व, जाति तथा वर्ग)",
      keys: ["mahabharat", "mahabharata", "mahabhrt", "kuru", "pandav", "kaurav", "vedvyas", "manusmriti", "महाभारत", "कौरव", "पांडव", "वेदव्यास", "बंधुत्व", "मनुस्मृति", "गोत्र"],
      answer: "महाभारत विश्व का सबसे बड़ा महाकाव्य है, जिसकी रचना संस्कृत में महर्षि वेदव्यास ने की। इसमें कौरवों-पांडवों का संघर्ष, पितृवंशिकता, गोत्र नियम, चार वर्ण (ब्राह्मण, क्षत्रिय, वैश्य, शूद्र) और विवाह के 8 प्रकार बताए गए हैं।",
      more: "इसका समालोचनात्मक संस्करण 1919 से वी.एस. सुकथांकर के नेतृत्व में लगभग 47 वर्षों में तैयार हुआ।"
    },
    {
      title: "बौद्ध और जैन धर्म (तुलना व अंतर)",
      keys: ["buddha", "buddhism", "baudh", "jain", "jainism", "mahavir", "sanchi", "stupa", "बौद्ध", "गौतम", "बुद्ध", "जैन", "महावीर", "सांची", "स्तूप", "अंतर"],
      answer: "गौतम बुद्ध (बौद्ध धर्म) का जन्म लुंबिनी में और महावीर स्वामी (जैन धर्म) का जन्म कुंडग्राम (वैशाली) में हुआ। मुख्य अंतर: बौद्ध धर्म मध्यम मार्ग मानता है, जबकि जैन धर्म कठोर तपस्या और परम अहिंसा पर बल देता है। दोनों वेदों की सत्ता और जाति-प्रथा के विरोध में थे।",
      more: "बौद्ध धर्म ग्रंथ 'त्रिपिटक' (सुत्त, विनय, अभिधम्म) हैं। सांची का स्तूप मध्य प्रदेश में है, जिसका निर्माण अशोक के समय शुरू हुआ था।"
    },
    {
      title: "गुप्त काल (प्राचीन भारत का स्वर्ण युग)",
      keys: ["gupta", "gupt", "samudragupta", "kalidas", "aryabhatta", "nalanda", "गुप्त", "समुद्रगुप्त", "कालिदास", "आर्यभट्ट", "नालंदा", "स्वर्ण युग"],
      answer: "गुप्त काल (लगभग 319–550 ई.) को कला, साहित्य और विज्ञान के विकास के कारण भारत का 'स्वर्ण युग' कहते हैं। समुद्रगुप्त को 'भारत का नेपोलियन' कहा जाता है। इसी युग में कालिदास (अभिज्ञानशाकुंतलम्), आर्यभट्ट (शून्य व पृथ्वी की गति) और नालंदा विश्वविद्यालय प्रसिद्ध हुए।",
      more: "चीनी यात्री फाहियान चंद्रगुप्त द्वितीय (विक्रमादित्य) के शासनकाल में भारत आया था।"
    },
    {
      title: "यात्रियों के नज़रिए (अल-बरूनी, इब्न बतूता, बर्नियर)",
      keys: ["alberuni", "biruni", "ibn", "batuta", "bernier", "rihla", "kitab", "अल-बरूनी", "इब्न बतूता", "बर्नियर", "रिहला", "किताब-उल-हिंद", "यात्री"],
      answer: "अल-बरूनी (उज़्बेकिस्तान) ने अरबी में 'किताब-उल-हिंद' लिखी। इब्न बतूता (मोरक्को) मुहम्मद बिन तुगलक के समय भारत आया और 'रिहला' लिखी। फ्रांस्वा बर्नियर (फ्रांस) मुगल काल में आया और भारत की तुलना यूरोप से की।",
      more: "इब्न बतूता ने दिल्ली को भारत का सबसे बड़ा शहर और डाक व्यवस्था को बहुत तेज़ बताया था।"
    },
    {
      title: "भक्ति और सूफ़ी परंपराएँ",
      keys: ["bhakti", "sufi", "kabir", "nanak", "meera", "chishti", "nizamuddin", "भक्ति", "सूफी", "कबीर", "नानक", "मीरा", "चिश्ती", "निजामुद्दीन"],
      answer: "भक्ति आंदोलन में सगुण (मीराबाई, तुलसीदास, सूरदास) और निर्गुण (कबीर, गुरु नानक) दो धाराएँ थीं। सूफ़ी संतों में चिश्ती सिलसिला सबसे लोकप्रिय था — ख्वाजा मुईनुद्दीन चिश्ती (अजमेर) और शेख निजामुद्दीन औलिया (दिल्ली) प्रमुख हैं।",
      more: "सूफ़ी संत प्रेम, सेवा और ईश्वर से सीधे जुड़ाव की शिक्षा देते थे और उनके मज़ार को 'दरगाह' कहते हैं।"
    },
    {
      title: "विजयनगर साम्राज्य (हम्पी)",
      keys: ["vijayanagar", "hampi", "harihar", "bukka", "krishnadevaraya", "विजयनगर", "हम्पी", "हरिहर", "बुक्का", "कृष्णदेवराय"],
      answer: "विजयनगर साम्राज्य की स्थापना 1336 में हरिहर और बुक्का भाइयों ने तुंगभद्रा नदी के किनारे की। इसके सबसे महान शासक कृष्णदेवराय (तुलुव वंश) थे। इसकी राजधानी हम्पी के अवशेष कर्नाटक में हैं।",
      more: "हम्पी की खोज 1800 में कर्नल कॉलिन मैकेंज़ी ने की। यहाँ का विट्ठल मंदिर और विरुपाक्ष मंदिर बहुत प्रसिद्ध हैं।"
    },
    {
      title: "मुगल साम्राज्य और अकबर",
      keys: ["mughal", "mugal", "akbar", "babur", "babar", "humayun", "shahjahan", "aurangzeb", "tajmahal", "मुगल", "अकबर", "बाबर", "हुमायूं", "शाहजहां", "औरंगजेब", "आइन-ए-अकबरी"],
      answer: "मुगल साम्राज्य की स्थापना 1526 में पानीपत के प्रथम युद्ध के बाद बाबर ने की। अकबर ने 'सुलह-ए-कुल' (सभी धर्मों से शांति) की नीति और 'दीन-ए-इलाही' चलाया। अबुल फ़ज़ल ने 'अकबरनामा' और 'आइन-ए-अकबरी' लिखी।",
      more: "शाहजहाँ के काल को मुगल स्थापत्य कला का स्वर्ण काल (ताजमहल, लाल किला, जामा मस्जिद) कहा जाता है।"
    },
    {
      title: "1857 का विद्रोह (प्रथम स्वतंत्रता संग्राम)",
      keys: ["1857", "revolt", "vidroh", "mangal", "jhansi", "lakshmibai", "kunwar", "विद्रोह", "क्रांति", "मंगल पांडे", "लक्ष्मीबाई", "कुंवर सिंह", "जगदीशपुर"],
      answer: "1857 का विद्रोह 10 मई 1857 को मेरठ से शुरू हुआ। तात्कालिक कारण: एनफील्ड राइफल के चर्बी वाले कारतूस। प्रमुख नेता: बिहार (जगदीशपुर) — बाबू वीर कुंवर सिंह, झाँसी — रानी लक्ष्मीबाई, कानपुर — नाना साहेब, दिल्ली — बहादुर शाह ज़फ़र।",
      more: "विद्रोह के बाद 1858 में ईस्ट इंडिया कंपनी का शासन समाप्त कर भारत को सीधे ब्रिटिश ताज (Crown) के अधीन कर दिया गया।"
    },
    {
      title: "महात्मा गांधी और राष्ट्रीय आंदोलन",
      keys: ["gandhi", "gandhy", "mahatma", "champaran", "asahyog", "dandi", "bharat chhodo", "गांधी", "चंपारण", "असहयोग", "दांडी", "भारत छोड़ो", "सविनय", "अहिंसा"],
      answer: "गांधीजी 1915 में दक्षिण अफ्रीका से लौटे। बिहार में 1917 का चंपारण सत्याग्रह (नील किसानों के लिए) उनका पहला बड़ा सफल आंदोलन था। आगे: असहयोग (1920), दांडी/सविनय अवज्ञा (1930) और भारत छोड़ो आंदोलन (1942 — 'करो या मरो')।",
      more: "चंपारण आने के लिए गांधीजी को राजकुमार शुक्ल ने आमंत्रित किया था।"
    },
    {
      title: "भारत का विभाजन (1947)",
      keys: ["vibhajan", "partition", "pakistan", "jinnah", "mountbatten", "विभाजन", "पाकिस्तान", "जिन्ना", "माउंटबेटन", "1947"],
      answer: "मुस्लिम लीग की 'द्वि-राष्ट्र सिद्धांत' की माँग और राजनीतिक मतभेदों के कारण 1947 में माउंटबेटन योजना के तहत भारत का विभाजन भारत और पाकिस्तान के रूप में हुआ। इसमें लाखों लोगों को विस्थापन और सांप्रदायिक हिंसा का सामना करना पड़ा।",
      more: "भारत 15 अगस्त 1947 को आज़ाद हुआ और देशी रियासतों के एकीकरण में सरदार वल्लभभाई पटेल की सबसे बड़ी भूमिका रही।"
    },
    {
      title: "बिहार बोर्ड VVI महत्वपूर्ण तारीख़ें (Timeline)",
      keys: ["date", "dates", "tarikh", "year", "sal", "timeline", "तारीख", "साल", "कब हुआ", "ईस्वी"],
      answer: "याद रखें ये VVI साल: 1857 (विद्रोह), 1885 (कांग्रेस स्थापना), 1905 (बंगाल विभाजन), 1917 (चंपारण सत्याग्रह), 1919 (जलियाँवाला बाग), 1920 (असहयोग), 1930 (दांडी यात्रा), 1942 (भारत छोड़ो), 1947 (आज़ादी), 1950 (संविधान लागू), 1951 (प्रथम पंचवर्षीय योजना)।",
      more: "इतिहास में सही साल लिखने से 2 और 5 नंबर वाले सवालों में पूरे अंक मिलते हैं!"
    },
    {
      title: "भारतीय संविधान (Political Science)",
      keys: ["samvidhan", "samvidan", "constitution", "ambedkar", "rajendra", "prastavana", "संविधान", "अंबेडकर", "राजेंद्र प्रसाद", "प्रस्तावना"],
      answer: "संविधान सभा के स्थायी अध्यक्ष डॉ. राजेंद्र प्रसाद और प्रारूप समिति के अध्यक्ष डॉ. भीमराव अंबेडकर थे। संविधान 26 नवंबर 1949 को अंगीकृत और 26 जनवरी 1950 को लागू हुआ। निर्माण में 2 वर्ष 11 महीने 18 दिन लगे।",
      more: "भारत एक संप्रभु, समाजवादी, धर्मनिरपेक्ष, लोकतांत्रिक गणराज्य है।"
    },
    {
      title: "मौलिक अधिकार और नीति-निर्देशक तत्व",
      keys: ["maulik", "adhikar", "fundamental", "rights", "dpsp", "मौलिक अधिकार", "अधिकार", "कर्तव्य", "समानता"],
      answer: "संविधान के भाग-3 (अनुच्छेद 12–35) में 6 मौलिक अधिकार हैं: समानता, स्वतंत्रता, शोषण के विरुद्ध, धार्मिक स्वतंत्रता, संस्कृति एवं शिक्षा, और संवैधानिक उपचारों का अधिकार।",
      more: "डॉ. अंबेडकर ने अनुच्छेद-32 (संवैधानिक उपचारों का अधिकार) को 'संविधान की आत्मा' कहा था।"
    },
    {
      title: "पंचवर्षीय योजना और नीति आयोग",
      keys: ["panchvarshiya", "yojana", "niti", "aayog", "planning", "पंचवर्षीय", "योजना आयोग", "नीति आयोग"],
      answer: "पहली पंचवर्षीय योजना (1951–56) में कृषि पर और दूसरी (1956–61) में भारी उद्योगों पर ज़ोर दिया गया। 1 जनवरी 2015 को योजना आयोग की जगह 'नीति आयोग' (अध्यक्ष: प्रधानमंत्री) बना।",
      more: "मिश्रित अर्थव्यवस्था में सरकारी और निजी दोनों क्षेत्र एक साथ काम करते हैं।"
    },
    {
      title: "शीत युद्ध और गुटनिरपेक्ष आंदोलन (NAM)",
      keys: ["sheet yudh", "cold war", "nam", "gutnirpeksh", "nato", "soviet", "ussr", "usa", "शीत युद्ध", "गुटनिरपेक्ष", "नाटो", "सोवियत", "अमेरिका"],
      answer: "शीत युद्ध (1945–1991) अमेरिका और सोवियत संघ के बीच वैचारिक व कूटनीतिक तनाव था। भारत (नेहरू जी) ने किसी गुट में शामिल न होकर 'गुटनिरपेक्ष आंदोलन' (NAM, पहला सम्मेलन 1961 बेलग्रेड) का नेतृत्व किया।",
      more: "1991 में सोवियत संघ के विघटन के साथ शीत युद्ध समाप्त हो गया।"
    },
    {
      title: "संयुक्त राष्ट्र संघ (UNO)",
      keys: ["uno", "un", "united nations", "security council", "veto", "संयुक्त राष्ट्र", "सुरक्षा परिषद", "वीटो"],
      answer: "UNO की स्थापना 24 अक्टूबर 1945 को विश्व शांति के लिए हुई। मुख्यालय न्यूयॉर्क में है। सुरक्षा परिषद में 5 स्थायी सदस्य (अमेरिका, रूस, चीन, फ्रांस, ब्रिटेन) हैं जिनके पास वीटो पावर है।",
      more: "इसके 6 प्रमुख अंग हैं: महासभा, सुरक्षा परिषद, आर्थिक व सामाजिक परिषद, न्यास परिषद, अंतर्राष्ट्रीय न्यायालय (हेग) और सचिवालय।"
    },
    {
      title: "लोकतंत्र और राजतंत्र में अंतर",
      keys: ["loktantra", "democracy", "rajtantra", "monarchy", "लोकतंत्र", "राजतंत्र"],
      answer: "लोकतंत्र में जनता अपने वोट से सरकार चुनती है और सबको समान अधिकार मिलते हैं (जैसे भारत)। राजतंत्र में राजा/रानी का शासन वंशानुगत होता है और अंतिम निर्णय उसी का होता है।",
      more: "अब्राहम लिंकन के अनुसार: लोकतंत्र जनता का, जनता के लिए और जनता द्वारा शासन है।"
    },
    {
      title: "मानव भूगोल और जनसंख्या",
      keys: ["jansankhya", "jankhya", "population", "geography", "bhugol", "human", "manav", "density", "जनसंख्या", "भूगोल", "मानव", "घनत्व"],
      answer: "मानव भूगोल मानव और प्रकृति के संबंधों का अध्ययन है। विश्व की सर्वाधिक जनसंख्या एशिया में है। जनसंख्या घनत्व = कुल जनसंख्या ÷ कुल क्षेत्रफल।",
      more: "भारत में सबसे ज़्यादा जनसंख्या घनत्व बिहार राज्य में है (2011 जनगणना के अनुसार)।"
    },
    {
      title: "प्रवास (Migration — कारण और प्रकार)",
      keys: ["pravas", "migration", "push", "pull", "प्रवास", "प्रतिकर्ष", "अपकर्ष"],
      answer: "एक जगह से दूसरी जगह जाकर बसना 'प्रवास' है। प्रतिकर्ष कारक (Push): बेरोज़गारी, गरीबी, बाढ़, युद्ध। अपकर्ष कारक (Pull): बेहतर नौकरी, शिक्षा, सुरक्षा और उच्च जीवन स्तर।",
      more: "प्रवास से शहरों में जनसंख्या और कार्यबल बढ़ता है, जबकि गाँवों में कभी-कभी युवा श्रम की कमी हो जाती है।"
    },
    {
      title: "रबी और ख़रीफ़ फ़सल में अंतर (कृषि)",
      keys: ["rabi", "kharif", "fasal", "krishi", "kheti", "agriculture", "रबी", "खरीफ", "फसल", "कृषि", "खेती"],
      answer: "ख़रीफ़ फ़सल (जून-जुलाई में बोई, अक्टूबर-नवंबर में कटी): धान, मक्का, कपास, ज्वार। रबी फ़सल (अक्टूबर-नवंबर में बोई, मार्च-अप्रैल में कटी): गेहूँ, जौ, चना, सरसों, मटर।",
      more: "कृषि प्राथमिक आर्थिक क्रिया है, उद्योग द्वितीयक और सेवा/व्यापार तृतीयक क्रिया है।"
    },
    {
      title: "ग्रामीण और नगरीय बस्ती में अंतर",
      keys: ["gramin", "nagariya", "rural", "urban", "basti", "ग्रामीण", "नगरीय", "बस्ती", "गाँव", "शहर"],
      answer: "ग्रामीण बस्ती: मुख्य काम कृषि/पशुपालन, जनसंख्या घनत्व कम, खुला वातावरण। नगरीय बस्ती: मुख्य काम उद्योग/व्यापार/सेवाएँ, जनसंख्या घनत्व अधिक, पक्के मकान व आधुनिक सुविधाएँ।",
      more: "जनसंख्या बढ़ने और रोज़गार की तलाश में ग्रामीण से नगरीय प्रवास तेज़ी से बढ़ रहा है।"
    },
    {
      title: "हरित क्रांति और उद्योग (Geography)",
      keys: ["harit kranti", "green revolution", "udyog", "industry", "हरित क्रांति", "उद्योग", "द्वितीयक", "तृतीयक"],
      answer: "हरित क्रांति (1960 का दशक) में उन्नत बीज (HYV), उर्वरक और सिंचाई से गेहूँ व धान का उत्पादन कई गुना बढ़ा। भारत में इसके जनक एम.एस. स्वामीनाथन थे।",
      more: "प्रमुख आर्थिक क्रियाएँ: प्राथमिक (कृषि/खनन), द्वितीयक (उद्योग/विनिर्माण), तृतीयक (सेवा/परिवहन/बैंकिंग)।"
    },
    {
      title: "हिंदी गद्य खण्ड: प्रमुख पाठ व लेखक",
      keys: ["hindi", "gadya", "balkrishna", "guleri", "jayprakash", "dinkar", "agyeya", "bhagat", "premchand", "हिंदी", "गद्य", "बालकृष्ण", "गुलेरी", "उसने कहा था", "जयप्रकाश", "दिनकर", "भगत सिंह", "ओ सदानीरा", "रोज"],
      answer: "बातचीत — बालकृष्ण भट्ट | उसने कहा था — चंद्रधर शर्मा गुलेरी | संपूर्ण क्रांति — जयप्रकाश नारायण | अर्धनारीश्वर — रामधारी सिंह दिनकर | रोज़ — अज्ञेय | एक लेख और एक पत्र — भगत सिंह | ओ सदानीरा — जगदीशचंद्र माथुर | सिपाही की माँ — मोहन राकेश।",
      more: "जूठन — ओमप्रकाश वाल्मीकि | हँसते हुए मेरा अकेलापन — मलयज | तिरिछ — उदय प्रकाश | शिक्षा — जे. कृष्णमूर्ति।"
    },
    {
      title: "हिंदी पद्य खण्ड व व्याकरण (संधि, समास)",
      keys: ["padya", "kavi", "surdas", "tulsidas", "nabhadas", "bhushan", "sandhi", "samas", "vyakaran", "पद्य", "कवि", "सूरदास", "तुलसीदास", "जायसी", "संधि", "समास", "व्याकरण"],
      answer: "कड़बक — मलिक मुहम्मद जायसी | पद — सूरदास व तुलसीदास | छप्पय — नाभादास | कवित्त — भूषण | तुमुल कोलाहल कलह में — जयशंकर प्रसाद | पुत्र वियोग — सुभद्रा कुमारी चौहान। संधि = दो वर्णों का मेल, समास = दो पदों का संक्षिप्त मेल।",
      more: "बिहार बोर्ड ऑब्जेक्टिव में संधि (स्वर/व्यंजन/विसर्ग) और समास (तत्पुरुष, द्वंद्व, द्विगु, बहुव्रीहि, कर्मधारय, अव्ययीभाव) से हर साल 6–10 सवाल आते हैं।"
    }
  ];

  /* ---------- FRIENDLY CHAT & SAFETY ---------- */
  function checkFriendlyChat(raw) {
    var s = raw.toLowerCase().trim();
    if (/^(hi+|hello+|hey+|hlo+|namaste|pranam|salaam|नमस्ते|प्रणाम|हलो|हाय|सुप्रभात|गुड मॉर्निंग)\b/.test(s)) {
      return "नमस्ते दोस्त! 😊 मैं आपका <b>AI Guru</b> हूँ। आज कौन-सा सब्जेक्ट या चैप्टर पढ़ना है — <b>History, Geography, Political Science</b> या <b>Hindi</b>? बेझिझक पूछो!";
    }
    if (/(kaise ho|kese ho|how are you|kya haal|कैसे हो|क्या हाल)/.test(s)) {
      return "मैं एकदम मस्त हूँ दोस्त! 😄 बताओ, तुम्हारी <b>12th बोर्ड</b> की तैयारी कैसी चल रही है? किसी टॉपिक में दिक्कत हो तो अभी पूछो।";
    }
    if (/(tum kaun|who are you|tumhara naam|your name|तुम कौन)/.test(s)) {
      return "मैं <b>Focus Board AI Guru</b> हूँ — तुम्हारा 12th Arts बोर्ड स्टडी पार्टनर! 📚 Hindi, English या Hinglish में कोई भी सवाल पूछो, मैं आसान भाषा में समझा दूँगा।";
    }
    if (/(thanks|thank you|thx|shukriya|dhanyawad|धन्यवाद|शुक्रिया)/.test(s)) {
      return "कोई बात नहीं दोस्त! 😊 ऐसे ही मेहनत करते रहो — <b>बोर्ड में पक्का टॉप करोगे!</b> अगला सवाल पूछो।";
    }
    if (/(bye|good night|alvida|बाय|शुभ रात्रि)/.test(s)) {
      return "बाय दोस्त! अच्छे से आराम करना और कल फिर मिलकर पढ़ेंगे। शुभ रात्रि! 🌙✨";
    }
    if (/(dar lag|tension|stress|fail|bore|thak|motivation|himmat|डर|टेंशन|थक|मोटिवेशन)/.test(s)) {
      return "अरे बिल्कुल टेंशन मत लो दोस्त! 💪 बोर्ड परीक्षा से पहले थोड़ा डर सबको लगता है। एक छोटा टारगेट बनाओ — <b>रोज़ 1 चैप्टर के 20 ऑब्जेक्टिव + 2 शॉर्ट नोट्स</b>। धीरे-धीरे सारा डर गायब हो जाएगा और नंबर शानदार आएँगे! आज किस चैप्टर से शुरू करें?";
    }
    if (/(topper|number kaise|exam tips|padhai kaise|time table|टॉपर|टाइम टेबल|कैसे पढ़ें)/.test(s)) {
      return "<b>🏆 12th Arts टॉपर स्ट्रेटेजी:</b><br>1. रोज़ सुबह 1 घंटा <b>Revision</b> (तारीख़ें और लेखक के नाम)।<br>2. हर चैप्टर के कम से कम <b>25–30 MCQ</b> Focus Board पर प्रैक्टिस करो।<br>3. 2-नंबर वाले उत्तर हमेशा पॉइंट में लिखो।<br>4. पिछले 5 साल के मॉडल पेपर ज़रूर हल करो!";
    }
    if (/(gali|abuse|sex|porn|hack|cheat|bomb|weapon)/.test(s)) {
      return "दोस्त, मैं सिर्फ़ <b>Class 12th Arts की पढ़ाई और बोर्ड परीक्षा</b> में मदद करने के लिए बना हूँ। चलो पढ़ाई से जुड़ा कोई बढ़िया सवाल पूछो! 📚";
    }
    return null;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var row = [];
    for (var i = 0; i <= b.length; i++) row[i] = i;
    for (var r = 1; r <= a.length; r++) {
      var prev = row[0]; row[0] = r;
      for (var c = 1; c <= b.length; c++) {
        var tmp = row[c];
        row[c] = a[r - 1] === b[c - 1] ? prev : Math.min(prev, row[c], row[c - 1]) + 1;
        prev = tmp;
      }
    }
    return row[b.length];
  }

  function tokenize(str) {
    return String(str || "").toLowerCase()
      .replace(/[?!.,;:()[\]{}"'\/\\—–-]+/g, " ")
      .split(/\s+/).filter(function (w) { return w.length >= 2; });
  }

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function fuzzyWordScore(qWord, targetWord) {
    if (qWord === targetWord) return 3;
    if (targetWord.indexOf(qWord) !== -1 || qWord.indexOf(targetWord) !== -1) {
      if (Math.min(qWord.length, targetWord.length) >= 3) return 2;
    }
    if (qWord.length >= 4 && targetWord.length >= 4) {
      var dist = levenshtein(qWord, targetWord);
      if (dist <= 1) return 2.2;
      if (dist === 2 && Math.max(qWord.length, targetWord.length) >= 6) return 1.5;
    }
    return 0;
  }

  function findBestKnowledge(rawQuery) {
    var qLower = rawQuery.toLowerCase();
    var qWords = tokenize(rawQuery);
    var best = null, bestScore = 0, usedTypo = false;

    KNOWLEDGE.forEach(function (topic) {
      var score = 0, exact = false;
      topic.keys.forEach(function (k) {
        if (qLower.indexOf(k) !== -1) {
          score += 4; exact = true;
        } else {
          qWords.forEach(function (qw) {
            var s = fuzzyWordScore(qw, k);
            if (s > 0) { score += s; if (s < 3) usedTypo = true; }
          });
        }
      });
      if (score > bestScore) {
        bestScore = score;
        best = { title: topic.title, keys: topic.keys, answer: topic.answer, more: topic.more, typo: !exact && usedTypo };
      }
    });
    return bestScore >= 2 ? best : null;
  }

  function searchSyllabusMcqs(rawQuery, extraKeywords, offset) {
    if (typeof allQuestions === "undefined") return [];
    var qWords = tokenize(rawQuery + " " + (extraKeywords || ""));
    var stop = { "kya": 1, "hai": 1, "hain": 1, "ka": 1, "ki": 1, "ke": 1, "ko": 1, "me": 1, "mein": 1, "se": 1, "aur": 1, "what": 1, "is": 1, "the": 1, "in": 1, "of": 1, "who": 1, "when": 1, "where": 1, "batao": 1, "bataiye": 1, "matlab": 1, "about": 1, "kaise": 1, "kyun": 1, "more": 1, "mcq": 1, "question": 1 };
    var words = qWords.filter(function (w) { return !stop[w]; });
    if (words.length === 0) words = qWords;

    var scored = [];
    Object.keys(allQuestions).forEach(function (sub) {
      var chs = allQuestions[sub] || {};
      Object.keys(chs).forEach(function (ch) {
        var list = chs[ch];
        if (!Array.isArray(list)) return;
        list.forEach(function (item) {
          if (!item || !item.q || !Array.isArray(item.options)) return;
          var hay = (item.q + " " + ch + " " + sub).toLowerCase();
          var hayWords = tokenize(hay);
          var score = 0;
          words.forEach(function (w) {
            if (hay.indexOf(w) !== -1) score += 3;
            else {
              for (var i = 0; i < hayWords.length; i++) {
                var fs = fuzzyWordScore(w, hayWords[i]);
                if (fs >= 1.5) { score += fs * 0.7; break; }
              }
            }
          });
          if (score >= 2.1) {
            var ansIdx = parseInt(item.answer, 10) || 0;
            scored.push({ score: score, q: item.q, ans: item.options[ansIdx] || "" });
          }
        });
      });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    var start = offset || 0;
    return scored.slice(start, start + 4);
  }

  function appendSmartMsg(role, html) {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return;
    var div = document.createElement("div");
    div.className = "ai-msg " + role;
    if (role === "user") div.textContent = html;
    else div.innerHTML = html;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  var GEMINI_WORKER_URL = "https://focus-board-ai.bawanroy855102.workers.dev";
  var GEMINI_HISTORY = [];

  function formatGeminiReply(text) {
    var safe = escapeHtml(String(text || ""));
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/^\s*[\*\-]\s+/gm, "• ");
    safe = safe.replace(/\n/g, "<br>");
    return safe;
  }

  function runOfflineAi(q, isFallback) {

    /* 1. Friendly Conversation / Safety */
    var friendly = checkFriendlyChat(q);
    if (friendly) {
      appendSmartMsg("bot", friendly);
      return;
    }

    /* 2. Memory follow-up ("aur batao", "more", "mcq", "iska") */
    var isFollowUp = /^(aur|aur batao|more|next|or batao|aur sawal|mcq|question|और बताओ|और सवाल|आगे बताओ)/i.test(q);
    if (isFollowUp && MEM.lastTopic) {
      MEM.mcqOffset += 4;
      var moreMcqs = searchSyllabusMcqs(MEM.lastQuery, MEM.lastTopic.keys.slice(0, 3).join(" "), MEM.mcqOffset);
      var followParts = ['<strong>📌 ' + escapeHtml(MEM.lastTopic.title) + ' (आगे की जानकारी):</strong><br>' + escapeHtml(MEM.lastTopic.more || MEM.lastTopic.answer)];
      if (moreMcqs.length > 0) {
        followParts.push('<div style="margin-top:8px;font-weight:700;color:#38bdf8;font-size:12px;">🎯 और ऑब्जेक्टिव प्रश्न:</div>');
        moreMcqs.forEach(function (m, idx) {
          followParts.push('<div class="ai-smart-card"><b>' + (idx + 1) + '. ' + escapeHtml(m.q) + '</b><span class="ai-smart-ans">✓ उत्तर: ' + escapeHtml(m.ans) + '</span></div>');
        });
      }
      followParts.push('<span class="ai-follow-tip">💡 और सवाल देखने के लिए <b>"aur"</b> लिखें या नया टॉपिक पूछें।</span>');
      appendSmartMsg("bot", followParts.join(""));
      return;
    }

    /* 3. Topic Knowledge + Full Syllabus MCQ Search */
    var topic = findBestKnowledge(q);
    MEM.mcqOffset = 0;
    MEM.lastQuery = q;
    if (topic) MEM.lastTopic = topic;

    var mcqs = searchSyllabusMcqs(q, topic ? topic.keys.slice(0, 3).join(" ") : "", 0);
    var parts = [];

    if (topic) {
      if (topic.typo) {
        parts.push('<span class="ai-typo-hint">💡 शब्द थोड़ा अलग था, शायद आपका मतलब यह था: <b>' + escapeHtml(topic.title) + '</b></span>');
      }
      parts.push('<strong>📚 ' + escapeHtml(topic.title) + '</strong><br>' + escapeHtml(topic.answer));
    }

    if (mcqs.length > 0) {
      parts.push('<div style="margin-top:8px;font-weight:700;color:#38bdf8;font-size:12px;">🎯 सिलेबस से जुड़े मुख्य प्रश्न:</div>');
      mcqs.forEach(function (m, idx) {
        parts.push('<div class="ai-smart-card"><b>' + (idx + 1) + '. ' + escapeHtml(m.q) + '</b><span class="ai-smart-ans">✓ उत्तर: ' + escapeHtml(m.ans) + '</span></div>');
      });
    }

    if (topic) {
      parts.push('<span class="ai-follow-tip">💡 और विस्तार या नए MCQ के लिए बस <b>"aur batao"</b> लिखो!</span>');
    }

    if (parts.length === 0) {
      parts.push(
        'अरे दोस्त, यह सवाल अभी मेरे ऑफ़लाइन नोट्स में नहीं मिला। 😅<br>' +
        'आप <b>हड़प्पा, मौर्य, अशोक, महाभारत, गुप्त काल, अकबर, 1857, गांधीजी, तारीख़, संविधान, शीत युद्ध, UNO, रबी-ख़रीफ़, जनसंख्या, प्रवास, हिंदी लेखक, संधि-समास</b> या <b>exam tips</b> लिखकर पूछो — तुरंत मज़ेदार जवाब दूँगा!'
      );
    }

    if (isFallback) {
      parts.push('<div style="margin-top:6px;font-size:10px;color:#94a3b8;opacity:0.85;">📴 Offline AI Guru (Network slow/band hone par auto-backup)</div>');
    }
    appendSmartMsg("bot", parts.join(""));
  }

  window.askAiGuru = function () {
    var inp = document.getElementById("aiGuruInput");
    if (!inp) return;
    var q = inp.value.trim();
    if (!q) return;
    inp.value = "";
    appendSmartMsg("user", q);

    if (!navigator.onLine) {
      runOfflineAi(q, true);
      return;
    }

    var feed = document.getElementById("aiChatFeed");
    var typingEl = null;
    if (feed) {
      typingEl = document.createElement("div");
      typingEl.className = "ai-msg bot ai-typing";
      typingEl.innerHTML = '✨ <em>Gemini AI सोच रहा है...</em>';
      feed.appendChild(typingEl);
      feed.scrollTop = feed.scrollHeight;
    }

    var sendHistory = GEMINI_HISTORY.concat([{ role: "user", parts: [{ text: q }] }]);
    if (sendHistory.length > 14) sendHistory = sendHistory.slice(-14);

    var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 18000) : null;

    fetch(GEMINI_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: sendHistory }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
        var reply = (data && typeof data.reply === "string") ? data.reply.trim() : "";
        if (!reply || reply.indexOf("Maaf kijiye, abhi jawab nahi mil paya") === 0) {
          throw new Error("Empty reply");
        }
        GEMINI_HISTORY = sendHistory.concat([{ role: "model", parts: [{ text: reply }] }]);
        if (GEMINI_HISTORY.length > 14) GEMINI_HISTORY = GEMINI_HISTORY.slice(-14);
        var html = formatGeminiReply(reply) +
          '<div style="margin-top:6px;font-size:10px;color:#a78bfa;opacity:0.9;">✨ Gemini AI • Focus Board</div>';
        appendSmartMsg("bot", html);
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
        runOfflineAi(q, true);
      });
  };

  window.askQuickGuru = function (text) {
    var inp = document.getElementById("aiGuruInput");
    if (inp) { inp.value = text; window.askAiGuru(); }
  };

  /* ---------- DRAGGABLE AVATAR BUBBLE ---------- */
  function loadPos() {
    try {
      var p = JSON.parse(localStorage.getItem(POS_KEY));
      if (p && typeof p.left === "number" && typeof p.top === "number") return p;
    } catch (e) {}
    return null;
  }
  function savePos(left, top) { try { localStorage.setItem(POS_KEY, JSON.stringify({ left: left, top: top })); } catch (e) {} }
  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  function updateVisibility() {
    var btn = document.getElementById("aiGuruFloat");
    var aiSc = document.getElementById("aiGuruScreen");
    if (!btn) return;
    if (aiSc && !aiSc.classList.contains("hidden")) btn.classList.add("hidden-on-ai");
    else btn.classList.remove("hidden-on-ai");
  }

  function createBubble() {
    ensureBubbleStyles();
    if (document.getElementById("aiGuruFloat")) return;

    var btn = document.createElement("button");
    btn.id = "aiGuruFloat";
    btn.type = "button";
    btn.setAttribute("aria-label", "AI Guru");
    btn.innerHTML = avatarSvg();
    document.body.appendChild(btn);

    var size = 58, margin = 10, bottomGuard = 86;
    var saved = loadPos();
    var maxX = Math.max(margin, window.innerWidth - size - margin);
    var maxY = Math.max(70, window.innerHeight - size - bottomGuard);
    btn.style.left = (saved ? clamp(saved.left, margin, maxX) : maxX) + "px";
    btn.style.top = (saved ? clamp(saved.top, 70, maxY) : maxY - 12) + "px";

    window.addEventListener("resize", function () {
      var curLeft = parseFloat(btn.style.left) || window.innerWidth - size - margin;
      var curTop = parseFloat(btn.style.top) || window.innerHeight - size - bottomGuard;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var my = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(curLeft, margin, mx) + "px";
      btn.style.top = clamp(curTop, 70, my) + "px";
    });

    var dragging = false, moved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

    function onStart(cx, cy) {
      dragging = true; moved = false; startX = cx; startY = cy;
      origLeft = parseFloat(btn.style.left) || 0; origTop = parseFloat(btn.style.top) || 0;
      btn.classList.remove("snapping"); btn.classList.add("dragging");
    }
    function onMove(cx, cy) {
      if (!dragging) return;
      var dx = cx - startX, dy = cy - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var my = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(origLeft + dx, margin, mx) + "px";
      btn.style.top = clamp(origTop + dy, 70, my) + "px";
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false; btn.classList.remove("dragging");
      if (!moved) {
        if (typeof window.switchBottomTab === "function") window.switchBottomTab("ai");
        updateVisibility();
        return;
      }
      var curLeft = parseFloat(btn.style.left) || 0;
      var curTop = parseFloat(btn.style.top) || 70;
      var mx = Math.max(margin, window.innerWidth - size - margin);
      var snapLeft = curLeft + size / 2 < window.innerWidth / 2 ? margin : mx;
      btn.classList.add("snapping");
      btn.style.left = snapLeft + "px";
      savePos(snapLeft, curTop);
    }

    if (window.PointerEvent) {
      btn.addEventListener("pointerdown", function (e) {
        btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        onStart(e.clientX, e.clientY);
      });
      btn.addEventListener("pointermove", function (e) {
        if (!dragging) return; e.preventDefault(); onMove(e.clientX, e.clientY);
      });
      btn.addEventListener("pointerup", onEnd);
      btn.addEventListener("pointercancel", onEnd);
    } else {
      btn.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) onStart(t.clientX, t.clientY); }, { passive: true });
      btn.addEventListener("touchmove", function (e) { if (!dragging) return; var t = e.touches[0]; if (t) { e.preventDefault(); onMove(t.clientX, t.clientY); } }, { passive: false });
      btn.addEventListener("touchend", onEnd);
      btn.addEventListener("mousedown", function (e) { onStart(e.clientX, e.clientY); });
      window.addEventListener("mousemove", function (e) { if (dragging) onMove(e.clientX, e.clientY); });
      window.addEventListener("mouseup", onEnd);
    }

    var prevHideAll = window.hideAllScreens;
    window.hideAllScreens = function () { if (typeof prevHideAll === "function") prevHideAll(); setTimeout(updateVisibility, 10); };
    var prevSwitch = window.switchBottomTab;
    if (typeof prevSwitch === "function") {
      window.switchBottomTab = function (tab) { prevSwitch(tab); setTimeout(updateVisibility, 10); };
    }
    updateVisibility();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", createBubble);
  else createBubble();
})();
