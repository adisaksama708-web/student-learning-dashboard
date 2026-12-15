/* exam-split.js — แบ่งคะแนนกลางภาค/ปลายภาคในหน้าจัดการคะแนนของครู
 * ทำงานแยกจาก script.js: script.js เรียกใช้แค่ 2 จุด
 *   ExamSplit.attach({...}) หลังสร้างตารางคะแนนเสร็จ
 *   ExamSplit.refresh()     ทุกครั้งที่คำนวณคะแนนรวมใหม่
 * ค่าที่ครูตั้งเก็บในเบราว์เซอร์ (localStorage) ต่อห้อง เหมือนค่า "ช่องรวมคะแนน"
 */
(function () {
  "use strict";

  var PARTS = [
    { key: "mid", label: "กลางภาค", bg: "#e0f2fe", fg: "#075985" },
    { key: "final", label: "ปลายภาค", bg: "#fce7f3", fg: "#9d174d" }
  ];
  var ctx = null;
  var cfg = null;
  var pills = []; // [{ part, el }] ตามลำดับนักเรียน

  function key(room) { return "teacherExamSplit:" + room.subject + ":" + room.room; }

  function num(v) {
    var n = Number(v);
    return v !== "" && v != null && isFinite(n) && n > 0 ? n : null;
  }

  function load(room, regularCols) {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(key(room)) || "null"); } catch (e) {}
    var valid = {};
    regularCols.forEach(function (c) { valid[String(c.id)] = true; });
    var out = { total: (saved && num(saved.total)) || 100 };
    PARTS.forEach(function (p) {
      var s = saved && saved[p.key] ? saved[p.key] : {};
      out[p.key] = {
        ids: (Array.isArray(s.ids) ? s.ids.map(String) : []).filter(function (id) { return valid[id]; }),
        points: num(s.points),
        rawFull: num(s.rawFull)
      };
    });
    return out;
  }

  function save() {
    try { localStorage.setItem(key(ctx.room), JSON.stringify(cfg)); } catch (e) {}
  }

  // รวมคะแนนของช่องที่เลือก; ถ้าใส่ "คะแนนดิบเต็ม" จะแปลงสัดส่วนให้เป็น "นับเป็นกี่คะแนน"
  function compute(student, part) {
    var c = cfg[part];
    var sum = 0;
    ctx.regularCols.forEach(function (col) {
      if (c.ids.indexOf(String(col.id)) === -1) return;
      var raw = (student.scores || {})[col.column];
      var s = raw == null ? "" : String(raw).trim();
      if (/^-?\d+(\.\d+)?$/.test(s)) sum += Number(s);
    });
    if (c.rawFull && c.points) sum = sum / c.rawFull * c.points;
    return Math.round(sum * 100) / 100;
  }

  function el(tag, text, style) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (style) n.style.cssText = style;
    return n;
  }

  function numberInput(value, placeholder, onChange) {
    var i = el("input", null, "width:4.5rem;padding:.15rem .35rem;border:1px solid #d1d5db;border-radius:.4rem;background:#fff");
    i.type = "number"; i.min = "0"; i.step = "any";
    if (placeholder) i.placeholder = placeholder;
    if (value) i.value = value;
    i.addEventListener("input", function () { onChange(i.value); });
    return i;
  }

  function buildPanel() {
    var old = document.getElementById("teacher-exam-split-panel");
    if (old) old.remove();
    var panel = el("div", null, "margin-bottom:1rem;border:1px solid #d8b4fe;border-radius:.75rem;background:#faf5ff;padding:.75rem;font-size:.875rem;color:#374151");
    panel.id = "teacher-exam-split-panel";

    var head = el("div", null, "display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-bottom:.5rem");
    head.appendChild(el("strong", "กลางภาค / ปลายภาค:", "color:#581c87"));
    head.appendChild(el("span", "เลือกช่องที่เป็นคะแนนสอบ แล้วใส่คะแนนที่นับ", "color:#6b7280"));
    head.appendChild(el("span", "คะแนนรวมทั้งหมดเต็ม", "margin-left:.5rem"));
    var remain = el("span", "", "font-weight:700;color:#065f46");
    head.appendChild(numberInput(cfg.total, "100", function (v) { cfg.total = num(v) || 100; save(); updateRemain(); }));
    head.appendChild(remain);
    panel.appendChild(head);

    function updateRemain() {
      var used = (cfg.mid.points || 0) + (cfg.final.points || 0);
      var left = Math.round((cfg.total - used) * 100) / 100;
      remain.textContent = "→ คะแนนเก็บเหลือ " + left + " คะแนน";
      remain.style.color = left < 0 ? "#b91c1c" : "#065f46";
    }

    PARTS.forEach(function (p) {
      var c = cfg[p.key];
      var row = el("div", null, "display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin:.4rem 0");
      row.appendChild(el("strong", p.label + ":", "min-width:4.5rem;color:" + p.fg));
      ctx.regularCols.forEach(function (col, idx) {
        var lbl = el("label", null, "display:inline-flex;align-items:center;gap:.3rem;border:1px solid #e9d5ff;border-radius:.4rem;background:#fff;padding:.15rem .45rem;font-size:.75rem;cursor:pointer");
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = c.ids.indexOf(String(col.id)) !== -1;
        cb.addEventListener("change", function () {
          var id = String(col.id);
          c.ids = c.ids.filter(function (x) { return x !== id; });
          if (cb.checked) c.ids.push(id);
          save(); refresh();
        });
        lbl.append(cb, document.createTextNode((idx + 1) + ". " + col.title));
        row.appendChild(lbl);
      });
      row.appendChild(el("span", "นับเป็น", "margin-left:.4rem"));
      row.appendChild(numberInput(c.points, "คะแนน", function (v) { c.points = num(v); save(); updateRemain(); refresh(); }));
      row.appendChild(el("span", "จากคะแนนดิบเต็ม"));
      row.appendChild(numberInput(c.rawFull, "ไม่แปลง", function (v) { c.rawFull = num(v); save(); refresh(); }));
      panel.appendChild(row);
    });

    panel.appendChild(el("p", "เว้น \"จากคะแนนดิบเต็ม\" ไว้ = รวมคะแนนตรง ๆ ไม่แปลงสัดส่วน · ผลนี้แสดงในตารางเท่านั้น ไม่ไปแก้ช่อง รวมคะแนน/เกรด", "margin:.4rem 0 0;font-size:.75rem;color:#6b7280"));
    updateRemain();
    return panel;
  }

  function titleOf(p) {
    var c = cfg[p.key];
    return "รวม" + p.label + (c.points ? " (เต็ม " + c.points + ")" : "");
  }

  function attach(context) {
    ctx = context;
    cfg = load(ctx.room, ctx.regularCols);
    pills = [];

    // ล้างของเดิม (กรณีวาดตารางซ้ำ)
    [ctx.head, ctx.body].forEach(function (root) {
      Array.prototype.forEach.call(root.querySelectorAll("[data-es]"), function (n) { n.remove(); });
    });

    if (ctx.controlPanel) ctx.controlPanel.insertAdjacentElement("afterend", buildPanel());

    // แทรกคอลัมน์ก่อน "รวมคะแนน" — ตำแหน่ง = 4 คอลัมน์แรก + ช่องคะแนนทั่วไปทั้งหมด
    var at = 4 + ctx.regularCols.length;
    var headRow = ctx.head.querySelector("tr");
    if (headRow) {
      var ref = headRow.children[at] || null;
      PARTS.forEach(function (p) {
        var th = el("th", titleOf(p));
        th.className = "px-3 py-3 text-left text-sm font-semibold text-gray-700";
        th.dataset.es = p.key;
        headRow.insertBefore(th, ref);
      });
    }
    Array.prototype.forEach.call(ctx.body.children, function (tr, i) {
      var ref = tr.children[at] || null;
      PARTS.forEach(function (p) {
        var td = el("td");
        td.className = "px-3 py-3 text-gray-700";
        td.dataset.es = p.key;
        var pill = el("div", "", "display:inline-block;min-width:4.5rem;border-radius:.5rem;padding:.375rem .75rem;text-align:center;font-size:.875rem;font-weight:700;background:" + p.bg + ";color:" + p.fg);
        td.appendChild(pill);
        tr.insertBefore(td, ref);
        pills.push({ part: p, student: ctx.students[i], el: pill });
      });
    });
    refresh();
  }

  function refresh() {
    if (!ctx) return;
    var headRow = ctx.head && ctx.head.querySelector("tr");
    if (headRow) {
      PARTS.forEach(function (p) {
        var th = headRow.querySelector('[data-es="' + p.key + '"]');
        if (th) th.textContent = titleOf(p);
      });
    }
    pills.forEach(function (x) {
      if (!x.student) return;
      var v = compute(x.student, x.part.key);
      x.el.textContent = String(v);
      var over = cfg[x.part.key].points && v > cfg[x.part.key].points;
      x.el.style.outline = over ? "2px solid #dc2626" : "";
      x.el.title = over ? "เกินคะแนนที่ตั้งไว้" : "";
    });
  }

  window.ExamSplit = { attach: attach, refresh: refresh };
})();
