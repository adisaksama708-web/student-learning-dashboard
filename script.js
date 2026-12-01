
/* =====================================================
   STUDENT LEARNING DASHBOARD
   ระบบตรวจสอบการส่งงาน ภาคเรียนที่ 2
   Google Apps Script + GitHub Pages
   PERSONAL SCORE POPUP + MISSING WORK POPUP
   ===================================================== */


/* =====================================================
   1. ตั้งค่า API
   ===================================================== */

const API_URL =
  "https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec";

const REQUEST_TIMEOUT = 20000;


/* =====================================================
   2. ตั้งค่าวิชาและห้องเรียน
   ===================================================== */

const ROOM_CONFIG = {
  "สังคม": ["10", "12"],
  "ประวัติศาสตร์": ["6", "7", "12"]
};


/* =====================================================
   3. ตัวแปรระบบ
   ===================================================== */

let currentStudentData = null;
let dashboardStats = null;


/* =====================================================
   4. เรียกใช้งาน Element
   ===================================================== */

const subjectSelect = document.getElementById("subject");
const roomSelect = document.getElementById("room");
const studentForm = document.getElementById("studentForm");
const searchButton = document.getElementById("searchButton");
const messageBox = document.getElementById("message");
const studentSection = document.getElementById("studentSection");


/* =====================================================
   5. เรียก API ด้วย JSONP
   ===================================================== */

function callAPI(params = {}) {

  return new Promise(function (resolve, reject) {

    if (!API_URL) {
      reject(new Error("ไม่พบ URL ของ Google Apps Script"));
      return;
    }

    const callbackName =
      "dashboardCallback_" +
      Date.now() +
      "_" +
      Math.floor(Math.random() * 100000);

    const script = document.createElement("script");
    const query = new URLSearchParams(params);

    query.set("callback", callbackName);
    query.set("_", Date.now());

    let finished = false;

    const timeout = setTimeout(function () {
      finish();
      reject(new Error("หมดเวลาการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง"));
    }, REQUEST_TIMEOUT);

    function finish() {
      if (finished) return;

      finished = true;
      clearTimeout(timeout);

      delete window[callbackName];

      script.onload = null;
      script.onerror = null;

      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    }

    window[callbackName] = function (data) {
      if (finished) return;

      finish();
      resolve(data);
    };

    script.onerror = function () {
      if (finished) return;

      finish();
      reject(new Error("ไม่สามารถเชื่อมต่อ Google Apps Script ได้"));
    };

    script.src = API_URL + "?" + query.toString();
    document.body.appendChild(script);

  });

}


/* =====================================================
   6. แสดงข้อความ
   ===================================================== */

function showMessage(message, type = "") {

  if (!messageBox) return;

  messageBox.textContent = message;
  messageBox.className = "message " + type;

}


/* =====================================================
   7. กำหนดข้อความ
   ===================================================== */

function setText(id, value) {

  const element = document.getElementById(id);

  if (!element) return;

  element.textContent =
    value === null || value === undefined || value === ""
      ? "-"
      : value;

}


/* =====================================================
   8. จัดรูปแบบตัวเลข
   ===================================================== */

function formatNumber(value) {

  const number = Number(value);

  if (!Number.isFinite(number)) return "0";

  return number.toLocaleString("th-TH");

}


function formatPercent(value) {

  const number = Number(value);

  if (!Number.isFinite(number)) return "0";

  return number.toLocaleString("th-TH", {
    maximumFractionDigits: 1
  });

}


/* =====================================================
   9. เลือกรายวิชาและห้องเรียน
   ===================================================== */

if (subjectSelect && roomSelect) {

  subjectSelect.addEventListener("change", function () {

    const subject = this.value;

    roomSelect.innerHTML =
      '<option value="">เลือกห้องเรียน</option>';

    roomSelect.disabled = !subject;

    if (!ROOM_CONFIG[subject]) return;

    ROOM_CONFIG[subject].forEach(function (room) {

      const option = document.createElement("option");

      option.value = room;
      option.textContent = "ห้อง " + room;

      roomSelect.appendChild(option);

    });

  });

}


/* =====================================================
   10. ระบบค้นหาข้อมูลนักเรียน
   ===================================================== */

if (studentForm) {

  studentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const subject = subjectSelect?.value || "";
    const room = roomSelect?.value || "";

    const studentId =
      document.getElementById("studentId")?.value.trim() || "";

    if (!subject || !room || !studentId) {
      showMessage("กรุณากรอกข้อมูลให้ครบถ้วน", "error");
      return;
    }

    if (!/^\d+$/.test(studentId)) {
      showMessage("กรุณากรอกรหัสนักเรียนเป็นตัวเลข", "error");
      return;
    }

    if (searchButton) {
      searchButton.disabled = true;
      searchButton.textContent = "กำลังตรวจสอบข้อมูล...";
    }

    if (studentSection) {
      studentSection.hidden = true;
    }

    showMessage("กำลังเชื่อมต่อฐานข้อมูล...", "loading");

    try {

      const data = await callAPI({
        subject: subject,
        room: room,
        studentId: studentId
      });

      if (!data || data.success !== true) {
        throw new Error(
          data?.message || "ไม่สามารถอ่านข้อมูลจากฐานข้อมูลได้"
        );
      }

      if (!data.found) {
        showMessage(
          data.message || "ไม่พบข้อมูลนักเรียนในห้องนี้",
          "error"
        );
        return;
      }

      currentStudentData = data;

      renderStudent(data);

      showMessage("ตรวจสอบข้อมูลเรียบร้อยแล้ว", "success");

      // เริ่มแสดงป๊อปอัปคะแนนและงานค้าง
      showStudentPopups(data);

    } catch (error) {

      console.error("Student Dashboard Error:", error);

      showMessage(
        error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ",
        "error"
      );

    } finally {

      if (searchButton) {
        searchButton.disabled = false;
        searchButton.textContent = "ตรวจสอบข้อมูล";
      }

    }

  });

}


/* =====================================================
   11. แสดงข้อมูลนักเรียน
   ===================================================== */

function renderStudent(data) {

  if (studentSection) {
    studentSection.hidden = false;
  }

  setText("studentName", data.name);
  setText("studentCode", data.studentId);
  setText("studentRoom", data.room);
  setText("studentNumber", data.number);
  setText("studentSubject", data.subject);

  const submitted = Number(data.submitted || 0);
  const total = Number(data.totalAssignments || 0);
  const noPermission =
    Number(data.noPermissionAssignments || 0);

  const missing = Math.max(
    0,
    total - submitted - noPermission
  );

  setText("submittedCount", formatNumber(submitted));
  setText("totalAssignments", formatNumber(total));
  setText("noPermissionCount", formatNumber(noPermission));
  setText("missingCount", formatNumber(missing));

  setText(
    "latestWorkUpdate",
    data.latestWorkUpdate || "ยังไม่มีข้อมูลการอัปเดต"
  );

  setText(
    "announcement",
    data.announcement || "ไม่มีประกาศ"
  );

  renderAssignments(
    Array.isArray(data.assignments)
      ? data.assignments
      : []
  );

  renderScores(
    Array.isArray(data.scores)
      ? data.scores
      : []
  );

  renderStudentProgress(
    submitted,
    total,
    noPermission
  );

  studentSection?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


/* =====================================================
   12. ระบบป๊อปอัปคะแนนและงานค้าง
   ===================================================== */


// สร้างหน้าต่างป๊อปอัป

function createPopupElement() {

  let popup = document.getElementById("studentPopupOverlay");

  if (popup) return popup;

  popup = document.createElement("div");

  popup.id = "studentPopupOverlay";

  popup.innerHTML = `
    <div class="student-popup-box" role="dialog"
         aria-modal="true" aria-labelledby="studentPopupTitle">

      <div class="student-popup-heading">
        <div class="student-popup-icon">!</div>
        <h2 id="studentPopupTitle"></h2>
      </div>

      <div id="studentPopupContent"
           class="student-popup-content"></div>

      <button id="studentPopupConfirm"
              type="button"
              class="student-popup-confirm">
        รับทราบ
      </button>

    </div>
  `;

  const style = document.createElement("style");

  style.id = "studentPopupStyles";

  style.textContent = `
    #studentPopupOverlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(4px);
    }

    #studentPopupOverlay.active {
      display: flex;
    }

    .student-popup-box {
      width: 100%;
      max-width: 390px;
      padding: 25px 22px;
      border-radius: 18px;
      background: #ffffff;
      box-shadow: 0 15px 45px rgba(0,0,0,0.2);
      animation: studentPopupAppear 0.25s ease;
    }

    .student-popup-heading {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
    }

    .student-popup-icon {
      width: 38px;
      height: 38px;
      min-width: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: #f0e9ff;
      color: #7c3aed;
      font-size: 21px;
      font-weight: 700;
    }

    #studentPopupTitle {
      margin: 0;
      color: #26334d;
      font-size: 19px;
      font-weight: 600;
      line-height: 1.5;
    }

    .student-popup-content {
      color: #475467;
      font-size: 15px;
      line-height: 1.8;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      margin-bottom: 22px;
    }

    .student-popup-confirm {
      width: 100%;
      padding: 12px;
      border: 0;
      border-radius: 10px;
      background: #7c3aed;
      color: #ffffff;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }

    .student-popup-confirm:hover {
      opacity: 0.9;
    }

    @keyframes studentPopupAppear {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.97);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(popup);

  return popup;

}


// แสดงป๊อปอัป

function showPopup(title, content, onConfirm) {

  const popup = createPopupElement();

  const titleElement =
    popup.querySelector("#studentPopupTitle");

  const contentElement =
    popup.querySelector("#studentPopupContent");

  const confirmButton =
    popup.querySelector("#studentPopupConfirm");

  titleElement.textContent = title || "ประกาศจากครู";
  contentElement.textContent = content ?? "";

  confirmButton.onclick = function () {

    popup.classList.remove("active");

    if (typeof onConfirm === "function") {
      onConfirm();
    }

  };

  popup.classList.add("active");

}


// ตรวจสอบค่าที่ได้รับจาก Apps Script

function isPopupEnabled(value) {

  return (
    value === true ||
    value === 1 ||
    (
      typeof value === "string" &&
      ["true", "1"].includes(value.trim().toLowerCase())
    )
  );

}


// จัดลำดับป๊อปอัปคะแนนและงานค้าง

function showStudentPopups(data) {

  // ---------------------------------------------------
  // 1. อ่านข้อมูลป๊อปอัปคะแนนจาก Apps Script
  // ---------------------------------------------------

  const popupData =
    data.popup ??
    data.popupData ??
    data.Popup ??
    {};

  // รองรับชื่อหัวข้อจากหลายรูปแบบของ Response
  const popupTitleValue =
    popupData.title ??
    popupData.Title ??
    data.popupTitle ??
    data.popup_title ??
    data.S3 ??
    data.s3 ??
    "";

  const popupTitle = String(
    popupTitleValue ?? ""
  ).trim();

  // รองรับข้อความจากคอลัมน์ S
  const popupValueRaw =
    popupData.value ??
    popupData.Value ??
    data.popupValue ??
    data.popup_value ??
    data.S ??
    data.s ??
    "";

  const popupValue = String(
    popupValueRaw ?? ""
  ).trim();

  // ตรวจสอบสถานะการเปิดป๊อปอัป
  const popupShow =
    popupData.show ??
    popupData.Show ??
    data.popupShow ??
    data.popup_show;

  // ต้องมีหัวข้อและข้อความจึงจะแสดง
  // ถ้า Apps Script ส่ง show มา ต้องเป็น true
  // ถ้าไม่ได้ส่ง show มา ใช้การตรวจสอบข้อความแทน
  const hasScorePopup =
    popupTitle !== "" &&
    popupValue !== "" &&
    (
      popupShow === undefined ||
      isPopupEnabled(popupShow)
    );


  // ---------------------------------------------------
  // 2. ตรวจสอบรายการงานค้างของนักเรียน
  // ---------------------------------------------------

  const assignments = Array.isArray(data.assignments)
    ? data.assignments
    : [];

  const missingAssignments = assignments.filter(function(item) {

    const status = String(
      item.status ?? ""
    ).trim().toLowerCase();

    return (
      status === "missing" ||
      status === "absent"
    );

  });


  // ---------------------------------------------------
  // 3. ฟังก์ชันแสดงป๊อปอัปงานค้าง
  // ---------------------------------------------------

  function showMissingPopup() {

    if (missingAssignments.length === 0) return;

    const content = missingAssignments.map(function(item, index) {

      return (
        (index + 1) +
        ". " +
        (item.name || "งาน") +
        " — " +
        (item.statusText || "ยังไม่ส่ง")
      );

    }).join("\n");

    showPopup(
      "รายการงานที่ยังไม่ส่ง",
      "พบรายการงานที่ต้องตรวจสอบจำนวน " +
        missingAssignments.length +
        " รายการ\n\n" +
        content,
      null
    );

  }


  // ---------------------------------------------------
  // 4. เริ่มต้นลำดับการแสดงป๊อปอัป
  // ---------------------------------------------------

  if (hasScorePopup) {

    console.log("Showing personal score popup.");

    // แสดงป๊อปอัปคะแนนก่อน
    showPopup(
      popupTitle,
      popupValue,
      function() {

        // เมื่อกดรับทราบ จึงตรวจสอบและแสดงงานค้าง
        showMissingPopup();

      }
    );

  } else {

    console.log("No personal score popup.");

    // ไม่มีข้อความคะแนน ให้แสดงงานค้างทันที
    showMissingPopup();

  }

}


/* =====================================================
   13. แสดงความคืบหน้าการส่งงาน
   ===================================================== */

function renderStudentProgress(submitted, total, noPermission) {

  const required = Math.max(0, total - noPermission);

  const percent = required > 0
    ? Math.min(100, (submitted / required) * 100)
    : 0;

  const bar = document.getElementById("submissionProgressBar");

  if (bar) {
    bar.style.width = percent + "%";
  }

  setText(
    "submissionProgressText",
    formatNumber(submitted) + " / " + formatNumber(required) + " งาน"
  );

  setText(
    "submissionProgressPercent",
    formatPercent(percent) + "%"
  );

}


/* =====================================================
   14. แสดงรายการงาน
   ===================================================== */

function renderAssignments(assignments) {

  const container =
    document.getElementById("assignmentList");

  if (!container) return;

  container.innerHTML = "";

  if (!assignments.length) {
    container.textContent = "ยังไม่มีรายการงาน";
    return;
  }

  assignments.forEach(function (item) {

    const row = document.createElement("div");
    row.className = "assignment-item";

    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name || "-";

    const status = document.createElement("span");
    status.className = "status " + (item.status || "missing");
    status.textContent = item.statusText || "ยังไม่ส่ง";

    row.appendChild(name);
    row.appendChild(status);

    container.appendChild(row);

  });

}


/* =====================================================
   15. แสดงคะแนนและค่าเฉลี่ยห้อง
   ===================================================== */

function renderScores(scores) {

  const container =
    document.getElementById("scoreList");

  if (!container) return;

  container.innerHTML = "";

  if (!scores.length) {
    container.textContent = "ยังไม่มีข้อมูลคะแนน";
    return;
  }

  scores.forEach(function (item) {

    const row = document.createElement("div");
    row.className = "score-item";

    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name || "-";

    const valueBox = document.createElement("div");
    valueBox.className = "score-value";

    const score = document.createElement("div");
    score.className = "student-score";

    score.textContent =
      item.score === null || item.score === undefined
        ? "-"
        : item.score;

    const average = document.createElement("span");
    average.className = "score-average";

    if (
      item.classAverage !== null &&
      item.classAverage !== undefined &&
      item.classAverage !== ""
    ) {
      average.textContent = "เฉลี่ยห้อง " + item.classAverage;
    } else {
      average.textContent = "ยังไม่มีค่าเฉลี่ยห้อง";
    }

    valueBox.appendChild(score);
    valueBox.appendChild(average);

    row.appendChild(name);
    row.appendChild(valueBox);

    container.appendChild(row);

  });

}


/* =====================================================
   16. โหลดสถิติภาพรวมหน้าแรก
   ===================================================== */

async function loadDashboardStats() {

  try {

    const data = await callAPI({
      action: "stats"
    });

    if (!data || data.success !== true) {
      throw new Error(
        data?.message || "ไม่สามารถโหลดข้อมูลสถิติได้"
      );
    }

    dashboardStats = data;

    renderOverviewStats(data);
    renderRoomStats(data.bySubject || {});

    console.log("Dashboard statistics loaded.");

  } catch (error) {

    console.error("Statistics Error:", error);
    showStatsError();

  }

}


/* =====================================================
   17. แสดงสถิติภาพรวม 4 รายการ
   ===================================================== */

function renderOverviewStats(data) {

  setText("totalViewsStat", formatNumber(data.totalViews));

  setText(
    "totalAssignmentsStat",
    formatNumber(data.totalRequired ?? data.totalAssignments)
  );

  setText("totalSubmittedStat", formatNumber(data.totalSubmitted));
  setText("totalMissingStat", formatNumber(data.totalMissing));

  setText("totalStudentsStat", formatNumber(data.totalStudents));

  setText(
    "totalNoPermissionStudentsStat",
    formatNumber(data.totalNoPermissionStudents)
  );

  setText(
    "overallSubmittedPercent",
    formatPercent(data.submittedPercent) + "%"
  );

  setText(
    "overallMissingPercent",
    formatPercent(data.missingPercent) + "%"
  );

}


/* =====================================================
   18. แสดงสถิติแยกตามห้องเรียน
   ===================================================== */

function renderRoomStats(bySubject) {

  const socialRooms = bySubject["สังคม"] || {};
  const historyRooms = bySubject["ประวัติศาสตร์"] || {};

  renderSubjectRooms(
    "socialRoomStats",
    "สังคมศึกษา",
    socialRooms,
    ["10", "12"]
  );

  renderSubjectRooms(
    "historyRoomStats",
    "ประวัติศาสตร์",
    historyRooms,
    ["6", "7", "12"]
  );

}


/* =====================================================
   19. สร้างการ์ดสถิติแต่ละห้อง
   ===================================================== */

function renderSubjectRooms(
  containerId,
  subjectName,
  rooms,
  roomNumbers
) {

  const container = document.getElementById(containerId);

  if (!container) return;

  container.innerHTML = "";

  roomNumbers.forEach(function (roomNumber) {

    const data = rooms[roomNumber];

    if (!data) return;

    const card = document.createElement("article");
    card.className = "room-stat-card";

    const heading = document.createElement("div");
    heading.className = "room-stat-heading";

    const title = document.createElement("h3");
    title.textContent = subjectName + " ห้อง " + roomNumber;

    const studentCount = document.createElement("span");
    studentCount.className = "room-student-count";
    studentCount.textContent = formatNumber(data.uniqueStudents) + " คน";

    heading.appendChild(title);
    heading.appendChild(studentCount);

    const metrics = document.createElement("div");
    metrics.className = "room-stat-metrics";

    addMetric(metrics, "งานทั้งหมด", formatNumber(data.totalAssignments));
    addMetric(metrics, "งานที่ต้องส่งรวม", formatNumber(data.totalRequired));
    addMetric(metrics, "ส่งแล้ว", formatNumber(data.totalSubmitted));
    addMetric(metrics, "ยังไม่ส่ง", formatNumber(data.totalMissing));

    addMetric(
      metrics,
      "ไม่มีสิทธิ์ส่ง",
      formatNumber(data.noPermissionStudents) + " คน"
    );

    const progressSection = document.createElement("div");
    progressSection.className = "room-progress-section";

    const progressLabels = document.createElement("div");
    progressLabels.className = "room-progress-labels";

    const submittedLabel = document.createElement("span");
    submittedLabel.textContent =
      "ส่งแล้ว " + formatPercent(data.submittedPercent) + "%";

    const missingLabel = document.createElement("span");
    missingLabel.textContent =
      "ยังไม่ส่ง " + formatPercent(data.missingPercent) + "%";

    progressLabels.appendChild(submittedLabel);
    progressLabels.appendChild(missingLabel);

    const progressTrack = document.createElement("div");
    progressTrack.className = "room-progress-track";

    const progressFill = document.createElement("div");
    progressFill.className = "room-progress-fill";

    const percent = Math.max(
      0,
      Math.min(100, Number(data.submittedPercent) || 0)
    );

    progressFill.style.width = percent + "%";

    progressTrack.appendChild(progressFill);

    progressSection.appendChild(progressLabels);
    progressSection.appendChild(progressTrack);

    card.appendChild(heading);
    card.appendChild(metrics);
    card.appendChild(progressSection);

    container.appendChild(card);

  });

}


/* =====================================================
   20. สร้างช่องข้อมูลตัวเลขในการ์ด
   ===================================================== */

function addMetric(container, label, value) {

  const item = document.createElement("div");
  item.className = "room-stat-metric";

  const metricValue = document.createElement("strong");
  metricValue.textContent = value;

  const metricLabel = document.createElement("span");
  metricLabel.textContent = label;

  item.appendChild(metricValue);
  item.appendChild(metricLabel);

  container.appendChild(item);

}


/* =====================================================
   21. แจ้งเตือนเมื่อโหลดสถิติไม่สำเร็จ
   ===================================================== */

function showStatsError() {

  const containers = [
    "socialRoomStats",
    "historyRoomStats"
  ];

  containers.forEach(function (id) {

    const container = document.getElementById(id);

    if (!container) return;

    container.textContent =
      "ไม่สามารถโหลดข้อมูลสถิติได้ กรุณาลองใหม่ภายหลัง";

  });

}


/* =====================================================
   22. ปุ่มโหลดสถิติใหม่
   ===================================================== */

const refreshStatsButton =
  document.getElementById("refreshStatsButton");

if (refreshStatsButton) {

  refreshStatsButton.addEventListener("click", async function () {

    refreshStatsButton.disabled = true;

    await loadDashboardStats();

    refreshStatsButton.disabled = false;

  });

}


/* =====================================================
   23. เริ่มต้นระบบ
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

  console.log("Student Learning Dashboard is ready.");

  loadDashboardStats();

});
