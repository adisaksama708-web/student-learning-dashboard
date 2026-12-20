/* เมนูซ้ายของหน้าครู: แบ่งหมวด และแสดงทีละหมวด (ไม่ย้าย/ไม่แก้โครงสร้างเดิม) */
(function () {
  "use strict";
  var GROUPS = [
    ["ภาพรวม", [["overview", "ภาพรวมสถานะงานทุกห้อง"], ["analytics", "สถิติเชิงลึก"]]],
    ["จัดการเรียนการสอน", [["rooms", "เลือกห้องเรียนจัดการ"], ["exams", "ข้อสอบออนไลน์"]]],
    ["ติดตามและตรวจสอบ", [["review", "ตรวจสอบสำหรับครู"], ["viewlog", "ประวัติการเข้าดูของนักเรียน"]]]
  ];
  var KEY = "teacherSection";
  var dash, side;

  function setSec(sec, scroll) {
    if (!dash) return;
    dash.dataset.sec = sec;
    try { sessionStorage.setItem(KEY, sec); } catch (e) {}
    side.querySelectorAll(".ts-item").forEach(function (b) {
      if (b.dataset.sec === sec) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (sec === "viewlog" && window.__teacherViewLogLoad) { try { window.__teacherViewLogLoad(); } catch (e) {} }
    if (scroll !== false) window.scrollTo(0, 0);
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
        html += '<button type="button" class="ts-item" data-sec="' + it[0] + '"><span>' + it[1] + "</span>" +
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
      if (b) { setSec(b.dataset.sec); return; }
      if (e.target.closest("#ts-logout")) {
        var out = document.getElementById("teacher-dashboard-logout");
        if (out) out.click();
      }
    });

    // เปลี่ยนหมวดอัตโนมัติเมื่อระบบเดิมสลับหน้า (เช่น เปิดห้อง/เปิดข้อสอบ/เปิดสถิติ)
    new MutationObserver(function () {
      var p = dash.dataset.page;
      if (p === "room") setSec("rooms", false);
      else if (p === "exam") setSec("exams", false);
      else if (p === "analytics") setSec("analytics", false);
    }).observe(dash, { attributes: true, attributeFilter: ["data-page"] });

    // ตัวเลขคำขอตรวจสอบจากนักเรียนขึ้นที่เมนู
    var cnt = document.getElementById("teacher-requests-count");
    var badge = document.getElementById("ts-review-badge");
    function syncBadge() {
      if (!cnt || !badge) return;
      var t = (cnt.textContent || "").trim();
      var show = t && t !== "0" && !cnt.classList.contains("hidden");
      badge.textContent = t;
      badge.classList.toggle("hidden", !show);
    }
    if (cnt) {
      new MutationObserver(syncBadge).observe(cnt, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      syncBadge();
    }

    var saved = "overview";
    try { saved = sessionStorage.getItem(KEY) || "overview"; } catch (e) {}
    if (!GROUPS.some(function (g) { return g[1].some(function (i) { return i[0] === saved; }); })) saved = "overview";
    setSec(saved, false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  window.addEventListener("teacherLoginSuccess", function () { build(); if (dash) setSec("overview", false); });
})();
