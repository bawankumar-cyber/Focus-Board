/* Focus Board - Admin-Only Question & Study Note Manager (Delete) v1 */
(function () {
  var BASE_DB = (typeof dbURL !== "undefined" && dbURL)
    ? dbURL
    : "https://class-12th-quiz-8a614-default-rtdb.firebaseio.com";

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isAdminActive() {
    var sc = document.getElementById("adminScreen");
    return !!(sc && !sc.classList.contains("hidden"));
  }

  function ensureStyles() {
    if (document.getElementById("adminManageStyles")) return;
    var st = document.createElement("style");
    st.id = "adminManageStyles";
    st.textContent = `
      .adm-mgr-list { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; max-height: 360px; overflow-y: auto; }
      .adm-mgr-item {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
        padding: 10px 11px; border-radius: 12px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.2);
      }
      .adm-mgr-info { flex: 1; min-width: 0; font-size: 12.5px; line-height: 1.45; color: #e2e8f0; word-break: break-word; }
      .adm-mgr-sub { display: block; margin-top: 3px; font-size: 11px; color: #94a3b8; }
      .adm-mgr-pdf { display: inline-block; margin-top: 4px; padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; color: #38bdf8; background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.35); }
      .adm-del-btn {
        flex-shrink: 0; padding: 6px 10px; border-radius: 9px;
        border: 1px solid rgba(248, 113, 113, 0.45);
        background: rgba(239, 68, 68, 0.16); color: #fca5a5;
        font-size: 11.5px; font-weight: 700; cursor: pointer;
        transition: background 0.15s, transform 0.1s;
      }
      .adm-del-btn:active { background: rgba(239, 68, 68, 0.35); transform: scale(0.95); }
      .adm-del-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .adm-mgr-msg { font-size: 12px; margin-top: 8px; }
      .adm-load-btn {
        width: 100%; padding: 10px; border-radius: 10px; border: 1px solid rgba(56, 189, 248, 0.4);
        background: rgba(14, 165, 233, 0.15); color: #7dd3fc; font-size: 13px; font-weight: 700; cursor: pointer;
      }
      .adm-load-btn:active { background: rgba(14, 165, 233, 0.28); }
    `;
    document.head.appendChild(st);
  }

  function fillChapters(subId, chapId) {
    if (typeof window.updateChapterDropdown === "function") {
      window.updateChapterDropdown(subId, chapId);
    }
  }

  function injectManagerCards() {
    ensureStyles();
    var adminSc = document.getElementById("adminScreen");
    if (!adminSc || document.getElementById("admMgrQuestionsCard")) return;

    var qCard = document.createElement("div");
    qCard.id = "admMgrQuestionsCard";
    qCard.className = "card";
    qCard.innerHTML =
      '<h3>🗑️ Manage / Delete Questions</h3>' +
      '<p style="font-size:11.5px;color:#94a3b8;margin:0 0 8px;">Sirf Admin ke liye: Firebase mein jode gaye galat sawal yahan se delete karein.</p>' +
      '<select id="mgrQSubject">' +
      '  <option value="History">History</option>' +
      '  <option value="Geography">Geography</option>' +
      '  <option value="Political Science">Political Science</option>' +
      '  <option value="Hindi">Hindi</option>' +
      '</select>' +
      '<select id="mgrQChapter"></select>' +
      '<button type="button" class="adm-load-btn" onclick="adminLoadQuestions()">🔍 Load Questions</button>' +
      '<p id="mgrQMsg" class="adm-mgr-msg"></p>' +
      '<div id="mgrQList" class="adm-mgr-list"></div>';

    var nCard = document.createElement("div");
    nCard.id = "admMgrNotesCard";
    nCard.className = "card";
    nCard.innerHTML =
      '<h3>🗑️ Manage / Delete Study Notes</h3>' +
      '<p style="font-size:11.5px;color:#94a3b8;margin:0 0 8px;">Sirf Admin ke liye: Firebase mein jode gaye galat notes ya PDF yahan se delete karein.</p>' +
      '<select id="mgrNSubject">' +
      '  <option value="History">History</option>' +
      '  <option value="Geography">Geography</option>' +
      '  <option value="Political Science">Political Science</option>' +
      '  <option value="Hindi">Hindi</option>' +
      '</select>' +
      '<select id="mgrNChapter"></select>' +
      '<button type="button" class="adm-load-btn" onclick="adminLoadNotes()">🔍 Load Notes</button>' +
      '<p id="mgrNMsg" class="adm-mgr-msg"></p>' +
      '<div id="mgrNList" class="adm-mgr-list"></div>';

    adminSc.appendChild(qCard);
    adminSc.appendChild(nCard);

    var qSub = document.getElementById("mgrQSubject");
    var nSub = document.getElementById("mgrNSubject");
    if (qSub) qSub.onchange = function () { fillChapters("mgrQSubject", "mgrQChapter"); };
    if (nSub) nSub.onchange = function () { fillChapters("mgrNSubject", "mgrNChapter"); };
    fillChapters("mgrQSubject", "mgrQChapter");
    fillChapters("mgrNSubject", "mgrNChapter");
  }

  /* ---------- QUESTIONS ---------- */
  window.adminLoadQuestions = async function () {
    if (!isAdminActive()) return;
    var sub = document.getElementById("mgrQSubject").value;
    var chap = document.getElementById("mgrQChapter").value;
    var list = document.getElementById("mgrQList");
    var msg = document.getElementById("mgrQMsg");
    list.innerHTML = "";
    msg.style.color = "#94a3b8";
    msg.textContent = "Questions load ho rahe hain...";

    try {
      var path = encodeURIComponent(sub) + "/" + encodeURIComponent(chap);
      var res = await fetch(BASE_DB + "/questions/" + path + ".json");
      var data = await res.json();
      if (!data || typeof data !== "object") {
        msg.style.color = "#fbbf24";
        msg.textContent = "Is chapter mein Firebase par koi extra sawal nahi mila.";
        return;
      }
      var keys = Object.keys(data).filter(function (k) { return data[k] && data[k].q; });
      if (!keys.length) {
        msg.style.color = "#fbbf24";
        msg.textContent = "Is chapter mein Firebase par koi extra sawal nahi mila.";
        return;
      }
      msg.style.color = "#4ade80";
      msg.textContent = "Kul " + keys.length + " sawal mile:";
      keys.forEach(function (key, idx) {
        var item = data[key];
        var ansIdx = parseInt(item.answer, 10) || 0;
        var ansText = (Array.isArray(item.options) && item.options[ansIdx]) ? item.options[ansIdx] : "";
        var row = document.createElement("div");
        row.className = "adm-mgr-item";
        row.innerHTML =
          '<div class="adm-mgr-info">' +
          '  <strong>' + (idx + 1) + '. ' + escapeHtml(item.q) + '</strong>' +
          '  <span class="adm-mgr-sub">✓ Sahi: ' + escapeHtml(ansText) + '</span>' +
          '</div>';
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "adm-del-btn";
        btn.textContent = "Delete";
        btn.onclick = function () { adminDeleteQuestion(sub, chap, key, row, btn); };
        row.appendChild(btn);
        list.appendChild(row);
      });
    } catch (e) {
      msg.style.color = "#f87171";
      msg.textContent = "Load karne mein dikkat aayi. Internet jaanch kar dobara koshish karein.";
    }
  };

  async function adminDeleteQuestion(sub, chap, key, rowEl, btnEl) {
    if (!isAdminActive()) return;
    if (!window.confirm("Kya aap pakka is sawal ko hamesha ke liye delete karna chahte hain?")) return;
    btnEl.disabled = true;
    btnEl.textContent = "...";
    var msg = document.getElementById("mgrQMsg");
    try {
      var path = encodeURIComponent(sub) + "/" + encodeURIComponent(chap) + "/" + encodeURIComponent(key);
      var res = await fetch(BASE_DB + "/questions/" + path + ".json", { method: "DELETE" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      if (rowEl && rowEl.parentNode) rowEl.parentNode.removeChild(rowEl);
      msg.style.color = "#4ade80";
      msg.textContent = "✓ Sawal safaltapoorvak delete ho gaya!";
    } catch (e) {
      btnEl.disabled = false;
      btnEl.textContent = "Delete";
      msg.style.color = "#f87171";
      msg.textContent = "Delete nahi ho saka. Dobara koshish karein.";
    }
  }

  /* ---------- NOTES ---------- */
  window.adminLoadNotes = async function () {
    if (!isAdminActive()) return;
    var sub = document.getElementById("mgrNSubject").value;
    var chap = document.getElementById("mgrNChapter").value;
    var list = document.getElementById("mgrNList");
    var msg = document.getElementById("mgrNMsg");
    list.innerHTML = "";
    msg.style.color = "#94a3b8";
    msg.textContent = "Notes load ho rahe hain...";

    try {
      var path = encodeURIComponent(sub) + "/" + encodeURIComponent(chap);
      var res = await fetch(BASE_DB + "/notes/" + path + ".json");
      var data = await res.json();
      if (!data || typeof data !== "object") {
        msg.style.color = "#fbbf24";
        msg.textContent = "Is chapter mein koi note nahi mila.";
        return;
      }
      var keys = Object.keys(data).filter(function (k) {
        return k.charAt(0) !== "_" && data[k] && (data[k].title || data[k].content || data[k].pdfUrl || data[k].pdfData);
      });
      if (!keys.length) {
        msg.style.color = "#fbbf24";
        msg.textContent = "Is chapter mein koi note nahi mila.";
        return;
      }
      msg.style.color = "#4ade80";
      msg.textContent = "Kul " + keys.length + " note mile:";
      keys.forEach(function (key, idx) {
        var item = data[key];
        var title = item.title || "(Bina title ka note)";
        var snippet = item.content ? String(item.content).slice(0, 80) : "";
        var hasPdf = !!(item.pdfUrl || item.pdfData);
        var row = document.createElement("div");
        row.className = "adm-mgr-item";
        row.innerHTML =
          '<div class="adm-mgr-info">' +
          '  <strong>' + (idx + 1) + '. ' + escapeHtml(title) + '</strong>' +
          (snippet ? '<span class="adm-mgr-sub">' + escapeHtml(snippet) + '</span>' : '') +
          (hasPdf ? '<span class="adm-mgr-pdf">📄 PDF Attached</span>' : '') +
          '</div>';
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "adm-del-btn";
        btn.textContent = "Delete";
        btn.onclick = function () { adminDeleteNote(sub, chap, key, row, btn); };
        row.appendChild(btn);
        list.appendChild(row);
      });
    } catch (e) {
      msg.style.color = "#f87171";
      msg.textContent = "Load karne mein dikkat aayi. Internet jaanch kar dobara koshish karein.";
    }
  };

  async function adminDeleteNote(sub, chap, key, rowEl, btnEl) {
    if (!isAdminActive()) return;
    if (!window.confirm("Kya aap pakka is note ko hamesha ke liye delete karna chahte hain?")) return;
    btnEl.disabled = true;
    btnEl.textContent = "...";
    var msg = document.getElementById("mgrNMsg");
    try {
      var path = encodeURIComponent(sub) + "/" + encodeURIComponent(chap) + "/" + encodeURIComponent(key);
      var res = await fetch(BASE_DB + "/notes/" + path + ".json", { method: "DELETE" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      if (rowEl && rowEl.parentNode) rowEl.parentNode.removeChild(rowEl);
      msg.style.color = "#4ade80";
      msg.textContent = "✓ Note safaltapoorvak delete ho gaya!";
    } catch (e) {
      btnEl.disabled = false;
      btnEl.textContent = "Delete";
      msg.style.color = "#f87171";
      msg.textContent = "Delete nahi ho saka. Dobara koshish karein.";
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectManagerCards);
  else injectManagerCards();
})();
