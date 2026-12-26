/* หน้าครู: "วันนี้ต้องทำอะไร" และ "เช็กก่อนส่งเกรด"
   อ่านข้อมูลอย่างเดียว ไม่แก้งานหรือคะแนนใด ๆ */
(function () {
  "use strict";

  var PENDING = ["missing", "absent"];   // ตรงกับ PENDING_STATUSES ใน script.js
  var FORMULA_COL = /^(รวมคะแนน|เกรด|รวมกลางภาค|รวมปลายภาค)$|เก็บเกรด\s*4/i;

  function $(id) { return document.getElementById(id); }
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn) {
    var b = h("button", cls, text);
    b.type = "button";
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  function token() { return sessionStorage.getItem("teacherToken") || ""; }
  function rooms() { return window.teacherRoomData || []; }
  function roomTitle(r) {
    var subject = window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject;
    return subject + " ห้อง " + (r.roomLabel || r.room);
  }
  function studentNo(st) {
    var v = st.number != null ? st.number : st.no != null ? st.no : st.studentNumber != null ? st.studentNumber : st["เลขที่"];
    return v == null ? "-" : String(v);
  }
  function todayBangkok() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function daysLate(iso, today) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return 0;
    return Math.round((Date.parse(today) - Date.parse(iso)) / 86400000);
  }
  function regularCols(scores) {
    return (scores.columns || []).filter(function (c) { return !FORMULA_COL.test(String(c.title || "").trim()); });
  }
  function scoreOf(st, col) {
    var v = (st.scores || {})[col.column];
    return v == null ? "" : String(v).trim();
  }

  // ---------- โหลดข้อมูลทุกห้อง (ทีละ 3 ห้อง) ----------
  function loadAllRooms(onProgress) {
    var list = rooms().slice().sort(window.compareRooms), out = new Array(list.length), next = 0, done = 0, t = token();
    function one(i) {
      var r = list[i], p = { p_token: t, p_subject: r.subject, p_room: String(r.room) };
      return Promise.all([
        supabaseRpc("dash_teacher_get_room_work", p),
        supabaseRpc("dash_teacher_get_room_scores", p),
        window.ScoreFull ? window.ScoreFull.load(r).catch(function () {}) : null
      ]).then(function (res) {
        if (!res[0] || !Array.isArray(res[0].assignments) || !Array.isArray(res[0].students) ||
            !res[1] || !Array.isArray(res[1].columns) || !Array.isArray(res[1].students)) {
          throw new Error((res[0] && res[0].message) || (res[1] && res[1].message) || "ข้อมูลไม่ครบ");
        }
        out[i] = { room: r, work: res[0], scores: res[1] };
      }).catch(function (e) {
        out[i] = { room: r, error: e.message || "โหลดไม่สำเร็จ" };
      }).then(function () {
        done++;
        if (onProgress) onProgress(done, list.length);
      });
    }
    function worker() {
      if (next >= list.length || token() !== t) return Promise.resolve();
      return one(next++).then(worker);
    }
    return Promise.all([worker(), worker(), worker()]).then(function () {
      if (token() !== t) throw new Error("ออกจากระบบแล้ว");
      return out;
    });
  }

  // ---------- กดแล้วเด้งไปหน้านั้น ----------
  function jump(room, view, itemId) {
    var roomBtn = Array.prototype.filter.call(document.querySelectorAll(".teacher-room-button"), function (b) {
      return b.dataset.subject === String(room.subject) && b.dataset.room === String(room.room);
    })[0];
    if (!roomBtn) { alert("ยังโหลดรายการห้องไม่เสร็จ ลองใหม่อีกครั้ง"); return; }
    // ล้างการ์ดของห้องก่อนหน้า จะได้รอการ์ดของห้องนี้จริง ๆ
    var cardsId = view === "jobs" ? "teacher-work-cards" : "teacher-score-cards";
    var old = $(cardsId);
    if (old) old.replaceChildren();
    roomBtn.click();
    var open = $(view === "jobs" ? "teacher-open-jobs" : "teacher-open-scores");
    if (open) open.click();
    if (itemId == null) return;
    var tries = 0;
    var timer = setInterval(function () {
      var sel = window.teacherSelectedRoom;
      if (++tries > 60 || !sel || String(sel.subject) !== String(room.subject) || String(sel.room) !== String(room.room)) {
        clearInterval(timer); return;
      }
      var box = $(cardsId);
      var card = box && Array.prototype.filter.call(box.querySelectorAll(".teacher-work-card"), function (c) {
        return c.dataset.orderId === String(itemId);
      })[0];
      if (!card) return;
      clearInterval(timer);
      (card.children[1] || card).click();
      setTimeout(function () {
        var fresh = $(cardsId);
        if (fresh) fresh.scrollIntoView({ block: "center" });
      }, 500);
    }, 200);
  }
  function itemId(x) { return String(x.id != null ? x.id : "col-" + x.column); }

  // ---------- หน้าตา ----------
  var css = [
    "#teacher-dashboard[data-page=room] .tt-card,#teacher-dashboard[data-page=exam] .tt-card,#teacher-dashboard[data-page=analytics] .tt-card{display:none!important}",
    ".tt-part{box-sizing:border-box;margin-top:.9rem;border:1.5px solid #e9e2fb;border-radius:1.1rem;background:#faf9fd;padding:.9rem 1rem}",
    ".tt-part h2{font-size:1rem!important}",
    ".tt-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem}",
    ".tt-head h2{margin:0;font-size:1.125rem;font-weight:700;color:#1f2937}",
    ".tt-sub{margin:.2rem 0 0;font-size:.8rem;color:#6b7280}",
    ".tt-btns{display:flex;gap:.5rem;flex-wrap:wrap}",
    ".tt-body{display:flex;flex-direction:column;gap:.6rem;margin-top:.9rem}",
    ".tt-body:empty{display:none}",
    ".tt-fold{border:1.5px solid #e9e2fb;border-radius:1rem;background:#fff;overflow:hidden}",
    ".tt-fold summary{display:flex;align-items:center;gap:.6rem;padding:.75rem 1rem;cursor:pointer;list-style:none;font-weight:600;color:#1f2937}",
    ".tt-fold summary::-webkit-details-marker{display:none}",
    ".tt-fold summary::after{content:'⌄';color:#6b7280;font-size:1.2rem;line-height:1;transition:transform .2s}",
    ".tt-fold[open] summary::after{transform:rotate(180deg)}",
    ".tt-fold summary .tt-name{flex:1;min-width:0}",
    ".tt-badge{flex:none;border-radius:999px;padding:.15rem .7rem;font-size:.75rem;font-weight:600}",
    ".tt-red{background:#fee2e2;color:#991b1b}.tt-amber{background:#fef3c7;color:#92400e}.tt-purple{background:#ede9fe;color:#4c1d95}.tt-green{background:#dcfce7;color:#166534}",
    ".tt-list{display:flex;flex-direction:column;gap:.4rem;padding:0 .75rem .75rem;max-height:24rem;overflow-y:auto}",
    ".tt-item{display:flex;align-items:center;gap:.6rem;width:100%;box-sizing:border-box;text-align:left;font:inherit;background:#faf9fd;border:1px solid #eee9fb;border-radius:.75rem;padding:.55rem .75rem;color:#1f2937}",
    "button.tt-item{cursor:pointer}button.tt-item:hover{border-color:#a78bfa;background:#f5f3ff}",
    ".tt-item-main{flex:1;min-width:0;overflow-wrap:anywhere}",
    ".tt-item-main b{display:block;font-size:.88rem;font-weight:600}",
    ".tt-item-main span{display:block;font-size:.76rem;color:#6b7280}",
    ".tt-go{flex:none;color:#7c3aed;font-size:.8rem;font-weight:600}",
    ".tt-ok{margin:0;padding:.7rem 1rem;border-radius:.9rem;background:#f0fdf4;color:#166534;font-size:.88rem}",
    ".tt-err{margin:0;padding:.7rem 1rem;border-radius:.9rem;background:#fef2f2;color:#991b1b;font-size:.84rem}",
    ".tt-note{margin:0;font-size:.76rem;line-height:1.6;color:#6b7280}",
    ".tt-issues{display:flex;flex-direction:column;gap:.25rem;margin-top:.25rem}",
    ".tt-issues span{display:block;font-size:.78rem}",
    ".tt-issues .r{color:#991b1b}.tt-issues .a{color:#92400e}.tt-issues .g{color:#4b5563}",
    ".tt-max{display:grid;grid-template-columns:1fr 5.5rem;gap:.4rem .6rem;align-items:center;font-size:.8rem;padding:.4rem .2rem}",
    ".tt-max input{box-sizing:border-box;width:100%;padding:.35rem .5rem;border:1px solid #ddd6fe;border-radius:.5rem;font:inherit;text-align:center}"
  ].join("\n");

  function fold(title, badgeText, badgeCls) {
    var d = h("details", "tt-fold");
    var s = h("summary");
    s.appendChild(h("span", "tt-name", title));
    s.appendChild(h("span", "tt-badge " + badgeCls, badgeText));
    d.appendChild(s);
    d.list = d.appendChild(h("div", "tt-list"));
    return d;
  }
  function jumpItem(title, detail, fn) {
    var b = btn("", "tt-item", fn);
    var m = h("span", "tt-item-main");
    m.appendChild(h("b", "", title));
    m.appendChild(h("span", "", detail));
    b.appendChild(m);
    b.appendChild(h("span", "tt-go", "ไปที่หน้านี้ ›"));
    return b;
  }

  // ---------- 1) วันนี้ต้องทำอะไร ----------
  var today = { body: null, sub: null, loading: false, loadedAt: 0 };

  function loadToday() {
    if (today.loading || !token() || !rooms().length) return;
    today.loading = true;
    var t = token();
    if (!today.loadedAt) today.sub.textContent = "กำลังเช็กทุกห้อง...";
    loadAllRooms().then(function (data) {
      if (token() !== t) return;
      renderToday(data);
    }).catch(function (e) {
      today.sub.textContent = "โหลดไม่สำเร็จ: " + (e.message || "");
    }).then(function () {
      today.loading = false;
      today.loadedAt = Date.now();
    });
  }

  function renderToday(data) {
    var date = todayBangkok(), overdue = [], unfilled = [], failed = [];
    data.forEach(function (d) {
      if (d.error) { failed.push(roomTitle(d.room)); return; }
      d.work.assignments.forEach(function (a) {
        var late = daysLate(a.dueDate, date);
        if (late <= 0) return;
        var n = d.work.students.filter(function (st) {
          return PENDING.indexOf((st.statuses || [])[a.column - 5] || "missing") !== -1;
        }).length;
        if (n) overdue.push({ room: d.room, a: a, n: n, late: late });
      });
      regularCols(d.scores).forEach(function (c) {
        var n = d.scores.students.filter(function (st) { return scoreOf(st, c) === ""; }).length;
        if (n) unfilled.push({ room: d.room, c: c, n: n, all: n === d.scores.students.length });
      });
    });
    overdue.sort(function (x, y) { return y.late - x.late; });

    var open = {};
    today.body.querySelectorAll("details[data-k]").forEach(function (d) { open[d.dataset.k] = d.open; });
    today.body.replaceChildren();
    if (failed.length) today.body.appendChild(h("p", "tt-err", "โหลดไม่ได้ " + failed.length + " ห้อง (ยังไม่ได้เช็ก): " + failed.join(", ") + " — ลองกดรีเฟรช"));

    function section(key, title, count, unit, cls) {
      var f = fold(title, count + " " + unit, count ? cls : "tt-green");
      f.dataset.k = key;
      f.open = !!open[key];
      today.body.appendChild(f);
      if (!count) f.list.appendChild(h("p", "tt-note", "ไม่มี"));
      return f;
    }
    var f1 = section("overdue", "งานเลยกำหนด", overdue.length, "งาน", "tt-red");
    overdue.forEach(function (x) {
      f1.list.appendChild(jumpItem(x.a.title, roomTitle(x.room) + " · ยังไม่ส่ง " + x.n + " คน · เลยมา " + x.late + " วัน",
        function () { jump(x.room, "jobs", itemId(x.a)); }));
    });
    var f2 = section("scores", "คะแนนยังกรอกไม่ครบ", unfilled.length, "ช่อง", "tt-amber");
    unfilled.forEach(function (x) {
      f2.list.appendChild(jumpItem(x.c.title, roomTitle(x.room) + " · " + (x.all ? "ยังไม่ได้กรอกเลย" : "ว่าง " + x.n + " คน"),
        function () { jump(x.room, "scores", itemId(x.c)); }));
    });
    today.sub.textContent = "อัปเดต " + new Date().toLocaleTimeString("th-TH", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit" }) + " น.";
  }

  // ---------- 2) เช็กก่อนส่งเกรด ----------
  var check = { body: null, data: null, running: false, run: null, csv: null };

  function guessMax(title) {
    var s = String(title || "");
    var m = s.match(/(\d+(?:\.\d+)?)\s*คะแนน/) || s.match(/คะแนน\s*(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]);
    m = s.match(/(?:^|\s)(\d+)\s*$/);
    if (m && !/ที่\s*\d+\s*$/.test(s) && Number(m[1]) <= 100) return Number(m[1]);
    return null;
  }
  function maxKey(room, col) { return "teacherScoreMax:" + room.subject + ":" + room.room + ":" + itemId(col); }
  function maxOf(room, col) {
    var set = window.ScoreFull && window.ScoreFull.get(room, col.title);
    if (set) return set;
    var v = null;
    try { v = localStorage.getItem(maxKey(room, col)); } catch (e) {}
    if (v !== null && v !== "" && Number(v) >= 0) return Number(v);
    return guessMax(col.title);
  }

  var LOW_PERCENT = 10;   // เตือนเมื่อคะแนนไม่เกินกี่ % ของคะแนนเต็ม

  // หาคะแนนที่น่าจะกรอกผิด (ช่องว่างและงานค้างดูที่ "ติดตามงานและคะแนนที่เลยกำหนด")
  function inspectRoom(d) {
    var found = [], unknown = [];
    var students = d.scores.students.slice().sort(function (a, b) { return studentNo(a).localeCompare(studentNo(b), "th", { numeric: true }); });
    var cols = regularCols(d.scores);
    cols.forEach(function (c) {
      if (maxOf(d.room, c) === null && students.some(function (st) { return scoreOf(st, c) !== ""; })) unknown.push(c.title);
    });
    students.forEach(function (st) {
      cols.forEach(function (c) {
        var v = scoreOf(st, c), max = maxOf(d.room, c), kind = null, why = "";
        if (v === "") return;
        if (!/^-?\d+(\.\d+)?$/.test(v)) { kind = "bad"; why = "กรอกว่า “" + v + "” (ไม่ใช่ตัวเลข)"; }
        else if (Number(v) < 0) { kind = "bad"; why = "กรอก " + v + " (ติดลบ)"; }
        else if (max !== null && Number(v) > max) { kind = "over"; why = "กรอก " + v + " จากเต็ม " + max + ""; }
        else if (max !== null && max > 0 && Number(v) * 100 <= max * LOW_PERCENT) { kind = "low"; why = "กรอก " + v + " จากเต็ม " + max + ""; }
        if (kind) found.push({ no: studentNo(st), name: st.name || st.id, col: c, kind: kind, why: why });
      });
    });
    return { found: found, unknown: unknown };
  }

  function renderCheck() {
    var body = check.body, open = {};
    body.querySelectorAll("details[data-k]").forEach(function (d) { open[d.dataset.k] = d.open; });
    body.replaceChildren();
    var total = { over: 0, low: 0, bad: 0 }, unknownCount = 0, failed = 0, rows = [], roomFolds = [];
    var kinds = { over: ["เกินเต็ม", "tt-red"], low: ["ต่ำมาก", "tt-amber"], bad: ["ผิดรูปแบบ", "tt-red"] };

    check.data.forEach(function (d) {
      var key = d.room.subject + "|" + d.room.room;
      if (d.error) {
        failed++;
        roomFolds.push(h("p", "tt-err", roomTitle(d.room) + ": โหลดไม่ได้ ห้องนี้ยังไม่ได้เช็ก (" + d.error + ")"));
        return;
      }
      var res = inspectRoom(d);
      unknownCount += res.unknown.length;
      var badge = res.found.length ? "ต้องดู " + res.found.length + " รายการ" : res.unknown.length ? "ยังเช็กไม่ครบ" : "เรียบร้อย";
      var f = fold(roomTitle(d.room), badge, res.found.length || res.unknown.length ? "tt-amber" : "tt-green");
      f.dataset.k = key;
      f.open = !!open[key];
      if (res.unknown.length) f.list.appendChild(h("p", "tt-err", "ยังไม่ทราบคะแนนเต็ม: " + res.unknown.join(", ") + " (ใส่ด้านล่างเพื่อเช็กเกิน/ต่ำ)"));
      res.found.forEach(function (x) {
        total[x.kind]++;
        var item = jumpItem("เลขที่ " + x.no + "  " + x.name, x.col.title + " · " + x.why, function () { jump(d.room, "scores", itemId(x.col)); });
        item.insertBefore(h("span", "tt-badge " + kinds[x.kind][1], kinds[x.kind][0]), item.lastChild);
        item.lastChild.textContent = "แก้ ›";
        f.list.appendChild(item);
        rows.push([roomTitle(d.room), x.no, x.name, x.col.title, scoreValue(d, x), maxOf(d.room, x.col), kinds[x.kind][0]]);
      });
      var tools = h("div", "tt-btns");
      tools.appendChild(btn("ไปหน้าคะแนน", "teacher-tool-button", function () { jump(d.room, "scores"); }));
      f.list.appendChild(tools);
      var cols = regularCols(d.scores);
      if (cols.length) {
        var mx = h("details");
        mx.dataset.k = key + "|max";
        mx.open = !!open[key + "|max"];
        mx.appendChild(h("summary", "tt-note", "คะแนนเต็มที่ใช้เช็ก (แก้ได้)"));
        var grid = h("div", "tt-max");
        cols.forEach(function (c) {
          grid.appendChild(h("label", "", c.title));
          var i = h("input");
          i.type = "number"; i.min = "0"; i.step = "any"; i.inputMode = "decimal";
          i.placeholder = "ไม่ทราบ";
          i.setAttribute("aria-label", "คะแนนเต็มของ " + c.title);
          var cur = maxOf(d.room, c);
          i.value = cur === null ? "" : cur;
          i.addEventListener("change", function () {
            try {
              if (i.value === "") localStorage.removeItem(maxKey(d.room, c));
              else localStorage.setItem(maxKey(d.room, c), i.value);
            } catch (e) {}
            // ถ้าช่องนี้มีคะแนนเต็มบนการ์ดคะแนนอยู่แล้ว ให้แก้ค่านั้นด้วย
            if (window.ScoreFull && window.ScoreFull.get(d.room, c.title)) {
              Promise.resolve(window.ScoreFull.set(d.room, c.title, Number(i.value) || null))
                .catch(function () { alert("บันทึกคะแนนเต็มไม่สำเร็จ ลองใหม่อีกครั้ง"); })
                .then(renderCheck);
            } else renderCheck();
          });
          grid.appendChild(i);
        });
        mx.appendChild(grid);
        f.list.appendChild(mx);
      }
      roomFolds.push(f);
    });

    var sum = h("div", "tt-btns");
    [["เกินคะแนนเต็ม", total.over, "tt-red"], ["ต่ำมาก", total.low, "tt-amber"], ["ผิดรูปแบบ", total.bad, "tt-red"]].forEach(function (x) {
      sum.appendChild(h("span", "tt-badge " + (x[1] ? x[2] : "tt-green"), x[0] + " " + x[1] + " รายการ"));
    });
    body.appendChild(sum);
    if (failed) body.appendChild(h("p", "tt-err", "ยังเช็กไม่ครบ มี " + failed + " ห้องโหลดไม่ได้ กดเช็กใหม่อีกครั้งก่อนส่งเกรด"));
    else if (!rows.length && !unknownCount) body.appendChild(h("p", "tt-ok", "เช็กครบทุกห้องแล้ว ไม่พบคะแนนผิดปกติ"));
    body.appendChild(h("p", "tt-note", "ต่ำมาก = ได้ไม่เกิน " + LOW_PERCENT + "% ของคะแนนเต็ม (เช่น เต็ม 10 ได้ 1 หรือน้อยกว่า) · คะแนนเต็มใช้ค่าจากการ์ดคะแนน ถ้าไม่มีจะอ่านจากชื่อช่อง"));
    roomFolds.forEach(function (n) { body.appendChild(n); });
    check.rows = rows;
    check.csv.classList.toggle("hidden", !rows.length);
  }
  function scoreValue(d, x) {
    var st = d.scores.students.filter(function (s) { return studentNo(s) === x.no && (s.name || s.id) === x.name; })[0];
    return st ? scoreOf(st, x.col) : "";
  }

  function runCheck() {
    if (check.running) return;
    if (!rooms().length) { alert("ยังโหลดรายการห้องไม่เสร็จ รอสักครู่แล้วลองใหม่"); return; }
    check.running = true;
    check.run.disabled = true;
    check.csv.classList.add("hidden");
    var t = token();
    check.body.replaceChildren();
    var prog = check.body.appendChild(h("p", "tt-note", "กำลังเช็ก..."));
    loadAllRooms(function (done, all) { prog.textContent = "กำลังเช็ก " + done + "/" + all + " ห้อง..."; }).then(function (data) {
      if (token() !== t) return;
      check.data = data;
      renderCheck();
    }).catch(function (e) {
      check.body.replaceChildren(h("p", "tt-err", "เช็กไม่สำเร็จ: " + (e.message || "")));
    }).then(function () {
      check.running = false;
      check.run.disabled = false;
      check.run.textContent = "เช็กใหม่";
    });
  }

  function downloadCsv() {
    function cell(v) {
      var s = String(v == null ? "" : v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var lines = [["ห้อง", "เลขที่", "ชื่อ-นามสกุล", "ช่องคะแนน", "คะแนนที่กรอก", "คะแนนเต็ม", "ปัญหา"]].concat(check.rows || [])
      .map(function (r) { return r.map(cell).join(","); });
    var url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    var a = h("a");
    a.href = url;
    a.download = "เช็กคะแนนก่อนส่งเกรด_" + todayBangkok() + ".csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ---------- ประกอบเข้าหน้าครู ----------
  function makeCard(id, title, subtitle, cls) {
    var c = h("section", cls || "teacher-card tt-card");
    c.id = id;
    var head = h("div", "tt-head"), left = h("div");
    left.appendChild(h("h2", "", title));
    c.sub = left.appendChild(h("p", "tt-sub", subtitle));
    head.appendChild(left);
    c.btns = head.appendChild(h("div", "tt-btns"));
    c.appendChild(head);
    c.body = c.appendChild(h("div", "tt-body"));
    return c;
  }

  var review = $("teacher-review-card"), roomList = $("teacher-room-selection");
  if (!review || !roomList) return;
  var style = h("style");
  style.textContent = css;
  document.head.appendChild(style);

  roomList.parentNode.insertBefore(review, roomList.nextSibling); // ลำดับเดียวกับปุ่มเมนู
  var viewLog = $("teacher-viewlog-card");
  if (viewLog) review.parentNode.insertBefore(viewLog, review.nextSibling); // ประวัติการเข้าดูอยู่ท้ายสุด
  var tc = makeCard("teacher-today-card", "ติดตามงานและคะแนนที่เลยกำหนด", "", "tt-part");
  tc.btns.appendChild(btn("รีเฟรช", "teacher-tool-button", loadToday));
  today.body = tc.body;
  today.sub = tc.sub;
  review.appendChild(tc);

  var cc = makeCard("teacher-precheck-card", "เช็กคะแนนก่อนส่งเกรด", "ไล่ทุกห้องหาคะแนนที่น่าจะกรอกผิด: เกินคะแนนเต็ม หรือต่ำผิดปกติ", "tt-part");
  check.run = cc.btns.appendChild(btn("เช็กทุกห้อง", "teacher-tool-button is-primary", runCheck));
  check.csv = cc.btns.appendChild(btn("ดาวน์โหลด Excel (.csv)", "teacher-tool-button hidden", downloadCsv));
  check.body = cc.body;
  review.appendChild(cc);

  // โหลดเมื่อเข้าหน้าหลักของครู: ครั้งแรก, ทุกครั้งที่กลับออกมาจากห้อง และทุก 3 นาที
  var wasAway = false, lastToken = "";
  setInterval(function () {
    var dash = $("teacher-dashboard"), t = token();
    if (t !== lastToken) {
      lastToken = t;
      today.loadedAt = 0;
      today.body.replaceChildren();
      today.sub.textContent = "";
      check.data = null; check.rows = [];
      check.body.replaceChildren();
      check.csv.classList.add("hidden");
    }
    if (!t || !dash || dash.classList.contains("hidden") || document.hidden) return;
    var page = dash.dataset.page || "home";
    if (page !== "home") { wasAway = true; return; }
    if (!rooms().length || tc.offsetParent === null) return;
    var age = Date.now() - today.loadedAt;
    if (!today.loadedAt || (wasAway && age > 3000) || age > 180000) {
      wasAway = false;
      loadToday();
    }
  }, 800);
})();
