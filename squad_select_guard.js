/* Focus Board — Squad Clash Select Guard (Safe Non-Destructive Version) */
(function () {
  "use strict";

  var activeSelect = null;
  var lockUntil = 0;
  var pendingTasks = [];
  var restoreTimer = null;

  function isBattleSelect(el) {
    if (!el || el.tagName !== "SELECT") return false;
    return !!(
      el.closest("#squadBattleScreen, #battleScreen, .squad-clash, [data-squad-clash]") ||
      el.id === "scSubject" ||
      el.id === "scChapter"
    );
  }

  function isLocked() {
    return !!(activeSelect && document.contains(activeSelect) && Date.now() < lockUntil);
  }

  function flushPending() {
    if (!pendingTasks.length) return;
    var tasks = pendingTasks.slice();
    pendingTasks = [];
    tasks.forEach(function (fn) {
      try {
        fn();
      } catch (e) {}
    });
  }

  function releaseLock() {
    activeSelect = null;
    lockUntil = 0;
    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(flushPending, 80);
  }

  function engageLock(sel) {
    if (!isBattleSelect(sel)) return;
    activeSelect = sel;
    lockUntil = Date.now() + 12000;
    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(releaseLock, 12500);
  }

  ["pointerdown", "mousedown", "touchstart", "focusin"].forEach(function (evName) {
    document.addEventListener(
      evName,
      function (e) {
        var sel = e.target && e.target.closest ? e.target.closest("select") : null;
        if (sel && isBattleSelect(sel)) {
          engageLock(sel);
        }
      },
      true
    );
  });

  document.addEventListener(
    "change",
    function (e) {
      if (e.target === activeSelect) {
        clearTimeout(restoreTimer);
        restoreTimer = setTimeout(releaseLock, 180);
      }
    },
    true
  );

  document.addEventListener(
    "focusout",
    function (e) {
      if (e.target === activeSelect) {
        clearTimeout(restoreTimer);
        restoreTimer = setTimeout(releaseLock, 400);
      }
    },
    true
  );

  function wrapRenderFunctions() {
    var fnNames = [
      "renderSquadRoom",
      "renderBattleRoom",
      "renderSquadClash",
      "syncSquadRoom",
      "updateSquadUI",
      "renderLobby"
    ];

    fnNames.forEach(function (name) {
      var orig = window[name];
      if (typeof orig === "function" && !orig._fbSafeSelectWrapped) {
        var wrapped = function () {
          var ctx = this;
          var args = arguments;
          if (isLocked()) {
            pendingTasks.push(function () {
              orig.apply(ctx, args);
            });
            return;
          }
          return orig.apply(ctx, args);
        };
        wrapped._fbSafeSelectWrapped = true;
        window[name] = wrapped;
      }
    });
  }

  function preserveSelectState() {
    if (!isLocked()) return;
    var prevVal = activeSelect.value;
    var prevIdx = activeSelect.selectedIndex;
    setTimeout(function () {
      if (!activeSelect || !document.contains(activeSelect)) return;
      if (activeSelect.value !== prevVal && prevIdx >= 0) {
        activeSelect.selectedIndex = prevIdx;
      }
    }, 0);
  }

  if (typeof MutationObserver !== "undefined") {
    var observer = new MutationObserver(function () {
      wrapRenderFunctions();
      if (activeSelect && Date.now() > lockUntil) {
        releaseLock();
      } else if (isLocked()) {
        preserveSelectState();
      }
    });

    var initObserver = function () {
      wrapRenderFunctions();
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initObserver);
    } else {
      initObserver();
    }
    window.addEventListener("load", wrapRenderFunctions);
  }
})();
