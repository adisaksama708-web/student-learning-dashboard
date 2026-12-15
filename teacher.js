// teacher.js — หน้าครู (teacher.html)
function initTeacherLogin() {
  if (window.teacherLoginInitialized) return;
  window.teacherLoginInitialized = true;

  const loginForm = document.getElementById("teacher-login-form");
  const usernameInput = document.getElementById("teacher-username");
  const passwordInput = document.getElementById("teacher-password");
  const messageBox = document.getElementById("teacher-login-message");
  const modal = document.getElementById("teacher-login-modal");

  if (!loginForm || !usernameInput || !passwordInput || !messageBox) {
    console.error("ไม่พบองค์ประกอบ HTML ของระบบเข้าสู่ระบบครู");
    return;
  }

  function setMessage(message, color) {
    messageBox.textContent = message;
    messageBox.style.color = color || "#444";
  }

  let isSubmitting = false;

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSubmitting) return;

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
      setMessage("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน", "#dc2626");
      return;
    }

    isSubmitting = true;
    setMessage("กำลังตรวจสอบบัญชีครู...", "#2563eb");

    try {
      const data = await supabaseRpc("dash_teacher_login", {
        p_username: username,
        p_password: password
      });

      if (data && data.success === true && data.token) {
        try {
          sessionStorage.setItem("teacherToken", data.token);
          sessionStorage.setItem("teacherUsername", data.username || "");
          sessionStorage.setItem("teacherRole", data.role || "");
          sessionStorage.setItem(
            "teacherPermissions",
            JSON.stringify(data.permissions || [])
          );
        } catch (error) {
          setMessage("ไม่สามารถบันทึกข้อมูลการเข้าสู่ระบบได้", "#dc2626");
          return;
        }

        setMessage("เข้าสู่ระบบสำเร็จ", "#16a34a");
        passwordInput.value = "";

        window.dispatchEvent(
          new CustomEvent("teacherLoginSuccess", {
            detail: {
              username: data.username || "",
              role: data.role || "",
              permissions: data.permissions || []
            }
          })
        );

        if (modal) {
          modal.hidden = true;
          modal.style.display = "none";
          modal.classList.add("hidden");
        }

        const backdrop = document.getElementById("teacher-login-backdrop");
        if (backdrop) backdrop.classList.add("hidden");

        const openButton = document.getElementById("teacher-login-open");
        if (openButton) openButton.classList.add("hidden");
      } else {
        setMessage(
          (data && data.message) || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
          "#dc2626"
        );
        passwordInput.value = "";
      }
    } catch (error) {
      setMessage(error.message || "ไม่สามารถเชื่อมต่อระบบเข้าสู่ระบบได้", "#dc2626");
      passwordInput.value = "";
    } finally {
      isSubmitting = false;
    }
  });

  // ==========================================
  // TEACHER DASHBOARD - WORK SUMMARY
  // ==========================================

  window.renderTeacherWorkSummary = function(summary) {
    summary = summary || {};
    const elements = {
      totalWork: "teacher-overview-total-work",
      submitted: "teacher-overview-submitted",
      missing: "teacher-overview-missing",
      late: "teacher-overview-late",
      no_permission: "teacher-overview-no-permission"
    };

    Object.keys(elements).forEach(function(key) {
      const element = document.getElementById(elements[key]);
      if (element) {
        element.textContent = Number(summary[key] || 0).toLocaleString("th-TH");
      }
    });
  };

  window.teacherSubjectLabels = {};
  window.teacherSubjectLabel = function(subject) {
    return window.teacherSubjectLabels[subject] || subject;
  };

  window.renderTeacherRoomButtons = function(rooms) {
    const grid = document.getElementById("teacher-room-grid");
    if (!grid) return;
    grid.replaceChildren();

    const order = [];
    const groups = {};
    rooms.forEach(function(room) {
      if (!groups[room.subject]) { groups[room.subject] = []; order.push(room.subject); }
      groups[room.subject].push(room);
    });

    order.forEach(function(subjectKey) {
      const list = groups[subjectKey].slice().sort(function (a, b) {
        const x = parseFloat(a.room), y = parseFloat(b.room);
        if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
        return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
      });
      const section = document.createElement("div");
      section.className = "teacher-room-group";

      const heading = document.createElement("h3");
      heading.className = "teacher-room-group-title";
      heading.textContent = window.teacherSubjectLabel(subjectKey);
      const count = document.createElement("span");
      count.textContent = list.length + " ห้อง";
      heading.appendChild(count);
      section.appendChild(heading);

      const row = document.createElement("div");
      row.className = "grid grid-cols-1 gap-3 md:grid-cols-2";

      list.forEach(function(room, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "teacher-room-button rounded-2xl border border-purple-100 bg-white p-5 text-left shadow-sm transition hover:border-purple-400 hover:bg-purple-50" +
          (list.length % 2 === 1 && index === list.length - 1 ? " md:col-span-2" : "");
        button.dataset.subject = room.subject;
        button.dataset.room = room.room;

        const line = document.createElement("span");
        line.className = "flex items-center justify-between";
        const title = document.createElement("span");
        title.className = "block text-lg font-bold text-gray-800";
        title.textContent = "ห้อง " + (room.roomLabel || room.room);
        const arrow = document.createElement("span");
        arrow.className = "text-2xl text-purple-500";
        arrow.textContent = "›";
        line.append(title, arrow);
        button.appendChild(line);
        row.appendChild(button);
      });

      section.appendChild(row);
      grid.appendChild(section);
    });
  };

  window.updateTeacherOverviewTitle = function() {
    const title = document.getElementById("teacher-overview-title");
    if (!title) return;

    const selected = window.teacherSelectedRoom;
    if (selected) {
      title.textContent =
        "สถิติงาน" +
        window.teacherSubjectLabel(selected.subject) +
        " ห้อง " + selected.room;
    } else {
      title.textContent = "ภาพรวมสถานะงานทุกห้อง";
    }
  };

  window.renderCurrentTeacherSummary = function() {
    const selected = window.teacherSelectedRoom;
    if (selected) {
      const rooms = window.teacherRoomData || [];
      const roomData = rooms.find(function(item) {
        return String(item.subject || "").trim() === String(selected.subject || "").trim() &&
          String(item.room || "").trim() === String(selected.room || "").trim();
      });
      if (roomData) {
        window.renderTeacherWorkSummary(roomData.workSummary);
      }
    } else {
      window.renderTeacherWorkSummary(window.teacherOverviewSummary);
    }
    window.updateTeacherOverviewTitle();
  };

  let overviewLoading = false;

  async function requestTeacherOverview() {
    const token = sessionStorage.getItem("teacherToken");
    if (!token || overviewLoading) return;

    overviewLoading = true;
    try {
      const data = await supabaseRpc("dash_teacher_get_overview", { p_token: token });
      if (!data || !data.success) {
        const grid = document.getElementById("teacher-room-grid");
        if (grid) grid.textContent = (data && data.message) || "โหลดรายการห้องไม่สำเร็จ";
        return;
      }

      window.teacherSubjectLabels = data.subjectLabels || {};
      window.renderTeacherRoomButtons(data.rooms || []);
      window.teacherRoomData = data.rooms || [];
      window.teacherOverviewSummary = data.workSummary || {};
      window.renderCurrentTeacherSummary();

      const totalElement = document.getElementById("teacher-total-students");
      if (totalElement) {
        totalElement.textContent = Number(data.totalStudents || 0).toLocaleString("th-TH");
      }

      (data.rooms || []).forEach(function(room) {
        const button = document.querySelector(
          '.teacher-room-button[data-subject="' + room.subject + '"][data-room="' + room.room + '"]'
        );
        if (!button) return;

        let count = button.querySelector(".teacher-room-count");
        if (!count) {
          count = document.createElement("span");
          count.className = "teacher-room-count";
          count.style.display = "block";
          count.style.fontSize = "13px";
          count.style.color = "#64748b";
          count.style.marginTop = "5px";

          const title = button.querySelector(".text-lg");
          if (title) title.insertAdjacentElement("afterend", count);
        }

        count.textContent = Number(room.students || 0).toLocaleString("th-TH") + " คน";
      });

      if (window.teacherSelectedRoom) {
        window.refreshTeacherRoomDetail();
      }
    } catch (error) {
      console.error("ไม่สามารถเรียกข้อมูลภาพรวมได้", error);
      const grid = document.getElementById("teacher-room-grid");
      if (grid) grid.textContent = error.message || "โหลดรายการห้องไม่สำเร็จ";
    } finally {
      overviewLoading = false;
    }
  }

  window.addEventListener("teacherLoginSuccess", function() {
    requestTeacherOverview();
  });

  const overviewRefreshButton = document.getElementById("teacher-overview-refresh");
  if (overviewRefreshButton) {
    overviewRefreshButton.addEventListener("click", async function() {
      if (overviewLoading) return;
      overviewRefreshButton.disabled = true;
      overviewRefreshButton.textContent = "กำลังโหลด...";
      try {
        await requestTeacherOverview();
      } finally {
        overviewRefreshButton.disabled = false;
        overviewRefreshButton.textContent = "รีเฟรชข้อมูล";
      }
    });
  }

  window.refreshTeacherRoomDetail = function() {
    const selected = window.teacherSelectedRoom;
    if (!selected) return;

    const rooms = window.teacherRoomData || [];
    const selectedRoom = rooms.find(function(item) {
      return String(item.subject || "").trim() === String(selected.subject || "").trim() &&
        String(item.room || "").trim() === String(selected.room || "").trim();
    });

    if (!selectedRoom) return;

    const students = selectedRoom.studentList || [];
    const roomTotal = document.getElementById("teacher-room-total");
    const studentList = document.getElementById("teacher-student-list");
    const emptyMessage = document.getElementById("teacher-student-empty");

    if (roomTotal) {
      roomTotal.textContent = "นักเรียน " + students.length + " คน";
    }

    if (studentList) {
      studentList.replaceChildren();
      students.forEach(function(student, index) {
        const tr = document.createElement("tr");
        [
          index + 1,
          student.id || "-",
          student.name || "-",
          student.nickname || "-"
        ].forEach(function(value) {
          const td = document.createElement("td");
          td.className = "px-3 py-3 text-gray-700";
          td.textContent = value;
          tr.appendChild(td);
        });
        studentList.appendChild(tr);
      });
    }

    if (emptyMessage) {
      emptyMessage.classList.toggle("hidden", students.length > 0);
    }

    window.renderCurrentTeacherSummary();
  };
}

function startTeacherLoginSystem() {
  initTeacherLogin();

  const openButton = document.getElementById("teacher-login-open");
  const modal = document.getElementById("teacher-login-modal");
  const closeButton = document.getElementById("teacher-login-close");
  const backdrop = document.getElementById("teacher-login-backdrop");

  if (openButton && modal) {
    openButton.addEventListener("click", function () {
      modal.hidden = false;
      modal.style.display = "flex";
      modal.classList.remove("hidden");
      const bd = document.getElementById("teacher-login-backdrop");
      if (bd) bd.classList.remove("hidden");
    });
  }
  if (closeButton && modal) {
    closeButton.addEventListener("click", function () {
      modal.hidden = true;
      modal.style.display = "none";
      modal.classList.add("hidden");
    });
  }
  if (backdrop && modal) {
    backdrop.addEventListener("click", function () {
      modal.hidden = true;
      modal.style.display = "none";
      modal.classList.add("hidden");
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startTeacherLoginSystem);
} else {
  startTeacherLoginSystem();
}


// ==========================================
// TEACHER DASHBOARD - เปิดหน้าครูหลังเข้าสู่ระบบ
// ==========================================

(function () {
  window.addEventListener("teacherLoginSuccess", function (event) {
    const dashboard = document.getElementById("teacher-dashboard");
    if (!dashboard) return;
    dashboard.classList.remove("hidden");
    const welcome = document.getElementById("teacher-welcome");
    if (welcome) {
      welcome.textContent =
        "ยินดีต้อนรับ " + ((event.detail || {}).username || "ครูผู้สอน");
    }
    const studentMain = document.querySelector("main");
    if (studentMain) studentMain.classList.add("hidden");
    window.scrollTo(0, 0);
  });

  document.addEventListener("click", function (event) {
    const button = event.target.closest ? event.target.closest(".teacher-room-button") : null;

    if (button) {
      const subject = button.dataset.subject;
      const room = button.dataset.room;

      window.teacherSelectedRoom = { subject: subject, room: room };

      const rooms = window.teacherRoomData || [];
      const selectedRoom = rooms.find(function (item) {
        return String(item.subject || "").trim() === String(subject || "").trim() &&
          String(item.room || "").trim() === String(room || "").trim();
      });

      const detail = document.getElementById("teacher-room-detail");
      const selectionSection = document.getElementById("teacher-room-selection");
      const subjectLabel = document.getElementById("teacher-room-subject");
      const roomTitle = document.getElementById("teacher-room-title");
      const roomTotal = document.getElementById("teacher-room-total");
      const studentList = document.getElementById("teacher-student-list");
      const emptyMessage = document.getElementById("teacher-student-empty");

      if (!selectedRoom) {
        window.teacherSelectedRoom = null;
        alert("ยังไม่มีข้อมูลห้องนี้ กรุณารอสักครู่ หรือกดรีเฟรชข้อมูล");
        return;
      }

      const students = selectedRoom.studentList || [];
      window.renderCurrentTeacherSummary();

      if (subjectLabel) subjectLabel.textContent = window.teacherSubjectLabel(subject);
      if (roomTitle) roomTitle.textContent = "ห้อง " + room;
      if (roomTotal) roomTotal.textContent = "นักเรียน " + students.length + " คน";

      studentList.replaceChildren();
      students.forEach(function (student, index) {
        const tr = document.createElement("tr");
        [
          index + 1,
          student.id || "-",
          student.name || "-",
          student.nickname || "-"
        ].forEach(function (value) {
          const td = document.createElement("td");
          td.className = "px-3 py-3 text-gray-700";
          td.textContent = value;
          tr.appendChild(td);
        });
        studentList.appendChild(tr);
      });

      if (emptyMessage) emptyMessage.classList.toggle("hidden", students.length > 0);
      if (selectionSection) selectionSection.classList.add("hidden");

      detail.classList.remove("hidden");
      // ซ่อนการ์ดอื่น (รวมตารางรายชื่อประวัติการเข้าดู) ให้เสร็จก่อนเลื่อนหน้า
      // ไม่งั้นหน้าจะเลื่อนผ่านรายชื่อยาว ๆ แล้วค้างอยู่กลางหน้าเมื่อรายชื่อถูกซ่อนทีหลัง
      const dashboard = document.getElementById("teacher-dashboard");
      if (dashboard) dashboard.dataset.page = "room";
      document.getElementById("teacher-viewlog-card")?.classList.add("hidden");
      detail.scrollIntoView({ block: "start" });
      return;
    }

    if (event.target.closest && event.target.closest("#teacher-room-back")) {
      const detail = document.getElementById("teacher-room-detail");
      const selection = document.getElementById("teacher-room-selection");

      if (detail) detail.classList.add("hidden");
      if (selection) selection.classList.remove("hidden");

      window.teacherSelectedRoom = null;
      window.renderCurrentTeacherSummary();
      window.scrollTo(0, 0);
    }
  });
})();

// =====================================================
// TEACHER MANAGEMENT MENU
// =====================================================

(function () {
  function showTeacherView(view, shouldScroll = true) {
    const menu = document.getElementById("teacher-management-menu");
    const jobs = document.getElementById("teacher-jobs-view");
    const scores = document.getElementById("teacher-scores-view");

    if (!menu || !jobs || !scores) return;

    document.getElementById("teacher-messages-view")?.classList.toggle("hidden", view !== "messages");

    const detail = document.getElementById("teacher-room-detail");
    if (detail) detail.dataset.view = view;

    menu.classList.toggle("hidden", view !== "menu");
    jobs.classList.toggle("hidden", view !== "jobs");
    scores.classList.toggle("hidden", view !== "scores");

    if (shouldScroll) window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!target.closest) return;

    if (target.closest("#teacher-open-jobs")) showTeacherView("jobs");
    if (target.closest("#teacher-open-scores")) showTeacherView("scores");
    if (target.closest("#teacher-open-messages")) showTeacherView("messages");
    if (
      target.closest("#teacher-messages-back") ||
      target.closest("#teacher-jobs-back") ||
      target.closest("#teacher-scores-back") ||
      target.closest("#teacher-room-back")
    ) {
      showTeacherView("menu");
    }
  });
})();


// =====================================================
// TEACHER DASHBOARD - WORK & SCORE MANAGEMENT (SUPABASE)
// =====================================================

(function () {
  let lastWork = null;
  let lastScores = null;

  function downloadCsvFile(filename, rows) {
    const csv = "\uFEFF" + rows.map(function (row) {
      return row.map(function (val) {
        const str = String(val == null ? "" : val).replace(/"/g, '""');
        return '"' + str + '"';
      }).join(",");
    }).join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function getRoomDisplayLabel(room) {
    const found = (window.teacherRoomData || []).find(function (item) {
      return String(item.subject || "").trim() === String(room.subject || "").trim() &&
        String(item.room || "").trim() === String(room.room || "").trim();
    });
    return (found && found.roomLabel) ? String(found.roomLabel) : String(room.room || "");
  }

  function safeFilePart(text) {
    return String(text || "").trim().replace(/[\/\\:*?"<>|\s]+/g, "_");
  }

  function ensureExportButton(id, anchorId, fallbackContainer, onClick) {
    let btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "teacher-tool-button dl-btn";
      btn.textContent = "ส่งออก Excel (.csv)";
      const anchor = document.getElementById(anchorId);
      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(btn, anchor);
      } else if (fallbackContainer && fallbackContainer.parentElement) {
        const bar = document.createElement("div");
        bar.className = "mb-3 flex justify-end";
        bar.appendChild(btn);
        fallbackContainer.parentElement.insertBefore(bar, fallbackContainer);
      }
    }
    btn.onclick = onClick;
    return btn;
  }


  // ===================================================
  // PDF: สีตามสถานะ/คะแนน
  // ===================================================
  const PDF_STATUS = {
    missing:       { bg: "#ffffff", fg: "#374151", mark: "",        label: "ยังไม่ส่ง" },
    submitted:     { bg: "#93c47d", fg: "#1f2937", mark: "✓",       label: "ส่งแล้ว" },
    late:          { bg: "#ffe599", fg: "#78350f", mark: "ช้า",     label: "ส่งช้า" },
    absent:        { bg: "#e06666", fg: "#ffffff", mark: "ขาด",     label: "ไม่มาโรงเรียน" },
    no_permission: { bg: "#000000", fg: "#ffffff", mark: "—",       label: "ไม่มีสิทธิ์ส่ง" }
  };

  function pdfHeaderInfo(room) {
    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
    return { subj: subj, roomLabel: getRoomDisplayLabel(room) };
  }

  function exportTeacherWorkPdf() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const assignments = lastWork.assignments || [];
    const info = pdfHeaderInfo(lastWork.room);

    const headers = [{ t: "เลขที่" }, { t: "รหัส" }, { t: "ชื่อ-นามสกุล" }]
      .concat(assignments.map(function (a) { return { t: a.title, vertical: true }; }))
      .concat([{ t: "ส่งแล้ว", vertical: true }, { t: "ส่งช้า", vertical: true }, { t: "ยังไม่ส่ง", vertical: true }]);

    const rows = lastWork.students.map(function (student) {
      let done = 0, late = 0, miss = 0;
      const cells = [
        { t: studentNumber(student) },
        { t: student.id || "" },
        { t: student.name || "", left: true }
      ];
      assignments.forEach(function (a) {
        const raw = (student.statuses || [])[Number(a.column) - 5] || "missing";
        const st = PDF_STATUS[raw] || PDF_STATUS.missing;
        if (raw === "submitted") done++;
        else if (raw === "late") late++;
        else if (raw === "missing" || raw === "absent") miss++;
        const dl = Number((student.deltas || [])[Number(a.column) - 5] || 0);
        cells.push({ t: st.mark + (raw === "submitted" && dl ? (dl > 0 ? "+" : "") + dl : ""), bg: st.bg, fg: st.fg });
      });
      cells.push({ t: done }, { t: late }, { t: miss, fg: miss ? "#b91c1c" : "#111" });
      return cells;
    });

    window.__printPdf({
      title: "ตารางส่งงาน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "นักเรียน " + lastWork.students.length + " คน · งานทั้งหมด " + assignments.length + " รายการ",
      legend: Object.keys(PDF_STATUS).map(function (k) {
        return { bg: PDF_STATUS[k].bg, text: PDF_STATUS[k].label + (PDF_STATUS[k].mark ? " (" + PDF_STATUS[k].mark + ")" : "") };
      }),
      headers: headers,
      rows: rows,
      note: "ช่องสีแสดงสถานะการส่งงานเหมือนในระบบ — ในหน้าต่างพิมพ์ให้เลือกปลายทาง “บันทึกเป็น PDF” และเปิดตัวเลือก “กราฟิกพื้นหลัง” ถ้ามี"
    });
  }

  function exportTeacherScoresPdf() {
    if (!lastScores || !Array.isArray(lastScores.students) || lastScores.students.length === 0) {
      alert("ยังไม่มีข้อมูลคะแนนหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const columns = lastScores.columns || [];
    const regularCols = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const cfg = loadSumConfig(lastScores.room, regularCols);
    const includedCols = getIncludedRegularCols(regularCols, cfg);
    const info = pdfHeaderInfo(lastScores.room);

    const hasTotalDb = columns.some(function (c) { return isTotalColTitle(c.title); });
    const hasGradeDb = columns.some(function (c) { return isGradeColTitle(c.title); });
    const hasNeed4Db = columns.some(function (c) { return isNeed4ColTitle(c.title); });

    const headers = [{ t: "เลขที่" }, { t: "รหัส" }, { t: "ชื่อ-นามสกุล" }]
      .concat(columns.map(function (c) { return { t: c.title, vertical: true }; }));
    if (!hasTotalDb) headers.push({ t: "รวมคะแนน", vertical: true });
    if (!hasGradeDb) headers.push({ t: "เกรด", vertical: true });
    if (!hasNeed4Db) headers.push({ t: "เก็บเกรด 4 เพิ่มอีก", vertical: true });

    const rows = lastScores.students.map(function (student) {
      const total = calcTotalScore(student, includedCols);
      const grade = calcGradeFromTotal(total);
      const need4 = calcNeed4FromTotal(total);

      const cells = [
        { t: studentNumber(student) },
        { t: student.id || "" },
        { t: student.name || "", left: true }
      ];
      columns.forEach(function (col) {
        if (isTotalColTitle(col.title)) { cells.push({ t: total }); return; }
        if (isGradeColTitle(col.title)) { cells.push({ t: grade }); return; }
        if (isNeed4ColTitle(col.title)) { cells.push({ t: need4 }); return; }
        const raw = (student.scores || {})[col.column];
        const str = raw == null ? "" : String(raw).trim();
        cells.push({ t: str });
      });
      if (!hasTotalDb) cells.push({ t: total });
      if (!hasGradeDb) cells.push({ t: grade });
      if (!hasNeed4Db) cells.push({ t: need4 });
      return cells;
    });

    window.__printPdf({
      title: "ตารางคะแนน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "นักเรียน " + lastScores.students.length + " คน · คะแนน " + regularCols.length + " ช่อง (รวมเฉพาะช่องที่เลือกในหน้าจัดการคะแนน)",
      legend: [],
      headers: headers,
      rows: rows,
      note: ""
    });
  }

  function exportMissingReportPdf() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const assignments = lastWork.assignments || [];
    const info = pdfHeaderInfo(lastWork.room);
    const list = lastWork.students.map(function (st) {
      let done = 0, late = 0, noperm = 0;
      const missTitles = [];
      assignments.forEach(function (a) {
        const raw = (st.statuses || [])[Number(a.column) - 5] || "missing";
        if (raw === "submitted") done++;
        else if (raw === "late") { done++; late++; }
        else if (raw === "no_permission") noperm++;
        else missTitles.push(a.title);
      });
      return { st: st, done: done, late: late, miss: missTitles.length, titles: missTitles, total: assignments.length - noperm };
    }).sort(function (x, y) { return y.miss - x.miss; });

    const rows = list.map(function (r, i) {
      return [
        { t: i + 1 },
        { t: studentNumber(r.st) },
        { t: r.st.name || "", left: true },
        { t: r.done + "/" + r.total },
        { t: r.late },
        { t: r.miss, fg: r.miss ? "#b91c1c" : "#111", bg: r.miss >= 3 ? "#fee2e2" : "" },
        { t: r.titles.join(", "), left: true }
      ];
    });
    window.__printPdf({
      title: "รายงานงานค้างส่งรายคน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "เรียงจากค้างมากไปน้อย · งานทั้งหมด " + assignments.length + " รายการ",
      legend: [],
      headers: [{ t: "ที่" }, { t: "เลขที่" }, { t: "ชื่อ-นามสกุล" }, { t: "ส่งแล้ว" }, { t: "ส่งช้า" }, { t: "ค้าง" }, { t: "งานที่ค้าง" }],
      rows: rows,
      note: ""
    });
  }

  async function backupRoomCsv() {
    const room = selectedRoom();
    try {
      exportTeacherWorkExcel();
      const data = await sendTeacherAction("teacher_get_room_scores", room);
      const columns = data.columns || [];
      const students = data.students || [];
      const rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(columns.map(function (c) { return c.title; }))];
      students.forEach(function (s) {
        rows.push([studentNumber(s), s.id || "", s.name || ""].concat(columns.map(function (c) {
          const v = (s.scores || {})[c.column];
          return v == null ? "" : v;
        })));
      });
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      downloadCsvFile("สำรองคะแนน_" + safeFilePart(subj) + "_ห้อง_" + safeFilePart(getRoomDisplayLabel(room)) + ".csv", rows);
    } catch (error) { showError(error); }
  }


  function buildScoreRows(data) {
    const columns = data.columns || [];
    const rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(columns.map(function (c) { return c.title; }))];
    (data.students || []).forEach(function (s) {
      rows.push([studentNumber(s), s.id || "", s.name || ""].concat(columns.map(function (c) {
        const v = (s.scores || {})[c.column];
        return v == null ? "" : v;
      })));
    });
    return rows;
  }

  async function backupAllRooms() {
    const btn = document.getElementById("teacher-backup-all");
    const rooms = (window.teacherRoomData || []).slice();
    if (!rooms.length) { alert("ยังไม่มีรายการห้องเรียน กรุณารอโหลดหรือกดรีเฟรชก่อน"); return; }
    const oldText = btn ? btn.textContent : "";
    if (btn) btn.disabled = true;
    const sheets = [];
    const failed = [];
    try {
      for (let i = 0; i < rooms.length; i++) {
        const room = { subject: rooms[i].subject, room: rooms[i].room };
        const tag = (window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject) + " " + getRoomDisplayLabel(room);
        if (btn) btn.textContent = "กำลังสำรอง " + (i + 1) + "/" + rooms.length + "...";
        try {
          const work = await sendTeacherAction("teacher_get_room_work", room);
          const assignments = work.assignments || [];
          const students = work.students || [];
          sheets.push({ name: "งาน " + tag, rows: buildWorkRows({ room: room, assignments: assignments, students: students }) });
        } catch (e) { failed.push("งาน " + tag + ": " + e.message); }
        try {
          const sc = await sendTeacherAction("teacher_get_room_scores", room);
          sheets.push({ name: "คะแนน " + tag, rows: buildScoreRows(sc) });
        } catch (e) { failed.push("คะแนน " + tag + ": " + e.message); }
      }
      if (btn) btn.textContent = "กำลังดึงผลสอบ...";
      if (window.__examBackupData) {
        try {
          const exams = await window.__examBackupData();
          exams.forEach(function (x) {
            const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(x.subject) : x.subject;
            sheets.push({ name: "สอบ " + x.title + " " + subj + " " + getRoomDisplayLabel({ subject: x.subject, room: x.room }), rows: x.rows });
          });
        } catch (e) { failed.push("ผลสอบ: " + e.message); }
      }
      if (!sheets.length) { alert("สำรองไม่สำเร็จ ไม่พบข้อมูล\n" + failed.join("\n")); return; }

      const stamp = new Date().toISOString().slice(0, 10);
      const index = [["ชีต", "จำนวนแถว (รวมหัวตาราง)"]].concat(sheets.map(function (s) { return [s.name, s.rows.length]; }));
      if (failed.length) { index.push([""], ["ดึงข้อมูลไม่สำเร็จ"]); failed.forEach(function (f) { index.push([f]); }); }

      if (window.XLSX) {
        const wb = XLSX.utils.book_new();
        const used = {};
        function sheetName(raw) {
          let base = String(raw).replace(/[\[\]:*?\/\\]/g, "-").slice(0, 28) || "sheet";
          let name = base, n = 2;
          while (used[name.toLowerCase()]) name = base.slice(0, 26) + "_" + n++;
          used[name.toLowerCase()] = true;
          return name;
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(index), sheetName("สารบัญ"));
        sheets.forEach(function (s) { XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.rows), sheetName(s.name)); });
        XLSX.writeFile(wb, "สำรองทุกห้อง_" + stamp + ".xlsx");
      } else {
        // ไม่มี SheetJS: รวมเป็น CSV ไฟล์เดียว คั่นแต่ละส่วนด้วยแถวหัวข้อ
        let all = index.slice();
        sheets.forEach(function (s) { all.push([""], ["### " + s.name]); all = all.concat(s.rows); });
        downloadCsvFile("สำรองทุกห้อง_" + stamp + ".csv", all);
      }
      if (failed.length) alert("สำรองเสร็จ แต่บางส่วนดึงไม่สำเร็จ:\n" + failed.join("\n"));
    } catch (error) { showError(error); }
    finally { if (btn) { btn.disabled = false; btn.textContent = oldText; } }
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("#teacher-backup-all")) backupAllRooms();
  });


  // ===================================================
  // ส่งข้อความถึงนักเรียนที่ค้างงานทีเดียว
  // ===================================================
  async function getPendingStudents(room, minCount) {
    const work = await sendTeacherAction("teacher_get_room_work", room);
    const assigns = work.assignments || [];
    return (work.students || []).map(function (s) {
      const miss = assigns.filter(function (a) {
        const r = (s.statuses || [])[Number(a.column) - 5] || "missing";
        return r === "missing" || r === "absent";
      }).map(function (a) { return a.title; });
      return { student: s, miss: miss };
    }).filter(function (x) { return x.miss.length >= minCount; });
  }

  function fillPendingTemplate(tpl, item) {
    const names = item.miss.slice(0, 5).join(", ") + (item.miss.length > 5 ? " และอื่น ๆ" : "");
    return tpl.replace(/\{ชื่อ\}/g, item.student.name || "")
      .replace(/\{จำนวน\}/g, String(item.miss.length))
      .replace(/\{งาน\}/g, names);
  }

  function ensurePdfButton(id, afterId, onClick) {
    let btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "teacher-tool-button dl-btn";
      btn.textContent = "ดาวน์โหลด PDF";
      const after = document.getElementById(afterId);
      if (after && after.parentElement) after.insertAdjacentElement("afterend", btn);
    }
    btn.onclick = onClick;
    return btn;
  }

  function buildWorkRows(work) {
    const statusLabels = {
      missing: "ยังไม่ส่ง",
      submitted: "ส่งแล้ว",
      late: "ส่งช้า",
      absent: "ไม่มาโรงเรียน",
      no_permission: "ไม่มีสิทธิ์ส่ง"
    };

    const assignments = work.assignments || [];
    const header = [
      "ลำดับ",
      "เลขที่",
      "รหัสนักเรียน",
      "ชื่อ-นามสกุล"
    ].concat(
      assignments.map(function (a) { return a.title; }),
      ["ส่งตรงเวลา (งาน)", "ส่งช้า (งาน)", "รวมส่งแล้ว (งาน)", "ยังไม่ส่ง/ขาด (งาน)", "ไม่มีสิทธิ์ส่ง (งาน)"]
    );

    const rows = [header];

    work.students.forEach(function (student, index) {
      let submittedCount = 0;
      let lateCount = 0;
      let missingCount = 0;
      let noPermCount = 0;

      const workCells = assignments.map(function (a) {
        const raw = (student.statuses || [])[Number(a.column) - 5] || "missing";
        if (raw === "submitted") submittedCount++;
        else if (raw === "late") lateCount++;
        else if (raw === "no_permission") noPermCount++;
        else missingCount++;
        const dl = Number((student.deltas || [])[Number(a.column) - 5] || 0);
        return (statusLabels[raw] || raw) + (raw === "submitted" && dl ? " " + (dl > 0 ? "+" : "") + dl : "");
      });

      rows.push([
        index + 1,
        studentNumber(student),
        student.id || "",
        student.name || ""
      ].concat(workCells, [
        submittedCount,
        lateCount,
        submittedCount + lateCount,
        missingCount,
        noPermCount
      ]));
    });
    return rows;
  }

  function exportTeacherWorkExcel() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const rows = buildWorkRows(lastWork);
    const subjLabel = window.teacherSubjectLabel ? window.teacherSubjectLabel(lastWork.room.subject) : lastWork.room.subject;
    const roomLabel = getRoomDisplayLabel(lastWork.room);
    const filename = "รายการส่งงาน_" + safeFilePart(subjLabel) + "_ห้อง_" + safeFilePart(roomLabel) + ".csv";
    downloadCsvFile(filename, rows);
  }

  // ===================================================
  // FORMULA & SCORE TABLE HELPERS
  // ===================================================

  function isTotalColTitle(title) {
    return /^รวมคะแนน$/i.test(String(title || "").trim());
  }

  function isGradeColTitle(title) {
    return /^เกรด$/i.test(String(title || "").trim());
  }

  function isNeed4ColTitle(title) {
    return /เก็บเกรด\s*4/i.test(String(title || "").trim());
  }

  function isFormulaColTitle(title) {
    return isTotalColTitle(title) || isGradeColTitle(title) || isNeed4ColTitle(title);
  }

  function calcTotalScore(student, includedCols) {
    let sum = 0;
    includedCols.forEach(function (col) {
      const raw = (student.scores || {})[col.column];
      const str = raw == null ? "" : String(raw).trim();
      if (str !== "" && /^-?\d+(\.\d+)?$/.test(str)) {
        sum += Number(str);
      }
    });
    return Math.round(sum * 100) / 100;
  }

  // =IF(N4>=80,"4",IF(N4>=75,"3.5",IF(N4>=70,"3",IF(N4>=65,"2.5",IF(N4>=60,"2",IF(N4>=55,"1.5",IF(N4>=50,"1","0")))))))
  function calcGradeFromTotal(total) {
    const n = Number(total) || 0;
    if (n >= 80) return "4";
    if (n >= 75) return "3.5";
    if (n >= 70) return "3";
    if (n >= 65) return "2.5";
    if (n >= 60) return "2";
    if (n >= 55) return "1.5";
    if (n >= 50) return "1";
    return "0";
  }

  // =IF(AND((80-N4)>=0, (80-N4)<=80), 80-N4, 0)
  function calcNeed4FromTotal(total) {
    const n = Number(total) || 0;
    const diff = Math.round((80 - n) * 100) / 100;
    if (diff >= 0 && diff <= 80) return String(diff);
    return "0";
  }

  function getSumConfigKey(room) {
    return "teacherScoreSumCfg:" + room.subject + ":" + room.room;
  }

  function loadSumConfig(room, regularCols) {
    const colIds = regularCols.map(function (c) { return String(c.id); });
    const defaultExcluded = regularCols
      .filter(function (c) { return /ไม่รวม/.test(String(c.title || "")); })
      .map(function (c) { return String(c.id); });

    const fallback = {
      startIdx: 0,
      endIdx: Math.max(0, regularCols.length - 1),
      excludedIds: defaultExcluded
    };

    if (!regularCols.length) return fallback;

    try {
      const saved = JSON.parse(localStorage.getItem(getSumConfigKey(room)) || "null");
      if (!saved) return fallback;
      const excluded = new Set(
        (Array.isArray(saved.excludedIds) ? saved.excludedIds.map(String) : defaultExcluded)
          .filter(function (id) { return colIds.indexOf(id) !== -1; })
      );
      // ค่าเดิมที่เคยเลือกเป็นช่วง: ช่องนอกช่วงถือว่าไม่ถูกติ๊ก
      const startIdx = Math.max(0, Number(saved.startIdx) || 0);
      const endIdx = saved.endIdx == null ? regularCols.length - 1 : Number(saved.endIdx);
      regularCols.forEach(function (c, idx) {
        if (idx < startIdx || idx > endIdx) excluded.add(String(c.id));
      });
      return { startIdx: 0, endIdx: regularCols.length - 1, excludedIds: Array.from(excluded) };
    } catch (e) {
      return fallback;
    }
  }

  function saveSumConfig(room, cfg) {
    try {
      localStorage.setItem(getSumConfigKey(room), JSON.stringify(cfg));
    } catch (e) {}
  }

  function getIncludedRegularCols(regularCols, cfg) {
    if (!regularCols.length) return [];
    const excludedSet = new Set((cfg.excludedIds || []).map(String));
    return regularCols.filter(function (col, idx) {
      return idx >= cfg.startIdx && idx <= cfg.endIdx && !excludedSet.has(String(col.id));
    });
  }

  function exportTeacherScoresExcel() {
    if (!lastScores || !Array.isArray(lastScores.students) || lastScores.students.length === 0) {
      alert("ยังไม่มีข้อมูลคะแนนหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }

    const columns = lastScores.columns || [];
    const regularCols = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const cfg = loadSumConfig(lastScores.room, regularCols);
    const includedCols = getIncludedRegularCols(regularCols, cfg);

    const hasTotalDb = columns.some(function (c) { return isTotalColTitle(c.title); });
    const hasGradeDb = columns.some(function (c) { return isGradeColTitle(c.title); });
    const hasNeed4Db = columns.some(function (c) { return isNeed4ColTitle(c.title); });

    const extraHeaders = [];
    if (!hasTotalDb) extraHeaders.push("รวมคะแนน");
    if (!hasGradeDb) extraHeaders.push("เกรด");
    if (!hasNeed4Db) extraHeaders.push("เก็บเกรด 4 เพิ่มอีก");

    const header = ["ลำดับ", "เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"]
      .concat(columns.map(function (c) { return c.title; }))
      .concat(extraHeaders);

    const rows = [header];

    lastScores.students.forEach(function (student, index) {
      const total = calcTotalScore(student, includedCols);
      const grade = calcGradeFromTotal(total);
      const need4 = calcNeed4FromTotal(total);

      const scoreCells = columns.map(function (col) {
        if (isTotalColTitle(col.title)) return total;
        if (isGradeColTitle(col.title)) return grade;
        if (isNeed4ColTitle(col.title)) return Number(need4);

        const raw = (student.scores || {})[col.column];
        const str = raw == null ? "" : String(raw).trim();
        if (str !== "" && /^-?\d+(\.\d+)?$/.test(str)) return Number(str);
        return str;
      });

      const extraCells = [];
      if (!hasTotalDb) extraCells.push(total);
      if (!hasGradeDb) extraCells.push(grade);
      if (!hasNeed4Db) extraCells.push(Number(need4));

      rows.push([
        index + 1,
        studentNumber(student),
        student.id || "",
        student.name || ""
      ].concat(scoreCells, extraCells));
    });

    const subjLabel = window.teacherSubjectLabel ? window.teacherSubjectLabel(lastScores.room.subject) : lastScores.room.subject;
    const roomLabel = getRoomDisplayLabel(lastScores.room);
    const filename = "คะแนนเก็บ_" + safeFilePart(subjLabel) + "_ห้อง_" + safeFilePart(roomLabel) + ".csv";
    downloadCsvFile(filename, rows);
  }

  // ใช้โดย exam.js: คิดช่อง รวมคะแนน / เกรด / เก็บเกรด 4 ใหม่ หลังส่งคะแนนสอบเข้าตาราง
  window.__syncScoreFormulas = async function (room) {
    const data = await sendTeacherAction("teacher_get_room_scores", room);
    const columns = data.columns || [];
    const totalCol = columns.find(function (c) { return isTotalColTitle(c.title); });
    const gradeCol = columns.find(function (c) { return isGradeColTitle(c.title); });
    const need4Col = columns.find(function (c) { return isNeed4ColTitle(c.title); });
    if (!totalCol && !gradeCol && !need4Col) return;
    const regular = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const included = getIncludedRegularCols(regular, loadSumConfig(room, regular));
    for (const student of data.students || []) {
      const total = calcTotalScore(student, included);
      const targets = [[totalCol, String(total)], [gradeCol, calcGradeFromTotal(total)], [need4Col, calcNeed4FromTotal(total)]];
      for (const [col, value] of targets) {
        if (!col) continue;
        const old = (student.scores || {})[col.column];
        const oldText = old == null ? "" : String(old).trim();
        if (oldText === value || (oldText !== "" && Number(oldText) === Number(value))) continue;
        const res = await sendTeacherAction("teacher_update_score", { ...room, studentId: student.id, colId: col.id, score: value });
        if (res && res.success === false) throw new Error(res.message || "อัปเดตช่องรวมคะแนนไม่สำเร็จ");
      }
    }
  };

  async function sendTeacherAction(action, values = {}) {
    const token = sessionStorage.getItem("teacherToken") || "";
    const subject = values.subject || "";
    const room = values.room != null ? String(values.room) : "";

    switch (action) {
      case "teacher_get_room_work":
        return await supabaseRpc("dash_teacher_get_room_work", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_update_work_status":
        return await supabaseRpc("dash_teacher_update_work_status", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_student_id: String(values.studentId || ""),
          p_assign_id: values.assignId,
          p_status: values.status
        });

      case "teacher_update_work_all":
        return await supabaseRpc("dash_teacher_update_work_all", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_status: values.status
        });

      case "teacher_undo_work_all":
        return await supabaseRpc("dash_teacher_undo_work_all", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_undo_id: values.title
        });

      case "teacher_add_work":
        return await supabaseRpc("dash_teacher_add_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title
        });

      case "teacher_delete_work":
        return await supabaseRpc("dash_teacher_delete_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId
        });

      case "teacher_rename_work":
        return await supabaseRpc("dash_teacher_rename_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_new_title: values.newTitle
        });

      case "teacher_set_work_due":
        return await supabaseRpc("dash_teacher_set_work_due", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_due_date: values.newTitle || ""
        });

      case "teacher_get_room_scores":
        return await supabaseRpc("dash_teacher_get_room_scores", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_update_score":
        return await supabaseRpc("dash_teacher_update_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_student_id: String(values.studentId || ""),
          p_col_id: values.colId,
          p_score: values.score == null ? "" : String(values.score)
        });

      case "teacher_add_score":
        return await supabaseRpc("dash_teacher_add_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title
        });

      case "teacher_delete_score":
        return await supabaseRpc("dash_teacher_delete_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_col_id: values.colId
        });

      case "teacher_rename_score":
        return await supabaseRpc("dash_teacher_rename_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_col_id: values.colId,
          p_new_title: values.newTitle
        });

      case "teacher_get_room_messages":
        return await supabaseRpc("dash_teacher_get_room_messages", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_save_popup_title":
        return await supabaseRpc("dash_teacher_save_popup_title", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title || ""
        });

      case "teacher_save_message":
        return await supabaseRpc("dash_teacher_save_message", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_kind: values.title,
          p_student_id: String(values.studentId || ""),
          p_text: values.score == null ? "" : String(values.score)
        });

      case "teacher_create_room": {
        const parsed = typeof values.payload === "string" ? JSON.parse(values.payload) : values.payload;
        return await supabaseRpc("dash_teacher_create_room", {
          p_token: token,
          p_payload: parsed
        });
      }

      case "teacher_delete_room":
        return await supabaseRpc("dash_teacher_delete_room", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_confirm_room: String(values.title || "")
        });

      case "teacher_copy_works": {
        const parsed = typeof values.payload === "string" ? JSON.parse(values.payload) : values.payload;
        return await supabaseRpc("dash_teacher_copy_works", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_payload: parsed
        });
      }

      case "teacher_get_view_logs":
        return await supabaseRpc("dash_teacher_get_view_logs", { p_token: token });

      case "teacher_get_analytics":
        return await supabaseRpc("dash_teacher_get_analytics", {
          p_token: token
        });

      default:
        throw new Error("ไม่รู้จักคำสั่ง: " + action);
    }
  }

  function selectedRoom() {
    const room = window.teacherSelectedRoom;
    if (!room || !room.subject || !room.room) {
      throw new Error("กรุณาเลือกห้องเรียนก่อน");
    }
    return room;
  }

  function makeCell(text, className) {
    const td = document.createElement("td");
    td.className = className || "px-3 py-3 text-gray-700";
    td.textContent = text == null ? "" : String(text);
    return td;
  }

  function studentNumber(student) {
    return student.number ?? student.no ?? student.studentNumber ?? student["เลขที่"] ?? "-";
  }

  function makeHeaderRow(head, titles) {
    head.replaceChildren();
    const tr = document.createElement("tr");
    titles.forEach(function (title) {
      const th = document.createElement("th");
      th.className = "px-3 py-3 text-left text-sm font-semibold text-gray-700";
      th.textContent = title;
      tr.appendChild(th);
    });
    head.appendChild(tr);
  }

  function showError(error) {
    alert(error.message || "เกิดข้อผิดพลาด");
  }

  // ===================================================
  // LOAD WORK DATA - SELECT ONE WORK AT A TIME
  // ===================================================

  let selectedTeacherWorkColumn = null;
  const WORK_VIS_PREFIX = "__work__:";

  async function loadTeacherWork(selectedColumn) {
    try {
      const room = selectedRoom();
      const [data, visRes] = await Promise.all([
        sendTeacherAction("teacher_get_room_work", room),
        supabaseRpc("dash_get_score_visibility", {
          p_subject: room.subject,
          p_room: String(room.room)
        }).catch(function () { return { hidden: [] }; })
      ]);

      const head = document.getElementById("teacher-jobs-head");
      const body = document.getElementById("teacher-jobs-body");
      const cards = document.getElementById("teacher-work-cards");
      const selectedTitle = document.getElementById("teacher-selected-work-title");

      if (!head || !body || !cards) {
        throw new Error("ไม่พบส่วนแสดงรายการงานใน HTML");
      }

      const hiddenWorkSet = new Set(
        ((visRes && visRes.hidden) || [])
          .map(function (t) { return String(t).trim(); })
          .filter(function (t) { return t.startsWith(WORK_VIS_PREFIX); })
          .map(function (t) { return t.slice(WORK_VIS_PREFIX.length).trim(); })
      );

      const assignments = data.assignments || [];
      const students = data.students || [];
      lastWork = { room: room, assignments: assignments, students: students, hiddenWorkSet: hiddenWorkSet };
      ensureExportButton("teacher-export-jobs", "teacher-add-job", cards, exportTeacherWorkExcel);
      ensurePdfButton("teacher-pdf-jobs", "teacher-export-jobs", exportTeacherWorkPdf);
      ensurePdfButton("teacher-pdf-missing", "teacher-pdf-jobs", exportMissingReportPdf).textContent = "รายงานค้างส่งรายคน";
      ensurePdfButton("teacher-backup-room", "teacher-pdf-missing", backupRoomCsv).textContent = "สำรองทั้งห้อง (งาน+คะแนน)";

      const workVisControls = [];
      function updateWorkVisibilityControls() {
        workVisControls.forEach(function (item) {
          const isVisible = !hiddenWorkSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center rounded border border-blue-200 bg-blue-50 select-none"
            : "inline-flex cursor-pointer items-center rounded border border-gray-300 bg-white select-none";

          const textColor = isVisible ? "#1d4ed8" : "#6b7280";
          item.labelEl.style.setProperty("font-size", "11px", "important");
          item.labelEl.style.setProperty("font-weight", "400", "important");
          item.labelEl.style.setProperty("line-height", "1.2", "important");
          item.labelEl.style.setProperty("padding", "2px 6px", "important");
          item.labelEl.style.setProperty("gap", "4px", "important");
          item.labelEl.style.setProperty("color", textColor, "important");

          item.textEl.style.setProperty("font-size", "11px", "important");
          item.textEl.style.setProperty("font-weight", "400", "important");
          item.textEl.style.setProperty("line-height", "1.2", "important");
          item.textEl.style.setProperty("color", textColor, "important");
        });
      }

      async function setWorksVisibility(titles, hide) {
        await Promise.all(titles.map(function (title) {
          return supabaseRpc("dash_teacher_set_score_visibility", {
            p_token: sessionStorage.getItem("teacherToken") || "",
            p_subject: room.subject,
            p_room: String(room.room),
            p_col_title: WORK_VIS_PREFIX + title,
            p_is_hidden: hide
          });
        }));
        titles.forEach(function (title) {
          if (hide) hiddenWorkSet.add(title.trim());
          else hiddenWorkSet.delete(title.trim());
        });
        updateWorkVisibilityControls();
      }

      function createWorkVisCheckbox(title) {
        const visLabel = document.createElement("label");
        const visCheckbox = document.createElement("input");
        visCheckbox.type = "checkbox";
        visCheckbox.className = "cursor-pointer rounded border-gray-300 accent-blue-600";
        visCheckbox.style.setProperty("width", "11px", "important");
        visCheckbox.style.setProperty("height", "11px", "important");
        visCheckbox.style.setProperty("min-width", "11px", "important");
        visCheckbox.style.setProperty("min-height", "11px", "important");
        visCheckbox.style.setProperty("margin", "0", "important");
        const visText = document.createElement("span");
        visLabel.append(visCheckbox, visText);

        visLabel.addEventListener("click", function (e) { e.stopPropagation(); });
        visCheckbox.addEventListener("click", function (e) { e.stopPropagation(); });
        visCheckbox.addEventListener("change", async function (e) {
          e.stopPropagation();
          const nextHidden = !visCheckbox.checked;
          visCheckbox.disabled = true;
          try {
            await setWorksVisibility([title], nextHidden);
          } catch (error) {
            showError(error);
          } finally {
            visCheckbox.disabled = false;
            updateWorkVisibilityControls();
          }
        });

        workVisControls.push({ title: title, checkbox: visCheckbox, textEl: visText, labelEl: visLabel });
        return visLabel;
      }

      const addJobBtn = document.getElementById("teacher-add-job");
      const workCards = document.getElementById("teacher-work-cards");
      if (addJobBtn && workCards) {
        let visBar = document.getElementById("teacher-works-vis");
        if (!visBar) {
          visBar = document.createElement("div");
          visBar.id = "teacher-works-vis";
          workCards.insertAdjacentElement("beforebegin", visBar);
        }
        let showAllWorksBtn = document.getElementById("teacher-show-all-works");
        if (!showAllWorksBtn) {
          showAllWorksBtn = document.createElement("button");
          showAllWorksBtn.type = "button";
          showAllWorksBtn.id = "teacher-show-all-works";
          showAllWorksBtn.className = "rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50";
          showAllWorksBtn.textContent = "ให้นักเรียนเห็นทุกงาน";
          visBar.appendChild(showAllWorksBtn);
        }

        let hideAllWorksBtn = document.getElementById("teacher-hide-all-works");
        if (!hideAllWorksBtn) {
          hideAllWorksBtn = document.createElement("button");
          hideAllWorksBtn.type = "button";
          hideAllWorksBtn.id = "teacher-hide-all-works";
          hideAllWorksBtn.className = "rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50";
          hideAllWorksBtn.textContent = "ซ่อนทุกงานจากนักเรียน";
          visBar.appendChild(hideAllWorksBtn);
        }

        showAllWorksBtn.disabled = assignments.length === 0;
        hideAllWorksBtn.disabled = assignments.length === 0;

        const handleBulkWorksVisibility = async function (hide) {
          if (!assignments.length) return;
          showAllWorksBtn.disabled = true;
          hideAllWorksBtn.disabled = true;
          try {
            await setWorksVisibility(assignments.map(function (a) { return a.title; }), hide);
          } catch (err) {
            showError(err);
          } finally {
            showAllWorksBtn.disabled = assignments.length === 0;
            hideAllWorksBtn.disabled = assignments.length === 0;
          }
        };

        showAllWorksBtn.onclick = function () { handleBulkWorksVisibility(false); };
        hideAllWorksBtn.onclick = function () { handleBulkWorksVisibility(true); };
      }

      if (selectedColumn !== undefined && selectedColumn !== null) {
        selectedTeacherWorkColumn = Number(selectedColumn);
      }

      let selectedAssignment = assignments.find(function (item) {
        return Number(item.column) === Number(selectedTeacherWorkColumn);
      });

      if (!selectedAssignment && assignments.length > 0) {
        selectedAssignment = assignments[0];
        selectedTeacherWorkColumn = Number(selectedAssignment.column);
      }

      cards.replaceChildren();

      assignments.forEach(function (assignment) {
        const card = document.createElement("div");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.className =
          "teacher-work-card flex flex-col min-w-[180px] max-w-[260px] flex-1 cursor-pointer rounded-xl border text-left shadow-sm transition";
        card.style.setProperty("display", "flex", "important");
        card.style.setProperty("flex-direction", "column", "important");
        card.style.setProperty("padding", "10px 12px 5px 12px", "important");
        card.dataset.column = assignment.column;
        card.addEventListener("keydown", function (e) {
          if (e.target === card && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            loadTeacherWork(Number(assignment.column));
          }
        });

        const isSelected = Number(assignment.column) === Number(selectedTeacherWorkColumn);

        if (isSelected) {
          card.classList.add("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200");
        } else {
          card.classList.add("border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
        }

        const label = document.createElement("span");
        label.className = "block text-xs font-medium text-purple-600";
        label.textContent = isSelected ? "กำลังเลือกงานนี้" : "เลือกดูงาน";

        const title = document.createElement("span");
        title.className = "mt-2 block break-words text-base font-bold text-gray-800";
        title.textContent = assignment.title;

        card.appendChild(label);
        card.appendChild(title);

        const pending = document.createElement("span");
        pending.className = "teacher-card-pending";
        pending.dataset.column = assignment.column;
        card.appendChild(pending);

        const due = document.createElement("span");
        due.className = "teacher-card-due";
        due.dataset.column = assignment.column;
        card.appendChild(due);

        const visWrap = document.createElement("div");
        visWrap.className = "mt-auto";
        visWrap.style.setProperty("margin-top", "auto", "important");
        visWrap.style.setProperty("padding-top", "6px", "important");
        visWrap.style.setProperty("margin-bottom", "0", "important");
        visWrap.appendChild(createWorkVisCheckbox(assignment.title));
        card.appendChild(visWrap);

        cards.appendChild(card);
      });

      refreshWorkCards();
      setupWorkTools(room, selectedAssignment, body);

      const deleteJob = document.getElementById("teacher-delete-job");
      if (deleteJob) {
        deleteJob.classList.toggle("hidden", !selectedAssignment);
        deleteJob.onclick = selectedAssignment ? async function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          const done = await deleteTeacherColumn("teacher_delete_work", room, selectedAssignment, "งาน", deleteJob);
          if (done) {
            selectedTeacherWorkColumn = null;
            await loadTeacherWork();
          }
        } : null;
      }

      if (!selectedAssignment) {
        selectedTeacherWorkColumn = null;
        if (selectedTitle) selectedTitle.textContent = "ยังไม่มีงาน";
        head.replaceChildren();
        body.replaceChildren();
        updateWorkVisibilityControls();

        const tr = document.createElement("tr");
        const td = makeCell("ยังไม่มีงาน กรุณากดปุ่ม + เพิ่มงาน");
        td.colSpan = 5;
        tr.appendChild(td);
        body.appendChild(tr);
        return;
      }

      if (selectedTitle) selectedTitle.textContent = selectedAssignment.title;

      const titles = [
        "ลำดับ",
        "รหัสนักเรียน",
        "ชื่อ-นามสกุล",
        "เลขที่",
        selectedAssignment.title,
        "สรุป"
      ];

      makeHeaderRow(head, titles);
      body.replaceChildren();

      const table = head.closest("table");
      if (table) {
        table.classList.add("teacher-jobs-table");
        const wrapper = table.parentElement;
        if (wrapper) wrapper.classList.add("teacher-jobs-scroll");
      }

      const headerRow = head.querySelector("tr");
      if (headerRow) {
        const headerCells = headerRow.querySelectorAll("th, td");
        headerCells.forEach(function (cell, index) {
          if (index < 4) {
            cell.classList.add("teacher-sticky-col", "teacher-sticky-header", "teacher-sticky-" + index);
          } else {
            cell.classList.add("teacher-work-header");
          }
        });
      }

      const statusLabels = {
        missing: "ยังไม่ส่ง",
        submitted: "ส่งแล้ว",
        late: "ส่งช้า",
        absent: "ไม่มาโรงเรียน",
        no_permission: "ไม่มีสิทธิ์ส่ง"
      };

      function applyTeacherWorkStatusColor(select, status) {
        const statusColors = {
          missing: { background: "#ffffff", color: "#374151" },
          submitted: { background: "#93c47d", color: "#1f2937" },
          late: { background: "#ffe599", color: "#78350f" },
          absent: { background: "#e06666", color: "#ffffff" },
          no_permission: { background: "#000000", color: "#ffffff" }
        };
        const style = statusColors[status] || statusColors.missing;
        select.style.backgroundColor = style.background;
        select.style.color = style.color;
        select.style.borderColor = style.background;
      }

      const workHeader = headerRow && headerRow.children[4];
      if (workHeader) {
        const headerVisWrap = document.createElement("div");
        headerVisWrap.className = "mt-1 mb-1";
        headerVisWrap.appendChild(createWorkVisCheckbox(selectedAssignment.title));
        workHeader.appendChild(headerVisWrap);
      }

      updateWorkVisibilityControls();

      if (workHeader && students.length > 0) {
        const bulk = document.createElement("select");
        bulk.className = "teacher-bulk-status";
        bulk.setAttribute("aria-label", "ตั้งสถานะทั้งห้อง");
        bulk.add(new Option("ทั้งห้อง…", ""));
        Object.keys(statusLabels).forEach(function (status) {
          bulk.add(new Option(statusLabels[status] + "ทั้งห้อง", status));
        });

        bulk.addEventListener("change", async function () {
          const status = bulk.value;
          if (!status) return;

          if (body.querySelector(".teacher-saving")) {
            alert("กำลังบันทึกรายคนอยู่ กรุณารอสักครู่แล้วเลือกใหม่");
            bulk.value = "";
            return;
          }

          const filterNote = (document.getElementById("teacher-job-search")?.value.trim() ||
            document.getElementById("teacher-job-pending-only")?.checked)
            ? "\n(ใช้กับทั้งห้อง ไม่ใช่เฉพาะคนที่กรองอยู่)" : "";
          const skipNote = status === "submitted" || status === "late"
            ? "\n(คนที่ \"ไม่มีสิทธิ์ส่ง\" จะไม่ถูกเปลี่ยน)"
            : "";

          if (!confirm('ตั้ง "' + statusLabels[status] + '" ให้ทั้งห้อง ' + room.room +
              ' ในงาน "' + selectedAssignment.title + '" ใช่ไหม' + skipNote + filterNote)) {
            bulk.value = "";
            return;
          }

          const controls = [bulk, ...body.querySelectorAll("select")];
          controls.forEach(function (el) { el.disabled = true; });

          try {
            const result = await sendTeacherAction("teacher_update_work_all", {
              ...room,
              column: selectedAssignment.column,
              assignId: selectedAssignment.id,
              status: status
            });
            await loadTeacherWork(selectedAssignment.column);
            showUndoBar(result.message, result.undoId, room, selectedAssignment);
          } catch (error) {
            showError(error);
            controls.forEach(function (el) { el.disabled = false; });
            bulk.value = "";
          }
        });

        workHeader.appendChild(bulk);
      }

      students.forEach(function (student, index) {
        const tr = document.createElement("tr");
        tr.dataset.search = [index + 1, student.number, student.id, student.name].join(" ").toLowerCase();

        const studentValues = [
          index + 1,
          student.id,
          student.name,
          studentNumber(student)
        ];

        studentValues.forEach(function (value, columnIndex) {
          const td = makeCell(value);
          td.classList.add("teacher-sticky-col", "teacher-sticky-" + columnIndex);
          tr.appendChild(td);
        });

        const td = makeCell("");
        td.classList.add("teacher-work-cell");

        const select = document.createElement("select");
        select.className = "teacher-work-status";
        select.dataset.studentId = student.id;
        select.dataset.column = selectedAssignment.column;

        let current = (student.statuses || [])[selectedAssignment.column - 5] || "missing";

        Object.keys(statusLabels).forEach(function (status) {
          const option = document.createElement("option");
          option.value = status;
          option.textContent = statusLabels[status];
          select.appendChild(option);
        });

        select.value = current;
        applyTeacherWorkStatusColor(select, current);

        let queue = Promise.resolve();
        select.addEventListener("change", function () {
          const newValue = select.value;
          applyTeacherWorkStatusColor(select, newValue);
          select.classList.add("teacher-saving");

          queue = queue.then(async function () {
            try {
              await sendTeacherAction("teacher_update_work_status", {
                ...room,
                studentId: student.id,
                column: selectedAssignment.column,
                assignId: selectedAssignment.id,
                status: newValue
              });
              current = newValue;
              (student.statuses || (student.statuses = []))[selectedAssignment.column - 5] = newValue;
              if (newValue !== "submitted" && student.deltas) student.deltas[selectedAssignment.column - 5] = 0;
              refreshWorkCards();
              refreshSummaryCells();
            } catch (error) {
              showError(error);
              select.value = current;
              applyTeacherWorkStatusColor(select, current);
            } finally {
              select.classList.remove("teacher-saving");
            }
          });
        });

        td.appendChild(select);
        const dNow = Number((student.deltas || [])[selectedAssignment.column - 5] || 0);
        const badge = document.createElement("span");
        badge.className = "teacher-delta-badge" + (dNow > 0 ? " is-plus" : dNow < 0 ? " is-minus" : "");
        badge.textContent = dNow > 0 ? "+" + dNow : dNow < 0 ? String(dNow) : "";
        td.appendChild(badge);
        select.addEventListener("change", function () {
          if (select.value !== "submitted") { badge.textContent = ""; badge.className = "teacher-delta-badge"; }
        });
        tr.appendChild(td);
        const sumTd = makeCell(wcSummaryText(student));
        sumTd.classList.add("teacher-summary-cell");
        sumTd.style.cssText = "white-space:nowrap;font-size:.72rem;line-height:1.2;padding:.2rem .45rem;color:#4b5563;width:1%";
        sumTd.dataset.sumFor = String(student.id);
        tr.appendChild(sumTd);
        body.appendChild(tr);
      });

      applyJobFilter();

      if (students.length === 0) {
        const tr = document.createElement("tr");
        const td = makeCell("ไม่พบรายชื่อนักเรียน");
        td.colSpan = 5;
        tr.appendChild(td);
        body.appendChild(tr);
      }
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // ADD WORK
  // ===================================================

  async function addTeacherWork() {
    const title = prompt("กรอกชื่อหัวข้องานใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกชื่อหัวข้องาน");
      return;
    }

    try {
      const room = selectedRoom();
      const result = await sendTeacherAction("teacher_add_work", {
        ...room,
        title: title.trim()
      });

      alert(result.message || "เพิ่มงานเรียบร้อย");
      await loadTeacherWork();
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // LOAD SCORE DATA
  // ===================================================

  function applyScoreFilter() {
    const q = (document.getElementById("teacher-score-search")?.value || "").trim().toLowerCase();
    document.querySelectorAll("#teacher-scores-body tr").forEach(function (tr) {
      if (!tr.dataset.s) tr.dataset.s = Array.from(tr.cells).slice(1, 4).map(function (c) { return c.textContent; }).join(" ").toLowerCase();
      tr.hidden = !!q && !tr.dataset.s.includes(q);
    });
  }

  async function loadTeacherScores() {
    try {
      const room = selectedRoom();
      const [data, visRes] = await Promise.all([
        sendTeacherAction("teacher_get_room_scores", room),
        supabaseRpc("dash_get_score_visibility", {
          p_subject: room.subject,
          p_room: String(room.room)
        }).catch(function () { return { hidden: [] }; })
      ]);

      const head = document.getElementById("teacher-scores-head");
      const body = document.getElementById("teacher-scores-body");

      if (!head || !body) {
        throw new Error("ไม่พบตารางจัดการคะแนนใน HTML");
      }

      const hiddenSet = new Set(((visRes && visRes.hidden) || []).map(function (t) { return String(t).trim(); }));
      const columns = data.columns || [];
      const students = data.students || [];
      lastScores = { room: room, columns: columns, students: students };

      const regularCols = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
      const totalDbCol = columns.find(function (c) { return isTotalColTitle(c.title); }) || null;
      const gradeDbCol = columns.find(function (c) { return isGradeColTitle(c.title); }) || null;
      const need4DbCol = columns.find(function (c) { return isNeed4ColTitle(c.title); }) || null;

      // จัดลำดับคอลัมน์แสดงผล: ช่องคะแนนทั่วไป -> รวมคะแนน -> เกรด -> เก็บเกรด 4 เพิ่มอีก
      const displayCols = regularCols.map(function (c) {
        return { kind: "regular", title: c.title, col: c };
      });
      displayCols.push({ kind: "total", title: totalDbCol ? totalDbCol.title : "รวมคะแนน", col: totalDbCol });
      displayCols.push({ kind: "grade", title: gradeDbCol ? gradeDbCol.title : "เกรด", col: gradeDbCol });
      displayCols.push({ kind: "need4", title: need4DbCol ? need4DbCol.title : "เก็บเกรด 4 เพิ่มอีก", col: need4DbCol });

      const table = head.closest("table");
      table?.classList.add("teacher-scores-table", "teacher-jobs-table");
      const scrollWrapper = table?.parentElement;
      scrollWrapper?.classList.add("teacher-jobs-scroll");
      ensureExportButton("teacher-export-scores", "teacher-add-score", scrollWrapper || head, exportTeacherScoresExcel);
      ensurePdfButton("teacher-pdf-scores", "teacher-export-scores", exportTeacherScoresPdf);

      // แผงควบคุมด้านบนตารางคะแนน (เลือกช่วงรวมคะแนน + ปุ่มซ่อน/แสดงทุกช่อง + สถานะวางจาก Excel/Sheets)
      let controlPanel = document.getElementById("teacher-scores-control-panel");
      if (!controlPanel && scrollWrapper && scrollWrapper.parentElement) {
        controlPanel = document.createElement("div");
        controlPanel.id = "teacher-scores-control-panel";
        scrollWrapper.parentElement.insertBefore(controlPanel, scrollWrapper);
      }

      // ปุ่มกรอกแบบแตะเลขที่ + ช่องค้นหาชื่อ อยู่ใต้ช่องรวมคะแนน
      let scoreTools = document.getElementById("teacher-scores-tools");
      if (!scoreTools && controlPanel) {
        scoreTools = document.createElement("div");
        scoreTools.id = "teacher-scores-tools";
        scoreTools.className = "teacher-filter-bar mb-4";
        const tapBtn = document.createElement("button");
        tapBtn.type = "button";
        tapBtn.id = "teacher-tap-score";
        tapBtn.className = "teacher-tool-button is-primary";
        tapBtn.textContent = "กรอกคะแนนแบบแตะเลขที่";
        tapBtn.style.cssText = "min-height:2.4rem;background:#7c3aed;border-color:#7c3aed;color:#fff;font-weight:700";
        const find = document.createElement("input");
        find.type = "search";
        find.id = "teacher-score-search";
        find.placeholder = "ค้นหาชื่อ / รหัส / เลขที่";
        find.setAttribute("aria-label", "ค้นหานักเรียน");
        find.autocomplete = "off";
        find.addEventListener("input", applyScoreFilter);
        scoreTools.append(tapBtn, find);
        controlPanel.insertAdjacentElement("afterend", scoreTools);
      }
      const scoreSearch = document.getElementById("teacher-score-search");
      if (scoreSearch) scoreSearch.value = "";

      let sumCfg = loadSumConfig(room, regularCols);
      const rowRefs = [];
      const syncQueues = new Map();

      function queueSaveDbCell(student, dbCol, newValue, inputEl) {
        if (!dbCol) return;
        const cleanNew = newValue == null ? "" : String(newValue).trim();
        const oldVal = (student.scores || {})[dbCol.column];
        const cleanOld = oldVal == null ? "" : String(oldVal).trim();
        if (cleanNew === cleanOld) return;
        if (
          cleanNew !== "" &&
          cleanOld !== "" &&
          /^-?\d+(\.\d+)?$/.test(cleanNew) &&
          /^-?\d+(\.\d+)?$/.test(cleanOld) &&
          Number(cleanNew) === Number(cleanOld)
        ) {
          return;
        }

        const key = student.id + "::" + dbCol.id;
        if (inputEl) inputEl.classList.add("teacher-saving");

        const prev = syncQueues.get(key) || Promise.resolve();
        const next = prev.then(async function () {
          try {
            await sendTeacherAction("teacher_update_score", {
              ...room,
              studentId: student.id,
              column: dbCol.column,
              colId: dbCol.id,
              score: cleanNew
            });
            (student.scores || (student.scores = {}))[dbCol.column] = cleanNew;
          } catch (err) {
            console.error("บันทึกคะแนนอัตโนมัติไม่สำเร็จ:", err);
          } finally {
            if (inputEl) inputEl.classList.remove("teacher-saving");
          }
        });
        syncQueues.set(key, next);
      }

      function recalculateAllRows(syncFormulasToDb) {
        const includedCols = getIncludedRegularCols(regularCols, sumCfg);
        rowRefs.forEach(function (ref) {
          const total = calcTotalScore(ref.student, includedCols);
          const grade = calcGradeFromTotal(total);
          const need4 = calcNeed4FromTotal(total);

          if (ref.totalEl) ref.totalEl.textContent = String(total);
          if (ref.gradeEl) ref.gradeEl.textContent = grade;
          if (ref.need4El) ref.need4El.textContent = need4;

          if (syncFormulasToDb) {
            if (totalDbCol) queueSaveDbCell(ref.student, totalDbCol, String(total), null);
            if (gradeDbCol) queueSaveDbCell(ref.student, gradeDbCol, grade, null);
            if (need4DbCol) queueSaveDbCell(ref.student, need4DbCol, need4, null);
          }
        });
        if (window.ExamSplit) window.ExamSplit.refresh();
      }

      function renderControlPanel() {
        if (!controlPanel) return;
        if (!document.getElementById("sumc-style")) {
          const st = document.createElement("style");
          st.id = "sumc-style";
          st.textContent =
            "#teacher-scores-control-panel.sumc{border:1.5px solid #ddd6fe;background:#faf8ff;border-radius:1rem;padding:.9rem 1rem 1rem}" +
            ".sumc-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .7rem;margin-bottom:.7rem}" +
            ".sumc-title{font-weight:700;color:#4c1d95;font-size:1rem}.sumc-hint{font-size:.8rem;color:#6b7280}" +
            ".sumc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(13rem,1fr));gap:.5rem}" +
            ".sumc-item{display:flex;align-items:center;gap:.6rem;min-height:2.6rem;padding:.4rem .75rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#374151;font-size:.88rem;line-height:1.25;cursor:pointer;user-select:none;transition:background .12s,border-color .12s}" +
            ".sumc-item.is-on{border-color:#7c3aed;background:#f3efff;color:#4c1d95;font-weight:600}" +
            ".sumc-item input{width:1.15rem;height:1.15rem;flex:none;accent-color:#7c3aed;cursor:pointer;margin:0}" +
            ".sumc-item span{min-width:0;overflow-wrap:anywhere}";
          document.head.appendChild(st);
        }
        controlPanel.replaceChildren();
        controlPanel.className = "sumc mb-4 text-sm text-gray-700";

        const headRow = document.createElement("div");
        headRow.className = "sumc-head";
        const title = document.createElement("span");
        title.className = "sumc-title";
        title.textContent = "ช่องรวมคะแนน";
        headRow.appendChild(title);

        const grid = document.createElement("div");
        grid.className = "sumc-grid";

        if (regularCols.length === 0) {
          const none = document.createElement("span");
          none.className = "sumc-hint";
          none.textContent = "ยังไม่มีหัวข้อคะแนนสำหรับรวม";
          headRow.appendChild(none);
        } else {
          const hint = document.createElement("span");
          hint.className = "sumc-hint";
          hint.textContent = "ติ๊กช่องที่จะนำมารวม";
          headRow.appendChild(hint);

          const excludedSet = new Set((sumCfg.excludedIds || []).map(String));
          regularCols.forEach(function (col, idx) {
            const lbl = document.createElement("label");
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = !excludedSet.has(String(col.id));
            lbl.className = "sumc-item" + (cb.checked ? " is-on" : "");
            cb.addEventListener("change", function () {
              lbl.classList.toggle("is-on", cb.checked);
              const nextEx = new Set((sumCfg.excludedIds || []).map(String));
              if (cb.checked) nextEx.delete(String(col.id));
              else nextEx.add(String(col.id));
              sumCfg.excludedIds = Array.from(nextEx);
              saveSumConfig(room, sumCfg);
              recalculateAllRows(true);
            });
            const text = document.createElement("span");
            text.textContent = (idx + 1) + ". " + col.title;
            lbl.append(cb, text);
            grid.appendChild(lbl);
          });
        }

        // สถานะตอนวางข้อมูลจาก Excel/Sheets (แสดงเมื่อมีการวางเท่านั้น)
        const pasteStatus = document.createElement("span");
        pasteStatus.id = "teacher-paste-status";
        pasteStatus.className = "text-xs font-semibold text-purple-700";
        headRow.appendChild(pasteStatus);

        controlPanel.append(headRow, grid);
      }

      // สร้างหัวตาราง
      const titles = ["ลำดับ", "รหัสนักเรียน", "ชื่อ-นามสกุล", "เลขที่"]
        .concat(displayCols.map(function (item) { return item.title; }));
      makeHeaderRow(head, titles);

      const visControls = [];
      const cardVis = [];
      function updateVisibilityButtons() {
        cardVis.forEach(function (item) {
          const isVisible = !hiddenSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700 select-none"
            : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500 select-none";
        });
        visControls.forEach(function (item) {
          const isVisible = !hiddenSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700 select-none"
            : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500 select-none";
        });
      }

      displayCols.forEach(function (dCol, index) {
        const headCell = head.querySelector("tr").children[index + 4];
        const actions = document.createElement("div");
        actions.className = "teacher-head-actions mt-1 flex flex-col items-center justify-center gap-1.5";
        actions.style.width = "100%";
        actions.style.textAlign = "center";
        headCell.style.textAlign = "center";
        headCell.style.verticalAlign = "middle";

        // กล่องสี่เหลี่ยมติ๊ก นักเรียนเห็น / นักเรียนไม่เห็น บนหัวตาราง
        const visLabel = document.createElement("label");
        const visCheckbox = document.createElement("input");
        visCheckbox.type = "checkbox";
        visCheckbox.className = "h-3.5 w-3.5 cursor-pointer rounded border-gray-300 accent-blue-600";
        const visText = document.createElement("span");
        visLabel.append(visCheckbox, visText);

        visCheckbox.addEventListener("change", async function () {
          const nextVisible = visCheckbox.checked;
          const nextHidden = !nextVisible;
          visCheckbox.disabled = true;
          try {
            await supabaseRpc("dash_teacher_set_score_visibility", {
              p_token: sessionStorage.getItem("teacherToken") || "",
              p_subject: room.subject,
              p_room: String(room.room),
              p_col_title: dCol.title,
              p_is_hidden: nextHidden
            });
            if (nextHidden) hiddenSet.add(dCol.title.trim());
            else hiddenSet.delete(dCol.title.trim());
          } catch (error) {
            showError(error);
          } finally {
            visCheckbox.disabled = false;
            updateVisibilityButtons();
          }
        });
        visControls.push({ title: dCol.title, checkbox: visCheckbox, textEl: visText, labelEl: visLabel });
        actions.appendChild(visLabel);

        headCell.appendChild(actions);
      });

      updateVisibilityButtons();
      renderControlPanel();

      // สร้างแถวข้อมูลนักเรียน
      body.replaceChildren();
      const editableInputGrid = [];

      students.forEach(function (student, rIdx) {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell(rIdx + 1));
        tr.appendChild(makeCell(student.id));
        tr.appendChild(makeCell(student.name));
        tr.appendChild(makeCell(studentNumber(student)));

        const rowInputs = [];
        let totalEl = null;
        let gradeEl = null;
        let need4El = null;

        displayCols.forEach(function (dCol) {
          if (dCol.kind === "regular") {
            const column = dCol.col;
            const td = makeCell("");
            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.className = "w-24 rounded-lg border border-gray-300 p-2 text-sm";
            input.dataset.rowIdx = String(rIdx);
            input.dataset.regIdx = String(rowInputs.length);

            let original = (student.scores || {})[column.column];
            input.value = original == null ? "" : original;

            input.addEventListener("input", function () {
              (student.scores || (student.scores = {}))[column.column] = input.value;
              recalculateAllRows(false);
            });

            input.addEventListener("change", function () {
              const value = input.value;
              (student.scores || (student.scores = {}))[column.column] = value;
              recalculateAllRows(true);

              if (String(value) === String(original == null ? "" : original)) return;
              input.classList.add("teacher-saving");
              const key = student.id + "::" + column.id;
              const prev = syncQueues.get(key) || Promise.resolve();
              const next = prev.then(async function () {
                try {
                  await sendTeacherAction("teacher_update_score", {
                    ...room,
                    studentId: student.id,
                    column: column.column,
                    colId: column.id,
                    score: value
                  });
                  original = value;
                } catch (error) {
                  showError(error);
                  input.value = original == null ? "" : original;
                  (student.scores || (student.scores = {}))[column.column] = original;
                  recalculateAllRows(true);
                } finally {
                  input.classList.remove("teacher-saving");
                }
              });
              syncQueues.set(key, next);
            });

            rowInputs.push({
              input: input,
              student: student,
              column: column,
              getOriginal: function () { return original; },
              setOriginal: function (v) { original = v; }
            });
            td.appendChild(input);
            tr.appendChild(td);
          } else {
            const td = makeCell("");
            const pill = document.createElement("div");
            pill.className = dCol.kind === "total"
              ? "inline-block min-w-[4.5rem] rounded-lg bg-purple-100 px-3 py-1.5 text-center text-sm font-bold text-purple-900"
              : dCol.kind === "grade"
                ? "inline-block min-w-[4.5rem] rounded-lg bg-emerald-100 px-3 py-1.5 text-center text-sm font-bold text-emerald-900"
                : "inline-block min-w-[4.5rem] rounded-lg bg-amber-100 px-3 py-1.5 text-center text-sm font-bold text-amber-900";
            td.appendChild(pill);
            tr.appendChild(td);

            if (dCol.kind === "total") totalEl = pill;
            if (dCol.kind === "grade") gradeEl = pill;
            if (dCol.kind === "need4") need4El = pill;
          }
        });

        editableInputGrid.push(rowInputs);
        rowRefs.push({ student: student, totalEl: totalEl, gradeEl: gradeEl, need4El: need4El });
        body.appendChild(tr);
      });

      // รองรับการคัดลอกและกดวาง (Ctrl+V / Cmd+V) จาก Google Sheets หรือ Excel
      body.onpaste = async function (event) {
        const target = event.target;
        if (!target || target.tagName !== "INPUT" || target.dataset.rowIdx === undefined) return;

        const text = (event.clipboardData || window.clipboardData)?.getData("text/plain") || "";
        if (!text.includes("\t") && !text.includes("\n")) return;

        event.preventDefault();
        const startRow = Number(target.dataset.rowIdx);
        const startCol = Number(target.dataset.regIdx);

        const rawLines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        if (rawLines.length > 1 && rawLines[rawLines.length - 1] === "") rawLines.pop();

        const matrix = rawLines.map(function (line) { return line.split("\t"); });
        const tasks = [];

        matrix.forEach(function (cells, rOffset) {
          const targetRow = editableInputGrid[startRow + rOffset];
          if (!targetRow) return;

          cells.forEach(function (rawCell, cOffset) {
            const cellObj = targetRow[startCol + cOffset];
            if (!cellObj) return;

            const trimmed = String(rawCell == null ? "" : rawCell).trim().replace(/,/g, "");
            if (trimmed !== "" && !/^-?\d+(\.\d+)?$/.test(trimmed)) return;

            cellObj.input.value = trimmed;
            (cellObj.student.scores || (cellObj.student.scores = {}))[cellObj.column.column] = trimmed;

            if (String(trimmed) !== String(cellObj.getOriginal() == null ? "" : cellObj.getOriginal())) {
              tasks.push({ cellObj: cellObj, value: trimmed });
            }
          });
        });

        recalculateAllRows(true);

        const statusEl = document.getElementById("teacher-paste-status");
        if (!tasks.length) {
          if (statusEl) statusEl.textContent = "วางข้อมูลแล้ว (ไม่มีค่าที่เปลี่ยนแปลง)";
          return;
        }

        if (statusEl) statusEl.textContent = "กำลังบันทึกคะแนนที่วาง " + tasks.length + " ช่อง...";
        let savedCount = 0;

        for (let i = 0; i < tasks.length; i += 8) {
          const batch = tasks.slice(i, i + 8);
          await Promise.all(batch.map(async function (t) {
            t.cellObj.input.classList.add("teacher-saving");
            try {
              await sendTeacherAction("teacher_update_score", {
                ...room,
                studentId: t.cellObj.student.id,
                column: t.cellObj.column.column,
                colId: t.cellObj.column.id,
                score: t.value
              });
              t.cellObj.setOriginal(t.value);
              savedCount++;
            } catch (err) {
              console.error("บันทึกช่องที่วางไม่สำเร็จ:", err);
            } finally {
              t.cellObj.input.classList.remove("teacher-saving");
            }
          }));
          if (statusEl) statusEl.textContent = "กำลังบันทึก " + savedCount + "/" + tasks.length + " ช่อง...";
        }

        if (statusEl) {
          statusEl.textContent = "บันทึกคะแนนที่วางสำเร็จ " + savedCount + " ช่อง";
          setTimeout(function () {
            if (statusEl.textContent.includes("สำเร็จ")) statusEl.textContent = "";
          }, 4000);
        }
      };

      // คำนวณค่าเริ่มต้นทันทีเมื่อเปิดตาราง
      recalculateAllRows(true);
      if (window.ExamSplit) window.ExamSplit.attach({ room: room, regularCols: regularCols, students: students, controlPanel: controlPanel, head: head, body: body });


      if (!document.getElementById("score-card-style")) {
        const st = document.createElement("style");
        st.id = "score-card-style";
        st.textContent =
          ".score-card-actions{display:flex;justify-content:flex-end;align-items:center;gap:.4rem;margin-top:auto;padding-top:.6rem}" +
          ".score-card-btn{min-height:1.9rem;padding:.15rem .8rem;border-radius:999px;font:inherit;font-size:.78rem;font-weight:600;line-height:1;background:#fff;cursor:pointer;touch-action:manipulation;transition:background .12s,transform .08s}" +
          ".score-card-btn:active{transform:scale(.96)}" +
          ".score-card-btn.is-delete{border:1.5px solid #f1a5a5;color:#b91c1c}" +
          ".score-card-btn.is-delete:hover{background:#fef2f2}" +
          ".score-card-btn.is-rename{border:1.5px solid #c4b5fd;color:#6d28d9}" +
          ".score-card-btn.is-rename:hover{background:#f5f3ff}" +
          ".score-card-btn:disabled{opacity:.5}";
        document.head.appendChild(st);
      }
      // การ์ดหัวข้อคะแนน: หน้าตาและขนาดตัวอักษรเหมือนการ์ดในหน้าจัดการงาน
      (function renderScoreCards() {
        const host = controlPanel && controlPanel.parentElement;
        if (!host) return;
        let wrap = document.getElementById("teacher-score-cards-wrap");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "teacher-score-cards-wrap";
          wrap.className = "mb-5";
          host.insertBefore(wrap, controlPanel);
        }
        wrap.replaceChildren();
        if (!regularCols.length) return;
        const h4 = document.createElement("h4");
        h4.className = "mb-3 text-sm font-semibold text-gray-600";
        h4.textContent = "เลือกหัวข้อคะแนนที่ต้องการกรอก";
        const row = document.createElement("div");
        row.id = "teacher-score-cards";
        row.className = "flex gap-3 overflow-x-auto pb-3";
        wrap.append(h4, row);

        const cardEls = [];
        function applySel(sel) {
          cardEls.forEach(function (c, i) {
            const on = i === sel;
            c.card.classList.remove("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200",
              "border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
            if (on) c.card.classList.add("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200");
            else c.card.classList.add("border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
            c.label.textContent = on ? "กำลังเลือกหัวข้อนี้" : "เลือกดูหัวข้อ";
          });
        }

        regularCols.forEach(function (col, i) {
          let n = 0, sum = 0;
          students.forEach(function (s) {
            const raw = (s.scores || {})[col.column];
            const str = raw == null ? "" : String(raw).trim();
            if (str !== "") { n++; if (/^-?\d+(\.\d+)?$/.test(str)) sum += Number(str); }
          });
          const card = document.createElement("div");
          card.setAttribute("role", "button");
          card.tabIndex = 0;
          card.className = "teacher-work-card teacher-score-card flex flex-col min-w-[180px] max-w-[260px] flex-1 cursor-pointer rounded-xl border text-left shadow-sm transition";
          card.style.setProperty("display", "flex", "important");
          card.style.setProperty("flex-direction", "column", "important");
          card.style.setProperty("padding", "10px 12px 5px 12px", "important");

          const label = document.createElement("span");
          label.className = "block text-xs font-medium text-purple-600";
          const title = document.createElement("span");
          title.className = "mt-2 block break-words text-base font-bold text-gray-800";
          title.textContent = col.title;
          const pending = document.createElement("span");
          pending.className = "teacher-card-pending" + (n >= students.length ? " is-done" : "");
          pending.textContent = n >= students.length ? "กรอกครบแล้ว" : "ยังไม่กรอก " + (students.length - n) + " คน";
          const due = document.createElement("span");
          due.className = "teacher-card-due";
          due.textContent = n ? "คะแนนเฉลี่ย " + (sum / n).toFixed(2).replace(/\.?0+$/, "") : "";
          card.append(label, title, pending, due);

          const cardActions = document.createElement("div");
          cardActions.className = "score-card-actions";
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "score-card-btn is-delete";
          delBtn.textContent = "ลบ";
          delBtn.setAttribute("aria-label", "ลบคะแนน " + col.title);
          const renBtn = document.createElement("button");
          renBtn.type = "button";
          renBtn.className = "score-card-btn is-rename";
          renBtn.textContent = "แก้ชื่อ";
          renBtn.setAttribute("aria-label", "เปลี่ยนชื่อ " + col.title);
          [delBtn, renBtn].forEach(function (b) {
            b.addEventListener("click", function (e) { e.stopPropagation(); });
            b.addEventListener("keydown", function (e) { e.stopPropagation(); });
          });
          delBtn.addEventListener("click", async function () {
            if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
            if (await deleteTeacherColumn("teacher_delete_score", room, col, "คะแนน", delBtn)) {
              await loadTeacherScores();
            }
          });
          renBtn.addEventListener("click", async function () {
            if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
            const name = prompt("ชื่อหัวข้อคะแนนใหม่", col.title);
            if (name === null || !name.trim() || name.trim() === col.title) return;
            try {
              await sendTeacherAction("teacher_rename_score", {
                ...room, column: col.column, colId: col.id, title: col.title, newTitle: name.trim()
              });
              await loadTeacherScores();
            } catch (error) { showError(error); }
          });
          cardActions.append(delBtn, renBtn);
          card.appendChild(cardActions);


          function go() {
            applySel(i);
            const colIdx = 5 + i;
            const th = head.querySelector("th:nth-child(" + colIdx + ")");
            const input = body.querySelector("tr td:nth-child(" + colIdx + ") input");
            if (th) {
              th.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
              th.classList.add("teacher-col-flash");
              setTimeout(function () { th.classList.remove("teacher-col-flash"); }, 1600);
            }
            if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 350);
          }
          card.addEventListener("click", go);
          card.addEventListener("keydown", function (e) {
            if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(); }
          });
          cardEls.push({ card: card, label: label });
          row.appendChild(card);
        });
        applySel(0);
        updateVisibilityButtons();
      })();


      if (students.length === 0) {
        const tr = document.createElement("tr");
        const td = makeCell("ไม่พบรายชื่อนักเรียน");
        td.colSpan = Math.max(titles.length, 1);
        tr.appendChild(td);
        body.appendChild(tr);
      }
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // ADD SCORE HEADER
  // ===================================================

  async function addTeacherScore() {
    const title = prompt("กรอกชื่อหัวข้อคะแนนใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกหัวข้อคะแนน");
      return;
    }

    try {
      const room = selectedRoom();
      const result = await sendTeacherAction("teacher_add_score", {
        ...room,
        title: title.trim()
      });

      alert(result.message || "เพิ่มหัวข้อคะแนนเรียบร้อย");
      await loadTeacherScores();
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // WORK CARDS: PENDING COUNT / DUE DATE / RENAME / LINE SUMMARY
  // ===================================================
  const PENDING_STATUSES = ["missing", "absent"];

  function pendingStudents(column) {
    if (!lastWork) return [];
    return lastWork.students.filter(function (st) {
      return PENDING_STATUSES.indexOf((st.statuses || [])[column - 5] || "missing") !== -1;
    });
  }

  function refreshWorkCards() {
    if (!lastWork) return;
    lastWork.assignments.forEach(function (a) {
      const pend = document.querySelector('.teacher-card-pending[data-column="' + a.column + '"]');
      const due = document.querySelector('.teacher-card-due[data-column="' + a.column + '"]');
      const n = pendingStudents(Number(a.column)).length;
      if (pend) {
        pend.textContent = n > 0 ? "ยังไม่ส่ง " + n + " คน" : "ส่งครบแล้ว";
        pend.classList.toggle("is-done", n === 0);
      }
      if (due) {
        const text = formatDueDate(a.dueDate);
        due.textContent = text ? "กำหนดส่ง " + text : "";
        due.classList.toggle("is-overdue", !!text && n > 0 && isPastDue(a.dueDate));
      }
    });
  }

  // ===================================================
  // รับงานแบบแตะเลขที่
  // ===================================================

  const TAP_CSS =
    ".tap-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:1200;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:12px}" +
    "body.tap-open #contact-teacher{display:none!important}" +
    ".tap-box{width:97vw;max-width:1200px;height:100%;max-height:900px;display:flex;flex-direction:column;background:#fff;border-radius:1.25rem;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden;padding:.4rem .4rem 0}" +
    ".tap-head{padding:.4rem .75rem .2rem;text-align:center;flex:none}.tap-head h3{font-size:1rem;font-weight:700;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".tap-sub{font-size:.75rem;color:#6b7280}" +
    ".tap-bar{display:flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:center;justify-content:center;margin-top:.2rem}.tap-count{font-weight:700;color:#5b21b6}" +
    ".tap-modes{display:flex;gap:.4rem}" +
    ".tap-modes button{border:2px solid #e5defa;border-radius:999px;padding:.15rem .8rem;font-size:.8rem;background:#fff;color:#374151}" +
    ".tap-modes button[aria-pressed=true]{border-color:#7c3aed;background:#f3efff;color:#5b21b6;font-weight:700}" +
    ".tap-body{flex:1;min-height:0;overflow:auto;padding:.3rem .6rem;display:flex;flex-direction:column;gap:12px}" +
    ".tap-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px;min-height:0}" +
    ".tap-card{min-width:0;min-height:0;overflow:hidden;border-radius:.6rem;border:2px solid #d8d0f5;background:#fff;color:#1f2937;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;column-gap:.5rem;padding:0 2px;touch-action:manipulation;user-select:none}" +
    ".tap-card strong{font-size:1.25rem;line-height:1.1}.tap-card span{font-size:.65rem;line-height:1.1}" +
    ".tap-card.is-submitted{background:#93c47d;border-color:#6aa84f}.tap-card.is-late{background:#ffe599;border-color:#e6b800;color:#78350f}" +
    ".tap-card.is-absent{background:#e06666;border-color:#cc4444;color:#fff}.tap-card.is-no_permission{background:#000;border-color:#000;color:#fff}" +
    ".tap-card.is-saving{opacity:.55;border-style:dashed}" +
    ".tap-foot{flex:none;padding:.2rem .6rem .5rem}" +
    ".tap-msg{min-height:1.2rem;text-align:center;font-size:.8rem;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".tap-actions{display:flex;gap:.6rem;justify-content:center;margin-top:.2rem}";

  const TAP_LABELS = { missing: "ยังไม่ส่ง", submitted: "ส่งแล้ว", late: "ส่งช้า", absent: "ไม่มาโรงเรียน", no_permission: "ไม่มีสิทธิ์" };

  function ensureTapStyle() {
    if (document.getElementById("tap-style")) return;
    const style = document.createElement("style");
    style.id = "tap-style";
    style.textContent = TAP_CSS + TAP_SCORE_CSS;
    document.head.appendChild(style);
  }

  // เลขที่แบบ "12ก": เรียงตามตัวอักษรก่อน (ก ทั้งหมด แล้ว ข) จากนั้นเรียงตามตัวเลข
  function sortByNumber(students) {
    return students.map(function (st, order) {
      const no = String(studentNumber(st));
      const m = no.match(/^\s*(\d+)\s*(.*?)\s*$/);
      return { st: st, order: order, no: no, num: m ? Number(m[1]) : 1e9, group: m ? m[2] : "" };
    }).sort(function (a, b) {
      return a.group.localeCompare(b.group, "th") || a.num - b.num || a.order - b.order;
    });
  }

  // แต่ละกลุ่ม (ก, ข) ขึ้นแถวใหม่ และแบ่งความสูงจอตามจำนวนแถว เพื่อให้เห็นครบในหน้าเดียว
  function fillTapGrid(body, shown, summary, makeCard) {
    body.replaceChildren();
    const groups = [];
    shown.forEach(function (x) {
      const last = groups[groups.length - 1];
      if (last && last.key === x.group) last.items.push(x);
      else groups.push({ key: x.group, items: [x] });
    });
    groups.forEach(function (g) {
      const grid = document.createElement("div");
      grid.className = "tap-grid";
      const rows = Math.ceil(g.items.length / 5);
      // หน้าสรุปมีไม่กี่คน จึงใช้ความสูงคงที่ ไม่ยืดการ์ดจนเต็มจอ
      if (summary) grid.style.gridAutoRows = "52px";
      else {
        grid.style.flex = rows + " 1 0";
        grid.style.minHeight = (rows * 34 + (rows - 1) * 6) + "px";
      }
      g.items.forEach(function (x) { grid.appendChild(makeCard(x)); });
      body.appendChild(grid);
    });
  }

  function openTapReceive(room, assignment) {
    if (!lastWork) return;
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    const idx = Number(assignment.column) - 5;
    const list = sortByNumber(lastWork.students || []);
    list.forEach(function (x) {
      x.status = (x.st.statuses || [])[idx] || "missing";
      x.saved = x.status;
      x.tapped = false;
      x.queue = Promise.resolve();
      x.waiting = 0;
    });

    let mode = assignment.dueDate && isPastDue(assignment.dueDate) ? "late" : "submitted";
    let summary = false;

    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "รับงานแบบแตะเลขที่");
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", assignment.title));
    head.appendChild(make("p", "tap-sub", "ห้อง " + (room.label || room.room) + " · แตะเลขที่เมื่อรับงาน แตะซ้ำเพื่อยกเลิก"));
    const count = make("p", "tap-count");
    const bar = make("div", "tap-bar");
    bar.appendChild(count);
    const modes = make("div", "tap-modes");
    const modeButtons = ["submitted", "late", "absent", "no_permission"].map(function (key) {
      const b = make("button", "", key === "no_permission" ? "ไม่มีสิทธิ์ส่ง" : TAP_LABELS[key]);
      b.type = "button";
      b.onclick = function () { mode = key; render(); };
      modes.appendChild(b);
      return { key: key, el: b };
    });
    bar.appendChild(modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");
    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const doneBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = doneBtn.type = "button";
    actions.appendChild(closeBtn);
    actions.appendChild(doneBtn);
    const foot = make("div", "tap-foot");
    foot.append(msg, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function card(x, onClick) {
      const b = make("button", "tap-card is-" + x.status + (x.waiting ? " is-saving" : ""));
      b.type = "button";
      b.appendChild(make("strong", "", x.no));
      if (x.status !== "missing") b.appendChild(make("span", "", TAP_LABELS[x.status] || x.status));
      b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || "") + " " + (TAP_LABELS[x.status] || ""));
      b.setAttribute("aria-pressed", String(x.status === "submitted" || x.status === "late" || (x.tapped && (x.status === "absent" || x.status === "no_permission"))));
      if (onClick && (x.status !== "no_permission" || x.tapped)) b.onclick = function () { onClick(x); };
      else b.disabled = true;
      return b;
    }

    function render() {
      const got = list.filter(function (x) { return x.status === "submitted" || x.status === "late"; }).length;
      const left = list.filter(function (x) { return x.status === "missing" || x.status === "absent"; });
      count.textContent = "ส่งแล้ว " + got + " คน · เหลือ " + left.length + " คน";
      modes.style.display = summary ? "none" : "";
      modeButtons.forEach(function (m) { m.el.setAttribute("aria-pressed", String(mode === m.key)); });
      doneBtn.textContent = summary ? "กลับไปรับงานต่อ" : "เสร็จ ดูคนที่เหลือ";
      fillTapGrid(body, summary ? left : list, summary, function (x) { return card(x, summary ? null : tap); });
      if (summary) {
        const title = make("p", "tap-count", left.length ? "เลขที่ที่ยังไม่ส่ง " + left.length + " คน" : "ส่งครบแล้ว");
        title.style.textAlign = "center";
        body.insertBefore(title, body.firstChild);
      }
    }

    function tap(x) {
      const done = x.status === "submitted" || x.status === "late" || (x.tapped && (x.status === "absent" || x.status === "no_permission"));
      if (done && !x.tapped && !confirm("เลขที่ " + x.no + " " + (x.st.name || "") + " บันทึกว่า" + TAP_LABELS[x.status] + "ไว้ก่อนแล้ว\nเปลี่ยนเป็นยังไม่ส่งใช่ไหม")) return;
      // แตะซ้ำ = กลับเป็นสถานะก่อนแตะ (เช่น ไม่มาโรงเรียน)
      const next = done ? (x.tapped ? x.before : "missing") : mode;
      if (!done) x.before = x.status;
      x.tapped = !done;
      x.status = next;
      x.waiting++;
      msg.textContent = (done ? "ยกเลิก " : "") + "เลขที่ " + x.no + " " + (x.st.name || "") + (done ? "" : " " + TAP_LABELS[next]);
      render();
      x.queue = x.queue.then(async function () {
        try {
          const result = await sendTeacherAction("teacher_update_work_status", {
            ...room, studentId: x.st.id, column: assignment.column, assignId: assignment.id, status: next
          });
          if (result && result.success === false) throw new Error(result.message);
          x.saved = next;
          (x.st.statuses || (x.st.statuses = []))[idx] = next;
          if (next !== "submitted" && x.st.deltas) x.st.deltas[idx] = 0;
        } catch (error) {
          if (x.status === next) { x.status = x.saved; x.tapped = false; }
          msg.textContent = "เลขที่ " + x.no + " บันทึกไม่สำเร็จ กรุณาแตะใหม่";
        }
        x.waiting--;
        render();
      });
    }

    doneBtn.onclick = function () { summary = !summary; msg.textContent = ""; render(); body.scrollTop = 0; };
    closeBtn.onclick = async function () {
      closeBtn.disabled = doneBtn.disabled = true;
      msg.textContent = "กำลังบันทึก...";
      await Promise.all(list.map(function (x) { return x.queue; }));
      layer.remove();
      document.body.classList.remove("tap-open");
      await loadTeacherWork(assignment.column);
    };
    render();
  }

  // ===================================================
  // กรอกคะแนนแบบแตะเลขที่
  // ===================================================

  const TAP_SCORE_CSS =
    ".tap-col{display:block;max-width:420px;width:100%;margin:.25rem auto 0;border:2px solid #e5defa;border-radius:.6rem;padding:.2rem .6rem;font:inherit;font-size:.9rem;background:#fff}" +
    ".tap-card.is-scored{background:#93c47d;border-color:#6aa84f}" +
    // การ์ดคะแนน: เลขที่ฝั่งซ้าย คะแนนอยู่ในกรอบขาวฝั่งขวา
    ".tap-card.has-score{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);align-items:stretch;column-gap:0;padding:3px}" +
    ".tap-card.has-score strong{align-self:center;justify-self:center}" +
    ".tap-card.has-score span{display:flex;align-items:center;justify-content:center;min-width:0;background:#fff;border:1px solid #c4b5fd;border-radius:.45rem;color:#5b21b6;font-size:1.45rem;font-weight:700;line-height:1}" +
    ".tap-card.has-score span.is-empty{color:#9ca3af;background:#f9fafb;border-style:dashed}" +
    "@media (max-width:600px){.tap-card.has-score{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:1px}.tap-card.has-score strong{font-size:.8rem}.tap-card.has-score span{font-size:1rem}}" +
    ".tap-card.is-picked{background:#ede9fe;border-color:#7c3aed;box-shadow:0 0 0 3px #7c3aed inset}" +
    ".tap-pad{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:.25rem auto;max-width:900px}" +
    "@media (min-width:700px){.tap-pad{grid-template-columns:repeat(12,1fr) 2fr}}" +
    ".tap-pad button{border:1px solid #c4b5fd;border-radius:.5rem;background:#fff;color:#1f2937;font:inherit;font-size:1.15rem;font-weight:700;min-height:2.5rem;touch-action:manipulation}" +
    ".tap-pad button.is-next{background:#7c3aed;color:#fff;border-color:#7c3aed;font-size:.95rem;grid-column:1/-1}" +
    "@media (min-width:700px){.tap-pad button.is-next{grid-column:auto}}" +
    ".tap-same{display:flex;justify-content:center;align-items:center;gap:.5rem;margin:.25rem 0;font-size:.95rem}" +
    ".tap-same input{width:7rem;border:2px solid #7c3aed;border-radius:.6rem;padding:.3rem .6rem;font:inherit;font-size:1.1rem;font-weight:700;text-align:center}";

  let tapScoreColumnId = null;

  function openTapScore() {
    const room = selectedRoom();
    if (!lastScores || lastScores.room.subject !== room.subject || String(lastScores.room.room) !== String(room.room)) {
      alert("กำลังโหลดตารางคะแนน กรุณารอสักครู่");
      return;
    }
    const columns = lastScores.columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    if (!columns.length) {
      alert("ยังไม่มีหัวข้อคะแนน กรุณากด + เพิ่มหัวข้อคะแนน ก่อน");
      return;
    }
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    function clean(v) { return v == null ? "" : String(v).trim(); }

    let column = columns.find(function (c) { return String(c.id) === tapScoreColumnId; }) || columns[columns.length - 1];
    const list = sortByNumber(lastScores.students || []);
    let mode = "each";      // each = กรอกทีละคน, same = แตะให้คะแนนเท่ากัน
    let summary = false;
    let picked = null;      // การ์ดที่กำลังกรอก
    let typed = null;       // ค่าที่กำลังพิมพ์ (null = ยังไม่ได้พิมพ์)
    let undo = {};          // โหมดคะแนนเท่ากัน: ค่าก่อนแตะ

    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "กรอกคะแนนแบบแตะเลขที่");
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", "กรอกคะแนน ห้อง " + (lastScores.room.label || lastScores.room.room)));
    const select = make("select", "tap-col");
    select.setAttribute("aria-label", "ช่องคะแนน");
    columns.forEach(function (c) { select.appendChild(new Option(c.title, String(c.id))); });
    select.value = String(column.id);
    head.appendChild(select);
    const bar = make("div", "tap-bar");
    const count = make("p", "tap-count");
    bar.appendChild(count);
    const modes = make("div", "tap-modes");
    const modeButtons = [["each", "กรอกทีละคน"], ["same", "แตะให้คะแนนเท่ากัน"]].map(function (m) {
      const b = make("button", "", m[1]);
      b.type = "button";
      b.onclick = function () {
        commit();
        picked = null;
        mode = m[0];
        msg.textContent = "";
        render();
        if (mode === "same") same.focus();
      };
      modes.appendChild(b);
      return { key: m[0], el: b };
    });
    bar.appendChild(modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const foot = make("div", "tap-foot");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");

    const sameRow = make("label", "tap-same", "คะแนนที่จะให้ ");
    const same = make("input");
    same.type = "number";
    same.step = "any";
    same.inputMode = "decimal";
    sameRow.appendChild(same);

    const pad = make("div", "tap-pad");
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", ".", "⌫", "ถัดไป"].forEach(function (k) {
      const b = make("button", k === "ถัดไป" ? "is-next" : "", k);
      b.type = "button";
      b.onclick = function () { press(k); };
      pad.appendChild(b);
    });

    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const doneBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = doneBtn.type = "button";
    actions.append(closeBtn, doneBtn);
    foot.append(msg, sameRow, pad, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    const queues = new Map();
    function scoreOf(st) { return clean((st.scores || {})[column.column]); }

    function save(st, col, value) {
      const scores = st.scores || (st.scores = {});
      const before = clean(scores[col.column]);
      if (before === value) return;
      scores[col.column] = value;
      const key = st.id + "::" + col.id;
      st.tapSaving = (st.tapSaving || 0) + 1;
      const next = (queues.get(key) || Promise.resolve()).then(async function () {
        try {
          const result = await sendTeacherAction("teacher_update_score", {
            ...room, studentId: st.id, column: col.column, colId: col.id, score: value
          });
          if (result && result.success === false) throw new Error(result.message);
        } catch (error) {
          if (clean(scores[col.column]) === value) scores[col.column] = before;
          msg.textContent = "เลขที่ " + studentNumber(st) + " บันทึกไม่สำเร็จ กรุณากรอกใหม่";
        }
        st.tapSaving--;
        render();
      });
      queues.set(key, next);
    }

    // บันทึกค่าที่พิมพ์ค้างไว้ของการ์ดที่เลือกอยู่
    function commit() {
      if (!picked || typed === null) return true;
      const value = typed.replace(/\.$/, "");
      if (value !== "" && !/^\d*\.?\d+$/.test(value)) {
        msg.textContent = "ตัวเลขไม่ถูกต้อง";
        return false;
      }
      const st = picked.st;
      typed = null;
      const text = value === "" ? "" : String(Number(value));
      msg.textContent = "เลขที่ " + picked.no + " " + (st.name || "") + " " + (text === "" ? "ลบคะแนนแล้ว" : "ได้ " + text);
      save(st, column, text);
      return true;
    }

    function pick(x) {
      if (!commit()) return;
      picked = x;
      typed = null;
      render();
    }

    function press(key) {
      if (mode !== "each") return;
      if (!picked) { msg.textContent = "แตะเลขที่ก่อน"; return; }
      if (key === "ถัดไป") {
        if (!commit()) return;
        picked = list[list.indexOf(picked) + 1] || null;
        if (!picked) msg.textContent += " · ครบคนสุดท้ายแล้ว";
      } else if (key === "⌫") {
        typed = (typed === null ? scoreOf(picked.st) : typed).slice(0, -1);
      } else {
        // พิมพ์ตัวแรกจะแทนคะแนนเดิม
        const now = typed === null ? "" : typed;
        if (key === "." && now.includes(".")) return;
        if (now.length >= 6) return;
        typed = (key === "." && now === "") ? "0." : now + key;
      }
      render();
    }

    function giveSame(x) {
      const value = same.value.trim();
      if (value === "" || !/^\d*\.?\d+$/.test(value)) {
        msg.textContent = "ใส่คะแนนที่จะให้ก่อน แล้วจึงแตะเลขที่";
        same.focus();
        return;
      }
      const st = x.st;
      const old = scoreOf(st);
      const text = String(Number(value));
      const key = String(st.id);
      if (Object.prototype.hasOwnProperty.call(undo, key) && old === undo[key].to) {
        const back = undo[key].from;
        delete undo[key];
        msg.textContent = "ยกเลิก เลขที่ " + x.no + " " + (st.name || "");
        save(st, column, back);
      } else {
        if (old === text) { msg.textContent = "เลขที่ " + x.no + " มีคะแนน " + text + " อยู่แล้ว"; return; }
        if (old !== "" && !confirm("เลขที่ " + x.no + " " + (st.name || "") + " มีคะแนน " + old + " อยู่แล้ว\nเปลี่ยนเป็น " + text + " ใช่ไหม")) return;
        undo[key] = { from: old, to: text };
        msg.textContent = "เลขที่ " + x.no + " " + (st.name || "") + " ได้ " + text;
        save(st, column, text);
      }
      render();
    }

    function card(x, onClick) {
      const value = x === picked && typed !== null ? typed : scoreOf(x.st);
      const cls = "tap-card has-score" + (x === picked ? " is-picked" : scoreOf(x.st) !== "" ? " is-scored" : "") + (x.st.tapSaving ? " is-saving" : "");
      const b = make("button", cls);
      b.type = "button";
      b.appendChild(make("strong", "", x.no));
      b.appendChild(make("span", value === "" ? "is-empty" : "", value === "" ? "–" : value));
      b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || "") + (value === "" ? " ยังไม่มีคะแนน" : " คะแนน " + value));
      b.onclick = function () { onClick(x); };
      return b;
    }

    function render() {
      const left = list.filter(function (x) { return scoreOf(x.st) === ""; });
      count.textContent = "มีคะแนน " + (list.length - left.length) + " คน · เหลือ " + left.length + " คน";
      modeButtons.forEach(function (m) { m.el.setAttribute("aria-pressed", String(mode === m.key)); });
      modes.style.display = summary ? "none" : "";
      sameRow.style.display = !summary && mode === "same" ? "" : "none";
      pad.style.display = !summary && mode === "each" ? "" : "none";
      doneBtn.textContent = summary ? "กลับไปกรอกต่อ" : "เสร็จ ดูคนที่เหลือ";
      fillTapGrid(body, summary ? left : list, summary, function (x) {
        return card(x, summary ? function (item) {
          summary = false;
          mode = "each";
          pick(item);
        } : mode === "each" ? pick : giveSame);
      });
      if (summary) {
        body.insertBefore(make("p", "tap-count", left.length ? "เลขที่ที่ยังไม่มีคะแนน " + left.length + " คน" : "มีคะแนนครบทุกคนแล้ว"), body.firstChild);
        body.firstChild.style.textAlign = "center";
      }
    }

    function onKey(event) {
      if (event.target === same || event.target === select || mode !== "each" || summary) return;
      const map = { Backspace: "⌫", Enter: "ถัดไป", ",": "." };
      const key = map[event.key] || event.key;
      if (/^[0-9.]$/.test(key) || key === "⌫" || key === "ถัดไป") {
        event.preventDefault();
        press(key);
      }
    }
    document.addEventListener("keydown", onKey);

    select.onchange = function () {
      commit();
      column = columns.find(function (c) { return String(c.id) === select.value; });
      tapScoreColumnId = String(column.id);
      picked = null;
      typed = null;
      undo = {};
      msg.textContent = "";
      render();
    };
    tapScoreColumnId = String(column.id);
    doneBtn.onclick = function () {
      if (!commit()) return;
      picked = null;
      summary = !summary;
      render();
      body.scrollTop = 0;
    };
    closeBtn.onclick = async function () {
      if (!commit()) return;
      closeBtn.disabled = doneBtn.disabled = true;
      msg.textContent = "กำลังบันทึก...";
      await Promise.all(Array.from(queues.values()));
      document.removeEventListener("keydown", onKey);
      layer.remove();
      document.body.classList.remove("tap-open");
      // โหลดใหม่เพื่อคิดช่อง รวมคะแนน / เกรด ให้ตรง
      await loadTeacherScores();
    };
    render();
  }


  // ===================================================
  // คำนวณคะแนนงาน: แปลงสถานะการส่งงานเป็นคะแนนเก็บ แล้วส่งเข้าตารางคะแนน
  // ===================================================
  function wcKey(room) { return "workCalc:" + room.subject + ":" + room.room; }
  function wcLoad(room) { try { return JSON.parse(localStorage.getItem(wcKey(room))) || null; } catch (e) { return null; } }
  function wcSave(room, cfg) { try { localStorage.setItem(wcKey(room), JSON.stringify(cfg)); } catch (e) {} }
  function wcFloor(v) { return Math.floor(v * 100 + 1e-9) / 100; }
  function wcAddedKey(room, colId) { return "workCalcAdded:" + room.subject + ":" + room.room + ":" + colId; }
  function wcReadAdded(room, colId) { try { return JSON.parse(localStorage.getItem(wcAddedKey(room, colId))) || {}; } catch (e) { return {}; } }
  function wcMarkAdded(room, colId, id, before) {
    try { const m = wcReadAdded(room, colId); m[id] = before; localStorage.setItem(wcAddedKey(room, colId), JSON.stringify(m)); } catch (e) {}
  }

  function wcPicked(cfg) {
    const all = (lastWork && lastWork.assignments) || [];
    if (!cfg || !Array.isArray(cfg.picked)) return all;
    const set = new Set(cfg.picked.map(String));
    const got = all.filter(function (a) { return set.has(String(a.id)); });
    return got;
  }

  // คืน {n, sub, late, miss, excl, per, score}  (score เป็น null เมื่อยังไม่ได้ตั้งคะแนนรวม)
  function wcCompute(student, assigns, cfg) {
    let sub = 0, late = 0, miss = 0, excl = 0, delta = 0;
    assigns.forEach(function (a) {
      const i = Number(a.column) - 5;
      const st = (student.statuses || [])[i] || "missing";
      if (st === "submitted") { sub++; delta += Number((student.deltas || [])[i] || 0) || 0; }
      else if (st === "late") late++;
      else if (st === "no_permission") excl++;
      else if (st === "absent") { if (cfg && cfg.absentMode === "exclude") excl++; else miss++; }
      else miss++;
    });
    const n = assigns.length;
    const counted = n - excl;
    const out = { n: n, counted: counted, sub: sub, late: late, miss: miss, excl: excl, per: 0, score: null };
    const total = cfg ? Number(cfg.total) : 0;
    if (!(total > 0) || !n) return out;
    if (counted <= 0) { out.score = 0; return out; }
    const per = total / counted;
    out.per = per;
    const lateVal = Number(cfg.lateVal) || 0;
    const lateEach = cfg.lateMode === "deduct" ? Math.max(0, per - lateVal) : per * Math.min(100, Math.max(0, lateVal)) / 100;
    let raw = sub * per + late * lateEach;
    if (cfg.useDelta !== false) raw += delta;
    out.score = wcFloor(Math.max(0, raw));
    return out;
  }

  function wcSummaryText(student) {
    if (!lastWork || !lastWork.assignments.length) return "";
    const cfg = wcLoad(lastWork.room);
    const r = wcCompute(student, wcPicked(cfg), cfg);
    if (!r.n) return "";
    const sent = r.sub + r.late;
    const parts = ["ส่ง " + sent + "/" + r.counted];
    if (r.miss) parts.push("ค้าง " + r.miss);
    if (r.late) parts.push("ช้า " + r.late);
    if (r.score !== null) parts.push(r.score + "/" + Number(cfg.total));
    return parts.join(" · ");
  }

  const WC_CSS =
    ".wc-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:1200;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:10px}" +
    "body.tap-open #contact-teacher{display:none!important}" +
    ".wc-box{width:100%;max-width:760px;max-height:100%;display:flex;flex-direction:column;background:#fff;border-radius:1.1rem;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}" +
    ".wc-head{padding:.8rem 1rem .3rem;font-weight:700;color:#374151;font-size:1.05rem}" +
    ".wc-main{flex:1;min-height:0;overflow:auto;padding:.3rem 1rem .6rem;display:flex;flex-direction:column;gap:.7rem}" +
    ".wc-main label{display:block;font-size:.8rem;color:#4b5563}" +
    ".wc-main input[type=number],.wc-main input[type=text],.wc-main select{width:100%;height:2.6rem;box-sizing:border-box;padding:0 .6rem;border:1px solid #d1d5db;border-radius:.5rem;font:inherit;background:#fff;min-width:0}" +
    ".wc-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.wc-row>*{min-width:0}" +
    ".wc-sec{border:1px solid #e5e7eb;border-radius:.7rem;padding:.55rem .7rem;display:flex;flex-direction:column;gap:.45rem}" +
    ".wc-sec h4{font-size:.85rem;font-weight:700;color:#5b21b6}" +
    ".wc-picks{display:flex;flex-wrap:wrap;gap:.35rem}" +
    ".wc-picks label{display:flex;align-items:center;gap:.3rem;border:1px solid #d8d0f5;border-radius:999px;padding:.2rem .6rem;font-size:.8rem;color:#374151;background:#fff}" +
    ".wc-picks input{width:auto}" +
    ".wc-info{font-size:.8rem;color:#5b21b6;font-weight:600}" +
    ".wc-tablewrap{max-height:38vh;overflow:auto;border:1px solid #e5e7eb;border-radius:.6rem}" +
    ".wc-table{width:100%;border-collapse:collapse;font-size:.8rem}.wc-table th,.wc-table td{padding:.3rem .5rem;text-align:left;border-bottom:1px solid #f3f4f6;white-space:nowrap}" +
    ".wc-table th{position:sticky;top:0;background:#f5f3ff;color:#4b5563}" +
    ".wc-skip{color:#9ca3af}.wc-ok{color:#166534;font-weight:700}" +
    ".wc-foot{padding:.5rem 1rem .8rem;border-top:1px solid #f3f4f6}" +
    ".wc-msg{min-height:1.1rem;font-size:.8rem;color:#374151;margin-bottom:.4rem}" +
    ".wc-actions{display:flex;gap:.6rem;justify-content:flex-end}" +
    ".wc-actions button{border-radius:.6rem;padding:.5rem 1.1rem;font-weight:700;border:1px solid #d1d5db;background:#fff;color:#374151}" +
    ".wc-actions button.wc-go{background:#7c3aed;border-color:#7c3aed;color:#fff}.wc-actions button:disabled{opacity:.5}" +
    ".teacher-jobs-table td.teacher-summary-cell{white-space:nowrap;font-size:.72rem;line-height:1.2;padding:.2rem .45rem;color:#4b5563;width:1%}";

  async function openWorkCalc(room) {
    if (!lastWork || !lastWork.assignments.length) { alert("ห้องนี้ยังไม่มีงาน"); return; }
    if (!document.getElementById("wc-style")) {
      const st = document.createElement("style");
      st.id = "wc-style"; st.textContent = WC_CSS; document.head.appendChild(st);
    }
    const saved = wcLoad(room) || {};
    const students = sortByNumber(lastWork.students || []).map(function (x) { return x.st; });
    const assigns = lastWork.assignments;
    let table = { columns: [], students: [] };
    let plan = [];

    function el(tag, cls, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }
    function field(label, input) {
      const l = el("label"); l.appendChild(document.createTextNode(label)); l.appendChild(input); return l;
    }
    function sec(title) { const s = el("div", "wc-sec"); s.appendChild(el("h4", "", title)); return s; }

    const layer = el("div", "wc-layer");
    document.body.classList.add("tap-open");
    const box = el("div", "wc-box");
    box.appendChild(el("div", "wc-head", "คำนวณคะแนนงาน · ห้อง " + room.room));
    const main = el("div", "wc-main");

    const total = el("input"); total.type = "number"; total.min = "0"; total.step = "any"; total.inputMode = "decimal";
    total.placeholder = "เช่น 15"; total.value = saved.total || "";
    const s1 = sec("1) คะแนนเก็บจากงานรวมกี่คะแนน");
    s1.appendChild(field("คะแนนรวมของงานทั้งหมดที่เลือก", total));

    const s2 = sec("2) งานที่นำมานับ");
    const picks = el("div", "wc-picks");
    const pickSet = new Set((Array.isArray(saved.picked) ? saved.picked : assigns.map(function (a) { return a.id; })).map(String));
    const boxes = assigns.map(function (a) {
      const l = el("label"); const c = document.createElement("input"); c.type = "checkbox"; c.checked = pickSet.has(String(a.id)); c.value = a.id;
      l.appendChild(c); l.appendChild(document.createTextNode(a.title)); picks.appendChild(l); return c;
    });
    const pickBtns = el("div", "wc-row");
    const allBtn = el("button", "", "เลือกทั้งหมด"); allBtn.type = "button";
    const noneBtn = el("button", "", "ล้างที่เลือก"); noneBtn.type = "button";
    [allBtn, noneBtn].forEach(function (b) { b.style.cssText = "border:1px solid #d1d5db;border-radius:.5rem;padding:.3rem .6rem;font-size:.8rem;background:#fff"; });
    pickBtns.style.flexWrap = "nowrap"; pickBtns.append(allBtn, noneBtn);
    const info = el("div", "wc-info");
    s2.append(picks, pickBtns, info);

    const lateMode = el("select");
    lateMode.append(new Option("ได้กี่ % ของชิ้นนั้น", "pct"), new Option("หักชิ้นละกี่คะแนน", "deduct"));
    lateMode.value = saved.lateMode || "pct";
    const lateVal = el("input"); lateVal.type = "number"; lateVal.min = "0"; lateVal.step = "any"; lateVal.inputMode = "decimal";
    lateVal.value = saved.lateVal != null ? saved.lateVal : 50;
    const absentMode = el("select");
    absentMode.append(new Option("ไม่มาโรงเรียน = ได้ 0 ชิ้นนั้น", "zero"), new Option("ไม่มาโรงเรียน = ไม่นับชิ้นนั้น", "exclude"));
    absentMode.value = saved.absentMode || "zero";
    const useDelta = document.createElement("input"); useDelta.type = "checkbox"; useDelta.checked = saved.useDelta !== false; useDelta.style.width = "auto";
    const deltaLabel = el("label"); deltaLabel.style.cssText = "display:flex;gap:.4rem;align-items:center";
    deltaLabel.append(useDelta, document.createTextNode("รวมคะแนน +1/-1 ที่ให้ไว้ในแต่ละงาน"));
    const s3 = sec("3) กติกา");
    const lateLabel = field("เปอร์เซ็นต์ (%)", lateVal);
    const r3 = el("div", "wc-row"); r3.append(field("ส่งช้า", lateMode), lateLabel);
    s3.append(r3, field("ไม่มาโรงเรียน", absentMode), deltaLabel);
    s3.appendChild(el("div", "wc-info", "ยังไม่ส่ง = 0 · ไม่มีสิทธิ์ส่ง = ไม่นับชิ้นนั้นเสมอ"));

    const dest = el("select");
    const newName = el("input"); newName.type = "text"; newName.placeholder = "ชื่อช่องคะแนนใหม่ เช่น คะแนนเก็บ"; newName.value = saved.destTitle || "คะแนนเก็บ";
    const mode = el("select");
    mode.append(new Option("ข้ามคนที่มีคะแนนแล้ว", "skip"), new Option("เขียนทับคะแนนเดิม", "over"), new Option("บวกเพิ่มเข้าช่องเดิม", "add"));
    mode.value = "skip";
    const s4 = sec("4) ส่งเข้าช่องคะแนน");
    const r4 = el("div", "wc-row"); r4.append(field("ช่องปลายทาง", dest), field("ถ้าช่องมีคะแนนอยู่แล้ว", mode));
    s4.append(r4, newName);

    const wrap = el("div", "wc-tablewrap");
    main.append(s1, s2, s3, s4, wrap);

    const foot = el("div", "wc-foot");
    const msg = el("div", "wc-msg"); msg.setAttribute("aria-live", "polite");
    const actions = el("div", "wc-actions");
    const closeBtn = el("button", "", "ปิด"); closeBtn.type = "button";
    const go = el("button", "wc-go", "ส่งคะแนนเข้าตาราง"); go.type = "button"; go.disabled = true;
    actions.append(closeBtn, go); foot.append(msg, actions);
    box.append(main, foot); layer.appendChild(box); document.body.appendChild(layer);

    function close() { document.body.classList.remove("tap-open"); layer.remove(); refreshSummaryCells(); }
    closeBtn.onclick = close;
    layer.addEventListener("click", function (e) { if (e.target === layer) close(); });

    function cfgNow() {
      return {
        total: Number(total.value) || 0,
        picked: assigns.filter(function (a, i) { return boxes[i].checked; }).map(function (a) { return a.id; }),
        lateMode: lateMode.value, lateVal: Number(lateVal.value) || 0,
        absentMode: absentMode.value, useDelta: useDelta.checked,
        destTitle: dest.value === "__new" ? newName.value.trim() : ((table.columns.find(function (c) { return String(c.id) === dest.value; }) || {}).title || "")
      };
    }

    function colOf(id) { return table.columns.find(function (c) { return String(c.id) === String(id); }); }

    function preview() {
      const cfg = cfgNow();
      const picked = wcPicked(cfg);
      const isNew = dest.value === "__new";
      newName.style.display = isNew ? "" : "none";
      mode.disabled = isNew;
      const how = isNew ? "skip" : mode.value;
      lateVal.max = cfg.lateMode === "pct" ? "100" : "";
      lateLabel.firstChild.textContent = cfg.lateMode === "pct" ? "เปอร์เซ็นต์ (%)" : "คะแนนที่หักต่อชิ้น";
      const col = isNew ? null : colOf(dest.value);
      const added = how === "add" && col ? wcReadAdded(room, col.id) : {};
      const oldOf = {};
      (table.students || []).forEach(function (s) { oldOf[String(s.id)] = col ? s.scores && s.scores[col.column] : ""; });

      const first = picked.length ? wcCompute({ statuses: [] }, picked, cfg) : null;
      const sample = students.length ? wcCompute(students[0], picked, cfg) : null;
      if (!picked.length) info.textContent = "ยังไม่ได้เลือกงาน";
      else if (!(cfg.total > 0)) info.textContent = "เลือกแล้ว " + picked.length + " งาน · กรอกคะแนนรวมด้านบนเพื่อคำนวณ";
      else info.textContent = "นับ " + picked.length + " งาน · ชิ้นละ " + wcFloor(cfg.total / picked.length) + " คะแนน (ส่งครบได้ " + cfg.total + ")";

      plan = [];
      const t = el("table", "wc-table");
      const hr = el("tr");
      ["เลขที่", "ชื่อ", "ส่ง/ช้า/ไม่ส่ง", "ได้", how === "add" ? "รวมเป็น" : "ลงช่อง"].forEach(function (x) { hr.appendChild(el("th", "", x)); });
      t.appendChild(el("thead")).appendChild(hr);
      const tb = t.appendChild(el("tbody"));
      students.forEach(function (st) {
        const r = wcCompute(st, picked, cfg);
        const old0 = oldOf[String(st.id)];
        const old = old0 == null ? "" : String(old0).trim();
        let skip = "";
        if (r.score === null) skip = "รอกรอกคะแนนรวม";
        else if (how === "add" && old !== "" && isNaN(Number(old))) skip = "คะแนนเดิมไม่ใช่ตัวเลข";
        else if (how === "add" && Object.prototype.hasOwnProperty.call(added, String(st.id)) && added[String(st.id)] !== old) skip = "บวกไปแล้ว";
        else if (how !== "add" && !isNew && old !== "" && Number(old) === r.score) skip = "ตรงกันแล้ว";
        else if (how === "skip" && !isNew && old !== "") skip = "มีคะแนนแล้ว";
        let final = r.score;
        if (!skip && how === "add") final = Math.round((Number(old || 0) + r.score) * 1e6) / 1e6;
        if (!skip) plan.push({ id: String(st.id), name: st.name, score: final, before: old });
        const tr = el("tr");
        tr.appendChild(el("td", "", String(studentNumber(st))));
        tr.appendChild(el("td", "", st.name || st.id));
        tr.appendChild(el("td", "", r.n ? r.sub + " / " + r.late + " / " + r.miss + (r.excl ? " (ไม่นับ " + r.excl + ")" : "") : "-"));
        tr.appendChild(el("td", "", r.score === null ? "-" : String(r.score)));
        tr.appendChild(el("td", skip ? "wc-skip" : "wc-ok", skip ? "ข้าม: " + skip : (how === "add" ? (old || "0") + " + " + r.score + " = " + final : String(final))));
        tb.appendChild(tr);
      });
      wrap.replaceChildren(t);
      go.disabled = !plan.length;
      go.textContent = plan.length ? "ส่งคะแนน " + plan.length + " คน" : "ไม่มีคะแนนที่ต้องส่ง";
    }

    function fillDest(selectId) {
      dest.replaceChildren();
      (table.columns || []).filter(function (c) { return !isFormulaColTitle(c.title); }).forEach(function (c) {
        dest.appendChild(new Option(c.title, String(c.id)));
      });
      dest.appendChild(new Option("+ สร้างช่องคะแนนใหม่", "__new"));
      let pick = selectId;
      if (!pick) {
        const same = (table.columns || []).find(function (c) { return !isFormulaColTitle(c.title) && String(c.title).trim() === String(saved.destTitle || "").trim(); });
        pick = same ? String(same.id) : "__new";
      }
      dest.value = pick;
    }

    function onChange() { msg.textContent = ""; if (table) { wcSave(room, cfgNow()); preview(); } }
    [total, lateVal].forEach(function (e) { e.addEventListener("input", onChange); });
    [lateMode, absentMode, useDelta, mode, dest, newName].forEach(function (e) { e.addEventListener("change", onChange); });
    newName.addEventListener("input", onChange);
    boxes.forEach(function (c) { c.addEventListener("change", onChange); });
    lateMode.addEventListener("change", function () { lateVal.value = lateMode.value === "pct" ? 50 : 0.5; });
    allBtn.onclick = function () { boxes.forEach(function (c) { c.checked = true; }); onChange(); };
    noneBtn.onclick = function () { boxes.forEach(function (c) { c.checked = false; }); onChange(); };

    async function loadTable() {
      const data = await sendTeacherAction("teacher_get_room_scores", room);
      table = { columns: data.columns || [], students: data.students || [] };
    }

    try {
      msg.textContent = "กำลังโหลดตารางคะแนน...";
      await loadTable(); fillDest(); msg.textContent = ""; preview();
    } catch (e) { msg.textContent = "โหลดตารางคะแนนไม่สำเร็จ: " + (e.message || e); }

    go.onclick = async function () {
      const cfg = cfgNow();
      const isNew = dest.value === "__new";
      const adding = !isNew && mode.value === "add";
      if (isNew) {
        if (!cfg.destTitle || isFormulaColTitle(cfg.destTitle)) { msg.textContent = "กรุณาตั้งชื่อช่องคะแนน (ห้ามใช้ รวมคะแนน / เกรด)"; return; }
        if (table.columns.some(function (c) { return String(c.title).trim() === cfg.destTitle; })) { msg.textContent = "มีช่องชื่อนี้แล้ว เลือกจากรายการด้านบน"; return; }
      }
      if (!isNew && mode.value === "over" && !confirm("เขียนทับคะแนนในช่อง \"" + dest.options[dest.selectedIndex].text + "\" จำนวน " + plan.length + " คน ?")) return;
      if (adding && !confirm("บวกคะแนนเพิ่มเข้าช่อง \"" + dest.options[dest.selectedIndex].text + "\" จำนวน " + plan.length + " คน ?")) return;
      const controls = [go, closeBtn, total, lateMode, lateVal, absentMode, useDelta, dest, newName, mode, allBtn, noneBtn].concat(boxes);
      controls.forEach(function (c) { c.disabled = true; });
      const failed = [];
      try {
        let colId = dest.value;
        if (isNew) {
          const r = await sendTeacherAction("teacher_add_score", { ...room, title: cfg.destTitle });
          if (r && r.success === false) throw new Error(r.message || "สร้างช่องคะแนนไม่สำเร็จ");
          await loadTable();
          const made = table.columns.find(function (c) { return String(c.title).trim() === cfg.destTitle; });
          if (!made) throw new Error("สร้างช่องคะแนนไม่สำเร็จ");
          colId = String(made.id); fillDest(colId);
        } else if (adding) {
          // โหลดคะแนนล่าสุดก่อนบวก เผื่อมีการแก้ในตารางระหว่างเปิดหน้านี้ค้างไว้
          await loadTable(); preview();
        }
        const jobs = plan.slice();
        for (let i = 0; i < jobs.length; i++) {
          msg.textContent = "กำลังส่ง " + (i + 1) + "/" + jobs.length + "...";
          if (adding) wcMarkAdded(room, colId, jobs[i].id, jobs[i].before);
          try {
            const res = await sendTeacherAction("teacher_update_score", { ...room, studentId: jobs[i].id, colId: colId, score: String(jobs[i].score) });
            if (res && res.success === false) throw new Error(res.message || "fail");
          } catch (e) { failed.push(jobs[i].name || jobs[i].id); }
        }
        let syncNote = "";
        msg.textContent = "กำลังคิดรวมคะแนนและเกรด...";
        try { if (window.__syncScoreFormulas) await window.__syncScoreFormulas(room); }
        catch (e) { syncNote = " · ช่องรวม/เกรดยังไม่อัปเดต ให้เปิดตารางคะแนนของห้องนี้หนึ่งครั้ง"; }
        await loadTable(); fillDest(colId); mode.value = "skip"; wcSave(room, cfgNow());
        try { await loadTeacherScores(); } catch (e) {}
        preview();
        msg.textContent = "ส่งสำเร็จ " + (jobs.length - failed.length) + " คน" + (failed.length ? " · ไม่สำเร็จ: " + failed.join(", ") : "") + syncNote;
      } catch (e) {
        msg.textContent = "ผิดพลาด: " + (e.message || e);
      } finally {
        controls.forEach(function (c) { c.disabled = false; });
        mode.disabled = dest.value === "__new";
        preview();
      }
    };
  }

  function refreshSummaryCells() {
    document.querySelectorAll("#teacher-jobs-body td[data-sum-for]").forEach(function (td) {
      const st = (lastWork && lastWork.students || []).find(function (s) { return String(s.id) === td.dataset.sumFor; });
      if (st) td.textContent = wcSummaryText(st);
    });
  }

  function setupWorkTools(room, assignment, body) {
    const tools = document.getElementById("teacher-work-tools");
    if (!tools) return;
    tools.classList.toggle("hidden", !assignment);
    document.getElementById("teacher-tap-open")?.classList.toggle("hidden", !assignment);
    document.getElementById("teacher-calc-open")?.classList.toggle("hidden", !assignment);
    if (!assignment) return;

    const dueInput = document.getElementById("teacher-work-due");
    const rename = document.getElementById("teacher-rename-job");
    const copy = document.getElementById("teacher-copy-line");
    const share = document.getElementById("teacher-share-line");
    const copyOpen = document.getElementById("teacher-copy-open");
    if (copyOpen) copyOpen.onclick = function () { openCopyDialog(room); };

    function busy() {
      if (body.querySelector(".teacher-saving")) {
        alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
        return true;
      }
      return false;
    }

    if (dueInput) {
      dueInput.value = assignment.dueDate || "";
      dueInput.onchange = async function () {
        const value = dueInput.value;
        try {
          await sendTeacherAction("teacher_set_work_due", {
            ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: value
          });
          assignment.dueDate = value;
          const cd = document.getElementById("teacher-clear-due");
          if (cd) cd.disabled = !value;
          refreshWorkCards();
        } catch (error) {
          showError(error);
          dueInput.value = assignment.dueDate || "";
        }
      };
    }

    const clearDue = document.getElementById("teacher-clear-due");
    if (clearDue) {
      clearDue.disabled = !assignment.dueDate;
      clearDue.onclick = async function () {
        if (!assignment.dueDate) return;
        try {
          await sendTeacherAction("teacher_set_work_due", {
            ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: ""
          });
          assignment.dueDate = "";
          if (dueInput) dueInput.value = "";
          clearDue.disabled = true;
          refreshWorkCards();
        } catch (error) { showError(error); }
      };
    }

    function openDeltaDialog(delta) {
      const dlg = document.getElementById("teacher-delta-dialog");
      if (!dlg) return;
      const list = document.getElementById("teacher-delta-list");
      const msg = document.getElementById("teacher-delta-message");
      const all = document.getElementById("teacher-delta-all");
      const idx = Number(assignment.column) - 5;
      document.getElementById("teacher-delta-title").textContent = (delta > 0 ? "+1" : "-1") + " คะแนน";
      document.getElementById("teacher-delta-work").textContent = "งาน: " + assignment.title;
      msg.textContent = "";
      all.checked = false;
      list.replaceChildren();
      (lastWork?.students || []).forEach(function (st) {
        const cur = Number((st.deltas || [])[idx] || 0);
        const label = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = st.id;
        const t = document.createElement("span");
        t.textContent = (st.number ? st.number + " " : "") + (st.name || st.id) + (cur ? "  (ตอนนี้ " + (cur > 0 ? "+" : "") + cur + ")" : "");
        label.append(cb, t);
        list.appendChild(label);
      });
      all.onchange = function () {
        list.querySelectorAll("input").forEach(function (c) { c.checked = all.checked; });
      };
      async function apply(value) {
        const ids = Array.from(list.querySelectorAll("input:checked")).map(function (c) { return c.value; });
        if (!ids.length) { msg.textContent = "กรุณาเลือกนักเรียนอย่างน้อย 1 คน"; return; }
        msg.textContent = "กำลังบันทึก...";
        try {
          await supabaseRpc("dash_teacher_set_score_delta", {
            p_token: sessionStorage.getItem("teacherToken") || "",
            p_subject: room.subject,
            p_room: String(room.room),
            p_assign_id: assignment.id,
            p_student_ids: ids,
            p_delta: value
          });
          dlg.close();
          await loadTeacherWork(assignment.column);
        } catch (error) { msg.textContent = ""; showError(error); }
      }
      document.getElementById("teacher-delta-form").onsubmit = function (e) { e.preventDefault(); apply(delta); };
      document.getElementById("teacher-delta-clear").onclick = function () { apply(0); };
      document.getElementById("teacher-delta-cancel").onclick = function () { dlg.close(); };
      dlg.showModal();
    }
    document.getElementById("teacher-multi-status")?.remove();

    let tapBtn = document.getElementById("teacher-tap-open");
    if (!tapBtn) {
      tapBtn = document.createElement("button");
      tapBtn.type = "button";
      tapBtn.id = "teacher-tap-open";
      tapBtn.className = "teacher-tool-button is-primary";
      tapBtn.textContent = "รับงานแบบแตะเลขที่";
      document.getElementById("teacher-job-search").insertAdjacentElement("beforebegin", tapBtn);
    }
    tapBtn.classList.remove("hidden");
    let calcBtn = document.getElementById("teacher-calc-open");
    if (!calcBtn) {
      calcBtn = document.createElement("button");
      calcBtn.type = "button";
      calcBtn.id = "teacher-calc-open";
      calcBtn.className = "teacher-tool-button is-primary";
      calcBtn.textContent = "คำนวณคะแนนงาน";
      calcBtn.title = "แปลงการส่งงานเป็นคะแนนเก็บ แล้วส่งเข้าตารางคะแนน";
      tapBtn.insertAdjacentElement("beforebegin", calcBtn);
    }
    calcBtn.classList.remove("hidden");
    calcBtn.onclick = function () { ensureTapStyle(); openWorkCalc(room); };
    tapBtn.onclick = function () {
      if (!busy()) openTapReceive(room, assignment);
    };

    const dPlus = document.getElementById("teacher-delta-plus");
    const dMinus = document.getElementById("teacher-delta-minus");
    if (dPlus) dPlus.onclick = function () { openDeltaDialog(1); };
    if (dMinus) dMinus.onclick = function () { openDeltaDialog(-1); };

    if (rename) {
      rename.onclick = async function () {
        if (busy()) return;
        const name = prompt("ชื่อหัวข้องานใหม่", assignment.title);
        if (name === null || !name.trim() || name.trim() === assignment.title) return;
        const newTitle = name.trim();
        const wasHidden = !!lastWork?.hiddenWorkSet?.has(assignment.title.trim());
        try {
          await sendTeacherAction("teacher_rename_work", {
            ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: newTitle
          });
          if (wasHidden) {
            await Promise.all([
              supabaseRpc("dash_teacher_set_score_visibility", {
                p_token: sessionStorage.getItem("teacherToken") || "",
                p_subject: room.subject,
                p_room: String(room.room),
                p_col_title: WORK_VIS_PREFIX + assignment.title,
                p_is_hidden: false
              }).catch(function () {}),
              supabaseRpc("dash_teacher_set_score_visibility", {
                p_token: sessionStorage.getItem("teacherToken") || "",
                p_subject: room.subject,
                p_room: String(room.room),
                p_col_title: WORK_VIS_PREFIX + newTitle,
                p_is_hidden: true
              }).catch(function () {})
            ]);
          }
          await loadTeacherWork(assignment.column);
        } catch (error) { showError(error); }
      };
    }

    if (copy) {
      copy.onclick = async function () {
        const text = buildLineSummary();
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
        if (!ok) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { ok = document.execCommand("copy"); } catch (e) {}
          ta.remove();
        }
        const old = copy.textContent;
        copy.textContent = ok ? "คัดลอกแล้ว" : "คัดลอกไม่ได้";
        setTimeout(function () { copy.textContent = old; }, 1800);
      };
    }

    if (share) {
      share.onclick = function () {
        window.open("https://line.me/R/share?text=" + encodeURIComponent(buildLineSummary()), "_blank", "noopener");
      };
    }
  }

  function buildLineSummary() {
    if (!lastWork) return "";
    const r = lastWork.room || {};
    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject;
    const lines = ["สรุปงานค้างส่ง " + subj + " ห้อง " + r.room];
    let any = false;
    lastWork.assignments.forEach(function (a) {
      const list = pendingStudents(Number(a.column));
      if (!list.length) return;
      any = true;
      const due = formatDueDate(a.dueDate);
      lines.push("");
      lines.push("• " + a.title + (due ? " (ส่งภายใน " + due + ")" : "") + " ค้าง " + list.length + " คน");
      lines.push("  เลขที่ " + list.map(function (st) { return st.number || st.id; }).join(", "));
    });
    if (!any) lines.push("ไม่มีงานค้างส่ง");
    return lines.join("\n");
  }

  // CREATE ROOM (admin only)
  (function setupCreateRoom() {
    const dialog = document.getElementById("teacher-room-dialog");
    const form = document.getElementById("teacher-room-form");
    if (!dialog || !form) return;

    const msg = document.getElementById("new-room-message");
    const submit = document.getElementById("new-room-submit");
    const cancel = document.getElementById("new-room-cancel");

    function syncVisibility() {
      let admin = false;
      try { admin = sessionStorage.getItem("teacherRole") === "admin"; } catch (e) {}
      const openBtn = document.getElementById("teacher-create-room-open");
      if (openBtn) openBtn.classList.toggle("hidden", !admin);
      const delBtn = document.getElementById("teacher-delete-room");
      if (delBtn) delBtn.classList.toggle("hidden", !admin);

      const list = document.getElementById("new-room-subject-list");
      const signature = Object.keys(window.teacherSubjectLabels || {}).join("|");
      if (list && list.dataset.signature !== signature) {
        list.dataset.signature = signature;
        list.replaceChildren();
        Object.keys(window.teacherSubjectLabels || {}).forEach(function (key) {
          const o = document.createElement("option");
          o.value = key;
          list.appendChild(o);
        });
      }
    }

    if (window.MutationObserver) {
      new MutationObserver(syncVisibility).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("teacherLoginSuccess", syncVisibility);
    syncVisibility();

    document.addEventListener("click", function (event) {
      if (!event.target.closest || !event.target.closest("#teacher-create-room-open")) return;
      msg.textContent = "";
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
    });
    cancel.addEventListener("click", function () {
      if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
    });


    // นำเข้ารายชื่อจากไฟล์ Excel/CSV: เติมลงช่องรายชื่อ (เลขที่, รหัส, ชื่อ, ชื่อเล่น)
    (function () {
      const ta = document.getElementById("new-room-students");
      const file = document.getElementById("new-room-students-file");
      if (!ta || !file) return;
      file.addEventListener("change", async function () {
        const f = file.files && file.files[0];
        if (!f) return;
        try {
          if (!window.XLSX) throw new Error("โหลดตัวอ่านไฟล์ Excel ไม่สำเร็จ ให้วางรายชื่อจาก Excel ลงในช่องแทน");
          const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
          const grid = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" });
          const lines = [];
          grid.forEach(function (r) {
            const c = r.slice(0, 4).map(function (v) { return String(v == null ? "" : v).trim(); });
            if (!c[0] && !c[1] && !c[2]) return;
            if (!lines.length && !/^\d+$/.test(c[0])) return; // ข้ามแถวหัวตาราง
            lines.push(c.join("\t"));
          });
          if (!lines.length) throw new Error("ไม่พบรายชื่อในไฟล์ (คอลัมน์: เลขที่, รหัส, ชื่อ, ชื่อเล่น)");
          ta.value = lines.join("\n");
          msg.textContent = "นำเข้า " + lines.length + " รายชื่อจากไฟล์ — ตรวจสอบก่อนกดสร้างห้อง";
        } catch (e) { msg.textContent = e.message; }
        file.value = "";
      });
    })();

    function parseStudents(text) {
      const rows = [];
      text.split(/\r?\n/).forEach(function (line) {
        if (!line.trim()) return;
        const cols = (line.indexOf("\t") !== -1 ? line.split("\t") : line.split(",")).map(function (c) { return c.trim(); });
        rows.push(cols);
      });
      return rows;
    }

    document.addEventListener("click", async function (event) {
      const btn = event.target.closest && event.target.closest("#teacher-delete-room");
      if (!btn || btn.disabled) return;

      let room;
      try { room = selectedRoom(); } catch (error) { return showError(error); }
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      const name = subj + " ห้อง " + room.room;

      if (!confirm("ต้องการลบ " + name + " ใช่ไหม\nข้อมูลงานและคะแนนทั้งหมดของห้องนี้จะถูกลบ")) return;
      if (!confirm("ยืนยันอีกครั้ง: ลบ " + name + " ถาวร")) return;

      btn.disabled = true;
      try {
        await sendTeacherAction("teacher_delete_room", { ...room, title: room.room });
        alert("ลบห้องเรียบร้อย");
        document.getElementById("teacher-room-back")?.click();
        document.getElementById("teacher-overview-refresh")?.click();
      } catch (error) {
        showError(error);
      } finally {
        btn.disabled = false;
      }
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const students = parseStudents(document.getElementById("new-room-students").value);
      if (!students.length || students.some(function (r) { return r.length < 3; })) {
        msg.textContent = "รายชื่อต้องมีอย่างน้อย 3 ช่องต่อแถว: เลขที่, รหัส, ชื่อ (ชื่อเล่นไม่บังคับ)";
        return;
      }
      if (!confirm("สร้างห้องใหม่และรายชื่อนักเรียน ใช่ไหม")) return;

      const subject = document.getElementById("new-room-subject").value.trim();
      submit.disabled = true;
      msg.textContent = "กำลังสร้างห้อง...";
      try {
        const result = await sendTeacherAction("teacher_create_room", {
          payload: {
            subject: subject,
            subjectLabel: document.getElementById("new-room-subject-label").value.trim(),
            room: document.getElementById("new-room-room").value.trim(),
            roomLabel: document.getElementById("new-room-room-label").value.trim(),
            students: students
          }
        });
        msg.textContent = result.message || "สร้างห้องเรียบร้อย";
        form.reset();
        if (dialog.close) dialog.close();
        const refresh = document.getElementById("teacher-overview-refresh");
        if (refresh) refresh.click();
      } catch (error) {
        msg.textContent = error.message || "สร้างห้องไม่สำเร็จ";
      } finally {
        submit.disabled = false;
      }
    });
  })();

  // COPY WORKS TO OTHER ROOMS
  function openCopyDialog(room) {
    const dialog = document.getElementById("teacher-copy-dialog");
    if (!dialog || !lastWork) return;

    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
    document.getElementById("teacher-copy-source").textContent = "จาก " + subj + " ห้อง " + room.room;
    document.getElementById("teacher-copy-message").textContent = "";

    const works = document.getElementById("teacher-copy-works");
    works.replaceChildren();
    lastWork.assignments.forEach(function (a) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = true;
      box.value = a.title;
      label.append(box, document.createTextNode(" " + a.title + (a.dueDate ? " (" + formatDueDate(a.dueDate) + ")" : "")));
      works.appendChild(label);
    });

    const rooms = document.getElementById("teacher-copy-rooms");
    rooms.replaceChildren();
    (window.teacherRoomData || []).forEach(function (r) {
      if (String(r.subject) === String(room.subject) && String(r.room) === String(room.room)) return;
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.dataset.subject = r.subject;
      box.dataset.room = r.room;
      label.append(box, document.createTextNode(" " + (window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject) + " ห้อง " + (r.roomLabel || r.room)));
      rooms.appendChild(label);
    });

    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
  }

  (function setupCopyDialog() {
    const dialog = document.getElementById("teacher-copy-dialog");
    const form = document.getElementById("teacher-copy-form");
    if (!dialog || !form) return;
    const msg = document.getElementById("teacher-copy-message");
    const submit = document.getElementById("teacher-copy-submit");

    document.getElementById("teacher-copy-cancel").addEventListener("click", function () {
      if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const titles = Array.from(document.querySelectorAll("#teacher-copy-works input:checked")).map(function (b) { return b.value; });
      const targets = Array.from(document.querySelectorAll("#teacher-copy-rooms input:checked")).map(function (b) {
        return { subject: b.dataset.subject, room: b.dataset.room };
      });
      if (!titles.length) { msg.textContent = "กรุณาเลือกงานอย่างน้อย 1 งาน"; return; }
      if (!targets.length) { msg.textContent = "กรุณาเลือกห้องปลายทางอย่างน้อย 1 ห้อง"; return; }
      if (!confirm("คัดลอก " + titles.length + " งาน ไป " + targets.length + " ห้อง ใช่ไหม")) return;

      let room;
      try { room = selectedRoom(); } catch (error) { msg.textContent = error.message; return; }

      submit.disabled = true;
      msg.textContent = "กำลังคัดลอก...";
      try {
        const result = await sendTeacherAction("teacher_copy_works", {
          ...room,
          payload: { titles: titles, targets: targets }
        });
        msg.textContent = (result.report || []).join("\n") || result.message;
        msg.style.whiteSpace = "pre-line";
        analytics.loadedAt = 0;
      } catch (error) {
        msg.textContent = error.message || "คัดลอกไม่สำเร็จ";
      } finally {
        submit.disabled = false;
      }
    });
  })();

  // TEACHER ANALYTICS
  const analytics = { data: null, loadedAt: 0, loading: false, subject: null };

  function byRoomNo(a, b) {
    const x = parseFloat(a.room), y = parseFloat(b.room);
    if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
    return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
  }

  function sortRoomsAsc(rooms) {
    const order = [];
    rooms.forEach(function (r) { if (order.indexOf(r.subject) === -1) order.push(r.subject); });
    return rooms.slice().sort(function (a, b) {
      return order.indexOf(a.subject) - order.indexOf(b.subject) || byRoomNo(a, b);
    });
  }
  const RISK_MIN_PENDING = 3;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fmt(n) {
    if (n === null || n === undefined || !isFinite(n)) return "–";
    return Number(n).toFixed(2).replace(/\.?0+$/, "");
  }

  function pct(part, whole) {
    return whole > 0 ? Math.round((part * 1000) / whole) / 10 : 0;
  }

  function loadAnalytics(force) {
    if (analytics.loading) return;
    if (!force && analytics.data && Date.now() - analytics.loadedAt < 60000) { renderAnalytics(); return; }
    if (!sessionStorage.getItem("teacherToken")) return;

    analytics.loading = true;
    const box = document.getElementById("teacher-analytics");
    if (box && !analytics.data) box.textContent = "กำลังโหลดสถิติเชิงลึก...";

    sendTeacherAction("teacher_get_analytics", {})
      .then(function (data) {
        analytics.data = sortRoomsAsc(data.rooms || []);
        analytics.loadedAt = Date.now();
      })
      .catch(function (error) {
        if (box && !analytics.data) box.textContent = "โหลดสถิติเชิงลึกไม่สำเร็จ: " + (error.message || "");
      })
      .finally(function () {
        analytics.loading = false;
        renderAnalytics();
      });
  }

  function currentScopeRooms() {
    const all = analytics.data || [];
    const sel = window.teacherSelectedRoom;
    if (sel) {
      return {
        mode: "room",
        rooms: all.filter(function (r) {
          return String(r.subject) === String(sel.subject) && String(r.room) === String(sel.room);
        })
      };
    }
    if (analytics.subject) {
      return { mode: "subject", rooms: all.filter(function (r) { return r.subject === analytics.subject; }) };
    }
    return { mode: "all", rooms: all };
  }

  function roomName(r) {
    return r.subjectLabel + " ห้อง " + (r.roomLabel || r.room);
  }

  function makeTable(headers, rows, className, leftCols) {
    leftCols = leftCols || [0];
    const wrap = el("div", "analytics-table-wrap");
    const table = el("table", "analytics-table " + (className || ""));
    const thead = el("thead");
    const hr = el("tr");
    headers.forEach(function (t, i) { hr.appendChild(el("th", leftCols.indexOf(i) !== -1 ? "is-left" : "", t)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = el("tbody");
    rows.forEach(function (cells) {
      const tr = el("tr");
      cells.forEach(function (c, i) {
        const cls = leftCols.indexOf(i) !== -1 ? "is-left" : "";
        if (c instanceof Node) { const td = el("td", cls); td.appendChild(c); tr.appendChild(td); }
        else tr.appendChild(el("td", cls, String(c)));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function section(title, note, open) {
    const d = el("details", "analytics-block");
    if (open) d.open = true;
    const sm = el("summary");
    sm.appendChild(el("strong", "", title));
    if (note) sm.appendChild(el("span", "analytics-note", note));
    d.appendChild(sm);
    return d;
  }

  function passMarks() {
    try { return JSON.parse(localStorage.getItem("teacherPassMarks") || "{}") || {}; } catch (e) { return {}; }
  }
  function savePassMark(title, value) {
    try {
      const m = passMarks();
      if (value === "" || isNaN(Number(value))) delete m[title]; else m[title] = Number(value);
      localStorage.setItem("teacherPassMarks", JSON.stringify(m));
    } catch (e) {}
  }

  function renderSubjectCards(box, rooms) {
    if (!rooms.length) { box.appendChild(el("p", "analytics-empty", "ยังไม่มีข้อมูลสถิติ")); return; }

    box.appendChild(el("h3", "analytics-heading", "สถิติเชิงลึก: เลือกวิชา"));
    const grid = el("div", "subject-card-grid");
    const order = [];
    rooms.forEach(function (r) { if (order.indexOf(r.subject) === -1) order.push(r.subject); });

    order.forEach(function (key) {
      const list = rooms.filter(function (r) { return r.subject === key; });
      let students = 0, done = 0, miss = 0, risk = 0, never = 0;
      list.forEach(function (r) {
        students += r.students.length;
        done += r.summary.submitted;
        miss += r.summary.missing;
        r.students.forEach(function (s) {
          if (s.pending >= RISK_MIN_PENDING) risk++;
          if (s.views === 0) never++;
        });
      });

      const card = el("button", "subject-card");
      card.type = "button";
      card.appendChild(el("span", "subject-card-title", list[0].subjectLabel));
      card.appendChild(el("span", "subject-card-sub", list.length + " ห้อง • นักเรียน " + students + " คน"));
      card.appendChild(el("span", "subject-card-rate", pct(done, done + miss) + "%"));
      card.appendChild(el("span", "subject-card-rate-label", "อัตราการส่งงานรวม"));
      const stats = el("span", "subject-card-stats");
      [["ค้างอยู่", miss + " รายการ"], ["เสี่ยง", risk + " คน"], ["ไม่เคยเข้าดู", never + " คน"]].forEach(function (x) {
        const cell = el("span", "subject-card-stat");
        cell.appendChild(el("strong", "", x[1]));
        cell.appendChild(el("small", "", x[0]));
        stats.appendChild(cell);
      });
      card.appendChild(stats);
      card.appendChild(el("span", "subject-card-open", "ดูรายละเอียด ›"));
      card.addEventListener("click", function () { analytics.subject = key; renderAnalytics(); box.scrollIntoView({ behavior: "smooth", block: "start" }); });
      grid.appendChild(card);
    });

    box.appendChild(grid);
  }

  function renderAnalytics() {
    const box = document.getElementById("teacher-analytics");
    if (!box) return;
    if (!analytics.data) return;

    const scope = currentScopeRooms();
    const rooms = scope.rooms;
    const rn = scope.mode === "subject" ? function (r) { return "ห้อง " + (r.roomLabel || r.room); } : roomName;
    box.replaceChildren();

    if (scope.mode === "all") { renderSubjectCards(box, rooms); return; }

    if (!rooms.length) { box.appendChild(el("p", "analytics-empty", "ยังไม่มีข้อมูลสถิติของห้องนี้")); return; }

    if (scope.mode === "subject") {
      const back = el("button", "analytics-back", "← กลับไปเลือกวิชา");
      back.type = "button";
      back.addEventListener("click", function () { analytics.subject = null; renderAnalytics(); });
      box.appendChild(back);
    }

    box.appendChild(el("h3", "analytics-heading",
      scope.mode === "subject" ? "สถิติเชิงลึก: " + rooms[0].subjectLabel : "สถิติเชิงลึก: " + roomName(rooms[0])));

    if (scope.mode !== "room" && rooms.length > 1) {
      const rows = rooms.map(function (r) {
        const done = r.summary.submitted, miss = r.summary.missing;
        const risk = r.students.filter(function (s) { return s.pending >= RISK_MIN_PENDING; }).length;
        const never = r.students.filter(function (s) { return s.views === 0; }).length;
        return { r: r, rate: pct(done, done + miss), miss: miss, risk: risk, never: never };
      }).sort(function (a, b) { return byRoomNo(a.r, b.r); });
      const maxMiss = Math.max.apply(null, rows.map(function (x) { return x.miss; }));

      const d = section("เปรียบเทียบระหว่างห้อง", "เรียงตามเลขห้อง • ตัวหนาสีแดง = ค้างมากสุด", true);
      d.appendChild(makeTable(
        ["ห้อง", "นักเรียน", "ส่งแล้ว", "ยังไม่ส่ง (รายการ)", "เสี่ยง (คน)", "ไม่เคยเข้าดู (คน)"],
        rows.map(function (x) {
          const missCell = el("span", x.miss === maxMiss && maxMiss > 0 ? "is-worst" : "", String(x.miss));
          return [rn(x.r), x.r.students.length, x.rate + "%", missCell, x.risk, x.never];
        })
      ));
      box.appendChild(d);
    }

    const risky = [];
    rooms.forEach(function (r) {
      r.students.forEach(function (s) { if (s.pending >= RISK_MIN_PENDING) risky.push({ r: r, s: s }); });
    });
    risky.sort(function (a, b) { return b.s.pending - a.s.pending || byRoomNo(a.r, b.r) || parseFloat(a.s.no) - parseFloat(b.s.no); });
    {
      const d = section("นักเรียนเสี่ยง (ค้าง " + RISK_MIN_PENDING + " งานขึ้นไป)", risky.length + " คน", risky.length > 0 && risky.length <= 12);
      if (risky.length) {
        d.appendChild(makeTable(
          scope.mode !== "room" ? ["ห้อง", "เลขที่", "ชื่อ", "ค้าง (งาน)", "ส่งช้า"] : ["เลขที่", "ชื่อ", "ค้าง (งาน)", "ส่งช้า"],
          risky.map(function (x) {
            const row = [x.s.no, x.s.name, x.s.pending, x.s.late];
            return scope.mode !== "room" ? [rn(x.r)].concat(row) : row;
          }),
          "is-risk",
          scope.mode !== "room" ? [0, 2] : [1]
        ));
      } else d.appendChild(el("p", "analytics-empty", "ไม่มีนักเรียนที่ค้างถึงเกณฑ์"));
      box.appendChild(d);
    }

    {
      const map = {};
      rooms.forEach(function (r) {
        r.works.forEach(function (w) {
          const m = map[w.title] || (map[w.title] = { title: w.title, submitted: 0, late: 0, missing: 0, noperm: 0, total: 0 });
          m.submitted += w.submitted; m.late += w.late; m.missing += w.missing; m.noperm += w.noperm; m.total += w.total;
        });
      });
      const list = Object.keys(map).map(function (k) {
        const m = map[k];
        const eligible = m.total - m.noperm;
        m.rate = pct(m.submitted, eligible);
        m.eligible = eligible;
        return m;
      }).sort(function (a, b) { return a.rate - b.rate; });

      const d = section("อัตราการส่งต่องาน", "เรียงจากส่งน้อยสุด", false);
      if (list.length) {
        const wrap = el("div", "work-rate-list");
        list.forEach(function (m) {
          const row = el("div", "work-rate-row");
          row.appendChild(el("span", "work-rate-title", m.title));
          const track = el("span", "work-rate-track");
          const bar = el("span", "work-rate-bar" + (m.rate < 50 ? " is-low" : ""));
          bar.style.width = Math.max(m.rate, 1) + "%";
          track.appendChild(bar);
          row.appendChild(track);
          row.appendChild(el("span", "work-rate-value", m.rate + "% (" + m.submitted + "/" + m.eligible + ")"));
          wrap.appendChild(row);
        });
        d.appendChild(wrap);
      } else d.appendChild(el("p", "analytics-empty", "ยังไม่มีงาน"));
      box.appendChild(d);
    }

    {
      const map = {};
      rooms.forEach(function (r) {
        r.scores.forEach(function (sc) {
          const m = map[sc.title] || (map[sc.title] = { title: sc.title, values: [] });
          m.values = m.values.concat(sc.values);
        });
      });
      const titles = Object.keys(map).filter(function (t) { return map[t].values.length; });
      const marks = passMarks();

      const d = section("คะแนนเชิงสถิติ", "เฉลี่ย / สูงสุด / ต่ำสุด / ต่ำกว่าเกณฑ์", false);
      if (titles.length) {
        const wrap = el("div", "analytics-table-wrap");
        const table = el("table", "analytics-table");
        const thead = el("thead");
        const hr = el("tr");
        ["หัวข้อ", "จำนวนคน", "เฉลี่ย", "สูงสุด", "ต่ำสุด", "เกณฑ์ผ่าน (คะแนน)", "ต่ำกว่าเกณฑ์ (คน)"].forEach(function (t, i) { hr.appendChild(el("th", i === 0 ? "is-left" : "", t)); });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");

        titles.forEach(function (t) {
          const v = map[t].values;
          const avg = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
          const tr = el("tr");
          tr.appendChild(el("td", "is-left", t));
          tr.appendChild(el("td", "", v.length));
          tr.appendChild(el("td", "", fmt(avg)));
          tr.appendChild(el("td", "", fmt(Math.max.apply(null, v))));
          tr.appendChild(el("td", "", fmt(Math.min.apply(null, v))));

          const tdIn = el("td");
          const input = el("input", "pass-mark-input");
          input.type = "number";
          input.step = "any";
          input.placeholder = "ใส่เกณฑ์";
          input.setAttribute("aria-label", "เกณฑ์ผ่าน " + t);
          if (marks[t] !== undefined) input.value = marks[t];
          tdIn.appendChild(input);
          tr.appendChild(tdIn);

          const below = el("td", "", "–");
          function update() {
            savePassMark(t, input.value);
            below.textContent = input.value === "" ? "–" : String(v.filter(function (x) { return x < Number(input.value); }).length);
          }
          input.addEventListener("input", update);
          if (marks[t] !== undefined) below.textContent = String(v.filter(function (x) { return x < marks[t]; }).length);
          tr.appendChild(below);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        d.appendChild(wrap);
        d.appendChild(el("p", "analytics-note-block", "เกณฑ์ผ่านที่กรอกจะจำไว้ในเบราว์เซอร์เครื่องนี้ (ไม่ได้บันทึกลงฐานข้อมูล)"));
      } else d.appendChild(el("p", "analytics-empty", "ยังไม่มีคะแนนที่เป็นตัวเลข"));
      box.appendChild(d);
    }

    {
      const never = [];
      let total = 0;
      rooms.forEach(function (r) {
        r.students.forEach(function (s) { total++; if (s.views === 0) never.push({ r: r, s: s }); });
      });
      const d = section("นักเรียนที่ไม่เคยเข้ามาตรวจงาน", never.length + " จาก " + total + " คน", false);
      if (never.length) {
        d.appendChild(makeTable(
          scope.mode !== "room" ? ["ห้อง", "เลขที่", "ชื่อ"] : ["เลขที่", "ชื่อ"],
          never.map(function (x) {
            const row = [x.s.no, x.s.name];
            return scope.mode !== "room" ? [rn(x.r)].concat(row) : row;
          }),
          "",
          scope.mode !== "room" ? [0, 2] : [1]
        ));
      } else d.appendChild(el("p", "analytics-empty", "ทุกคนเคยเข้ามาตรวจแล้ว"));
      d.appendChild(el("p", "analytics-note-block", "นับจากประวัติการเข้าดูทั้งหมดที่บันทึกไว้"));
      box.appendChild(d);
    }
  }

  window.addEventListener("teacherLoginSuccess", function () {
    analytics.data = null;
    analytics.subject = null;
    loadAnalytics(true);
  });
  document.addEventListener("click", function (event) {
    const t = event.target;
    if (!t.closest) return;
    if (t.closest("#teacher-overview-refresh")) { loadAnalytics(true); return; }
    if (t.closest(".teacher-room-button, #teacher-room-back")) {
      setTimeout(function () { loadAnalytics(false); }, 80);
    }
  });

  // ===================================================
  // SEARCH / FILTER IN WORK TABLE
  // ===================================================

  function applyJobFilter() {
    const body = document.getElementById("teacher-jobs-body");
    const search = document.getElementById("teacher-job-search");
    const only = document.getElementById("teacher-job-pending-only");
    const counter = document.getElementById("teacher-job-filter-count");
    if (!body || !search || !only) return;

    const query = search.value.trim().toLowerCase();
    let shown = 0;
    let total = 0;

    body.querySelectorAll("tr").forEach(function (tr) {
      if (!tr.dataset.search) return;
      total++;
      const select = tr.querySelector("select");
      const pending = !!select && (select.value === "missing" || select.value === "absent");
      const visible = (!query || tr.dataset.search.includes(query)) && (!only.checked || pending);
      tr.hidden = !visible;
      if (visible) shown++;
    });

    if (counter) {
      counter.textContent = query || only.checked ? "แสดง " + shown + " จาก " + total + " คน" : "";
    }
  }

  document.addEventListener("input", function (event) {
    if (event.target.id === "teacher-job-search") applyJobFilter();
  });
  document.addEventListener("change", function (event) {
    if (event.target.id === "teacher-job-pending-only") applyJobFilter();
  });

  // ===================================================
  // UNDO BAR (after setting a whole room)
  // ===================================================

  function showUndoBar(message, undoId, room, assignment) {
    document.getElementById("teacher-undo-bar")?.remove();

    const bar = document.createElement("div");
    bar.id = "teacher-undo-bar";
    bar.setAttribute("role", "status");

    const text = document.createElement("span");
    text.textContent = message;
    bar.appendChild(text);

    let timer = setTimeout(function () { bar.remove(); }, 30000);

    if (undoId) {
      const undo = document.createElement("button");
      undo.type = "button";
      undo.textContent = "ย้อนกลับ";
      undo.addEventListener("click", async function () {
        undo.disabled = true;
        clearTimeout(timer);

        try {
          const result = await sendTeacherAction("teacher_undo_work_all", {
            ...room,
            column: assignment.column,
            assignId: assignment.id,
            title: undoId
          });
          text.textContent = result.message;
          if (window.teacherSelectedRoom === room) {
            await loadTeacherWork(assignment.column);
          }
        } catch (error) {
          showError(error);
          text.textContent = "ย้อนกลับไม่สำเร็จ";
        }

        undo.remove();
        timer = setTimeout(function () { bar.remove(); }, 6000);
      });
      bar.appendChild(undo);
    }

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "ปิด");
    close.addEventListener("click", function () { clearTimeout(timer); bar.remove(); });
    bar.appendChild(close);

    document.body.appendChild(bar);
  }

  // ===================================================
  // DELETE WORK / SCORE
  // ===================================================

  async function deleteTeacherColumn(action, room, item, kind, button) {
    if (!confirm("ลบ" + kind + ' "' + item.title + '" ของห้อง ' + room.room +
        " ใช่ไหม\nข้อมูลของนักเรียนทุกคนในช่องนี้จะถูกลบ")) return false;

    button.disabled = true;
    try {
      const result = await sendTeacherAction(action, {
        ...room,
        column: item.column,
        assignId: item.id,
        colId: item.id,
        title: item.title
      });
      alert(result.message);
      return true;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      button.disabled = false;
    }
  }

  // ===================================================
  // ANNOUNCEMENT & POPUP
  // ===================================================

  let lastMessageStudents = [];
  let lastMessageCols = [];

  function renderPickCols() {
    const host = document.getElementById("pick-cols");
    if (!host) return;
    const old = host.querySelector("input:checked");
    const keep = old ? old.value : null;
    host.replaceChildren();
    if (!lastMessageCols.length) {
      host.textContent = "ยังไม่มีหัวข้อคะแนนในห้องนี้";
      return;
    }
    const pick = lastMessageCols.some(function (c) { return String(c.id) === keep; }) ? keep : String(lastMessageCols[0].id);
    lastMessageCols.forEach(function (c) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "pick-col";
      input.value = String(c.id);
      input.checked = String(c.id) === pick;
      label.append(input, document.createTextNode(c.title));
      host.appendChild(label);
    });
  }

  // ข้อความรายคน = คะแนนอย่างเดียว (หัวข้ออยู่ที่หัวข้อป๊อปอัป)
  function buildScoreText(student, col) {
    const raw = (student.scores || {})[col.column];
    const v = raw == null ? "" : String(raw).trim();
    return v === "" ? "ยังไม่มีคะแนน" : v;
  }

  function openTapMessage(kind, col) {
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    const room = selectedRoom();
    const list = sortByNumber(lastMessageStudents);
    const chosen = new Set();
    let latest = null;   // คะแนนล่าสุดจากตารางคะแนน
    const label = kind === "popup" ? "ป๊อปอัป" : "ประกาศ";
    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "เลือกเลขที่ที่จะส่ง" + label);
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", "ส่ง" + label + " ห้อง " + (room.label || room.room)));
    head.appendChild(make("p", "tap-sub", "แตะเลขที่ที่ต้องการส่งถึง แตะซ้ำเพื่อยกเลิก"));
    const bar = make("div", "tap-bar");
    const count = make("p", "tap-count");
    const modes = make("div", "tap-modes");
    const allBtn = make("button", "", "เลือกทั้งหมด");
    const noneBtn = make("button", "", "ล้างที่เลือก");
    allBtn.type = noneBtn.type = "button";
    modes.append(allBtn, noneBtn);
    bar.append(count, modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const foot = make("div", "tap-foot");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");
    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const sendBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = sendBtn.type = "button";
    actions.append(closeBtn, sendBtn);
    foot.append(msg, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function render() {
      count.textContent = "เลือกแล้ว " + chosen.size + " จาก " + list.length + " คน";
      sendBtn.textContent = "ส่ง" + label + "ถึง " + chosen.size + " คน";
      sendBtn.disabled = !chosen.size;
      fillTapGrid(body, list, false, function (x) {
        const on = chosen.has(String(x.st.id));
        const b = make("button", "tap-card" + (on ? " is-picked" : ""));
        b.type = "button";
        b.appendChild(make("strong", "", x.no));
        if (on) b.appendChild(make("span", "", "เลือก"));
        b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || ""));
        b.onclick = function () {
          const id = String(x.st.id);
          if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
          msg.textContent = chosen.has(id) ? x.st.name + ": " + buildScoreText(x.st, col) : "";
          render();
        };
        return b;
      });
    }
    function close() { layer.remove(); document.body.classList.remove("tap-open"); }
    allBtn.onclick = function () { list.forEach(function (x) { chosen.add(String(x.st.id)); }); render(); };
    noneBtn.onclick = function () { chosen.clear(); render(); };
    closeBtn.onclick = close;
    sendBtn.onclick = async function () {
      const targets = list.filter(function (x) { return chosen.has(String(x.st.id)); });
      if (!targets.length) return;
      if (!confirm("ส่ง" + label + "ถึง " + targets.length + " คน (ทับข้อความเดิมของคนเหล่านี้) ใช่ไหม")) return;
      sendBtn.disabled = closeBtn.disabled = allBtn.disabled = noneBtn.disabled = true;
      let ok = 0;
      const failed = [];
      try {
        if (kind === "popup") {
          await sendTeacherAction("teacher_save_popup_title", { ...room, title: col.title });
          const titleInput = document.getElementById("teacher-popup-title");
          if (titleInput) titleInput.value = col.title;
        }
        // ดึงคะแนนล่าสุดอีกครั้งก่อนส่ง เผื่อมีการแก้ในตารางระหว่างเปิดหน้านี้ค้างไว้
        msg.textContent = "กำลังดึงคะแนนล่าสุด...";
        latest = await sendTeacherAction("teacher_get_room_scores", room);
        const fresh = {};
        (latest.students || []).forEach(function (st) { fresh[String(st.id)] = st; });
        for (let i = 0; i < targets.length; i++) {
          msg.textContent = "กำลังส่ง " + (i + 1) + "/" + targets.length + "...";
          try {
            await sendTeacherAction("teacher_save_message", {
              ...room, title: kind, studentId: targets[i].st.id,
              score: buildScoreText(fresh[String(targets[i].st.id)] || targets[i].st, col)
            });
            ok++;
          } catch (err) { failed.push(targets[i].no); }
        }
      } catch (error) {
        showError(error);
      }
      const result = document.getElementById("pick-result");
      if (result) result.textContent = "ส่ง" + label + "สำเร็จ " + ok + " คน" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
      close();
      await loadTeacherMessages();
      if (result) result.textContent = "ส่ง" + label + "สำเร็จ " + ok + " คน" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
    };
    render();
  }

  document.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest("#pick-open")) return;
    const out = document.getElementById("pick-result");
    const kind = document.getElementById("pick-kind").value;
    const checked = document.querySelector("#pick-cols input:checked");
    const col = checked && lastMessageCols.find(function (c) { return String(c.id) === checked.value; });
    if (!col) { out.textContent = "กรุณาเลือกช่องคะแนนก่อน"; return; }
    if (!lastMessageStudents.length) { out.textContent = "กำลังโหลดรายชื่อ กรุณารอสักครู่"; return; }
    out.textContent = "";
    openTapMessage(kind, col);
  });

  document.addEventListener("click", async function (event) {
    const btn = event.target.closest && event.target.closest("[data-clear-msg]");
    if (!btn) return;
    const what = btn.dataset.clearMsg;
    const out = document.getElementById("clear-msg-result");
    const kinds = what === "all" ? ["announcement", "popup"] : [what];
    const names = { announcement: "ประกาศ", popup: "ป๊อปอัป" };
    const rows = Array.from(document.querySelectorAll("#teacher-messages-body tr"));
    const jobs = [];
    rows.forEach(function (tr, i) {
      const student = lastMessageStudents[i];
      if (!student) return;
      const boxes = tr.querySelectorAll("textarea");
      kinds.forEach(function (kind) {
        const box = boxes[kind === "popup" ? 1 : 0];
        if (box && box.value.trim() !== "") jobs.push({ student: student, kind: kind, box: box });
      });
    });
    if (!jobs.length) { out.textContent = "ไม่มี" + kinds.map(function (k) { return names[k]; }).join("/") + "ที่ต้องล้าง"; return; }
    if (!confirm("ล้าง" + kinds.map(function (k) { return names[k]; }).join("และ") + "ของทุกคนในห้องนี้ (" + jobs.length + " ข้อความ) ใช่ไหม\nล้างแล้วกู้คืนไม่ได้")) return;
    const room = selectedRoom();
    document.querySelectorAll("[data-clear-msg]").forEach(function (b) { b.disabled = true; });
    let ok = 0;
    const failed = [];
    try {
      for (let i = 0; i < jobs.length; i += 8) {
        await Promise.all(jobs.slice(i, i + 8).map(async function (j) {
          try {
            await sendTeacherAction("teacher_save_message", { ...room, title: j.kind, studentId: j.student.id, score: "" });
            j.box.value = "";
            ok++;
          } catch (e) { failed.push(j.student.number); }
        }));
        out.textContent = "กำลังล้าง " + ok + "/" + jobs.length + "...";
      }
    } finally {
      document.querySelectorAll("[data-clear-msg]").forEach(function (b) { b.disabled = false; });
    }
    out.textContent = "ล้างแล้ว " + ok + " ข้อความ" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
    await loadTeacherMessages();
    out.textContent = "ล้างแล้ว " + ok + " ข้อความ" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
  });

  async function loadTeacherMessages() {
    const body = document.getElementById("teacher-messages-body");
    const titleInput = document.getElementById("teacher-popup-title");
    body.replaceChildren();
    titleInput.value = "";
    document.getElementById("teacher-announcement-all").value = "";
    document.getElementById("teacher-popup-all").value = "";

    try {
      const room = selectedRoom();
      const data = await sendTeacherAction("teacher_get_room_messages", room);

      if (window.teacherSelectedRoom !== room) return;

      titleInput.value = data.popupTitle || "";
      lastMessageStudents = data.students || [];
      try {
        const sc = await sendTeacherAction("teacher_get_room_scores", room);
        lastMessageCols = sc.columns || [];
      } catch (e) { lastMessageCols = []; }
      renderPickCols();
      body.replaceChildren();

      (data.students || []).forEach(function (student) {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell(student.number));
        tr.appendChild(makeCell(student.name));

        ["announcement", "popup"].forEach(function (kind) {
          const td = document.createElement("td");
          const box = document.createElement("textarea");
          box.rows = 2;
          box.value = student[kind] || "";
          box.setAttribute("aria-label", (kind === "popup" ? "ป๊อปอัป " : "ประกาศ ") + student.name);

          let saved = box.value;
          let queue = Promise.resolve();
          box.addEventListener("change", function () {
            const value = box.value;
            box.classList.add("teacher-saving");
            queue = queue.then(async function () {
              try {
                await sendTeacherAction("teacher_save_message", {
                  ...room, title: kind, studentId: student.id, score: value
                });
                saved = value;
              } catch (error) {
                showError(error);
                box.value = saved;
              } finally {
                box.classList.remove("teacher-saving");
              }
            });
          });

          td.appendChild(box);
          tr.appendChild(td);
        });

        body.appendChild(tr);
      });
    } catch (error) {
      showError(error);
    }
  }

  document.addEventListener("click", async function (event) {
    const button = event.target.closest?.("#teacher-popup-title-save, [data-send-all]");
    if (!button) return;

    try {
      const room = selectedRoom();
      const kind = button.dataset.sendAll;
      let result;

      if (!kind) {
        button.disabled = true;
        result = await sendTeacherAction("teacher_save_popup_title", {
          ...room, title: document.getElementById("teacher-popup-title").value.trim()
        });
      } else {
        const text = document.getElementById(
          kind === "popup" ? "teacher-popup-all" : "teacher-announcement-all"
        ).value;
        const name = kind === "popup" ? "ป๊อปอัป" : "ประกาศ";

        if (kind === "popup" && !document.getElementById("teacher-popup-title").value.trim()) {
          return alert("กรุณากรอกหัวข้อป๊อปอัปก่อน");
        }
        if (!confirm(text.trim()
            ? "บันทึก" + name + "นี้ให้ทั้งห้อง " + room.room + " (ทับข้อความเดิมทุกคน) ใช่ไหม"
            : "ช่องข้อความว่าง ต้องการลบ" + name + "ของทั้งห้อง " + room.room + " ใช่ไหม")) return;

        button.disabled = true;

        if (kind === "popup") {
          await sendTeacherAction("teacher_save_popup_title", {
            ...room, title: document.getElementById("teacher-popup-title").value.trim()
          });
        }
        result = await sendTeacherAction("teacher_save_message", {
          ...room, title: kind, studentId: "", score: text
        });
        await loadTeacherMessages();
      }

      alert(result.message);
    } catch (error) {
      showError(error);
    } finally {
      button.disabled = false;
    }
  });

  // ===================================================
  // BUTTON EVENTS
  // ===================================================

  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!target.closest) return;

    const workCard = target.closest(".teacher-work-card");
    if (workCard) {
      const column = Number(workCard.dataset.column);
      loadTeacherWork(column);
      return;
    }

    if (target.closest("#teacher-open-jobs")) loadTeacherWork();
    if (target.closest("#teacher-open-scores")) loadTeacherScores();
    if (target.closest("#teacher-open-messages")) loadTeacherMessages();
    if (target.closest("#teacher-add-job")) addTeacherWork();
    if (target.closest("#teacher-add-score")) addTeacherScore();
    if (target.closest("#teacher-tap-score")) openTapScore();
  });

  console.log("ระบบจัดการงานและคะแนนครูพร้อมทำงาน (Supabase)");
})();

// =====================================================
// ซ่อนการ์ดล็อกอินเมื่อเข้าระบบ และปุ่มออกจากระบบ
// =====================================================
window.addEventListener("teacherLoginSuccess", function () {
  document.querySelector(".teacher-login-card")?.classList.add("hidden");
});


// =====================================================
// ออกจากระบบ (หน้าครู): เรียก logout แล้วโหลดหน้าใหม่ กลับไปหน้าเข้าสู่ระบบครู
// =====================================================
function resetApp() {
  try {
    ["teacherToken", "teacherUsername", "teacherRole", "teacherPermissions"]
      .forEach((key) => sessionStorage.removeItem(key));
  } catch (error) {
    console.warn(error);
  }
  window.location.reload();
}

window.addEventListener("click", function (event) {
  if (event.target.closest?.("#teacher-dashboard-logout")) {
    event.preventDefault();
    try {
      const token = sessionStorage.getItem("teacherToken");
      if (token) {
        supabaseRpc("dash_teacher_logout", { p_token: token }).catch(function () {}).finally(resetApp);
        return;
      }
    } catch (error) {}
    resetApp();
  }
}, true);

document.addEventListener("keydown", function (event) {
  const field = event.target;
  if (!field.matches?.("#teacher-jobs-body select, #teacher-scores-body input, #teacher-messages-body textarea")) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;

  const isSelect = field.tagName === "SELECT";
  const cell = field.closest("td");
  const move = (step) => {
    let row = cell.parentElement;
    do {
      row = step > 0 ? row.nextElementSibling : row.previousElementSibling;
    } while (row && row.hidden);
    const next = row?.children[cell.cellIndex]?.querySelector("select, input, textarea");
    if (!next) return;
    next.focus({ preventScroll: true });
    if (next.tagName === "INPUT") next.select();

    // เลื่อนหน้าจอเฉพาะเมื่อแถวถัดไปหลุดขอบล่าง/บนของพื้นที่มองเห็นเท่านั้น
    const rect = next.getBoundingClientRect();
    const table = next.closest("table");
    const thead = table?.querySelector("thead");
    const theadBottom = thead ? Math.max(0, thead.getBoundingClientRect().bottom) : 0;

    let scrollParent = null;
    let p = next.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const style = getComputedStyle(p);
      if (/(auto|scroll)/.test(style.overflowY) && p.scrollHeight > p.clientHeight + 2) {
        scrollParent = p;
        break;
      }
      p = p.parentElement;
    }

    if (scrollParent) {
      const cRect = scrollParent.getBoundingClientRect();
      const topLimit = Math.max(cRect.top, theadBottom) + 4;
      const bottomLimit = Math.min(cRect.bottom, window.innerHeight) - 8;
      if (rect.bottom > bottomLimit) {
        scrollParent.scrollTop += rect.top - topLimit - 4;
      } else if (rect.top < topLimit) {
        scrollParent.scrollTop += step < 0 ? (rect.bottom - bottomLimit + 4) : (rect.top - topLimit - 4);
      }
    } else {
      const topLimit = theadBottom + 4;
      const bottomLimit = window.innerHeight - 8;
      if (rect.bottom > bottomLimit) {
        window.scrollBy(0, rect.top - topLimit - 4);
      } else if (rect.top < topLimit) {
        window.scrollBy(0, step < 0 ? (rect.bottom - bottomLimit + 4) : (rect.top - topLimit - 4));
      }
    }
  };

  if (field.tagName === "TEXTAREA") {
    if (event.shiftKey || event.isComposing) return;
    const up = event.key === "ArrowUp";
    if (!up && event.key !== "ArrowDown") return;
    const rest = up
      ? field.value.slice(0, field.selectionStart)
      : field.value.slice(field.selectionEnd);
    if (rest.includes("\n")) return;
    event.preventDefault();
    move(up ? -1 : 1);
    return;
  }

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    move(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (!isSelect) field.dispatchEvent(new Event("blur"));
    move(event.shiftKey ? -1 : 1);
  } else if (isSelect && (event.key === " " || /^[1-5]$/.test(event.key))) {
    event.preventDefault();
    if (field.disabled || event.repeat) return;
    const value = event.key === " " ? "submitted" : field.options[Number(event.key) - 1].value;
    if (field.value !== value) {
      field.value = value;
      field.dispatchEvent(new Event("change"));
    }
  }
});

document.addEventListener("keyup", function (event) {
  if (event.key === " " && event.target.matches?.("#teacher-jobs-body select")) {
    event.preventDefault();
  }
});

// ---- ความคืบหน้าส่วนตัว: ส่งช้า + งานค้างที่ใกล้ครบกำหนดที่สุด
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


// =====================================================
// หน้าครูแยกเป็นอีกหน้า: ถ้ายังมีการเข้าสู่ระบบค้างในแท็บนี้ (รีเฟรชหน้า) ให้กลับเข้าหน้าจัดการต่อทันที
// =====================================================
window.addEventListener("load", function () {
  try {
    if (!sessionStorage.getItem("teacherToken")) return;
    window.dispatchEvent(new CustomEvent("teacherLoginSuccess", {
      detail: {
        username: sessionStorage.getItem("teacherUsername") || "",
        role: sessionStorage.getItem("teacherRole") || "",
        permissions: JSON.parse(sessionStorage.getItem("teacherPermissions") || "[]")
      }
    }));
  } catch (error) {}
});
