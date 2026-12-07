/* =====================================================
   ระบบสอบออนไลน์ (นักเรียน + ครู) และตัวจัดหน้าครู
   ต้องโหลดหลัง script.js
   ===================================================== */
(function () {
  "use strict";

  var API = window.__API_URL || "";
  var LETTERS = ["ก", "ข", "ค", "ง", "จ", "ฉ"];

  function $(id) { return document.getElementById(id); }

  function h(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function makeNonce() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  // ส่งคำขอผ่าน iframe+form (รูปแบบเดียวกับระบบครู) แล้วรอ postMessage กลับ
  function post(action, values, resultType, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!API) { reject(new Error("ไม่พบ URL ของเซิร์ฟเวอร์")); return; }
      var nonce = makeNonce();
      var done = false;
      var frame = document.createElement("iframe");
      frame.name = "exam-frame-" + nonce;
      frame.style.display = "none";
      var form = document.createElement("form");
      form.method = "POST";
      form.action = API;
      form.target = frame.name;
      form.style.display = "none";

      function finish(error, data) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        window.removeEventListener("message", listener);
        setTimeout(function () { frame.remove(); form.remove(); }, 1000);
        if (error) reject(error); else resolve(data);
      }

      function listener(event) {
        var d = event.data;
        if (!d || d.type !== resultType || d.nonce !== nonce || d.action !== action) return;
        if (!d.success) finish(new Error(d.message || "ดำเนินการไม่สำเร็จ"));
        else finish(null, d);
      }

      var timer = setTimeout(function () { finish(new Error("หมดเวลารอข้อมูลจากเซิร์ฟเวอร์")); }, timeoutMs || 25000);
      window.addEventListener("message", listener);

      var payload = Object.assign({}, values, { action: action, nonce: nonce });
      Object.keys(payload).forEach(function (k) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = payload[k] == null ? "" : String(payload[k]);
        form.appendChild(input);
      });
      document.body.appendChild(frame);
      document.body.appendChild(form);
      try { form.submit(); } catch (e) { finish(new Error("ส่งข้อมูลไม่สำเร็จ")); }
    });
  }

  function studentPost(action, values, timeout) { return post(action, values, "EXAM_ACTION_RESULT", timeout); }
  function teacherPost(action, values) {
    return post(action, Object.assign({ token: sessionStorage.getItem("teacherToken") || "" }, values), "TEACHER_ACTION_RESULT", 40000);
  }

  function toast(message, kind) {
    var box = $("exam-toast-box");
    if (!box) { box = h("div"); box.id = "exam-toast-box"; document.body.appendChild(box); }
    var t = h("div", "exam-toast " + (kind || ""), message);
    box.appendChild(t);
    setTimeout(function () { t.classList.add("is-out"); setTimeout(function () { t.remove(); }, 400); }, kind === "warn" ? 7000 : 3500);
  }

  function fmtClock(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* =====================================================
     นักเรียน
     ===================================================== */
  var student = null;     // { subject, room, studentId }
  var exams = [];         // onlineExams จากเซิร์ฟเวอร์
  var popupTimer = null;
  var popupShownFor = "";
  var session = null;     // การสอบที่กำลังทำ

  function stateLabel(e) {
    if (e.state === "inprogress") return { text: "กำลังสอบอยู่ (ทำต่อ)", cls: "is-running" };
    if (e.state === "done") return { text: "ส่งแล้ว", cls: "is-done" };
    if (e.closed) return { text: "ปิดรับแล้ว", cls: "is-closed" };
    return { text: "ยังไม่ได้สอบ", cls: "is-open" };
  }

  function renderStudentExams() {
    var section = $("online-exam-section");
    var list = $("online-exam-list");
    var menu = $("online-exam-menu-item");
    var badge = $("online-exam-menu-badge");
    if (!section || !list) return;

    var todo = exams.filter(function (e) { return e.state !== "done" && !e.closed; });
    section.classList.toggle("is-empty", !exams.length);
    if (menu) menu.classList.toggle("hidden", !exams.length);
    if (badge) { badge.textContent = String(todo.length); badge.classList.toggle("hidden", !todo.length); }

    list.replaceChildren();
    exams.forEach(function (e) {
      var st = stateLabel(e);
      var row = h("div", "oe-row");
      var info = h("div", "oe-info");
      info.appendChild(h("p", "oe-title", e.title));
      info.appendChild(h("p", "oe-meta", "เวลาสอบ " + (e.duration || "-") + " นาที"));
      row.appendChild(info);
      var right = h("div", "oe-right");
      right.appendChild(h("span", "oe-badge " + st.cls, st.text));
      if (e.state !== "done" && !e.closed || e.state === "inprogress") {
        var btn = h("button", "oe-start", e.state === "inprogress" ? "ทำต่อ" : "เริ่มสอบ");
        btn.type = "button";
        btn.addEventListener("click", function () { openStartDialog(e); });
        right.appendChild(btn);
      }
      row.appendChild(right);
      list.appendChild(row);
    });
  }

  window.addEventListener("student-loaded", function (event) {
    var d = event.detail || {};
    student = { subject: d.subject, room: d.room, studentId: d.studentId };
    exams = (d.data && d.data.onlineExams) || [];
    renderStudentExams();
    var pend = (d.data && d.data.assignments || []).filter(function (a) { return a.status === "missing"; }).length;
    var pb = $("menu-pending-badge");
    if (pb) { pb.textContent = String(pend); pb.classList.toggle("hidden", !pend); }
    schedulePopup();
  });

  function otherPopupOpen() {
    var a = $("student-popup-overlay"), b = $("pending-work-modal");
    return (a && !a.classList.contains("hidden")) || (b && !b.classList.contains("hidden"));
  }

  function schedulePopup() {
    clearInterval(popupTimer);
    var target = exams.filter(function (e) { return e.state !== "done" && !e.closed; })[0];
    if (!target || session) return;
    var key = student.subject + "|" + student.room + "|" + student.studentId + "|" + target.assignId;
    if (popupShownFor === key) return;
    var tries = 0;
    popupTimer = setInterval(function () {
      tries++;
      if (tries > 240) { clearInterval(popupTimer); return; }
      if (otherPopupOpen() || session) return;
      clearInterval(popupTimer);
      popupShownFor = key;
      openStartDialog(target);
    }, 500);
  }

  var startDialog = null;

  function closeStartDialog() {
    if (startDialog) { startDialog.remove(); startDialog = null; }
  }

  function openStartDialog(e) {
    closeStartDialog();
    var wrap = h("div", "oe-overlay");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    var box = h("div", "oe-dialog");
    box.appendChild(h("div", "oe-dialog-icon", "📝"));
    box.appendChild(h("h3", "oe-dialog-title", e.state === "inprogress" ? "ทำข้อสอบต่อ" : "มีข้อสอบรอคุณอยู่"));
    box.appendChild(h("p", "oe-dialog-exam", e.title));
    box.appendChild(h("p", "oe-dialog-meta", "เวลาสอบ " + (e.duration || "-") + " นาที"));

    var rules = h("ul", "oe-rules");
    [
      "ข้อสอบจะเปิดเต็มหน้าจอ และจับเวลาทันทีที่กด “เริ่มสอบ”",
      "ห้ามสลับแท็บ ย่อหน้าต่าง หรือเปิดโปรแกรมอื่นระหว่างสอบ",
      "ทุกครั้งที่ออกจากหน้าสอบ ระบบจะแจ้งครูทันทีและบันทึกไว้",
      "ออกเกินจำนวนที่กำหนด ระบบจะส่งข้อสอบให้อัตโนมัติ",
      "ห้ามรีเฟรช/ปิดหน้าสอบ และห้ามคัดลอก-วางข้อความ"
    ].forEach(function (t) { rules.appendChild(h("li", "", t)); });
    box.appendChild(rules);

    var codeInput = null;
    if (e.needsCode) {
      var label = h("label", "oe-code-label", "รหัสเข้าสอบ (ขอจากครู)");
      codeInput = h("input", "oe-code-input");
      codeInput.type = "text";
      codeInput.autocomplete = "off";
      codeInput.maxLength = 20;
      label.appendChild(codeInput);
      box.appendChild(label);
    }

    var msg = h("p", "oe-dialog-msg");
    msg.setAttribute("role", "alert");
    box.appendChild(msg);

    var actions = h("div", "oe-dialog-actions");
    var later = h("button", "oe-btn-secondary", "ไว้ทีหลัง");
    later.type = "button";
    later.addEventListener("click", closeStartDialog);
    var go = h("button", "oe-btn-primary", e.state === "inprogress" ? "ทำต่อ" : "เริ่มสอบ");
    go.type = "button";
    go.addEventListener("click", function () {
      msg.textContent = "";
      if (codeInput && !codeInput.value.trim()) { msg.textContent = "กรุณากรอกรหัสเข้าสอบ"; codeInput.focus(); return; }
      // ขอเต็มจอตอนที่ยังอยู่ในจังหวะที่ผู้ใช้กดปุ่ม
      try {
        var root = document.documentElement;
        var req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (req) { var p = req.call(root); if (p && p.catch) p.catch(function () {}); }
      } catch (err) {}
      go.disabled = true; later.disabled = true;
      go.textContent = "กำลังเตรียมข้อสอบ...";
      studentPost("exam_start", {
        subject: student.subject, room: student.room, studentId: student.studentId,
        assignId: e.assignId, code: codeInput ? codeInput.value.trim() : ""
      }, 40000).then(function (reply) {
        closeStartDialog();
        if (reply.finished) {
          e.state = "done"; e.resultStatus = reply.status;
          renderStudentExams();
          leaveFullscreen();
          toast("ข้อสอบนี้ส่งแล้ว (" + reply.status + ")");
          return;
        }
        beginExam(e, reply);
      }).catch(function (err) {
        go.disabled = false; later.disabled = false;
        go.textContent = e.state === "inprogress" ? "ทำต่อ" : "เริ่มสอบ";
        msg.textContent = err.message || "เริ่มสอบไม่สำเร็จ";
        leaveFullscreen();
      });
    });
    actions.appendChild(later);
    actions.appendChild(go);
    box.appendChild(actions);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    startDialog = wrap;
    (codeInput || go).focus();
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function fullscreenSupported() {
    var r = document.documentElement;
    return !!(r.requestFullscreen || r.webkitRequestFullscreen);
  }
  function leaveFullscreen() {
    try {
      if (isFullscreen()) {
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) { var p = ex.call(document); if (p && p.catch) p.catch(function () {}); }
      }
    } catch (e) {}
  }

  // ---------- หน้าสอบ ----------
  function beginExam(exam, reply) {
    var s = {
      exam: exam, attemptId: reply.attemptId, token: reply.examToken, title: reply.title,
      endsAt: Number(reply.endsAt), offset: Number(reply.serverNow) - Date.now(),
      maxViolations: Number(reply.maxViolations), violations: Number(reply.violations) || 0,
      questions: reply.questions, answers: reply.answers || {}, dirty: false,
      away: false, ended: false, submitting: false, saving: false, queue: [], handlers: []
    };
    session = s;
    document.body.classList.add("exam-active");

    var page = h("div", "ex-page");
    page.id = "exam-page";

    var bar = h("div", "ex-bar");
    var titleBox = h("div", "ex-bar-title");
    titleBox.appendChild(h("strong", "", s.title));
    var viol = h("span", "ex-viol");
    titleBox.appendChild(viol);
    bar.appendChild(titleBox);
    var timer = h("div", "ex-timer", "--:--");
    bar.appendChild(timer);
    var submitBtn = h("button", "ex-submit", "ส่งข้อสอบ");
    submitBtn.type = "button";
    bar.appendChild(submitBtn);
    page.appendChild(bar);

    var progress = h("div", "ex-progress");
    var progressFill = h("div", "ex-progress-fill");
    progress.appendChild(progressFill);
    page.appendChild(progress);

    var body = h("div", "ex-body");
    var mcqCount = 0, textCount = 0;
    s.questions.forEach(function (q, i) {
      var card = h("section", "ex-q");
      card.dataset.qid = q.id;
      var head = h("div", "ex-q-head");
      head.appendChild(h("span", "ex-q-no", "ข้อ " + (i + 1)));
      head.appendChild(h("span", "ex-q-type", q.type === "mcq" ? "ข้อกา" : "ข้อเขียน"));
      head.appendChild(h("span", "ex-q-points", q.points + " คะแนน"));
      card.appendChild(head);
      card.appendChild(h("p", "ex-q-text", q.text));

      if (q.type === "mcq") {
        mcqCount++;
        var choices = h("div", "ex-choices");
        q.choices.forEach(function (c, ci) {
          var label = h("label", "ex-choice");
          var radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "ex-" + q.id;
          radio.value = String(ci);
          if (s.answers[q.id] !== undefined && Number(s.answers[q.id]) === ci) { radio.checked = true; label.classList.add("is-picked"); }
          radio.addEventListener("change", function () {
            s.answers[q.id] = ci;
            choices.querySelectorAll(".ex-choice").forEach(function (n) { n.classList.remove("is-picked"); });
            label.classList.add("is-picked");
            markDirty();
          });
          label.appendChild(radio);
          label.appendChild(h("span", "ex-choice-letter", LETTERS[ci] || String(ci + 1)));
          label.appendChild(h("span", "ex-choice-text", c));
          choices.appendChild(label);
        });
        card.appendChild(choices);
      } else {
        textCount++;
        var area = document.createElement("textarea");
        area.className = "ex-text";
        area.rows = 5;
        area.maxLength = 3000;
        area.placeholder = "พิมพ์คำตอบที่นี่";
        area.value = s.answers[q.id] || "";
        area.addEventListener("input", function () {
          s.answers[q.id] = area.value;
          markDirty();
        });
        card.appendChild(area);
      }
      body.appendChild(card);
    });
    page.appendChild(body);

    var foot = h("div", "ex-foot");
    var footSubmit = h("button", "ex-submit ex-submit-big", "ส่งข้อสอบ");
    footSubmit.type = "button";
    foot.appendChild(footSubmit);
    page.appendChild(foot);

    // ผ้าคลุมเมื่อออกจากหน้าสอบ
    var cover = h("div", "ex-cover hidden");
    var coverBox = h("div", "ex-cover-box");
    coverBox.appendChild(h("div", "ex-cover-icon", "⚠️"));
    coverBox.appendChild(h("h3", "", "คุณออกจากหน้าสอบ"));
    var coverMsg = h("p", "ex-cover-msg");
    coverBox.appendChild(coverMsg);
    var coverBtn = h("button", "oe-btn-primary", "กลับไปทำข้อสอบ");
    coverBtn.type = "button";
    coverBox.appendChild(coverBtn);
    cover.appendChild(coverBox);
    page.appendChild(cover);

    document.body.appendChild(page);

    function updateViol() {
      var left = s.maxViolations - s.violations;
      viol.textContent = "ออกจากหน้าสอบ " + s.violations + "/" + s.maxViolations + " ครั้ง";
      viol.classList.toggle("is-danger", s.violations > 0);
      viol.title = left >= 0 ? "ออกได้อีก " + left + " ครั้ง ก่อนถูกส่งอัตโนมัติ" : "";
    }
    updateViol();

    function updateProgress() {
      var answered = s.questions.filter(function (q) {
        var v = s.answers[q.id];
        return v !== undefined && v !== null && String(v).trim() !== "";
      }).length;
      progressFill.style.width = Math.round(answered * 100 / s.questions.length) + "%";
      return answered;
    }
    updateProgress();

    function markDirty() { s.dirty = true; updateProgress(); }

    function nowServer() { return Date.now() + s.offset; }

    function tick() {
      if (s.ended) return;
      var remain = (s.endsAt - nowServer()) / 1000;
      timer.textContent = fmtClock(remain);
      timer.classList.toggle("is-low", remain <= 300);
      if (remain <= 0) submit("timeout");
    }
    var tickTimer = setInterval(tick, 500);
    tick();

    function saveAnswers(force) {
      if (s.ended || s.saving || (!s.dirty && !force)) return Promise.resolve();
      s.saving = true;
      s.dirty = false;
      return studentPost("exam_save", { attemptId: s.attemptId, examToken: s.token, payload: JSON.stringify(s.answers) }, 20000)
        .catch(function () { s.dirty = true; })
        .then(function () { s.saving = false; });
    }
    var saveTimer = setInterval(function () { saveAnswers(false); }, 20000);

    // ---------- ตรวจจับการออกจากหน้าสอบ ----------
    function reportAway(reason) {
      if (s.ended || s.submitting || s.away) return;
      s.away = true;
      cover.classList.remove("hidden");
      s.violations++;
      updateViol();
      coverMsg.textContent = "ระบบบันทึกเหตุการณ์ “" + reason + "” และแจ้งครูแล้ว (ครั้งที่ " + s.violations + "/" + s.maxViolations + ")" +
        (s.violations > s.maxViolations ? " — เกินจำนวนที่กำหนด กำลังส่งข้อสอบ..." : "");
      sendViolation(reason, 0);
    }

    function sendViolation(reason, attempt) {
      studentPost("exam_violation", {
        attemptId: s.attemptId, examToken: s.token, event: reason, payload: JSON.stringify(s.answers)
      }, 20000).then(function (r) {
        if (r.state) { s.violations = Math.max(s.violations, r.state.violations); updateViol(); }
        if (r.forced || (r.state && r.state.status !== "กำลังสอบ")) finishExam(r.state ? r.state.status : "ถูกบังคับส่ง", true);
      }).catch(function () {
        if (attempt < 3 && !s.ended) setTimeout(function () { sendViolation(reason, attempt + 1); }, 2500);
      });
    }

    function backInside() {
      if (!s.away || s.ended) return;
      var focused = document.hasFocus ? document.hasFocus() : true;
      var visible = document.visibilityState !== "hidden";
      var fsOk = !fullscreenSupported() || isFullscreen();
      if (focused && visible && fsOk) {
        s.away = false;
        cover.classList.add("hidden");
      }
    }

    function on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      s.handlers.push([target, type, fn, opts]);
    }

    on(document, "visibilitychange", function () {
      if (document.visibilityState === "hidden") reportAway("สลับแท็บหรือย่อหน้าต่าง");
      else backInside();
    });
    on(window, "blur", function () {
      setTimeout(function () { if (!(document.hasFocus && document.hasFocus())) reportAway("ออกจากหน้าต่างสอบ"); }, 150);
    });
    on(window, "focus", backInside);
    on(document, "fullscreenchange", fsChanged);
    on(document, "webkitfullscreenchange", fsChanged);
    function fsChanged() {
      if (s.ended) return;
      if (!isFullscreen() && fullscreenSupported()) reportAway("ออกจากโหมดเต็มหน้าจอ");
      else backInside();
    }

    coverBtn.addEventListener("click", function () {
      try {
        var root = document.documentElement;
        var req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (req && !isFullscreen()) { var p = req.call(root); if (p && p.catch) p.catch(function () {}); }
      } catch (e) {}
      setTimeout(function () {
        // เบราว์เซอร์ที่เต็มจอไม่ได้ ให้กลับได้เมื่อหน้าต่างมีโฟกัส
        s.away = false;
        if (fullscreenSupported() && !isFullscreen()) { s.away = true; coverMsg.textContent = "กรุณากด “อนุญาต” เพื่อเข้าโหมดเต็มหน้าจอ แล้วกดปุ่มอีกครั้ง"; return; }
        cover.classList.add("hidden");
      }, 250);
    });

    // ---------- กันคัดลอก/ทางลัด ----------
    function stop(e) { e.preventDefault(); e.stopPropagation(); }
    on(document, "contextmenu", stop);
    on(document, "copy", stop);
    on(document, "cut", stop);
    on(document, "paste", stop);
    on(document, "dragstart", stop);
    on(document, "drop", stop);
    on(document, "selectstart", function (e) {
      var t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (t && t.closest && t.closest("textarea")) return;
      stop(e);
    });
    // ตรวจจับการแคปหน้าจอ (PrintScreen, Win+Shift+S, Cmd+Shift+3/4/5) นับเป็น 1 ครั้ง
    function isShot(e) {
      var k = (e.key || "").toLowerCase(), c = e.code || "";
      return k === "printscreen" || c === "PrintScreen" ||
        (e.metaKey && e.shiftKey && (k === "s" || c === "KeyS" || c === "Digit3" || c === "Digit4" || c === "Digit5")) ||
        (e.ctrlKey && e.shiftKey && c === "KeyS");
    }
    function shotCaught(e) {
      if (!isShot(e)) return;
      stop(e);
      try { navigator.clipboard.writeText(" "); } catch (err) {}
      reportAway("พยายามแคปหน้าจอ");
    }
    on(document, "keyup", shotCaught, true);
    on(document, "keydown", function (e) {
      if (isShot(e)) { shotCaught(e); return; }
      var k = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      var block =
        k === "f12" || k === "printscreen" || k === "f5" || k === "f11" && false ||
        (mod && ["u", "s", "p", "c", "x", "v", "f", "g", "j", "k", "l", "o", "r", "d", "e", "h"].indexOf(k) !== -1) ||
        (mod && e.shiftKey && ["i", "j", "c", "r", "p", "n"].indexOf(k) !== -1) ||
        (e.altKey && (k === "arrowleft" || k === "arrowright")) ||
        (e.metaKey && e.altKey);
      if (block) {
        stop(e);
        if (k === "printscreen") { try { navigator.clipboard.writeText(""); } catch (err) {} }
        if (mod && ["f", "g", "l", "k"].indexOf(k) !== -1) toast("ห้ามค้นหาข้อมูลระหว่างสอบ", "warn");
      }
    }, true);
    on(window, "beforeunload", function (e) {
      if (s.ended) return;
      e.preventDefault();
      e.returnValue = "กำลังอยู่ระหว่างสอบ หากออกจากหน้านี้ระบบจะบันทึกว่าออกจากหน้าสอบ";
      return e.returnValue;
    });
    on(window, "pagehide", function () {
      if (s.ended) return;
      try {
        var fd = new FormData();
        fd.append("action", "exam_save");
        fd.append("nonce", "beacon");
        fd.append("attemptId", s.attemptId);
        fd.append("examToken", s.token);
        fd.append("payload", JSON.stringify(s.answers));
        navigator.sendBeacon(API, fd);
      } catch (err) {}
    });
    // กันย้อนกลับด้วยปุ่ม Back
    try { history.pushState({ exam: 1 }, "", location.href); } catch (e) {}
    on(window, "popstate", function () {
      try { history.pushState({ exam: 1 }, "", location.href); } catch (e) {}
      if (!s.ended) toast("กำลังสอบอยู่ ไม่สามารถย้อนกลับได้", "warn");
    });

    // ---------- ส่งข้อสอบ ----------
    function submit(reason) {
      if (s.ended || s.submitting) return;
      s.submitting = true;
      submitBtn.disabled = true; footSubmit.disabled = true;
      toast(reason === "timeout" ? "หมดเวลา กำลังส่งข้อสอบ..." : "กำลังส่งข้อสอบ...");
      var tries = 0;
      (function go() {
        studentPost("exam_submit", { attemptId: s.attemptId, examToken: s.token, reason: reason || "", payload: JSON.stringify(s.answers) }, 30000)
          .then(function (r) { finishExam(r.status || "ส่งแล้ว", false); })
          .catch(function (err) {
            tries++;
            if (tries < 4) setTimeout(go, 2000);
            else {
              s.submitting = false; submitBtn.disabled = false; footSubmit.disabled = false;
              toast("ส่งไม่สำเร็จ: " + err.message + " — ตรวจสอบอินเทอร์เน็ตแล้วกดส่งอีกครั้ง", "warn");
            }
          });
      })();
    }

    function askSubmit() {
      var answered = updateProgress();
      var total = s.questions.length;
      var left = total - Math.round(answered * 100 / total) * total / 100;
      var unanswered = total - s.questions.filter(function (q) {
        var v = s.answers[q.id]; return v !== undefined && v !== null && String(v).trim() !== "";
      }).length;
      var text = unanswered ? "ยังไม่ได้ตอบ " + unanswered + " ข้อ ต้องการส่งข้อสอบหรือไม่?" : "ตรวจคำตอบครบแล้ว ต้องการส่งข้อสอบหรือไม่?";
      confirmBox(text, "ส่งข้อสอบ", "กลับไปตรวจ", function () { submit(""); });
    }
    submitBtn.addEventListener("click", askSubmit);
    footSubmit.addEventListener("click", askSubmit);

    function confirmBox(text, okText, cancelText, onOk) {
      var layer = h("div", "oe-overlay oe-overlay-top");
      var box = h("div", "oe-dialog oe-dialog-small");
      box.appendChild(h("p", "oe-dialog-exam", text));
      var actions = h("div", "oe-dialog-actions");
      var no = h("button", "oe-btn-secondary", cancelText); no.type = "button";
      var yes = h("button", "oe-btn-primary", okText); yes.type = "button";
      no.addEventListener("click", function () { layer.remove(); });
      yes.addEventListener("click", function () { layer.remove(); onOk(); });
      actions.appendChild(no); actions.appendChild(yes);
      box.appendChild(actions); layer.appendChild(box); page.appendChild(layer);
      yes.focus();
    }

    function finishExam(status, forced) {
      if (s.ended) return;
      s.ended = true;
      clearInterval(tickTimer); clearInterval(saveTimer);
      s.handlers.forEach(function (x) { x[0].removeEventListener(x[1], x[2], x[3]); });
      leaveFullscreen();
      page.replaceChildren();
      var end = h("div", "ex-end");
      end.appendChild(h("div", "ex-end-icon", forced ? "⛔" : "✅"));
      end.appendChild(h("h2", "", forced ? "ระบบส่งข้อสอบให้แล้ว" : "ส่งข้อสอบเรียบร้อย"));
      end.appendChild(h("p", "", forced
        ? "คุณออกจากหน้าสอบเกินจำนวนที่กำหนด ระบบจึงส่งคำตอบที่ทำไว้ให้ครูโดยอัตโนมัติ (" + status + ")"
        : status === "หมดเวลา" ? "หมดเวลาสอบ ระบบส่งคำตอบของคุณแล้ว" : "ครูจะประกาศคะแนนในภายหลัง"));
      var back = h("button", "oe-btn-primary", "กลับหน้าหลัก");
      back.type = "button";
      back.addEventListener("click", function () {
        page.remove();
        document.body.classList.remove("exam-active");
        session = null;
      });
      end.appendChild(back);
      page.appendChild(end);
      exam.state = "done"; exam.resultStatus = status;
      renderStudentExams();
    }

    // เข้าหน้าสอบซ้ำ (รีเฟรช/กลับมา) ให้แจ้งเตือน
    if (reply.resumed) toast("กลับเข้าหน้าสอบ ระบบบันทึกเป็นการออกจากหน้าสอบ 1 ครั้ง", "warn");
    window.scrollTo(0, 0);

    // ทดสอบ/ดีบัก
    window.__examSession = s;
    window.__examReportAway = reportAway;
  }

  /* =====================================================
     ครู
     ===================================================== */
  var T = {
    exams: [], assigns: [], rooms: null, view: "list", monitorId: null,
    pollTimer: null, entryTimer: null, lastViol: {}, loadingList: false
  };

  function teacherReady() { return !!sessionStorage.getItem("teacherToken"); }

  function syncPage() {
    var dash = $("teacher-dashboard");
    if (!dash) return;
    var panel = $("teacher-exam-panel");
    var detail = $("teacher-room-detail");
    var page = "home";
    if (panel && !panel.classList.contains("hidden")) page = "exam";
    else if (detail && !detail.classList.contains("hidden")) page = "room";
    else if ($("teacher-analytics") && $("teacher-analytics").querySelector(".analytics-back")) page = "analytics";
    dash.dataset.page = page;
  }

  function watchPages() {
    var dash = $("teacher-dashboard");
    if (!dash || dash.dataset.pageWatch) return;
    dash.dataset.pageWatch = "1";
    var obs = new MutationObserver(syncPage);
    var detail = $("teacher-room-detail");
    if (detail) obs.observe(detail, { attributes: true, attributeFilter: ["class"] });
    var an = $("teacher-analytics");
    if (an) obs.observe(an, { childList: true });
    var panel = $("teacher-exam-panel");
    if (panel) obs.observe(panel, { attributes: true, attributeFilter: ["class"] });
    syncPage();
  }

  function roomsFromDashboard() {
    var data = window.teacherRoomData || [];
    var order = [], map = {};
    data.forEach(function (r) {
      if (!map[r.subject]) {
        map[r.subject] = { key: r.subject, label: window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject, rooms: [] };
        order.push(r.subject);
      }
      map[r.subject].rooms.push({ room: String(r.room), label: "ห้อง " + (r.roomLabel || r.room) });
    });
    return order.map(function (k) { return map[k]; });
  }

  function loadRooms() {
    var local = roomsFromDashboard();
    if (local.length) { T.rooms = local; return Promise.resolve(T.rooms); }
    if (T.rooms && T.rooms.length) return Promise.resolve(T.rooms);
    return fetch(API + "?action=rooms").then(function (r) { return r.json(); }).then(function (d) {
      T.rooms = d.subjects || [];
      return T.rooms;
    }).catch(function () { return []; });
  }

  function roomLabelOf(subject, room) {
    var found = null;
    (T.rooms || []).forEach(function (s) {
      if (s.key !== subject) return;
      s.rooms.forEach(function (r) { if (String(r.room) === String(room)) found = r.label; });
    });
    return found || ("ห้อง " + room);
  }

  function subjectLabelOf(subject) {
    var s = (T.rooms || []).filter(function (x) { return x.key === subject; })[0];
    return s ? s.label : subject;
  }

  function refreshLists() {
    T.loadingList = true;
    return teacherPost("teacher_exam_list", {}).then(function (d) {
      T.exams = d.exams || [];
      T.assigns = d.assignments || [];
      T.loadingList = false;
      updateEntryInfo();
      return d;
    }).catch(function (e) { T.loadingList = false; throw e; });
  }

  function updateEntryInfo() {
    var info = $("teacher-exam-entry-info");
    if (!info) return;
    var running = 0, viol = 0, open = 0;
    T.assigns.forEach(function (a) {
      if (a.status === "open") open++;
      running += a.running; viol += a.violators;
    });
    info.replaceChildren();
    if (!T.exams.length && !T.assigns.length) { info.textContent = "ยังไม่มีข้อสอบ กดปุ่มด้านขวาเพื่อสร้างข้อสอบแรก"; return; }
    info.appendChild(h("span", "tex-chip", "ข้อสอบในคลัง " + T.exams.length));
    info.appendChild(h("span", "tex-chip", "เปิดสอบอยู่ " + open + " ห้อง"));
    info.appendChild(h("span", "tex-chip " + (running ? "is-live" : ""), "กำลังสอบ " + running + " คน"));
    if (viol) info.appendChild(h("span", "tex-chip is-danger", "มีผู้ออกจากหน้าสอบ " + viol + " คน"));
  }

  function startEntryPolling() {
    clearInterval(T.entryTimer);
    T.entryTimer = setInterval(function () {
      var dash = $("teacher-dashboard");
      if (!dash || dash.classList.contains("hidden") || !teacherReady() || document.hidden) return;
      var panel = $("teacher-exam-panel");
      if (panel && !panel.classList.contains("hidden")) return;
      refreshLists().catch(function () {});
    }, 20000);
  }

  function watchDashboard() {
    var dash = $("teacher-dashboard");
    if (!dash || dash.dataset.examWatch) return;
    dash.dataset.examWatch = "1";
    function onShow() {
      if (dash.classList.contains("hidden")) { stopMonitor(); return; }
      watchPages();
      if (teacherReady()) refreshLists().catch(function () {});
      startEntryPolling();
    }
    new MutationObserver(onShow).observe(dash, { attributes: true, attributeFilter: ["class"] });
    onShow();
  }

  function openPanel() {
    $("teacher-exam-panel").classList.remove("hidden");
    syncPage();
    window.scrollTo(0, 0);
    loadRooms();
    T.view = "list";
    renderList();
    refreshLists().then(renderList).catch(function (e) { toast(e.message, "warn"); });
  }

  function closePanel() {
    stopMonitor();
    $("teacher-exam-panel").classList.add("hidden");
    syncPage();
    window.scrollTo(0, 0);
  }

  function stopMonitor() {
    clearInterval(T.pollTimer);
    T.pollTimer = null;
    T.monitorId = null;
  }

  function headerBar(title, subtitle, backText, onBack) {
    var head = h("div", "teacher-card-head");
    var left = h("div");
    left.appendChild(h("h2", "text-lg font-bold text-gray-800", title));
    if (subtitle) left.appendChild(h("p", "mt-1 text-sm text-gray-500", subtitle));
    head.appendChild(left);
    var back = h("button", "teacher-tool-button", backText);
    back.type = "button";
    back.addEventListener("click", onBack);
    head.appendChild(back);
    return head;
  }

  function badge(text, cls) { return h("span", "tex-badge " + (cls || ""), text); }

  // ---------- หน้ารายการ ----------
  function renderList() {
    stopMonitor();
    T.view = "list";
    var panel = $("teacher-exam-panel");
    panel.replaceChildren();
    panel.appendChild(headerBar("ข้อสอบออนไลน์", "จัดการคลังข้อสอบและติดตามการสอบ", "← กลับหน้าหลัก", closePanel));

    // คลังข้อสอบ
    var bank = h("div", "tex-block");
    var bh = h("div", "tex-block-head");
    bh.appendChild(h("h3", "", "คลังข้อสอบ"));
    var add = h("button", "teacher-tool-button is-primary", "+ สร้างข้อสอบใหม่");
    add.type = "button";
    add.addEventListener("click", function () { openEditor(null); });
    bh.appendChild(add);
    bank.appendChild(bh);

    if (!T.exams.length) bank.appendChild(h("p", "tex-empty", T.loadingList ? "กำลังโหลด..." : "ยังไม่มีข้อสอบในคลัง"));
    T.exams.forEach(function (ex) {
      var row = h("div", "tex-row");
      var info = h("div", "tex-info");
      info.appendChild(h("p", "tex-title", ex.title));
      info.appendChild(h("p", "tex-meta", [ex.subject, ex.count + " ข้อ", ex.duration + " นาที", "เต็ม " + ex.maxScore + " คะแนน"].filter(Boolean).join(" · ")));
      row.appendChild(info);
      var act = h("div", "tex-actions");
      [["มอบหมาย", "is-primary", function () { openAssign(ex); }],
       ["แก้ไข", "", function () { openEditor(ex.examId); }],
       ["ทำสำเนา", "", function () { openEditor(ex.examId, true); }],
       ["ลบ", "is-danger", function () { deleteExam(ex); }]].forEach(function (b) {
        var btn = h("button", "tex-btn " + b[1], b[0]); btn.type = "button"; btn.addEventListener("click", b[2]); act.appendChild(btn);
      });
      row.appendChild(act);
      bank.appendChild(row);
    });
    panel.appendChild(bank);

    // การสอบที่มอบหมาย
    var asg = h("div", "tex-block");
    var ah = h("div", "tex-block-head");
    ah.appendChild(h("h3", "", "การสอบที่มอบหมายให้ห้อง"));
    var rf = h("button", "teacher-tool-button", "↻ รีเฟรช");
    rf.type = "button";
    rf.addEventListener("click", function () { refreshLists().then(renderList).catch(function (e) { toast(e.message, "warn"); }); });
    ah.appendChild(rf);
    asg.appendChild(ah);
    if (!T.assigns.length) asg.appendChild(h("p", "tex-empty", "ยังไม่ได้มอบหมายข้อสอบให้ห้องใด"));
    T.assigns.slice().reverse().forEach(function (a) {
      var row = h("div", "tex-row" + (a.violators ? " has-violation" : ""));
      var info = h("div", "tex-info");
      info.appendChild(h("p", "tex-title", a.title));
      var meta = h("p", "tex-meta");
      meta.appendChild(document.createTextNode(subjectLabelOf(a.subject) + " · " + roomLabelOf(a.subject, a.room) + " · "));
      meta.appendChild(badge(a.status === "open" ? "เปิดสอบ" : "ปิดแล้ว", a.status === "open" ? "is-open" : "is-closed"));
      info.appendChild(meta);
      var stat = h("p", "tex-meta", "เริ่มสอบ " + a.started + " · กำลังสอบ " + a.running + " · ส่งแล้ว " + a.done + (a.violators ? " · ออกจากหน้าสอบ " + a.violators + " คน" : "") + (a.code ? " · รหัส " + a.code : ""));
      info.appendChild(stat);
      row.appendChild(info);
      var act = h("div", "tex-actions");
      var mon = h("button", "tex-btn is-primary", "ติดตาม/ผลสอบ"); mon.type = "button";
      mon.addEventListener("click", function () { openMonitor(a.assignId); });
      var tog = h("button", "tex-btn", a.status === "open" ? "ปิดรับ" : "เปิดรับ"); tog.type = "button";
      tog.addEventListener("click", function () {
        teacherPost("teacher_exam_set_status", { assignId: a.assignId, status: a.status === "open" ? "closed" : "open" })
          .then(function (d) { toast(d.message); return refreshLists(); }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
      });
      var del = h("button", "tex-btn is-danger", "ยกเลิก"); del.type = "button";
      del.addEventListener("click", function () {
        if (!confirm("ยกเลิกการมอบหมาย \"" + a.title + "\" ให้ " + roomLabelOf(a.subject, a.room) + " ?")) return;
        teacherPost("teacher_exam_unassign", { assignId: a.assignId })
          .then(function (d) { toast(d.message); return refreshLists(); }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
      });
      act.appendChild(mon); act.appendChild(tog); act.appendChild(del);
      row.appendChild(act);
      asg.appendChild(row);
    });
    panel.appendChild(asg);
  }

  function deleteExam(ex) {
    if (!confirm("ลบข้อสอบ \"" + ex.title + "\" ออกจากคลัง?")) return;
    teacherPost("teacher_exam_delete", { examId: ex.examId })
      .then(function (d) { toast(d.message); return refreshLists(); }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
  }

  // ---------- ตัวแก้ไขข้อสอบ ----------
  function parseImport(text) {
    var blocks = String(text || "").replace(/\r/g, "").split(/\n\s*\n/);
    var out = [];
    blocks.forEach(function (block) {
      var lines = block.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return;
      var q = { type: "mcq", text: "", choices: [], answer: -1, points: 1 };
      var isText = false;
      var stem = [];
      lines.forEach(function (line, i) {
        var m;
        if ((m = line.match(/^เฉลย\s*[:：]?\s*(.+)$/))) {
          var a = m[1].trim().replace(/[\.\)]$/, "");
          var idx = LETTERS.indexOf(a.charAt(0));
          if (idx < 0 && /^[A-Fa-f]$/.test(a.charAt(0))) idx = a.toUpperCase().charCodeAt(0) - 65;
          if (idx < 0 && /^[1-6]$/.test(a)) idx = Number(a) - 1;
          q.answer = idx;
        } else if ((m = line.match(/^([ก-ฉ]|[A-Fa-f])[\.\)]\s*(.+)$/)) && stem.length) {
          q.choices.push(m[2].trim());
        } else if ((m = line.match(/^\(?(\d+(?:\.\d+)?)\s*คะแนน\)?$/))) {
          q.points = Number(m[1]);
        } else {
          var t = line;
          if (i === 0) t = t.replace(/^\d+[\.\)]\s*/, "");
          if (/^\[เขียน\]/.test(t)) { isText = true; t = t.replace(/^\[เขียน\]\s*/, ""); }
          stem.push(t);
        }
      });
      q.text = stem.join("\n");
      if (!q.text) return;
      if (isText || (!q.choices.length)) { q.type = "text"; delete q.choices; delete q.answer; }
      out.push(q);
    });
    return out;
  }

  function blankQuestion(type) {
    return type === "text"
      ? { type: "text", text: "", points: 5 }
      : { type: "mcq", text: "", choices: ["", "", "", ""], answer: -1, points: 1 };
  }

  function openEditor(examId, asCopy) {
    var panel = $("teacher-exam-panel");
    stopMonitor();
    T.view = "edit";
    panel.replaceChildren();
    panel.appendChild(h("p", "tex-empty", "กำลังโหลดข้อสอบ..."));

    var ready = examId
      ? teacherPost("teacher_exam_get", { examId: examId }).then(function (d) { return d.exam; })
      : Promise.resolve({ title: "", subject: "", duration: 30, questions: [blankQuestion("mcq")], locked: false });

    Promise.all([ready, loadRooms()]).then(function (res) {
      var exam = res[0];
      var state = {
        examId: asCopy ? "" : (exam.examId || ""),
        title: asCopy ? exam.title + " (สำเนา)" : exam.title,
        subject: exam.subject || "", duration: exam.duration || 30,
        questions: (exam.questions || []).map(function (q) { return JSON.parse(JSON.stringify(q)); })
      };
      if (!asCopy && exam.locked) {
        toast("ข้อสอบนี้มีนักเรียนสอบแล้ว แก้ไขไม่ได้ จะบันทึกเป็นข้อสอบใหม่แทน", "warn");
        state.examId = "";
        state.title = exam.title + " (แก้ไข)";
      }
      drawEditor(state);
    }).catch(function (e) { toast(e.message, "warn"); renderList(); });
  }

  function drawEditor(state) {
    var panel = $("teacher-exam-panel");
    panel.replaceChildren();
    panel.appendChild(headerBar(state.examId ? "แก้ไขข้อสอบ" : "สร้างข้อสอบ", "ข้อกา (เลือกเฉลย) และข้อเขียน (ครูตรวจเอง)", "← ยกเลิก", function () { renderList(); }));

    var meta = h("div", "tex-form");
    function field(label, input) {
      var l = h("label", "tex-field");
      l.appendChild(h("span", "", label));
      l.appendChild(input);
      return l;
    }
    var title = h("input"); title.type = "text"; title.maxLength = 120; title.value = state.title; title.placeholder = "เช่น สอบกลางภาค ภาคเรียนที่ 1";
    title.addEventListener("input", function () { state.title = title.value; });
    var subject = h("input"); subject.type = "text"; subject.maxLength = 60; subject.value = state.subject; subject.setAttribute("list", "tex-subject-list"); subject.placeholder = "เช่น สังคมศึกษา";
    subject.addEventListener("input", function () { state.subject = subject.value; });
    var dl = h("datalist"); dl.id = "tex-subject-list";
    (T.rooms || []).forEach(function (s) { var o = document.createElement("option"); o.value = s.label; dl.appendChild(o); });
    var duration = h("input"); duration.type = "number"; duration.min = 1; duration.max = 300; duration.value = state.duration;
    duration.addEventListener("input", function () { state.duration = duration.value; });
    meta.appendChild(field("ชื่อข้อสอบ", title));
    meta.appendChild(field("วิชา", subject));
    meta.appendChild(dl);
    meta.appendChild(field("เวลาสอบ (นาที)", duration));
    panel.appendChild(meta);

    var list = h("div", "tex-questions");
    var summary = h("p", "tex-summary");

    function updateSummary() {
      var pts = 0;
      state.questions.forEach(function (q) { pts += Number(q.points) || 0; });
      summary.textContent = "ทั้งหมด " + state.questions.length + " ข้อ · คะแนนเต็ม " + (Math.round(pts * 100) / 100);
    }

    function drawQuestions() {
      list.replaceChildren();
      state.questions.forEach(function (q, i) {
        var card = h("div", "tex-q");
        var head = h("div", "tex-q-head");
        head.appendChild(h("strong", "", "ข้อ " + (i + 1)));
        head.appendChild(badge(q.type === "mcq" ? "ข้อกา" : "ข้อเขียน", q.type === "mcq" ? "is-open" : "is-closed"));
        var pts = h("label", "tex-points");
        pts.appendChild(document.createTextNode("คะแนน "));
        var pin = h("input"); pin.type = "number"; pin.min = 0; pin.step = "0.5"; pin.value = q.points;
        pin.addEventListener("input", function () { q.points = pin.value; updateSummary(); });
        pts.appendChild(pin);
        head.appendChild(pts);
        var tools = h("div", "tex-q-tools");
        [["↑", function () { if (i > 0) { state.questions.splice(i - 1, 0, state.questions.splice(i, 1)[0]); drawQuestions(); } }],
         ["↓", function () { if (i < state.questions.length - 1) { state.questions.splice(i + 1, 0, state.questions.splice(i, 1)[0]); drawQuestions(); } }],
         ["ลบ", function () { state.questions.splice(i, 1); drawQuestions(); }]].forEach(function (b) {
          var btn = h("button", "tex-btn" + (b[0] === "ลบ" ? " is-danger" : ""), b[0]); btn.type = "button"; btn.addEventListener("click", b[1]); tools.appendChild(btn);
        });
        head.appendChild(tools);
        card.appendChild(head);

        var ta = h("textarea"); ta.rows = 2; ta.maxLength = 2000; ta.placeholder = "โจทย์"; ta.value = q.text;
        ta.addEventListener("input", function () { q.text = ta.value; });
        card.appendChild(ta);

        if (q.type === "mcq") {
          var ch = h("div", "tex-choices");
          q.choices.forEach(function (c, ci) {
            var r = h("div", "tex-choice");
            var radio = document.createElement("input"); radio.type = "radio"; radio.name = "ans-" + i; radio.checked = q.answer === ci; radio.title = "เฉลย";
            radio.addEventListener("change", function () { q.answer = ci; });
            r.appendChild(radio);
            r.appendChild(h("span", "tex-letter", LETTERS[ci]));
            var inp = h("input"); inp.type = "text"; inp.maxLength = 500; inp.value = c; inp.placeholder = "ตัวเลือก " + LETTERS[ci];
            inp.addEventListener("input", function () { q.choices[ci] = inp.value; });
            r.appendChild(inp);
            if (q.choices.length > 2) {
              var rm = h("button", "tex-btn", "✕"); rm.type = "button"; rm.title = "ลบตัวเลือก";
              rm.addEventListener("click", function () {
                q.choices.splice(ci, 1);
                if (q.answer === ci) q.answer = -1; else if (q.answer > ci) q.answer--;
                drawQuestions();
              });
              r.appendChild(rm);
            }
            ch.appendChild(r);
          });
          if (q.choices.length < 6) {
            var addc = h("button", "tex-btn", "+ เพิ่มตัวเลือก"); addc.type = "button";
            addc.addEventListener("click", function () { q.choices.push(""); drawQuestions(); });
            ch.appendChild(addc);
          }
          card.appendChild(ch);
          card.appendChild(h("p", "tex-hint", "เลือกวงกลมหน้าตัวเลือกที่เป็นเฉลย"));
        } else {
          card.appendChild(h("p", "tex-hint", "ข้อเขียน: นักเรียนพิมพ์คำตอบ ครูตรวจและให้คะแนนในหน้า “ติดตาม/ผลสอบ”"));
        }
        list.appendChild(card);
      });
      updateSummary();
    }
    drawQuestions();
    panel.appendChild(list);

    var adds = h("div", "tex-add-row");
    var a1 = h("button", "teacher-tool-button", "+ ข้อกา"); a1.type = "button";
    a1.addEventListener("click", function () { state.questions.push(blankQuestion("mcq")); drawQuestions(); });
    var a2 = h("button", "teacher-tool-button", "+ ข้อเขียน"); a2.type = "button";
    a2.addEventListener("click", function () { state.questions.push(blankQuestion("text")); drawQuestions(); });
    adds.appendChild(a1); adds.appendChild(a2); adds.appendChild(summary);
    panel.appendChild(adds);

    // นำเข้าแบบวางข้อความ
    var imp = document.createElement("details");
    imp.className = "tex-import";
    imp.appendChild(h("summary", "", "วางข้อสอบจาก Word/ข้อความ (นำเข้าเร็ว)"));
    imp.appendChild(h("pre", "tex-hint", "รูปแบบ (เว้นบรรทัดว่างระหว่างข้อ)\n1. เมืองหลวงของไทยคือ\nก. เชียงใหม่\nข. กรุงเทพฯ\nค. ภูเก็ต\nเฉลย: ข\n\n2. [เขียน] อธิบายสาเหตุของสงครามโลกครั้งที่ 1\n(5 คะแนน)"));
    var impArea = h("textarea"); impArea.rows = 8; impArea.placeholder = "วางข้อสอบที่นี่";
    imp.appendChild(impArea);
    var impBtn = h("button", "teacher-tool-button", "เพิ่มข้อสอบจากข้อความ"); impBtn.type = "button";
    impBtn.addEventListener("click", function () {
      var parsed = parseImport(impArea.value);
      if (!parsed.length) { toast("อ่านข้อสอบจากข้อความไม่ได้ ตรวจสอบรูปแบบอีกครั้ง", "warn"); return; }
      var missing = parsed.filter(function (q) { return q.type === "mcq" && q.answer < 0; }).length;
      if (state.questions.length === 1 && !state.questions[0].text.trim()) state.questions = [];
      parsed.forEach(function (q) { state.questions.push(q); });
      impArea.value = "";
      drawQuestions();
      toast("เพิ่ม " + parsed.length + " ข้อ" + (missing ? " (มี " + missing + " ข้อยังไม่ได้เลือกเฉลย)" : ""), missing ? "warn" : "");
    });
    imp.appendChild(impBtn);
    panel.appendChild(imp);

    var foot = h("div", "tex-foot");
    var cancel = h("button", "teacher-tool-button", "ยกเลิก"); cancel.type = "button";
    cancel.addEventListener("click", renderList);
    var save = h("button", "teacher-tool-button is-primary", "บันทึกข้อสอบ"); save.type = "button";
    save.addEventListener("click", function () {
      if (!state.title.trim()) { toast("กรุณาใส่ชื่อข้อสอบ", "warn"); return; }
      if (!state.questions.length) { toast("ต้องมีอย่างน้อย 1 ข้อ", "warn"); return; }
      for (var i = 0; i < state.questions.length; i++) {
        var q = state.questions[i];
        if (!q.text.trim()) { toast("ข้อ " + (i + 1) + " ยังไม่มีโจทย์", "warn"); return; }
        if (q.type === "mcq") {
          var filled = q.choices.filter(function (c) { return c.trim(); });
          if (filled.length < 2) { toast("ข้อ " + (i + 1) + " ต้องมีตัวเลือกอย่างน้อย 2 ข้อ", "warn"); return; }
          if (q.answer < 0 || !q.choices[q.answer] || !q.choices[q.answer].trim()) { toast("ข้อ " + (i + 1) + " ยังไม่ได้เลือกเฉลย", "warn"); return; }
        }
      }
      // ตัดตัวเลือกว่างและปรับตำแหน่งเฉลย
      var payload = state.questions.map(function (q) {
        if (q.type !== "mcq") return { type: "text", text: q.text, points: Number(q.points) || 0 };
        var map = [], choices = [];
        q.choices.forEach(function (c, ci) { if (c.trim()) { map[ci] = choices.length; choices.push(c); } });
        return { type: "mcq", text: q.text, choices: choices, answer: map[q.answer], points: Number(q.points) || 0 };
      });
      save.disabled = true; save.textContent = "กำลังบันทึก...";
      teacherPost("teacher_exam_save", {
        examId: state.examId, title: state.title.trim(), examSubject: state.subject.trim(),
        duration: state.duration, payload: JSON.stringify(payload)
      }).then(function (d) { toast(d.message); return refreshLists(); }).then(renderList)
        .catch(function (e) { save.disabled = false; save.textContent = "บันทึกข้อสอบ"; toast(e.message, "warn"); });
    });
    foot.appendChild(cancel); foot.appendChild(save);
    panel.appendChild(foot);
    window.scrollTo(0, 0);
  }

  // ---------- มอบหมาย ----------
  function openAssign(ex) {
    loadRooms().then(function (subjects) {
      var layer = h("div", "oe-overlay oe-overlay-top");
      var box = h("div", "oe-dialog tex-assign");
      box.appendChild(h("h3", "oe-dialog-title", "มอบหมายข้อสอบ"));
      box.appendChild(h("p", "oe-dialog-exam", ex.title));
      box.appendChild(h("p", "tex-hint", "เลือกเฉพาะห้องที่จะให้สอบ (เลือกได้หลายห้อง)"));

      var checks = [];
      var wrap = h("div", "tex-rooms");
      subjects.forEach(function (s) {
        var g = h("div", "tex-room-group");
        g.appendChild(h("p", "tex-room-subject", s.label));
        var grid = h("div", "tex-room-grid");
        s.rooms.slice().sort(function (a, b) { return Number(a.room) - Number(b.room); }).forEach(function (r) {
          var l = h("label", "tex-room-check");
          var cb = document.createElement("input"); cb.type = "checkbox";
          l.appendChild(cb); l.appendChild(h("span", "", r.label));
          grid.appendChild(l);
          checks.push({ cb: cb, subject: s.key, room: r.room });
        });
        g.appendChild(grid);
        wrap.appendChild(g);
      });
      if (!checks.length) wrap.appendChild(h("p", "tex-empty", "ยังไม่พบรายการห้อง กรุณากลับหน้าหลัก กด “รีเฟรชข้อมูล” แล้วลองใหม่"));
      box.appendChild(wrap);

      var code = h("input"); code.type = "text"; code.maxLength = 20; code.placeholder = "เว้นว่าง = ไม่ใช้รหัส";
      var viol = h("input"); viol.type = "number"; viol.min = 0; viol.max = 20; viol.value = 3;
      var dur = h("input"); dur.type = "number"; dur.min = 1; dur.max = 300; dur.value = ex.duration;
      var form = h("div", "tex-form");
      [["รหัสเข้าสอบ (แนะนำ)", code], ["ออกจากหน้าสอบได้ (ครั้ง)", viol], ["เวลาสอบ (นาที)", dur]].forEach(function (p) {
        var l = h("label", "tex-field"); l.appendChild(h("span", "", p[0])); l.appendChild(p[1]); form.appendChild(l);
      });
      box.appendChild(form);

      var actions = h("div", "oe-dialog-actions");
      var no = h("button", "oe-btn-secondary", "ยกเลิก"); no.type = "button";
      no.addEventListener("click", function () { layer.remove(); });
      var yes = h("button", "oe-btn-primary", "มอบหมาย"); yes.type = "button";
      yes.addEventListener("click", function () {
        var targets = checks.filter(function (c) { return c.cb.checked; }).map(function (c) { return { subject: c.subject, room: c.room }; });
        if (!targets.length) { toast("กรุณาเลือกห้องอย่างน้อย 1 ห้อง", "warn"); return; }
        yes.disabled = true; yes.textContent = "กำลังมอบหมาย...";
        teacherPost("teacher_exam_assign", {
          examId: ex.examId, code: code.value.trim(), maxViolations: viol.value, duration: dur.value, payload: JSON.stringify(targets)
        }).then(function (d) {
          layer.remove();
          toast(d.message + (d.skipped && d.skipped.length ? " (ข้าม: " + d.skipped.join(", ") + ")" : ""));
          return refreshLists();
        }).then(renderList).catch(function (e) { yes.disabled = false; yes.textContent = "มอบหมาย"; toast(e.message, "warn"); });
      });
      actions.appendChild(no); actions.appendChild(yes);
      box.appendChild(actions);
      layer.appendChild(box);
      document.body.appendChild(layer);
    });
  }

  // ---------- ติดตามสด ----------
  function openMonitor(assignId) {
    T.view = "monitor";
    T.monitorId = assignId;
    T.lastViol = {};
    var panel = $("teacher-exam-panel");
    panel.replaceChildren();
    panel.appendChild(h("p", "tex-empty", "กำลังโหลด..."));
    loadRooms().then(function () { return pollMonitor(true); });
    clearInterval(T.pollTimer);
    T.pollTimer = setInterval(function () {
      if (document.hidden || T.monitorId !== assignId) return;
      pollMonitor(false);
    }, 8000);
  }

  function pollMonitor(first) {
    var id = T.monitorId;
    if (!id) return Promise.resolve();
    return teacherPost("teacher_exam_monitor", { assignId: id }).then(function (d) {
      if (T.monitorId !== id) return;
      d.students.forEach(function (s) {
        var v = s.attempt ? s.attempt.violations : 0;
        var prev = T.lastViol[s.studentId];
        if (!first && prev !== undefined && v > prev) {
          toast("⚠️ " + (s.name || s.studentId) + " (เลขที่ " + s.number + ") ออกจากหน้าสอบ: " + (s.attempt.last || ""), "warn");
        } else if (!first && prev === undefined && v > 0) {
          toast("⚠️ " + (s.name || s.studentId) + " ออกจากหน้าสอบ: " + (s.attempt.last || ""), "warn");
        }
        T.lastViol[s.studentId] = v;
      });
      renderMonitor(d);
    }).catch(function (e) {
      if (first) { toast(e.message, "warn"); renderList(); }
    });
  }

  function renderMonitor(d) {
    var panel = $("teacher-exam-panel");
    var a = d.assignment;
    var scroll = window.scrollY;
    panel.replaceChildren();
    panel.appendChild(headerBar(a.title, subjectLabelOf(a.subject) + " · " + roomLabelOf(a.subject, a.room) + " · ออกจากหน้าสอบได้ " + a.maxViolations + " ครั้ง", "← กลับรายการ", function () {
      refreshLists().then(renderList).catch(renderList);
    }));

    var total = d.students.length, notStarted = 0, running = 0, done = 0, viol = 0;
    d.students.forEach(function (s) {
      if (!s.attempt) notStarted++;
      else if (s.attempt.status === "กำลังสอบ") running++;
      else done++;
      if (s.attempt && s.attempt.violations > 0) viol++;
    });
    var chips = h("div", "tex-chips");
    [["ทั้งห้อง", total, ""], ["ยังไม่เริ่ม", notStarted, ""], ["กำลังสอบ", running, running ? "is-live" : ""], ["ส่งแล้ว", done, "is-done"], ["ออกจากหน้าสอบ", viol, viol ? "is-danger" : ""]].forEach(function (c) {
      var chip = h("div", "tex-stat " + c[2]);
      chip.appendChild(h("strong", "", String(c[1])));
      chip.appendChild(h("span", "", c[0]));
      chips.appendChild(chip);
    });
    panel.appendChild(chips);
    panel.appendChild(h("p", "tex-live", "● อัปเดตอัตโนมัติทุก 8 วินาที · ล่าสุด " + (d.serverTime || "").slice(11)));

    var wrap = h("div", "tex-table-wrap");
    var table = h("table", "tex-table");
    var thead = h("thead"); var hr = h("tr");
    ["เลขที่", "ชื่อ", "สถานะ", "ออกจากหน้า", "เหตุการณ์ล่าสุด", "ข้อกา", "ข้อเขียน", "รวม", ""].forEach(function (t) { hr.appendChild(h("th", "", t)); });
    thead.appendChild(hr); table.appendChild(thead);
    var tb = h("tbody");
    d.students.slice().sort(function (x, y) { return Number(x.number) - Number(y.number); }).forEach(function (s) {
      var at = s.attempt;
      var tr = h("tr", at && at.violations ? "is-violation" : "");
      tr.appendChild(h("td", "", s.number));
      tr.appendChild(h("td", "tex-name", s.name));
      var st = h("td");
      if (!at) st.appendChild(badge("ยังไม่เริ่ม", "is-closed"));
      else st.appendChild(badge(at.status, at.status === "กำลังสอบ" ? "is-live" : at.status === "ส่งแล้ว" ? "is-done" : "is-danger"));
      tr.appendChild(st);
      tr.appendChild(h("td", at && at.violations ? "tex-viol" : "", at ? String(at.violations) : "-"));
      tr.appendChild(h("td", "tex-last", at ? at.last : ""));
      var finished = at && at.status !== "กำลังสอบ";
      tr.appendChild(h("td", "", at ? String(at.mcq) : "-"));
      tr.appendChild(h("td", "", finished ? (at.graded ? String(at.text) : "รอตรวจ") : "-"));
      tr.appendChild(h("td", "tex-total", at ? at.total + "/" + at.max : "-"));
      var act = h("td", "tex-act-cell");
      var actBox = h("div", "tex-actions");
      if (at) {
        var view = h("button", "tex-btn is-primary", finished ? "ตรวจ/ดูคำตอบ" : "ดูคำตอบ"); view.type = "button";
        view.addEventListener("click", function () { openGrade(at.attemptId); });
        actBox.appendChild(view);
        var rs = h("button", "tex-btn", "ให้สอบใหม่"); rs.type = "button";
        rs.addEventListener("click", function () {
          if (!confirm("ให้ " + s.name + " สอบใหม่? คำตอบเดิมจะถูกยกเลิก")) return;
          teacherPost("teacher_exam_reset", { attemptId: at.attemptId }).then(function (r) { toast(r.message); return pollMonitor(false); }).catch(function (e) { toast(e.message, "warn"); });
        });
        actBox.appendChild(rs);
      }
      act.appendChild(actBox);
      tr.appendChild(act);
      tb.appendChild(tr);
    });
    table.appendChild(tb); wrap.appendChild(table); panel.appendChild(wrap);
    panel.appendChild(h("p", "tex-hint", "บันทึกทุกคนทุกห้องอยู่ในชีต “ผลสอบ” (รวมทุกห้องในชีตเดียว) และประวัติการออกจากหน้าสอบอยู่ในชีต “บันทึกการออกจากหน้าสอบ”"));
    window.scrollTo(0, scroll);
  }

  // ---------- ตรวจข้อสอบ ----------
  function openGrade(attemptId) {
    teacherPost("teacher_exam_attempt", { attemptId: attemptId }).then(function (d) {
      var layer = h("div", "oe-overlay oe-overlay-top");
      var box = h("div", "oe-dialog tex-grade");
      var st = d.student, at = d.attempt;
      box.appendChild(h("h3", "oe-dialog-title", "เลขที่ " + st.number + " " + st.name));
      box.appendChild(h("p", "tex-meta", "สถานะ: " + at.status + " · ออกจากหน้าสอบ " + at.violations + " ครั้ง" + (at.last ? " · ล่าสุด: " + at.last : "")));
      var inputs = {};
      var list = h("div", "tex-grade-list");
      d.questions.forEach(function (q, i) {
        var c = h("div", "tex-q");
        var head = h("div", "tex-q-head");
        head.appendChild(h("strong", "", "ข้อ " + (i + 1)));
        head.appendChild(badge(q.type === "mcq" ? "ข้อกา" : "ข้อเขียน", q.type === "mcq" ? "is-open" : "is-closed"));
        head.appendChild(h("span", "tex-meta", q.points + " คะแนน"));
        c.appendChild(head);
        c.appendChild(h("p", "tex-q-text", q.text));
        var ans = d.answers[q.id];
        if (q.type === "mcq") {
          var ok = ans !== undefined && Number(ans) === q.answer;
          c.appendChild(h("p", ok ? "tex-ans is-right" : "tex-ans is-wrong",
            "นักเรียนตอบ: " + (ans === undefined ? "(ไม่ได้ตอบ)" : LETTERS[ans] + ". " + q.choices[ans]) + (ok ? "  ✓" : "  ✗")));
          if (!ok) c.appendChild(h("p", "tex-ans is-key", "เฉลย: " + LETTERS[q.answer] + ". " + q.choices[q.answer]));
        } else {
          var box2 = h("div", "tex-written", ans === undefined ? "(ไม่ได้ตอบ)" : ans);
          c.appendChild(box2);
          var l = h("label", "tex-points");
          l.appendChild(document.createTextNode("ให้คะแนน (เต็ม " + q.points + ") "));
          var inp = h("input"); inp.type = "number"; inp.min = 0; inp.max = q.points; inp.step = "0.5";
          if (d.textScores[q.id] !== undefined) inp.value = d.textScores[q.id];
          l.appendChild(inp); inputs[q.id] = inp;
          c.appendChild(l);
        }
        list.appendChild(c);
      });
      box.appendChild(list);

      var actions = h("div", "oe-dialog-actions");
      var close = h("button", "oe-btn-secondary", "ปิด"); close.type = "button";
      close.addEventListener("click", function () { layer.remove(); });
      actions.appendChild(close);
      if (Object.keys(inputs).length) {
        var save = h("button", "oe-btn-primary", "บันทึกคะแนนข้อเขียน"); save.type = "button";
        save.addEventListener("click", function () {
          var scores = {};
          Object.keys(inputs).forEach(function (k) { scores[k] = inputs[k].value; });
          save.disabled = true;
          teacherPost("teacher_exam_grade", { attemptId: attemptId, payload: JSON.stringify(scores) })
            .then(function (r) { toast(r.message + " (รวม " + r.total + ")"); layer.remove(); return pollMonitor(false); })
            .catch(function (e) { save.disabled = false; toast(e.message, "warn"); });
        });
        actions.appendChild(save);
      }
      box.appendChild(actions);
      layer.appendChild(box);
      document.body.appendChild(layer);
    }).catch(function (e) { toast(e.message, "warn"); });
  }

  /* =====================================================
     เริ่มทำงาน
     ===================================================== */
  document.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("#teacher-exam-open")) openPanel();
  });

  function init() {
    watchDashboard();
    watchPages();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // ครูอาจแสดงแดชบอร์ดภายหลัง
  setTimeout(init, 1500);

  window.__examTest = { parseImport: parseImport };
})();
