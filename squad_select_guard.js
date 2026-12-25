/* Focus Board — Squad Clash Native Select Re-Render Guard (100% Non-Destructive) */
(function () {
  "use strict";

  var activeSelect = null;
  var lockUntil = 0;
  var pendingRender = null;

  function isSquadSelect(el) {
    if (!el || el.tagName !== "SELECT") return false;
    return !!el.closest("#squadBattleScreen, #battleScreen, .squad-clash, [data-squad-clash]");
  }

  function isLocked() {
    return !!(activeSelect && document.contains(activeSelect) && Date.now() < lockUntil);
  }

  function unlockAndFlush() {
    activeSelect = null;
    lockUntil = 0;
    if (typeof pendingRender === "function") {
      var fn = pendingRender;
      pendingRender = null;
      setTimeout(fn, 60);
    }
  }

  document.addEventListener("pointerdown", function (e) {
    var sel = e.target && e.target.closest ? e.target.closest("select") : null;
    if (sel && isSquadSelect(sel)) {
      activeSelect = sel;
      lockUntil = Date.now() + 12000;
    }
  }, true);

  document.addEventListener("focusin", function (e) {
    if (isSquadSelect(e.target)) {
      activeSelect = e.target;
      lockUntil = Date.now() + 12000;
    }
  }, true);

  document.addEventListener("change", function (e) {
    if (e.target === activeSelect) {
      setTimeout(unlockAndFlush, 120);
    }
  }, true);

  document.addEventListener("focusout", function (e) {
    if (e.target === activeSelect) {
      setTimeout(unlockAndFlush, 350);
    }
  }, true);

  function wrapSquadGlobals() {
    var names = [
      "renderSquadRoom",
      "renderBattleRoom",
      "renderSquadClash",
      "syncSquadRoom",
      "updateSquadUI"
    ];
    names.forEach(function (name) {
      var fn = window[name];
      if (typeof fn === "function" && !fn._fbGuardWrapped) {
        var wrapped = function () {
          var args = arguments;
          var ctx = this;
          if (isLocked()) {
            pendingRender = function () {
              fn.apply(ctx, args);
            };
            return;
          }
          return fn.apply(ctx, args);
        };
        wrapped._fbGuardWrapped = true;
        window[name] = wrapped;
      }
    });
  }

  if (typeof MutationObserver !== "undefined") {
    var obs = new MutationObserver(function () {
      wrapSquadGlobals();
      if (!activeSelect) return;
      if (Date.now() > lockUntil) {
        unlockAndFlush();
      }
    });
    var start = function () {
      wrapSquadGlobals();
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
    window.addEventListener("load", wrapSquadGlobals);
  }
})();
