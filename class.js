/* =====================================================
   แจ้งขอตรวจสอบ · สุ่มชื่อ/จัดกลุ่ม · คลังเอกสารประกอบการเรียน
   ต้องโหลดหลัง script.js (ใช้ window.__SUPABASE_RPC)
   ===================================================== */
(function () {
  "use strict";

  var KINDS = { sheet: "📄 ใบความรู้", slide: "📊 สไลด์", video: "🎬 คลิป", other: "🔗 อื่น ๆ" };

  function $(id) { return document.getElementById(id); }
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

  /* ---------- นักเรียน ---------- */
  var student = null;   // { subject, room, studentId }
  var requests = [];
  var loadSeq = 0;

  function studentParams(extra) {
    return Object.assign({ p_subject: student.subject, p_room: student.room, p_student_id: student.studentId }, extra);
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
      if (mine && mine.status === "pending") box.appendChild(h("span", "class-request-wait", "⏳ แจ้งครูแล้ว รอตรวจสอบ"));
      else {
        if (mine && mine.status === "rejected") box.appendChild(h("p", "class-request-reply", "ครูตรวจแล้ว: " + (mine.reply || "ยังไม่พบงาน กรุณาติดต่อครู")));
        box.appendChild(button("ส่งแล้วแต่ยังขึ้นค้าง? แจ้งครู", "class-request-btn", function () { openRequest(title); }));
      }
      card.appendChild(box);
    });
  }

  function openRequest(title) {
    var who = student;
    var d = openDialog("แจ้งครูตรวจสอบ", title);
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
      items.forEach(function (m) { list.appendChild(materialRow(m)); });
    }).catch(function () {
      if (seq === loadSeq) list.replaceChildren(h("p", "class-empty", "โหลดเอกสารไม่ได้"));
    });
  }

  window.addEventListener("student-loaded", function (event) {
    var d = event.detail || {};
    loadSeq++;
    student = { subject: String(d.subject), room: String(d.room), studentId: String(d.studentId) };
    requests = [];
    setTimeout(function () { decorateCards(); loadRequests(); loadStudentMaterials(); }, 0);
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
      list.replaceChildren();
      if (!items.length) list.appendChild(h("p", "class-empty", "ไม่มีคำขอที่รอตรวจ"));
      items.forEach(function (q) { list.appendChild(requestRow(q)); });
    }).catch(function (e) { list.replaceChildren(h("p", "class-empty", friendly(e))); });
  }

  function requestRow(q) {
    var row = h("div", "class-row");
    var info = h("div", "class-row-info");
    info.appendChild(h("p", "class-row-title", (q.student_no ? "เลขที่ " + q.student_no + " " : "") + (q.student_name || q.student_id)));
    info.appendChild(h("p", "class-row-meta", subjectName(q.subject) + " ห้อง " + roomName(q.subject, q.room) + " · " + q.work_title));
    if (q.note) info.appendChild(h("p", "class-row-note", "“" + q.note + "”"));
    row.appendChild(info);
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
      var reply = prompt("ข้อความถึงนักเรียน", "ยังไม่พบงาน กรุณานำมาส่งอีกครั้ง");
      if (reply === null) return;
      lock(true);
      teacherRpc("class_teacher_resolve_request", { p_id: q.id, p_status: "rejected", p_reply: reply.trim() })
        .then(loadTeacherRequests).catch(fail);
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
    pickRow.appendChild(button("🎲 สุ่มชื่อ", "teacher-tool-button is-primary", function () {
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

    // จัดกลุ่ม
    d.body.appendChild(h("h4", "class-subhead", "จัดกลุ่ม"));
    var groupRow = h("div", "class-controls");
    var mode = h("select"); mode.setAttribute("aria-label", "วิธีจัดกลุ่ม");
    mode.appendChild(new Option("จำนวนกลุ่ม", "count"));
    mode.appendChild(new Option("คนต่อกลุ่ม (ไม่เกิน)", "size"));
    var num = h("input"); num.type = "number"; num.min = 1; num.value = 5; num.setAttribute("aria-label", "จำนวน");
    var groups = [];
    var out = h("div", "class-groups");
    var copy = button("คัดลอก", "teacher-tool-button", function () {
      var text = groups.map(function (g, i) { return "กลุ่ม " + (i + 1) + "\n" + g.map(label).join("\n"); }).join("\n\n");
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
        g.forEach(function (s) { box.appendChild(h("span", "", label(s))); });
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
            if (!confirm("ลบ “" + m.title + "” ออกจากห้องนี้?")) return;
            del.disabled = true;
            teacherRpc("class_teacher_delete_material", { p_id: m.id }).then(refresh)
              .catch(function (e) { del.disabled = false; toast(friendly(e), "warn"); });
          });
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
