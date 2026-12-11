/* เพิ่ม/อัปเดตรายชื่อนักเรียนในห้องที่มีอยู่ โดยวางจาก Excel/Google Sheets (เฉพาะผู้ดูแลระบบ) */
(function () {
  "use strict";

  function token() { try { return sessionStorage.getItem("teacherToken") || ""; } catch (e) { return ""; } }
  function isAdmin() { try { return sessionStorage.getItem("teacherRole") === "admin"; } catch (e) { return false; } }

  function parse(text) {
    var rows = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var cols = (line.indexOf("\t") !== -1 ? line.split("\t") : line.split(",")).map(function (c) { return c.trim(); });
      if (/^(เลขที่|ลำดับ|no\.?)$/i.test(cols[0]) && /รหัส/.test(cols[1] || "")) return; // ข้ามแถวหัวตาราง
      rows.push(cols);
    });
    return rows;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function open() {
    var room = window.teacherSelectedRoom;
    if (!room) { alert("กรุณาเลือกห้องก่อน"); return; }
    var subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;

    var dlg = document.getElementById("teacher-import-dialog");
    if (dlg) dlg.remove();
    dlg = el("dialog", "teacher-dialog");
    dlg.id = "teacher-import-dialog";
    var form = el("form");
    form.method = "dialog";
    form.appendChild(el("h3", "", "เพิ่ม/อัปเดตรายชื่อนักเรียน"));
    form.appendChild(el("p", "teacher-dialog-hint", subj + " ห้อง " + room.room));
    form.appendChild(el("p", "teacher-dialog-hint",
      "วางจาก Excel/Google Sheets แถวละ 1 คน เรียงคอลัมน์: เลขที่, รหัสนักเรียน, ชื่อ-นามสกุล, ชื่อเล่น (ไม่บังคับ) " +
      "รหัสที่มีอยู่แล้วจะถูกอัปเดตชื่อ/เลขที่ รหัสใหม่จะถูกเพิ่ม ระบบไม่ลบนักเรียนคนใดออก"));
    var ta = el("textarea");
    ta.rows = 10;
    ta.style.width = "100%";
    ta.placeholder = "1\t53504\tด.ช.สมชาย ใจดี\tชาย\n2\t53366\tด.ญ.สมหญิง รักเรียน";
    form.appendChild(ta);
    var info = el("p", "teacher-dialog-message");
    info.setAttribute("aria-live", "polite");
    form.appendChild(info);
    var actions = el("div", "teacher-dialog-actions");
    var cancel = el("button", "teacher-tool-button", "ปิด"); cancel.type = "button";
    var ok = el("button", "teacher-tool-button is-primary", "นำเข้า"); ok.type = "submit";
    actions.append(cancel, ok);
    form.appendChild(actions);
    dlg.appendChild(form);
    document.body.appendChild(dlg);

    function check() {
      var rows = parse(ta.value);
      var bad = rows.filter(function (r) { return r.length < 3 || !r[1] || !r[2]; }).length;
      info.textContent = rows.length ? ("พบ " + rows.length + " แถว" + (bad ? " • แถวที่ไม่ครบ (ต้องมีรหัสและชื่อ) " + bad + " แถว" : " • พร้อมนำเข้า")) : "";
      return { rows: rows, bad: bad };
    }
    ta.addEventListener("input", check);
    cancel.addEventListener("click", function () { dlg.close(); dlg.remove(); });
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var c = check();
      if (!c.rows.length) { info.textContent = "กรุณาวางรายชื่อก่อน"; return; }
      if (c.bad) { info.textContent = "มี " + c.bad + " แถวที่ข้อมูลไม่ครบ กรุณาแก้ก่อน"; return; }
      if (!confirm("นำเข้า " + c.rows.length + " รายการ ไปที่ " + subj + " ห้อง " + room.room + " ใช่ไหม")) return;
      ok.disabled = true;
      info.textContent = "กำลังนำเข้า...";
      try {
        var res = await supabaseRpc("dash_teacher_import_students", {
          p_token: token(), p_subject: room.subject, p_room: String(room.room), p_students: c.rows
        });
        alert(res.message || "นำเข้าเรียบร้อย");
        dlg.close(); dlg.remove();
        var refresh = document.getElementById("teacher-overview-refresh");
        if (refresh) refresh.click();
      } catch (err) {
        info.textContent = err.message || "นำเข้าไม่สำเร็จ";
        ok.disabled = false;
      }
    });
    dlg.showModal();
    ta.focus();
  }

  function ensureButton() {
    var del = document.getElementById("teacher-delete-room");
    var btn = document.getElementById("teacher-import-students");
    if (!del) return;
    if (!btn) {
      btn = el("button", "rounded-xl border border-purple-200 px-4 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50", "📥 เพิ่ม/อัปเดตรายชื่อ");
      btn.type = "button";
      btn.id = "teacher-import-students";
      btn.addEventListener("click", open);
      del.parentNode.insertBefore(btn, del);
    }
    btn.classList.toggle("hidden", !isAdmin());
  }
  setInterval(ensureButton, 800);
})();
