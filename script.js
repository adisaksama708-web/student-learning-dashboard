
/* ==========================================
   STUDENT LEARNING DASHBOARD
   เชื่อมต่อ Google Apps Script
   ========================================== */

// 1. ใส่ URL ของ Google Apps Script ตรงนี้
const API_URL = "https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec";


// 2. กำหนดห้องเรียน
const ROOM_CONFIG = {
  "สังคม": ["10", "12"],
  "ประวัติศาสตร์": ["6", "7", "12"]
};


// 3. เรียกใช้งาน Element
const subjectSelect = document.getElementById("subject");
const roomSelect = document.getElementById("room");
const studentForm = document.getElementById("studentForm");
const searchButton = document.getElementById("searchButton");
const messageBox = document.getElementById("message");
const studentSection = document.getElementById("studentSection");


// ==========================================
// เลือกห้องเรียนตามรายวิชา
// ==========================================

subjectSelect.addEventListener("change", function () {

  const subject = this.value;

  roomSelect.innerHTML =
    '<option value="">เลือกห้องเรียน</option>';

  if (!ROOM_CONFIG[subject]) return;

  ROOM_CONFIG[subject].forEach(function (room) {

    const option = document.createElement("option");

    option.value = room;
    option.textContent = "ห้อง " + room;

    roomSelect.appendChild(option);

  });

});


// ==========================================
// แสดงข้อความ
// ==========================================

function showMessage(text, type) {

  messageBox.textContent = text;
  messageBox.className = "message " + (type || "");

}


// ==========================================
// เรียก Google Apps Script ด้วย JSONP
// ==========================================

function callAPI(params) {

  return new Promise(function (resolve, reject) {

    if (
      !API_URL.startsWith("https://script.google.com/macros/s/")
    ) {
      reject(new Error("https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec"));
      return;
    }

    const callbackName =
      "dashboardCallback_" +
      Date.now() + "_" +
      Math.floor(Math.random() * 100000);

    const script = document.createElement("script");

    const query = new URLSearchParams(params);

    query.set("callback", callbackName);
    query.set("_", Date.now());

    let finished = false;

    const timeout = setTimeout(function () {

      finish();

      reject(new Error(
        "หมดเวลารอข้อมูล กรุณาลองใหม่อีกครั้ง"
      ));

    }, 20000);


    function finish() {

      if (finished) return;

      finished = true;

      clearTimeout(timeout);

      delete window[callbackName];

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

      reject(new Error(
        "ไม่สามารถเชื่อมต่อ Google Apps Script ได้"
      ));

    };


    script.src = API_URL + "?" + query.toString();

    document.body.appendChild(script);

  });

}


// ==========================================
// ส่งข้อมูลค้นหานักเรียน
// ==========================================

studentForm.addEventListener("submit", async function (event) {

  event.preventDefault();

  const subject = subjectSelect.value;
  const room = roomSelect.value;

  const studentId =
    document.getElementById("studentId").value.trim();


  if (!subject || !room || !studentId) {

    showMessage("กรุณากรอกข้อมูลให้ครบถ้วน", "error");

    return;
  }


  searchButton.disabled = true;
  searchButton.textContent = "กำลังตรวจสอบข้อมูล...";

  studentSection.hidden = true;

  showMessage("กำลังเชื่อมต่อฐานข้อมูล...", "");


  try {

    const data = await callAPI({

      subject: subject,
      room: room,
      studentId: studentId

    });


    if (!data || !data.success) {

      throw new Error(
        data && data.message
          ? data.message
          : "ไม่สามารถอ่านข้อมูลได้"
      );

    }


    if (!data.found) {

      showMessage(
        data.message || "ไม่พบข้อมูลนักเรียน",
        "error"
      );

      return;
    }


    // แสดงข้อมูลนักเรียน
    renderStudent(data);

    showMessage("พบข้อมูลนักเรียนเรียบร้อยแล้ว", "success");

  }

  catch (error) {

    showMessage(error.message, "error");

    console.error("Dashboard error:", error);

  }

  finally {

    searchButton.disabled = false;
    searchButton.textContent = "ตรวจสอบข้อมูล";

  }

});


// ==========================================
// แสดงข้อมูลนักเรียน
// ==========================================

function renderStudent(data) {

  studentSection.hidden = false;


  setText("studentName", data.name || "-");

  setText("studentCode", data.studentId || "-");

  setText("studentRoom", data.room || "-");

  setText("studentNumber", data.number || "-");

  setText("studentSubject", data.subject || "-");


  // สรุปจำนวนงาน
  setText("submittedCount", data.submitted || 0);

  setText(
    "totalAssignments",
    data.totalAssignments || 0
  );

  setText(
    "noPermissionCount",
    data.noPermissionAssignments || 0
  );


  // เวลาอัปเดตล่าสุด
  setText(
    "latestWorkUpdate",
    data.latestWorkUpdate || "ยังไม่มีข้อมูลการอัปเดต"
  );


  // ประกาศ
  setText(
    "announcement",
    data.announcement || "ไม่มีประกาศ"
  );


  // รายการงาน
  renderAssignments(data.assignments || []);


  // คะแนน
  renderScores(data.scores || []);


  // เลื่อนหน้าจอไปยังข้อมูลนักเรียน
  studentSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


// ==========================================
// แสดงรายการส่งงาน
// ==========================================

function renderAssignments(assignments) {

  const container =
    document.getElementById("assignmentList");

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

    status.className =
      "status " + (item.status || "missing");

    status.textContent =
      item.statusText || "ยังไม่ส่ง";


    row.appendChild(name);

    row.appendChild(status);

    container.appendChild(row);

  });

}


// ==========================================
// แสดงคะแนน
// ==========================================

function renderScores(scores) {

  const container =
    document.getElementById("scoreList");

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

    score.textContent = item.score;


    const average = document.createElement("span");

    average.className = "score-average";

    average.textContent =
      item.classAverage !== null &&
      item.classAverage !== undefined &&
      item.classAverage !== ""
        ? "เฉลี่ยห้อง " + item.classAverage
        : "ยังไม่มีค่าเฉลี่ยห้อง";


    valueBox.appendChild(score);

    valueBox.appendChild(average);


    row.appendChild(name);

    row.appendChild(valueBox);

    container.appendChild(row);

  });

}


// ==========================================
// ฟังก์ชันกำหนดข้อความอย่างปลอดภัย
// ==========================================

function setText(id, value) {

  const element = document.getElementById(id);

  if (element) {

    element.textContent = value;

  }

}


// ==========================================
// เริ่มต้นระบบ
// ==========================================

console.log(
  "Student Learning Dashboard is ready."
);
