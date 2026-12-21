/* หน้านักเรียนแบบมือถือ: แถบเมนูล่าง + แถบแจ้งงานค้าง (ไม่แตะข้อมูลเดิม) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ICON = {
    home: '<path d="M3 11l9-8 9 8v10H3z"/>',
    work: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    score: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    grade: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    doc: '<path d="M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'
  };
  var ITEMS = [
    { key: "all", label: "หน้าหลัก", icon: "home", sel: '[data-section="all"]' },
    { key: "work", label: "งาน", icon: "work", sel: '[data-section="assignment-section"][data-filter="all"], [data-template-id="assignment-button"]' },
    { key: "doc", label: "เอกสาร", icon: "doc", sel: '[data-section="materials-section"]' },
    { key: "score", label: "คะแนน", icon: "score", sel: '[data-section="exam-section"]' },
    { key: "grade", label: "เกรด", icon: "grade", sel: '[data-section="grade-section"]' }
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

  /* ===== ข้อมูลช่วยนักเรียน: ใกล้ถึงกำหนด / ต้องทำวันนี้ / คำขอ / ประวัติ / จุดแจ้งเตือน ===== */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dayDiff(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return null;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - t) / 86400000);
  }
  function thDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    var mon = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
    return +m[3] + " " + mon[+m[2] - 1];
  }
  function dueWords(d) {
    if (d < 0) return "เลยกำหนด " + Math.abs(d) + " วัน";
    if (d === 0) return "ครบกำหนดวันนี้";
    return "อีก " + d + " วัน";
  }
  function goWork() { var b = document.querySelector('#su-nav button[data-key="work"]'); if (b) b.click(); }
  function ensureCard(id, afterEl, html) {
    var el = $(id);
    if (!el) {
      el = document.createElement("section");
      el.id = id;
      el.className = "su-info-card";
      afterEl.parentNode.insertBefore(el, afterEl.nextSibling);
    }
    el.innerHTML = html;
    return el;
  }
  function removeCard(id) { var el = $(id); if (el) el.remove(); }

  function refreshInfo() {
    var anchor = $("su-alert");
    var results = $("results");
    if (!anchor || !results || results.classList.contains("hidden")) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll("#assignment-grid > [data-name]"));
    var pending = cards.filter(function (c) { return c.dataset.pending === "true"; });

    // 1) งานที่ใกล้ถึงกำหนดที่สุด
    var next = null;
    pending.forEach(function (c) {
      var d = dayDiff(c.dataset.due);
      if (d !== null && d >= 0 && (!next || d < next.d)) next = { d: d, c: c };
    });
    var last = anchor;
    if (next) {
      var cls = next.d <= 1 ? "is-hot" : next.d <= 3 ? "is-soon" : "";
      last = ensureCard("su-next", last, '<div class="su-ic ' + cls + '"><b>' + (next.d === 0 ? "วันนี้" : next.d) + '</b>' + (next.d === 0 ? "" : "<span>วัน</span>") + '</div><div class="su-tx"><small>งานที่ใกล้ถึงกำหนดที่สุด</small><strong>' + esc(next.c.dataset.name) + '</strong><span>กำหนดส่ง ' + thDate(next.c.dataset.due) + " (" + dueWords(next.d) + ")</span></div>");
      $("su-next").classList.add("su-row");
    } else removeCard("su-next");

    // 2) ต้องทำวันนี้
    var items = [];
    pending.forEach(function (c) {
      var d = dayDiff(c.dataset.due);
      if (d !== null && d <= 0) items.push({ t: c.dataset.name, tag: d < 0 ? "เลยกำหนด" : "ครบกำหนดวันนี้", cls: d < 0 ? "rd" : "am", kind: "work" });
    });
    (window.__stuExams || []).forEach(function (e) {
      if (e.state !== "done" && !e.closed && !(e.startMs && e.startMs > Date.now())) items.push({ t: e.title, tag: e.state === "inprogress" ? "ข้อสอบ ทำค้างอยู่" : "ข้อสอบ เปิดรับอยู่", cls: "pu", kind: "exam" });
    });
    if (items.length) {
      var h = '<h2>ต้องทำวันนี้ <span class="su-n">' + items.length + "</span></h2>";
      items.slice(0, 6).forEach(function (it) {
        h += '<button type="button" class="su-todo" data-kind="' + it.kind + '"><span>' + esc(it.t) + '</span><em class="' + it.cls + '">' + it.tag + "</em></button>";
      });
      if (items.length > 6) h += '<p class="su-more">และอีก ' + (items.length - 6) + " รายการ</p>";
      var el = ensureCard("su-today", last, h);
      el.classList.remove("su-row");
      Array.prototype.forEach.call(el.querySelectorAll(".su-todo"), function (b) {
        b.addEventListener("click", function () {
          if (b.dataset.kind === "work") goWork();
          else { var sec = $("online-exam-section"); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); }
        });
      });
      last = el;
    } else removeCard("su-today");

    // 5) สถานะคำขอที่แจ้งครู
    var wait = 0, no = 0, ok = 0;
    cards.forEach(function (c) {
      var t = c.textContent || "";
      if (t.indexOf("ไม่อนุมัติ") > -1) no++;
      else if (t.indexOf("รออนุมัติ") > -1) wait++;
      else if (t.indexOf("อนุมัติแล้ว") > -1) ok++;
    });
    if (wait + no + ok > 0) {
      var chips = "";
      if (wait) chips += '<span class="chip bl">รออนุมัติ ' + wait + "</span>";
      if (no) chips += '<span class="chip rd">ไม่อนุมัติ ' + no + "</span>";
      if (ok) chips += '<span class="chip gr">อนุมัติแล้ว ' + ok + "</span>";
      var rq = ensureCard("su-req", last, '<div class="su-tx" style="flex:1"><small>คำขอที่แจ้งครู</small><div class="su-chips">' + chips + "</div></div><button type=\"button\" class=\"su-go\">ดูงาน</button>");
      rq.classList.add("su-row");
      var gb = rq.querySelector(".su-go");
      if (gb) gb.addEventListener("click", goWork);
    } else removeCard("su-req");

    // 4) ประวัติการส่งงาน
    var box = document.querySelector('[data-template-id="summary-card"]');
    if (box && cards.length) {
      var onTime = cards.filter(function (c) { return c.dataset.status === "done"; }).length;
      var late = cards.filter(function (c) { return c.dataset.status === "late"; }).length;
      var hist = $("su-history");
      if (!hist) { hist = document.createElement("p"); hist.id = "su-history"; box.appendChild(hist); }
      hist.innerHTML = "ส่งตรงเวลา <b>" + onTime + "</b> จาก " + cards.length + " งาน" + (late ? " · ส่งช้า <b>" + late + "</b> งาน" : "");
    }
  }

  // 3) จุดแจ้งเตือนว่ามีอะไรใหม่ (เทียบกับครั้งล่าสุดที่นักเรียนเปิดดูหัวข้อนั้น)
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) { h = ((h << 5) - h + str.charCodeAt(i)) | 0; } return String(h); }
  function sigs() {
    var g = function (sel) { var e = document.querySelector(sel); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : ""; };
    var names = Array.prototype.map.call(document.querySelectorAll("#assignment-grid > [data-name]"), function (c) { return c.dataset.name + "|" + c.dataset.status; }).join(";");
    return {
      all: hash(g("#announcements-content") + "#" + (window.__stuExams || []).map(function (e) { return e.title; }).join(";")),
      work: hash(names),
      score: hash(g("#exam-grid")),
      grade: hash(g("#grade-content")),
      doc: hash(g("#materials-list"))
    };
  }
  function seenKey() {
    var c = $("student-code");
    return "suSeen:" + ($("subject-select") ? $("subject-select").value : "") + ":" + (c ? c.textContent.replace(/\D/g, "") : "");
  }
  var seenCache = null;
  function refreshDots(clearKey) {
    var results = $("results");
    var nav = $("su-nav");
    if (!nav || !results || results.classList.contains("hidden")) return;
    if (!$("student-code") || !$("student-code").textContent.trim()) return;
    var key = seenKey();
    var cur = sigs();
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    if (!saved) { saved = cur; try { localStorage.setItem(key, JSON.stringify(cur)); } catch (e) {} }
    if (clearKey) { saved[clearKey] = cur[clearKey]; try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {} }
    var gc = document.getElementById("grade-content");
    Array.prototype.forEach.call(nav.children, function (b) {
      var k = b.dataset.key;
      if (k === "grade") b.hidden = !(gc && gc.children.length);
      var changed = saved[k] !== cur[k];
      var dot = b.querySelector(".su-dot");
      if (changed && !dot) { dot = document.createElement("i"); dot.className = "su-dot"; dot.setAttribute("aria-label", "มีข้อมูลใหม่"); b.appendChild(dot); }
      if (!changed && dot) dot.remove();
    });
  }
  function bootExtras() {
    var timer = null;
    function later() { clearTimeout(timer); timer = setTimeout(function () { refreshInfo(); refreshDots(); }, 450); }
    ["assignment-grid", "online-exam-list", "announcements-content", "exam-grid", "grade-content", "materials-list", "undone-count", "student-code"].forEach(function (id) {
      var el = $(id);
      if (el) new MutationObserver(later).observe(el, { childList: true, characterData: true, subtree: true });
    });
    var res = $("results");
    if (res) new MutationObserver(later).observe(res, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("#su-nav button");
      if (b) setTimeout(function () { refreshDots(b.dataset.key); }, 50);
    });
    setInterval(refreshInfo, 60000);
    later();
  }
  function start() { init(); bootExtras(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
