    var solved = 0;
    var acc = "0%";
    try {
      var ss = JSON.parse(localStorage.getItem("studentStats") || "null");
      if (ss && typeof ss === "object") {
        var sc = Number(ss.correct) || 0;
        var sw = Number(ss.wrong) || 0;
        var sk = Number(ss.skipped) || 0;
        var sv = sc + sw;
        var tot = sv + sk;
        if (sv > 0 || tot > 0) {
          solved = sv;
          acc = (tot > 0 ? Math.round((sc / tot) * 100) : 0) + "%";
        }
      }
      if (!solved) {
        var sEl = document.getElementById("perfSolved");
        var aEl = document.getElementById("perfAccuracy");
        if (sEl && sEl.textContent) solved = parseInt(sEl.textContent, 10) || 0;
        if (aEl && aEl.textContent && solved > 0) acc = aEl.textContent.trim();
      }
      if (!solved) {
        var perf = JSON.parse(localStorage.getItem("quizPerf") || localStorage.getItem("performance") || "{}");
        if (perf && perf.solved) solved = parseInt(perf.solved, 10) || 0;
        if (perf && perf.solved > 0 && typeof perf.correct === "number") {
          acc = Math.round((perf.correct / perf.solved) * 100) + "%";
        }
      }
    } catch (e) {}
