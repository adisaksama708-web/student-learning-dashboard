/* exam-split.js v2 — แบ่งคะแนนกลางภาค/ปลายภาค ในหน้าจัดการคะแนนของครู
 *
 * ทำงานแยกจาก script.js (script.js เรียกแค่ 2 จุด):
 *   ExamSplit.attach({ room, regularCols, students, controlPanel, head, body })  หลังสร้างตารางเสร็จ
 *   ExamSplit.refresh()                                                          ทุกครั้งที่คำนวณคะแนนใหม่
 *
 * วิธีคำนวณ (ต่อกลางภาค/ปลายภาค):
 *   1) ครูใส่คะแนนเต็มของส่วนนั้น เช่น กลางภาค 45
 *   2) ติ๊กงานที่นับ และใส่คะแนนเต็มของแต่ละงาน เช่น สอบกลางภาค เต็ม 20
 *   3) นักเรียนได้ = (คะแนนที่ได้รวม ÷ คะแนนเต็มของงานที่เลือกรวม) × คะแนนเต็มส่วนนั้น ปัดเป็นจำนวนเต็ม
 *   4) ถ้าตั้งตัวชี้วัด ระบบกระจายคะแนนที่ได้ไปตามคะแนนของแต่ละตัวชี้วัด (จำนวนเต็ม ผลรวมตรงกับคะแนนที่ได้)
 * ค่าที่ตั้งเก็บในเบราว์เซอร์ (localStorage) ต่อห้อง
 */
(function () {
  "use strict";

  var PARTS = [
    { key: "mid", label: "กลางภาค", cls: "es-mid" },
    { key: "final", label: "ปลายภาค", cls: "es-final" }
  ];
  var ctx = null;
  var cfg = null;
  var pills = [];
  var ui = {};
  var popupUpdate = null;

  // ---------------------------------------------------------------- ค่าตั้ง
  function key(room) { return "teacherExamSplit2:" + room.subject + ":" + room.room; }

  function posInt(v) {
    if (v === "" || v == null) return null;
    var n = Math.floor(Number(v));
    return isFinite(n) && n > 0 ? n : null;
  }

  function emptyPart() { return { full: null, ids: [], pts: {}, ind: [] }; }

  function load(room, regularCols) {
    var saved = null, old = null;
    try { saved = JSON.parse(localStorage.getItem(key(room)) || "null"); } catch (e) {}
    try { old = JSON.parse(localStorage.getItem("teacherExamSplit:" + room.subject + ":" + room.room) || "null"); } catch (e) {}
    var valid = {};
    regularCols.forEach(function (c) { valid[String(c.id)] = true; });
    var out = {};
    PARTS.forEach(function (p) {
      var s = (saved && saved[p.key]) || null;
      var part = emptyPart();
      if (s) {
        part.full = posInt(s.full);
        part.ids = (Array.isArray(s.ids) ? s.ids.map(String) : []).filter(function (id) { return valid[id]; });
        Object.keys(s.pts || {}).forEach(function (id) {
          if (valid[id] && posInt(s.pts[id])) part.pts[id] = posInt(s.pts[id]);
        });
        part.ind = (Array.isArray(s.ind) ? s.ind : []).map(function (x) {
          return { name: String((x && x.name) || ""), pts: posInt(x && x.pts) || 1 };
        });
      } else if (old && old[p.key]) { // นำค่าจากเวอร์ชันแรกมาใช้
        part.full = posInt(old[p.key].points);
        part.ids = (Array.isArray(old[p.key].ids) ? old[p.key].ids.map(String) : []).filter(function (id) { return valid[id]; });
      }
      out[p.key] = part;
    });
    return out;
  }

  function save() {
    try { localStorage.setItem(key(ctx.room), JSON.stringify(cfg)); } catch (e) {}
  }

  // ---------------------------------------------------------------- คำนวณ
  // กระจาย total เป็นจำนวนเต็มตามสัดส่วน pts (วิธีเศษมากสุด) ผลรวมเท่ากับ total เสมอ
  function allocate(total, pts) {
    var sum = pts.reduce(function (a, b) { return a + b; }, 0);
    if (!sum) return null;
    var raw = pts.map(function (p) { return total * p / sum; });
    var base = raw.map(Math.floor);
    var left = total - base.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (r, i) { return { i: i, f: r - Math.floor(r) }; })
      .sort(function (a, b) { return b.f - a.f || a.i - b.i; })
      .slice(0, Math.max(0, left))
      .forEach(function (o) { base[o.i]++; });
    return base;
  }

  function calc(student, pk) {
    var c = cfg[pk], raw = 0, pt = 0, n = 0, missing = false;
    ctx.regularCols.forEach(function (col) {
      var id = String(col.id);
      if (c.ids.indexOf(id) === -1) return;
      n++;
      var v = (student.scores || {})[col.column];
      var s = v == null ? "" : String(v).trim();
      if (/^-?\d+(\.\d+)?$/.test(s)) raw += Number(s);
      if (c.pts[id]) pt += c.pts[id]; else missing = true;
    });
    if (!(n > 0 && !missing && pt > 0 && c.full)) {
      return { ready: false, total: Math.round(raw * 100) / 100, raw: raw, ind: null };
    }
    var total = Math.round(raw / pt * c.full);
    var indPts = c.ind.map(function (x) { return x.pts; });
    return { ready: true, total: total, raw: raw, pt: pt, ind: c.ind.length ? allocate(total, indPts) : null };
  }

  function indSum(pk) {
    return cfg[pk].ind.reduce(function (a, x) { return a + x.pts; }, 0);
  }

  // ---------------------------------------------------------------- UI พื้นฐาน
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ช่องกรอกจำนวนเต็ม (ไม่รับทศนิยม)
  function intInput(value, onChange, cls) {
    var i = el("input", cls || "es-num");
    i.type = "number"; i.min = "1"; i.step = "1"; i.inputMode = "numeric";
    if (value) i.value = value;
    i.addEventListener("keydown", function (e) {
      if (e.key === "." || e.key === "," || e.key === "e" || e.key === "E" || e.key === "-" || e.key === "+") e.preventDefault();
    });
    i.addEventListener("input", function () {
      var n = posInt(i.value);
      if (i.value !== "" && String(n) !== i.value) i.value = n ? String(n) : "";
      onChange(n);
    });
    return i;
  }

  function injectStyle() {
    if (document.getElementById("es-style")) return;
    var st = document.createElement("style");
    st.id = "es-style";
    st.textContent =
      ".es-wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(21rem,1fr));gap:1rem;margin-bottom:1rem}" +
      ".es-card{border:2px solid var(--es-bd);background:var(--es-bg);border-radius:1.1rem;padding:1.1rem 1.25rem;color:#1f2937}" +
      ".es-mid{--es-bg:#f0f9ff;--es-bd:#bae6fd;--es-fg:#0c4a6e;--es-soft:#e0f2fe}" +
      ".es-final{--es-bg:#fdf2f8;--es-bd:#fbcfe8;--es-fg:#831843;--es-soft:#fce7f3}" +
      ".es-head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding-bottom:.7rem;border-bottom:1.5px solid rgba(0,0,0,.08);margin-bottom:.9rem}" +
      ".es-title{margin:0;font-size:1.3rem;font-weight:800;color:var(--es-fg)}" +
      ".es-badge{background:var(--es-soft);color:var(--es-fg);border-radius:999px;padding:.3rem .8rem;font-size:.8rem;font-weight:600;white-space:nowrap}" +
      ".es-row{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:.55rem 0}" +
      ".es-label{font-size:1rem;font-weight:600}" +
      ".es-sub{font-size:.9rem;font-weight:700;margin:.9rem 0 .5rem}" +
      ".es-unit{color:#6b7280;font-size:.95rem}" +
      ".es-num{width:6rem;padding:.45rem .65rem;border:1.5px solid #d1d5db;border-radius:.75rem;background:#fff;font-size:1.05rem;font-weight:600;color:#111827}" +
      ".es-num:focus{outline:2px solid var(--es-fg);outline-offset:1px}" +
      ".es-chips{display:flex;flex-wrap:wrap;gap:.55rem}" +
      ".es-chip{display:inline-flex;align-items:center;gap:.6rem;background:#fff;border:1.5px solid #e5e7eb;border-radius:.85rem;padding:.45rem .8rem;font-size:.95rem;transition:border-color .12s,box-shadow .12s}" +
      ".es-chip.on{border-color:var(--es-fg);box-shadow:0 0 0 3px var(--es-soft)}" +
      ".es-chip label{display:inline-flex;align-items:center;gap:.5rem;cursor:pointer}" +
      ".es-chip input[type=checkbox]{width:1.15rem;height:1.15rem;accent-color:var(--es-fg)}" +
      ".es-pts{display:inline-flex;align-items:center;gap:.35rem;padding-left:.6rem;border-left:1.5px solid #e5e7eb;font-size:.85rem;color:#6b7280}" +
      ".es-pts .es-num{width:4rem;padding:.2rem .4rem;font-size:.9rem;border-radius:.5rem}" +
      ".es-status{margin:.8rem 0 0;font-size:.82rem;color:#4b5563}" +
      ".es-status.warn{color:#b45309}.es-status.ok{color:#047857}" +
      ".es-btn{border:1.5px solid var(--es-fg,#6d28d9);color:var(--es-fg,#6d28d9);background:#fff;border-radius:999px;padding:.4rem 1rem;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}" +
      ".es-btn:hover{background:var(--es-soft,#f5f3ff)}" +
      ".es-btn.solid{background:var(--es-fg,#6d28d9);color:#fff}" +
      ".es-btn.danger{border-color:#fca5a5;color:#b91c1c;padding:.25rem .65rem}" +
      ".es-overlay{position:fixed;inset:0;z-index:9999;background:rgba(17,24,39,.55);display:flex;align-items:center;justify-content:center;padding:1rem}" +
      ".es-modal{background:#fff;border-radius:1.2rem;width:min(52rem,100%);max-height:92vh;overflow:auto;padding:1.25rem 1.4rem;box-shadow:0 20px 50px rgba(0,0,0,.3)}" +
      ".es-modal h3{margin:0 0 .2rem;font-size:1.2rem;font-weight:800;color:var(--es-fg)}" +
      ".es-ind-row{display:flex;align-items:center;gap:.5rem;margin:.4rem 0}" +
      ".es-ind-row .es-name{flex:1;min-width:8rem;padding:.4rem .65rem;border:1.5px solid #d1d5db;border-radius:.7rem;font:inherit}" +
      ".es-sum{display:inline-block;margin:.5rem 0;padding:.3rem .8rem;border-radius:999px;font-weight:700;font-size:.9rem}" +
      ".es-sum.ok{background:#d1fae5;color:#065f46}.es-sum.bad{background:#fef3c7;color:#92400e}" +
      ".es-prev{max-height:38vh;overflow:auto;margin-top:.6rem;border:1px solid #e5e7eb;border-radius:.7rem}" +
      ".es-prev table{border-collapse:collapse;width:100%;font-size:.85rem}" +
      ".es-prev th,.es-prev td{border-bottom:1px solid #f1f5f9;padding:.35rem .55rem;text-align:center;white-space:nowrap}" +
      ".es-prev th{position:sticky;top:0;background:var(--es-soft);color:var(--es-fg)}" +
      ".es-prev td.l{text-align:left}" +
      ".es-foot{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.5rem;margin-top:1rem}";
    document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- การ์ดกลางภาค/ปลายภาค
  function buildCard(p) {
    var c = cfg[p.key];
    var card = el("div", "es-card " + p.cls);

    var head = el("div", "es-head");
    head.appendChild(el("h4", "es-title", p.label));
    var badge = el("span", "es-badge");
    head.appendChild(badge);
    card.appendChild(head);

    var row = el("div", "es-row");
    row.appendChild(el("span", "es-label", "ใส่คะแนนเต็ม" + p.label));
    row.appendChild(intInput(c.full, function (n) { c.full = n; save(); refresh(); }));
    row.appendChild(el("span", "es-unit", "คะแนน"));
    card.appendChild(row);

    card.appendChild(el("div", "es-sub", "เลือกช่องคะแนน แล้วใส่คะแนนเต็มของงานนั้น:"));
    var chips = el("div", "es-chips");
    ctx.regularCols.forEach(function (col) {
      var id = String(col.id);
      var on = c.ids.indexOf(id) !== -1;
      var chip = el("div", "es-chip" + (on ? " on" : ""));
      var lbl = document.createElement("label");
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = on;
      cb.addEventListener("change", function () {
        c.ids = c.ids.filter(function (x) { return x !== id; });
        if (cb.checked) {
          c.ids.push(id);
          PARTS.forEach(function (o) { // งานหนึ่งอยู่ได้ส่วนเดียว
            if (o.key !== p.key) cfg[o.key].ids = cfg[o.key].ids.filter(function (x) { return x !== id; });
          });
        }
        save(); render(); refresh();
      });
      lbl.append(cb, document.createTextNode(col.title));
      chip.appendChild(lbl);
      if (on) {
        var pw = el("span", "es-pts");
        pw.appendChild(el("span", null, "เต็ม"));
        pw.appendChild(intInput(c.pts[id], function (n) {
          if (n) c.pts[id] = n; else delete c.pts[id];
          save(); refresh();
        }));
        pw.appendChild(el("span", null, "คะแนน"));
        chip.appendChild(pw);
      }
      chips.appendChild(chip);
    });
    card.appendChild(chips);

    card.appendChild(el("div", "es-sub", "ตัวชี้วัด"));
    var indRow = el("div", "es-row");
    var indBtn = el("button", "es-btn");
    indBtn.type = "button";
    indBtn.addEventListener("click", function () { openIndicators(p); });
    indRow.appendChild(indBtn);
    card.appendChild(indRow);

    var status = el("p", "es-status");
    card.appendChild(status);
    ui[p.key] = { badge: badge, status: status, indBtn: indBtn };
    return card;
  }

  function refreshCards() {
    PARTS.forEach(function (p) {
      var u = ui[p.key];
      if (!u) return;
      var c = cfg[p.key];
      var n = c.ids.length;
      var pt = 0, missing = false;
      c.ids.forEach(function (id) { if (c.pts[id]) pt += c.pts[id]; else missing = true; });
      u.badge.textContent = "เลือกแล้ว " + n + " ช่อง";
      var isum = indSum(p.key);
      u.indBtn.textContent = c.ind.length
        ? "📋 ตัวชี้วัด " + c.ind.length + " ข้อ · รวม " + isum + (c.full ? "/" + c.full : "")
        : "📋 แบ่งตามตัวชี้วัด";
      var msg, cls = "es-status";
      if (!c.full) { msg = "ใส่คะแนนเต็ม" + p.label + "ก่อน"; cls += " warn"; }
      else if (!n) { msg = "ติ๊กช่องคะแนนที่นับเป็น" + p.label; }
      else if (missing) { msg = "ใส่คะแนนเต็มของงานที่เลือกให้ครบ ตอนนี้แสดงเป็นคะแนนดิบรวม"; cls += " warn"; }
      else {
        msg = "✓ งานที่เลือกเต็มรวม " + pt + " คะแนน → แปลงเป็นเต็ม " + c.full + " คะแนน (ปัดเป็นจำนวนเต็ม)";
        cls += " ok";
        if (c.ind.length && isum !== c.full) { msg += " · ตัวชี้วัดรวม " + isum + " ยังไม่เท่ากับ " + c.full; cls = "es-status warn"; }
      }
      u.status.className = cls;
      u.status.textContent = msg;
    });
  }

  // ---------------------------------------------------------------- ป๊อปอัปตัวชี้วัด
  function openIndicators(p) {
    var c = cfg[p.key];
    closePopup();
    var overlay = el("div", "es-overlay " + p.cls);
    overlay.id = "es-popup";
    var modal = el("div", "es-modal");
    overlay.appendChild(modal);

    modal.appendChild(el("h3", null, "ตัวชี้วัด — " + p.label + (c.full ? " (เต็ม " + c.full + " คะแนน)" : "")));
    modal.appendChild(el("p", "es-unit", "กำหนดคะแนนของแต่ละตัวชี้วัดให้รวมเท่าคะแนนเต็ม ระบบจะกระจายคะแนนที่นักเรียนได้จริงไปตามสัดส่วนของแต่ละตัวชี้วัด (เป็นจำนวนเต็มทั้งหมด)"));

    // แบ่งเท่า ๆ กัน
    var quick = el("div", "es-row");
    quick.appendChild(el("span", "es-label", "แบ่งอัตโนมัติ จำนวนตัวชี้วัด"));
    var cnt = intInput(c.ind.length || null, function () {});
    quick.appendChild(cnt);
    var eq = el("button", "es-btn", "แบ่งเท่า ๆ กัน");
    eq.type = "button";
    eq.addEventListener("click", function () {
      var n = posInt(cnt.value);
      if (!c.full) { alert("ใส่คะแนนเต็ม" + p.label + "ก่อน"); return; }
      if (!n || n > c.full) { alert("จำนวนตัวชี้วัดต้องอยู่ระหว่าง 1 ถึง " + c.full); return; }
      var each = Math.floor(c.full / n), extra = c.full - each * n;
      c.ind = [];
      for (var i = 0; i < n; i++) c.ind.push({ name: "ตัวชี้วัดที่ " + (i + 1), pts: each + (i < extra ? 1 : 0) });
      save(); buildRows(); update();
    });
    quick.appendChild(eq);
    modal.appendChild(quick);

    var rowsBox = el("div");
    modal.appendChild(rowsBox);
    var add = el("button", "es-btn", "+ เพิ่มตัวชี้วัด");
    add.type = "button";
    add.addEventListener("click", function () {
      c.ind.push({ name: "ตัวชี้วัดที่ " + (c.ind.length + 1), pts: 1 });
      save(); buildRows(); update();
    });
    modal.appendChild(add);

    var sum = el("div");
    modal.appendChild(sum);
    var prev = el("div", "es-prev");
    modal.appendChild(prev);

    var foot = el("div", "es-foot");
    var dl = el("button", "es-btn", "ดาวน์โหลดตารางนี้");
    dl.type = "button";
    dl.addEventListener("click", function () { download(p); });
    var close = el("button", "es-btn solid", "ปิด");
    close.type = "button";
    close.addEventListener("click", closePopup);
    foot.append(dl, close);
    modal.appendChild(foot);

    function buildRows() {
      rowsBox.replaceChildren();
      c.ind.forEach(function (x, i) {
        var r = el("div", "es-ind-row");
        var name = el("input", "es-name");
        name.type = "text"; name.value = x.name; name.placeholder = "ชื่อตัวชี้วัด";
        name.addEventListener("input", function () { x.name = name.value; save(); update(); });
        r.appendChild(name);
        r.appendChild(intInput(x.pts, function (n) { x.pts = n || 1; save(); update(); }));
        r.appendChild(el("span", "es-unit", "คะแนน"));
        var del = el("button", "es-btn danger", "ลบ");
        del.type = "button";
        del.addEventListener("click", function () { c.ind.splice(i, 1); save(); buildRows(); update(); });
        r.appendChild(del);
        rowsBox.appendChild(r);
      });
    }

    // อัปเดตสรุปและตารางตัวอย่างในป๊อปอัป (ไม่เรียก popupUpdate ซ้ำเพื่อกันวนลูป)
    function update() {
      var s = indSum(p.key);
      var okSum = c.full && s === c.full && c.ind.length;
      sum.replaceChildren();
      sum.appendChild(el("span", "es-sum " + (okSum ? "ok" : "bad"),
        c.ind.length
          ? "รวม " + s + (c.full ? " / " + c.full : "") + " คะแนน" + (okSum ? " ✓ ครบ" : (c.full ? (s < c.full ? " · ขาดอีก " + (c.full - s) : " · เกิน " + (s - c.full)) : ""))
          : "ยังไม่มีตัวชี้วัด"));

      prev.replaceChildren();
      refreshTable();
      refreshCards();
      if (!c.ind.length) return;
      var first = ctx.students[0] ? calc(ctx.students[0], p.key) : null;
      if (!first || !first.ready) {
        prev.appendChild(el("p", "es-status warn", "ยังคำนวณรายคนไม่ได้ — ใส่คะแนนเต็ม" + p.label + " เลือกช่อง และใส่คะแนนเต็มของแต่ละงานให้ครบก่อน"));
        return;
      }
      var t = document.createElement("table");
      var thead = document.createElement("thead");
      var hr = document.createElement("tr");
      ["เลขที่", "ชื่อ-นามสกุล"].concat(c.ind.map(function (x) { return (x.name || "ตัวชี้วัด") + " (" + x.pts + ")"; }), ["รวม"])
        .forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = document.createElement("tbody");
      ctx.students.forEach(function (st) {
        var r = calc(st, p.key);
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, String(st.number != null ? st.number : (st.no != null ? st.no : ""))));
        tr.appendChild(el("td", "l", st.name || ""));
        (r.ind || []).forEach(function (v) { tr.appendChild(el("td", null, String(v))); });
        tr.appendChild(el("td", null, String(r.total)));
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      prev.appendChild(t);
    }

    popupUpdate = update;
    overlay.addEventListener("mousedown", function (e) { if (e.target === overlay) closePopup(); });
    document.addEventListener("keydown", escClose);
    document.body.appendChild(overlay);
    buildRows();
    update();
  }

  function escClose(e) { if (e.key === "Escape") closePopup(); }

  function closePopup() {
    var o = document.getElementById("es-popup");
    if (o) o.remove();
    popupUpdate = null;
    document.removeEventListener("keydown", escClose);
  }

  function download(p) {
    var c = cfg[p.key];
    if (!c.ind.length) { alert("ยังไม่มีตัวชี้วัด"); return; }
    var rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(
      c.ind.map(function (x) { return (x.name || "ตัวชี้วัด") + " (" + x.pts + ")"; }), ["รวม" + p.label + (c.full ? " (เต็ม " + c.full + ")" : "")])];
    ctx.students.forEach(function (st) {
      var r = calc(st, p.key);
      rows.push([st.number != null ? st.number : "", st.id || "", st.name || ""].concat(r.ind || c.ind.map(function () { return ""; }), [r.total]));
    });
    var base = "ตัวชี้วัด_" + p.label;
    if (window.XLSX) {
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), p.label);
      XLSX.writeFile(wb, base + ".xlsx");
      return;
    }
    var csv = rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = base + ".csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ---------------------------------------------------------------- แผงหลัก + ตาราง
  function render() {
    var old = document.getElementById("teacher-exam-split-panel");
    var wrap = el("div", "es-wrap");
    wrap.id = "teacher-exam-split-panel";
    PARTS.forEach(function (p) { wrap.appendChild(buildCard(p)); });
    if (old) old.replaceWith(wrap);
    else if (ctx.controlPanel) ctx.controlPanel.insertAdjacentElement("afterend", wrap);
    refreshCards();
  }

  function titleOf(p) {
    var c = cfg[p.key];
    return "รวม" + p.label + (c.full ? " (เต็ม " + c.full + ")" : "");
  }

  function attach(context) {
    ctx = context;
    injectStyle();
    closePopup();
    cfg = load(ctx.room, ctx.regularCols);
    pills = [];
    ui = {};

    [ctx.head, ctx.body].forEach(function (root) {
      Array.prototype.forEach.call(root.querySelectorAll("[data-es]"), function (n) { n.remove(); });
    });
    var stale = document.getElementById("teacher-exam-split-panel");
    if (stale) stale.remove();
    render();

    // แทรกคอลัมน์ก่อน "รวมคะแนน": 4 คอลัมน์แรก + ช่องคะแนนทั่วไป
    var at = 4 + ctx.regularCols.length;
    var headRow = ctx.head.querySelector("tr");
    if (headRow) {
      var hRef = headRow.children[at] || null;
      PARTS.forEach(function (p) {
        var th = el("th", null, titleOf(p));
        th.className = "px-3 py-3 text-left text-sm font-semibold text-gray-700";
        th.dataset.es = p.key;
        headRow.insertBefore(th, hRef);
      });
    }
    Array.prototype.forEach.call(ctx.body.children, function (tr, i) {
      var ref = tr.children[at] || null;
      PARTS.forEach(function (p) {
        var td = el("td");
        td.className = "px-3 py-3 text-gray-700";
        td.dataset.es = p.key;
        var pill = el("div");
        pill.style.cssText = "display:inline-block;min-width:4.5rem;border-radius:.5rem;padding:.375rem .75rem;text-align:center;font-size:.875rem;font-weight:700;" +
          (p.key === "mid" ? "background:#e0f2fe;color:#075985" : "background:#fce7f3;color:#9d174d");
        td.appendChild(pill);
        tr.insertBefore(td, ref);
        pills.push({ part: p, student: ctx.students[i], el: pill });
      });
    });
    refresh();
  }

  // อัปเดตหัวคอลัมน์และค่าในตาราง
  function refreshTable() {
    if (!ctx || !cfg) return;
    var headRow = ctx.head && ctx.head.querySelector("tr");
    if (headRow) {
      PARTS.forEach(function (p) {
        var th = headRow.querySelector('[data-es="' + p.key + '"]');
        if (th) th.textContent = titleOf(p);
      });
    }
    pills.forEach(function (x) {
      if (!x.student) return;
      var r = calc(x.student, x.part.key);
      var full = cfg[x.part.key].full;
      x.el.textContent = String(r.total);
      var over = r.ready && full && r.total > full;
      x.el.style.outline = over ? "2px solid #dc2626" : (r.ready ? "" : "2px dashed #9ca3af");
      x.el.title = over ? "เกินคะแนนเต็มที่ตั้งไว้"
        : (r.ready ? "คะแนนดิบ " + r.raw + " จากเต็ม " + r.pt + " แปลงเป็นเต็ม " + full
          : "ตั้งค่ายังไม่ครบ จึงแสดงเป็นคะแนนดิบรวมของช่องที่เลือก");
    });
  }

  function refresh() {
    if (!ctx || !cfg) return;
    refreshTable();
    refreshCards();
    if (popupUpdate) popupUpdate();
  }

  window.ExamSplit = { attach: attach, refresh: refresh };
})();
