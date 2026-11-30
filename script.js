
/* =====================================================
   STUDENT LEARNING DASHBOARD
   ระบบติดตามผลการเรียนของนักเรียน
   Google Apps Script + GitHub Pages
   ===================================================== */


/* =====================================================
   1. ตั้งค่า API
   ===================================================== */

const API_URL = "https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec";


/* =====================================================
   2. ตั้งค่ารายวิชาและห้องเรียน
   ===================================================== */

const ROOM_CONFIG = {
  "สังคม": ["10", "12"],
  "ประวัติศาสตร์": ["6", "7", "12"]
};


/* =====================================================
   3. ตั้งค่าระบบ
   ===================================================== */

const REQUEST_TIMEOUT = 20000;


/* =====================================================
   4. เชื่อมต่อ Element ใน HTML
   ===================================================== */

const subjectSelect = document.getElementById("subject");
const roomSelect = document.getElementById("room");

const studentForm = document.getElementById("studentForm");

const searchButton = document.getElementById("searchButton");

const messageBox = document.getElementById("message");

const studentSection = document.getElementById("studentSection");


/* =====================================================
   5. ตรวจสอบ Element ที่จำเป็น
   ===================================================== */

if (
  !subjectSelect ||
  !roomSelect ||
  !studentForm ||
  !searchButton ||
  !messageBox ||
  !studentSection
) {
  console.error(
    "ไม่พบ Element ที่จำเป็น กรุณาตรวจสอบ index.html"
  );
}


/* =====================================================
   6. แสดงข้อความแจ้งเตือน
   ===================================================== */

function showMessage(text, type = "") {

  if (!messageBox) return;

  messageBox.textContent = text;

  messageBox.className = "message " + type;

}


/* =====================================================
   7. เลือกรายวิชาและแสดงห้องเรียน
   ===================================================== */

if (subjectSelect && roomSelect) {

  subjectSelect.addEventListener("change", function () {

    const subject = this.value;

    roomSelect.innerHTML =
      '<option value="">เลือกห้องเรียน</option>';

    roomSelect.disabled = false;

    if (!ROOM_CONFIG[subject]) {
      return;
    }

    ROOM_CONFIG[subject].forEach(function (room) {

      const option = document.createElement("option");

      option.value = room;

      option.textContent = "ห้อง " + room;

      roomSelect.appendChild(option);

    });

  });

}


/* =====================================================
   8. เชื่อมต่อ Google Apps Script ด้วย JSONP
   ===================================================== */

function callAPI(params) {

  return new Promise(function (resolve, reject) {

    if (
      !API_URL ||
      !API_URL.startsWith(
        "https://script.google.com/macros/s/"
      )
    ) {

      reject(
        new Error("URL Google Apps Script ไม่ถูกต้อง")
      );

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

      reject(
        new Error(
          "หมดเวลาการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง"
        )
      );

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

      reject(
        new Error(
          "ไม่สามารถเชื่อมต่อ Google Apps Script ได้"
        )
      );

    };


    script.src =
      API_URL + "?" + query.toString();


    document.body.appendChild(script);

  });

}


/* =====================================================
   9. ตรวจสอบข้อมูลนักเรียน
   ===================================================== */

if (studentForm) {

  studentForm.addEventListener(
    "submit",
    async function (event) {

      event.preventDefault();


      const subject = subjectSelect.value;

      const room = roomSelect.value;

      const studentId =
        document.getElementById("studentId")
          .value.trim();


      // ตรวจสอบข้อมูลก่อนค้นหา

      if (!subject || !room || !studentId) {

        showMessage(
          "กรุณากรอกข้อมูลให้ครบถ้วน",
          "error"
        );

        return;
      }


      if (!/^\d+$/.test(studentId)) {

        showMessage(
          "กรุณากรอกรหัสนักเรียนเป็นตัวเลข",
          "error"
        );

        return;
      }


      // เริ่มโหลดข้อมูล

      searchButton.disabled = true;

      searchButton.textContent =
        "กำลังตรวจสอบข้อมูล...";

      studentSection.hidden = true;

      showMessage(
        "กำลังเชื่อมต่อฐานข้อมูล...",
        "loading"
      );


      try {

        const data = await callAPI({

          subject: subject,

          room: room,

          studentId: studentId

        });


        // ตรวจสอบการตอบกลับจาก API

        if (!data || data.success !== true) {

          throw new Error(
            data && data.message
              ? data.message
              : "ไม่สามารถอ่านข้อมูลจากฐานข้อมูลได้"
          );

        }


        // ไม่พบข้อมูลนักเรียน

        if (!data.found) {

          showMessage(
            data.message || "ไม่พบข้อมูลนักเรียนในห้องนี้",
            "error"
          );

          return;

        }


        // แสดงข้อมูลนักเรียน

        renderStudent(data);


        showMessage(
          "ตรวจสอบข้อมูลเรียบร้อยแล้ว",
          "success"
        );


      } catch (error) {

        console.error(
          "Dashboard Error:",
          error
        );


        showMessage(
          error.message ||
          "เกิดข้อผิดพลาดในการเชื่อมต่อ",
          "error"
        );


      } finally {

        searchButton.disabled = false;

        searchButton.textContent =
          "ตรวจสอบข้อมูล";

      }

    }
  );

}


/* =====================================================
   10. แสดงข้อมูลนักเรียน
   ===================================================== */

function renderStudent(data) {

  studentSection.hidden = false;


  // -----------------------------------------------
  // ข้อมูลส่วนตัว
  // -----------------------------------------------

  setText("studentName", data.name || "-");

  setText("studentCode", data.studentId || "-");

  setText("studentRoom", data.room || "-");

  setText("studentNumber", data.number || "-");

  setText("studentSubject", data.subject || "-");


  // -----------------------------------------------
  // สรุปการส่งงาน
  // -----------------------------------------------

  setText(
    "submittedCount",
    data.submitted ?? 0
  );

  setText(
    "totalAssignments",
    data.totalAssignments ?? 0
  );

  setText(
    "noPermissionCount",
    data.noPermissionAssignments ?? 0
  );


  // -----------------------------------------------
  // เวลาอัปเดตล่าสุด
  // -----------------------------------------------

  setText(
    "latestWorkUpdate",
    data.latestWorkUpdate ||
    "ยังไม่มีข้อมูลการอัปเดต"
  );


  // -----------------------------------------------
  // ประกาศจากครู
  // -----------------------------------------------

  setText(
    "announcement",
    data.announcement || "ไม่มีประกาศ"
  );


  // -----------------------------------------------
  // รายการงาน
  // -----------------------------------------------

  renderAssignments(
    Array.isArray(data.assignments)
      ? data.assignments
      : []
  );


  // -----------------------------------------------
  // คะแนน
  // -----------------------------------------------

  renderScores(
    Array.isArray(data.scores)
      ? data.scores
      : []
  );


  // เลื่อนไปยังข้อมูลนักเรียน

  studentSection.scrollIntoView({

    behavior: "smooth",

    block: "start"

  });

}


/* =====================================================
   11. แสดงรายการส่งงาน
   ===================================================== */

function renderAssignments(assignments) {

  const container =
    document.getElementById("assignmentList");


  if (!container) return;


  container.innerHTML = "";


  if (!assignments.length) {

    container.textContent =
      "ยังไม่มีรายการงาน";

    return;

  }


  assignments.forEach(function (item) {

    const row = document.createElement("div");

    row.className = "assignment-item";


    // ชื่องาน

    const name = document.createElement("span");

    name.className = "item-name";

    name.textContent = item.name || "-";


    // สถานะงาน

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


/* =====================================================
   12. แสดงคะแนนและค่าเฉลี่ยห้อง
   ===================================================== */

function renderScores(scores) {

  const container =
    document.getElementById("scoreList");


  if (!container) return;


  container.innerHTML = "";


  if (!scores.length) {

    container.textContent =
      "ยังไม่มีข้อมูลคะแนน";

    return;

  }


  scores.forEach(function (item) {

    const row = document.createElement("div");

    row.className = "score-item";


    // ชื่อรายการคะแนน

    const name = document.createElement("span");

    name.className = "item-name";

    name.textContent = item.name || "-";


    // กล่องคะแนน

    const valueBox = document.createElement("div");

    valueBox.className = "score-value";


    // คะแนนนักเรียน

    const score = document.createElement("div");

    score.className = "student-score";

    score.textContent =
      item.score ?? "-";


    // คะแนนเฉลี่ยห้อง

    const average = document.createElement("span");

    average.className = "score-average";


    if (
      item.classAverage !== null &&
      item.classAverage !== undefined &&
      item.classAverage !== ""
    ) {

      average.textContent =
        "เฉลี่ยห้อง " + item.classAverage;

    } else {

      average.textContent =
        "ยังไม่มีค่าเฉลี่ยห้อง";

    }


    valueBox.appendChild(score);

    valueBox.appendChild(average);


    row.appendChild(name);

    row.appendChild(valueBox);


    container.appendChild(row);

  });

}


/* =====================================================
   13. ฟังก์ชันกำหนดข้อความอย่างปลอดภัย
   ===================================================== */

function setText(id, value) {

  const element =
    document.getElementById(id);


  if (!element) {

    console.warn(
      "ไม่พบ Element: " + id
    );

    return;

  }


  element.textContent =
    value === null || value === undefined
      ? "-"
      : value;

}


/* =====================================================
   14. เริ่มต้นระบบ
   ===================================================== */

document.addEventListener(
  "DOMContentLoaded",
  function () {

    console.log(
      "Student Learning Dashboard is ready."
    );

  }
);
