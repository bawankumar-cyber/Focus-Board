/* Focus Board - Draggable Floating AI Guru Avatar Bubble (PW-Style Boy w/ Glasses) */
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
      #aiGuruFloat svg {
        width: 100%;
        height: 100%;
        pointer-events: none;
        display: block;
      }
      #aiGuruFloat.hidden-on-ai {
        opacity: 0;
        pointer-events: none;
        transform: scale(0.75);
      }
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

  function loadPos() {
    try {
      var p = JSON.parse(localStorage.getItem(POS_KEY));
      if (p && typeof p.left === "number" && typeof p.top === "number") return p;
    } catch (e) {}
    return null;
  }

  function savePos(left, top) {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify({ left: left, top: top }));
    } catch (e) {}
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function updateVisibility() {
    var btn = document.getElementById("aiGuruFloat");
    var aiSc = document.getElementById("aiGuruScreen");
    if (!btn) return;
    if (aiSc && !aiSc.classList.contains("hidden")) {
      btn.classList.add("hidden-on-ai");
    } else {
      btn.classList.remove("hidden-on-ai");
    }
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

    var size = 58;
    var margin = 10;
    var bottomGuard = 86;

    function placeInitial() {
      var saved = loadPos();
      var maxX = Math.max(margin, window.innerWidth - size - margin);
      var maxY = Math.max(70, window.innerHeight - size - bottomGuard);
      var left = saved ? clamp(saved.left, margin, maxX) : maxX;
      var top = saved ? clamp(saved.top, 70, maxY) : maxY - 12;
      btn.style.left = left + "px";
      btn.style.top = top + "px";
    }
    placeInitial();

    window.addEventListener("resize", function () {
      var curLeft = parseFloat(btn.style.left) || window.innerWidth - size - margin;
      var curTop = parseFloat(btn.style.top) || window.innerHeight - size - bottomGuard;
      var maxX = Math.max(margin, window.innerWidth - size - margin);
      var maxY = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(curLeft, margin, maxX) + "px";
      btn.style.top = clamp(curTop, 70, maxY) + "px";
    });

    var dragging = false;
    var moved = false;
    var startX = 0, startY = 0;
    var origLeft = 0, origTop = 0;

    function onStart(clientX, clientY) {
      dragging = true;
      moved = false;
      startX = clientX;
      startY = clientY;
      origLeft = parseFloat(btn.style.left) || 0;
      origTop = parseFloat(btn.style.top) || 0;
      btn.classList.remove("snapping");
      btn.classList.add("dragging");
    }

    function onMove(clientX, clientY) {
      if (!dragging) return;
      var dx = clientX - startX;
      var dy = clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      var maxX = Math.max(margin, window.innerWidth - size - margin);
      var maxY = Math.max(70, window.innerHeight - size - bottomGuard);
      btn.style.left = clamp(origLeft + dx, margin, maxX) + "px";
      btn.style.top = clamp(origTop + dy, 70, maxY) + "px";
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      btn.classList.remove("dragging");

      if (!moved) {
        if (typeof window.switchBottomTab === "function") {
          window.switchBottomTab("ai");
        }
        updateVisibility();
        return;
      }

      /* Snap cleanly to nearest left/right edge */
      var curLeft = parseFloat(btn.style.left) || 0;
      var curTop = parseFloat(btn.style.top) || 70;
      var maxX = Math.max(margin, window.innerWidth - size - margin);
      var snapLeft = curLeft + size / 2 < window.innerWidth / 2 ? margin : maxX;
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
        var t = e.touches[0];
        if (t) onStart(t.clientX, t.clientY);
      }, { passive: true });
      btn.addEventListener("touchmove", function (e) {
        if (!dragging) return;
        var t = e.touches[0];
        if (t) {
          e.preventDefault();
          onMove(t.clientX, t.clientY);
        }
      }, { passive: false });
      btn.addEventListener("touchend", onEnd);
      btn.addEventListener("mousedown", function (e) {
        onStart(e.clientX, e.clientY);
      });
      window.addEventListener("mousemove", function (e) {
        if (dragging) onMove(e.clientX, e.clientY);
      });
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
