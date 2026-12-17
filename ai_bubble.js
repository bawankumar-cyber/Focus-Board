/* Focus Board - Draggable Floating AI Guru Avatar Bubble + Smart Fuzzy Hindi/English/Hinglish AI */
(function () {
  var POS_KEY = "focusBoardAiBubblePos";

  function ensureBubbleStyles() {
    if (document.getElementById("aiBubbleStyles")) return;
    var st = document.createElement("style");
    st.id = "aiBubbleStyles";
    st.textContent = `
      #aiGuruFloat {
        position: fixed;
        width: 58px;
        height: 58px;
        border-radius: 50%;
        padding: 0;
        border: 2.5px solid #c4b5fd;
        background: radial-gradient(circle at 35% 30%, #ede9fe, #c4b5fd 70%, #a78bfa 100%);
        box-shadow: 0 8px 22px rgba(124, 58, 237, 0.45), 0 0 0 3px rgba(196, 181, 253, 0.22);
        z-index: 9998;
        cursor: grab;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        transition: box-shadow 0.2s, transform 0.15s;
      }
      #aiGuruFloat.dragging {
        cursor: grabbing;
        transform: scale(1.08);
        transition: none;
        box-shadow: 0 12px 28px rgba(124, 58, 237, 0.65), 0 0 0 4px rgba(196, 181, 253, 0.35);
      }
      #aiGuruFloat.snapping {
        transition: left 0.22s ease, top 0.22s ease, transform 0.15s;
      }
      #aiGuruFloat svg { width: 100%; height: 100%; pointer-events: none; display: block; }
      #aiGuruFloat.hidden-on-ai { opacity: 0; pointer-events: none; transform: scale(0.75); }
      .ai-smart-card {
        margin-top: 6px; padding: 8px 10px; border-radius: 10px;
        background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(56, 189, 248, 0.25);
        font-size: 12.5px; line-height: 1.48;
      }
      .ai-smart-ans { color: #4ade80; font-weight: 700; display: block; margin-top: 3px; }
      .ai-typo-hint { color: #fbbf24; font-size: 11.5px; display: block; margin-bottom: 5px; }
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

  /* ---------- SMART FUZZY SYLLABUS AI ENGINE ---------- */
  var KNOWLEDGE = [
    {
      title: "हड़प्पा सभ्यता (सिंधु घाटी सभ्यता)",
      keys: ["harappa", "hadappa", "harrapa", "hadpa", "sindhu", "indus", "mohenjodaro", "mohanjodaro", "हड़प्पा", "हडप्पा", "सिंधु", "मोहनजोदड़ो", "मंके", "ईंटें"],
      answer: "हड़प्पा सभ्यता लगभग 2600–1900 ई.पू. की एक नगरीय सभ्यता थी। इसकी खोज 1921 में दयाराम साहनी ने और मोहनजोदड़ो की खोज 1922 में राखालदास बनर्जी ने की। इसके प्रमुख स्थल हड़प्पा, मोहनजोदड़ो, लोथल (बंदरगाह), कालीबंगा (जुते खेत) और धौलावीरा हैं।"
    },
    {
      title: "मौर्य साम्राज्य और अशोक",
      keys: ["maurya", "morya", "ashok", "ashoka", "chanakya", "kautilya", "arthashastra", "मौर्य", "अशोक", "चाणक्य", "कौटिल्य", "अर्थशास्त्र", "चंद्रगुप्त", "पाटलिपुत्र"],
      answer: "मौर्य साम्राज्य की स्थापना 321 ई.पू. में चंद्रगुप्त मौर्य ने चाणक्य (कौटिल्य) की सहायता से की। सम्राट अशोक (268–232 ई.पू.) सबसे प्रसिद्ध शासक थे — कलिंग युद्ध (261 ई.पू.) के बाद उन्होंने 'धम्म' का प्रचार किया। जेम्स प्रिंसेप ने 1837 में ब्राह्मी व खरोष्ठी लिपि पढ़ी।"
    },
    {
      title: "महाभारत (बंधुत्व, जाति तथा वर्ग)",
      keys: ["mahabharat", "mahabharata", "mahabhrt", "kuru", "pandav", "kaurav", "vedvyas", "महाभारत", "कौरव", "पांडव", "वेदव्यास", "बंधुत्व", "मनुस्मृति"],
      answer: "महाभारत की रचना महर्षि वेदव्यास ने संस्कृत में की। इसमें कौरवों और पांडवों के बीच सत्ता का संघर्ष, वर्ण-व्यवस्था, पितृवंशिकता, गोत्र और विवाह के नियमों का वर्णन है। इसका समालोचनात्मक संस्करण वी.एस. सुकथांकर के नेतृत्व में तैयार हुआ।"
    },
    {
      title: "बौद्ध एवं जैन धर्म",
      keys: ["buddha", "buddhism", "baudh", "jain", "jainism", "mahavir", "sanchi", "stupa", "बौद्ध", "गौतम", "बुद्ध", "जैन", "महावीर", "सांची", "स्तूप"],
      answer: "गौतम बुद्ध (बौद्ध धर्म) का जन्म लुंबिनी में और महावीर स्वामी (जैन धर्म) का जन्म कुंडग्राम (वैशाली) में हुआ। सांची का स्तूप (मध्य प्रदेश) बौद्ध स्थापत्य का सबसे प्रमुख उदाहरण है। बौद्ध ग्रंथ 'त्रिपिटक' (सुत्त, विनय, अभिधम्म) कहलाते हैं।"
    },
    {
      title: "मुगल साम्राज्य और अकबर",
      keys: ["mughal", "mugal", "akbar", "babur", "babar", "humayun", "shahjahan", "aurangzeb", "मुगल", "अकबर", "बाबर", "हुमायूं", "शाहजहां", "औरंगजेब", "आइन-ए-अकबरी"],
      answer: "मुगल साम्राज्य की नींव 1526 में पानीपत के प्रथम युद्ध के बाद बाबर ने रखी। अकबर के समय अबुल फ़ज़ल ने 'अकबरनामा' और 'आइन-ए-अकबरी' की रचना की। अकबर ने सुलह-ए-कुल की नीति और दीन-ए-इलाही चलाया।"
    },
    {
      title: "1857 का विद्रोह",
      keys: ["1857", "revolt", "vidroh", "mangal", "jhansi", "lakshmibai", "kunwar", "विद्रोह", "क्रांति", "मंगल पांडे", "लक्ष्मीबाई", "कुंवर सिंह"],
      answer: "1857 का विद्रोह 10 मई 1857 को मेरठ से शुरू हुआ। इसका तात्कालिक कारण चर्बी वाले कारतूस थे। बिहार से बाबू वीर कुंवर सिंह, झाँसी से रानी लक्ष्मीबाई और कानपुर से नाना साहेब ने नेतृत्व किया।"
    },
    {
      title: "महात्मा गांधी और राष्ट्रीय आंदोलन",
      keys: ["gandhi", "gandhy", "mahatma", "champaran", "asahyog", "dandi", "bharat chhodo", "गांधी", "चंपारण", "असहयोग", "दांडी", "भारत छोड़ो", "सविनय"],
      answer: "महात्मा गांधी 1915 में दक्षिण अफ्रीका से लौटे। बिहार में 1917 का चंपारण सत्याग्रह उनका पहला सफल आंदोलन था। इसके बाद असहयोग आंदोलन (1920), दांडी यात्रा/सविनय अवज्ञा (1930) और भारत छोड़ो आंदोलन (1942) प्रमुख हैं।"
    },
    {
      title: "भारतीय संविधान (Political Science)",
      keys: ["samvidhan", "samvidan", "constitution", "ambedkar", "rajendra", "prastavana", "maulik adhikar", "संविधान", "अंबेडकर", "राजेंद्र प्रसाद", "प्रस्तावना", "मौलिक अधिकार"],
      answer: "भारतीय संविधान सभा के स्थायी अध्यक्ष डॉ. राजेंद्र प्रसाद और प्रारूप समिति के अध्यक्ष डॉ. भीमराव अंबेडकर थे। संविधान 26 नवंबर 1949 को अंगीकृत हुआ और 26 जनवरी 1950 को लागू हुआ। इसे बनने में 2 वर्ष 11 महीने 18 दिन लगे।"
    },
    {
      title: "शीत युद्ध और संयुक्त राष्ट्र (UNO)",
      keys: ["sheet yudh", "cold war", "uno", "un", "nato", "soviet", "ussr", "usa", "शीत युद्ध", "संयुक्त राष्ट्र", "नाटो", "सोवियत", "अमेरिका"],
      answer: "शीत युद्ध (1945–1991) अमेरिका (पूँजीवादी) और सोवियत संघ (समाजवादी) के बीच वैचारिक व कूटनीतिक तनाव था। 1945 में शांति के लिए संयुक्त राष्ट्र संघ (UNO) की स्थापना हुई। भारत ने गुटनिरपेक्ष आंदोलन (NAM) की नीति अपनाई।"
    },
    {
      title: "जनसंख्या और मानव भूगोल (Geography)",
      keys: ["jansankhya", "jankhya", "population", "geography", "bhugol", "human", "manav", "migration", "pravas", "जनसंख्या", "भूगोल", "मानव", "प्रवास", "कृषि", "kheti", "krishi", "agriculture"],
      answer: "मानव भूगोल मानव और प्रकृति के पारस्परिक संबंधों का अध्ययन है। विश्व की सर्वाधिक जनसंख्या एशिया में है। कृषि प्राथमिक क्रिया है, उद्योग द्वितीयक क्रिया और सेवाएँ/व्यापार तृतीयक क्रियाएँ कहलाती हैं।"
    },
    {
      title: "हिंदी गद्य एवं पद्य (Class 12 Bihar Board)",
      keys: ["hindi", "balkrishna", "guleri", "jayprakash", "dinkar", "agyeya", "bhagat singh", "premchand", "kabir", "surdas", "tulsidas", "बालकृष्ण", "गुलेरी", "उसने कहा था", "जयप्रकाश", "दिनकर", "भगत सिंह", "प्रेमचंद", "सूरदास", "तुलसीदास"],
      answer: "प्रमुख पाठ व लेखक: 'बातचीत' — बालकृष्ण भट्ट, 'उसने कहा था' — चंद्रधर शर्मा गुलेरी, 'संपूर्ण क्रांति' — जयप्रकाश नारायण, 'अर्धनारीश्वर' — रामधारी सिंह दिनकर, 'रोज़' — अज्ञेय, 'एक लेख और एक पत्र' — भगत सिंह, 'ओ सदानीरा' — जगदीशचंद्र माथुर।"
    }
  ];

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var row = [];
    for (var i = 0; i <= b.length; i++) row[i] = i;
    for (var r = 1; r <= a.length; r++) {
      var prev = row[0];
      row[0] = r;
      for (var c = 1; c <= b.length; c++) {
        var tmp = row[c];
        row[c] = a[r - 1] === b[c - 1]
          ? prev
          : Math.min(prev, row[c], row[c - 1]) + 1;
        prev = tmp;
      }
    }
    return row[b.length];
  }

  function tokenize(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[?!.,;:()[\]{}"'\/\\—–-]+/g, " ")
      .split(/\s+/)
      .filter(function (w) { return w.length >= 2; });
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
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
    var best = null;
    var bestScore = 0;
    var typoUsed = false;

    KNOWLEDGE.forEach(function (topic) {
      var score = 0;
      var exact = false;
      topic.keys.forEach(function (k) {
        if (qLower.indexOf(k) !== -1) {
          score += 4;
          exact = true;
        } else {
          qWords.forEach(function (qw) {
            var s = fuzzyWordScore(qw, k);
            if (s > 0) {
              score += s;
              if (s < 3) typoUsed = true;
            }
          });
        }
      });
      if (score > bestScore) {
        bestScore = score;
        best = topic;
        best._typo = !exact && typoUsed;
      }
    });
    return bestScore >= 2 ? best : null;
  }

  function searchSyllabusMcqs(rawQuery, extraKeywords) {
    if (typeof allQuestions === "undefined") return [];
    var qWords = tokenize(rawQuery + " " + (extraKeywords || ""));
    var stop = { "kya": 1, "hai": 1, "hain": 1, "ka": 1, "ki": 1, "ke": 1, "ko": 1, "me": 1, "mein": 1, "se": 1, "aur": 1, "what": 1, "is": 1, "the": 1, "in": 1, "of": 1, "who": 1, "when": 1, "where": 1, "batao": 1, "bataiye": 1, "matlab": 1, "about": 1, "kaise": 1, "kyun": 1 };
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
            if (hay.indexOf(w) !== -1) {
              score += 3;
            } else {
              for (var i = 0; i < hayWords.length; i++) {
                var fs = fuzzyWordScore(w, hayWords[i]);
                if (fs >= 1.5) {
                  score += fs * 0.7;
                  break;
                }
              }
            }
          });
          if (score >= 2.1) {
            var ansIdx = parseInt(item.answer, 10) || 0;
            scored.push({
              score: score,
              sub: sub,
              ch: ch,
              q: item.q,
              ans: item.options[ansIdx] || ""
            });
          }
        });
      });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 4);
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

  window.askAiGuru = function () {
    var inp = document.getElementById("aiGuruInput");
    if (!inp) return;
    var q = inp.value.trim();
    if (!q) return;
    inp.value = "";
    appendSmartMsg("user", q);

    var topic = findBestKnowledge(q);
    var mcqs = searchSyllabusMcqs(q, topic ? topic.keys.slice(0, 3).join(" ") : "");

    var parts = [];
    if (topic) {
      if (topic._typo) {
        parts.push('<span class="ai-typo-hint">💡 शब्द थोड़ा अलग था, शायद आपका मतलब यह था: <b>' + escapeHtml(topic.title) + '</b></span>');
      }
      parts.push('<strong>📚 ' + escapeHtml(topic.title) + '</strong><br>' + escapeHtml(topic.answer));
    }

    if (mcqs.length > 0) {
      parts.push('<div style="margin-top:8px;font-weight:700;color:#38bdf8;font-size:12px;">🎯 सिलेबस से जुड़े मुख्य प्रश्न:</div>');
      mcqs.forEach(function (m, idx) {
        parts.push(
          '<div class="ai-smart-card">' +
          '<b>' + (idx + 1) + '. ' + escapeHtml(m.q) + '</b>' +
          '<span class="ai-smart-ans">✓ उत्तर: ' + escapeHtml(m.ans) + '</span>' +
          '</div>'
        );
      });
    }

    if (parts.length === 0) {
      parts.push(
        'इस सवाल का सीधा उत्तर अभी मेरे ऑफ़लाइन सिलेबस में नहीं मिला। ' +
        'आप <b>हड़प्पा</b>, <b>मौर्य / अशोक</b>, <b>महाभारत</b>, <b>बौद्ध / जैन</b>, <b>मुगल / अकबर</b>, <b>1857 विद्रोह</b>, <b>गांधीजी</b>, <b>संविधान</b>, <b>शीत युद्ध</b>, <b>जनसंख्या</b>, या <b>हिंदी लेखक</b> लिखकर पूछें — मैं तुरंत बता दूँगा!'
      );
    }

    appendSmartMsg("bot", parts.join(""));
  };

  window.askQuickGuru = function (text) {
    var inp = document.getElementById("aiGuruInput");
    if (inp) {
      inp.value = text;
      window.askAiGuru();
    }
  };

  /* ---------- DRAGGABLE AVATAR BUBBLE ---------- */
  function loadPos() {
    try {
      var p = JSON.parse(localStorage.getItem(POS_KEY));
      if (p && typeof p.left === "number" && typeof p.top === "number") return p;
    } catch (e) {}
    return null;
  }

  function savePos(left, top) {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ left: left, top: top })); } catch (e) {}
  }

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
      dragging = true; moved = false;
      startX = cx; startY = cy;
      origLeft = parseFloat(btn.style.left) || 0;
      origTop = parseFloat(btn.style.top) || 0;
      btn.classList.remove("snapping");
      btn.classList.add("dragging");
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
      dragging = false;
      btn.classList.remove("dragging");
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
        if (!dragging) return;
        e.preventDefault();
        onMove(e.clientX, e.clientY);
      });
      btn.addEventListener("pointerup", onEnd);
      btn.addEventListener("pointercancel", onEnd);
    } else {
      btn.addEventListener("touchstart", function (e) {
        var t = e.touches[0]; if (t) onStart(t.clientX, t.clientY);
      }, { passive: true });
      btn.addEventListener("touchmove", function (e) {
        if (!dragging) return;
        var t = e.touches[0]; if (t) { e.preventDefault(); onMove(t.clientX, t.clientY); }
      }, { passive: false });
      btn.addEventListener("touchend", onEnd);
      btn.addEventListener("mousedown", function (e) { onStart(e.clientX, e.clientY); });
      window.addEventListener("mousemove", function (e) { if (dragging) onMove(e.clientX, e.clientY); });
      window.addEventListener("mouseup", onEnd);
    }

    var prevHideAll = window.hideAllScreens;
    window.hideAllScreens = function () {
      if (typeof prevHideAll === "function") prevHideAll();
      setTimeout(updateVisibility, 10);
    };
    var prevSwitch = window.switchBottomTab;
    if (typeof prevSwitch === "function") {
      window.switchBottomTab = function (tab) {
        prevSwitch(tab);
        setTimeout(updateVisibility, 10);
      };
    }

    updateVisibility();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createBubble);
  } else {
    createBubble();
  }
})();
