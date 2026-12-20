/* เมนูซ้ายของหน้าครู: แบ่งหมวด ใช้ระบบสลับหน้าเดิมใน class.js (ปุ่ม .class-nav) ไม่สร้างระบบซ้อนอีกชั้น */
(function () {
  "use strict";
  var GROUPS = [
    ["ภาพรวม", [["overview", "ภาพรวมสถานะงานทุกห้อง", 0], ["analytics", "สถิติเชิงลึก", 1]]],
    ["จัดการเรียนการสอน", [["rooms", "เลือกห้องเรียนจัดการ", 3], ["exams", "ข้อสอบออนไลน์", 2]]],
    ["ติดตามและตรวจสอบ", [["review", "ตรวจสอบสำหรับครู", 4], ["viewlog", "ประวัติการเข้าดูของนักเรียน", 5]]]
  ];
  var FOCUS_TO_SEC = {
    "": "overview", "teacher-analytics-card": "analytics", "exam": "exams",
    "teacher-room-selection": "rooms", "teacher-review-card": "review", "teacher-viewlog-card": "viewlog"
  };
  var dash, side;

  function currentSec() {
    var page = dash.dataset.page;
    if (page === "room") return "rooms";
    if (page === "exam") return "exams";
    var f = dash.dataset.focus || "";
    if (!f && page === "analytics") return "analytics";
    return FOCUS_TO_SEC[f] || "overview";
  }
  function sync() {
    var sec = currentSec();
    side.querySelectorAll(".ts-item").forEach(function (b) {
      if (b.dataset.sec === sec) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }

  function build() {
    dash = document.getElementById("teacher-dashboard");
    if (!dash || document.getElementById("teacher-sidebar")) return;
    side = document.createElement("aside");
    side.id = "teacher-sidebar";
    side.setAttribute("aria-label", "เมนูหลักของครู");
    var html = '<div class="ts-brand"><b>แดชบอร์ดครู</b><span>ระบบติดตามงานและคะแนน</span></div><nav>';
    GROUPS.forEach(function (g) {
      html += '<div class="ts-group"><p class="ts-group-title">' + g[0] + "</p>";
      g[1].forEach(function (it) {
        html += '<button type="button" class="ts-item" data-sec="' + it[0] + '" data-idx="' + it[2] + '"><span>' + it[1] + "</span>" +
          (it[0] === "review" ? '<span class="ts-badge hidden" id="ts-review-badge"></span>' : "") + "</button>";
      });
      html += "</div>";
    });
    html += '</nav><div class="ts-foot"><button type="button" class="ts-logout" id="ts-logout">ออกจากระบบ</button></div>';
    side.innerHTML = html;
    dash.insertBefore(side, dash.firstChild);
    dash.classList.add("has-sidebar");

    side.addEventListener("click", function (e) {
      var b = e.target.closest(".ts-item");
      if (b) {
        var btns = document.querySelectorAll(".class-nav button");
        var old = btns[Number(b.dataset.idx)];
        if (old) old.click(); // class.js จัดการสลับหน้า ปิดห้อง/ข้อสอบ และเลื่อนขึ้นบนให้เอง
        return;
      }
      if (e.target.closest("#ts-logout")) {
        var out = document.getElementById("teacher-dashboard-logout");
        if (out) out.click();
      }
    });

    new MutationObserver(sync).observe(dash, { attributes: true, attributeFilter: ["data-focus", "data-page"] });
    sync();

    // ตัวเลขคำขอตรวจสอบ: ใช้ตัวเลขเดียวกับที่ class.js อัปเดต
    var badge = document.getElementById("ts-review-badge");
    function syncBadge() {
      var src = document.querySelector(".class-nav-count");
      if (!src || !badge) return;
      var t = (src.textContent || "").trim();
      badge.textContent = t;
      badge.classList.toggle("hidden", !t || t === "0" || src.classList.contains("hidden"));
    }
    var src0 = document.querySelector(".class-nav-count");
    if (src0) {
      new MutationObserver(syncBadge).observe(src0, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      syncBadge();
    }

    // ทำหัวหน้าครูให้เรียบ (เอากรอบไล่สีม่วงออก)
    var w = document.getElementById("teacher-welcome");
    var el = w && w.parentElement;
    for (var i = 0; el && el !== dash && i < 6; i++, el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/gradient/.test(cs.backgroundImage) || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent")) {
        el.classList.add("ts-flat");
        break;
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
