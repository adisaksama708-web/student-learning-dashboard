/* grade.js — หน้า "ตัดเกรด" ของครู
 * แบ่ง 4 ช่วง: ก่อนกลางภาค / กลางภาค / หลังกลางภาค / ปลายภาค
 * ครูเลือกเองว่าช่องคะแนนไหนเข้าตัวชี้วัดไหน ระบบปรับเป็นคะแนนเต็มของตัวชี้วัดนั้น
 * ค่าตั้งเก็บบนเซิร์ฟเวอร์ (รายการ __grade__: ในตาราง visibility ของห้อง) ทุกเครื่องจึงคิดเกรดตรงกัน
 */
(function () {
  "use strict";

  function f2(v) {
    if (v === null || v === undefined) return "";
    var s = String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s).toFixed(2) : String(v);
  }

  var PREFIX = "__grade__:";
  var SECTIONS = [
    { key: "pre", label: "ก่อนกลางภาค", short: "ก่อนกลางภาค", many: true, bg: "#eef2ff" },
    { key: "mid", label: "กลางภาค", short: "กลางภาค", many: false, bg: "#dbeafe" },
    { key: "post", label: "หลังกลางภาค", short: "หลังกลางภาค", many: true, bg: "#fef3c7" },
    { key: "fin", label: "ปลายภาค", short: "ปลายภาค", many: false, bg: "#fce7f3" }
  ];
  var PARTS = [
    { key: "mid", label: "กลางภาค", ind: "pre", exam: "mid" },
    { key: "final", label: "ปลายภาค", ind: "post", exam: "fin" }
  ];
  var ctx = null;       // ข้อมูลห้องที่เปิดอยู่
  var analyzed = false; // ครูกด "วิเคราะห์" แล้วหรือยัง
  var quiet = false;    // กำลังพิมพ์ในช่องตั้งค่า ไม่ต้องวาดส่วนบนใหม่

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
  function secOf(key) { return SECTIONS.filter(function (s) { return s.key === key; })[0]; }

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
    if (!cfg || !cfg.f) return false;
    if (cfg.v === 2) {
      return !!cfg.p && Object.keys(cfg.p).every(function (k) {
        var x = cfg.p[k];
        return x && Array.isArray(x.ids) && Array.isArray(x.pts) && x.pts.length > 0 && Number(x.full) > Number(x.exam) && Number(x.exam) > 0;
      });
    }
    return !!cfg.s && SECTIONS.every(function (sec) {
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

  // ปรับคะแนนดิบของช่องที่เลือกให้เป็นคะแนนเต็ม max (จำนวนเต็ม)
  function scaled(student, ids, max, f, byId) {
    var raw = 0, full = 0;
    ids.forEach(function (id) { raw += numberIn(student, byId[id]); full += Number(f[id]); });
    // บวก epsilon กันเศษทศนิยมของคอมพิวเตอร์ทำให้ .5 ปัดลง
    return Math.min(max, Math.max(0, Math.round(raw * max / full + 1e-9)));
  }

  // คะแนนเก็บที่ได้: แต่ละงาน (ได้ / เต็ม) x คะแนนที่ครูให้งานนั้น แล้วรวมกัน ไม่ขยายให้เต็มคะแนนเก็บ
  function weighted(student, ids, w, f, byId) {
    var sum = 0;
    ids.forEach(function (id) {
      var ratio = numberIn(student, byId[id]) / Number(f[id]);
      sum += Math.min(1, Math.max(0, ratio)) * Number(w[id]);
    });
    return Math.round(sum + 1e-9);
  }
  function collected(student, x, f, byId) {
    // ค่าที่บันทึกไว้ก่อนมีช่อง "ให้กี่คะแนน" ยังคิดแบบเดิม จนกว่าครูจะบันทึกใหม่
    return x.w ? weighted(student, x.ids, x.w, f, byId) : scaled(student, x.ids, x.full - x.exam, f, byId);
  }

  // กระจายเป็นจำนวนเต็มตามสัดส่วน (วิธีเศษมากสุด) ผลรวมเท่ากับ total เสมอ
  function allocate(total, pts) {
    var sum = pts.reduce(function (a, b) { return a + b; }, 0);
    var raw = pts.map(function (p) { return total * p / sum; });
    var base = raw.map(Math.floor);
    var left = total - base.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (r, i) { return { i: i, f: r - Math.floor(r) }; })
      .sort(function (a, b) { return b.f - a.f || a.i - b.i; })
      .slice(0, Math.max(0, left))
      .forEach(function (o) { base[o.i]++; });
    return base;
  }

  // คืน { items: [{sec, name, m}], scores(student) -> [..], total(student) }
  function makeCalc(cfg, cols) {
    var byId = {};
    cols.forEach(function (c) { byId[String(c.id)] = c; });
    function usable(ids) { return ids.every(function (id) { return byId[id] && Number(cfg.f[id]) > 0; }); }
    var items = [], fns = [], ok = true;
    if (cfg.v === 2) {
      PARTS.forEach(function (part) {
        var x = cfg.p[part.key];
        if (!x) return;
        if (!usable(x.ids) || (x.ex && !byId[x.ex])) { ok = false; return; }
        x.pts.forEach(function (p, i) {
          items.push({ sec: part.ind, name: "ตัวชี้วัด " + (i + 1), m: p });
        });
        fns.push(function (st) {
          return x.ids.length ? allocate(collected(st, x, cfg.f, byId), x.pts) : x.pts.map(function () { return null; });
        });
        items.push({ sec: part.exam, name: "สอบ", m: x.exam });
        // คะแนนสอบใช้ตามที่กรอกจริง ไม่ปรับสัดส่วน
        fns.push(function (st) { return [x.ex ? numberIn(st, byId[x.ex]) : null]; });
      });
    } else {
      SECTIONS.forEach(function (sec) {
        cfg.s[sec.key].forEach(function (it, i) {
          if (!usable(it.c)) { ok = false; return; }
          items.push({ sec: sec.key, name: sec.many ? "ตัวชี้วัด " + (i + 1) : "สอบ", m: it.m });
          fns.push(function (st) { return [it.c.length ? scaled(st, it.c, it.m, cfg.f, byId) : null]; });
        });
      });
    }
    if (!ok) return { state: "broken", cfg: cfg };
    function scores(st) {
      return fns.reduce(function (all, fn) { return all.concat(fn(st)); }, []);
    }
    return {
      state: "ok", cfg: cfg, items: items, scores: scores,
      total: function (st) { return Math.round(scores(st).reduce(function (a, b) { return a + (b || 0); }, 0) * 100) / 100; }
    };
  }

  // state: none = รวม/เกรดคิดจากช่องรวมคะแนน, ok = คิดจากตารางตัดเกรด, broken = ช่องที่ใช้ถูกลบ, unknown = โหลดค่าตั้งไม่ได้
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
  function fullKey() { return "teacherGradeFull:" + roomKey(ctx.room); }
  function fulls() {
    var f = {}, saved = {};
    ctx.cols.forEach(function (c) { var g = guessFull(c.title); if (g) f[String(c.id)] = g; });
    if (ctx.calc.cfg) Object.keys(ctx.calc.cfg.f).forEach(function (id) { f[id] = ctx.calc.cfg.f[id]; });
    try { saved = JSON.parse(localStorage.getItem(fullKey()) || "{}") || {}; } catch (e) {}
    Object.keys(saved).forEach(function (id) { if (Number(saved[id]) > 0) f[id] = Number(saved[id]); });
    // คะแนนเต็มที่ครูตั้งไว้ที่การ์ดในหน้าจัดการคะแนน ใช้ก่อนทุกอย่าง
    ctx.cols.forEach(function (c) { var v = window.ScoreFull && window.ScoreFull.get(ctx.room, c.title); if (v) f[String(c.id)] = v; });
    return f;
  }
  function setFull(id, v) {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(fullKey()) || "{}") || {}; } catch (e) {}
    if (Number(v) > 0) saved[id] = Number(v); else delete saved[id];
    try { localStorage.setItem(fullKey(), JSON.stringify(saved)); } catch (e) {}
  }
  function colTitle(id) {
    var c = ctx.cols.filter(function (x) { return String(x.id) === id; })[0];
    return c ? c.title : id;
  }
  function grade(total) { return ctx.grade(total); }
  function need80(total) { return ctx.need80(total); }

  // อ่านสิ่งที่ครูติ๊กไว้ในการ์ดกลางภาค/ปลายภาค แล้วแปลงเป็นค่าตั้งของตารางตัดเกรด
  function fromCards() {
    var cards = window.ExamSplit && window.ExamSplit.config();
    var out = { cfg: null, problems: [], f: fulls(), parts: {}, block: false };
    if (!cards) return out;
    var p = {}, f = {}, any = false;
    PARTS.forEach(function (part) {
      var c = cards[part.key], L = part.label;
      var before = part.key === "mid" ? "ก่อนกลางภาค" : "หลังกลางภาค";
      if (!c.full || !c.exam) { out.problems.push(L + ": กรอกคะแนน" + before + "และคะแนน" + L + "ในการ์ดตั้งค่าคะแนน"); return; }
      if (!c.ids.length) { out.problems.push(L + ": ติ๊กงานที่เป็นคะแนนเก็บ" + before + "ในการ์ดตัดคะแนนตามตัวชี้วัด"); return; }
      var cf = c.full - c.exam, pts;
      if (c.ind.length) {
        pts = c.ind.map(function (x) { return x.pts; });
        var s = pts.reduce(function (a, b) { return a + b; }, 0);
        if (s !== cf) { out.problems.push(L + ": ตัวชี้วัดรวมได้ " + s + " แต่คะแนนเก็บคือ " + cf + " แก้ที่ปุ่มตัวชี้วัดในการ์ด"); return; }
      } else {
        var n = Math.min(3, cf), each = Math.floor(cf / n), extra = cf - each * n;
        pts = [];
        for (var i = 0; i < n; i++) pts.push(each + (i < extra ? 1 : 0));
      }
      var noFull = c.ids.filter(function (id) { return !(out.f[id] > 0); });
      if (noFull.length) { out.problems.push(L + ": ใส่คะแนนเต็มของช่อง " + noFull.map(colTitle).join(", ")); return; }
      var sumW = pickedSum(c), w = {};
      if (sumW > cf) {
        out.problems.push(L + ": งานที่เลือกรวม " + sumW + " คะแนน เกินคะแนนเก็บ " + cf + " ลดคะแนนที่ให้บางงานลงก่อน");
        out.block = true;
        return;
      }
      if (sumW < cf) out.problems.push(L + ": งานที่เลือกรวม " + sumW + " จากคะแนนเก็บ " + cf + " ยังขาดอีก " + Math.round((cf - sumW) * 100) / 100 + " คะแนน");
      c.ids.forEach(function (id) { w[id] = weightOf(c, id); });
      var ex = c.examCol || "";
      if (!ex) out.problems.push(L + ": ยังไม่ได้เลือกคะแนนสอบ" + L + "ในการ์ดเลือกคะแนนสอบ ตอนนี้คะแนนสอบยังว่าง");
      else {
        var exCol = ctx.cols.filter(function (x) { return String(x.id) === ex; })[0];
        var over = exCol ? ctx.students.filter(function (st) { return numberIn(st, exCol) > c.exam; }).length : 0;
        if (over) out.problems.push(L + ": มี " + over + " คนที่คะแนนสอบมากกว่า " + c.exam + " ลองเช็กช่อง " + colTitle(ex));
      }
      c.ids.forEach(function (id) { f[id] = out.f[id]; });
      p[part.key] = { full: c.full, exam: c.exam, ids: c.ids.slice(), w: w, ex: ex, pts: pts };
      out.parts[part.key] = p[part.key];
      any = true;
    });
    if (any) out.cfg = { v: 2, p: p, f: f };
    return out;
  }

  // ให้ป๊อปอัปตัวชี้วัดของเครื่องมือเดิมได้ตัวเลขเดียวกับตารางนี้
  function indicatorScores(student, pk) {
    if (!ctx) return null;
    var x = fromCards().parts[pk];
    if (!x) return null;
    var byId = {}, f = fulls();
    ctx.cols.forEach(function (c) { byId[String(c.id)] = c; });
    return allocate(collected(student, x, f, byId), x.pts);
  }

  // คะแนนที่ครูให้งานนี้ (ถ้ายังไม่ได้ใส่ ใช้คะแนนเต็มจากชื่องาน)
  function weightOf(part, id) {
    if (part.w && Number(part.w[id]) > 0) return Number(part.w[id]);
    var f = ctx ? fulls()[id] : null;
    return f > 0 ? f : null;
  }
  function pickedSum(c) {
    return Math.round(c.ids.reduce(function (a, id) { return a + (weightOf(c, id) || 0); }, 0) * 100) / 100;
  }
  function pickedInfo(pk) {
    var cards = window.ExamSplit && window.ExamSplit.config();
    if (!ctx || !cards) return null;
    var c = cards[pk], s = pickedSum(c), cf = c.full && c.exam ? c.full - c.exam : null;
    if (!cf) return { tone: "no", text: "เลือกไปแล้ว " + s + " คะแนน" };
    if (s === cf) return { tone: "ok", text: "เลือกไปแล้ว " + s + " จาก " + cf + " คะแนน ครบแล้ว" };
    if (s < cf) return { tone: "no", text: "เลือกไปแล้ว " + s + " จาก " + cf + " คะแนน · ยังขาดอีก " + Math.round((cf - s) * 100) / 100 };
    return { tone: "over", text: "เลือกไปแล้ว " + s + " จาก " + cf + " คะแนน · เกินมา " + Math.round((s - cf) * 100) / 100 + " ลดคะแนนที่ให้บางงานลงก่อน" };
  }
  function partProblem(pk) {
    var cards = window.ExamSplit && window.ExamSplit.config();
    if (!ctx || !cards) return null;
    var live = fromCards();
    if (live.parts[pk]) return null;
    var L = pk === "mid" ? "กลางภาค" : "ปลายภาค";
    return live.problems.filter(function (t) { return t.indexOf(L + ":") === 0; })[0] || null;
  }

  // ---------- หน้าตา ----------
  var css = [
    "#teacher-room-detail:not([data-mode=grade]) #teacher-grade-panel,#teacher-room-detail:not([data-mode=grade]) #teacher-grade-result,#teacher-room-detail:not([data-mode=grade]) #teacher-exam-split-panel{display:none!important}",
    "#teacher-room-detail[data-gb-calc] #teacher-scores-control-panel::after{content:'ห้องนี้ใช้คะแนนรวมจากหน้าตัดเกรดอยู่ ช่องรวมคะแนนจึงยังไม่มีผล เปลี่ยนกลับได้ในหน้าตัดเกรด';display:block;padding:0 1rem .75rem;font-size:.78rem;color:#92400e}",
    "#teacher-room-detail[data-mode=grade] #teacher-scores-view:not(.hidden){display:flex!important;flex-direction:column}",
    "#teacher-room-detail[data-mode=grade] #teacher-scores-view>:first-child{order:-3}",
    "#teacher-room-detail[data-mode=grade] #teacher-grade-panel{order:-2}",
    "#teacher-room-detail[data-mode=grade] #teacher-exam-split-panel{order:-1}",
    "#teacher-room-detail[data-mode=grade] #teacher-scores-view>*:not(:first-child):not(#teacher-grade-panel):not(#teacher-grade-result):not(#teacher-exam-split-panel){display:none!important}",
    "#teacher-exam-split-panel .es-scorerow{display:none!important}",
    "#teacher-exam-split-panel .es-body>.es-row:last-child{display:none!important}",
    "#teacher-grade-panel,#teacher-grade-result{font-size:.88rem;color:#1f2937}",
    ".gb-card{box-sizing:border-box;border:1.5px solid #ddd6fe;border-radius:1.1rem;background:#faf8ff;padding:1rem;margin-bottom:.9rem}",
    ".gb-h{margin:0 0 .75rem;font-size:1.05rem;font-weight:600;color:#4c1d95}",
    ".gb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(10rem,100%),1fr));gap:.6rem}",
    ".gb-field{display:flex;flex-direction:column;gap:.35rem;padding:.65rem;border-radius:.8rem;font-weight:600}",
    ".gb-field input,.gb-field select{box-sizing:border-box;width:100%;min-height:2.6rem;padding:.4rem .6rem;border:1.5px solid #ddd6fe;border-radius:.6rem;background:#fff;font:inherit;font-weight:500}",
    ".gb-field input{text-align:center;font-size:1.05rem}",
    ".gb-field select{min-width:0;text-overflow:ellipsis}",
    ".gb-total{margin:.75rem 0 0;padding:.6rem .9rem;border-radius:.8rem;font-weight:600;text-align:center}",
    ".gb-total.ok{background:#dcfce7;color:#166534}.gb-total.no{background:#fef3c7;color:#92400e}.gb-total.over{background:#fef2f2;color:#991b1b}",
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
    ".gb-table .nm{text-align:left;min-width:9rem;white-space:nowrap}",
    "#teacher-scores-head th:nth-child(3),#teacher-scores-body td:nth-child(3),#teacher-scores-body td:nth-child(3) *{white-space:nowrap}",
    "#teacher-room-detail[data-mode=grade] #teacher-exam-split-panel{box-sizing:border-box;border:1.5px solid #ddd6fe;border-radius:1.1rem;background:#faf8ff;padding:1rem;margin-bottom:.9rem}",
    "#teacher-room-detail[data-mode=grade] #teacher-exam-split-panel{grid-template-columns:repeat(2,minmax(0,1fr))!important}",
    "@media (max-width:640px){#teacher-room-detail[data-mode=grade] #teacher-exam-split-panel{grid-template-columns:minmax(0,1fr)!important}}",
    "#teacher-room-detail[data-mode=grade] #teacher-exam-split-panel::before{content:'ตัดคะแนนตามตัวชี้วัด';grid-column:1/-1;display:block;font-size:1.05rem;font-weight:600;color:#4c1d95}",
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

  function detail() { return document.getElementById("teacher-room-detail"); }
  function panels() {
    var top = document.getElementById("teacher-grade-panel");
    var res = document.getElementById("teacher-grade-result");
    if (top && res) return { top: top, res: res };
    if (!document.getElementById("gb-style")) {
      var st = h("style");
      st.id = "gb-style";
      st.textContent = css;
      document.head.appendChild(st);
    }
    var view = document.getElementById("teacher-scores-view");
    top = h("div"); top.id = "teacher-grade-panel";
    res = h("div"); res.id = "teacher-grade-result";
    view.insertBefore(top, view.children[1] || null);
    view.appendChild(res);
    return { top: top, res: res };
  }

  function render() {
    var p = panels();
    renderTop(p.top);
    renderResult(p.res);
  }

  function renderTop(p) {
    var cards = window.ExamSplit && window.ExamSplit.config();
    p.replaceChildren();
    if (!cards) return;

    // ข้อ 1: แบ่งคะแนนภาพรวม
    var c1 = p.appendChild(h("div", "gb-card"));
    c1.appendChild(h("h4", "gb-h", "ตั้งค่าคะแนน"));
    var grid = c1.appendChild(h("div", "gb-grid"));
    var inputs = {};
    [["pre", "คะแนนก่อนกลางภาค", cards.mid.collect], ["mid", "คะแนนกลางภาค", cards.mid.exam],
     ["post", "คะแนนหลังกลางภาค", cards.final.collect], ["fin", "คะแนนปลายภาค", cards.final.exam]].forEach(function (x) {
      var lab = grid.appendChild(h("label", "gb-field"));
      lab.style.background = secOf(x[0]).bg;
      lab.appendChild(h("span", "", x[1]));
      var i = lab.appendChild(h("input"));
      i.type = "number"; i.min = "1"; i.step = "1"; i.inputMode = "numeric";
      i.value = x[2] || "";
      inputs[x[0]] = i;
      i.addEventListener("input", function () {
        analyzed = false;
        quiet = true;
        try {
          if (x[0] === "pre" || x[0] === "mid") window.ExamSplit.setPart("mid", inputs.pre.value, inputs.mid.value);
          else window.ExamSplit.setPart("final", inputs.post.value, inputs.fin.value);
        } finally { quiet = false; }
        updateTotal();
        renderResult(panels().res);
      });
    });
    var tot = c1.appendChild(h("p", "gb-total"));
    tot.setAttribute("aria-live", "polite");
    function updateTotal() {
      var s = Object.keys(inputs).reduce(function (a, k) { return a + (Math.floor(Number(inputs[k].value)) > 0 ? Math.floor(Number(inputs[k].value)) : 0); }, 0);
      tot.className = "gb-total " + (s === 100 ? "ok" : s < 100 ? "no" : "over");
      tot.textContent = s === 100 ? "รวม 100 คะแนน ครบแล้ว" : s < 100 ? "รวม " + s + " คะแนน · ยังขาดอีก " + (100 - s) + " คะแนน" : "รวม " + s + " คะแนน · เกินมา " + (s - 100) + " คะแนน";
    }
    updateTotal();

    // ข้อ 2: ช่องไหนคือคะแนนสอบ
    var c2 = p.appendChild(h("div", "gb-card"));
    c2.appendChild(h("h4", "gb-h", "เลือกคะแนนสอบกลางภาคและปลายภาค"));
    var g2 = c2.appendChild(h("div", "gb-grid"));
    PARTS.forEach(function (part) {
      var lab = g2.appendChild(h("label", "gb-field"));
      lab.style.background = secOf(part.exam).bg;
      lab.appendChild(h("span", "", "คะแนนสอบ" + part.label));
      var sel = lab.appendChild(h("select"));
      sel.appendChild(h("option", "", "— เลือกช่องคะแนน —")).value = "";
      var other = cards[part.key === "mid" ? "final" : "mid"].examCol;
      ctx.cols.forEach(function (col) {
        var id = String(col.id);
        if (id === other || cards.mid.ids.indexOf(id) !== -1 || cards.final.ids.indexOf(id) !== -1) return;
        sel.appendChild(h("option", "", col.title)).value = id;
      });
      sel.value = cards[part.key].examCol || "";
      sel.addEventListener("change", function () {
        analyzed = false;
        window.ExamSplit.setExamCol(part.key, sel.value);
      });
    });

  }

  function renderResult(p) {
    var saved = ctx.calc, live = fromCards(), cards = window.ExamSplit && window.ExamSplit.config();
    p.replaceChildren();
    detail().toggleAttribute("data-gb-calc", saved.state === "ok");

    // ช่องที่ติ๊กแต่ชื่อไม่บอกคะแนนเต็ม ต้องให้ครูใส่
    if (cards) {
      var need = cards.mid.ids.concat(cards.final.ids).filter(function (id) {
        var col = ctx.cols.filter(function (x) { return String(x.id) === id; })[0];
        return col && !guessFull(col.title) && !(window.ScoreFull && window.ScoreFull.get(ctx.room, col.title));
      });
      if (need.length) {
        var box = p.appendChild(h("div", "gb-card"));
        box.appendChild(h("h4", "gb-h", "คะแนนเต็มของช่องเหล่านี้คือเท่าไหร่"));
        var g = box.appendChild(h("div", "gb-grid"));
        need.forEach(function (id) {
          var lab = g.appendChild(h("label", "gb-field"));
          lab.appendChild(h("span", "", colTitle(id)));
          var f = lab.appendChild(h("input"));
          f.type = "number"; f.min = "0"; f.step = "any";
          f.value = live.f[id] == null ? "" : live.f[id];
          f.addEventListener("change", function () { analyzed = false; setFull(id, f.value); renderResult(panels().res); });
        });
      }
    }

    p = p.appendChild(h("div", "gb-card"));
    p.appendChild(h("h4", "gb-h", "ตารางคะแนน"));
    var bar = p.appendChild(h("div", "gb-bar"));
    bar.appendChild(btn("วิเคราะห์", "gb-btn pri", function () { analyzed = true; renderResult(panels().res); }));
    var calc = analyzed && live.cfg ? makeCalc(live.cfg, ctx.cols) : null;
    if (calc) {
      bar.appendChild(h("span", "gb-sp"));
      bar.appendChild(btn("ส่งออก PDF", "gb-btn", exportPdf));
      bar.appendChild(btn("ส่งออก Excel", "gb-btn", exportExcel));
    }

    if (saved.state === "unknown") {
      p.appendChild(h("p", "gb-msg err", "โหลดการตั้งค่าตัดเกรดไม่ได้ ระบบจะไม่แก้คะแนนรวมและเกรดจนกว่าจะโหลดได้ ลองกลับไปเมนูแล้วเข้าใหม่"));
    } else if (saved.state === "broken") {
      p.appendChild(h("p", "gb-msg err", "มีช่องคะแนนที่ใช้ตัดเกรดถูกลบไป ระหว่างนี้ระบบจะไม่แก้คะแนนรวมและเกรด บันทึกตารางใหม่ หรือกลับไปใช้ช่องรวมคะแนน"));
    }
    if (analyzed) live.problems.forEach(function (t) { p.appendChild(h("p", "gb-msg warn", t)); });
    if (calc) p.appendChild(buildTable(calc));

    var row = p.appendChild(h("div", "gb-bar"));
    row.style.marginTop = ".8rem";
    var same = saved.state === "ok" && live.cfg && JSON.stringify(live.cfg) === JSON.stringify(saved.cfg);
    if (saved.state === "none") {
      row.appendChild(h("span", "gb-none", "ตอนนี้รวมและเกรดที่นักเรียนเห็น ยังคิดจากช่องรวมคะแนนในหน้าจัดการคะแนน"));
    } else if (saved.state === "ok") {
      row.appendChild(h("span", "gb-none", same || !live.cfg ? "ตอนนี้รวมและเกรดที่นักเรียนเห็น คิดจากหน้าตัดเกรด" : "ที่ตั้งไว้ตอนนี้ต่างจากที่บันทึกไว้ นักเรียนยังเห็นเกรดชุดเดิม"));
    }
    if (calc && !same && !live.block && saved.state !== "unknown") {
      var sb = row.appendChild(btn("ใช้ตารางนี้เป็นเกรดที่นักเรียนเห็น", "gb-btn", function () { save(sb, live.cfg); }));
    }
    if (saved.state === "ok" || saved.state === "broken") {
      var rb = row.appendChild(btn("กลับไปใช้ช่องรวมคะแนน", "gb-btn", function () { revert(rb); }));
    }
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
    SECTIONS.forEach(function (sec) {
      var list = calc.items.filter(function (it) { return it.sec === sec.key; });
      if (!list.length) return;
      th(r1, sec.label, 0, list.length).style.background = sec.bg;
      list.forEach(function (it) {
        var c = th(r2, "");
        c.style.background = sec.bg;
        c.appendChild(document.createTextNode(it.name));
        c.appendChild(h("br"));
        c.appendChild(document.createTextNode(f2(it.m)));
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
      calc.scores(st).forEach(function (v) {
        tr.appendChild(h("td", v === null ? "na" : "", v === null ? "–" : f2(v)));
      });
      tr.appendChild(h("td", "sum", f2(total)));
      tr.appendChild(h("td", "sum", grade(total)));
      tr.appendChild(h("td", "sum", f2(need80(total))));
    });
    return wrap;
  }

  function confirmChange(totalOf, lead, notes) {
    var changed = 0;
    ctx.students.forEach(function (st) {
      if (grade(totalOf(st)) !== grade(ctx.currentTotal(st))) changed++;
    });
    return confirm(lead + " และนักเรียนจะเห็นทันที\n\n" +
      (notes && notes.length ? "ยังไม่ครบ:\n- " + notes.join("\n- ") + "\n\n" : "") +
      (changed ? "เกรดจะเปลี่ยนจากตอนนี้ " + changed + " คน จาก " + ctx.students.length + " คน" : "เกรดของทุกคนเท่าเดิม") +
      "\n\nทำเลยไหม");
  }

  function save(button, cfg) {
    var next = makeCalc(cfg, ctx.cols);
    if (next.state !== "ok") { alert("ยังบันทึกไม่ได้ ตรวจช่องคะแนนที่เลือกอีกครั้ง"); return; }
    if (!confirmChange(next.total, "คะแนนรวมและเกรดของห้องนี้จะคิดจากตารางนี้แทนช่องรวมคะแนน", fromCards().problems)) return;
    button.disabled = true;
    button.textContent = "กำลังบันทึก...";
    publish(ctx.room, cfg).then(function () {
      return ctx.reload();
    }).catch(function (e) {
      button.disabled = false;
      alert("บันทึกไม่สำเร็จ: " + (e.message || e));
      render();
    });
  }

  function revert(button) {
    if (!confirmChange(ctx.sumTotal, "คะแนนรวมและเกรดของห้องนี้จะกลับไปคิดจากช่องรวมคะแนน")) return;
    var room = ctx.room;
    button.disabled = true;
    supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) }).then(function (vis) {
      return Promise.all(((vis && vis.hidden) || []).map(String).filter(function (t) {
        return t.indexOf(PREFIX) === 0;
      }).map(function (t) {
        return supabaseRpc("dash_teacher_set_score_visibility", {
          p_token: sessionStorage.getItem("teacherToken") || "",
          p_subject: room.subject, p_room: String(room.room), p_col_title: t, p_is_hidden: false
        }).then(function (res) {
          if (res && res.success === false) throw new Error(res.message || "บันทึกไม่สำเร็จ");
        });
      }));
    }).then(function () {
      return ctx.reload();
    }).catch(function (e) {
      button.disabled = false;
      alert("เปลี่ยนไม่สำเร็จ: " + (e.message || e));
    });
  }

  // ---------- ส่งออก ----------
  function exportData() {
    var calc = makeCalc(fromCards().cfg, ctx.cols);
    var heads = calc.items.map(function (it) {
      var sec = secOf(it.sec);
      return sec.short + (sec.many ? " " + it.name : " (สอบ)") + " [" + f2(it.m) + "]";
    });
    var rows = ctx.students.map(function (st, i) {
      var total = calc.total(st);
      return [ctx.number(st) || i + 1, st.id || "", st.name || ""]
        .concat(calc.scores(st).map(function (v) { return v === null ? "" : f2(v); }))
        .concat([f2(total), grade(total), f2(need80(total))]);
    });
    return { headers: ["เลขที่", "รหัส", "ชื่อ-นามสกุล"].concat(heads, ["รวม", "เกรด", "อีกกี่คะแนนได้ 80"]), rows: rows };
  }
  function exportExcel() {
    if (!window.XLSX) { exportCsv(); return; }
    var d = exportData(), X = window.XLSX;
    var rows = d.rows.map(function (r) {
      return r.map(function (v, i) { return i > 2 && v !== "" && !isNaN(v) ? Number(v) : v; });
    });
    var ws = X.utils.aoa_to_sheet([d.headers].concat(rows));
    // เลขคะแนนแสดงทศนิยม 2 ตำแหน่ง ยกเว้นคอลัมน์เกรด
    var gradeIdx = d.headers.length - 2;
    Object.keys(ws).forEach(function (k) {
      if (k[0] === "!" || ws[k].t !== "n") return;
      var ci = X.utils.decode_cell(k).c;
      if (ci > 2 && ci !== gradeIdx) ws[k].z = "0.00";
    });
    ws["!cols"] = d.headers.map(function (t, i) { return { wch: i === 2 ? 26 : i < 2 ? 10 : 16 }; });
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, "ตัดเกรด");
    X.writeFile(wb, ("ตัดเกรด_" + ctx.info.subj + "_ห้อง_" + ctx.info.roomLabel).replace(/[\\/:*?"<>|]/g, "-") + ".xlsx");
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
    if (ctx && roomKey(ctx.room) !== roomKey(context.room)) analyzed = false;
    ctx = context;
    render();
  }
  function showResult() {
    if (!ctx) return;
    analyzed = true;
    var res = panels().res;
    renderResult(res);
    res.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function refresh() { if (ctx && !quiet) { analyzed = false; render(); } }

  // ---------- ปุ่ม "ตัดเกรด" ในเมนูห้อง ----------
  var switching = false;
  function setMode(mode) {
    var d = detail();
    if (!d) return;
    if (mode === "grade") d.dataset.mode = "grade";
    else { delete d.dataset.mode; analyzed = false; }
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
        ["teacher-grade-panel", "teacher-grade-result"].forEach(function (id) {
          var p = document.getElementById(id);
          if (p) p.remove();
        });
      }
      switching = true;
      try { scoresBtn.click(); } finally { switching = false; }
      setMode("grade");
    });
    scoresBtn.insertAdjacentElement("afterend", b);
  }

  window.GradeBook = { resolve: resolve, attach: attach, refresh: refresh, showResult: showResult, indicatorScores: indicatorScores, weightOf: weightOf, pickedInfo: pickedInfo, partProblem: partProblem };
})();
