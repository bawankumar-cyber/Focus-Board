/* Focus Board — Squad Clash Select Auto-Close Guard (Non-Destructive) */
(function () {
  "use strict";
  var lockUntil = 0;
  var activeSelect = null;

  function isSquadSelect(el) {
    if (!el || el.tagName !== "SELECT") return false;
    return !!el.closest("#squadBattleScreen, .squad-clash, [data-squad-clash], #battleScreen");
  }

  document.addEventListener("pointerdown", function (e) {
    var sel = e.target && e.target.closest ? e.target.closest("select") : null;
    if (sel && isSquadSelect(sel)) {
      activeSelect = sel;
      lockUntil = Date.now() + 8000;
    }
  }, true);

  document.addEventListener("focusin", function (e) {
    if (isSquadSelect(e.target)) {
      activeSelect = e.target;
      lockUntil = Date.now() + 8000;
    }
  }, true);

  function releaseLock() {
    activeSelect = null;
    lockUntil = 0;
  }

  document.addEventListener("change", function (e) {
    if (e.target === activeSelect) releaseLock();
  }, true);

  document.addEventListener("focusout", function (e) {
    if (e.target === activeSelect) setTimeout(releaseLock, 250);
  }, true);

  if (typeof MutationObserver !== "undefined") {
    var obs = new MutationObserver(function () {
      if (!activeSelect || Date.now() > lockUntil) return;
      if (!document.contains(activeSelect)) {
        releaseLock();
      }
    });
    var startObs = function () {
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startObs);
    } else {
      startObs();
    }
  }
})();
