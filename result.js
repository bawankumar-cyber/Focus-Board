/* Focus Board - Exam UI (PW Style), Result Summary, Leaderboard & Solutions */
(function () {
  var exam = {
    questions: [],
    current: 0,
    startTime: 0,
    timeLeft: 0,
    timer: null,
    submitted: false,
    logs: []
  };

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return "00:" + (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
  }

  function formatDateNow() {
    try {
      return new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
    } catch (e) {
      return "Today";
    }
  }

  function stopExamTimer() {
    if (exam.timer) {
      clearInterval(exam.timer);
      exam.timer = null;
    }
    if (typeof timerId !== "undefined" && timerId) {
      clearInterval(timerId);
    }
  }

  var origHideAll = window.hideAllScreens;
  window.hideAllScreens = function () {
    stopExamTimer();
    if (typeof origHideAll === "function") origHideAll();
    var rs = document.getElementById("resultSummaryScreen");
    if (rs) rs.classList.add("hidden");
  };

  var fbActiveQuizKey = "fb_active_quiz_v1";
  function saveActiveQuizState() {
    try {
      if (exam.submitted || !exam.questions || !exam.questions.length) return;
      var qScr = document.getElementById("quizScreen");
      if (!qScr || qScr.classList.contains("hidden")) return;
      var payload = {
        subject: typeof currentSubject !== "undefined" ? currentSubject : "",
        chapter: typeof currentChapter !== "undefined" ? currentChapter : "",
        questions: exam.questions,
        current: exam.current,
        timeLeft: exam.timeLeft,
        startTime: exam.startTime,
        savedAt: Date.now()
      };
      localStorage.setItem(fbActiveQuizKey, JSON.stringify(payload));
    } catch (e) {}
  }
  function clearActiveQuizState() {
    try { localStorage.removeItem(fbActiveQuizKey); } catch (e) {}
  }
  window.fbSaveActiveQuiz = saveActiveQuizState;
  window.fbClearActiveQuiz = clearActiveQuizState;
  window.fbResumeActiveQuiz = function () {
    try {
      var raw = localStorage.getItem(fbActiveQuizKey);
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.questions) || !data.questions.length) {
        clearActiveQuizState();
        return false;
      }
      stopExamTimer();
      currentSubject = data.subject || "";
      currentChapter = data.chapter || "";
      exam.questions = data.questions;
      exam.current = Math.min(Math.max(0, data.current || 0), exam.questions.length - 1);
      exam.timeLeft = Math.max(10, data.timeLeft || exam.questions.length * 30);
      exam.startTime = Date.now() - Math.max(0, (exam.questions.length * 30 - exam.timeLeft) * 1000);
      exam.submitted = false;
      exam.logs = [];
      hideAllScreens();
      var qScr = document.getElementById("quizScreen");
      if (qScr) qScr.classList.remove("hidden");
      var subEl = document.getElementById("examSubName");
      if (subEl) subEl.textContent = currentSubject + " • " + currentChapter;
      renderExamQuestion();
      startExamTimer();
      return true;
    } catch (e) {
      return false;
    }
  };

  window.startQuiz = async function (subject, chapter) {
    stopExamTimer();
    currentSubject = subject;
    currentChapter = chapter;
    activeQuestions = [...(allQuestions[subject][chapter] || [])];

    try {
      var path = encodeURIComponent(subject) + "/" + encodeURIComponent(chapter);
      var res = await fetch(dbURL + "/questions/" + path + ".json");
      var extra = await res.json();
      if (extra) {
        Object.values(extra).forEach(function (item) {
          if (item && item.q && Array.isArray(item.options) && item.options.length === 4) {
            activeQuestions.push(item);
          }
        });
      }
    } catch (e) {}

    shuffleArray(activeQuestions);

    exam.questions = activeQuestions.map(function (qData) {
      var ansIdx = parseInt(qData.answer, 10);
      if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= qData.options.length) ansIdx = 0;
      var correctText = qData.options[ansIdx];
      var shuffledOpts = [...qData.options];
      shuffleArray(shuffledOpts);
      var cIdx = shuffledOpts.indexOf(correctText);
      if (cIdx < 0) cIdx = 0;
      return {
        q: qData.q,
        options: shuffledOpts,
        correctIndex: cIdx,
        correctText: correctText,
        selectedIndex: null,
        marked: false,
        visited: false
      };
    });

    exam.current = 0;
    exam.startTime = Date.now();
    exam.timeLeft = exam.questions.length * 30;
    exam.submitted = false;
    exam.logs = [];

    hideAllScreens();
    document.getElementById("quizScreen").classList.remove("hidden");
    document.getElementById("examSubName").textContent = subject + " • " + chapter;

    renderExamQuestion();
    startExamTimer();
  };

  function startExamTimer() {
    var timerEl = document.getElementById("examTimer");
    if (timerEl) {
      timerEl.textContent = formatTime(exam.timeLeft);
      timerEl.style.color = "#a5b4fc";
    }
    exam.timer = setInterval(function () {
      exam.timeLeft--;
      if (timerEl) {
        timerEl.textContent = formatTime(Math.max(0, exam.timeLeft));
        if (exam.timeLeft <= 20) timerEl.style.color = "#f87171";
      }
      if (exam.timeLeft <= 0) {
        submitExamTest(true);
      }
    }, 1000);
  }

  function renderPalette() {
    var pal = document.getElementById("examPalette");
    if (!pal) return;
    pal.innerHTML = "";
    exam.questions.forEach(function (item, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = idx + 1;
      var cls = "pal-btn";
      if (idx === exam.current) cls += " pal-current";
      if (item.selectedIndex !== null && item.marked) {
        cls += " pal-ans-mark";
      } else if (item.selectedIndex !== null) {
        cls += " pal-answered";
      } else if (item.marked) {
        cls += " pal-marked";
      } else if (item.visited) {
        cls += " pal-skipped";
      }
      btn.className = cls;
      btn.onclick = function () {
        exam.current = idx;
        renderExamQuestion();
      };
      pal.appendChild(btn);
    });
  }

  function renderExamQuestion() {
    var qItem = exam.questions[exam.current];
    if (!qItem) return;
    qItem.visited = true;

    renderPalette();

    document.getElementById("examQBadge").textContent = exam.current + 1;
    document.getElementById("examQText").textContent = qItem.q;

    var markCb = document.getElementById("markReviewCb");
    if (markCb) {
      markCb.checked = !!qItem.marked;
    }

    var optBox = document.getElementById("examOptions");
    optBox.innerHTML = "";
    qItem.options.forEach(function (optText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      var isSelected = qItem.selectedIndex === idx;
      btn.className = "exam-opt-card" + (isSelected ? " selected" : "");
      btn.innerHTML =
        '<span class="exam-opt-num">' + (idx + 1) + '</span>' +
        '<span class="exam-opt-sep">|</span>' +
        '<span class="exam-opt-txt"></span>' +
        '<span class="exam-radio"></span>';
      btn.querySelector(".exam-opt-txt").textContent = optText;
      btn.onclick = function () {
        qItem.selectedIndex = qItem.selectedIndex === idx ? null : idx;
        renderExamQuestion();
      };
      optBox.appendChild(btn);
    });

    var prevBtn = document.getElementById("examPrevBtn");
    if (prevBtn) {
      prevBtn.disabled = exam.current === 0;
    }
    var nextBtn = document.getElementById("examSaveNextBtn");
    if (nextBtn) {
      nextBtn.textContent = exam.current === exam.questions.length - 1 ? "Save & Submit" : "Save & Next";
    }
    saveActiveQuizState();
  }

  window.toggleMarkReview = function () {
    var qItem = exam.questions[exam.current];
    if (!qItem) return;
    var markCb = document.getElementById("markReviewCb");
    qItem.marked = markCb ? markCb.checked : !qItem.marked;
    renderPalette();
  };

  window.prevExamQuestion = function () {
    if (exam.current > 0) {
      exam.current--;
      renderExamQuestion();
    }
  };

  window.saveAndNextQuestion = function () {
    if (exam.current < exam.questions.length - 1) {
      exam.current++;
      renderExamQuestion();
    } else {
      submitExamTest(false);
    }
  };

  window.submitExamTest = async function (auto) {
    if (exam.submitted) return;
    if (!auto) {
      var unanswered = exam.questions.filter(function (q) { return q.selectedIndex === null; }).length;
      if (unanswered > 0) {
        var ok = confirm("Abhi " + unanswered + " sawal chhute hue hain. Kya aap test Submit karna chahte hain?");
        if (!ok) return;
      }
    }
    exam.submitted = true;
    stopExamTimer();
    clearActiveQuizState();

    var correct = 0;
    var wrong = 0;
    var skipped = 0;
    exam.logs = [];

    exam.questions.forEach(function (qItem) {
      if (qItem.selectedIndex === null) {
        skipped++;
        exam.logs.push({
          q: qItem.q,
          correctText: qItem.correctText,
          userChoice: null,
          status: "skipped"
        });
      } else if (qItem.selectedIndex === qItem.correctIndex) {
        correct++;
        exam.logs.push({
          q: qItem.q,
          correctText: qItem.correctText,
          userChoice: qItem.options[qItem.selectedIndex],
          status: "correct"
        });
      } else {
        wrong++;
        exam.logs.push({
          q: qItem.q,
          correctText: qItem.correctText,
          userChoice: qItem.options[qItem.selectedIndex],
          status: "wrong"
        });
      }
    });

    if (typeof getStats === "function" && typeof saveStats === "function") {
      var s = getStats();
      s.correct += correct;
      s.wrong += wrong;
      s.skipped += skipped;
      saveStats(s);
    }

    await showExamSummary(correct, wrong, skipped);
  };

  window.restartQuiz = function () {
    startQuiz(currentSubject, currentChapter);
  };

  window.switchResultTab = function (tab) {
    var sumTab = document.getElementById("resTabSummary");
    var lbTab = document.getElementById("resTabLeaderboard");
    var solTab = document.getElementById("resTabSolutions");
    var sumPane = document.getElementById("resSummaryPane");
    var lbPane = document.getElementById("resLeaderboardPane");
    var solPane = document.getElementById("resSolutionsPane");

    [sumTab, lbTab, solTab].forEach(function (el) {
      if (el) el.classList.remove("active");
    });
    [sumPane, lbPane, solPane].forEach(function (el) {
      if (el) el.classList.add("hidden");
    });

    if (tab === "leaderboard") {
      if (lbTab) lbTab.classList.add("active");
      if (lbPane) lbPane.classList.remove("hidden");
    } else if (tab === "solutions") {
      if (solTab) solTab.classList.add("active");
      if (solPane) solPane.classList.remove("hidden");
    } else {
      if (sumTab) sumTab.classList.add("active");
      if (sumPane) sumPane.classList.remove("hidden");
    }
  };

  function renderSolutions() {
    var box = document.getElementById("resSolutionsList");
    if (!box) return;
    box.innerHTML = "";
    exam.logs.forEach(function (item, idx) {
      var card = document.createElement("div");
      card.className = "sol-card";
      var badgeClass = item.status === "correct" ? "sol-ok" : (item.status === "wrong" ? "sol-bad" : "sol-skip");
      var badgeText = item.status === "correct" ? "Sahi (+1)" : (item.status === "wrong" ? "Galat" : "Skipped");

      var html = '<div class="sol-head"><span class="sol-qnum">Q' + (idx + 1) + '</span><span class="sol-badge ' + badgeClass + '">' + badgeText + '</span></div>';
      html += '<p class="sol-qtext"></p>';
      html += '<div class="sol-ans-row"><span class="sol-right">✓ Sahi Jawab: <strong class="sol-c"></strong></span>';
      if (item.status === "wrong" && item.userChoice) {
        html += '<span class="sol-yours">✗ Aapka Jawab: <strong class="sol-u"></strong></span>';
      }
      html += '</div>';
      card.innerHTML = html;
      card.querySelector(".sol-qtext").textContent = item.q;
      card.querySelector(".sol-c").textContent = item.correctText;
      var uEl = card.querySelector(".sol-u");
      if (uEl) uEl.textContent = item.userChoice;
      box.appendChild(card);
    });
  }

  async function showExamSummary(c, w, sk) {
    hideAllScreens();
    var rs = document.getElementById("resultSummaryScreen");
    if (!rs) return;
    rs.classList.remove("hidden");
    switchResultTab("summary");

    var total = exam.questions.length || 1;
    var acc = Math.round((c / total) * 100);
    var comp = Math.round(((c + w) / total) * 100);
    var timeSec = Math.max(1, Math.round((Date.now() - exam.startTime) / 1000));

    document.getElementById("resTestTitle").textContent = currentChapter + " (" + currentSubject + ")";
    document.getElementById("resTestMeta").textContent = total + " Questions • Attempted On: " + formatDateNow();
    document.getElementById("resScoreVal").textContent = c + "/" + total;
    document.getElementById("resRankVal").textContent = "...";

    document.getElementById("progCorrectVal").textContent = c + "/" + total;
    document.getElementById("progCorrectSub").textContent = "+" + c + " Marks";
    document.getElementById("progCorrectBar").style.width = Math.round((c / total) * 100) + "%";

    document.getElementById("progWrongVal").textContent = w + "/" + total;
    document.getElementById("progWrongBar").style.width = Math.round((w / total) * 100) + "%";

    document.getElementById("progSkipVal").textContent = sk + "/" + total;
    document.getElementById("progSkipBar").style.width = Math.round((sk / total) * 100) + "%";

    document.getElementById("progAccVal").textContent = acc + "%";
    document.getElementById("progAccBar").style.width = acc + "%";

    document.getElementById("progCompVal").textContent = comp + "%";
    document.getElementById("progCompBar").style.width = comp + "%";

    document.getElementById("progTimeVal").textContent = formatTime(timeSec);

    document.getElementById("cmpYouScore").textContent = c;
    document.getElementById("cmpYouCorrect").textContent = c;
    document.getElementById("cmpYouWrong").textContent = w;
    document.getElementById("cmpYouSkip").textContent = sk;
    document.getElementById("cmpYouAcc").textContent = acc + "%";

    renderSolutions();

    var prof = { name: "Guest Student", cls: "12th Arts" };
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile"));
      if (saved && saved.name) prof = saved;
    } catch (e) {}

    var path = encodeURIComponent(currentSubject) + "/" + encodeURIComponent(currentChapter);
    var entry = {
      name: prof.name || "Guest Student",
      cls: prof.cls || "12th Arts",
      score: c,
      correct: c,
      wrong: w,
      skipped: sk,
      total: total,
      accuracy: acc,
      timeSec: timeSec,
      ts: Date.now()
    };

    try {
      await fetch(dbURL + "/leaderboard/" + path + ".json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
    } catch (e) {}

    try {
      var res = await fetch(dbURL + "/leaderboard/" + path + ".json");
      var data = await res.json();
      var list = data ? Object.values(data) : [entry];
      list.sort(function (a, b) {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        return (a.timeSec || 999) - (b.timeSec || 999);
      });

      var myRank = list.findIndex(function (x) {
        return x.ts === entry.ts && x.name === entry.name;
      });
      if (myRank === -1) myRank = 0;
      document.getElementById("resRankVal").textContent = "#" + (myRank + 1);

      var topper = list[0] || entry;
      document.getElementById("cmpTopScore").textContent = topper.score || 0;
      document.getElementById("cmpTopCorrect").textContent = topper.correct || 0;
      document.getElementById("cmpTopWrong").textContent = topper.wrong || 0;
      document.getElementById("cmpTopSkip").textContent = topper.skipped || 0;
      document.getElementById("cmpTopAcc").textContent = (topper.accuracy || 0) + "%";

      var sumS = 0, sumC = 0, sumW = 0, sumSk = 0, sumA = 0;
      list.forEach(function (item) {
        sumS += item.score || 0;
        sumC += item.correct || 0;
        sumW += item.wrong || 0;
        sumSk += item.skipped || 0;
        sumA += item.accuracy || 0;
      });
      var n = list.length || 1;
      document.getElementById("cmpAvgScore").textContent = (sumS / n).toFixed(1);
      document.getElementById("cmpAvgCorrect").textContent = Math.round(sumC / n);
      document.getElementById("cmpAvgWrong").textContent = Math.round(sumW / n);
      document.getElementById("cmpAvgSkip").textContent = Math.round(sumSk / n);
      document.getElementById("cmpAvgAcc").textContent = Math.round(sumA / n) + "%";

      var lbList = document.getElementById("resLeaderboardList");
      lbList.innerHTML = "";
      list.slice(0, 25).forEach(function (item, idx) {
        var row = document.createElement("div");
        row.className = "lb-row" + (item.ts === entry.ts ? " lb-me" : "");
        var medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : "#" + (idx + 1)));
        row.innerHTML =
          '<span class="lb-rank">' + medal + '</span>' +
          '<div class="lb-user"><strong class="lb-name"></strong><small class="lb-time"></small></div>' +
          '<span class="lb-score"></span>';
        row.querySelector(".lb-name").textContent = item.name || "Student";
        row.querySelector(".lb-time").textContent = formatTime(item.timeSec || 0);
        row.querySelector(".lb-score").textContent = (item.score || 0) + "/" + (item.total || total);
        lbList.appendChild(row);
      });
    } catch (e) {
      document.getElementById("resRankVal").textContent = "#1";
    }
  }
})();

/* Auto-save active quiz when pressing Home / Overview / switching apps */
document.addEventListener("visibilitychange", function () { if (document.hidden) { try { if (window.fbSaveActiveQuiz) window.fbSaveActiveQuiz(); } catch (e) {} } });
window.addEventListener("pagehide", function () { try { if (window.fbSaveActiveQuiz) window.fbSaveActiveQuiz(); } catch (e) {} });
