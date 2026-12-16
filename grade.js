/* grade.js — หน้า "ตัดเกรด" ของครู
 * แบ่ง 4 ช่วง: ก่อนกลางภาค / กลางภาค / หลังกลางภาค / ปลายภาค
 * ครูเลือกเองว่าช่องคะแนนไหนเข้าตัวชี้วัดไหน ระบบปรับเป็นคะแนนเต็มของตัวชี้วัดนั้น
 * ค่าตั้งเก็บบนเซิร์ฟเวอร์ (รายการ __grade__: ในตาราง visibility ของห้อง) ทุกเครื่องจึงคิดเกรดตรงกัน
 */
(function () {
  "use strict";

  var PREFIX = "__grade__:";
  var SECTIONS = [
    { key: "pre", label: "1. ก่อนกลางภาค", short: "ก่อนกลางภาค", many: true, bg: "#eef2ff" },
    { key: "mid", label: "2. กลางภาค", short: "กลางภาค", many: false, bg: "#dbeafe" },
    { key: "post", label: "3. หลังกลางภาค", short: "หลังกลางภาค", many: true, bg: "#fef3c7" },
    { key: "fin", label: "4. ปลายภาค", short: "ปลายภาค", many: false, bg: "#fce7f3" }
  ];
  var ctx = null;      // ข้อมูลห้องที่เปิดอยู่
  var draft = null;    // ค่าที่ครูกำลังแก้ในฟอร์มตั้งค่า
  var draftRoom = "";

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn) {
    var b = h("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function roomKey(room) { return room.subject + ":" + room.room; }

  // ---------- ค่าตั้ง ----------
  function read(hidden) {
    var best = null;
    (hidden || []).forEach(function (t) {
      var raw = String(t).trim();
      if (raw.indexOf(PREFIX) !== 0) return;
      var m = raw.slice(PREFIX.length).match(/^(\d+):(.*)$/);
      if (!m || (best && Number(m[1]) <= best.time)) return;
      var cfg = null;
      try { cfg = JSON.parse(m[2]); } catch (e) {}
      best = { time: Number(m[1]), cfg: cfg };
    });
    return best;
  }

  function valid(cfg) {
    return !!cfg && !!cfg.s && !!cfg.f && SECTIONS.every(function (sec) {
      return Array.isArray(cfg.s[sec.key]) && cfg.s[sec.key].every(function (it) {
        return it && Array.isArray(it.c) && Number(it.m) >= 0;
      });
    });
  }

  function numberIn(student, col) {
    var v = (student.scores || {})[col.column];
    var s = v == null ? "" : String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : 0;
  }

  function itemScore(student, item, cfg, byId) {
    if (!item.c.length) return null;
    var raw = 0, full = 0;
    item.c.forEach(function (id) {
      raw += numberIn(student, byId[id]);
      full += Number(cfg.f[id]);
    });
    // บวก epsilon กันเศษทศนิยมของคอมพิวเตอร์ทำให้ .5 ปัดลง
    return Math.min(item.m, Math.max(0, Math.round(raw * item.m / full + 1e-9)));
  }

  function makeCalc(cfg, cols) {
    var byId = {};
    cols.forEach(function (c) { byId[String(c.id)] = c; });
    var ok = SECTIONS.every(function (sec) {
      return cfg.s[sec.key].every(function (it) {
        return it.c.every(function (id) { return byId[id] && Number(cfg.f[id]) > 0; });
      });
    });
    if (!ok) return { state: "broken", cfg: cfg };
    return {
      state: "ok",
      cfg: cfg,
      score: function (student, item) { return itemScore(student, item, cfg, byId); },
      total: function (student) {
        var sum = 0;
        SECTIONS.forEach(function (sec) {
          cfg.s[sec.key].forEach(function (it) { sum += itemScore(student, it, cfg, byId) || 0; });
        });
        return sum;
      }
    };
  }

  // state: none = ยังไม่เคยตั้ง (คิดแบบเดิม), ok, broken = ช่องที่ใช้ถูกลบ, unknown = โหลดค่าตั้งไม่ได้
  function resolve(visRes, cols) {
    if (!visRes || visRes.failed || !Array.isArray(visRes.hidden)) return { state: "unknown" };
    var best = read(visRes.hidden);
    if (!best) return { state: "none" };
    if (!valid(best.cfg)) return { state: "broken" };
    return makeCalc(best.cfg, cols);
  }

  function publish(room, cfg) {
    function set(title, on) {
      return supabaseRpc("dash_teacher_set_score_visibility", {
        p_token: sessionStorage.getItem("teacherToken") || "",
        p_subject: room.subject, p_room: String(room.room),
        p_col_title: title, p_is_hidden: on
      }).then(function (res) {
        if (res && res.success === false) throw new Error(res.message || "บันทึกไม่สำเร็จ");
      });
    }
    var entry = PREFIX + Date.now() + ":" + JSON.stringify(cfg);
    return set(entry, true).then(function () {
      return supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) });
    }).then(function (vis) {
      var all = ((vis && vis.hidden) || []).map(String);
      if (all.indexOf(entry) === -1) throw new Error("เซิร์ฟเวอร์ไม่ได้เก็บการตั้งค่าไว้");
      return Promise.all(all.filter(function (t) {
        return t.indexOf(PREFIX) === 0 && t !== entry;
      }).map(function (t) { return set(t, false); }));
    });
  }

  // ---------- ตัวช่วย ----------
  function guessFull(title) {
    var s = String(title || "");
    var m = s.match(/(\d+(?:\.\d+)?)\s*คะแนน/) || s.match(/คะแนน\s*(\d+(?:\.\d+)?)/);
    return m ? Number(m[1]) : null;
  }
  function itemName(sec, i) { return sec.many ? "ตัวชี้วัด " + (i + 1) : "สอบ" + sec.short; }
  function defaultDraft() {
    function it(m) { return { m: m, c: [] }; }
    return { s: { pre: [it(10), it(10), it(10)], mid: [it(20)], post: [it(7), it(7), it(6)], fin: [it(30)] }, f: {} };
  }
  function grade(total) { return ctx.grade(total); }
  function need80(total) { return ctx.need80(total); }

  // ---------- หน้าตา ----------
  var css = [
    "#teacher-room-detail:not([data-mode=grade]) #teacher-grade-panel{display:none!important}",
    "#teacher-room-detail:not([data-mode=grade]) #teacher-scores-control-panel,#teacher-room-detail:not([data-mode=grade]) #teacher-exam-split-panel{display:none!important}",
    "#teacher-room-detail[data-mode=grade]:not([data-gb-old]) #teacher-scores-control-panel,#teacher-room-detail[data-mode=grade]:not([data-gb-old]) #teacher-exam-split-panel{display:none!important}",
    "#teacher-room-detail[data-mode=grade][data-gb-calc] #teacher-scores-control-panel{display:none!important}",
    "#teacher-room-detail[data-mode=grade] #teacher-scores-view>*:not(:first-child):not(#teacher-grade-panel):not(#teacher-scores-control-panel):not(#teacher-exam-split-panel){display:none!important}",
    "#teacher-grade-panel{margin-bottom:1rem;color:#1f2937;font-size:.88rem}",
    ".gb-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-bottom:.8rem}",
    ".gb-bar .gb-sp{flex:1}",
    ".gb-btn{min-height:2.5rem;padding:.45rem 1rem;border-radius:.75rem;border:1.5px solid #ddd6fe;background:#fff;color:#5b21b6;font:inherit;font-weight:600;cursor:pointer}",
    ".gb-btn:hover{background:#f5f3ff}.gb-btn.pri{background:#7c3aed;border-color:#7c3aed;color:#fff}.gb-btn:disabled{opacity:.5;cursor:default}",
    ".gb-btn.link{border-color:transparent;background:none;font-weight:500;color:#6b7280;text-decoration:underline}",
    ".gb-msg{margin:0 0 .8rem;padding:.65rem .9rem;border-radius:.8rem;background:#f5f3ff;color:#4c1d95;line-height:1.6}",
    ".gb-msg.warn{background:#fef3c7;color:#92400e}.gb-msg.err{background:#fef2f2;color:#991b1b}",
    ".gb-scroll{overflow-x:auto;border:1px solid #e5e7eb;border-radius:.9rem;background:#fff}",
    ".gb-table{border-collapse:separate;border-spacing:0;width:100%;text-align:center}",
    ".gb-table th,.gb-table td{border-right:1px solid #eee;border-bottom:1px solid #eee;padding:.5rem .4rem}",
    ".gb-table th{font-size:.78rem;font-weight:600;line-height:1.35}",
    ".gb-table .nm{text-align:left;min-width:9rem;max-width:14rem}",
    ".gb-table .sum{background:#f3e8ff;font-weight:700}",
    ".gb-table .na{color:#c0c4cc}",
    ".gb-sec{box-sizing:border-box;border:1.5px solid #e9e2fb;border-radius:1rem;padding:.8rem;margin-bottom:.8rem}",
    ".gb-sec h4{margin:0 0 .6rem;font-size:.95rem;font-weight:700}",
    ".gb-item{background:#fff;border:1px solid #e9e2fb;border-radius:.8rem;padding:.65rem;margin-bottom:.6rem}",
    ".gb-ih{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-bottom:.5rem}",
    ".gb-ih b{flex:1;min-width:6rem}",
    ".gb-num{box-sizing:border-box;width:4.5rem;padding:.4rem;border:1.5px solid #ddd6fe;border-radius:.6rem;background:#fff;font:inherit;text-align:center}",
    ".gb-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(14rem,100%),1fr));gap:.4rem}",
    ".gb-col{display:flex;align-items:center;gap:.5rem;padding:.4rem .55rem;border:1.5px solid #eee9fb;border-radius:.65rem;background:#fff;cursor:pointer}",
    ".gb-col.on{border-color:#7c3aed;background:#f3efff}",
    ".gb-col input[type=checkbox]{width:1.1rem;height:1.1rem;flex:none;accent-color:#7c3aed;margin:0}",
    ".gb-col span{flex:1;min-width:0;overflow-wrap:anywhere}",
    ".gb-col .gb-num{width:3.8rem}",
    ".gb-none{color:#9ca3af;font-size:.8rem}"
  ].join("\n");

  function panel() {
    var p = document.getElementById("teacher-grade-panel");
    if (p) return p;
    if (!document.getElementById("gb-style")) {
      var st = h("style");
      st.id = "gb-style";
      st.textContent = css;
      document.head.appendChild(st);
    }
    var view = document.getElementById("teacher-scores-view");
    p = h("div");
    p.id = "teacher-grade-panel";
    view.insertBefore(p, view.children[1] || null);
    return p;
  }
  function detail() { return document.getElementById("teacher-room-detail"); }

  function render() {
    var p = panel(), calc = ctx.calc;
    p.replaceChildren();
    detail().toggleAttribute("data-gb-calc", calc.state !== "none");
    if (draft) { renderForm(p); return; }

    var bar = p.appendChild(h("div", "gb-bar"));
    bar.appendChild(btn("ตั้งค่าช่องคะแนน", "gb-btn pri", openForm)).disabled = calc.state === "unknown";
    bar.appendChild(h("span", "gb-sp"));
    if (calc.state === "ok") {
      bar.appendChild(btn("ดาวน์โหลด PDF", "gb-btn", exportPdf));
      bar.appendChild(btn("ดาวน์โหลด Excel (.csv)", "gb-btn", exportCsv));
    }

    if (calc.state === "unknown") {
      p.appendChild(h("p", "gb-msg err", "โหลดการตั้งค่าตัดเกรดไม่ได้ ระบบจะไม่แก้คะแนนรวมและเกรดจนกว่าจะโหลดได้ ลองกลับไปเมนูแล้วเข้าใหม่"));
    } else if (calc.state === "broken") {
      p.appendChild(h("p", "gb-msg err", "มีช่องคะแนนที่ใช้ตัดเกรดถูกลบไป ระหว่างนี้ระบบจะไม่แก้คะแนนรวมและเกรด กด “ตั้งค่าช่องคะแนน” แล้วบันทึกใหม่"));
    } else if (calc.state === "none") {
      p.appendChild(h("p", "gb-msg", "ห้องนี้ยังไม่ได้ตั้งค่าตัดเกรด คะแนนรวมและเกรดยังคิดแบบเดิม กด “ตั้งค่าช่องคะแนน” เพื่อเลือกว่าช่องไหนเข้าตัวชี้วัดไหน"));
    } else {
      var full = 0, unused = [];
      var used = {};
      SECTIONS.forEach(function (sec) {
        calc.cfg.s[sec.key].forEach(function (it) {
          full += Number(it.m);
          it.c.forEach(function (id) { used[id] = true; });
        });
      });
      ctx.cols.forEach(function (c) { if (!used[String(c.id)]) unused.push(c.title); });
      if (full !== 100) p.appendChild(h("p", "gb-msg warn", "คะแนนเต็มทุกช่วงรวมกันได้ " + full + " (เกรดคิดจากเต็ม 100)"));
      if (unused.length) p.appendChild(h("p", "gb-msg warn", "ช่องที่ยังไม่ได้นับในเกรด: " + unused.join(", ")));
      if (ctx.missingCols.length) p.appendChild(h("p", "gb-msg warn", "ห้องนี้ยังไม่มีช่อง " + ctx.missingCols.join(", ") + " ในหน้าจัดการคะแนน นักเรียนจึงยังไม่เห็นค่านั้น ถ้าอยากให้เห็น กด “+ เพิ่มหัวข้อคะแนน” ในหน้าจัดการคะแนนแล้วตั้งชื่อตามนี้"));
      p.appendChild(buildTable(calc));
    }

    var d = detail(), open = d.hasAttribute("data-gb-old");
    p.appendChild(btn(open ? "ซ่อนเครื่องมือกลางภาค/ปลายภาคแบบเดิม" : "เปิดเครื่องมือกลางภาค/ปลายภาคแบบเดิม", "gb-btn link", function () {
      d.toggleAttribute("data-gb-old");
      render();
    })).style.marginTop = ".6rem";
  }

  function buildTable(calc) {
    var wrap = h("div", "gb-scroll"), t = wrap.appendChild(h("table", "gb-table"));
    var head = t.appendChild(h("thead")), r1 = head.appendChild(h("tr")), r2 = head.appendChild(h("tr"));
    function th(row, text, rows, cols, cls) {
      var c = row.appendChild(h("th", cls || "", text));
      if (rows) c.rowSpan = rows;
      if (cols) c.colSpan = cols;
      return c;
    }
    th(r1, "เลขที่", 2);
    th(r1, "ชื่อ-นามสกุล", 2, 0, "nm");
    var items = [];
    SECTIONS.forEach(function (sec) {
      var list = calc.cfg.s[sec.key];
      if (!list.length) return;
      th(r1, sec.label, 0, list.length).style.background = sec.bg;
      list.forEach(function (it, i) {
        var c = th(r2, "");
        c.style.background = sec.bg;
        c.appendChild(document.createTextNode(sec.many ? itemName(sec, i) : "สอบ"));
        c.appendChild(h("br"));
        c.appendChild(document.createTextNode(String(it.m)));
        items.push(it);
      });
    });
    th(r1, "รวม", 2, 0, "sum");
    th(r1, "เกรด", 2, 0, "sum");
    th(r1, "อีกกี่คะแนนได้ 80", 2, 0, "sum");
    var b = t.appendChild(h("tbody"));
    ctx.students.forEach(function (st, i) {
      var tr = b.appendChild(h("tr")), total = calc.total(st);
      tr.appendChild(h("td", "", String(ctx.number(st) || i + 1)));
      tr.appendChild(h("td", "nm", st.name || st.id));
      items.forEach(function (it) {
        var v = calc.score(st, it);
        tr.appendChild(h("td", v === null ? "na" : "", v === null ? "–" : String(v)));
      });
      tr.appendChild(h("td", "sum", String(total)));
      tr.appendChild(h("td", "sum", grade(total)));
      tr.appendChild(h("td", "sum", need80(total)));
    });
    return wrap;
  }

  // ---------- ฟอร์มตั้งค่า ----------
  function openForm() {
    var cur = ctx.calc.cfg ? JSON.parse(JSON.stringify(ctx.calc.cfg)) : defaultDraft();
    var exists = {};
    ctx.cols.forEach(function (c) { exists[String(c.id)] = true; });
    SECTIONS.forEach(function (sec) {
      cur.s[sec.key].forEach(function (it) { it.c = it.c.filter(function (id) { return exists[id]; }); });
    });
    Object.keys(cur.f).forEach(function (id) { if (!exists[id]) delete cur.f[id]; });
    ctx.cols.forEach(function (c) {
      var id = String(c.id), g = guessFull(c.title);
      if (cur.f[id] == null && g) cur.f[id] = g;
    });
    draft = cur;
    draftRoom = roomKey(ctx.room);
    render();
  }

  function renderForm(p) {
    p.appendChild(h("p", "gb-msg", "ติ๊กว่าช่องคะแนนไหนเข้าตัวชี้วัดไหน ตัวเลขข้างชื่อช่องคือคะแนนเต็มของช่องนั้น ระบบจะปรับให้เป็นคะแนนเต็มของตัวชี้วัดเอง เช่น ได้ 15 จาก 20 ในตัวชี้วัดเต็ม 10 = 8 คะแนน"));
    var owner = {};
    SECTIONS.forEach(function (sec) {
      draft.s[sec.key].forEach(function (it) { it.c.forEach(function (id) { owner[id] = it; }); });
    });
    var sum = 0;
    SECTIONS.forEach(function (sec) {
      var box = p.appendChild(h("div", "gb-sec"));
      box.style.background = sec.bg;
      box.appendChild(h("h4", "", sec.label));
      draft.s[sec.key].forEach(function (it, i) {
        sum += Number(it.m) || 0;
        var card = box.appendChild(h("div", "gb-item")), ih = card.appendChild(h("div", "gb-ih"));
        ih.appendChild(h("b", "", itemName(sec, i)));
        ih.appendChild(h("span", "", "เต็ม"));
        var m = ih.appendChild(h("input", "gb-num"));
        m.type = "number"; m.min = "0"; m.step = "1"; m.value = it.m;
        m.setAttribute("aria-label", "คะแนนเต็ม " + sec.short + " " + itemName(sec, i));
        m.addEventListener("change", function () { it.m = Math.max(0, Math.round(Number(m.value) || 0)); render(); });
        if (sec.many) ih.appendChild(btn("ลบ", "gb-btn", function () { draft.s[sec.key].splice(i, 1); render(); }));
        var grid = card.appendChild(h("div", "gb-cols")), shown = 0;
        ctx.cols.forEach(function (c) {
          var id = String(c.id);
          if (owner[id] && owner[id] !== it) return;   // ช่องหนึ่งนับได้ที่เดียว
          shown++;
          var on = owner[id] === it;
          var lab = grid.appendChild(h("label", "gb-col" + (on ? " on" : "")));
          var cb = lab.appendChild(h("input"));
          cb.type = "checkbox"; cb.checked = on;
          cb.addEventListener("change", function () {
            if (cb.checked) it.c.push(id);
            else it.c = it.c.filter(function (x) { return x !== id; });
            render();
          });
          lab.appendChild(h("span", "", c.title));
          if (on) {
            var f = lab.appendChild(h("input", "gb-num"));
            f.type = "number"; f.min = "0"; f.step = "any"; f.placeholder = "เต็ม";
            f.value = draft.f[id] == null ? "" : draft.f[id];
            f.setAttribute("aria-label", "คะแนนเต็มของ " + c.title);
            f.addEventListener("change", function () {
              if (Number(f.value) > 0) draft.f[id] = Number(f.value); else delete draft.f[id];
            });
          }
        });
        if (!shown) grid.appendChild(h("span", "gb-none", "ช่องคะแนนทั้งหมดถูกเลือกไปที่อื่นแล้ว"));
      });
      if (sec.many) box.appendChild(btn("+ เพิ่มตัวชี้วัด", "gb-btn", function () { draft.s[sec.key].push({ m: 10, c: [] }); render(); }));
    });
    p.appendChild(h("p", "gb-msg" + (sum === 100 ? "" : " warn"), "คะแนนเต็มรวมทุกช่วง: " + sum + " / 100"));
    var bar = p.appendChild(h("div", "gb-bar"));
    var saveBtn = bar.appendChild(btn("บันทึก", "gb-btn pri", function () { save(saveBtn); }));
    bar.appendChild(btn("ยกเลิก", "gb-btn", function () { draft = null; render(); }));
  }

  function save(button) {
    var cfg = { v: 1, s: {}, f: {} }, used = 0, problem = "";
    SECTIONS.forEach(function (sec) {
      cfg.s[sec.key] = draft.s[sec.key].map(function (it, i) {
        it.c.forEach(function (id) {
          used++;
          if (!(Number(draft.f[id]) > 0) && !problem) {
            var col = ctx.cols.filter(function (c) { return String(c.id) === id; })[0];
            problem = "ใส่คะแนนเต็มของช่อง “" + col.title + "” ก่อน";
          }
          cfg.f[id] = Number(draft.f[id]);
        });
        if (it.c.length && !(Number(it.m) > 0) && !problem) problem = sec.short + " " + itemName(sec, i) + " ต้องมีคะแนนเต็มมากกว่า 0";
        return { m: Number(it.m) || 0, c: it.c.slice() };
      });
    });
    if (!used) problem = "ติ๊กช่องคะแนนอย่างน้อย 1 ช่องก่อน";
    if (problem) { alert(problem); return; }

    var next = makeCalc(cfg, ctx.cols), changed = 0;
    ctx.students.forEach(function (st) {
      if (grade(next.total(st)) !== grade(ctx.currentTotal(st))) changed++;
    });
    if (!confirm("บันทึกแล้วคะแนนรวมและเกรดของห้องนี้จะคิดตามการตั้งค่านี้ และนักเรียนจะเห็นทันที\n\n" +
        (changed ? "เกรดจะเปลี่ยนจากตอนนี้ " + changed + " คน จาก " + ctx.students.length + " คน" : "เกรดของทุกคนเท่าเดิม") +
        "\n\nบันทึกเลยไหม")) return;
    var room = ctx.room;
    button.disabled = true;
    button.textContent = "กำลังบันทึก...";
    publish(room, cfg).then(function () {
      draft = null;
      return ctx.reload();
    }).catch(function (e) {
      button.disabled = false;
      button.textContent = "บันทึก";
      alert("บันทึกไม่สำเร็จ: " + (e.message || e));
    });
  }

  // ---------- ส่งออก ----------
  function exportData() {
    var calc = ctx.calc, heads = [], items = [];
    SECTIONS.forEach(function (sec) {
      calc.cfg.s[sec.key].forEach(function (it, i) {
        heads.push(sec.short + (sec.many ? " " + itemName(sec, i) : " (สอบ)") + " [" + it.m + "]");
        items.push(it);
      });
    });
    var rows = ctx.students.map(function (st, i) {
      var total = calc.total(st);
      return [ctx.number(st) || i + 1, st.id || "", st.name || ""]
        .concat(items.map(function (it) { var v = calc.score(st, it); return v === null ? "" : v; }))
        .concat([total, grade(total), need80(total)]);
    });
    return { headers: ["เลขที่", "รหัส", "ชื่อ-นามสกุล"].concat(heads, ["รวม", "เกรด", "อีกกี่คะแนนได้ 80"]), rows: rows };
  }
  function exportCsv() {
    function cell(v) {
      var s = String(v == null ? "" : v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var d = exportData();
    var text = [d.headers].concat(d.rows).map(function (r) { return r.map(cell).join(","); }).join("\r\n");
    var url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
    var a = h("a");
    a.href = url;
    a.download = ("ตัดเกรด_" + ctx.info.subj + "_ห้อง_" + ctx.info.roomLabel).replace(/[\\/:*?"<>|]/g, "-") + ".csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function exportPdf() {
    var d = exportData();
    window.__printPdf({
      title: "ตารางตัดเกรด " + ctx.info.subj + " ห้อง " + ctx.info.roomLabel,
      subtitle: "นักเรียน " + ctx.students.length + " คน",
      legend: [],
      headers: d.headers.map(function (t, i) { return { t: t, vertical: i > 2 }; }),
      rows: d.rows.map(function (r) { return r.map(function (v, i) { return { t: v, left: i === 2 }; }); }),
      note: ""
    });
  }

  function attach(context) {
    ctx = context;
    if (draft && draftRoom !== roomKey(ctx.room)) draft = null;
    render();
  }

  // ---------- ปุ่ม "ตัดเกรด" ในเมนูห้อง ----------
  var switching = false;
  function setMode(mode) {
    var d = detail();
    if (!d) return;
    if (mode === "grade") d.dataset.mode = "grade";
    else { delete d.dataset.mode; d.removeAttribute("data-gb-old"); draft = null; }
    var title = document.querySelector("#teacher-scores-view h3");
    if (title) title.textContent = mode === "grade" ? "ตัดเกรด" : "ตารางจัดการคะแนน";
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("#teacher-open-jobs,#teacher-open-scores,#teacher-scores-back,#teacher-room-back,.teacher-room-button");
    if (!t || switching) return;
    setMode("");
  }, true);

  var scoresBtn = document.getElementById("teacher-open-scores");
  if (scoresBtn && !document.getElementById("teacher-open-grades")) {
    var b = scoresBtn.cloneNode(true);
    b.id = "teacher-open-grades";
    var spans = b.querySelectorAll("span");
    spans[0].textContent = "A+";
    spans[1].textContent = "ตัดเกรด";
    spans[2].textContent = "รวมคะแนนตามตัวชี้วัด กลางภาค ปลายภาค และออกเกรด";
    b.addEventListener("click", function () {
      if (ctx && window.teacherSelectedRoom && roomKey(ctx.room) !== roomKey(window.teacherSelectedRoom)) {
        ctx = null;
        var p = document.getElementById("teacher-grade-panel");
        if (p) p.remove();
      }
      switching = true;
      try { scoresBtn.click(); } finally { switching = false; }
      setMode("grade");
    });
    scoresBtn.insertAdjacentElement("afterend", b);
  }

  window.GradeBook = { resolve: resolve, attach: attach };
})();
