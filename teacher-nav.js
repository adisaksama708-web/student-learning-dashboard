/* หน้าครู: เมนูซ้ายแบ่งหมวด + หน้าแรก + สรุปแบบกราฟ/ตาราง
   ใช้ระบบสลับหน้าเดิมใน class.js (ปุ่ม .class-nav) และข้อมูลที่ script.js / exam.js เปิดให้อ่าน */
(function () {
  "use strict";
  var GROUPS = [
    ["ภาพรวม", [["home", "หน้าแรก", 0], ["overview", "สถานะงานทุกห้อง", 0], ["analytics", "สถิติเชิงลึก", 1]]],
    ["จัดการเรียนการสอน", [["rooms", "เลือกห้องเรียนจัดการ", 3], ["exams", "ข้อสอบออนไลน์", 2]]],
    ["ติดตามและตรวจสอบ", [["review", "ตรวจสอบสำหรับครู", 4], ["viewlog", "ประวัติการเข้าดูของนักเรียน", 5]]]
  ];
  var FOCUS_TO_SEC = {
    "": "overview", "teacher-analytics-card": "analytics", "exam": "exams",
    "teacher-room-selection": "rooms", "teacher-review-card": "review", "teacher-viewlog-card": "viewlog"
  };
  var RISK_MIN = 3;
  var dash, side, wantHome = 0;

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function act(text, cls, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  function th(n) { return Number(n || 0).toLocaleString("th-TH"); }
  function rooms() { return Array.isArray(window.teacherRoomData) ? window.teacherRoomData : []; }
  function subjName(k) { return window.teacherSubjectLabel ? window.teacherSubjectLabel(k) : k; }
  function roomTitle(r) { return "ห้อง " + (r.roomLabel || r.room); }
  function normRoom(v) { return String(v || "").replace(/^ห้อง\s*/i, "").replace(/^ม\.\d+\//, "").trim(); }
  function ws(r) {
    var w = r.workSummary || {};
    var sub = Number(w.submitted || 0), late = Number(w.late || 0), miss = Number(w.missing || 0);
    var denom = sub + late + miss;
    return { works: Number(w.totalWork || 0), sub: sub, late: late, miss: miss, rate: denom ? Math.round((sub + late) * 100 / denom) : 0, has: denom > 0 };
  }
  function roomNo(r) {
    var m = String(normRoom(r.room)).match(/\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : 1e9;
  }
  function subjRank(k) { return window.teacherSubjectRank ? window.teacherSubjectRank(k) : 99; }
  function sortedRooms() {
    return rooms().slice().sort(function (a, b) {
      if (a.subject !== b.subject) return subjRank(a.subject) - subjRank(b.subject) || String(a.subject).localeCompare(String(b.subject), "th");
      return roomNo(a) - roomNo(b) || String(a.room).localeCompare(String(b.room), "th", { numeric: true });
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
  function pill(kind, text) { return el("span", "ts-pill is-" + kind, text); }
  function mount(id, cls, before) {
    var host = document.getElementById(id);
    if (host) return host;
    var ref = document.getElementById(before);
    if (!ref) return null;
    host = el("section", cls);
    host.id = id;
    ref.parentNode.insertBefore(host, ref);
    return host;
  }
  function mountAfter(id, cls, after) {
    var host = document.getElementById(id);
    if (host) return host;
    var ref = document.getElementById(after);
    if (!ref) return null;
    host = el("section", cls);
    host.id = id;
    ref.parentNode.insertBefore(host, ref.nextSibling);
    return host;
  }
  function pageHead(title, sub, actions) {
    var head = el("header", "ts-pagehead");
    var hl = el("div");
    hl.appendChild(el("h1", "", title));
    if (sub) hl.appendChild(el("p", "", sub));
    head.appendChild(hl);
    var hb = el("div", "ts-pagehead-actions");
    (actions || []).forEach(function (a) { hb.appendChild(a); });
    head.appendChild(hb);
    return head;
  }
  function kpi(label, value, unit, kind) {
    var c = el("div", "ts-kpi" + (kind ? " is-" + kind : ""));
    c.appendChild(el("p", "ts-kpi-label", label));
    var v = el("p", "ts-kpi-value", value);
    if (unit) v.appendChild(el("span", "", " " + unit));
    c.appendChild(v);
    return c;
  }
  function tableOf(cols, rows, cls) {
    var wrap = el("div", "ts-table-wrap");
    var t = el("table", "ts-table " + (cls || ""));
    var hr = el("tr");
    cols.forEach(function (c) { var h = el("th", "", c); h.scope = "col"; hr.appendChild(h); });
    var thead = el("thead"); thead.appendChild(hr); t.appendChild(thead);
    var tb = el("tbody");
    rows.forEach(function (cells) {
      var tr = el("tr");
      cells.forEach(function (c) {
        var td = el("td");
        if (c instanceof Node) td.appendChild(c); else td.textContent = c == null ? "" : String(c);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t);
    return wrap;
  }
  function selectOf(label, options, value, onChange) {
    var l = el("label", "ts-select");
    l.appendChild(el("span", "", label));
    var s = el("select");
    options.forEach(function (o) { var op = new Option(o[1], o[0]); s.appendChild(op); });
    s.value = value;
    s.addEventListener("change", function () { onChange(s.value); });
    l.appendChild(s);
    return l;
  }
  function dayKey(ms) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
  }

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

  /* ---------- ข้อมูลรายนักเรียน (จาก teacher_get_analytics) ---------- */
  function analyticsRooms() {
    var a = window.__analytics;
    return a && Array.isArray(a.data) ? a.data : [];
  }
  function viewIndex() {
    var S = window.__viewLogState, idx = {};
    ((S && S.data) || []).forEach(function (s) {
      idx[s.subject + "|" + s.room + "|" + String(s.number)] = s;
    });
    return idx;
  }
  function agoText(iso) {
    var t = Date.parse(iso);
    if (isNaN(t)) return "ไม่เคยเข้าดู";
    var days = Math.round((Date.parse(dayKey(Date.now())) - Date.parse(dayKey(t))) / 86400000);
    if (days <= 0) return "วันนี้";
    if (days === 1) return "เมื่อวาน";
    return days + " วันที่แล้ว";
  }
  function followList() {
    var vi = viewIndex(), out = [];
    analyticsRooms().forEach(function (r) {
      (r.students || []).forEach(function (s) {
        if (!(s.pending > 0)) return;
        var v = vi[r.subject + "|" + r.room + "|" + String(s.no)];
        var never = s.views === 0 || (v && v.views === 0);
        var level = (s.pending >= 6 || never) ? "bad" : (s.pending >= RISK_MIN ? "warn" : "ok");
        out.push({ r: r, s: s, last: v ? agoText(v.last_view) : (s.views === 0 ? "ไม่เคยเข้าดู" : "-"), level: level });
      });
    });
    var rank = { bad: 0, warn: 1, ok: 2 };
    out.sort(function (a, b) { return b.s.pending - a.s.pending || rank[a.level] - rank[b.level]; });
    return out;
  }
  function roomOf(an) {
    return rooms().filter(function (r) { return String(r.subject) === String(an.subject) && String(r.room) === String(an.room); })[0];
  }

  /* ---------- หน้าแรก ---------- */
  var homeFilter = "all";
  function renderHome() {
    var host = mount("ts-home", "ts-home", "teacher-overview-card");
    if (!host) return;
    host.replaceChildren();
    var list = sortedRooms();
    var actions = [];
    var lr = lastRoom();
    if (lr) actions.push(act("เปิดห้องที่สอนล่าสุด " + roomTitle(lr), "ts-btn is-primary", function () { openRoom(lr); }));
    var rf = document.getElementById("teacher-overview-refresh");
    actions.push(act("รีเฟรชข้อมูล", "ts-btn", function () {
      if (rf) rf.click();
      if (window.__loadAnalytics) window.__loadAnalytics(true);
      if (window.__loadViewLogs) window.__loadViewLogs(true);
    }));
    host.appendChild(pageHead("หน้าแรก", new Date().toLocaleDateString("th-TH", { timeZone: "Asia/Bangkok", weekday: "long", year: "numeric", month: "long", day: "numeric" }) + " · สรุปสิ่งที่ควรดูก่อนเริ่มวันนี้", actions));

    var totalMiss = 0, worst = null, worstAvg = -1, roomsWithMiss = 0;
    list.forEach(function (r) {
      var w = ws(r);
      totalMiss += w.miss;
      if (w.miss) roomsWithMiss++;
      var avg = Number(r.students) ? w.miss / Number(r.students) : 0;
      if (avg > worstAvg) { worstAvg = avg; worst = r; }
    });
    var ex = window.__examState, openExams = ((ex && ex.assigns) || []).filter(function (a) { return a.status === "open"; }).length;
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
    card("งานที่ยังไม่ส่งทั้งหมด", th(totalMiss), "ชิ้น", "อยู่ใน " + roomsWithMiss + " จาก " + list.length + " ห้อง", "ดูภาพรวมทุกห้อง", function () { goSec(0); });
    card("ข้อสอบที่เปิดรับอยู่", String(openExams), "ฉบับ", openExams ? "นักเรียนเข้าสอบได้ตอนนี้" : "ไม่มีข้อสอบที่เปิดรับ", "ไปที่ข้อสอบออนไลน์", function () { goSec(2); });
    if (worst) {
      var wsm = ws(worst);
      card("ห้องที่ค้างงานมากที่สุด", roomTitle(worst), "", "ค้างเฉลี่ย " + worstAvg.toFixed(1) + " ชิ้นต่อคน", "เปิด" + roomTitle(worst), function () { openRoom(worst); }, wsm.miss > 0);
    } else card("ห้องที่ค้างงานมากที่สุด", "-", "", "ยังไม่มีข้อมูล", "ดูภาพรวมทุกห้อง", function () { goSec(0); });
    card("คำขอตรวจสอบจากนักเรียน", String(reqN), "รายการ", reqN ? "รอครูตรวจสอบ" : "ไม่มีคำขอที่รอตรวจ", "ไปตรวจสอบ", function () { goSec(4); });
    host.appendChild(grid);

    var row = el("div", "ts-split");
    // ซ้าย: นักเรียนที่ควรติดตาม
    var left = el("section", "ts-card");
    var all = followList();
    var subjects = [["all", "ทุกวิชา"]];
    list.forEach(function (r) { if (!subjects.some(function (x) { return x[0] === r.subject; })) subjects.push([r.subject, subjName(r.subject)]); });
    var tools = el("div", "ts-card-tools");
    tools.appendChild(selectOf("วิชา", subjects, homeFilter, function (v) { homeFilter = v; renderHome(); }));
    var hd = el("div", "ts-card-head");
    var hl = el("div");
    hl.appendChild(el("h2", "ts-h2", "นักเรียนที่ควรติดตาม"));
    hl.appendChild(el("p", "ts-sub", "เรียงจากค้างงานมากที่สุด"));
    hd.appendChild(hl); hd.appendChild(tools);
    left.appendChild(hd);
    var shown = all.filter(function (x) { return homeFilter === "all" || x.r.subject === homeFilter; });
    if (!window.__analytics || !window.__analytics.data) left.appendChild(el("p", "ts-sub", "กำลังโหลดข้อมูลนักเรียน..."));
    else if (!shown.length) left.appendChild(el("p", "ts-ok", "ไม่มีนักเรียนที่ค้างงาน"));
    else {
      var label = { bad: "ควรติดต่อ", warn: "เฝ้าดู", ok: "ปกติ" };
      left.appendChild(tableOf(["นักเรียน", "ห้อง", "ค้างงาน", "เข้าดูล่าสุด", "สถานะ", ""], shown.slice(0, 5).map(function (x) {
        var rm = roomOf(x.r);
        return [x.s.name + " (เลขที่ " + x.s.no + ")", (x.r.roomLabel || x.r.room), x.s.pending + " ชิ้น", x.last, pill(x.level, label[x.level]),
          act("เปิดแฟ้ม", "ts-btn", function () { if (rm) openRoom(rm); })];
      })));
      var more = el("p", "ts-more");
      more.appendChild(act("ดูทั้งหมด " + shown.length + " คน", "ts-link", function () { goSec(1); }));
      left.appendChild(more);
    }
    row.appendChild(left);

    // ขวา: อัตราส่ง + ทางลัด
    var right = el("div", "ts-side");
    var rc = el("section", "ts-card");
    rc.appendChild(el("h2", "ts-h2", "อัตราการส่งงานแต่ละห้อง"));
    rc.appendChild(el("p", "ts-sub", "กดชื่อห้องเพื่อเข้าไปจัดการ"));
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
    rc.appendChild(bars);
    right.appendChild(rc);
    row.appendChild(right);
    host.appendChild(row);
  }

  /* ---------- สถานะงานทุกห้อง: ตารางสถานะรายห้อง ---------- */
  var ovSubject = "all", ovShow = "all";
  function renderRoomTable() {
    var host = mountAfter("ts-room-table", "teacher-card ts-room-table", "teacher-overview-card");
    if (!host) return;
    host.replaceChildren();
    var list = sortedRooms();
    var subjects = [["all", "ทุกวิชา"]];
    list.forEach(function (r) { if (!subjects.some(function (x) { return x[0] === r.subject; })) subjects.push([r.subject, subjName(r.subject)]); });
    var hd = el("div", "ts-card-head");
    var hl = el("div");
    hl.appendChild(el("h2", "ts-h2", "สถานะรายห้อง"));
    hl.appendChild(el("p", "ts-sub", "เรียงตามวิชาและเลขห้อง · กด “เปิดห้อง” เพื่อเข้าไปจัดการ"));
    hd.appendChild(hl);
    var tools = el("div", "ts-card-tools");
    tools.appendChild(selectOf("วิชา", subjects, ovSubject, function (v) { ovSubject = v; renderRoomTable(); }));
    tools.appendChild(selectOf("แสดง", [["all", "ทุกห้อง"], ["low", "เฉพาะห้องที่ต่ำกว่า 80%"]], ovShow, function (v) { ovShow = v; renderRoomTable(); }));
    hd.appendChild(tools);
    host.appendChild(hd);
    var rows = list.filter(function (r) {
      var w = ws(r);
      return (ovSubject === "all" || r.subject === ovSubject) && (ovShow === "all" || (w.has && w.rate < 80));
    }).map(function (r) {
      var w = ws(r);
      var rc = el("div", "ts-rate-cell");
      rc.appendChild(bar(w.rate, w.has && w.rate < 60));
      rc.appendChild(el("span", "", w.has ? w.rate + "%" : "-"));
      var miss = el("span", w.miss ? "is-miss" : "", th(w.miss));
      return [subjName(r.subject), roomTitle(r), th(r.students), th(w.works), th(w.sub), th(w.late), miss, rc, act("เปิดห้อง", "ts-btn", function () { openRoom(r); })];
    });
    if (!list.length) host.appendChild(el("p", "ts-sub", "กำลังโหลดรายการห้อง..."));
    else if (!rows.length) host.appendChild(el("p", "ts-ok", "ไม่มีห้องที่ตรงเงื่อนไข"));
    else host.appendChild(tableOf(["วิชา", "ห้อง", "นักเรียน", "งาน", "ส่งแล้ว", "ส่งช้า", "ค้าง", "อัตราส่ง", ""], rows));
  }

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

  /* ---------- สถิติเชิงลึก: สรุปรวมใต้การ์ดเลือกวิชา ---------- */
  function renderStatsExtra() {
    var host = mountAfter("ts-stats-extra", "ts-stats-extra", "teacher-analytics-card");
    if (!host) return;
    var box = document.getElementById("teacher-analytics");
    var picking = !!(box && box.querySelector(".subject-card-grid"));
    host.style.display = picking ? "" : "none";
    host.replaceChildren();
    if (!picking) return;
    var data = analyticsRooms();
    var row = el("div", "ts-split");

    var map = {};
    data.forEach(function (r) {
      (r.works || []).forEach(function (w) {
        var m = map[w.title] || (map[w.title] = { title: w.title, done: 0, miss: 0 });
        m.done += (w.submitted || 0) + (w.late || 0); m.miss += w.missing || 0;
      });
    });
    var works = Object.keys(map).map(function (k) {
      var m = map[k], d = m.done + m.miss;
      return { title: k, rate: d ? Math.round(m.done * 100 / d) : 100 };
    }).sort(function (a, b) { return a.rate - b.rate; }).slice(0, 5);
    var l = el("section", "ts-card");
    l.appendChild(el("h2", "ts-h2", "งานที่ส่งน้อยที่สุด"));
    l.appendChild(el("p", "ts-sub", "ทุกวิชา ทุกห้องรวมกัน"));
    var bars = el("div", "ts-rates");
    if (!works.length) bars.appendChild(el("p", "ts-sub", "ยังไม่มีข้อมูล"));
    works.forEach(function (w) {
      var it = el("div", "ts-rate");
      var top = el("span", "ts-rate-top");
      top.appendChild(el("span", "", w.title));
      top.appendChild(el("span", "ts-rate-pct", w.rate + "%"));
      it.appendChild(top);
      it.appendChild(bar(w.rate, w.rate < 60));
      bars.appendChild(it);
    });
    l.appendChild(bars);
    row.appendChild(l);

    var risky = [];
    data.forEach(function (r) { (r.students || []).forEach(function (s) { if (s.pending >= RISK_MIN) risky.push({ r: r, s: s }); }); });
    risky.sort(function (a, b) { return b.s.pending - a.s.pending; });
    var rt = el("section", "ts-card");
    rt.appendChild(el("h2", "ts-h2", "นักเรียนที่เสี่ยง"));
    rt.appendChild(el("p", "ts-sub", "ค้างตั้งแต่ " + RISK_MIN + " ชิ้นขึ้นไป · " + risky.length + " คน"));
    if (!risky.length) rt.appendChild(el("p", "ts-ok", "ไม่มีนักเรียนที่ค้างถึงเกณฑ์"));
    else rt.appendChild(tableOf(["นักเรียน", "ห้อง", "สถานะ"], risky.slice(0, 6).map(function (x) {
      return [x.s.name + " (เลขที่ " + x.s.no + ")", x.r.roomLabel || x.r.room, pill(x.s.pending >= 6 ? "bad" : "warn", "ค้าง " + x.s.pending + " ชิ้น")];
    })));
    row.appendChild(rt);
    host.appendChild(row);
  }

  /* ---------- ข้อสอบออนไลน์: สรุป KPI + ตารางที่มอบหมาย ---------- */
  function renderExamDash() {
    var host = mountAfter("ts-exam-dash", "ts-exam-dash", "teacher-exam-entry");
    if (!host) return;
    host.replaceChildren();
    var T = window.__examState, assigns = (T && T.assigns) || [];
    var open = assigns.filter(function (a) { return a.status === "open"; });
    var running = assigns.reduce(function (n, a) { return n + (Number(a.running) || 0); }, 0);
    var k = el("div", "ts-kpis ts-kpis-3");
    k.appendChild(kpi("เปิดรับอยู่", String(open.length), "ฉบับ", "ok"));
    k.appendChild(kpi("กำลังทำข้อสอบอยู่", String(running), "คน", "warn"));
    k.appendChild(kpi("ปิดรับแล้ว", String(assigns.length - open.length), "ฉบับ"));
    host.appendChild(k);
    var card = el("section", "ts-card");
    var hd = el("div", "ts-card-head");
    var hl = el("div");
    hl.appendChild(el("h2", "ts-h2", "รายการที่มอบหมาย"));
    hl.appendChild(el("p", "ts-sub", "ปิดรับแล้ว นักเรียนที่ส่งแล้วยังเห็นผลของตัวเอง"));
    hd.appendChild(hl);
    hd.appendChild(act("เปิดระบบข้อสอบ", "ts-btn is-primary", function () { var b = document.getElementById("teacher-exam-open"); if (b) b.click(); }));
    card.appendChild(hd);
    if (!assigns.length) card.appendChild(el("p", "ts-sub", T ? "ยังไม่มีข้อสอบที่มอบหมาย" : "กำลังโหลด..."));
    else {
      var sorted = assigns.slice().sort(function (a, b) { return (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1) || String(b.createdAt).localeCompare(String(a.createdAt)); });
      card.appendChild(tableOf(["ข้อสอบ", "วิชา", "ห้อง", "สถานะ", "ส่งแล้ว", "ความคืบหน้า", "ออกจากหน้าสอบ"], sorted.slice(0, 12).map(function (a) {
        var rm = rooms().filter(function (r) { return String(r.subject) === String(a.subject) && normRoom(r.room) === normRoom(a.room); })[0];
        var total = rm ? Number(rm.students) || 0 : 0, done = Number(a.done) || 0;
        var pct = total ? Math.round(done * 100 / total) : 0;
        var prog = el("div", "ts-rate-cell");
        prog.appendChild(bar(pct, false));
        prog.appendChild(el("span", "", total ? pct + "%" : "-"));
        return [a.title, subjName(a.subject), rm ? roomTitle(rm) : "ห้อง " + normRoom(a.room), a.status === "open" ? pill("ok", "เปิดรับ") : pill("mute", "ปิดรับแล้ว"),
          total ? done + "/" + total : String(done), prog, (Number(a.violators) || 0) + " คน"];
      })));
    }
    host.appendChild(card);
  }

  /* ---------- ประวัติการเข้าดู: KPI + กราฟ 14 วัน ---------- */
  function renderViewTop() {
    var host = mount("ts-view-top", "ts-view-top", "teacher-viewlog-card");
    if (!host) return;
    var S = window.__viewLogState, data = (S && S.data) || [];
    host.replaceChildren();
    var today = dayKey(Date.now());
    var perDay = {}, todayN = 0, never = 0, totalViews = 0;
    data.forEach(function (s) {
      totalViews += Number(s.views) || 0;
      if (!(s.views > 0)) { never++; return; }
      var stamps = (s.recent || []).slice();
      if (s.last_view) stamps.push(s.last_view);
      var seen = {};
      stamps.forEach(function (t) {
        var ms = Date.parse(t);
        if (isNaN(ms)) return;
        seen[dayKey(ms)] = true;
      });
      Object.keys(seen).forEach(function (k) { perDay[k] = (perDay[k] || 0) + 1; });
      if (seen[today]) todayN++;
    });
    var head = pageHead("ประวัติการเข้าดูของนักเรียน", "ดูว่านักเรียนเข้ามาดูงานและคะแนนบ่อยแค่ไหน และใครยังไม่เคยเข้าเลย", [
      act("รีเฟรช", "ts-btn", function () { if (window.__loadViewLogs) window.__loadViewLogs(true); })
    ]);
    host.appendChild(head);
    var k = el("div", "ts-kpis ts-kpis-3");
    k.appendChild(kpi("เข้าดูวันนี้", String(todayN), "คน", "ok"));
    k.appendChild(kpi("ไม่เคยเข้าดูเลย", String(never), "คน", "bad"));
    k.appendChild(kpi("เข้าดูเฉลี่ย", data.length ? (totalViews / data.length).toFixed(1) : "0", "ครั้งต่อคน (สะสม)"));
    host.appendChild(k);

    var card = el("section", "ts-card");
    card.appendChild(el("h2", "ts-h2", "จำนวนนักเรียนที่เข้าดูต่อวัน"));
    card.appendChild(el("p", "ts-sub", "14 วันล่าสุด · นับจากประวัติการเข้าดูล่าสุดของนักเรียนแต่ละคน"));
    var days = [], now = Date.now();
    for (var i = 13; i >= 0; i--) days.push(dayKey(now - i * 86400000));
    var max = Math.max(1, Math.max.apply(null, days.map(function (d) { return perDay[d] || 0; })));
    var chart = el("div", "ts-chart");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", "กราฟแท่งจำนวนนักเรียนที่เข้าดูต่อวัน 14 วันล่าสุด วันนี้ " + todayN + " คน");
    days.forEach(function (d) {
      var c = el("div", "ts-chart-col");
      var v = perDay[d] || 0;
      c.appendChild(el("span", "ts-chart-val", v ? String(v) : ""));
      var track = el("div", "ts-chart-track");
      var b = el("div", "ts-chart-bar" + (d === today ? " is-today" : ""));
      b.style.height = Math.round(v * 100 / max) + "%";
      track.appendChild(b);
      c.appendChild(track);
      c.appendChild(el("span", "ts-chart-day", String(Number(d.slice(8)))));
      chart.appendChild(c);
    });
    card.appendChild(chart);
    host.appendChild(card);
  }

  /* ---------- วนอัปเดต ---------- */
  var sig = {};
  function changed(key, val) { if (sig[key] === val) return false; sig[key] = val; return true; }
  function tick() {
    if (!dash || dash.classList.contains("hidden")) return;
    try {
      var token = sessionStorage.getItem("teacherToken");
      if (token && window.__loadAnalytics && !window.__analytics.data && !window.__analytics.loading) window.__loadAnalytics(false);
      var reqEl = document.querySelector(".class-nav-count");
      var req = reqEl ? reqEl.textContent + reqEl.className : "";
      var A = window.__analytics, S = window.__viewLogState, T = window.__examState;
      var aSig = A && A.data ? A.loadedAt : 0, vSig = S && S.data ? S.loadedAt : 0;
      var eSig = T ? JSON.stringify((T.assigns || []).map(function (a) { return [a.assignId, a.status, a.done, a.running, a.violators]; })) : "";
      if (changed("home", [window.teacherRoomData && rooms().length, rooms().map(function (r) { return JSON.stringify(r.workSummary); }).join("|"), aSig, vSig, req, eSig].join("#"))) {
        renderHome(); renderRoomTable(); decorateRoomButtons();
      }
      if (changed("stats", aSig + "|" + (document.querySelector("#teacher-analytics .subject-card-grid") ? 1 : 0))) renderStatsExtra();
      if (changed("view", vSig)) renderViewTop();
    } catch (e) { console.warn("teacher-nav", e); }
  }

  /* ---------- เมนูซ้าย ---------- */
  function currentSec() {
    var page = dash.dataset.page;
    if (page === "room") return "rooms";
    if (page === "exam") return "exams";
    var f = dash.dataset.focus || "";
    if (!f && page === "analytics") return "analytics";
    if (!f && dash.hasAttribute("data-ts-home")) return "home";
    return FOCUS_TO_SEC[f] || "overview";
  }
  var SEC_TITLE = { home: "หน้าแรก", overview: "สถานะงานทุกห้อง", analytics: "สถิติเชิงลึก", rooms: "เลือกห้องเรียนจัดการ", exams: "ข้อสอบออนไลน์", review: "ตรวจสอบสำหรับครู", viewlog: "ประวัติการเข้าดูของนักเรียน" };
  function sync() {
    var sec = currentSec();
    var tt = document.getElementById("ts-topbar-title");
    if (tt) tt.textContent = SEC_TITLE[sec] || "";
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
    var html = '<div class="ts-brand"><b>ระบบจัดการชั้นเรียน</b><span>ติดตามงาน คะแนน และข้อสอบ</span></div><nav>';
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

    // แถบด้านบนยาวติดกับเมนูซ้าย (รูปตัว L): ชื่อระบบ + ปุ่มเมนู + ชื่อหน้าที่ใช้งาน
    var topbar = el("section", "ts-topbar");
    topbar.id = "teacher-topbar";
    topbar.appendChild(el("b", "ts-topbar-brand", "ระบบจัดการชั้นเรียน"));
    var tg = el("button", "ts-toggle");
    tg.type = "button";
    tg.id = "ts-toggle";
    tg.setAttribute("aria-controls", "teacher-sidebar");
    tg.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="ts-toggle-text">เมนู</span>';
    topbar.appendChild(tg);
    var ttl = el("h1", "ts-topbar-title", "");
    ttl.id = "ts-topbar-title";
    topbar.appendChild(ttl);
    // ปุ่มออกจากระบบบนแถบบน (แสดงเฉพาะมือถือ เพราะปุ่มในแถบเมนูแนวนอนอยู่ท้ายสุดมองไม่เห็น)
    var tlo = el("button", "ts-top-logout", "ออกจากระบบ");
    tlo.type = "button";
    tlo.id = "ts-top-logout";
    tlo.addEventListener("click", function () {
      var out = document.getElementById("teacher-dashboard-logout");
      if (out) out.click();
    });
    topbar.appendChild(tlo);
    dash.insertBefore(topbar, dash.firstChild);
    function applyCollapsed(c) {
      dash.classList.toggle("ts-collapsed", c);
      tg.setAttribute("aria-expanded", c ? "false" : "true");
      try { localStorage.setItem("teacherSidebarCollapsed", c ? "1" : "0"); } catch (x) {}
    }
    var was = window.innerWidth < 1024;
    try { var sv = localStorage.getItem("teacherSidebarCollapsed"); if (sv !== null) was = sv === "1"; } catch (x) {}
    applyCollapsed(was);
    tg.addEventListener("click", function () { applyCollapsed(!dash.classList.contains("ts-collapsed")); });

    side.addEventListener("click", function (e) {
      var b = e.target.closest(".ts-item");
      if (b) {
        if (b.dataset.sec === "home") { wantHome = Date.now() + 1500; dash.setAttribute("data-ts-home", "1"); }
        else { wantHome = 0; dash.removeAttribute("data-ts-home"); }
        var btns = document.querySelectorAll(".class-nav button");
        var old = btns[Number(b.dataset.idx)];
        if (old) old.click();
        if (b.dataset.sec === "analytics" && window.__loadAnalytics) window.__loadAnalytics(false);
        return;
      }
      if (e.target.closest("#ts-logout")) {
        var out = document.getElementById("teacher-dashboard-logout");
        if (out) out.click();
      }
    });

    new MutationObserver(function () {
      if (Date.now() > wantHome && (dash.dataset.focus || (dash.dataset.page && dash.dataset.page !== "home"))) dash.removeAttribute("data-ts-home");
      sync();
    }).observe(dash, { attributes: true, attributeFilter: ["data-focus", "data-page", "data-ts-home"] });
    dash.setAttribute("data-ts-home", "1");
    window.addEventListener("teacherLoginSuccess", function () { dash.setAttribute("data-ts-home", "1"); });
    sync();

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

    var w = document.getElementById("teacher-welcome");
    var node = w && w.parentElement;
    for (var i = 0; node && node !== dash && i < 6; i++, node = node.parentElement) {
      var cs = getComputedStyle(node);
      if (/gradient/.test(cs.backgroundImage) || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent")) {
        node.classList.add("ts-flat");
        break;
      }
    }
    tick();
    setInterval(tick, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
