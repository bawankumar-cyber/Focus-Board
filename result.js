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
        visited: false,
        explanation: qData.explanation || qData.solution || qData.desc || ""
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

  function ensurePaletteStyle() {
    if (document.getElementById("fbPalettePinScrollCss")) return;
    var st = document.createElement("style");
    st.id = "fbPalettePinScrollCss";
    st.textContent = [
      "#examPalette { position: relative; overflow-x: auto !important; -webkit-overflow-scrolling: touch; scrollbar-width: none; }",
      "#examPalette::-webkit-scrollbar { display: none; }",
      "#examPalette .pal-btn { flex-shrink: 0; transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease; }",
      "#examPalette .pal-btn.pal-current { border: 2px solid #ef4444 !important; box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.32), 0 0 10px rgba(239, 68, 68, 0.4) !important; transform: scale(1.04); }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function renderPalette() {
    ensurePaletteStyle();
    var pal = document.getElementById("examPalette");
    if (!pal) return;

    var qLen = exam.questions.length;
    var needsRebuild = pal.children.length !== qLen || pal.dataset.qCount !== String(qLen);

    if (needsRebuild) {
      pal.innerHTML = "";
      pal.dataset.qCount = String(qLen);
      for (var i = 0; i < qLen; i++) {
        (function (idx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = idx + 1;
          btn.onclick = function () {
            exam.current = idx;
            renderExamQuestion();
          };
          pal.appendChild(btn);
        })(i);
      }
    }

    var currentBtn = null;
    exam.questions.forEach(function (item, idx) {
      var btn = pal.children[idx];
      if (!btn) return;
      var cls = "pal-btn";
      if (idx === exam.current) {
        cls += " pal-current";
        currentBtn = btn;
      }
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
    });

    if (currentBtn) {
      // Pin current active question at leftmost slot (slot #1) from Q1 onward;
      // once the last question hits the right edge, clamping stops scrolling so the red box moves right to the end.
      requestAnimationFrame(function () {
        var palPadLeft = 2;
        var rawLeft = currentBtn.offsetLeft - palPadLeft;
        var maxScroll = Math.max(0, pal.scrollWidth - pal.clientWidth);
        var targetScroll = Math.min(maxScroll, Math.max(0, rawLeft));
        try {
          pal.scrollTo({ left: targetScroll, behavior: "smooth" });
        } catch (e) {
          pal.scrollLeft = targetScroll;
        }
      });
    }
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

    exam.questions.forEach(function (qItem, qIdx) {
      var base = {
        qNum: qIdx + 1,
        q: qItem.q,
        options: qItem.options || [],
        correctIndex: qItem.correctIndex,
        correctText: qItem.correctText,
        selectedIndex: qItem.selectedIndex,
        marked: !!qItem.marked,
        explanation: qItem.explanation || ""
      };
      if (qItem.selectedIndex === null) {
        skipped++;
        base.userChoice = null;
        base.status = "skipped";
        exam.logs.push(base);
      } else if (qItem.selectedIndex === qItem.correctIndex) {
        correct++;
        base.userChoice = qItem.options[qItem.selectedIndex];
        base.status = "correct";
        exam.logs.push(base);
      } else {
        wrong++;
        base.userChoice = qItem.options[qItem.selectedIndex];
        base.status = "wrong";
        exam.logs.push(base);
      }
    });

    if (typeof getStats === "function" && typeof saveStats === "function") {
      var s = getStats();
      s.correct += correct;
      s.wrong += wrong;
      s.skipped += skipped;
      saveStats(s);
    }

    // Sync solved & accuracy straight to Firebase student_ids (for Student Profile & QR)
    try {
      var _prof = JSON.parse(localStorage.getItem("studentProfile") || "{}");
      var _clsCode = String(_prof.cls || "").indexOf("10") !== -1 ? "10" : "12A";
      var _fbId = (localStorage.getItem("fb_account_fbid_v1") || "").trim().toUpperCase();
      if (!_fbId || _fbId.indexOf("FB-") !== 0) {
        var _sc = (localStorage.getItem("fb_permanent_id_v1") || "").trim();
        if (/^\d{6}$/.test(_sc)) {
          _fbId = "FB-" + _clsCode + "-" + _sc.slice(0, 3) + "-" + _sc.slice(3);
        }
      }
      if (_fbId) {
        var _sNow = getStats();
        var _cNow = Number(_sNow.correct) || 0;
        var _wNow = Number(_sNow.wrong) || 0;
        var _skNow = Number(_sNow.skipped) || 0;
        var _svNow = _cNow + _wNow;
        var _totNow = _svNow + _skNow;
        var _accNow = _totNow > 0 ? Math.round((_cNow / _totNow) * 100) : 0;

        fetch(dbURL + "/student_ids/" + encodeURIComponent(_fbId) + ".json", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            solved: _svNow,
            correct: _cNow,
            wrong: _wNow,
            skipped: _skNow,
            acc: _accNow,
            updatedAt: Date.now()
          })
        }).catch(function () {});
      }
    } catch (e) {}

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

  var solFilter = "all";
  var solActivePos = 0;

  function injectSolutionStyles() {
    if (document.getElementById("fbPwSolStyles")) return;
    var css = [
      ".fb-sol-tabs { display:grid; grid-template-columns:repeat(5,1fr); gap:4px; background:#0f172a; border:1px solid rgba(148,163,184,0.2); border-radius:14px; padding:6px 4px; margin-bottom:12px; }",
      "body.light-mode .fb-sol-tabs { background:#ffffff; border-color:#e2e8f0; }",
      ".fb-sol-tab { border:none; background:transparent; color:#cbd5e1; padding:6px 2px 8px; border-radius:10px; display:flex; flex-direction:column; align-items:center; gap:5px; font-size:11px; font-weight:700; cursor:pointer; position:relative; }",
      "body.light-mode .fb-sol-tab { color:#475569; }",
      ".fb-sol-tab.active { color:#f8fafc; }",
      "body.light-mode .fb-sol-tab.active { color:#0f172a; }",
      ".fb-sol-tab.active::after { content:''; position:absolute; left:14%; right:14%; bottom:1px; height:3px; border-radius:99px; background:#6366f1; }",
      ".fb-sol-pill { min-width:26px; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:800; color:#fff; line-height:1.25; }",
      ".fb-sol-pill.all { background:#1e293b; border:1px solid rgba(148,163,184,0.35); }",
      "body.light-mode .fb-sol-pill.all { background:#0f172a; border:none; }",
      ".fb-sol-pill.correct { background:#15803d; }",
      ".fb-sol-pill.wrong { background:#dc2626; }",
      ".fb-sol-pill.skipped { background:#64748b; }",
      ".fb-sol-pill.review { background:#312e81; }",

      ".fb-sol-palette { display:flex; gap:8px; overflow-x:auto; padding:2px 2px 10px; margin-bottom:10px; -webkit-overflow-scrolling:touch; scrollbar-width:none; }",
      ".fb-sol-palette::-webkit-scrollbar { display:none; }",
      ".fb-sol-pbtn { min-width:44px; height:44px; border-radius:10px; border:1.5px solid #334155; background:#0f172a; color:#f8fafc; font-size:14px; font-weight:800; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; cursor:pointer; flex-shrink:0; }",
      "body.light-mode .fb-sol-pbtn { background:#ffffff; color:#0f172a; }",
      ".fb-sol-pbtn.correct { border-color:#22c55e; background:rgba(34,197,94,0.14); }",
      ".fb-sol-pbtn.wrong { border-color:#ef4444; background:rgba(239,68,68,0.14); }",
      ".fb-sol-pbtn.skipped { border-color:#64748b; background:rgba(100,116,139,0.16); }",
      ".fb-sol-pbtn.active { box-shadow:0 0 0 2px #818cf8; transform:scale(1.04); }",
      ".fb-sol-pdot { width:6px; height:6px; border-radius:50%; }",
      ".fb-sol-pdot.correct { background:#22c55e; }",
      ".fb-sol-pdot.wrong { background:#ef4444; }",
      ".fb-sol-pdot.skipped { background:#94a3b8; }",

      ".fb-sol-card { background:#111a2e; border:1px solid rgba(148,163,184,0.2); border-radius:16px; padding:14px; margin-bottom:12px; }",
      "body.light-mode .fb-sol-card { background:#ffffff; border-color:#e2e8f0; box-shadow:0 2px 10px rgba(15,23,42,0.04); }",
      ".fb-sol-meta-row { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; }",
      ".fb-sol-qbadge { width:34px; height:34px; border-radius:9px; background:#312e81; color:#fff; font-size:14px; font-weight:800; display:inline-flex; align-items:center; justify-content:center; }",
      ".fb-sol-chip { font-size:11px; font-weight:700; padding:5px 10px; border-radius:999px; background:rgba(148,163,184,0.15); color:#e2e8f0; border:1px solid rgba(148,163,184,0.22); }",
      "body.light-mode .fb-sol-chip { background:#f8fafc; color:#334155; border-color:#e2e8f0; }",
      ".fb-sol-qtext { font-size:15px; font-weight:700; line-height:1.5; margin:8px 0 14px; color:#f8fafc; }",
      "body.light-mode .fb-sol-qtext { color:#0f172a; }",

      ".fb-sol-status-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px; }",
      ".fb-sol-sbox { border-radius:12px; padding:9px 12px; background:#0f172a; border:1px solid rgba(148,163,184,0.2); display:flex; align-items:center; justify-content:space-between; font-size:12px; font-weight:700; }",
      "body.light-mode .fb-sol-sbox { background:#f8fafc; border-color:#e2e8f0; }",
      ".fb-sol-sbox .ok { color:#4ade80; }",
      ".fb-sol-sbox .bad { color:#f87171; }",
      ".fb-sol-sbox .skip { color:#94a3b8; }",
      "body.light-mode .fb-sol-sbox .ok { color:#15803d; }",
      "body.light-mode .fb-sol-sbox .bad { color:#dc2626; }",
      ".fb-sol-cans { border-radius:12px; padding:9px 12px; text-align:center; background:#0f172a; border:1px solid rgba(148,163,184,0.2); font-size:12px; font-weight:700; margin-bottom:14px; }",
      "body.light-mode .fb-sol-cans { background:#f8fafc; border-color:#e2e8f0; }",

      ".fb-sol-opt { display:flex; align-items:center; gap:10px; padding:12px; border-radius:12px; border:1.5px solid rgba(148,163,184,0.22); background:#0f172a; margin-bottom:8px; font-size:14px; font-weight:600; }",
      "body.light-mode .fb-sol-opt { background:#ffffff; border-color:#e2e8f0; color:#0f172a; }",
      ".fb-sol-opt.is-right { border-color:#22c55e; background:rgba(34,197,94,0.16); }",
      ".fb-sol-opt.is-wrong { border-color:#ef4444; background:rgba(239,68,68,0.16); }",
      ".fb-sol-opt-num { font-weight:800; min-width:16px; text-align:center; }",
      ".fb-sol-opt-sep { opacity:0.35; }",
      ".fb-sol-opt-txt { flex:1; line-height:1.4; }",
      ".fb-sol-radio { width:20px; height:20px; border-radius:50%; flex-shrink:0; display:inline-flex; align-items:center; justify-content:center; }",
      ".fb-sol-radio.right { border:2px solid #22c55e; }",
      ".fb-sol-radio.right::after { content:''; width:10px; height:10px; border-radius:50%; background:#22c55e; }",
      ".fb-sol-radio.wrong { border:2px solid #ef4444; }",
      ".fb-sol-radio.wrong::after { content:''; width:10px; height:10px; border-radius:50%; background:#ef4444; }",

      ".fb-sol-expl { margin-top:12px; padding-top:12px; border-top:1px solid rgba(148,163,184,0.2); }",
      ".fb-sol-expl-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px; }",
      ".fb-sol-expl h4 { margin:0; font-size:15px; font-weight:800; }",
      ".fb-guru-sol-btn { border:1.5px solid rgba(129,140,248,0.65); background:rgba(79,70,229,0.16); color:#c7d2fe; border-radius:10px; padding:7px 12px; font-size:12px; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer; white-space:nowrap; }",
      "body.light-mode .fb-guru-sol-btn { background:#ffffff; border-color:#818cf8; color:#4f46e5; }",
      ".fb-guru-sol-btn:active { transform:scale(0.95); }",
      ".fb-sol-expl p { margin:0; font-size:13px; line-height:1.6; color:#cbd5e1; }",
      "body.light-mode .fb-sol-expl p { color:#334155; }",

      ".fb-sol-empty { text-align:center; padding:42px 16px; background:#111a2e; border:1px solid rgba(148,163,184,0.18); border-radius:16px; }",
      "body.light-mode .fb-sol-empty { background:#ffffff; border-color:#e2e8f0; }",
      ".fb-sol-empty h3 { margin:0 0 6px; font-size:17px; font-weight:800; }",
      ".fb-sol-empty p { margin:0; font-size:13px; color:#94a3b8; }",

      ".fb-sol-nav { display:flex; gap:10px; margin-top:12px; }",
      ".fb-sol-nav button { flex:1; padding:12px; border-radius:12px; font-size:14px; font-weight:800; cursor:pointer; }",
      ".fb-sol-prev { border:1px solid rgba(148,163,184,0.35); background:#1e293b; color:#f8fafc; }",
      "body.light-mode .fb-sol-prev { background:#f1f5f9; border-color:#cbd5e1; color:#4f46e5; }",
      ".fb-sol-next { border:none; background:linear-gradient(135deg,#6366f1,#4f46e5); color:#ffffff; }",
      ".fb-sol-nav button:disabled { opacity:0.4; cursor:not-allowed; }"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "fbPwSolStyles";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderSolutions(resetFilter) {
    injectSolutionStyles();
    var box = document.getElementById("resSolutionsList");
    if (!box) return;
    if (resetFilter === true) {
      solFilter = "all";
      solActivePos = 0;
    }

    var all = exam.logs || [];
    var cntCorrect = 0, cntWrong = 0, cntSkip = 0, cntReview = 0;
    all.forEach(function (item) {
      if (item.status === "correct") cntCorrect++;
      else if (item.status === "wrong") cntWrong++;
      else cntSkip++;
      if (item.marked) cntReview++;
    });

    var filtered = all.filter(function (item) {
      if (solFilter === "correct") return item.status === "correct";
      if (solFilter === "wrong") return item.status === "wrong";
      if (solFilter === "skipped") return item.status === "skipped";
      if (solFilter === "review") return !!item.marked;
      return true;
    });

    if (solActivePos >= filtered.length) solActivePos = 0;
    if (solActivePos < 0) solActivePos = 0;

    box.innerHTML = "";

    /* 1. Filter Tabs (All / Correct / Incorrect / Skipped / Review) */
    var tabs = document.createElement("div");
    tabs.className = "fb-sol-tabs";
    var tabDefs = [
      { key: "all", label: "All", count: all.length },
      { key: "correct", label: "Correct", count: cntCorrect },
      { key: "wrong", label: "Incorrect", count: cntWrong },
      { key: "skipped", label: "Skipped", count: cntSkip },
      { key: "review", label: "Review", count: cntReview }
    ];
    tabDefs.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-sol-tab" + (solFilter === t.key ? " active" : "");
      btn.innerHTML = '<span>' + t.label + '</span><span class="fb-sol-pill ' + t.key + '">' + t.count + '</span>';
      btn.onclick = function () {
        solFilter = t.key;
        solActivePos = 0;
        renderSolutions(false);
      };
      tabs.appendChild(btn);
    });
    box.appendChild(tabs);

    /* 2. Empty state when no questions in filter */
    if (!filtered.length) {
      var empty = document.createElement("div");
      empty.className = "fb-sol-empty";
      empty.innerHTML = '<h3>No Questions Found!</h3><p>इस सेक्शन में अभी कोई सवाल नहीं है।</p>';
      box.appendChild(empty);
      return;
    }

    /* 3. Number Palette */
    var palette = document.createElement("div");
    palette.className = "fb-sol-palette";
    filtered.forEach(function (item, pos) {
      var pbtn = document.createElement("button");
      pbtn.type = "button";
      var cls = item.status === "correct" ? "correct" : (item.status === "wrong" ? "wrong" : "skipped");
      pbtn.className = "fb-sol-pbtn " + cls + (pos === solActivePos ? " active" : "");
      pbtn.innerHTML = '<span>' + (item.qNum || (pos + 1)) + '</span><span class="fb-sol-pdot ' + cls + '"></span>';
      pbtn.onclick = function () {
        solActivePos = pos;
        renderSolutions(false);
      };
      palette.appendChild(pbtn);
    });
    box.appendChild(palette);

    /* 4. Single Question Detailed Card (NO Video Solution button) */
    var cur = filtered[solActivePos];
    var card = document.createElement("div");
    card.className = "fb-sol-card";

    var marksText = cur.status === "correct" ? "+1" : (cur.status === "wrong" ? "0" : "-");
    var statusText = cur.status === "correct" ? "Correct" : (cur.status === "wrong" ? "Incorrect" : "Skipped");
    var statusCls = cur.status === "correct" ? "ok" : (cur.status === "wrong" ? "bad" : "skip");
    var rightNum = (typeof cur.correctIndex === "number" ? cur.correctIndex : 0) + 1;

    var metaHtml =
      '<div class="fb-sol-meta-row">' +
        '<span class="fb-sol-qbadge">' + (cur.qNum || (solActivePos + 1)) + '</span>' +
        '<span class="fb-sol-chip">Marks: ' + marksText + '</span>' +
        '<span class="fb-sol-chip">Type: Single</span>' +
        (cur.marked ? '<span class="fb-sol-chip" style="border-color:#818cf8;color:#c7d2fe;">🔖 Review</span>' : '') +
      '</div>';

    var qEl = document.createElement("div");
    qEl.className = "fb-sol-qtext";
    qEl.textContent = cur.q || "";

    var statusBox = document.createElement("div");
    statusBox.innerHTML =
      '<div class="fb-sol-status-grid">' +
        '<div class="fb-sol-sbox"><span>Status</span><span class="' + statusCls + '">' + statusText + '</span></div>' +
        '<div class="fb-sol-sbox"><span>Question</span><span>' + (cur.qNum || (solActivePos + 1)) + '/' + all.length + '</span></div>' +
      '</div>' +
      '<div class="fb-sol-cans">Correct Answer: <strong>' + rightNum + '</strong></div>';

    var optsWrap = document.createElement("div");
    var opts = Array.isArray(cur.options) && cur.options.length ? cur.options : [];
    if (opts.length) {
      opts.forEach(function (optText, idx) {
        var oDiv = document.createElement("div");
        var isRight = idx === cur.correctIndex;
        var isWrongSel = cur.status === "wrong" && idx === cur.selectedIndex;
        oDiv.className = "fb-sol-opt" + (isRight ? " is-right" : (isWrongSel ? " is-wrong" : ""));
        var radioHtml = isRight ? '<span class="fb-sol-radio right"></span>' : (isWrongSel ? '<span class="fb-sol-radio wrong"></span>' : '');
        oDiv.innerHTML =
          '<span class="fb-sol-opt-num">' + (idx + 1) + '</span>' +
          '<span class="fb-sol-opt-sep">|</span>' +
          '<span class="fb-sol-opt-txt"></span>' +
          radioHtml;
        oDiv.querySelector(".fb-sol-opt-txt").textContent = optText;
        optsWrap.appendChild(oDiv);
      });
    } else {
      var fallback = document.createElement("div");
      fallback.className = "fb-sol-opt is-right";
      fallback.textContent = "सही उत्तर: " + (cur.correctText || "");
      optsWrap.appendChild(fallback);
    }

    var explWrap = document.createElement("div");
    explWrap.className = "fb-sol-expl";
    var explHeader = document.createElement("div");
    explHeader.className = "fb-sol-expl-head";
    var explHead = document.createElement("h4");
    explHead.textContent = "Solution";
    var guruBtn = document.createElement("button");
    guruBtn.type = "button";
    guruBtn.className = "fb-guru-sol-btn";
    guruBtn.textContent = "✨ Guru Solution";
    guruBtn.onclick = function () {
      var optLines = (Array.isArray(cur.options) ? cur.options : []).map(function (o, i) {
        return (i + 1) + ") " + o;
      }).join("\n");
      var prompt =
        "इस सवाल को आसान हिंदी में विस्तार से समझाएँ (और बताएँ कि सही उत्तर क्यों सही है):\n\n" +
        "सवाल: " + (cur.q || "") + "\n" +
        (optLines ? "विकल्प:\n" + optLines + "\n" : "") +
        "सही उत्तर: विकल्प " + rightNum + " — " + (cur.correctText || "");
      window.fbLastScreenBeforeAi = "resultSummaryScreen";
      if (typeof window.switchBottomTab === "function") {
        window.switchBottomTab("ai");
      } else {
        if (typeof window.hideAllScreens === "function") window.hideAllScreens();
        var aiSc = document.getElementById("aiGuruScreen");
        if (aiSc) aiSc.classList.remove("hidden");
      }
      setTimeout(function () {
        if (typeof window.askQuickGuru === "function") {
          window.askQuickGuru(prompt);
        }
      }, 200);
    };
    explHeader.appendChild(explHead);
    explHeader.appendChild(guruBtn);
    var explBody = document.createElement("p");
    explBody.textContent = cur.explanation
      ? cur.explanation
      : ("सही उत्तर विकल्प " + rightNum + " (" + (cur.correctText || "") + ") है।");
    explWrap.appendChild(explHeader);
    explWrap.appendChild(explBody);

    card.innerHTML = metaHtml;
    card.appendChild(qEl);
    card.appendChild(statusBox);
    card.appendChild(optsWrap);
    card.appendChild(explWrap);
    box.appendChild(card);

    /* 5. Previous / Next Navigation */
    var nav = document.createElement("div");
    nav.className = "fb-sol-nav";
    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "fb-sol-prev";
    prevBtn.textContent = "Previous";
    prevBtn.disabled = solActivePos === 0;
    prevBtn.onclick = function () {
      if (solActivePos > 0) {
        solActivePos--;
        renderSolutions(false);
      }
    };
    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "fb-sol-next";
    nextBtn.textContent = "Next";
    nextBtn.disabled = solActivePos >= filtered.length - 1;
    nextBtn.onclick = function () {
      if (solActivePos < filtered.length - 1) {
        solActivePos++;
        renderSolutions(false);
      }
    };
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    box.appendChild(nav);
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

    renderSolutions(true);

    var prof = { name: "Guest Student", cls: "12th Arts" };
    try {
      var saved = JSON.parse(localStorage.getItem("studentProfile"));
      if (saved && saved.name) prof = saved;
    } catch (e) {}

    var path = encodeURIComponent(currentSubject) + "/" + encodeURIComponent(currentChapter);
    var myUid = "";
    try {
      myUid = localStorage.getItem("focusBoardStudentId") || localStorage.getItem("focusBoardUserKey") || "";
    } catch (e) {}
    var myNameRaw = String(prof.name || "Guest Student").trim();
    var myNameKey = myNameRaw.toLowerCase().replace(/\s+/g, " ");
    var entry = {
      uid: myUid,
      name: myNameRaw,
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

    function isBetterAttempt(cand, prev) {
      if (!prev) return true;
      var cScore = Number(cand.score || 0);
      var pScore = Number(prev.score || 0);
      if (cScore !== pScore) return cScore > pScore;
      var cTime = Number(cand.timeSec == null ? 999999 : cand.timeSec);
      var pTime = Number(prev.timeSec == null ? 999999 : prev.timeSec);
      return cTime < pTime;
    }

    function studentDedupKey(item) {
      var nm = String((item && item.name) || "student").trim().toLowerCase().replace(/\s+/g, " ");
      return nm || String((item && item.uid) || "student");
    }

    function safeSlotKey(item) {
      var raw = String((item && (item.uid || item.name)) || "student")
        .trim().toLowerCase().replace(/[^a-z0-9_\-]/g, "_").replace(/_+/g, "_").slice(0, 60);
      return "best_" + (raw || "student");
    }

    try {
      var res0 = await fetch(dbURL + "/leaderboard/" + path + ".json");
      var existingData = await res0.json();
      var myBestExisting = null;
      if (existingData && typeof existingData === "object") {
        Object.keys(existingData).forEach(function (k) {
          var row = existingData[k];
          if (!row || typeof row !== "object") return;
          if (studentDedupKey(row) === myNameKey || (myUid && row.uid && row.uid === myUid)) {
            if (isBetterAttempt(row, myBestExisting)) myBestExisting = row;
          }
        });
      }

      if (isBetterAttempt(entry, myBestExisting)) {
        var slotKey = safeSlotKey(entry);
        await fetch(dbURL + "/leaderboard/" + path + "/" + encodeURIComponent(slotKey) + ".json", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        if (!existingData || typeof existingData !== "object") existingData = {};
        existingData[slotKey] = entry;
      }

      /* Deduplicate ALL records so every student appears ONLY ONCE with their BEST attempt */
      var bestMap = {};
      if (existingData && typeof existingData === "object") {
        Object.values(existingData).forEach(function (row) {
          if (!row || typeof row !== "object") return;
          var key = studentDedupKey(row);
          if (!bestMap[key] || isBetterAttempt(row, bestMap[key])) {
            bestMap[key] = row;
          }
        });
      }
      if (!bestMap[myNameKey] || isBetterAttempt(entry, bestMap[myNameKey])) {
        bestMap[myNameKey] = entry;
      }

      var list = Object.keys(bestMap).map(function (k) { return bestMap[k]; });
      list.sort(function (a, b) {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        return (a.timeSec == null ? 999999 : a.timeSec) - (b.timeSec == null ? 999999 : b.timeSec);
      });

      var myRank = list.findIndex(function (x) {
        return studentDedupKey(x) === myNameKey || (myUid && x.uid && x.uid === myUid);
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
        var isMe = studentDedupKey(item) === myNameKey || (myUid && item.uid && item.uid === myUid);
        row.className = "lb-row" + (isMe ? " lb-me" : "");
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
