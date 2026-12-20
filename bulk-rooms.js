// จัดการทุกห้อง: (1) ประกาศป๊อปอัปถึงนักเรียนหลายห้อง (2) ใช้ค่าตั้งของห้องหนึ่งกับห้องอื่นของวิชา
// ต้องโหลดหลัง script.js (ใช้ window.RoomKV, window.ScoreFull, window.SumCfg, __SUPABASE_RPC)
(function () {
  "use strict";

  var CSS = [
    ".bulk-card{background:#fff;border:1px solid #e9d5ff;border-radius:1rem;padding:1rem 1.25rem;margin-bottom:1rem;box-shadow:0 1px 2px rgba(0,0,0,.04)}",
    ".bulk-card h2{font-size:1.05rem;font-weight:700;color:#1f2937;margin:0 0 .25rem}",
    ".bulk-card p{font-size:.85rem;color:#6b7280;margin:0 0 .75rem}",
    ".bulk-actions{display:flex;flex-wrap:wrap;gap:.5rem}",
    ".bulk-btn{border:1px solid #d8b4fe;background:#fff;color:#7e22ce;border-radius:.6rem;padding:.5rem .9rem;font:inherit;font-size:.9rem;cursor:pointer}",
    ".bulk-btn:hover{background:#faf5ff}",
    ".bulk-btn.is-primary{background:#7e22ce;color:#fff;border-color:#7e22ce}",
    ".bulk-btn.is-primary:hover{background:#6b21a8}",
    ".bulk-btn.is-danger{color:#b91c1c;border-color:#fecaca}",
    ".bulk-btn:disabled{opacity:.5;cursor:not-allowed}",
    ".bulk-layer{position:fixed;inset:0;z-index:9999;background:rgba(17,24,39,.5);display:flex;align-items:flex-start;justify-content:center;padding:1rem;overflow:auto}",
    ".bulk-box{background:#fff;border-radius:1rem;width:100%;max-width:38rem;margin:auto;padding:1.25rem;box-shadow:0 10px 40px rgba(0,0,0,.25)}",
    ".bulk-box h3{font-size:1.1rem;font-weight:700;margin:0 0 .75rem;color:#1f2937}",
    ".bulk-field{display:block;margin:.6rem 0}",
    ".bulk-field>span{display:block;font-size:.8rem;color:#6b7280;margin-bottom:.2rem}",
    ".bulk-field input[type=text],.bulk-field textarea,.bulk-field select{width:100%;box-sizing:border-box;border:1px solid #d1d5db;border-radius:.6rem;padding:.5rem .7rem;font:inherit;font-size:.92rem}",
    ".bulk-field textarea{min-height:6.5rem;resize:vertical}",
    ".bulk-rooms{border:1px solid #e5e7eb;border-radius:.7rem;padding:.5rem .7rem;max-height:14rem;overflow:auto}",
    ".bulk-subj{font-weight:600;font-size:.88rem;margin:.35rem 0 .15rem;display:flex;gap:.4rem;align-items:center}",
    ".bulk-room{display:flex;gap:.45rem;align-items:baseline;font-size:.88rem;padding:.1rem 0 .1rem 1.2rem}",
    ".bulk-room small{color:#6b7280;font-size:.75rem}",
    ".bulk-log{font-size:.84rem;margin:.6rem 0 0;padding:0;list-style:none;max-height:11rem;overflow:auto}",
    ".bulk-log li{padding:.12rem 0}",
    ".bulk-ok{color:#15803d}.bulk-bad{color:#b91c1c}.bulk-warn{color:#a16207}",
    ".bulk-foot{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end;margin-top:1rem}",
    ".bulk-bar{height:.5rem;background:#f3e8ff;border-radius:99px;overflow:hidden;margin-top:.6rem}",
    ".bulk-bar>i{display:block;height:100%;width:0;background:#7e22ce;transition:width .2s}",
    ".bulk-hint{font-size:.78rem;color:#6b7280}",
    ".ann-layer{position:fixed;inset:0;z-index:10000;background:rgba(17,24,39,.55);display:flex;align-items:center;justify-content:center;padding:1rem}",
    ".ann-box{background:#fff;border-radius:1.2rem;max-width:26rem;width:100%;padding:1.4rem 1.3rem 1.2rem;box-shadow:0 16px 50px rgba(0,0,0,.3);text-align:center}",
    ".ann-icon{width:3rem;height:3rem;border-radius:50%;background:#f3e8ff;color:#7e22ce;display:flex;align-items:center;justify-content:center;font-size:1.5rem;margin:0 auto .6rem}",
    ".ann-title{font-size:1.15rem;font-weight:700;color:#1f2937;margin:0 0 .5rem}",
    ".ann-text{font-size:.98rem;color:#374151;line-height:1.6;white-space:pre-wrap;word-break:break-word;text-align:left;max-height:50vh;overflow:auto;margin:0 0 1rem}",
    ".ann-ok{border:0;background:#7e22ce;color:#fff;border-radius:.8rem;padding:.6rem 1.6rem;font:inherit;font-size:.98rem;cursor:pointer}"
  ].join("");

  function injectCss() {
    if (document.getElementById("bulk-rooms-css")) return;
    var st = document.createElement("style");
    st.id = "bulk-rooms-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function rpc(fn, params) { return window.__SUPABASE_RPC(fn, params); }
  function token() { return sessionStorage.getItem("teacherToken") || ""; }
  function roomKey(r) { return r.subject + "|" + r.room; }
  function subjectLabel(s) { return (window.teacherSubjectLabels || {})[s] || s; }
  function allRooms() {
    return (window.teacherRoomData || []).map(function (r) {
      return { subject: r.subject, room: String(r.room), label: String(r.roomLabel || r.room) };
    });
  }
  function roomName(r) { return subjectLabel(r.subject) + " ห้อง " + r.label; }
  function roomObj(r) { return { subject: r.subject, room: r.room }; }

  // ---------- ป๊อปอัปฝั่งนักเรียน ----------
  var ANN = "ann";
  function seenKey(subject, room) { return "annSeen:" + subject + ":" + room; }

  function readAnn(hidden) {
    var a = window.RoomKV ? window.RoomKV.read(hidden, ANN) : null;
    if (!a || a.off || !String(a.text || "").trim()) return null;
    if (a.exp && Date.now() > Number(a.exp)) return null;
    return a;
  }

  function showPopup(a, onClose) {
    injectCss();
    var layer = h("div", "ann-layer");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    var box = h("div", "ann-box");
    box.appendChild(h("div", "ann-icon", "📢"));
    box.appendChild(h("h3", "ann-title", a.title ? String(a.title) : "ประกาศจากครู"));
    box.appendChild(h("p", "ann-text", String(a.text)));
    var ok = h("button", "ann-ok", "รับทราบ");
    ok.type = "button";
    function close() {
      document.removeEventListener("keydown", onKey);
      layer.remove();
      if (onClose) onClose();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    ok.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    box.appendChild(ok);
    layer.appendChild(box);
    document.body.appendChild(layer);
    ok.focus();
  }

  window.Announce = {
    read: readAnn,
    // เรียกจากหน้านักเรียนหลังโหลดรายการ visibility ของห้อง: แสดงครั้งเดียวต่อประกาศต่อเครื่อง
    maybeShow: function (subject, room, hidden) {
      var a = readAnn(hidden);
      if (!a) return;
      var seen = null;
      try { seen = localStorage.getItem(seenKey(subject, room)); } catch (e) {}
      if (seen && seen === String(a.id)) return;
      if (document.querySelector(".ann-layer")) return;
      showPopup(a, function () {
        try { localStorage.setItem(seenKey(subject, room), String(a.id)); } catch (e) {}
      });
    },
    preview: function (a) { showPopup(a); }
  };

  // ---------- ส่วนประกอบฝั่งครู ----------
  function openModal(title) {
    injectCss();
    var layer = h("div", "bulk-layer");
    var box = h("div", "bulk-box");
    box.setAttribute("role", "dialog");
    box.appendChild(h("h3", "", title));
    layer.appendChild(box);
    document.body.appendChild(layer);
    var m = {
      layer: layer, box: box, busy: false,
      close: function () { if (m.busy && !confirm("กำลังทำงานอยู่ ปิดหน้าต่างตอนนี้ไหม? (งานที่ส่งไปแล้วจะไม่ถูกยกเลิก)")) return; layer.remove(); }
    };
    layer.addEventListener("mousedown", function (e) { if (e.target === layer) m.close(); });
    return m;
  }

  function field(label, control, asDiv) {
    var l = h(asDiv ? "div" : "label", "bulk-field");
    l.appendChild(h("span", "", label));
    l.appendChild(control);
    return l;
  }

  // รายการห้องแบบติ๊กเลือก จัดกลุ่มตามวิชา
  function roomPicker(opts) {
    opts = opts || {};
    var wrap = h("div", "bulk-rooms");
    var boxes = [];
    var notes = {};
    var rooms = opts.rooms || allRooms();
    var master = h("input"); master.type = "checkbox";
    var mrow = h("label", "bulk-subj"); mrow.appendChild(master); mrow.appendChild(h("span", "", "ทุกห้อง"));
    wrap.appendChild(mrow);
    var bySubj = {}, order = [];
    rooms.forEach(function (r) { if (!bySubj[r.subject]) { bySubj[r.subject] = []; order.push(r.subject); } bySubj[r.subject].push(r); });
    function changed() {
      master.checked = boxes.length > 0 && boxes.every(function (b) { return b.cb.checked; });
      if (opts.onChange) opts.onChange();
    }
    order.forEach(function (s) {
      var sub = h("input"); sub.type = "checkbox";
      var srow = h("label", "bulk-subj"); srow.appendChild(sub); srow.appendChild(h("span", "", subjectLabel(s)));
      wrap.appendChild(srow);
      var mine = [];
      bySubj[s].forEach(function (r) {
        var cb = h("input"); cb.type = "checkbox";
        cb.checked = opts.checked ? !!opts.checked(r) : false;
        cb.disabled = opts.disabled ? !!opts.disabled(r) : false;
        var row = h("label", "bulk-room");
        row.appendChild(cb); row.appendChild(h("span", "", "ห้อง " + r.label));
        var note = h("small", "", "");
        row.appendChild(note); notes[roomKey(r)] = note;
        wrap.appendChild(row);
        var item = { r: r, cb: cb };
        boxes.push(item); mine.push(item);
        cb.addEventListener("change", function () {
          sub.checked = mine.every(function (b) { return b.cb.checked || b.cb.disabled; });
          changed();
        });
      });
      sub.checked = mine.length > 0 && mine.every(function (b) { return b.cb.checked || b.cb.disabled; });
      sub.addEventListener("change", function () {
        mine.forEach(function (b) { if (!b.cb.disabled) b.cb.checked = sub.checked; });
        changed();
      });
    });
    master.addEventListener("change", function () {
      boxes.forEach(function (b) { if (!b.cb.disabled) b.cb.checked = master.checked; });
      wrap.querySelectorAll(".bulk-subj input").forEach(function (x) { if (x !== master) x.checked = master.checked; });
      changed();
    });
    master.checked = boxes.length > 0 && boxes.every(function (b) { return b.cb.checked; });
    if (!rooms.length) wrap.appendChild(h("p", "bulk-hint", "ยังไม่มีข้อมูลห้อง ให้รอให้หน้าครูโหลดเสร็จแล้วเปิดใหม่"));
    return {
      el: wrap,
      selected: function () { return boxes.filter(function (b) { return b.cb.checked && !b.cb.disabled; }).map(function (b) { return b.r; }); },
      note: function (r, text) { if (notes[roomKey(r)]) notes[roomKey(r)].textContent = text ? " · " + text : ""; }
    };
  }

  function progressUi(box) {
    var bar = h("div", "bulk-bar"); var fill = h("i"); bar.appendChild(fill);
    var status = h("p", "bulk-hint", "");
    var log = h("ul", "bulk-log");
    box.appendChild(bar); box.appendChild(status); box.appendChild(log);
    return {
      set: function (i, n, text) { fill.style.width = Math.round((i / n) * 100) + "%"; status.textContent = text || ""; },
      add: function (cls, text) { var li = h("li", cls, text); log.appendChild(li); log.scrollTop = log.scrollHeight; },
      clear: function () { log.replaceChildren(); fill.style.width = "0"; status.textContent = ""; }
    };
  }

  // ---------- ประกาศถึงนักเรียน ----------
  function openAnnounce() {
    var rooms = allRooms();
    var m = openModal("ประกาศถึงนักเรียน (ป๊อปอัป)");
    var box = m.box;
    var title = h("input"); title.type = "text"; title.maxLength = 60; title.placeholder = "เช่น ประกาศคะแนนสอบ (ไม่ใส่ก็ได้)";
    var text = h("textarea"); text.maxLength = 600; text.placeholder = "พิมพ์ข้อความที่ต้องการให้นักเรียนเห็น";
    var exp = h("select");
    [["1", "1 วัน"], ["3", "3 วัน"], ["7", "7 วัน"], ["14", "14 วัน"], ["0", "ไม่หมดอายุ (จนกว่าจะยกเลิก)"]].forEach(function (o) { exp.appendChild(new Option(o[1], o[0])); });
    exp.value = "7";
    box.appendChild(field("หัวข้อ", title));
    box.appendChild(field("ข้อความ", text));
    box.appendChild(field("แสดงถึง", exp));
    var picker = roomPicker({ rooms: rooms, checked: function () { return true; } });
    box.appendChild(field("ส่งถึงห้อง", picker.el, true));
    box.appendChild(h("p", "bulk-hint", "นักเรียนจะเห็นป๊อปอัปครั้งเดียวต่อเครื่องเมื่อเปิดหน้าของตัวเอง ประกาศใหม่ในห้องเดิมจะแทนประกาศเก่า"));
    var prog = progressUi(box);
    var foot = h("div", "bulk-foot");
    var bClose = h("button", "bulk-btn", "ปิด"); bClose.type = "button";
    var bClear = h("button", "bulk-btn is-danger", "ยกเลิกประกาศในห้องที่เลือก"); bClear.type = "button";
    var bPrev = h("button", "bulk-btn", "ดูตัวอย่าง"); bPrev.type = "button";
    var bSend = h("button", "bulk-btn is-primary", "ส่งประกาศ"); bSend.type = "button";
    [bClose, bClear, bPrev, bSend].forEach(function (b) { foot.appendChild(b); });
    box.appendChild(foot);

    function current() {
      var days = Number(exp.value);
      return {
        id: String(Date.now()), title: title.value.trim(), text: text.value.trim(),
        exp: days > 0 ? Date.now() + days * 86400000 : 0, ts: Date.now()
      };
    }
    function setBusy(b) { m.busy = b;[bClear, bPrev, bSend].forEach(function (x) { x.disabled = b; }); }

    // ดูว่าห้องไหนมีประกาศอยู่แล้ว (ทีละห้อง ไม่หนักเซิร์ฟเวอร์)
    (async function () {
      for (var i = 0; i < rooms.length; i++) {
        if (!document.body.contains(m.layer)) return;
        try {
          var vis = await rpc("dash_get_score_visibility", { p_subject: rooms[i].subject, p_room: rooms[i].room });
          var a = readAnn((vis && vis.hidden) || []);
          if (a) picker.note(rooms[i], "มีประกาศอยู่: " + String(a.title || a.text).slice(0, 24));
        } catch (e) {}
      }
    })();

    async function run(kind) {
      var targets = picker.selected();
      if (!targets.length) { alert("เลือกห้องอย่างน้อย 1 ห้อง"); return; }
      var data;
      if (kind === "send") {
        data = current();
        if (!data.text) { alert("กรุณาพิมพ์ข้อความประกาศ"); return; }
        if (!confirm("ส่งประกาศถึงนักเรียน " + targets.length + " ห้อง?\n\n" + (data.title ? data.title + "\n" : "") + data.text.slice(0, 200))) return;
      } else {
        if (!confirm("ยกเลิกประกาศที่แสดงอยู่ใน " + targets.length + " ห้อง?")) return;
        data = { id: String(Date.now()), off: true, ts: Date.now() };
      }
      setBusy(true); prog.clear();
      var ok = 0, bad = [];
      for (var i = 0; i < targets.length; i++) {
        var r = targets[i];
        prog.set(i, targets.length, "กำลังทำ " + (i + 1) + "/" + targets.length + " · " + roomName(r));
        try {
          await window.RoomKV.saveStrict(roomObj(r), ANN, data);
          ok++; prog.add("bulk-ok", "✓ " + roomName(r));
          picker.note(r, kind === "send" ? "ส่งแล้ว" : "ยกเลิกแล้ว");
        } catch (e) {
          bad.push(r); prog.add("bulk-bad", "✗ " + roomName(r) + " — " + ((e && e.message) || "ไม่สำเร็จ"));
        }
      }
      prog.set(targets.length, targets.length, "เสร็จแล้ว: สำเร็จ " + ok + " ห้อง" + (bad.length ? " · ไม่สำเร็จ " + bad.length + " ห้อง (ติ๊กเฉพาะห้องที่ไม่สำเร็จแล้วกดอีกครั้งได้)" : ""));
      setBusy(false);
    }
    bPrev.addEventListener("click", function () {
      var d = current();
      if (!d.text) { alert("พิมพ์ข้อความก่อนดูตัวอย่าง"); return; }
      window.Announce.preview(d);
    });
    bSend.addEventListener("click", function () { run("send"); });
    bClear.addEventListener("click", function () { run("clear"); });
    bClose.addEventListener("click", m.close);
  }

  // ---------- ใช้ค่าตั้งของห้องหนึ่งกับห้องอื่น ----------
  var regularOnly = function (cols) { return (cols || []).filter(function (c) { return !/^(รวมคะแนน|เกรด)$/i.test(String(c.title).trim()) && !/เก็บเกรด\s*4/i.test(String(c.title)) && !/^(รวมกลางภาค|รวมปลายภาค)$/i.test(String(c.title).trim()); }); };

  async function loadRoomInfo(r) {
    var room = roomObj(r);
    var res = await Promise.all([
      rpc("dash_teacher_get_room_scores", { p_token: token(), p_subject: room.subject, p_room: room.room }),
      rpc("dash_get_score_visibility", { p_subject: room.subject, p_room: room.room })
    ]);
    var sc = res[0], vis = res[1];
    if (!sc || sc.success === false || !Array.isArray(sc.columns)) throw new Error((sc && sc.message) || "โหลดตารางคะแนนไม่สำเร็จ");
    if (!vis || !Array.isArray(vis.hidden)) throw new Error("โหลดค่าตั้งของห้องไม่สำเร็จ");
    return { room: room, columns: sc.columns, hidden: vis.hidden };
  }

  function openApplySettings() {
    var rooms = allRooms();
    var m = openModal("ใช้ค่านี้กับทุกห้องของวิชา");
    var box = m.box;
    box.appendChild(h("p", "bulk-hint", "คัดลอกค่าตั้งจากห้องต้นทางไปห้องอื่น โดยจับคู่ตามชื่อช่องคะแนน ช่องที่ชื่อไม่ตรงกันจะไม่ถูกแตะต้อง"));
    var src = h("select");
    rooms.forEach(function (r, i) { src.appendChild(new Option(roomName(r), String(i))); });
    box.appendChild(field("ห้องต้นทาง (ใช้ค่าจากห้องนี้)", src));

    var cSum = h("input"); cSum.type = "checkbox"; cSum.checked = true;
    var cFull = h("input"); cFull.type = "checkbox"; cFull.checked = true;
    var what = h("div", "bulk-field");
    what.appendChild(h("span", "", "ค่าที่จะคัดลอก"));
    [[cSum, "ช่องคะแนนที่ติ๊กรวมคะแนน"], [cFull, "คะแนนเต็มของแต่ละช่อง"]].forEach(function (p) {
      var l = h("label", "bulk-room"); l.style.paddingLeft = "0"; l.appendChild(p[0]); l.appendChild(h("span", "", p[1])); what.appendChild(l);
    });
    box.appendChild(what);

    var pickerHost = h("div");
    box.appendChild(field("ห้องปลายทาง", pickerHost, true));
    var picker = null;
    var previewData = null;
    var bPrev, bApply;
    function resetPreview() { previewData = null; if (bApply) bApply.disabled = true; }
    function buildPicker() {
      var s = rooms[Number(src.value)];
      pickerHost.replaceChildren();
      picker = roomPicker({
        rooms: rooms,
        checked: function (r) { return r.subject === s.subject && roomKey(r) !== roomKey(s); },
        disabled: function (r) { return roomKey(r) === roomKey(s); },
        onChange: resetPreview
      });
      pickerHost.appendChild(picker.el);
      resetPreview();
    }
    src.addEventListener("change", buildPicker);
    cSum.addEventListener("change", resetPreview);
    cFull.addEventListener("change", resetPreview);

    var prog = progressUi(box);
    var foot = h("div", "bulk-foot");
    var bClose = h("button", "bulk-btn", "ปิด"); bClose.type = "button";
    bPrev = h("button", "bulk-btn", "ตรวจสอบก่อนใช้"); bPrev.type = "button";
    bApply = h("button", "bulk-btn is-primary", "ใช้ค่านี้กับห้องที่เลือก"); bApply.type = "button"; bApply.disabled = true;
    foot.appendChild(bClose); foot.appendChild(bPrev); foot.appendChild(bApply);
    box.appendChild(foot);
    function setBusy(b) { m.busy = b; bPrev.disabled = b; bApply.disabled = b || !previewData; }

    // เก็บค่าต้นทางและเทียบชื่อช่องกับแต่ละห้องปลายทาง
    async function preview() {
      if (!cSum.checked && !cFull.checked) { alert("เลือกค่าที่จะคัดลอกอย่างน้อย 1 อย่าง"); return; }
      var targets = picker.selected();
      if (!targets.length) { alert("เลือกห้องปลายทางอย่างน้อย 1 ห้อง"); return; }
      var s = rooms[Number(src.value)];
      setBusy(true); prog.clear(); previewData = null;
      try {
        prog.set(0, targets.length + 1, "กำลังอ่านค่าจาก " + roomName(s));
        var si = await loadRoomInfo(s);
        window.SumCfg.prime(si.room, si.hidden);
        var srcReg = regularOnly(si.columns);
        var known = new Set(srcReg.map(function (c) { return String(c.title).trim(); }));
        var included = new Set(window.__includedTitles(si.room, si.columns));
        var fulls = window.ScoreFull.read(si.hidden);
        var plan = [];
        for (var i = 0; i < targets.length; i++) {
          var t = targets[i];
          prog.set(i + 1, targets.length + 1, "ตรวจสอบ " + (i + 1) + "/" + targets.length + " · " + roomName(t));
          try {
            var ti = await loadRoomInfo(t);
            var tTitles = regularOnly(ti.columns).map(function (c) { return String(c.title).trim(); });
            var matched = tTitles.filter(function (x) { return known.has(x); });
            var missing = srcReg.map(function (c) { return String(c.title).trim(); }).filter(function (x) { return tTitles.indexOf(x) === -1; });
            plan.push({ r: t, info: ti, matched: matched, missing: missing });
            var line = roomName(t) + " — ช่องที่ตรงชื่อกัน " + matched.length + "/" + known.size + " ช่อง" + (missing.length ? " (ห้องนี้ไม่มี: " + missing.slice(0, 4).join(", ") + (missing.length > 4 ? " …" : "") + ")" : "");
            prog.add(matched.length ? "bulk-ok" : "bulk-warn", (matched.length ? "• " : "⚠ ") + line);
          } catch (e) {
            prog.add("bulk-bad", "✗ " + roomName(t) + " — " + ((e && e.message) || "โหลดไม่สำเร็จ") + " (จะข้ามห้องนี้)");
          }
        }
        previewData = { s: s, known: known, included: included, fulls: fulls, plan: plan.filter(function (p) { return p.matched.length; }) };
        prog.set(targets.length + 1, targets.length + 1, previewData.plan.length ? "พร้อมใช้กับ " + previewData.plan.length + " ห้อง ตรวจรายการด้านล่างแล้วกด \"ใช้ค่านี้\"" : "ไม่มีห้องที่ชื่อช่องตรงกัน จึงไม่มีอะไรให้ใช้");
      } catch (e) {
        prog.add("bulk-bad", "✗ " + ((e && e.message) || "ตรวจสอบไม่สำเร็จ"));
      }
      setBusy(false);
    }

    async function apply() {
      if (!previewData || !previewData.plan.length) return;
      var pd = previewData;
      var what2 = [cSum.checked ? "ช่องที่ติ๊กรวมคะแนน" : "", cFull.checked ? "คะแนนเต็ม" : ""].filter(Boolean).join(" และ ");
      if (!confirm("ใช้ " + what2 + " จาก " + roomName(pd.s) + "\nกับ " + pd.plan.length + " ห้อง?\n\nคะแนนรวมที่นักเรียนเห็นของห้องเหล่านั้นจะถูกคิดใหม่")) return;
      setBusy(true); prog.clear();
      var ok = 0, bad = 0;
      for (var i = 0; i < pd.plan.length; i++) {
        var p = pd.plan[i];
        prog.set(i, pd.plan.length, "กำลังทำ " + (i + 1) + "/" + pd.plan.length + " · " + roomName(p.r));
        try {
          var room = p.info.room;
          if (cSum.checked) {
            window.SumCfg.prime(room, p.info.hidden);
            var cfg = window.__setIncludedByTitles(room, p.info.columns, pd.included, pd.known);
            // ตรวจว่าเซิร์ฟเวอร์เก็บค่าไว้จริง
            await window.SumCfg.save(room, cfg);
            var vis = await rpc("dash_get_score_visibility", { p_subject: room.subject, p_room: room.room });
            var saved = window.SumCfg.read((vis && vis.hidden) || []);
            var a = (saved && saved.excludedIds || []).map(String).sort().join(",");
            var b = cfg.excludedIds.map(String).sort().join(",");
            if (a !== b) throw new Error("เซิร์ฟเวอร์ไม่ได้เก็บค่าติ๊กรวมคะแนน");
          }
          if (cFull.checked) {
            var tset = new Set(p.matched);
            var titles = Array.from(pd.fulls.keys()).filter(function (t) { return tset.has(t); });
            for (var k = 0; k < titles.length; k++) await window.ScoreFull.set(room, titles[k], pd.fulls.get(titles[k]));
          }
          await window.__syncScoreFormulas(room);
          ok++; prog.add("bulk-ok", "✓ " + roomName(p.r));
        } catch (e) {
          bad++; prog.add("bulk-bad", "✗ " + roomName(p.r) + " — " + ((e && e.message) || "ไม่สำเร็จ"));
        }
      }
      prog.set(pd.plan.length, pd.plan.length, "เสร็จแล้ว: สำเร็จ " + ok + " ห้อง" + (bad ? " · ไม่สำเร็จ " + bad + " ห้อง" : ""));
      previewData = null;
      setBusy(false);
    }

    bPrev.addEventListener("click", preview);
    bApply.addEventListener("click", apply);
    bClose.addEventListener("click", m.close);
    buildPicker();
  }

  // ---------- การ์ดบนหน้าครู ----------
  function mount() {
    if (document.getElementById("bulk-rooms-card")) return;
    var anchor = document.getElementById("teacher-overview-card");
    if (!anchor || !anchor.parentNode) return;
    injectCss();
    var card = h("section", "bulk-card");
    card.id = "bulk-rooms-card";
    card.appendChild(h("h2", "", "จัดการทุกห้อง"));
    card.appendChild(h("p", "", "สั่งทำพร้อมกันหลายห้อง ไม่ต้องเปิดทีละห้อง"));
    var row = h("div", "bulk-actions");
    var b1 = h("button", "bulk-btn is-primary", "📢 ประกาศถึงนักเรียน"); b1.type = "button";
    var b2 = h("button", "bulk-btn", "⚙️ ใช้ค่าตั้งกับทุกห้อง"); b2.type = "button";
    function guard(fn) {
      return function () {
        if (!sessionStorage.getItem("teacherToken")) { alert("กรุณาเข้าสู่ระบบครูก่อน"); return; }
        if (!(window.teacherRoomData || []).length) { alert("ข้อมูลห้องยังโหลดไม่เสร็จ รอสักครู่แล้วลองใหม่"); return; }
        fn();
      };
    }
    b1.addEventListener("click", guard(openAnnounce));
    b2.addEventListener("click", guard(openApplySettings));
    row.appendChild(b1); row.appendChild(b2);
    card.appendChild(row);
    anchor.parentNode.insertBefore(card, anchor);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
