/* Focus Board - Bottom Navigation, Direct Share & Smart AI Guru Search */
(function () {
  window.shareApp = async function () {
    var appUrl = "https://bawankumar-cyber.github.io/Focus-Board/";
    var shareText = "Class 12th Arts (Bihar Board) ke Quiz, Notes aur AI Guru ke liye Focus Board App kholein:";
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Focus Board - Class 12 Arts",
          text: shareText,
          url: appUrl
        });
        return;
      } catch (e) {}
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(appUrl);
        alert("App link copy ho gaya hai! Ab aap WhatsApp par paste karke share kar sakte hain:\n" + appUrl);
        return;
      }
    } catch (e) {}
    window.open("https://wa.me/?text=" + encodeURIComponent(shareText + " " + appUrl), "_blank");
  };

  function setActiveNav(tab) {
    var btns = {
      study: document.getElementById("navBtnStudy"),
      home: document.getElementById("navBtnHome"),
      ai: document.getElementById("navBtnAi")
    };
    Object.keys(btns).forEach(function (k) {
      if (btns[k]) btns[k].classList.toggle("active", k === tab);
    });
  }

  function showBottomNav(show) {
    var nav = document.getElementById("bottomNav");
    if (nav) nav.classList.toggle("hidden", !show);
  }

  var prevHideAll = window.hideAllScreens;
  window.hideAllScreens = function () {
    if (typeof prevHideAll === "function") prevHideAll();
    ["studyScreen", "aiGuruScreen"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
    showBottomNav(true);
  };

  var prevStartQuiz = window.startQuiz;
  window.startQuiz = async function (subject, chapter) {
    await prevStartQuiz(subject, chapter);
    showBottomNav(false);
  };

  var prevGoHome = window.goHome;
  window.goHome = function () {
    if (typeof prevGoHome === "function") prevGoHome();
    setActiveNav("home");
    showBottomNav(true);
  };

  window.switchBottomTab = function (tab) {
    hideAllScreens();
    setActiveNav(tab);
    if (tab === "study") {
      document.getElementById("studyScreen").classList.remove("hidden");
    } else if (tab === "ai") {
      document.getElementById("aiGuruScreen").classList.remove("hidden");
    } else {
      document.getElementById("homeScreen").classList.remove("hidden");
    }
  };

  window.askQuickGuru = function (text) {
    var inp = document.getElementById("aiGuruInput");
    if (inp) {
      inp.value = text;
      askAiGuru();
    }
  };

  function appendChatMsg(role, htmlOrText, isHtml) {
    var feed = document.getElementById("aiChatFeed");
    if (!feed) return null;
    var div = document.createElement("div");
    div.className = "ai-msg " + role;
    if (isHtml) {
      div.innerHTML = htmlOrText;
    } else {
      div.textContent = htmlOrText;
    }
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
    return div;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  window.askAiGuru = async function () {
    var inp = document.getElementById("aiGuruInput");
    if (!inp) return;
    var query = inp.value.trim();
    if (!query) return;
    inp.value = "";

    appendChatMsg("user", query, false);
    var thinkingEl = appendChatMsg("bot", "🔍 AI Guru aapke syllabus aur notes mein khoj raha hai...", false);

    var words = query
      .toLowerCase()
      .split(/\s+/)
      .filter(function (w) { return w.length >= 2; });
    if (words.length === 0) words = [query.toLowerCase()];

    var qMatches = [];
    if (typeof allQuestions !== "undefined") {
      Object.keys(allQuestions).forEach(function (subj) {
        var chaps = allQuestions[subj] || {};
        Object.keys(chaps).forEach(function (chap) {
          var arr = chaps[chap] || [];
          arr.forEach(function (item) {
            var hay = (item.q + " " + (item.options || []).join(" ")).toLowerCase();
            var score = 0;
            words.forEach(function (w) {
              if (hay.indexOf(w) !== -1) score++;
            });
            if (score > 0) {
              var ansIdx = parseInt(item.answer, 10);
              if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= item.options.length) ansIdx = 0;
              qMatches.push({
                score: score,
                subject: subj,
                chapter: chap,
                q: item.q,
                ans: item.options[ansIdx]
              });
            }
          });
        });
      });
    }
    qMatches.sort(function (a, b) { return b.score - a.score; });
    qMatches = qMatches.slice(0, 3);

    var nMatches = [];
    try {
      var res = await fetch(dbURL + "/notes.json");
      var notesData = await res.json();
      if (notesData) {
        Object.keys(notesData).forEach(function (subj) {
          if (subj.startsWith("_")) return;
          var chaps = notesData[subj] || {};
          Object.keys(chaps).forEach(function (chap) {
            var entries = chaps[chap] || {};
            Object.values(entries).forEach(function (note) {
              if (!note || !note.title) return;
              var hay = (note.title + " " + (note.content || "")).toLowerCase();
              var score = 0;
              words.forEach(function (w) {
                if (hay.indexOf(w) !== -1) score++;
              });
              if (score > 0) {
                nMatches.push({
                  score: score,
                  subject: subj,
                  chapter: chap,
                  title: note.title,
                  content: (note.content || "").slice(0, 180)
                });
              }
            });
          });
        });
      }
    } catch (e) {}
    nMatches.sort(function (a, b) { return b.score - a.score; });
    nMatches = nMatches.slice(0, 2);

    var replyHtml = "";
    if (qMatches.length > 0 || nMatches.length > 0) {
      replyHtml += "<strong>🤖 AI Guru:</strong> Aapke Class 12 Arts syllabus se yeh jawab mile hain:";
      qMatches.forEach(function (m) {
        replyHtml +=
          '<div class="ai-match-item">' +
          '<div class="ai-match-meta">' + escapeHtml(m.subject) + " • " + escapeHtml(m.chapter) + "</div>" +
          "<div>" + escapeHtml(m.q) + "</div>" +
          '<span class="ai-match-ans">✓ Sahi Jawab: ' + escapeHtml(m.ans) + "</span>" +
          "</div>";
      });
      nMatches.forEach(function (n) {
        replyHtml +=
          '<div class="ai-match-item">' +
          '<div class="ai-match-meta">📝 Note • ' + escapeHtml(n.subject) + " (" + escapeHtml(n.chapter) + ")</div>" +
          "<strong>" + escapeHtml(n.title) + "</strong>" +
          "<div>" + escapeHtml(n.content) + "...</div>" +
          "</div>";
      });
    } else {
      replyHtml +=
        "<strong>🤖 AI Guru:</strong> Yeh sawal abhi hamare built-in 420 sawalon ya Notes mein nahi mila. " +
        "Aap ise neeche Google par dekh sakte hain ya <b>Ask a Doubt</b> mein post kar sakte hain!";
    }

    replyHtml +=
      '<br><a class="ai-google-link" target="_blank" rel="noopener" href="https://www.google.com/search?q=' +
      encodeURIComponent("Class 12 Arts Bihar Board " + query) +
      '">🌐 Google par detail dekhein</a>';

    if (thinkingEl) {
      thinkingEl.innerHTML = replyHtml;
    } else {
      appendChatMsg("bot", replyHtml, true);
    }
    var feed = document.getElementById("aiChatFeed");
    if (feed) feed.scrollTop = feed.scrollHeight;
  };
})();
