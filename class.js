/* =====================================================
   แจ้งขอตรวจสอบ · สุ่มชื่อ/จัดกลุ่ม · คลังเอกสารประกอบการเรียน
   ต้องโหลดหลัง script.js (ใช้ window.__SUPABASE_RPC)
   ===================================================== */
(function () {
  "use strict";

  var KINDS = { sheet: "ใบความรู้", slide: "สไลด์", video: "คลิป", other: "อื่น ๆ" };

  function $(id) { return document.getElementById(id); }

  // สไตล์อยู่ในไฟล์นี้ เพื่อไม่ขึ้นกับ style.css รุ่นเก่าที่เบราว์เซอร์จำไว้
  var style = document.createElement("style");
  style.textContent = ".class-reply-item { border-left:4px solid #dc2626; background:#fef2f2; border-radius:.5rem; padding:.55rem .7rem; margin-top:.5rem; }\n.class-reply-item strong { display:block; color:#1f2937; }\n.class-reply-item span { font-size:.9rem; color:#374151; overflow-wrap:anywhere; }\n.class-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.5rem; padding:.6rem 0; border-bottom:1px solid #eee; }\n.class-row-info { flex:1 1 14rem; min-width:0; }\n.class-row-title { font-weight:600; color:#1f2937; }\n.class-row-meta { font-size:.82rem; color:#6b7280; }\n.class-row-note { font-size:.85rem; color:#374151; overflow-wrap:anywhere; }\n.class-row-actions { display:flex; gap:.35rem; flex-wrap:wrap; }\n.class-empty { font-size:.85rem; color:#6b7280; padding:.5rem 0; }\n.class-material { display:flex; flex:1; min-width:0; gap:.6rem; align-items:baseline; padding:.6rem .2rem; color:#1f2937; text-decoration:none; }\n.class-material-kind { flex:none; font-size:.78rem; color:#6b7280; min-width:5.5rem; }\n.class-material-title { font-weight:600; color:#5b3fd6; overflow-wrap:anywhere; }\n.class-dialog { max-height:90vh; overflow-y:auto; }\n.class-dialog select { display:block; width:100%; padding:.4rem .6rem; border:1px solid #d1d5db; border-radius:.5rem; font:inherit; }\n.class-controls { display:flex; flex-wrap:wrap; gap:.5rem; justify-content:center; align-items:center; margin:.5rem 0; }\n.class-controls select, .teacher-dialog .class-controls input { width:auto; margin:0; }\n.teacher-dialog .class-controls input { width:5rem; }\n.class-picked { margin:.8rem 0 0; min-height:2.6rem; text-align:center; font-size:1.6rem; font-weight:700; color:#432ba8; }\n.class-subhead { margin:1rem 0 .25rem; font-weight:700; color:#374151; }\n.class-groups { display:grid; grid-template-columns:repeat(auto-fill, minmax(10rem, 1fr)); gap:.5rem; }\n.class-group { display:flex; flex-direction:column; border:1px solid #ddd6fe; border-radius:.6rem; padding:.5rem; font-size:.82rem; }\n#teacher-dashboard[data-page=\"analytics\"] #teacher-requests-card,\n#teacher-dashboard[data-page=\"exam\"] #teacher-requests-card,\n#teacher-dashboard[data-page=\"room\"] #teacher-requests-card { display:none !important; }\n.class-material-row { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; border-bottom:1px solid #eee; padding:.25rem 0; }\n.class-material-row .class-material { flex:1 1 12rem; border:0; }\n.class-download { flex:none; background:#5b3fd6; color:#fff; border-radius:.6rem; padding:.45rem .9rem; font-size:.85rem; font-weight:600; text-decoration:none; }\n.class-request { margin-top:6px; }\n.class-chip { display:block; width:100%; box-sizing:border-box; margin:0; padding:3px 8px; border:1px solid transparent; border-radius:999px; font:inherit; font-size:11px; font-weight:600; line-height:1.5; text-align:center; }\nbutton.class-chip { cursor:pointer; }\n.class-request-btn { background:#5b3fd6; color:#fff; }\n.class-request-wait { background:#fffbeb; border-color:#f59e0b; color:#92400e; }\n.class-reply-btn { background:#fff; border-color:#dc2626; color:#b91c1c; }\n#pending-work-list .class-reply-btn { margin-top:6px; }\n.teacher-dialog.class-small { width:min(19rem, calc(100vw - 3rem)); padding:.9rem; font-size:.82rem; }\n.teacher-dialog.class-small h3 { font-size:.9rem; }\n.class-small .teacher-dialog-hint { margin-bottom:.4rem; font-size:.75rem; }\n.class-small label { font-size:.75rem; }\n.class-small textarea { font-size:.82rem; }\n.class-small .teacher-tool-button { padding:.25rem .7rem; font-size:.75rem; }\n.class-small .class-reply-item { padding:.4rem .55rem; font-size:.8rem; }\n.class-small .class-reply-item span { font-size:.8rem; }\n.class-rejected { margin-top:.6rem; }\n.class-rejected summary { cursor:pointer; font-size:.82rem; font-weight:600; color:#6b7280; }\n.class-nav { display:flex; flex:1 0 100%; min-width:0; gap:.5rem; overflow-x:auto; padding:2px; }\n.class-nav button { flex:1 0 auto; white-space:nowrap; background:#fff; border:1px solid #e9d5ff; color:#7e22ce; border-radius:.75rem; padding:.5rem 1rem; font:inherit; font-size:.875rem; font-weight:600; cursor:pointer; box-shadow:0 1px 2px rgba(0,0,0,.05); }\n.class-nav button:hover { background:#faf5ff; }\nbody.exam-active #contact-teacher { display:none !important; }\n.class-nav-holder { flex:1 0 100%; min-width:0; }\n.class-nav.is-stuck { position:fixed; top:0; left:0; right:0; z-index:40; box-sizing:border-box; justify-content:safe center; padding:.5rem .75rem; background:linear-gradient(135deg,#6a4ae6,#3b278f); box-shadow:0 6px 18px rgba(34,27,58,.25); }\n.class-nav.is-stuck button { flex:0 0 auto; }\n.class-nav-count { display:inline-block; min-width:1.3rem; margin-left:.4rem; padding:0 .35rem; border-radius:999px; background:#dc2626; color:#fff; font-size:.75rem; line-height:1.3rem; text-align:center; }\n.class-nav-count.hidden { display:none; }\n#teacher-dashboard .teacher-card, #teacher-dashboard .teacher-card-block, #teacher-exam-panel { scroll-margin-top:4.5rem; }";
  document.head.appendChild(style);
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(text, cls, onClick) {
    var b = h("button", cls, text);
    b.type = "button";
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }
  function rpc(name, params) {
    if (!window.__SUPABASE_RPC) return Promise.reject(new Error("ยังไม่ได้เชื่อมต่อฐานข้อมูล"));
    return window.__SUPABASE_RPC(name, params || {});
  }
  function token() { try { return sessionStorage.getItem("teacherToken") || ""; } catch (e) { return ""; } }
  function teacherRpc(name, params) { return rpc(name, Object.assign({ p_token: token() }, params)); }
  function friendly(e) {
    return /class_[a-z_]+/.test(e.message) && /find|exist|schema/i.test(e.message)
      ? "ยังไม่ได้ติดตั้งฐานข้อมูล ให้รันไฟล์ class-features.sql ใน Supabase ก่อน"
      : e.message;
  }
  function toast(message, kind) {
    var box = $("exam-toast-box");
    if (!box) { box = h("div"); box.id = "exam-toast-box"; document.body.appendChild(box); }
    var t = h("div", "exam-toast " + (kind || ""), message);
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  }
  function openDialog(title, hint) {
    var dlg = h("dialog", "teacher-dialog class-dialog");
    dlg.appendChild(h("h3", "", title));
    if (hint) dlg.appendChild(h("p", "teacher-dialog-hint", hint));
    var body = h("div");
    var actions = h("div", "teacher-dialog-actions");
    actions.appendChild(button("ปิด", "teacher-tool-button", function () { dlg.close(); }));
    dlg.appendChild(body);
    dlg.appendChild(actions);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    return { dlg: dlg, body: body, actions: actions };
  }
  function materialRow(m) {
    var link = h("a", "class-material");
    if (/^https:\/\//i.test(m.url)) link.href = m.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(h("span", "class-material-kind", KINDS[m.kind] || KINDS.other));
    link.appendChild(h("span", "class-material-title", m.title));
    return link;
  }

  function downloadUrl(url) {
    var m = url.match(/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]+)/i);
    if (m) return "https://drive.google.com/uc?export=download&id=" + m[1];
    m = url.match(/^https:\/\/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/i);
    if (m) return "https://docs.google.com/" + m[1] + "/d/" + m[2] + (m[1] === "presentation" ? "/export/pdf" : "/export?format=pdf");
    return /^https:\/\/[^?#]+\.(pdf|docx?|pptx?|xlsx?|zip|jpe?g|png)([?#]|$)/i.test(url) ? url : "";
  }
  function studentMaterialRow(item) {
    var row = h("div", "class-material-row");
    row.appendChild(materialRow(item));
    var file = downloadUrl(item.url);
    if (file || /^https:\/\//i.test(item.url)) {
      var a = h("a", "class-download", file ? "ดาวน์โหลด" : "เปิดดู");
      a.href = file || item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      row.appendChild(a);
    }
    return row;
  }

  /* ---------- นักเรียน ---------- */
  var student = null;   // { subject, room, studentId }
  var requests = [];
  var loadSeq = 0;

  function studentParams(extra) {
    return Object.assign({ p_subject: student.subject, p_room: student.room, p_student_id: student.studentId }, extra);
  }

  // คำตอบ "ไม่อนุมัติ" ล่าสุดของงานนั้น (ถ้ามี)
  function rejectedReply(title) {
    var all = requests.filter(function (r) { return r.work_title === title; });
    var mine = all[all.length - 1];
    if (!mine || mine.status !== "rejected") return null;
    return {
      title: title,
      text: mine.reply || "ยังไม่พบงาน กรุณาติดต่อครู"
    };
  }
  function showReply(reply) {
    var d = openDialog("ไม่อนุมัติ");
    d.dlg.classList.add("class-small");
    var item = h("div", "class-reply-item");
    item.appendChild(h("strong", "", reply.title));
    item.appendChild(h("span", "", reply.text));
    d.body.appendChild(item);
    d.actions.appendChild(button("แจ้งครูอีกครั้ง", "teacher-tool-button is-primary", function () {
      d.dlg.close();
      openRequest(reply.title);
    }));
  }

  function replyButton(reply) {
    return button("ไม่อนุมัติ · กดดูเหตุผล", "class-chip class-reply-btn", function () { showReply(reply); });
  }

  function decorateCards() {
    if (!student) return;
    document.querySelectorAll('#assignment-grid > [data-pending="true"]').forEach(function (card) {
      var title = card.dataset.name;
      var mine = requests.filter(function (r) { return r.work_title === title; }).pop();
      var state = mine ? mine.status + "|" + mine.reply : "none";
      var old = card.querySelector(".class-request");
      if (old && old.dataset.state === state) return;
      if (old) old.remove();
      var box = h("div", "class-request");
      box.dataset.state = state;
      var reply = rejectedReply(title);
      if (mine && mine.status === "pending") box.appendChild(h("span", "class-chip class-request-wait", "รออนุมัติ"));
      else if (reply) box.appendChild(replyButton(reply));
      else box.appendChild(button("ส่งแล้วแต่ยังค้าง? แจ้งครู", "class-chip class-request-btn", function () { openRequest(title); }));
      card.appendChild(box);
    });
    // ป๊อปอัปงานค้าง: ป้าย "ไม่อนุมัติ" ใต้งานนั้น
    document.querySelectorAll("#pending-work-list .pending-work-name").forEach(function (name) {
      var item = name.parentElement;
      var old = item.querySelector(".class-reply-btn");
      if (old) old.remove();
      var reply = rejectedReply(name.textContent);
      if (reply) item.appendChild(replyButton(reply));
    });
  }

  function openRequest(title) {
    var who = student;
    var d = openDialog("แจ้งครูตรวจสอบ", title);
    d.dlg.classList.add("class-small");
    var label = h("label", "", "บอกครูว่าส่งเมื่อไร หรือส่งทางไหน");
    var note = h("textarea");
    note.rows = 3;
    note.maxLength = 300;
    note.placeholder = "เช่น ส่งสมุดที่โต๊ะครูเมื่อวันจันทร์";
    label.appendChild(note);
    d.body.appendChild(label);
    var msg = h("p", "teacher-dialog-message");
    msg.setAttribute("role", "alert");
    d.body.appendChild(msg);
    var send = button("ส่งคำขอ", "teacher-tool-button is-primary", function () {
      if (who !== student) { d.dlg.close(); return; }
      send.disabled = true;
      rpc("class_submit_request", studentParams({ p_work_title: title, p_note: note.value.trim() })).then(function () {
        d.dlg.close();
        toast("แจ้งครูเรียบร้อยแล้ว");
        return loadRequests();
      }).catch(function (e) { send.disabled = false; msg.textContent = friendly(e); });
    });
    d.actions.appendChild(send);
  }

  function loadRequests() {
    var seq = loadSeq;
    return rpc("class_my_requests", studentParams()).then(function (list) {
      if (seq !== loadSeq) return;
      requests = Array.isArray(list) ? list : [];
      decorateCards();
    }).catch(function () {});
  }

  function loadStudentMaterials() {
    var list = $("materials-list");
    if (!list) return;
    var seq = loadSeq;
    list.replaceChildren(h("p", "class-empty", "กำลังโหลด..."));
    rpc("class_list_materials", { p_subject: student.subject, p_room: student.room }).then(function (items) {
      if (seq !== loadSeq) return;
      list.replaceChildren();
      if (!items.length) list.appendChild(h("p", "class-empty", "ยังไม่มีเอกสารสำหรับห้องนี้"));
      items.forEach(function (m) { list.appendChild(studentMaterialRow(m)); });
    }).catch(function () {
      if (seq === loadSeq) list.replaceChildren(h("p", "class-empty", "โหลดเอกสารไม่ได้"));
    });
  }

  window.addEventListener("student-loaded", function (event) {
    var d = event.detail || {};
    loadSeq++;
    student = { subject: String(d.subject), room: String(d.room), studentId: String(d.studentId) };
    requests = [];
    setTimeout(function () {
      var section = $("materials-section");
      if (section) section.classList.remove("hidden");
      decorateCards(); loadRequests(); loadStudentMaterials();
    }, 0);
  });

  document.addEventListener("click", function (event) {
    var item = event.target.closest && event.target.closest("[data-section]");
    var section = $("materials-section");
    if (!item || !section || !student) return;
    var wanted = item.dataset.section;
    section.classList.toggle("hidden", wanted !== "all" && wanted !== "materials-section");
    if (wanted !== "materials-section") return;
    ["info-card", "announcements-section", "online-exam-section", "assignment-section", "summary-section", "exam-section", "grade-section"].forEach(function (id) {
      var other = document.querySelector('[data-template-id="' + id + '"]') || $(id);
      if (other) other.classList.add("hidden");
    });
    var results = $("results");
    if (results) results.classList.remove("hidden");
    $("main-menu").classList.add("hidden");
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- ครู: คำขอตรวจสอบ ---------- */
  function subjectName(key) { return window.teacherSubjectLabel ? window.teacherSubjectLabel(key) : key; }
  function roomName(subject, room) {
    var r = (window.teacherRoomData || []).filter(function (x) { return x.subject === subject && String(x.room) === String(room); })[0];
    return (r && r.roomLabel) || room;
  }

  function loadTeacherRequests() {
    var card = $("teacher-requests-card");
    var list = $("teacher-requests-list");
    if (!card || !token()) return Promise.resolve();
    return teacherRpc("class_teacher_requests").then(function (items) {
      $("teacher-requests-count").textContent = String(items.length);
      $("teacher-requests-count").classList.toggle("hidden", !items.length);
      setNavCount(items.length);
      list.replaceChildren();
      if (!items.length) list.appendChild(h("p", "class-empty", "ไม่มีคำขอที่รอตรวจ"));
      items.forEach(function (q) { list.appendChild(requestRow(q)); });
      return loadRejected();
    }).catch(function (e) { list.replaceChildren(h("p", "class-empty", friendly(e))); });
  }

  function rejectedBox() {
    var box = $("class-rejected");
    if (box) return box;
    box = h("details", "class-rejected");
    box.id = "class-rejected";
    box.appendChild(h("summary"));
    box.appendChild(h("div"));
    $("teacher-requests-card").appendChild(box);
    return box;
  }

  function loadRejected() {
    var box = rejectedBox();
    var summary = box.firstChild, list = box.lastChild;
    return teacherRpc("class_teacher_rejected").then(function (items) {
      box.classList.toggle("hidden", !items.length);
      summary.textContent = "เหตุผลที่ไม่อนุมัติ (" + items.length + ")";
      list.replaceChildren();
      items.forEach(function (q) {
        var row = h("div", "class-row");
        row.appendChild(requestInfo(q, "เหตุผล: " + (q.reply || "(ไม่ได้ระบุ)")));
        var del = button("ลบเหตุผล", "teacher-tool-button", function () {
          askYes("ลบเหตุผลนี้? นักเรียนจะไม่เห็น “ไม่อนุมัติ” อีก และแจ้งครูใหม่ได้", function () {
          del.disabled = true;
          teacherRpc("class_teacher_delete_rejection", { p_id: q.id }).then(loadRejected)
            .catch(function (e) { del.disabled = false; toast(friendly(e), "warn"); });
        });});
        row.appendChild(del);
        list.appendChild(row);
      });
    }).catch(function () {
      box.classList.remove("hidden");
      summary.textContent = "เหตุผลที่ไม่อนุมัติ";
      list.replaceChildren(h("p", "class-empty", "โหลดไม่ได้ ถ้ายังไม่ได้รัน class-update.sql ให้รันใน Supabase ก่อน"));
    });
  }

  function setNavCount(n) {
    var badge = document.querySelector(".class-nav-count");
    if (!badge) return;
    badge.textContent = String(n);
    badge.classList.toggle("hidden", !n);
  }

  function requestInfo(q, extra) {
    var info = h("div", "class-row-info");
    info.appendChild(h("p", "class-row-title", (q.student_no ? "เลขที่ " + q.student_no + " " : "") + (q.student_name || q.student_id)));
    info.appendChild(h("p", "class-row-meta", subjectName(q.subject) + " ห้อง " + roomName(q.subject, q.room) + " · " + q.work_title));
    if (extra) info.appendChild(h("p", "class-row-note", extra));
    return info;
  }

  function requestRow(q) {
    var row = h("div", "class-row");
    row.appendChild(requestInfo(q, q.note ? "“" + q.note + "”" : ""));
    var act = h("div", "class-row-actions");
    function lock(on) { act.querySelectorAll("button").forEach(function (b) { b.disabled = on; }); }
    function fail(e) { lock(false); toast(friendly(e), "warn"); }
    function approve(status) {
      lock(true);
      var params = { p_subject: q.subject, p_room: q.room };
      teacherRpc("dash_teacher_get_room_work", params).then(function (work) {
        var found = (work.assignments || []).filter(function (a) { return String(a.title).trim() === String(q.work_title).trim(); });
        if (found.length !== 1) throw new Error("จับคู่ชื่องานไม่ได้ ให้แก้สถานะในหน้า “จัดการงาน” แล้วกด “ไม่อนุมัติ” พร้อมแจ้งนักเรียน");
        return teacherRpc("dash_teacher_update_work_status", Object.assign({ p_student_id: q.student_id, p_assign_id: found[0].id, p_status: status }, params));
      }).then(function (res) {
        if (res && res.success === false) throw new Error(res.message || "บันทึกสถานะไม่สำเร็จ");
        return teacherRpc("class_teacher_resolve_request", { p_id: q.id, p_status: "approved", p_reply: "" });
      }).then(function () {
        toast("บันทึกสถานะงานแล้ว");
        return loadTeacherRequests();
      }).catch(fail);
    }
    act.appendChild(button("ส่งแล้ว", "teacher-tool-button is-primary", function () { approve("submitted"); }));
    act.appendChild(button("ส่งช้า", "teacher-tool-button", function () { approve("late"); }));
    act.appendChild(button("ไม่อนุมัติ", "teacher-tool-button", function () {
      var ask = window.AppUI
        ? window.AppUI.prompt({ title: "ไม่อนุมัติคำขอ", label: "ข้อความถึงนักเรียน", value: "ยังไม่พบงาน กรุณานำมาส่งอีกครั้ง", okText: "ส่งข้อความ", multiline: true })
        : Promise.resolve(prompt("ข้อความถึงนักเรียน", "ยังไม่พบงาน กรุณานำมาส่งอีกครั้ง"));
      ask.then(function (reply) {
        if (reply === null) return;
        lock(true);
        teacherRpc("class_teacher_resolve_request", { p_id: q.id, p_status: "rejected", p_reply: reply.trim() })
          .then(loadTeacherRequests).catch(fail);
      });
    }));
    row.appendChild(act);
    return row;
  }

  /* ---------- ครู: สุ่มชื่อ / จัดกลุ่ม ---------- */
  function shuffle(a) {
    var out = a.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function openPicker() {
    var room = window.teacherSelectedRoom;
    if (!room) return;
    var d = openDialog("สุ่มเรียกชื่อและจัดกลุ่ม", subjectName(room.subject) + " ห้อง " + roomName(room.subject, room.room));
    d.body.appendChild(h("p", "class-empty", "กำลังโหลดรายชื่อ..."));
    teacherRpc("dash_teacher_get_room_work", { p_subject: room.subject, p_room: String(room.room) }).then(function (work) {
      drawPicker(d, work.students || []);
    }).catch(function (e) { d.body.replaceChildren(h("p", "class-empty", e.message)); });
  }

  function drawPicker(d, students) {
    d.body.replaceChildren();
    if (!students.length) { d.body.appendChild(h("p", "class-empty", "ห้องนี้ไม่มีรายชื่อนักเรียน")); return; }
    function label(s) { return (s.number ? s.number + ". " : "") + (s.name || s.id); }

    var details = h("details");
    var summary = h("summary");
    details.appendChild(summary);
    var checks = h("div", "teacher-check-list");
    var boxes = students.map(function (s) {
      var l = h("label");
      var cb = h("input"); cb.type = "checkbox"; cb.checked = true;
      l.appendChild(cb); l.appendChild(document.createTextNode(label(s)));
      checks.appendChild(l);
      return { cb: cb, s: s };
    });
    details.appendChild(checks);
    d.body.appendChild(details);
    function present() { return boxes.filter(function (b) { return b.cb.checked; }).map(function (b) { return b.s; }); }
    function updateSummary() { summary.textContent = "ร่วมสุ่ม " + present().length + "/" + students.length + " คน (กดเพื่อเอาคนที่ไม่มาออก)"; }
    checks.addEventListener("change", updateSummary);
    updateSummary();

    // สุ่มชื่อ (ไม่ซ้ำจนกว่าจะครบทุกคน)
    var picked = [];
    var result = h("p", "class-picked", "—");
    result.setAttribute("aria-live", "polite");
    var left = h("p", "teacher-dialog-hint");
    var pickRow = h("div", "class-controls");
    pickRow.appendChild(button("สุ่มชื่อ", "teacher-tool-button is-primary", function () {
      var pool = present().filter(function (s) { return picked.indexOf(s) === -1; });
      if (!pool.length) { left.textContent = present().length ? "ถูกเรียกครบแล้ว กด “เริ่มรอบใหม่”" : "ไม่มีรายชื่อให้สุ่ม"; return; }
      var s = pool[Math.floor(Math.random() * pool.length)];
      picked.push(s);
      result.textContent = label(s);
      left.textContent = "เหลือยังไม่ถูกเรียก " + (pool.length - 1) + " คน";
    }));
    pickRow.appendChild(button("เริ่มรอบใหม่", "teacher-tool-button", function () {
      picked = []; result.textContent = "—"; left.textContent = "";
    }));
    d.body.appendChild(result);
    d.body.appendChild(pickRow);
    d.body.appendChild(left);

    // จัดกลุ่ม (แสดงเฉพาะเลขที่)
    function numberOf(s) {
      var n = s.number != null ? s.number : (s.no != null ? s.no : (s.studentNumber != null ? s.studentNumber : s["เลขที่"]));
      return n == null || n === "" ? "รหัส " + s.id : String(n);
    }
    function numberLabel(s) { var n = numberOf(s); return /^รหัส/.test(n) ? n : "เลขที่ " + n; }
    d.body.appendChild(h("h4", "class-subhead", "จัดกลุ่ม"));
    var groupRow = h("div", "class-controls");
    var mode = h("select"); mode.setAttribute("aria-label", "วิธีจัดกลุ่ม");
    mode.appendChild(new Option("จำนวนกลุ่ม", "count"));
    mode.appendChild(new Option("คนต่อกลุ่ม (ไม่เกิน)", "size"));
    var num = h("input"); num.type = "number"; num.min = 1; num.value = 5; num.setAttribute("aria-label", "จำนวน");
    var groups = [];
    var out = h("div", "class-groups");
    var copy = button("คัดลอก", "teacher-tool-button", function () {
      var text = groups.map(function (g, i) { return "กลุ่ม " + (i + 1) + ": เลขที่ " + g.map(numberOf).join(", "); }).join("\n\n");
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        function () { toast("คัดลอกรายชื่อกลุ่มแล้ว"); },
        function () { toast("คัดลอกไม่ได้ กรุณาเลือกข้อความเอง", "warn"); });
    });
    copy.disabled = true;
    groupRow.appendChild(mode);
    groupRow.appendChild(num);
    groupRow.appendChild(button("จัดกลุ่ม", "teacher-tool-button is-primary", function () {
      var people = shuffle(present());
      var n = Math.floor(Number(num.value));
      if (!people.length || !(n >= 1)) { toast("กรุณาใส่ตัวเลขตั้งแต่ 1", "warn"); return; }
      var k = Math.min(people.length, mode.value === "count" ? n : Math.ceil(people.length / n));
      groups = [];
      for (var i = 0; i < k; i++) groups.push([]);
      people.forEach(function (s, i) { groups[i % k].push(s); });
      out.replaceChildren();
      groups.forEach(function (g, i) {
        var box = h("div", "class-group");
        box.appendChild(h("strong", "", "กลุ่ม " + (i + 1) + " (" + g.length + " คน)"));
        g.sort(function (x, y) { return (Number(numberOf(x)) || 0) - (Number(numberOf(y)) || 0); });
        g.forEach(function (s) { box.appendChild(h("span", "", numberLabel(s))); });
        out.appendChild(box);
      });
      copy.disabled = false;
    }));
    groupRow.appendChild(copy);
    d.body.appendChild(groupRow);
    d.body.appendChild(out);
  }

  /* ---------- ครู: คลังเอกสาร ---------- */
  function openMaterials() {
    var room = window.teacherSelectedRoom;
    if (!room) return;
    var subject = room.subject, roomKey = String(room.room);
    var d = openDialog("เอกสารประกอบการเรียน", subjectName(subject) + " ห้อง " + roomName(subject, roomKey));

    function field(text, input) { var l = h("label", "", text); l.appendChild(input); d.body.appendChild(l); return input; }
    var title = field("ชื่อเอกสาร", h("input")); title.maxLength = 150;
    var url = field("ลิงก์ (Google Drive, Slides, YouTube ฯลฯ)", h("input")); url.type = "url"; url.placeholder = "https://";
    var kind = field("ประเภท", h("select"));
    Object.keys(KINDS).forEach(function (k) { kind.appendChild(new Option(KINDS[k], k)); });
    d.body.appendChild(h("p", "teacher-dialog-hint", "เพิ่มให้ห้อง (ถ้าเป็นไฟล์ใน Drive ให้ตั้งแชร์ “ทุกคนที่มีลิงก์”)"));
    var checks = h("div", "teacher-check-list");
    var rooms = (window.teacherRoomData || []).filter(function (r) { return r.subject === subject; });
    var boxes = rooms.map(function (r) {
      var l = h("label");
      var cb = h("input"); cb.type = "checkbox"; cb.checked = String(r.room) === roomKey;
      l.appendChild(cb); l.appendChild(document.createTextNode("ห้อง " + (r.roomLabel || r.room)));
      checks.appendChild(l);
      return { cb: cb, room: String(r.room) };
    });
    d.body.appendChild(checks);
    var msg = h("p", "teacher-dialog-message");
    msg.setAttribute("role", "alert");
    var add = button("+ เพิ่มเอกสาร", "teacher-tool-button is-primary", function () {
      var targets = boxes.filter(function (b) { return b.cb.checked; }).map(function (b) { return b.room; });
      if (!title.value.trim()) { msg.textContent = "กรุณาใส่ชื่อเอกสาร"; return; }
      if (!/^https:\/\/\S+$/i.test(url.value.trim())) { msg.textContent = "ลิงก์ต้องขึ้นต้นด้วย https://"; return; }
      if (!targets.length) { msg.textContent = "กรุณาเลือกห้องอย่างน้อย 1 ห้อง"; return; }
      add.disabled = true;
      teacherRpc("class_teacher_add_material", { p_subject: subject, p_rooms: targets, p_title: title.value.trim(), p_url: url.value.trim(), p_kind: kind.value })
        .then(function () {
          msg.textContent = "เพิ่มให้ " + targets.length + " ห้องแล้ว";
          title.value = ""; url.value = "";
          return refresh();
        }).catch(function (e) { msg.textContent = friendly(e); })
        .then(function () { add.disabled = false; });
    });
    d.body.appendChild(add);
    d.body.appendChild(msg);
    d.body.appendChild(h("h4", "class-subhead", "เอกสารของห้องนี้"));
    var list = h("div");
    d.body.appendChild(list);

    function refresh() {
      return rpc("class_list_materials", { p_subject: subject, p_room: roomKey }).then(function (items) {
        list.replaceChildren();
        if (!items.length) list.appendChild(h("p", "class-empty", "ยังไม่มีเอกสาร"));
        items.forEach(function (m) {
          var row = h("div", "class-row");
          row.appendChild(materialRow(m));
          var del = button("ลบ", "teacher-tool-button", function () {
            askYes("ลบ “" + m.title + "” ออกจากห้องนี้?", function () {
            del.disabled = true;
            teacherRpc("class_teacher_delete_material", { p_id: m.id }).then(refresh)
              .catch(function (e) { del.disabled = false; toast(friendly(e), "warn"); });
          });});
          row.appendChild(del);
          list.appendChild(row);
        });
      }).catch(function (e) { list.replaceChildren(h("p", "class-empty", friendly(e))); });
    }
    refresh();
  }

  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target : null;
    if (!t) return;
    if (t.closest("#teacher-open-picker")) openPicker();
    if (t.closest("#teacher-open-materials")) openMaterials();
    if (t.closest("#teacher-requests-refresh")) loadTeacherRequests();
  });

  /* ---------- ครู: แถบเมนูลัดในส่วนหัว ---------- */
  var MENU = [
    ["ภาพรวมสถานะงานทุกห้อง", "teacher-overview-card"],
    ["สถิติเชิงลึก", "teacher-analytics-card"],
    ["ข้อสอบออนไลน์", "exam"],
    ["เลือกห้องเรียนจัดการ", "teacher-room-selection"],
    ["ตรวจสอบสำหรับครู", "teacher-review-card"],
    ["ประวัติการเข้าดูของนักเรียน", "teacher-viewlog-card"]
  ];

  function isOpen(id) { var n = $(id); return !!n && !n.classList.contains("hidden"); }

  // กลับหน้าหลักของครูก่อน ไม่ว่าจะอยู่หน้าข้อสอบ หน้าห้อง หรือหน้าสถิติรายวิชา
  function goHome(done) {
    function finish() {
      if (isOpen("teacher-room-detail") && $("teacher-room-back")) $("teacher-room-back").click();
      var back = document.querySelector("#teacher-analytics .analytics-back");
      if (back) back.click();
      if (done) done();
    }
    function closeExam() {
      if (window.__examClosePanel) window.__examClosePanel();
      else $("teacher-exam-panel").classList.add("hidden");
    }
    if (isOpen("teacher-exam-panel")) {
      var editing = document.querySelector("#teacher-exam-panel .tex-foot");
      if (editing) {
        askYes("ออกจากหน้าแก้ไขข้อสอบ? สิ่งที่ยังไม่บันทึกจะหายไป", function () { closeExam(); finish(); });
        return false;
      }
      closeExam();
    }
    finish();
    return true;
  }

  // โหมดแสดงทีละหัวข้อ: "ภาพรวม" = แสดงทุกหัวข้อ, ปุ่มอื่น = แสดงเฉพาะหัวข้อนั้น
  var FOCUS_KEY = "teacherMenuFocus";
  var SHOW_ALL = "teacher-overview-card";
  var FOCUS_CARDS = {
    "teacher-analytics-card": "teacher-analytics-card",
    "exam": "teacher-exam-entry",
    "teacher-review-card": "teacher-review-card",
    "teacher-room-selection": "teacher-room-selection",
    "teacher-viewlog-card": "teacher-viewlog-card"
  };

  function installFocusStyle() {
    var cards = ["teacher-overview-card", "teacher-analytics-card", "teacher-exam-entry",
      "teacher-review-card", "teacher-room-selection", "teacher-viewlog-card"];
    var rules = [];
    Object.keys(FOCUS_CARDS).forEach(function (key) {
      var base = '#teacher-dashboard[data-focus="' + key + '"]:not([data-page="room"]):not([data-page="exam"]) #';
      cards.forEach(function (id) {
        if (id !== FOCUS_CARDS[key]) rules.push(base + id + "{display:none!important}");
      });
    });
    // script.js ซ่อนการ์ดประวัติเมื่อการ์ดเลือกห้องไม่แสดง จึงต้องบังคับให้แสดงในโหมดนี้
    rules.push('#teacher-dashboard[data-focus="teacher-viewlog-card"]:not([data-page="room"]):not([data-page="exam"]) #teacher-viewlog-card{display:block!important}');
    rules.push('.class-nav button[aria-current="page"]{background:#f3e8ff;border-color:#a855f7;box-shadow:0 0 0 2px #c084fc}');
    var st = document.createElement("style");
    st.textContent = rules.join("\n");
    document.head.appendChild(st);
  }

  function setFocus(target) {
    var dash = $("teacher-dashboard");
    if (!dash) return;
    var key = FOCUS_CARDS[target] ? target : "";
    if (key) dash.dataset.focus = key; else delete dash.dataset.focus;
    try {
      if (key) sessionStorage.setItem(FOCUS_KEY, key);
      else sessionStorage.removeItem(FOCUS_KEY);
    } catch (e) {}
    document.querySelectorAll(".class-nav button").forEach(function (b, i) {
      if (MENU[i][1] === (key || SHOW_ALL)) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }

  function goTo(target) {
    goHome(function () {
      setFocus(target);
      window.scrollTo(0, 0);
      setTimeout(function () {
        if (target === "exam" && $("teacher-exam-open")) $("teacher-exam-open").click();
        window.scrollTo(0, 0);
      }, 60);
    });
  }

  function buildTeacherMenu() {
    var header = document.querySelector("#teacher-dashboard > div > header");
    if (!header || header.querySelector(".class-nav")) return;
    var nav = h("nav", "class-nav");
    nav.setAttribute("aria-label", "เมนูหน้าครู");
    MENU.forEach(function (item) {
      var b = button(item[0], "", function () { goTo(item[1]); });
      if (item[1] === "teacher-review-card") b.appendChild(h("span", "class-nav-count hidden"));
      nav.appendChild(b);
    });
    var holder = h("div", "class-nav-holder");
    holder.appendChild(nav);
    header.appendChild(holder);

    // เลื่อนพ้นส่วนหัวแล้วให้แถบลอยติดด้านบน (holder กันหน้ากระตุก)
    function stick() {
      var box = holder.getBoundingClientRect();
      var on = box.height > 0 && box.top < 0;
      if (on === nav.classList.contains("is-stuck")) return;
      holder.style.height = on ? box.height + "px" : "";
      nav.classList.toggle("is-stuck", on);
    }
    window.addEventListener("scroll", stick, { passive: true });
    window.addEventListener("resize", stick);
  }
  buildTeacherMenu();
  installFocusStyle();
  var savedFocus = "";
  try { savedFocus = sessionStorage.getItem(FOCUS_KEY) || ""; } catch (e) {}
  setFocus(savedFocus);
  window.addEventListener("teacherLoginSuccess", function () { setFocus(""); });
  document.addEventListener("click", function (event) {
    var b = event.target.closest ? event.target.closest("button") : null;
    if (!b) return;
    // ออกจากระบบ หรือกด "กลับหน้าหลัก" ในหน้าข้อสอบ = กลับมาแสดงทุกหัวข้อ
    if (b.id === "teacher-dashboard-logout" ||
        (b.closest("#teacher-exam-panel") && b.textContent.indexOf("กลับหน้าหลัก") !== -1)) setFocus("");
  }, true);

  var dash = $("teacher-dashboard");
  if (dash) {
    new MutationObserver(function () {
      if (!dash.classList.contains("hidden")) loadTeacherRequests();
    }).observe(dash, { attributes: true, attributeFilter: ["class"] });
    if (!dash.classList.contains("hidden")) loadTeacherRequests();
    setInterval(function () {
      if (!dash.classList.contains("hidden") && !document.hidden) loadTeacherRequests();
    }, 60000);
  }
})();
