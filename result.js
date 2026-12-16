/* Focus Board - Result Summary, Leaderboard & Solutions */
(function () {
  var quizSession = {
    startTime: 0,
    correct: 0,
    wrong: 0,
    skipped: 0,
    logs: []
  };

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    var mm = m < 10 ? "0" + m : "" + m;
    var ss = s < 10 ? "0" + s : "" + s;
    return "00:" + mm + ":" + ss;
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

  function recordCurrentLog(status, userChoiceText) {
    if (typeof activeQuestions === "undefined" || !activeQuestions[current]) return;
    if (quizSession.logs[current]) return;
    var qData = activeQuestions[current];
    var ansIdx = parseInt(qData.answer, 10);
    if (isNaN(ansIdx) || ansIdx < 0 || ansIdx >= qData.options.length) ansIdx = 0;
    quizSession.logs[current] = {
      q: qData.q,
      options: qData.options,
      correctText: qData.options[ansIdx],
      userChoice: userChoiceText || null,
      status: status
    };
  }

  var origHideAll = window.hideAllScreens;
  window.hideAllScreens = function () {
    if (typeof origHideAll === "function") origHideAll();
    var rs = document.getElementById("resultSummaryScreen");
    if (rs) rs.classList.add("hidden");
  };

  var origStartQuiz = window.startQuiz;
  window.startQuiz = async function (subject, chapter) {
    quizSession = {
      startTime: Date.now(),
      correct: 0,
      wrong: 0,
      skipped: 0,
      logs: []
    };
    await origStartQuiz(subject, chapter);
  };

  var origCheckAnswer = window.checkAnswer;
  window.checkAnswer = function (selectedBtn, selectedIndex) {
    var wasAnswered = typeof currentAnswered !== "undefined" ? currentAnswered : false;
    origCheckAnswer(selectedBtn, selectedIndex);
    if (!wasAnswered) {
      var chosenText = selectedBtn ? selectedBtn.textContent : "";
      if (selectedIndex === currentCorrectIndex) {
        quizSession.correct++;
        recordCurrentLog("correct", chosenText);
      } else {
        quizSession.wrong++;
        recordCurrentLog("wrong", chosenText);
      }
    }
  };

  var origTimeUp = window.timeUp;
  window.timeUp = function () {
    var wasAnswered = typeof currentAnswered !== "undefined" ? currentAnswered : false;
    origTimeUp();
    if (!wasAnswered) {
      quizSession.skipped++;
      recordCurrentLog("skipped", null);
    }
  };

  var origNextQuestion = window.nextQuestion;
  window.nextQuestion = function () {
    var wasAnswered = typeof currentAnswered !== "undefined" ? currentAnswered : false;
    if (!wasAnswered) {
      quizSession.skipped++;
      recordCurrentLog("skipped", null);
    }
    origNextQuestion();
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
    quizSession.logs.forEach(function (item, idx) {
      if (!item) return;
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

  window.showFinalResult = async function () {
    clearInterval(timerId);
    hideAllScreens();
    var rs = document.getElementById("resultSummaryScreen");
    if (!rs) return;
    rs.classList.remove("hidden");
    switchResultTab("summary");

    var total = activeQuestions.length || 1;
    var c = quizSession.correct;
    var w = quizSession.wrong;
    var sk = quizSession.skipped;
    var acc = Math.round((c / total) * 100);
    var comp = Math.round(((c + w) / total) * 100);
    var timeSec = Math.max(1, Math.round((Date.now() - quizSession.startTime) / 1000));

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
  };
})();
