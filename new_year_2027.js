/* Focus Board - New Year 2027 Auto-Expiry & Card Shine/Flip Controller */
(function () {
  // Date check: sirf 1 January 2027 (raat 11:59:59 baje tak)
  function isNewYearDay2027() {
    var now = new Date();
    return (
      now.getFullYear() === 2027 &&
      now.getMonth() === 0 && // 0 = January
      now.getDate() === 1
    );
  }

  function injectStyles() {
    if (document.getElementById("fbNY2027Styles")) return;
    var st = document.createElement("style");
    st.id = "fbNY2027Styles";
    st.textContent = `
      /* Golden metallic shine animation on Student Card */
      .fb-ny-card-shine {
        position: relative;
        overflow: hidden;
      }
      .fb-ny-card-shine::after {
        content: "";
        position: absolute;
        top: 0;
        left: -120%;
        width: 60%;
        height: 100%;
        background: linear-gradient(
          115deg,
          transparent 0%,
          rgba(255, 248, 200, 0.35) 50%,
          transparent 100%
        );
        animation: fbShineSweep 5s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes fbShineSweep {
        0% { left: -120%; }
        60%, 100% { left: 160%; }
      }

      /* 20-second periodic gentle flip */
      .fb-ny-card-flip {
        transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        transform-style: preserve-3d;
      }
      .fb-ny-card-flip.is-flipping {
        transform: rotateY(180deg);
      }

      /* New Year 2027 Ribbon (only visible on 1 Jan 2027) */
      .fb-ny-ribbon {
        display: inline-block;
        margin-top: 8px;
        padding: 4px 12px;
        border-radius: 6px;
        background: linear-gradient(90deg, #b8860b, #f5e1a4, #d4af37);
        color: #3d2800;
        font-size: 11.5px;
        font-weight: 800;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
        letter-spacing: 0.2px;
      }
    `;
    document.head.appendChild(st);
  }

  function applyCardEffects() {
    // Student card element ko pakdo (apni student_card.js ke class/id se match karega)
    var card =
      document.querySelector(".student-pass-card, .fb-student-card, #studentCard") ||
      null;
    if (!card) return;

    card.classList.add("fb-ny-card-shine", "fb-ny-card-flip");

    // Har 20 second mein 1 baar flip karke wapas aana
    if (!card.dataset.fbFlipBound) {
      card.dataset.fbFlipBound = "1";
      setInterval(function () {
        card.classList.add("is-flipping");
        setTimeout(function () {
          card.classList.remove("is-flipping");
        }, 2500);
      }, 20000);
    }

    // Sirf aaj (1 January 2027) ko New Year ribbon dikhao
    if (isNewYearDay2027()) {
      if (!card.querySelector(".fb-ny-ribbon")) {
        var rib = document.createElement("div");
        rib.className = "fb-ny-ribbon";
        rib.textContent = "✨ Happy New Year 2027! Naya Saal, Naya Sankalp ✨";
        card.appendChild(rib);
      }
    } else {
      // 2 January ko apne-aap hata do
      card.querySelectorAll(".fb-ny-ribbon").forEach(function (el) {
        el.remove();
      });
    }
  }

  // Raat 12 baje app khula ho to bhi apne-aap hata de
  function startMidnightWatcher() {
    setInterval(function () {
      if (!isNewYearDay2027()) {
        document.querySelectorAll(".fb-ny-ribbon, .fb-ny-only").forEach(function (el) {
          el.remove();
        });
      }
    }, 60000);
  }

  function init() {
    injectStyles();
    applyCardEffects();
    startMidnightWatcher();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
