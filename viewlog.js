// ===================================================
// ประวัติการเข้าดูของนักเรียนรายคน (ใต้การ์ดสถานะงาน) แยกรายห้องได้
// ===================================================
(function () {
  const S = { data: null, loading: false, loadedAt: 0, room: "all", q: "", open: new Set(), lastSel: "" };

  function fmtTime(iso) {
    if (!iso) return "ยังไม่เคยเข้า";
    try {
      return new Date(iso).toLocaleString("th-TH", {
        timeZone: "Asia/Bangkok", day: "numeric", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit"
      }) + " น.";
    } catch (e) { return String(iso); }
  }
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function roomKey(s) { return s.subject + "|" + s.room; }

  function ensureCard() {
    let card = document.getElementById("teacher-viewlog-card");
    if (card) return card;
    const after = document.getElementById("teacher-room-selection");
    if (!after) return null;
    card = node("section", "teacher-card teacher-card-block");
    card.id = "teacher-viewlog-card";
    after.insertAdjacentElement("afterend", card);
    return card;
  }

  function load(force) {
    const token = sessionStorage.getItem("teacherToken");
    if (!token || S.loading) return;
    if (!force && S.data && Date.now() - S.loadedAt < 60000) { render(); return; }
    S.loading = true;
    const card = ensureCard();
    if (card && !S.data) card.textContent = "กำลังโหลดประวัติการเข้าดู...";
    supabaseRpc("dash_teacher_get_view_logs", { p_token: token })
      .then(function (res) { S.data = res.students || []; S.loadedAt = Date.now(); })
      .catch(function (e) {
        const c = ensureCard();
        if (c && !S.data) c.textContent = "โหลดประวัติการเข้าดูไม่ได้: " + (e.message || "") + " (ต้องรันไฟล์ view_logs.sql ใน Supabase ก่อน)";
      })
      .finally(function () { S.loading = false; render(); });
  }

  function render() {
    const card = ensureCard();
    if (!card || !S.data) return;
    card.replaceChildren();

    const rooms = [];
    const seen = new Set();
    S.data.forEach(function (s) {
      const k = roomKey(s);
      if (!seen.has(k)) { seen.add(k); rooms.push({ key: k, label: s.subject_label + " " + s.room_label }); }
    });

    const head = node("div", "flex flex-wrap items-center justify-between gap-3 mb-3");
    head.appendChild(node("h2", "text-lg font-bold text-gray-800", "ประวัติการเข้าดูของนักเรียน"));
    const tools = node("div", "flex flex-wrap items-center gap-2");
    const sel = node("select", "rounded-lg border border-purple-200 bg-white px-3 py-2 text-sm");
    sel.appendChild(new Option("ทุกห้อง", "all"));
    rooms.forEach(function (r) { sel.appendChild(new Option(r.label, r.key)); });
    sel.value = rooms.some(function (r) { return r.key === S.room; }) ? S.room : "all";
    S.room = sel.value;
    sel.addEventListener("change", function () { S.room = sel.value; render(); });
    const search = node("input", "rounded-lg border border-purple-200 bg-white px-3 py-2 text-sm");
    search.type = "search"; search.placeholder = "ค้นหาชื่อ/เลขที่"; search.value = S.q;
    search.addEventListener("input", function () { S.q = search.value; renderRows(); });
    const refresh = node("button", "rounded-lg border border-purple-200 px-3 py-2 text-sm text-purple-700", "รีเฟรช");
    refresh.type = "button";
    refresh.addEventListener("click", function () { load(true); });
    tools.append(sel, search, refresh);
    head.appendChild(tools);
    card.appendChild(head);

    const sum = node("p", "text-sm text-gray-600 mb-2");
    sum.id = "teacher-viewlog-sum";
    card.appendChild(sum);

    const wrap = node("div", "overflow-x-auto");
    const table = node("table", "teacher-viewlog-table w-full border-collapse text-left text-sm");
    const thead = node("thead");
    const hr = node("tr");
    ["ห้อง", "เลขที่", "ชื่อ-นามสกุล", "เข้าดูล่าสุด", "จำนวนครั้ง", ""].forEach(function (t) { hr.appendChild(node("th", "", t)); });
    thead.appendChild(hr);
    const tbody = node("tbody");
    tbody.id = "teacher-viewlog-body";
    table.append(thead, tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    renderRows();
  }

  function renderRows() {
    const tbody = document.getElementById("teacher-viewlog-body");
    const sum = document.getElementById("teacher-viewlog-sum");
    if (!tbody || !S.data) return;
    const q = S.q.trim().toLowerCase();
    let list = S.data.filter(function (s) { return S.room === "all" || roomKey(s) === S.room; });
    const total = list.length;
    const viewed = list.filter(function (s) { return s.views > 0; }).length;
    list = list.filter(function (s) {
      return !q || String(s.name || "").toLowerCase().indexOf(q) >= 0 || String(s.number || "").toLowerCase() === q ||
        String(s.student_id || "").indexOf(q) >= 0;
    });
    if (sum) sum.textContent = "เข้าดูแล้ว " + viewed + " จาก " + total + " คน • ยังไม่เคยเข้า " + (total - viewed) + " คน";

    tbody.replaceChildren();
    list.forEach(function (s) {
      const id = roomKey(s) + "|" + s.student_id;
      const tr = node("tr", s.views ? "" : "is-never");
      tr.appendChild(node("td", "", s.room_label));
      tr.appendChild(node("td", "", s.number || ""));
      tr.appendChild(node("td", "", s.name || ""));
      tr.appendChild(node("td", "", fmtTime(s.last_view)));
      tr.appendChild(node("td", "", String(s.views)));
      const act = node("td");
      if (s.views > 1) {
        const b = node("button", "text-xs text-purple-700", S.open.has(id) ? "ซ่อน" : "ดูประวัติ");
        b.type = "button";
        b.addEventListener("click", function () { if (S.open.has(id)) S.open.delete(id); else S.open.add(id); renderRows(); });
        act.appendChild(b);
      }
      tr.appendChild(act);
      tbody.appendChild(tr);
      if (S.open.has(id)) {
        const d = node("tr", "teacher-viewlog-detail");
        const td = node("td", "", "ครั้งล่าสุด: " + (s.recent || []).map(fmtTime).join(" • "));
        td.colSpan = 6;
        d.appendChild(td);
        tbody.appendChild(d);
      }
    });
    if (!list.length) {
      const tr = node("tr"); const td = node("td", "", "ไม่พบข้อมูล"); td.colSpan = 6; tr.appendChild(td); tbody.appendChild(tr);
    }
  }

  function tick() {
    const dash = document.getElementById("teacher-dashboard");
    if (!dash || dash.classList.contains("hidden") || !sessionStorage.getItem("teacherToken")) return;
    const rs = document.getElementById("teacher-room-selection");
    if (!rs) return;
    const vc = document.getElementById("teacher-viewlog-card");
    if (vc) {
      const ex = document.getElementById("teacher-exam-panel");
      const rd = document.getElementById("teacher-room-detail");
      const onMenu = rs.offsetParent !== null &&
        !(ex && !ex.classList.contains("hidden") && ex.offsetParent !== null) &&
        !(rd && !rd.classList.contains("hidden") && rd.offsetParent !== null);
      vc.classList.toggle("hidden", !onMenu);
    }
    const sel = window.teacherSelectedRoom;
    const selKey = sel ? String(sel.subject).trim() + "|" + String(sel.room).trim() : "all";
    if (selKey !== S.lastSel) { S.lastSel = selKey; S.room = selKey; if (S.data) render(); }
    if (!document.getElementById("teacher-viewlog-card") || (!S.data && !S.loading)) load(false);
  }
  setInterval(tick, 400);
})();
