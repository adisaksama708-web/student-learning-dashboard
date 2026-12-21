/* หน้านักเรียนแบบมือถือ: แถบเมนูล่าง + แถบแจ้งงานค้าง (ไม่แตะข้อมูลเดิม) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ICON = {
    home: '<path d="M3 11l9-8 9 8v10H3z"/>',
    work: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    score: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    doc: '<path d="M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'
  };
  var ITEMS = [
    { key: "all", label: "หน้าหลัก", icon: "home", sel: '[data-section="all"]' },
    { key: "work", label: "งาน", icon: "work", sel: '[data-section="assignment-section"][data-filter="all"], [data-template-id="assignment-button"]' },
    { key: "score", label: "คะแนน", icon: "score", sel: '[data-section="exam-section"]' },
    { key: "doc", label: "เอกสาร", icon: "doc", sel: '[data-section="materials-section"]' }
  ];
  function svg(p) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  }
  function init() {
    var results = $("results");
    if (!results || $("su-nav")) return;
    var title = document.querySelector('[data-template-id="main-title"]');
    if (title && title.parentElement) {
      var hero = title.parentElement;
      hero.classList.add("su-hero");
      title.textContent = "ระบบตรวจสอบการส่งงาน";
      var sub = document.querySelector('[data-template-id="subtitle"]');
      if (sub) sub.textContent = "สำหรับนักเรียนใช้ตรวจสอบงานและคะแนนของตนเอง";
      var tile = document.createElement("div");
      tile.className = "su-hero-icon";
      tile.innerHTML = svg('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>');
      hero.insertBefore(tile, hero.firstChild);
    }

    var nav = document.createElement("nav");
    nav.id = "su-nav";
    nav.setAttribute("aria-label", "เมนูหลัก");
    ITEMS.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.key = it.key;
      b.innerHTML = svg(ICON[it.icon]) + "<span>" + it.label + "</span>";
      b.addEventListener("click", function () {
        var target = document.querySelector("#result-menu-items " + it.sel.split(",")[0].trim());
        if (target) target.click();
        mark(it.key);
        var top = results.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);

    var topnav = document.querySelector('[data-template-id="top-navigation"]');
    var brand = document.createElement("div");
    brand.id = "su-brand";
    brand.innerHTML = "<small>ระบบตรวจสอบการส่งงาน</small><b id=\"su-brand-t\"></b>";
    var back = $("back-button");
    if (topnav && back) topnav.insertBefore(brand, back.nextSibling);

    var alertBtn = document.createElement("button");
    alertBtn.type = "button";
    alertBtn.id = "su-alert";
    alertBtn.innerHTML = '<b id="su-alert-n">0</b><div><strong id="su-alert-t"></strong><span>แตะเพื่อดูรายการและกำหนดส่ง</span></div>';
    alertBtn.addEventListener("click", function () {
      var m = $("pending-work-menu-item");
      if (m) m.click();
      mark("work");
    });
    var info = document.querySelector('[data-template-id="info-card"]');
    if (info && info.parentNode) info.parentNode.insertBefore(alertBtn, info.nextSibling);

    function mark(key) {
      Array.prototype.forEach.call(nav.children, function (c) {
        if (c.dataset.key === key) c.setAttribute("aria-current", "true");
        else c.removeAttribute("aria-current");
      });
    }
    mark("all");

    function sync() {
      var show = !results.classList.contains("hidden") && !document.body.classList.contains("teacher-mode");
      document.body.classList.toggle("su-has-results", show);
      var u = $("undone-count");
      var n = u ? parseInt(String(u.textContent).replace(/[^0-9]/g, ""), 10) || 0 : 0;
      alertBtn.classList.toggle("is-on", show && n > 0);
      var sb = $("subject-select"), rm = $("student-room");
      var bt = $("su-brand-t");
      if (bt) bt.textContent = ((sb && sb.selectedOptions[0] ? sb.selectedOptions[0].text : "") + " " + (rm ? rm.textContent.replace(/^ห้อง\s*/, "") : "")).trim();
      $("su-alert-n").textContent = n;
      $("su-alert-t").textContent = "มีงานที่ยังไม่ส่ง " + n + " งาน";
    }
    new MutationObserver(sync).observe(results, { attributes: true, attributeFilter: ["class"] });
    var u = $("undone-count");
    if (u) new MutationObserver(sync).observe(u, { childList: true, characterData: true, subtree: true });
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
