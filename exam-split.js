/* exam-split.js v3 — แบ่งคะแนนกลางภาค/ปลายภาค ในหน้าจัดการคะแนนของครู
 *
 * script.js เรียกใช้:
 *   ExamSplit.attach({ room, regularCols, students, controlPanel, hasDb, createColumn })  หลังสร้างตารางเสร็จ
 *   ExamSplit.refresh()                 อัปเดตข้อความสรุปในการ์ด
 *   ExamSplit.value(student, "mid"|"final")  ค่าที่แสดงในคอลัมน์ รวมกลางภาค / รวมปลายภาค (null = ยังไม่เลือกช่อง)
 *
 * แนวคิด (ต่อกลางภาค/ปลายภาค):
 *   คะแนนเต็มกลางภาค (เช่น 50) − คะแนนสอบกลางภาค (เช่น 20) = คะแนนเก็บที่เหลือ (30)
 *   ช่องที่ติ๊ก = ช่องคะแนนของภาคนั้น รวมกันเป็น "รวมกลางภาค" (คะแนนดิบ ไม่แปลงสัดส่วน)
 *   ตัวชี้วัดคิดจากคะแนนเก็บเท่านั้น (ช่องที่ชื่อมีคำว่า กลางภาค/ปลายภาค ถือเป็นคะแนนสอบ ไม่นับในตัวชี้วัด)
 * ค่าที่ตั้งเก็บในเบราว์เซอร์ (localStorage) ต่อห้อง
 */
(function () {
  "use strict";

  var PARTS = [
    { key: "mid", label: "กลางภาค", cls: "es-mid", colTitle: "รวมกลางภาค" },
    { key: "final", label: "ปลายภาค", cls: "es-final", colTitle: "รวมปลายภาค" }
  ];
  var ctx = null;
  var cfg = null;
  var ui = {};

  // ---------------------------------------------------------------- ค่าตั้ง
  function key(room) { return "teacherExamSplit3:" + room.subject + ":" + room.room; }

  function posInt(v) {
    if (v === "" || v == null) return null;
    var n = Math.floor(Number(v));
    return isFinite(n) && n > 0 ? n : null;
  }

  function load(room, regularCols) {
    var saved = null, prev = null;
    try { saved = JSON.parse(localStorage.getItem(key(room)) || "null"); } catch (e) {}
    try { prev = JSON.parse(localStorage.getItem("teacherExamSplit2:" + room.subject + ":" + room.room) || "null"); } catch (e) {}
    var src = saved || prev || {};
    var valid = {};
    regularCols.forEach(function (c) { valid[String(c.id)] = true; });
    var out = {};
    PARTS.forEach(function (p) {
      var s = src[p.key] || {};
      out[p.key] = {
        full: posInt(s.full),
        exam: posInt(s.exam),
        ids: (Array.isArray(s.ids) ? s.ids.map(String) : []).filter(function (id) { return valid[id]; }),
        ind: (Array.isArray(s.ind) ? s.ind : []).map(function (x) {
          return { name: String((x && x.name) || ""), pts: posInt(x && x.pts) || 1 };
        })
      };
    });
    // งานหนึ่งอยู่ได้ส่วนเดียว
    out.final.ids = out.final.ids.filter(function (id) { return out.mid.ids.indexOf(id) === -1; });
    return out;
  }

  function save() {
    try { localStorage.setItem(key(ctx.room), JSON.stringify(cfg)); } catch (e) {}
  }

  // ---------------------------------------------------------------- คำนวณ
  function isExamTitle(t) { return /กลางภาค|ปลายภาค|midterm|final/i.test(String(t || "")); }

  function rawOf(student, col) {
    var v = (student.scores || {})[col.column];
    var s = v == null ? "" : String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : 0;
  }

  // ค่าในคอลัมน์ รวมกลางภาค/ปลายภาค = ผลรวมคะแนนดิบของทุกช่องที่ติ๊ก
  function value(student, pk) {
    var c = cfg && cfg[pk];
    if (!c || !c.ids.length) return null;
    var sum = 0;
    ctx.regularCols.forEach(function (col) {
      if (c.ids.indexOf(String(col.id)) !== -1) sum += rawOf(student, col);
    });
    return Math.round(sum * 100) / 100;
  }

  // คะแนนเก็บเต็ม = คะแนนเต็มภาค − คะแนนสอบ
  function collectFull(pk) {
    var c = cfg[pk];
    return c.full && c.exam && c.exam < c.full ? c.full - c.exam : null;
  }

  function collectRaw(student, pk) {
    var c = cfg[pk], sum = 0;
    ctx.regularCols.forEach(function (col) {
      if (c.ids.indexOf(String(col.id)) !== -1 && !isExamTitle(col.title)) sum += rawOf(student, col);
    });
    return sum;
  }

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

  function indSum(pk) {
    return cfg[pk].ind.reduce(function (a, x) { return a + x.pts; }, 0);
  }

  // คะแนนตามตัวชี้วัดของนักเรียนหนึ่งคน (จำนวนเต็มทั้งหมด)
  function indScores(student, pk) {
    var c = cfg[pk];
    var cf = collectFull(pk);
    var sumPts = indSum(pk);
    var target = Math.max(0, Math.round(collectRaw(student, pk) / cf * sumPts));
    return allocate(target, c.ind.map(function (x) { return x.pts; }));
  }

  function whyNotReady(pk, label) {
    var c = cfg[pk];
    if (!c.full) return "ใส่คะแนนเต็ม" + label + "ก่อน";
    if (!c.exam) return "ใส่คะแนนสอบ" + label + "ก่อน";
    if (c.exam >= c.full) return "คะแนนสอบต้องน้อยกว่าคะแนนเต็ม" + label;
    if (!c.ids.length) return "เลือกช่องคะแนนของ" + label + "ก่อน";
    if (!c.ind.length) return "เพิ่มตัวชี้วัดก่อน";
    return null;
  }

  function studentNo(st, i) {
    var n = st.number != null ? st.number : (st.no != null ? st.no : (st.studentNumber != null ? st.studentNumber : st["เลขที่"]));
    return n != null && n !== "" ? n : i + 1;
  }

  // ---------------------------------------------------------------- UI พื้นฐาน
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ช่องกรอกจำนวนเต็ม (ไม่รับทศนิยม)
  function intInput(v, onChange, cls) {
    var i = el("input", cls || "es-num");
    i.type = "number"; i.min = "1"; i.step = "1"; i.inputMode = "numeric";
    if (v) i.value = v;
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
      ".es-remain{display:inline-block;margin:.2rem 0 .1rem;padding:.35rem .9rem;border-radius:.75rem;background:var(--es-soft);color:var(--es-fg);font-weight:700;font-size:.95rem}" +
      ".es-remain.warn{background:#fef3c7;color:#92400e}" +
      ".es-chips{display:flex;flex-wrap:wrap;gap:.55rem}" +
      ".es-chip{display:inline-flex;align-items:center;background:#fff;border:1.5px solid #e5e7eb;border-radius:.85rem;padding:.45rem .8rem;font-size:.95rem;transition:border-color .12s,box-shadow .12s}" +
      ".es-chip.on{border-color:var(--es-fg);box-shadow:0 0 0 3px var(--es-soft)}" +
      ".es-chip.off{opacity:.45;background:#f3f4f6}" +
      ".es-chip label{display:inline-flex;align-items:center;gap:.5rem;cursor:pointer}" +
      ".es-chip.off label{cursor:not-allowed}" +
      ".es-chip input[type=checkbox]{width:1.15rem;height:1.15rem;accent-color:var(--es-fg)}" +
      ".es-status{margin:.8rem 0 0;font-size:.82rem;color:#4b5563}" +
      ".es-status.warn{color:#b45309}" +
      ".es-btn{border:1.5px solid var(--es-fg,#6d28d9);color:var(--es-fg,#6d28d9);background:#fff;border-radius:999px;padding:.4rem 1rem;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}" +
      ".es-btn:hover{background:var(--es-soft,#f5f3ff)}" +
      ".es-btn:disabled{opacity:.45;cursor:not-allowed}" +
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
      ".es-foot{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.5rem;margin-top:1rem}";
    document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- การ์ดกลางภาค/ปลายภาค
  function buildCard(p) {
    var c = cfg[p.key];
    var other = cfg[p.key === "mid" ? "final" : "mid"];
    var otherLabel = p.key === "mid" ? "ปลายภาค" : "กลางภาค";
    var card = el("div", "es-card " + p.cls);

    var head = el("div", "es-head");
    head.appendChild(el("h4", "es-title", p.label));
    var badge = el("span", "es-badge");
    head.appendChild(badge);
    card.appendChild(head);

    var row1 = el("div", "es-row");
    row1.appendChild(el("span", "es-label", "ใส่คะแนนเต็ม" + p.label));
    row1.appendChild(intInput(c.full, function (n) { c.full = n; save(); refresh(); }));
    row1.appendChild(el("span", "es-unit", "คะแนน"));
    card.appendChild(row1);

    var row2 = el("div", "es-row");
    row2.appendChild(el("span", "es-label", "ใส่คะแนนสอบ" + p.label));
    row2.appendChild(intInput(c.exam, function (n) { c.exam = n; save(); refresh(); }));
    row2.appendChild(el("span", "es-unit", "คะแนน"));
    card.appendChild(row2);

    var remain = el("div", "es-remain");
    card.appendChild(remain);

    card.appendChild(el("div", "es-sub", "เลือกช่องคะแนนที่อยู่ใน" + p.label + ":"));
    var chips = el("div", "es-chips");
    ctx.regularCols.forEach(function (col) {
      var id = String(col.id);
      var on = c.ids.indexOf(id) !== -1;
      var taken = other.ids.indexOf(id) !== -1;
      var chip = el("div", "es-chip" + (on ? " on" : "") + (taken ? " off" : ""));
      if (taken) chip.title = "เลือกอยู่ใน" + otherLabel + "แล้ว";
      var lbl = document.createElement("label");
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = on; cb.disabled = taken;
      cb.addEventListener("change", function () {
        c.ids = c.ids.filter(function (x) { return x !== id; });
        if (cb.checked) c.ids.push(id);
        save(); render(); refresh(); notifyTable();
      });
      lbl.append(cb, document.createTextNode(col.title));
      chip.appendChild(lbl);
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
    var dbRow = el("div", "es-row");
    card.appendChild(dbRow);
    ui[p.key] = { badge: badge, remain: remain, indBtn: indBtn, status: status, dbRow: dbRow };
    return card;
  }

  function refreshCards() {
    PARTS.forEach(function (p) {
      var u = ui[p.key];
      if (!u) return;
      var c = cfg[p.key];
      u.badge.textContent = "เลือกแล้ว " + c.ids.length + " ช่อง";

      var cf = collectFull(p.key);
      if (c.full && c.exam && c.exam >= c.full) {
        u.remain.className = "es-remain warn";
        u.remain.textContent = "คะแนนสอบต้องน้อยกว่าคะแนนเต็ม";
      } else if (cf) {
        u.remain.className = "es-remain";
        u.remain.textContent = "คะแนนเก็บเหลือ " + cf + " คะแนน (" + c.full + " − " + c.exam + ")";
      } else {
        u.remain.className = "es-remain";
        u.remain.textContent = "ใส่คะแนนเต็มและคะแนนสอบ ระบบจะคิดคะแนนเก็บที่เหลือให้";
      }

      var isum = indSum(p.key);
      u.indBtn.textContent = c.ind.length
        ? "ตัวชี้วัด " + c.ind.length + " ข้อ · รวม " + isum + (cf ? "/" + cf : "")
        : "แบ่งตามตัวชี้วัด";
      if (c.ind.length && cf && isum !== cf) {
        u.status.className = "es-status warn";
        u.status.textContent = "ตัวชี้วัดรวม " + isum + " ยังไม่เท่ากับคะแนนเก็บ " + cf;
      } else {
        u.status.className = "es-status";
        u.status.textContent = "";
      }

      // ช่อง รวมกลางภาค/ปลายภาค ในตาราง (ต้องมีเป็นคอลัมน์จริงนักเรียนถึงจะเห็นได้)
      u.dbRow.replaceChildren();
      if (c.ids.length) {
        if (ctx.hasDb && ctx.hasDb[p.key]) {
          u.dbRow.appendChild(el("span", "es-unit", "ตั้งให้นักเรียนเห็นหรือไม่เห็นได้ที่หัวคอลัมน์ " + p.colTitle + " ในตาราง"));
        } else if (ctx.createColumn) {
          u.dbRow.appendChild(el("span", "es-unit", "ยังไม่มีช่อง " + p.colTitle + " ในตาราง นักเรียนจะยังไม่เห็น"));
          var mk = el("button", "es-btn", "สร้างช่อง " + p.colTitle);
          mk.type = "button";
          mk.addEventListener("click", function () {
            mk.disabled = true;
            Promise.resolve(ctx.createColumn(p.colTitle)).catch(function () { mk.disabled = false; });
          });
          u.dbRow.appendChild(mk);
        }
      }
    });
  }

  // แจ้งให้ตารางคำนวณคอลัมน์ รวมกลางภาค/ปลายภาค ใหม่
  function notifyTable() {
    if (ctx && typeof ctx.onChange === "function") ctx.onChange();
  }

  // ---------------------------------------------------------------- ป๊อปอัปตัวชี้วัด
  function openIndicators(p) {
    var c = cfg[p.key];
    closePopup();
    var built = false, analyzed = false, result = null;

    var overlay = el("div", "es-overlay " + p.cls);
    overlay.id = "es-popup";
    var modal = el("div", "es-modal");
    overlay.appendChild(modal);

    var cf0 = collectFull(p.key);
    modal.appendChild(el("h3", null, "ตัวชี้วัด " + p.label + (cf0 ? " (คะแนนเก็บ " + cf0 + " คะแนน)" : "")));
    modal.appendChild(el("p", "es-unit", "ตัวชี้วัดคิดจากคะแนนเก็บเท่านั้น กำหนดคะแนนของแต่ละตัวชี้วัดให้รวมเท่าคะแนนเก็บ แล้วกด สร้างตาราง และ วิเคราะห์คะแนน ระบบจะเฉลี่ยคะแนนที่นักเรียนได้จริงไปตามตัวชี้วัด เป็นจำนวนเต็มทั้งหมด"));

    var quick = el("div", "es-row");
    quick.appendChild(el("span", "es-label", "แบ่งอัตโนมัติ จำนวนตัวชี้วัด"));
    var cnt = intInput(c.ind.length || null, function () {});
    quick.appendChild(cnt);
    var eq = el("button", "es-btn", "แบ่งเท่า ๆ กัน");
    eq.type = "button";
    eq.addEventListener("click", function () {
      var cf = collectFull(p.key);
      var n = posInt(cnt.value);
      if (!cf) { alert("ใส่คะแนนเต็มและคะแนนสอบ" + p.label + "ก่อน"); return; }
      if (!n || n > cf) { alert("จำนวนตัวชี้วัดต้องอยู่ระหว่าง 1 ถึง " + cf); return; }
      var each = Math.floor(cf / n), extra = cf - each * n;
      c.ind = [];
      for (var i = 0; i < n; i++) c.ind.push({ name: "ตัวชี้วัดที่ " + (i + 1), pts: each + (i < extra ? 1 : 0) });
      changed(); buildRows();
    });
    quick.appendChild(eq);
    modal.appendChild(quick);

    var rowsBox = el("div");
    modal.appendChild(rowsBox);
    var add = el("button", "es-btn", "+ เพิ่มตัวชี้วัด");
    add.type = "button";
    add.addEventListener("click", function () {
      c.ind.push({ name: "ตัวชี้วัดที่ " + (c.ind.length + 1), pts: 1 });
      changed(); buildRows();
    });
    modal.appendChild(add);

    var sum = el("div");
    modal.appendChild(sum);

    var actions = el("div", "es-row");
    var btnBuild = el("button", "es-btn solid", "สร้างตาราง");
    var btnAnalyze = el("button", "es-btn solid", "วิเคราะห์คะแนน");
    btnBuild.type = "button"; btnAnalyze.type = "button";
    var msg = el("span", "es-status");
    actions.append(btnBuild, btnAnalyze, msg);
    modal.appendChild(actions);

    var prev = el("div", "es-prev");
    modal.appendChild(prev);

    var foot = el("div", "es-foot");
    var dl = el("button", "es-btn", "ดาวน์โหลดตาราง");
    dl.type = "button";
    var close = el("button", "es-btn solid", "ปิด");
    close.type = "button";
    foot.append(dl, close);
    modal.appendChild(foot);

    function say(text, warn) {
      msg.textContent = text || "";
      msg.className = "es-status" + (warn ? " warn" : "");
    }

    function changed() { // แก้ตัวชี้วัด → ผลวิเคราะห์เดิมใช้ไม่ได้แล้ว
      analyzed = false; result = null;
      save(); update();
    }

    function buildRows() {
      rowsBox.replaceChildren();
      c.ind.forEach(function (x, i) {
        var r = el("div", "es-ind-row");
        var name = el("input", "es-name");
        name.type = "text"; name.value = x.name; name.placeholder = "ชื่อตัวชี้วัด";
        name.addEventListener("input", function () { x.name = name.value; changed(); });
        r.appendChild(name);
        r.appendChild(intInput(x.pts, function (n) { x.pts = n || 1; changed(); }));
        r.appendChild(el("span", "es-unit", "คะแนน"));
        var del = el("button", "es-btn danger", "ลบ");
        del.type = "button";
        del.addEventListener("click", function () { c.ind.splice(i, 1); changed(); buildRows(); });
        r.appendChild(del);
        rowsBox.appendChild(r);
      });
    }

    function indHeader(x) { return (x.name || "ตัวชี้วัด") + " (" + x.pts + ")"; }

    function update() {
      var cf = collectFull(p.key);
      var s = indSum(p.key);
      var okSum = cf && c.ind.length && s === cf;
      sum.replaceChildren();
      sum.appendChild(el("span", "es-sum " + (okSum ? "ok" : "bad"),
        c.ind.length
          ? "รวม " + s + (cf ? " / " + cf : "") + " คะแนน" + (okSum ? " ครบ" : (cf ? (s < cf ? " · ขาดอีก " + (cf - s) : " · เกิน " + (s - cf)) : ""))
          : "ยังไม่มีตัวชี้วัด"));
      refreshCards();

      prev.replaceChildren();
      dl.disabled = !analyzed;
      if (!built) return;
      var t = document.createElement("table");
      var thead = document.createElement("thead");
      var hr = document.createElement("tr");
      ["เลขที่"].concat(c.ind.map(indHeader)).forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = document.createElement("tbody");
      ctx.students.forEach(function (st, i) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, String(studentNo(st, i))));
        c.ind.forEach(function (x, k) {
          tr.appendChild(el("td", null, analyzed && result && result[i] ? String(result[i][k]) : ""));
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      prev.appendChild(t);
    }

    btnBuild.addEventListener("click", function () {
      if (!c.ind.length) { say("เพิ่มตัวชี้วัดก่อน", true); return; }
      built = true; analyzed = false; result = null;
      say("สร้างตารางแล้ว กด วิเคราะห์คะแนน เพื่อคำนวณ");
      update();
    });

    btnAnalyze.addEventListener("click", function () {
      if (!built) { say("กด สร้างตาราง ก่อน", true); return; }
      var why = whyNotReady(p.key, p.label);
      if (why) { say(why, true); return; }
      result = ctx.students.map(function (st) { return indScores(st, p.key); });
      analyzed = true;
      say("วิเคราะห์เรียบร้อย " + result.length + " คน");
      update();
    });

    dl.addEventListener("click", function () { download(p, result); });
    close.addEventListener("click", closePopup);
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
    document.removeEventListener("keydown", escClose);
  }

  function download(p, result) {
    var c = cfg[p.key];
    if (!result) { alert("กด วิเคราะห์คะแนน ก่อน"); return; }
    var rows = [["เลขที่"].concat(c.ind.map(function (x) { return (x.name || "ตัวชี้วัด") + " (" + x.pts + ")"; }))];
    ctx.students.forEach(function (st, i) {
      rows.push([studentNo(st, i)].concat(result[i]));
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

  // ---------------------------------------------------------------- แผงหลัก
  function render() {
    var old = document.getElementById("teacher-exam-split-panel");
    var wrap = el("div", "es-wrap");
    wrap.id = "teacher-exam-split-panel";
    PARTS.forEach(function (p) { wrap.appendChild(buildCard(p)); });
    if (old) old.replaceWith(wrap);
    else if (ctx.controlPanel) ctx.controlPanel.insertAdjacentElement("afterend", wrap);
    refreshCards();
  }

  function attach(context) {
    ctx = context;
    injectStyle();
    closePopup();
    cfg = load(ctx.room, ctx.regularCols);
    ui = {};
    var stale = document.getElementById("teacher-exam-split-panel");
    if (stale) stale.remove();
    render();
  }

  function refresh() {
    if (!ctx || !cfg) return;
    refreshCards();
  }

  window.ExamSplit = {
    attach: attach,
    refresh: refresh,
    value: function (student, pk) { return ctx && cfg ? value(student, pk) : null; }
  };
})();
