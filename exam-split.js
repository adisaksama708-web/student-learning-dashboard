/* exam-split.js v7 — แบ่งคะแนนกลางภาค/ปลายภาค ในหน้าจัดการคะแนนของครู
 * v7: เตือนนักเรียนที่ยังไม่มีคะแนน (ไฮไลต์แถวในตาราง) + ยืนยันก่อนคัดลอกตัวชี้วัดทับห้องที่มีอยู่แล้ว
 * v6: ซ่อนช่องที่ติ๊กเป็นคะแนนเก็บจากตัวเลือกช่องสอบ, รองรับมือถือ, คัดลอกตัวชี้วัดไปห้องอื่นของวิชาเดียวกัน
 *
 * ตัวเลือกเสริม: ถ้า script.js ส่ง rooms: [{ room: "7", label: "ม.2/7", subject: "history" }, ...] มาใน attach()
 * ปุ่มคัดลอกจะแสดงครบทุกห้องของวิชานั้นทันที (ถ้าไม่ส่ง จะใช้ห้องที่เคยตั้งค่าไว้ + ตัวเลือกห้องในหน้าแรก)
 *
 * script.js เรียกใช้:
 *   ExamSplit.attach({ room, regularCols, students, controlPanel, hasDb, createColumn, onChange, pdfInfo })
 *   ExamSplit.refresh()                       อัปเดตข้อความสรุปในการ์ด
 *   ExamSplit.value(student, "mid"|"final")   ค่าในคอลัมน์ รวมกลางภาค / รวมปลายภาค (null = ยังไม่เลือกช่อง)
 *
 * แนวคิด (ต่อกลางภาค/ปลายภาค):
 *   คะแนนเต็มกลางภาค (เช่น 50) − คะแนนสอบกลางภาค (เช่น 20) = คะแนนเก็บที่เหลือ (30)
 *   ช่องที่ติ๊ก = ช่องคะแนนของภาคนั้น รวมกันเป็น "รวมกลางภาค" (คะแนนดิบ ไม่แปลงสัดส่วน)
 *   ตัวชี้วัดคิดจากคะแนนเก็บเท่านั้น = รวมทุกช่องที่ติ๊ก ยกเว้นช่องที่ครูเลือกเป็น "ช่องคะแนนสอบ" ในป๊อปอัป
 *   ปุ่ม ดึงคะแนนสอบ เพิ่มคอลัมน์คะแนนสอบและคะแนนรวมต่อท้ายตารางตัวชี้วัด
 * ค่าที่ตั้งเก็บในเบราว์เซอร์ (localStorage) ต่อห้อง
 */
(function () {
  "use strict";

  function f2(v) {
    if (v === null || v === undefined) return "";
    var s = String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s).toFixed(2) : String(v);
  }

  var PARTS = [
    { key: "mid", label: "กลางภาค", cls: "es-mid", colTitle: "รวมกลางภาค", examRe: /กลางภาค|midterm/i },
    { key: "final", label: "ปลายภาค", cls: "es-final", colTitle: "รวมปลายภาค", examRe: /ปลายภาค|final/i }
  ];
  var NOT_EXAM_RE = /ก่อน|หลัง|งาน|เก็บ/; // ชื่อช่องที่เป็นคะแนนเก็บ ไม่ใช่ช่องสอบ
  var ctx = null;
  var cfg = null;
  var ui = {};
  var openState = { mid: false, final: false }; // จำสถานะเปิด/ปิดการ์ดไว้ตลอดที่เปิดหน้านี้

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
        collect: posInt(s.collect) || (posInt(s.full) && posInt(s.exam) && posInt(s.full) > posInt(s.exam) ? posInt(s.full) - posInt(s.exam) : null),
        exam: posInt(s.exam),
        examCol: s.examCol && valid[String(s.examCol)] ? String(s.examCol) : "",
        picked: !!s.picked,
        w: s.w && typeof s.w === "object" ? s.w : {},
        ids: (Array.isArray(s.ids) ? s.ids.map(String) : []).filter(function (id) { return valid[id]; }),
        ind: (Array.isArray(s.ind) ? s.ind : []).map(function (x) {
          return { name: String((x && x.name) || ""), pts: posInt(x && x.pts) || 1 };
        })
      };
      // ช่องที่ชื่อบอกว่าเป็นงาน/คะแนนเก็บ (เช่น "งานก่อนกลางภาค 15 คะแนน") ห้ามเป็นช่องคะแนนสอบ
      if (out[p.key].examCol && !out[p.key].picked) {
        var chosen = regularCols.filter(function (c) { return String(c.id) === out[p.key].examCol; })[0];
        if (chosen && NOT_EXAM_RE.test(String(chosen.title || ""))) out[p.key].examCol = "";
      }
      if (!out[p.key].examCol && !out[p.key].picked) { // เดาช่องคะแนนสอบจากชื่อ (เฉพาะชื่อที่ไม่ใช่งานก่อน/หลังสอบ)
        var guess = regularCols.filter(function (c) {
          var t = String(c.title || "");
          return p.examRe.test(t) && !NOT_EXAM_RE.test(t) && out[p.key].ids.indexOf(String(c.id)) === -1;
        })[0];
        if (guess) out[p.key].examCol = String(guess.id);
      }
    });
    // งานหนึ่งอยู่ได้ส่วนเดียว
    out.final.ids = out.final.ids.filter(function (id) { return out.mid.ids.indexOf(id) === -1; });
    // ช่องที่ติ๊กเป็นคะแนนเก็บแล้ว ใช้เป็นช่องคะแนนสอบไม่ได้
    PARTS.forEach(function (p) {
      var o = out[p.key];
      if (o.examCol && (out.mid.ids.indexOf(o.examCol) !== -1 || out.final.ids.indexOf(o.examCol) !== -1)) o.examCol = "";
    });
    return out;
  }

  function save() {
    try { localStorage.setItem(key(ctx.room), JSON.stringify(cfg)); } catch (e) {}
    if (typeof ctx.onCfg === "function") ctx.onCfg();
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
      // รวมทุกช่องที่ติ๊ก ยกเว้นช่องที่ครูเลือกเองเป็น "ช่องคะแนนสอบ" (ไม่ตัดตามชื่อช่องอีกต่อไป)
      var isExam = !!c.examCol && String(col.id) === c.examCol;
      if (c.ids.indexOf(String(col.id)) !== -1 && !isExam) sum += rawOf(student, col);
    });
    return sum;
  }

  // นักเรียนที่ยังไม่มีคะแนน (ว่างหรือไม่ใช่ตัวเลข) ในช่องที่ติ๊ก ไม่นับช่องคะแนนสอบ คืน [{ i: ลำดับในรายชื่อ, n: จำนวนช่องที่ขาด }]
  function missingScores(pk) {
    var c = cfg[pk];
    var cols = ctx.regularCols.filter(function (col) {
      return c.ids.indexOf(String(col.id)) !== -1 && !(c.examCol && String(col.id) === c.examCol);
    });
    var out = [];
    ctx.students.forEach(function (st, i) {
      var n = 0;
      cols.forEach(function (col) {
        var v = (st.scores || {})[col.column];
        var s = v == null ? "" : String(v).trim();
        if (!/^-?\d+(\.\d+)?$/.test(s)) n++;
      });
      if (n) out.push({ i: i, n: n });
    });
    return out;
  }

  // คะแนนสอบของนักเรียน (ปัดเป็นจำนวนเต็ม) จากช่องที่เลือก
  function examScore(student, pk) {
    var c = cfg[pk];
    var col = ctx.regularCols.filter(function (x) { return String(x.id) === c.examCol; })[0];
    return col ? Math.max(0, Math.round(rawOf(student, col))) : null;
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
    // ใช้สูตรเดียวกับตารางหน้าตัดเกรด (ปรับตามคะแนนเต็มของแต่ละช่อง)
    var shared = window.GradeBook && window.GradeBook.indicatorScores(student, pk);
    if (shared) return shared;
    var target = Math.max(0, Math.round(collectRaw(student, pk) / collectFull(pk) * indSum(pk)));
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

  function chevron() {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "es-chev");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M6 9l6 6 6-6");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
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
    var old = document.getElementById("es-style");
    if (old) old.remove(); // แทนที่สไตล์เก่าทุกครั้งที่โหลดเวอร์ชันใหม่
    var st = document.createElement("style");
    st.id = "es-style";
    st.textContent =
      /* ---------- การ์ดกลางภาค/ปลายภาค (หน้าจัดการคะแนน) ---------- */
      ".es-wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:.9rem;margin-bottom:1rem;align-items:start;font-size:.88rem;line-height:1.5;color:#374151}" +
      ".es-card{min-width:0;box-sizing:border-box;border:1.5px solid var(--es-bd);background:var(--es-bg);border-radius:1.1rem;overflow:hidden;box-shadow:0 1px 2px rgba(34,27,58,.04)}" +
      ".es-mid{--es-bg:#f3f9ff;--es-bd:#bfdbfe;--es-fg:#1e40af;--es-soft:#dbeafe}" +
      ".es-final{--es-bg:#fdf4fa;--es-bd:#f5c2e0;--es-fg:#9d174d;--es-soft:#fce7f3}" +
      ".es-toggle{width:100%;display:flex;align-items:center;gap:.7rem;padding:.8rem 1rem;background:none;border:0;cursor:pointer;text-align:left;font:inherit;color:inherit}" +
      ".es-toggle:focus-visible{outline:2px solid var(--es-fg);outline-offset:-3px}" +
      ".es-head-text{flex:1;min-width:0}" +
      ".es-title{display:block;font-size:1.05rem;font-weight:600;color:var(--es-fg)}" +
      ".es-summary{display:block;margin-top:.1rem;font-size:.8rem;color:#6b7280;overflow-wrap:anywhere}" +
      ".es-badge{flex:none;background:var(--es-soft);color:var(--es-fg);border-radius:999px;padding:.2rem .75rem;font-size:.75rem;font-weight:500;white-space:nowrap}" +
      ".es-chev{flex:none;width:1.15rem;height:1.15rem;color:var(--es-fg);transition:transform .25s ease}" +
      ".es-card.open .es-chev{transform:rotate(180deg)}" +
      ".es-collapse{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease}" +
      ".es-card.open .es-collapse{grid-template-rows:1fr}" +
      ".es-inner{min-height:0;overflow:hidden;visibility:hidden;transition:visibility 0s linear .28s}" +
      ".es-card.open .es-inner{visibility:visible;transition-delay:0s}" +
      ".es-body{padding:.2rem 1rem 1rem;border-top:1px solid rgba(0,0,0,.07)}" +
      ".es-row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.55rem 0}" +
      ".es-label{font-weight:500;color:#374151}" +
      ".es-sub{font-weight:600;margin:.9rem 0 .45rem;color:#374151}" +
      ".es-unit{color:#6b7280;font-size:.85rem}" +
      ".es-num,.es-select{min-height:2.5rem;padding:.35rem .75rem;border:1.5px solid #e6e1f5;border-radius:.8rem;background:#fff;font:inherit;font-size:.92rem;font-weight:400;color:#221b3a;box-sizing:border-box;transition:border-color .15s,box-shadow .15s}" +
      ".es-num{width:5.5rem;text-align:center}" +
      ".es-select{min-width:min(100%,12rem);max-width:100%}" +
      ".es-num:hover,.es-select:hover{border-color:#cfc6ee}" +
      ".es-num:focus,.es-select:focus{outline:none;border-color:var(--es-fg);box-shadow:0 0 0 4px var(--es-soft)}" +
      ".es-remain{display:inline-block;margin:.15rem 0;padding:.35rem .9rem;border-radius:.8rem;background:var(--es-soft);color:var(--es-fg);font-weight:500;font-size:.85rem}" +
      ".es-remain.warn{background:#fef3c7;color:#92400e}" +
      ".es-chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,12rem),1fr));gap:.45rem}" +
      ".es-chip{display:flex;align-items:center;min-height:2.5rem;padding:.3rem .75rem;border:1.5px solid #ece8f6;border-radius:.85rem;background:#fff;font-size:.88rem;transition:border-color .12s,background .12s}" +
      ".es-chip.on{border-color:var(--es-fg);background:var(--es-soft);color:var(--es-fg);font-weight:500}" +
      ".es-chip.off{opacity:.45;background:#f3f4f6}" +
      ".es-chips.es-rows{grid-template-columns:minmax(0,1fr)}" +
      ".es-rows .es-chip.on{flex-wrap:nowrap;gap:.5rem}" +
      ".es-rows .es-chip.on>label:first-child{flex:1 1 0}" +
      ".es-rows .es-chip label:first-child>span{min-width:0;overflow-wrap:anywhere}" +
      ".es-rows .es-chip label.es-pts input{width:3.4rem}" +
      ".es-chip.on{flex-wrap:wrap;gap:.3rem}" +
      ".es-chip.on>label:first-child{width:auto;flex:1 1 7rem;min-width:0}" +
      ".es-chip label.es-pts{width:auto;flex:none;margin-left:auto;gap:.35rem;display:flex;align-items:center;font-size:.8rem;cursor:text}" +
      ".es-pts input{box-sizing:border-box;width:3.8rem;min-height:2.1rem;padding:.2rem;border:1.5px solid var(--es-fg);border-radius:.55rem;background:#fff;text-align:center;font:inherit;color:#1f2937}" +
      ".es-picked{margin:.6rem 0 0;padding:.55rem .8rem;border-radius:.75rem;font-weight:500}" +
      ".es-picked[hidden]{display:none}" +
      ".es-picked.ok{background:#dcfce7;color:#166534}.es-picked.no{background:#fef3c7;color:#92400e}.es-picked.over{background:#fef2f2;color:#991b1b}" +
      ".es-works{margin:.75rem 0;padding:.75rem .9rem;border-radius:.9rem;background:var(--es-soft)}" +
      ".es-works b{color:var(--es-fg);font-weight:600}" +
      ".es-works ul{list-style:none;margin:.5rem 0;padding:0;display:grid;gap:.35rem}" +
      ".es-works li{display:flex;justify-content:space-between;gap:.75rem;padding:.45rem .7rem;border-radius:.65rem;background:#fff}" +
      ".es-chip label{display:flex;align-items:center;gap:.55rem;width:100%;cursor:pointer}" +
      ".es-chip.off label{cursor:not-allowed}" +
      ".es-chip input[type=checkbox]{width:1.1rem;height:1.1rem;flex:none;margin:0;accent-color:var(--es-fg)}" +
      ".es-status{margin:.6rem 0 0;font-size:.82rem;color:#4b5563}" +
      ".es-status.warn{color:#b45309}" +

      /* ---------- ปุ่ม ---------- */
      ".es-btn{min-height:2.4rem;border:1.5px solid var(--es-fg,#6d28d9);color:var(--es-fg,#6d28d9);background:#fff;border-radius:999px;padding:.3rem 1.1rem;font:inherit;font-size:.88rem;font-weight:500;cursor:pointer;transition:background .15s,box-shadow .15s,transform .15s,opacity .15s}" +
      ".es-btn:hover{background:var(--es-soft,#f5f3ff)}" +
      ".es-btn:active{transform:translateY(1px)}" +
      ".es-btn:focus-visible{outline:3px solid var(--es-soft,#ddd6fe);outline-offset:2px}" +
      ".es-btn:disabled{opacity:.4;cursor:not-allowed;transform:none}" +
      ".es-btn.solid{background:var(--es-fg,#6d28d9);border-color:var(--es-fg,#6d28d9);color:#fff;box-shadow:0 4px 12px rgba(34,27,58,.16)}" +
      ".es-btn.solid:hover{opacity:.92;background:var(--es-fg,#6d28d9)}" +
      ".es-btn.solid:disabled{box-shadow:none}" +
      ".es-btn.danger{min-height:2rem;border-color:#fecaca;color:#b91c1c;padding:.2rem .8rem;font-size:.82rem}" +
      ".es-btn.danger:hover{background:#fef2f2}" +

      /* ---------- ป๊อปอัปตัวชี้วัด ---------- */
      ".es-overlay{position:fixed;inset:0;z-index:9999;background:rgba(34,27,58,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:1rem;font-family:'Mitr',sans-serif;font-size:.9rem;line-height:1.6;color:#374151;animation:esFade .2s ease}" +
      ".es-modal{position:relative;background:#fff;border-radius:1.5rem;width:min(54rem,100%);max-height:92vh;overflow:auto;padding:1.5rem 1.6rem 1.3rem;box-shadow:0 24px 70px rgba(34,27,58,.3);animation:esPop .26s ease}" +
      ".es-modal-head{display:flex;align-items:flex-start;gap:.8rem;margin-bottom:.5rem}" +
      ".es-modal-badge{flex:none;width:2.8rem;height:2.8rem;display:grid;place-items:center;border-radius:.95rem;background:var(--es-soft);color:var(--es-fg)}" +
      ".es-modal-badge svg{width:1.4rem;height:1.4rem}" +
      ".es-modal-titles{flex:1;min-width:0}" +
      ".es-modal h3{margin:0;font-size:1.3rem;font-weight:600;line-height:1.35;color:var(--es-fg)}" +
      ".es-modal-sub{margin:.1rem 0 0;font-size:.82rem;color:#8b86a3}" +
      ".es-x{flex:none;width:2.3rem;height:2.3rem;display:grid;place-items:center;border:0;border-radius:999px;background:#f4f1fb;color:#6b6685;font-size:1.25rem;line-height:1;cursor:pointer;transition:background .15s,color .15s}" +
      ".es-x:hover{background:var(--es-soft);color:var(--es-fg)}" +
      ".es-x:focus-visible{outline:3px solid var(--es-soft);outline-offset:2px}" +
      ".es-desc{margin:.4rem 0 1.1rem;padding:.8rem 1rem;border-radius:1rem;background:#f8f7fc;border:1px solid #eee9fb;color:#6b6685;font-size:.85rem;line-height:1.8}" +
      ".es-panel{padding:.75rem 1rem;border:1px solid #eee9fb;border-radius:1rem;background:#fcfbff;margin:.7rem 0}" +
      ".es-panel .es-row{margin:0}" +
      ".es-ind-list{display:grid;gap:.5rem;margin:.7rem 0}" +
      ".es-ind-row{display:flex;align-items:center;gap:.55rem;margin:0;padding:.5rem .65rem;border:1px solid #eee9fb;border-radius:.95rem;background:#fff;transition:border-color .15s,box-shadow .15s}" +
      ".es-ind-row:focus-within{border-color:var(--es-fg);box-shadow:0 0 0 4px var(--es-soft)}" +
      ".es-ind-no{flex:none;width:1.7rem;height:1.7rem;display:grid;place-items:center;border-radius:999px;background:var(--es-soft);color:var(--es-fg);font-size:.78rem;font-weight:600}" +
      ".es-ind-row .es-name{flex:1;min-width:8rem;min-height:2.3rem;padding:.3rem .5rem;border:0;border-radius:.6rem;background:transparent;font:inherit;font-size:.92rem;color:#221b3a;outline:none}" +
      ".es-ind-row .es-num{min-height:2.3rem}" +
      ".es-add-row{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:.3rem 0 .2rem}" +
      ".es-sum{display:inline-flex;align-items:center;gap:.35rem;padding:.3rem .95rem;border-radius:999px;font-weight:500;font-size:.85rem}" +
      ".es-sum.ok{background:#d1fae5;color:#065f46}.es-sum.bad{background:#fef3c7;color:#92400e}" +
      ".es-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:.9rem 0 .2rem}" +
      ".es-actions .es-status{margin:0}" +
      ".es-prev{max-height:38vh;overflow:auto;margin-top:.8rem;border:1px solid #eee9fb;border-radius:1rem}" +
      ".es-prev:empty{display:none}" +
      ".es-prev table{border-collapse:separate;border-spacing:0;width:100%;font-size:.84rem}" +
      ".es-prev th,.es-prev td{border-bottom:1px solid #f1eef9;padding:.45rem .7rem;text-align:center;white-space:nowrap}" +
      ".es-prev th{position:sticky;top:0;background:var(--es-soft);color:var(--es-fg);font-weight:600}" +
      ".es-prev tbody tr:nth-child(even) td{background:#faf9fd}" +
      ".es-prev tbody tr:hover td{background:#f4f1fb}" +
      ".es-prev tbody tr:last-child td{border-bottom:0}" +
      ".es-prev td.exam{background:#fffbeb!important}.es-prev td.total{font-weight:600;color:var(--es-fg)}" +
      ".es-foot{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.6rem;margin-top:1.1rem;padding-top:1rem;border-top:1px solid #eee9fb}" +
      "@keyframes esFade{from{opacity:0}to{opacity:1}}" +
      "@keyframes esPop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}" +
      ".es-miss{margin:.6rem 0 0;padding:.65rem .9rem;border-radius:.95rem;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:.84rem;line-height:1.7}" +
      ".es-miss[hidden]{display:none}" +
      ".es-prev tbody tr.miss td{background:#fff1f2!important}" +
      ".es-prev tbody tr.miss td:first-child{box-shadow:inset 3px 0 0 #f43f5e}" +
      ".es-copy-warn{margin:.5rem 0 0;padding:.6rem .85rem;border-radius:.85rem;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:.82rem;line-height:1.7}" +
      ".es-copy-warn[hidden]{display:none}" +
      ".es-chip label .es-copy-tag{margin-left:auto;padding-left:.4rem;font-size:.72rem;font-weight:400;color:#b45309;white-space:nowrap}" +
      ".es-copy[hidden]{display:none}" +
      ".es-copy .es-chips{margin:.4rem 0 .6rem}" +
      ".es-copy-opt{display:flex;align-items:center;gap:.5rem;margin:.4rem 0;font-size:.88rem;cursor:pointer}" +
      ".es-copy-opt input{width:1.1rem;height:1.1rem;margin:0;accent-color:var(--es-fg)}" +
      ".es-copy-note{margin:.4rem 0 .2rem;font-size:.8rem;line-height:1.7;color:#8b86a3}" +
      ".es-copy-actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.7rem}" +
      ".es-foot .es-copy-btn{margin-right:auto}" +
      "@keyframes esSheet{from{opacity:.4;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}" +

      /* ---------- มือถือ: ป๊อปอัปเลื่อนขึ้นจากด้านล่าง เต็มความกว้าง ---------- */
      "@media (max-width:600px){" +
        ".es-wrap{gap:.7rem}" +
        ".es-body{padding:.2rem .8rem .9rem}" +
        ".es-row{gap:.4rem}" +
        ".es-row .es-select{width:100%;flex:1 1 100%}" +
        ".es-num,.es-select,.es-ind-row .es-name{font-size:16px}" +
        ".es-overlay{align-items:flex-end;padding:0}" +
        ".es-modal{width:100%;max-height:94vh;padding:1.15rem 1rem 1.2rem;border-radius:1.5rem 1.5rem 0 0;animation:esSheet .28s ease}" +
        ".es-modal h3{font-size:1.1rem}" +
        ".es-modal-badge{width:2.4rem;height:2.4rem;border-radius:.8rem}" +
        ".es-desc{padding:.65rem .8rem;font-size:.8rem;line-height:1.7}" +
        ".es-panel{padding:.65rem .75rem}" +
        ".es-panel > .es-label{flex:1 1 100%}" +
        ".es-ind-row{flex-wrap:wrap;gap:.4rem .5rem}" +
        ".es-ind-row .es-name{flex:1 1 calc(100% - 2.4rem);min-width:0}" +
        ".es-ind-row .es-num{margin-left:2.2rem}" +
        ".es-ind-row .es-btn.danger{margin-left:auto}" +
        ".es-actions .es-btn{flex:1 1 40%}" +
        ".es-actions .es-status{flex:1 1 100%}" +
        ".es-foot{gap:.5rem}" +
        ".es-foot .es-btn{flex:1 1 auto}" +
        ".es-foot .es-copy-btn{flex:1 1 100%;margin-right:0}" +
        ".es-prev th,.es-prev td{padding:.4rem .55rem;font-size:.8rem}" +
      "}";
    document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- การ์ดกลางภาค/ปลายภาค (เลื่อนเปิด-ปิดได้)
  function buildCard(p) {
    var c = cfg[p.key];
    var other = cfg[p.key === "mid" ? "final" : "mid"];
    var otherLabel = p.key === "mid" ? "ปลายภาค" : "กลางภาค";
    var card = el("div", "es-card " + p.cls + (openState[p.key] ? " open" : ""));
    var bodyId = "es-body-" + p.key;

    var toggle = el("button", "es-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", openState[p.key] ? "true" : "false");
    toggle.setAttribute("aria-controls", bodyId);
    var headText = el("span", "es-head-text");
    headText.appendChild(el("span", "es-title", p.label));
    var summary = el("span", "es-summary");
    headText.appendChild(summary);
    var badge = el("span", "es-badge");
    toggle.append(headText, badge, chevron());
    toggle.addEventListener("click", function () {
      openState[p.key] = !openState[p.key];
      card.classList.toggle("open", openState[p.key]);
      toggle.setAttribute("aria-expanded", openState[p.key] ? "true" : "false");
    });
    card.appendChild(toggle);

    var collapse = el("div", "es-collapse");
    collapse.id = bodyId;
    var inner = el("div", "es-inner");
    var body = el("div", "es-body");
    inner.appendChild(body);
    collapse.appendChild(inner);
    card.appendChild(collapse);

    var row1 = el("div", "es-row es-scorerow");
    row1.appendChild(el("span", "es-label", "ใส่คะแนนเต็ม" + p.label));
    row1.appendChild(intInput(c.full, function (n) { c.full = n; save(); refresh(); }));
    row1.appendChild(el("span", "es-unit", "คะแนน"));
    body.appendChild(row1);

    var row2 = el("div", "es-row es-scorerow");
    row2.appendChild(el("span", "es-label", "ใส่คะแนนสอบ" + p.label));
    row2.appendChild(intInput(c.exam, function (n) { c.exam = n; save(); refresh(); }));
    row2.appendChild(el("span", "es-unit", "คะแนน"));
    body.appendChild(row2);

    var remain = el("div", "es-remain");
    body.appendChild(remain);

    body.appendChild(el("div", "es-sub", "ติ๊กงานที่เป็นคะแนนเก็บ" + (p.key === "mid" ? "ก่อนกลางภาค" : "หลังกลางภาค")));
    var chips = el("div", "es-chips es-rows");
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
        if (!cb.checked) delete c.w[id];
        if (cb.checked) {
          c.ids.push(id);
          if (c.examCol === id) c.examCol = ""; // ติ๊กเป็นคะแนนเก็บแล้ว ไม่ใช่ช่องคะแนนสอบ
        }
        save(); render(); refresh(); notifyTable();
      });
      lbl.append(cb, el("span", null, col.title));
      chip.appendChild(lbl);
      if (on && window.GradeBook) {
        var pw = el("label", "es-pts");
        pw.appendChild(el("span", null, "ให้"));
        var wi = document.createElement("input");
        wi.type = "number"; wi.min = "0"; wi.step = "any"; wi.inputMode = "decimal";
        var cur = window.GradeBook.weightOf(c, id);
        wi.value = cur == null ? "" : cur;
        wi.setAttribute("aria-label", "ให้ " + col.title + " กี่คะแนน");
        wi.addEventListener("input", function () {
          if (Number(wi.value) > 0) c.w[id] = Number(wi.value); else delete c.w[id];
          save(); refreshCards();
        });
        pw.append(wi, el("span", null, "คะแนน"));
        chip.appendChild(pw);
      }
      chips.appendChild(chip);
    });
    body.appendChild(chips);
    var picked = el("p", "es-picked");
    picked.hidden = true;
    body.appendChild(picked);

    body.appendChild(el("div", "es-sub", "ตัวชี้วัด"));
    var indRow = el("div", "es-row");
    var indBtn = el("button", "es-btn");
    indBtn.type = "button";
    indBtn.addEventListener("click", function () { openIndicators(p); });
    indRow.appendChild(indBtn);
    body.appendChild(indRow);

    var status = el("p", "es-status");
    body.appendChild(status);
    var dbRow = el("div", "es-row");
    body.appendChild(dbRow);
    ui[p.key] = { picked: picked, summary: summary, badge: badge, remain: remain, indBtn: indBtn, status: status, dbRow: dbRow };
    return card;
  }

  function refreshCards() {
    PARTS.forEach(function (p) {
      var u = ui[p.key];
      if (!u) return;
      var c = cfg[p.key];
      var cf = collectFull(p.key);
      u.badge.textContent = "เลือกแล้ว " + c.ids.length + " ช่อง";

      var bits = [];
      if (c.full) bits.push("เต็ม " + c.full);
      if (c.exam) bits.push("สอบ " + c.exam);
      if (cf) bits.push("เก็บ " + cf);
      if (c.ind.length) bits.push("ตัวชี้วัด " + c.ind.length + " ข้อ");
      u.summary.textContent = bits.length ? bits.join(" · ") : "ยังไม่ได้ตั้งค่า";

      if (c.full && c.exam && c.exam >= c.full) {
        u.remain.className = "es-remain warn";
        u.remain.textContent = "คะแนนสอบต้องน้อยกว่าคะแนนเต็ม";
      } else if (cf) {
        u.remain.className = "es-remain";
        u.remain.textContent = "คะแนนเก็บ " + cf + " คะแนน · คะแนนสอบ " + c.exam + " คะแนน";
      } else {
        u.remain.className = "es-remain";
        u.remain.textContent = "กรอกคะแนน" + (p.key === "mid" ? "ก่อนกลางภาคและกลางภาค" : "หลังกลางภาคและปลายภาค") + "ในช่อง ตั้งค่าคะแนน ด้านบนก่อน";
      }

      var info = window.GradeBook && window.GradeBook.pickedInfo(p.key);
      u.picked.hidden = !info || !c.ids.length;
      if (info) {
        u.picked.className = "es-picked " + info.tone;
        u.picked.textContent = info.text;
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

  // ไอคอนเล็ก ๆ ในหัวป๊อปอัป
  function targetIcon() {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var paths = ["M4 19V9", "M10 19V5", "M16 19v-7", "M3 19h18"];
    paths.forEach(function (d) {
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  // ---------------------------------------------------------------- คัดลอกตัวชี้วัดไปห้องอื่น (วิชาเดียวกัน)
  function roomPrefix() { return "teacherExamSplit3:" + ctx.room.subject + ":"; }

  // รายชื่อห้องอื่นของวิชาเดียวกัน: ctx.rooms (ถ้า script.js ส่งมา) + ห้องที่เคยตั้งค่าไว้ในเบราว์เซอร์นี้ + ตัวเลือกห้องในหน้าแรก
  function otherRooms() {
    var cur = String(ctx.room.room), map = {}, list = [];
    function add(id, label) {
      id = String(id == null ? "" : id).trim();
      if (!id || id === cur) return;
      if (!map[id]) { map[id] = { id: id, label: "" }; list.push(map[id]); }
      if (label && !map[id].label) map[id].label = String(label).trim();
    }
    if (Array.isArray(ctx.rooms)) {
      ctx.rooms.forEach(function (r) {
        if (!r || (r.subject != null && String(r.subject) !== String(ctx.room.subject))) return;
        add(r.room != null ? r.room : r.id, r.label || r.roomLabel || r.name);
      });
    }
    try {
      var pre = roomPrefix();
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(pre) === 0) add(k.slice(pre.length));
      }
    } catch (e) {}
    var rs = document.getElementById("room-select");
    if (rs && rs.options) Array.prototype.forEach.call(rs.options, function (o) { add(o.value, o.textContent); });
    list.forEach(function (r) { if (!r.label) r.label = "ห้อง " + r.id; });
    list.sort(function (a, b) {
      var x = Number(a.id), y = Number(b.id);
      return isFinite(x) && isFinite(y) ? x - y : String(a.id).localeCompare(String(b.id));
    });
    return list;
  }

  // อ่านค่าที่ตั้งไว้ของห้องอื่น (รุ่นปัจจุบัน ถ้าไม่มีใช้รุ่นก่อนหน้า)
  function readRoom(id) {
    var data = null;
    try { data = JSON.parse(localStorage.getItem(roomPrefix() + id) || "null"); } catch (e) {}
    if (!data) {
      try { data = JSON.parse(localStorage.getItem("teacherExamSplit2:" + ctx.room.subject + ":" + id) || "null"); } catch (e) {}
    }
    return data || {};
  }

  // ห้องปลายทางมีตัวชี้วัดของภาคนี้อยู่แล้วหรือไม่
  function hasIndicators(id, pk) {
    var d = readRoom(id);
    return !!(d[pk] && Array.isArray(d[pk].ind) && d[pk].ind.length);
  }

  // เขียนตัวชี้วัด (และคะแนนเต็ม/คะแนนสอบถ้าเลือก) ไปยังห้องปลายทาง คืนจำนวนห้องที่สำเร็จ
  function copyIndicators(p, targets, withScores) {
    var c = cfg[p.key], done = 0;
    targets.forEach(function (id) {
      var k = roomPrefix() + id, data = readRoom(id);
      var part = data[p.key] || {};
      part.ind = c.ind.map(function (x) { return { name: x.name, pts: x.pts }; });
      if (withScores) { part.full = c.full; part.exam = c.exam; }
      data[p.key] = part;
      try { localStorage.setItem(k, JSON.stringify(data)); done++; } catch (e) {}
    });
    return done;
  }

  // ---------------------------------------------------------------- ป๊อปอัปตัวชี้วัด
  function openIndicators(p) {
    var c = cfg[p.key];
    closePopup();
    var built = false, analyzed = false, result = null;

    var overlay = el("div", "es-overlay " + p.cls);
    overlay.id = "es-popup";
    var modal = el("div", "es-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    overlay.appendChild(modal);

    var cf0 = collectFull(p.key);

    // หัวป๊อปอัป: ไอคอน + ชื่อ + ปุ่มปิด
    var head = el("div", "es-modal-head");
    var badgeIcon = el("div", "es-modal-badge");
    badgeIcon.appendChild(targetIcon());
    var titles = el("div", "es-modal-titles");
    titles.appendChild(el("h3", null, "ตัวชี้วัด " + p.label));
    titles.appendChild(el("p", "es-modal-sub", cf0 ? "คะแนนเก็บ " + cf0 + " คะแนน" : "ยังไม่ได้ตั้งคะแนนเต็มและคะแนนสอบ"));
    var xBtn = el("button", "es-x", "×");
    xBtn.type = "button";
    xBtn.setAttribute("aria-label", "ปิดหน้าต่าง");
    head.append(badgeIcon, titles, xBtn);
    modal.appendChild(head);

    modal.appendChild(el("p", "es-desc", "ตัวชี้วัดคิดจากคะแนนเก็บเท่านั้น ระบบจะเอาเฉพาะคะแนนของงานที่เลือกไว้ มาเฉลี่ยให้ตัวชี้วัดเป็นจำนวนเต็ม กด วิเคราะห์คะแนน เพื่อดูตัวอย่าง"));

    var works = el("div", "es-works");
    works.appendChild(el("b", null, "งานที่นำมาเฉลี่ยกับตัวชี้วัด"));
    if (!c.ids.length) works.appendChild(el("p", null, "ยังไม่ได้ติ๊กงาน ปิดหน้าต่างนี้แล้วติ๊กงานในการ์ด" + p.label + "ก่อน"));
    else {
      var ul = el("ul");
      c.ids.forEach(function (id) {
        var col = ctx.regularCols.filter(function (x) { return String(x.id) === id; })[0];
        if (!col) return;
        var wv = window.GradeBook ? window.GradeBook.weightOf(c, id) : null;
        var li = el("li");
        li.append(el("span", null, col.title), el("span", null, wv == null ? "ยังไม่ได้ใส่คะแนน" : wv + " คะแนน"));
        ul.appendChild(li);
      });
      works.appendChild(ul);
      var wi0 = window.GradeBook && window.GradeBook.pickedInfo(p.key);
      if (wi0) works.appendChild(el("span", null, wi0.text));
    }
    modal.appendChild(works);

    var quick = el("div", "es-row es-panel");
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

    var rowsBox = el("div", "es-ind-list");
    modal.appendChild(rowsBox);

    var addRow = el("div", "es-add-row");
    var add = el("button", "es-btn", "+ เพิ่มตัวชี้วัด");
    add.type = "button";
    add.addEventListener("click", function () {
      c.ind.push({ name: "ตัวชี้วัดที่ " + (c.ind.length + 1), pts: 1 });
      changed(); buildRows();
    });
    var sum = el("span");
    addRow.append(add, sum);
    modal.appendChild(addRow);

    // เตือนเมื่อมีนักเรียนที่ยังไม่มีคะแนนในช่องที่ติ๊ก (ระบบนับเป็น 0)
    var missBox = el("div", "es-miss");
    missBox.hidden = true;
    modal.appendChild(missBox);

    var actions = el("div", "es-actions");
    var btnAnalyze = el("button", "es-btn solid", "วิเคราะห์คะแนน");
    btnAnalyze.type = "button";
    var msg = el("span", "es-status");
    var btnToMain = el("button", "es-btn solid", "ลงตาราง");
    btnToMain.type = "button";
    btnToMain.hidden = true;
    btnToMain.addEventListener("click", function () {
      closePopup();
      if (window.GradeBook) window.GradeBook.showResult();
    });
    actions.append(btnAnalyze, btnToMain, msg);
    modal.appendChild(actions);

    var prev = el("div", "es-prev");
    modal.appendChild(prev);

    var copyPanel = el("div", "es-panel es-copy");
    copyPanel.hidden = true;
    modal.appendChild(copyPanel);

    var foot = el("div", "es-foot");
    var copyBtn = el("button", "es-btn es-copy-btn", "คัดลอกตัวชี้วัดไปห้องอื่น");
    var dlX = el("button", "es-btn", "ดาวน์โหลด Excel");
    var dlP = el("button", "es-btn", "ส่งออก PDF");
    var close = el("button", "es-btn solid", "ปิด");
    copyBtn.type = "button"; dlX.type = "button"; dlP.type = "button"; close.type = "button";
    foot.append(copyBtn, dlX, dlP, close);
    modal.appendChild(foot);

    // แผงเลือกห้องปลายทาง
    function openCopy() {
      copyPanel.replaceChildren();
      copyPanel.hidden = false;
      var subj = (ctx.pdfInfo && ctx.pdfInfo.subj) ? " " + ctx.pdfInfo.subj : "";
      copyPanel.appendChild(el("div", "es-sub", "คัดลอกตัวชี้วัด" + p.label + " ไปห้องอื่น (วิชาเดียวกัน" + subj + ")"));
      if (!c.ind.length) {
        copyPanel.appendChild(el("p", "es-status warn", "ยังไม่มีตัวชี้วัดให้คัดลอก เพิ่มตัวชี้วัดก่อน"));
        return;
      }
      var rooms = otherRooms();
      if (!rooms.length) {
        copyPanel.appendChild(el("p", "es-status warn", "ยังไม่พบห้องอื่นของวิชานี้ ลองเปิดหน้าจัดการคะแนนของห้องนั้นหนึ่งครั้ง แล้วกลับมาคัดลอกใหม่"));
        return;
      }
      var chosen = {};
      var boxes = [];
      var armed = false, ok, warn; // armed = ขั้นยืนยันก่อนคัดลอกทับ
      function disarm() {
        if (!armed) return;
        armed = false;
        warn.hidden = true;
        ok.textContent = "คัดลอก";
      }
      var list = el("div", "es-chips");
      rooms.forEach(function (r) {
        var chip = el("div", "es-chip");
        var lbl = document.createElement("label");
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.addEventListener("change", function () {
          if (cb.checked) chosen[r.id] = true; else delete chosen[r.id];
          chip.classList.toggle("on", cb.checked);
          disarm();
        });
        boxes.push({ cb: cb, chip: chip, id: r.id });
        lbl.append(cb, el("span", null, r.label));
        if (hasIndicators(r.id, p.key)) lbl.appendChild(el("span", "es-copy-tag", "มีตัวชี้วัดแล้ว"));
        chip.appendChild(lbl);
        list.appendChild(chip);
      });
      copyPanel.appendChild(list);

      var allRow = el("label", "es-copy-opt");
      var allCb = document.createElement("input");
      allCb.type = "checkbox";
      allCb.addEventListener("change", function () {
        disarm();
        boxes.forEach(function (b) {
          b.cb.checked = allCb.checked;
          b.chip.classList.toggle("on", allCb.checked);
          if (allCb.checked) chosen[b.id] = true; else delete chosen[b.id];
        });
      });
      allRow.append(allCb, el("span", null, "เลือกทุกห้อง"));
      copyPanel.appendChild(allRow);

      var scoreRow = el("label", "es-copy-opt");
      var scoreCb = document.createElement("input");
      scoreCb.type = "checkbox"; scoreCb.checked = true;
      scoreRow.append(scoreCb, el("span", null, "คัดลอกคะแนนเต็มและคะแนนสอบ" + p.label + "ไปด้วย"));
      copyPanel.appendChild(scoreRow);

      copyPanel.appendChild(el("p", "es-copy-note", "ตัวชี้วัด" + p.label + "เดิมของห้องที่เลือกจะถูกแทนที่ ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้ ส่วนช่องที่ติ๊กของแต่ละห้องไม่เปลี่ยน"));

      warn = el("p", "es-copy-warn");
      warn.hidden = true;
      copyPanel.appendChild(warn);

      var act = el("div", "es-copy-actions");
      ok = el("button", "es-btn solid", "คัดลอก");
      var cancel = el("button", "es-btn", "ยกเลิก");
      ok.type = "button"; cancel.type = "button";
      ok.addEventListener("click", function () {
        var ids = Object.keys(chosen);
        if (!ids.length) { say("เลือกห้องปลายทางก่อน", true); return; }
        // ห้องที่มีตัวชี้วัดอยู่แล้ว ต้องกดยืนยันอีกครั้งก่อนแทนที่
        var over = ids.filter(function (id) { return hasIndicators(id, p.key); });
        if (over.length && !armed) {
          armed = true;
          var names = rooms.filter(function (r) { return over.indexOf(r.id) !== -1; }).map(function (r) { return r.label; }).join(", ");
          warn.textContent = "ห้อง " + names + " มีตัวชี้วัด" + p.label + "อยู่แล้ว การคัดลอกจะแทนที่ของเดิม กด ยืนยันคัดลอกทับ เพื่อดำเนินการต่อ";
          warn.hidden = false;
          ok.textContent = "ยืนยันคัดลอกทับ";
          return;
        }
        var n = copyIndicators(p, ids, scoreCb.checked);
        copyPanel.hidden = true;
        say(n === ids.length ? "คัดลอกตัวชี้วัดไปแล้ว " + n + " ห้อง" : "คัดลอกสำเร็จ " + n + " จาก " + ids.length + " ห้อง", n !== ids.length);
      });
      cancel.addEventListener("click", function () { copyPanel.hidden = true; });
      act.append(ok, cancel);
      copyPanel.appendChild(act);
      copyPanel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function say(text, warn) {
      msg.textContent = text || "";
      msg.className = "es-status" + (warn ? " warn" : "");
    }

    function changed() { // แก้ตัวชี้วัด/ช่องสอบ → ผลวิเคราะห์เดิมใช้ไม่ได้แล้ว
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

    // หัวตารางและข้อมูลที่ใช้ทั้งในจอ / Excel / PDF
    function tableData() {
      var showExam = !!c.examCol;
      var showTotal = showExam && analyzed;
      var headers = ["เลขที่"].concat(c.ind.map(indHeader));
      if (showExam) headers.push("คะแนนสอบ" + (c.exam ? " (" + c.exam + ")" : ""));
      if (showTotal) headers.push("รวม" + (c.full ? " (" + c.full + ")" : ""));
      var rows = ctx.students.map(function (st, i) {
        var row = [studentNo(st, i)];
        var ind = analyzed && result && result[i] ? result[i] : null;
        c.ind.forEach(function (x, k) { row.push(ind ? f2(ind[k]) : ""); });
        var ex = showExam ? examScore(st, p.key) : null;
        if (showExam) row.push(ex == null ? "" : f2(ex));
        if (showTotal) {
          var s = ind ? ind.reduce(function (a, b) { return a + b; }, 0) : 0;
          row.push(ind ? f2(s + (ex || 0)) : "");
        }
        return row;
      });
      return { headers: headers, rows: rows, nInd: c.ind.length, showExam: showExam, showTotal: showTotal };
    }

    function update() {
      var cf = collectFull(p.key);
      var s = indSum(p.key);
      var okSum = cf && c.ind.length && s === cf;
      sum.replaceChildren();
      sum.appendChild(el("span", "es-sum " + (okSum ? "ok" : "bad"),
        c.ind.length
          ? "รวม " + s + (cf ? " / " + cf : "") + " คะแนน" + (okSum ? " ครบ" : (cf ? (s < cf ? " · ขาดอีก " + (cf - s) : " · เกิน " + (s - cf)) : ""))
          : "ยังไม่มีตัวชี้วัด"));
      btnToMain.hidden = !analyzed;
      refreshCards();

      var miss = c.ids.length ? missingScores(p.key) : [];
      var missSet = {};
      miss.forEach(function (m) { missSet[m.i] = true; });
      if (miss.length) {
        var shown = miss.slice(0, 12).map(function (m) { return studentNo(ctx.students[m.i], m.i); }).join(", ");
        var more = miss.length > 12 ? " และอีก " + (miss.length - 12) + " คน" : "";
        missBox.textContent = "⚠ มี " + miss.length + " คนที่ยังไม่มีคะแนนในช่องที่ติ๊ก ระบบจะนับเป็น 0 (เลขที่ " + shown + more + ") ควรกรอกคะแนนให้ครบก่อนวิเคราะห์ ผลจะได้ตรงกับความเป็นจริง";
        missBox.hidden = false;
      } else {
        missBox.hidden = true;
      }

      prev.replaceChildren();
      dlX.disabled = dlP.disabled = !analyzed;
      if (!built) return;
      var d = tableData();
      var t = document.createElement("table");
      var thead = document.createElement("thead");
      var hr = document.createElement("tr");
      d.headers.forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = document.createElement("tbody");
      d.rows.forEach(function (row, ri) {
        var tr = document.createElement("tr");
        if (missSet[ri]) tr.className = "miss";
        row.forEach(function (v, k) {
          var cls = "";
          if (d.showExam && k === 1 + d.nInd) cls = "exam";
          if (d.showTotal && k === 2 + d.nInd) cls = "total";
          tr.appendChild(el("td", cls, String(v)));
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      prev.appendChild(t);
    }

    btnAnalyze.addEventListener("click", function () {
      if (!c.ind.length) { say("เพิ่มตัวชี้วัดก่อน", true); return; }
      var why = whyNotReady(p.key, p.label);
      if (why) { say(why, true); return; }
      var bad = window.GradeBook && window.GradeBook.partProblem(p.key);
      if (bad) { say(bad, true); return; }
      built = true;
      result = ctx.students.map(function (st) { return indScores(st, p.key); });
      analyzed = true;
      var nMiss = missingScores(p.key).length;
      say("วิเคราะห์เรียบร้อย " + result.length + " คน" + (nMiss ? " · แต่มี " + nMiss + " คนที่ยังไม่มีคะแนน (นับเป็น 0)" : ""), nMiss > 0);
      update();
    });


    copyBtn.addEventListener("click", function () {
      if (!copyPanel.hidden) { copyPanel.hidden = true; return; }
      openCopy();
    });
    dlX.addEventListener("click", function () { downloadExcel(p, tableData()); });
    dlP.addEventListener("click", function () { exportPdf(p, tableData()); });
    close.addEventListener("click", closePopup);
    xBtn.addEventListener("click", closePopup);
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

  function downloadExcel(p, d) {
    var rows = [d.headers].concat(d.rows);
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

  function exportPdf(p, d) {
    if (typeof window.__printPdf !== "function") { alert("ระบบส่งออก PDF ยังไม่พร้อม กรุณารีเฟรชหน้าแล้วลองใหม่"); return; }
    var c = cfg[p.key];
    var info = ctx.pdfInfo || {};
    var cf = collectFull(p.key);
    var sub = [];
    if (c.full) sub.push("คะแนนเต็ม" + p.label + " " + c.full);
    if (cf) sub.push("คะแนนเก็บ " + cf);
    if (c.exam) sub.push("คะแนนสอบ " + c.exam);
    window.__printPdf({
      title: "คะแนนตามตัวชี้วัด" + p.label + (info.subj ? " " + info.subj : "") + (info.roomLabel ? " ห้อง " + info.roomLabel : ""),
      subtitle: sub.join(" · ") + " · นักเรียน " + d.rows.length + " คน",
      legend: [],
      headers: d.headers.map(function (h) { return { t: h }; }),
      rows: d.rows.map(function (r) { return r.map(function (v) { return { t: v }; }); }),
      landscape: d.headers.length > 9,
      note: "คะแนนตามตัวชี้วัดเป็นจำนวนเต็ม คิดจากคะแนนเก็บของนักเรียนแต่ละคน"
    });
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
    config: function () { return cfg; },
    setPart: function (pk, collect, exam) {
      if (!cfg) return;
      var c = cfg[pk];
      c.collect = posInt(collect); c.exam = posInt(exam);
      c.full = c.collect && c.exam ? c.collect + c.exam : null;
      save(); render();
    },
    setExamCol: function (pk, id) {
      if (!cfg) return;
      cfg[pk].examCol = id; cfg[pk].picked = true;
      save(); render();
    },
    value: function (student, pk) { return ctx && cfg ? value(student, pk) : null; }
  };
})();
