/* สำรองข้อมูลทุกห้องเป็นไฟล์ Excel ไฟล์เดียว: งาน + คะแนน (ห้องละ 2 ชีต) + ผลสอบทั้งหมด (1 ชีต) */
(function () {
  "use strict";
  var XLSX_URL = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
  var STATUS = { submitted: "ส่งแล้ว", late: "ส่งช้า", missing: "ยังไม่ส่ง", absent: "ไม่มาโรงเรียน", no_permission: "ไม่มีสิทธิ์ส่ง" };

  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = XLSX_URL;
      s.onload = function () { window.XLSX ? resolve(window.XLSX) : reject(new Error("โหลดตัวสร้างไฟล์ Excel ไม่สำเร็จ")); };
      s.onerror = function () { reject(new Error("โหลดตัวสร้างไฟล์ Excel ไม่สำเร็จ (ตรวจอินเทอร์เน็ต)")); };
      document.head.appendChild(s);
    });
  }

  function token() { try { return sessionStorage.getItem("teacherToken") || ""; } catch (e) { return ""; } }

  function sheetName(wb, raw) {
    var base = String(raw).replace(/[:\\\/?*\[\]]/g, "-").trim().slice(0, 28) || "sheet";
    var name = base, n = 2;
    while (wb.SheetNames.indexOf(name) >= 0) name = base.slice(0, 26) + "-" + n++;
    return name;
  }

  function addSheet(XLSX, wb, name, rows) {
    var ws = XLSX.utils.aoa_to_sheet(rows);
    var widths = [];
    rows.slice(0, 60).forEach(function (r) {
      r.forEach(function (c, i) { widths[i] = Math.max(widths[i] || 6, Math.min(String(c == null ? "" : c).length + 2, 40)); });
    });
    ws["!cols"] = widths.map(function (w) { return { wch: w }; });
    XLSX.utils.book_append_sheet(wb, ws, sheetName(wb, name));
  }

  function roomName(r) {
    var subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject;
    return subj + " " + (r.roomLabel || r.room_label || r.label || r.room);
  }

  async function run(btn) {
    var rooms = (window.teacherRoomData || []).slice();
    if (!rooms.length) { alert("ยังไม่มีข้อมูลห้อง กรุณารอให้หน้าครูโหลดเสร็จก่อน"); return; }
    if (!confirm("สำรองข้อมูลทุกห้อง (" + rooms.length + " ห้อง) เป็นไฟล์ Excel ไฟล์เดียว ใช่ไหม\nอาจใช้เวลาสักครู่")) return;
    var old = btn.textContent;
    btn.disabled = true;
    try {
      btn.textContent = "กำลังเตรียม...";
      var XLSX = await loadXlsx();
      var wb = XLSX.utils.book_new();
      var tk = token();
      var problems = [];

      for (var i = 0; i < rooms.length; i++) {
        var r = rooms[i];
        btn.textContent = "กำลังสำรอง " + (i + 1) + "/" + rooms.length + "...";
        var label = roomName(r);
        try {
          var work = await supabaseRpc("dash_teacher_get_room_work", { p_token: tk, p_subject: r.subject, p_room: String(r.room) });
          var as = work.assignments || [];
          var rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(as.map(function (a) { return a.title; }))];
          (work.students || []).forEach(function (s) {
            rows.push([s.number || "", s.id || "", s.name || ""].concat(as.map(function (a, k) {
              var st = (s.statuses || [])[k] || "missing";
              var d = Number((s.deltas || [])[k] || 0);
              return (STATUS[st] || st) + (st === "submitted" && d ? " " + (d > 0 ? "+" : "") + d : "");
            })));
          });
          addSheet(XLSX, wb, label + " งาน", rows);
        } catch (e) { problems.push(label + " (งาน): " + e.message); }

        try {
          var sc = await supabaseRpc("dash_teacher_get_room_scores", { p_token: tk, p_subject: r.subject, p_room: String(r.room) });
          var cols = sc.columns || [];
          var srows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(cols.map(function (c) { return c.title; }))];
          (sc.students || []).forEach(function (s) {
            srows.push([s.number || "", s.id || "", s.name || ""].concat(cols.map(function (c) {
              var v = (s.scores || {})[c.column];
              if (v == null) return "";
              var t = String(v).trim();
              return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : t;
            })));
          });
          addSheet(XLSX, wb, label + " คะแนน", srows);
        } catch (e) { problems.push(label + " (คะแนน): " + e.message); }
      }

      // ผลสอบทุกห้องรวมในชีตเดียว
      try {
        btn.textContent = "กำลังสำรองผลสอบ...";
        var exams = await supabaseRpc("teacher_get_exams", { p_token: tk });
        var erows = [["ข้อสอบ", "วิชา", "ห้อง", "เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล", "สถานะ", "คะแนนข้อกา", "คะแนนข้อเขียน", "คะแนนรวม", "คะแนนเต็ม", "ตรวจแล้ว", "ครั้งที่ออกจากหน้าสอบ", "ส่งเมื่อ"]];
        for (var ei = 0; ei < (exams || []).length; ei++) {
          var ex = exams[ei];
          var asg = ex.assignments || [];
          for (var ai = 0; ai < asg.length; ai++) {
            var d = await supabaseRpc("teacher_get_monitor_data", { p_token: tk, p_assignment_id: asg[ai].id });
            (d.submissions || []).forEach(function (s) {
              erows.push([ex.title, asg[ai].subject, asg[ai].class_room, s.student_no || "", s.student_id || "", s.student_name || "",
                s.status === "submitted" ? "ส่งแล้ว" : "กำลังสอบ", Number(s.auto_score) || 0, Number(s.written_score) || 0,
                Number(s.total_score) || 0, Number(ex.total_points) || 0, s.is_graded ? "ใช่" : "ยัง",
                Number(s.tab_leave_count) || 0, s.submitted_at || ""]);
            });
          }
        }
        addSheet(XLSX, wb, "ผลสอบทุกห้อง", erows);
      } catch (e) { problems.push("ผลสอบ: " + e.message); }

      if (problems.length) {
        addSheet(XLSX, wb, "ข้อผิดพลาด", [["รายการที่สำรองไม่สำเร็จ"]].concat(problems.map(function (p) { return [p]; })));
      }

      var d0 = new Date(), pad = function (n) { return String(n).padStart(2, "0"); };
      var file = "สำรองข้อมูลทุกห้อง_" + d0.getFullYear() + "-" + pad(d0.getMonth() + 1) + "-" + pad(d0.getDate()) + ".xlsx";
      var out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      var url = URL.createObjectURL(new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      var link = document.createElement("a");
      link.href = url; link.download = file;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      alert(problems.length ? "สำรองเสร็จ แต่มี " + problems.length + " รายการไม่สำเร็จ (ดูชีต \"ข้อผิดพลาด\" ในไฟล์)" : "สำรองข้อมูลเรียบร้อย: " + file);
    } catch (e) {
      alert(e.message || "สำรองข้อมูลไม่สำเร็จ");
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  function ensureButton() {
    var logout = document.getElementById("teacher-dashboard-logout");
    if (!logout || document.getElementById("teacher-backup-all")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "teacher-backup-all";
    btn.className = logout.className;
    btn.textContent = "💾 สำรองทุกห้อง (Excel)";
    btn.addEventListener("click", function () { run(btn); });
    var wrap = document.createElement("div");
    wrap.className = "flex flex-wrap items-center gap-2";
    logout.parentNode.insertBefore(wrap, logout);
    wrap.append(btn, logout);
  }
  setInterval(ensureButton, 800);
})();
