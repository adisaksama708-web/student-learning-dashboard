/* เมนูซ้ายของหน้าครู: แบ่งหมวด ใช้ระบบสลับหน้าเดิมใน class.js (ปุ่ม .class-nav) ไม่สร้างระบบซ้อนอีกชั้น */
(function () {
  "use strict";
  var GROUPS = [
    ["ภาพรวม", [["home", "หน้าแรก", 0], ["overview", "ภาพรวมสถานะงานทุกห้อง", 0], ["analytics", "สถิติเชิงลึก", 1]]],
    ["จัดการเรียนการสอน", [["rooms", "เลือกห้องเรียนจัดการ", 3], ["exams", "ข้อสอบออนไลน์", 2]]],
    ["ติดตามและตรวจสอบ", [["review", "ตรวจสอบสำหรับครู", 4], ["viewlog", "ประวัติการเข้าดูของนักเรียน", 5]]]
  ];
  var FOCUS_TO_SEC = {
    "": "overview", "teacher-analytics-card": "analytics", "exam": "exams",
    "teacher-room-selection": "rooms", "teacher-review-card": "review", "teacher-viewlog-card": "viewlog"
  };
  var dash, side, wantHome = 0;

  function currentSec() {
    var page = dash.dataset.page;
    if (page === "room") return "rooms";
    if (page === "exam") return "exams";
    var f = dash.dataset.focus || "";
    if (!f && page === "analytics") return "analytics";
    if (!f && dash.hasAttribute("data-ts-home")) return "home";
    return FOCUS_TO_SEC[f] || "overview";
  }
  function sync() {
    var sec = currentSec();
    side.querySelectorAll(".ts-item").forEach(function (b) {
      if (b.dataset.sec === sec) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }


  /* ---------- ข้อมูลจริงจากระบบ (window.teacherRoomData) ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function act(text, cls, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function th(n) { return Number(n || 0).toLocaleString("th-TH"); }
  function rooms() { return Array.isArray(window.teacherRoomData) ? window.teacherRoomData : []; }
  function subjName(k) { return window.teacherSubjectLabel ? window.teacherSubjectLabel(k) : k; }
  function ws(r) {
    var w = r.workSummary || {};
    var sub = Number(w.submitted || 0), late = Number(w.late || 0), miss = Number(w.missing || 0);
    var denom = sub + late + miss;
    return { works: Number(w.totalWork || 0), sub: sub, late: late, miss: miss, rate: denom ? Math.round((sub + late) * 100 / denom) : 0, has: denom > 0 };
  }
  function sortedRooms() {
    return rooms().slice().sort(function (a, b) {
      if (a.subject !== b.subject) return String(a.subject).localeCompare(String(b.subject), "th");
      return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
    });
  }
  function openRoom(r) {
    var btn = Array.prototype.filter.call(document.querySelectorAll(".teacher-room-button"), function (b) {
      return b.dataset.subject === String(r.subject) && b.dataset.room === String(r.room);
    })[0];
    if (btn) btn.click();
  }
  function goSec(idx) {
    dash.removeAttribute("data-ts-home");
    var b = document.querySelectorAll(".class-nav button")[idx];
    if (b) b.click();
  }
  function bar(p, bad) {
    var t = el("div", "ts-bar" + (bad ? " is-bad" : ""));
    var f = el("div", "ts-bar-fill");
    f.style.width = Math.max(0, Math.min(100, p)) + "%";
    t.appendChild(f);
    return t;
  }

  // บันทึกห้องที่เปิดล่าสุด เพื่อทำปุ่ม "เปิดห้องที่สอนล่าสุด"
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".teacher-room-button");
    if (!b) return;
    try { localStorage.setItem("teacherLastRoom", JSON.stringify({ subject: b.dataset.subject, room: b.dataset.room })); } catch (x) {}
  });
  function lastRoom() {
    try {
      var v = JSON.parse(localStorage.getItem("teacherLastRoom") || "null");
      if (!v) return null;
      return rooms().filter(function (r) { return String(r.subject) === String(v.subject) && String(r.room) === String(v.room); })[0] || null;
    } catch (x) { return null; }
  }

  function roomTitle(r) { return "ห้อง " + (r.roomLabel || r.room); }

  function renderHome() {
    var host = document.getElementById("ts-home");
    var overview = document.getElementById("teacher-overview-card");
    if (!overview) return;
    if (!host) {
      host = el("section", "ts-home");
      host.id = "ts-home";
      overview.parentNode.insertBefore(host, overview);
    }
    host.replaceChildren();
    var list = sortedRooms();
    var head = el("header", "ts-pagehead");
    var hl = el("div");
    hl.appendChild(el("h1", "", "หน้าแรก"));
    hl.appendChild(el("p", "", new Date().toLocaleDateString("th-TH", { timeZone: "Asia/Bangkok", weekday: "long", year: "numeric", month: "long", day: "numeric" }) + " · สรุปสิ่งที่ควรดูก่อนเริ่มวันนี้"));
    head.appendChild(hl);
    var hb = el("div", "ts-pagehead-actions");
    var lr = lastRoom();
    if (lr) hb.appendChild(act("เปิดห้องที่สอนล่าสุด " + roomTitle(lr), "ts-btn is-primary", function () { openRoom(lr); }));
    var rf = document.getElementById("teacher-overview-refresh");
    if (rf) hb.appendChild(act("รีเฟรชข้อมูล", "ts-btn", function () { rf.click(); }));
    head.appendChild(hb);
    host.appendChild(head);

    var totalMiss = 0, totalDone = 0, worst = null, worstAvg = -1, roomsWithMiss = 0;
    list.forEach(function (r) {
      var w = ws(r);
      totalMiss += w.miss; totalDone += w.sub + w.late;
      if (w.miss) roomsWithMiss++;
      var avg = Number(r.students) ? w.miss / Number(r.students) : 0;
      if (avg > worstAvg) { worstAvg = avg; worst = r; }
    });
    var allRate = (totalDone + totalMiss) ? Math.round(totalDone * 100 / (totalDone + totalMiss)) : 0;
    var reqEl = document.querySelector(".class-nav-count");
    var reqN = reqEl && !reqEl.classList.contains("hidden") ? Number(reqEl.textContent) || 0 : 0;

    host.appendChild(el("h2", "ts-h2", "วันนี้ต้องทำ"));
    var grid = el("div", "ts-today");
    function card(label, big, unit, note, btnText, fn, danger) {
      var c = el("article", "ts-today-card" + (danger ? " is-danger" : ""));
      c.appendChild(el("p", "ts-today-label", label));
      var bg = el("p", "ts-today-big", big);
      if (unit) bg.appendChild(el("span", "", " " + unit));
      c.appendChild(bg);
      c.appendChild(el("p", "ts-today-note", note));
      c.appendChild(act(btnText, "ts-btn ts-btn-block" + (danger ? " is-danger" : ""), fn));
      grid.appendChild(c);
    }
    card("งานที่ยังไม่ส่งทั้งหมด", th(totalMiss), "ชิ้น", "อยู่ใน " + roomsWithMiss + " ห้อง จากทั้งหมด " + list.length + " ห้อง", "ดูภาพรวมทุกห้อง", function () { goSec(0); });
    if (worst) {
      var wsm = ws(worst);
      card("ห้องที่ค้างงานมากที่สุด", roomTitle(worst), "", subjName(worst.subject) + " · ค้างเฉลี่ย " + worstAvg.toFixed(1) + " ชิ้นต่อคน", "เปิด" + roomTitle(worst), function () { openRoom(worst); }, wsm.miss > 0);
    } else card("ห้องที่ค้างงานมากที่สุด", "-", "", "ยังไม่มีข้อมูล", "ดูภาพรวมทุกห้อง", function () { goSec(0); });
    card("อัตราส่งงานรวม", allRate + "%", "", "ส่งแล้วและส่งช้า " + th(totalDone) + " จาก " + th(totalDone + totalMiss) + " ชิ้น", "ดูสถิติเชิงลึก", function () { goSec(1); });
    card("คำขอตรวจสอบจากนักเรียน", String(reqN), "รายการ", reqN ? "นักเรียนแจ้งว่าส่งแล้วแต่ยังค้าง รอครูตรวจ" : "ไม่มีคำขอที่รอตรวจ", "ไปตรวจสอบ", function () { goSec(4); });
    host.appendChild(grid);

    var row = el("div", "ts-split");
    var left = el("section", "ts-card");
    left.appendChild(el("h2", "ts-h2", "อัตราการส่งงานแต่ละห้อง"));
    left.appendChild(el("p", "ts-sub", "กดชื่อห้องเพื่อเข้าไปจัดการ"));
    var bars = el("div", "ts-rates");
    if (!list.length) bars.appendChild(el("p", "ts-sub", "กำลังโหลดรายการห้อง..."));
    list.forEach(function (r) {
      var w = ws(r);
      var it = el("button", "ts-rate");
      it.type = "button";
      var top = el("span", "ts-rate-top");
      top.appendChild(el("span", "", subjName(r.subject) + " " + roomTitle(r)));
      top.appendChild(el("span", "ts-rate-pct", w.has ? w.rate + "%" : "-"));
      it.appendChild(top);
      it.appendChild(bar(w.rate, w.has && w.rate < 60));
      it.addEventListener("click", function () { openRoom(r); });
      bars.appendChild(it);
    });
    left.appendChild(bars);
    row.appendChild(left);

    var right = el("section", "ts-card");
    right.appendChild(el("h2", "ts-h2", "ทางลัด"));
    var sc = el("div", "ts-shortcuts");
    sc.appendChild(act("ข้อสอบออนไลน์", "ts-btn ts-btn-block", function () { goSec(2); }));
    sc.appendChild(act("เลือกห้องเรียนจัดการ", "ts-btn ts-btn-block", function () { goSec(3); }));
    sc.appendChild(act("ตรวจสอบสำหรับครู (เช็กก่อนส่งเกรด)", "ts-btn ts-btn-block", function () { goSec(4); }));
    sc.appendChild(act("ประวัติการเข้าดูของนักเรียน", "ts-btn ts-btn-block", function () { goSec(5); }));
    sc.appendChild(act("สำรองทุกห้อง", "ts-btn ts-btn-block", function () {
      var b = document.getElementById("teacher-backup-all");
      if (b) b.click();
    }));
    right.appendChild(sc);
    row.appendChild(right);
    host.appendChild(row);
  }

  function renderRoomTable() {
    var overview = document.getElementById("teacher-overview-card");
    if (!overview) return;
    var host = document.getElementById("ts-room-table");
    if (!host) {
      host = el("section", "teacher-card ts-room-table");
      host.id = "ts-room-table";
      overview.parentNode.insertBefore(host, overview.nextSibling);
    }
    host.replaceChildren();
    host.appendChild(el("h2", "ts-h2", "สถานะรายห้อง"));
    host.appendChild(el("p", "ts-sub", "เรียงตามวิชาและเลขห้อง · กด “เปิดห้อง” เพื่อเข้าไปจัดการ"));
    var wrap = el("div", "ts-table-wrap");
    var t = el("table", "ts-table");
    var hr = el("tr");
    ["วิชา", "ห้อง", "นักเรียน", "งาน", "ส่งแล้ว", "ส่งช้า", "ค้าง", "อัตราส่ง", ""].forEach(function (c) {
      var h = el("th", "", c); h.scope = "col"; hr.appendChild(h);
    });
    var thead = el("thead"); thead.appendChild(hr); t.appendChild(thead);
    var tb = el("tbody");
    var list = sortedRooms();
    if (!list.length) {
      var er = el("tr"), ec = el("td", "", "กำลังโหลดรายการห้อง..."); ec.colSpan = 9; er.appendChild(ec); tb.appendChild(er);
    }
    list.forEach(function (r) {
      var w = ws(r), tr = el("tr");
      [subjName(r.subject), roomTitle(r), th(r.students), th(w.works), th(w.sub), th(w.late)].forEach(function (v) { tr.appendChild(el("td", "", v)); });
      tr.appendChild(el("td", w.miss ? "is-miss" : "", th(w.miss)));
      var rc = el("td", "ts-rate-cell");
      rc.appendChild(bar(w.rate, w.has && w.rate < 60));
      rc.appendChild(el("span", "", w.has ? w.rate + "%" : "-"));
      tr.appendChild(rc);
      var ac = el("td");
      ac.appendChild(act("เปิดห้อง", "ts-btn", function () { openRoom(r); }));
      tr.appendChild(ac);
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); host.appendChild(wrap);
  }

  // เติมบรรทัดสรุปในปุ่มห้อง (ส่งแล้ว % · ค้าง)
  function decorateRoomButtons() {
    rooms().forEach(function (r) {
      var b = document.querySelector('.teacher-room-button[data-subject="' + r.subject + '"][data-room="' + r.room + '"]');
      if (!b) return;
      var w = ws(r), m = b.querySelector(".ts-room-meta");
      if (!m) {
        m = el("span", "ts-room-meta");
        var title = b.querySelector(".text-lg");
        if (title) title.parentNode.insertBefore(m, title.nextSibling); else b.appendChild(m);
      }
      m.textContent = w.has ? "ส่งแล้ว " + w.rate + "% · ค้าง " + th(w.miss) + " ชิ้น" : "";
    });
  }

  var lastData = null, lastReq = null;
  function startData() {
    function tick() {
      var data = window.teacherRoomData;
      var reqEl = document.querySelector(".class-nav-count");
      var req = reqEl ? reqEl.textContent + reqEl.className : "";
      if (data === lastData && req === lastReq) return;
      lastData = data; lastReq = req;
      try { renderHome(); renderRoomTable(); decorateRoomButtons(); } catch (e) { console.warn("teacher-nav render", e); }
    }
    tick();
    setInterval(tick, 1200);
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
        if (b.dataset.sec === "home") { wantHome = Date.now() + 1500; dash.setAttribute("data-ts-home", "1"); } else { wantHome = 0; dash.removeAttribute("data-ts-home"); }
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

    new MutationObserver(function () {
      // ออกจากหน้าแรกเมื่อมีการเปิดห้อง ข้อสอบ สถิติ หรือหมวดอื่น
      if (Date.now() > wantHome && (dash.dataset.focus || (dash.dataset.page && dash.dataset.page !== "home"))) dash.removeAttribute("data-ts-home");
      sync();
    }).observe(dash, { attributes: true, attributeFilter: ["data-focus", "data-page", "data-ts-home"] });
    dash.setAttribute("data-ts-home", "1");
    window.addEventListener("teacherLoginSuccess", function () { dash.setAttribute("data-ts-home", "1"); });
    startData();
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
