/* =====================================================
   ระบบสอบออนไลน์ (นักเรียน + ครู) เชื่อมต่อ Supabase
   ต้องโหลดหลัง script.js และ @supabase/supabase-js
   ===================================================== */
(function () {
  "use strict";

  function f2(v) {
    if (v === null || v === undefined) return "";
    var s = String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s).toFixed(2) : String(v);
  }

  var SB_CFG = window.__SUPABASE_CONFIG || {};
  var sb = (window.supabase && SB_CFG.url && SB_CFG.anonKey)
    ? window.supabase.createClient(SB_CFG.url, SB_CFG.anonKey)
    : null;

  var LETTERS = ["ก", "ข", "ค", "ง", "จ", "ฉ"];

  function $(id) { return document.getElementById(id); }

  function h(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function rpc(fnName, params) {
    if (!sb) return Promise.reject(new Error("ยังไม่ได้เชื่อมต่อฐานข้อมูล Supabase"));
    params = params || {};
    if (fnName.indexOf("teacher_") === 0) {
      var tk = "";
      try { tk = sessionStorage.getItem("teacherToken") || ""; } catch (e) {}
      params = Object.assign({ p_token: tk }, params);
    }
    return sb.rpc(fnName, params).then(function (res) {
      if (res.error) throw new Error(res.error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
      return res.data;
    });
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

  function fmtThaiTime(iso) {
    if (!iso) return "";
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      return d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (e) {
      return String(iso);
    }
  }

  function submitReasonLabel(reason) {
    if (reason === "timeout") return "หมดเวลา";
    if (reason === "violation") return "ถูกบังคับส่ง";
    if (reason === "forced") return "ครูบังคับส่ง";
    return "ส่งแล้ว";
  }

  /* =====================================================
     นักเรียน
     ===================================================== */
  var student = null;     // { subject, room, studentId, studentName, studentNo }
  var exams = [];         // รายการข้อสอบของห้องนี้จาก Supabase
  var popupTimer = null;
  var popupShownFor = "";
  var session = null;     // การสอบที่กำลังทำ

  function readStudentProfileFromDOM(d) {
    var nameEl = $("student-name");
    var numEl = $("student-number");
    var rawName = (d.studentName || (nameEl && nameEl.textContent) || "").trim();
    var rawNo = (d.studentNo || (numEl && numEl.textContent) || "").replace(/^เลขที่\s*/, "").trim();
    return {
      subject: String(d.subject || ""),
      room: String(d.room || ""),
      studentId: String(d.studentId || ""),
      studentName: rawName,
      studentNo: rawNo
    };
  }

  function storeGet(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } }
  function storeSet(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } }
  function storeRemove(key) { try { localStorage.removeItem(key); } catch (e) {} }
  function scoreHidden(assignId) { return !!storeGet("examHideScore:" + assignId); }

  var serverOffsetMs = 0;
  function notOpenYet(e) {
    return !!(e.startMs && e.state === "not_started" && Date.now() + serverOffsetMs < e.startMs);
  }

  function stateLabel(e) {
    if (notOpenYet(e)) return { text: "เปิดสอบ " + new Date(e.startMs).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), cls: "is-closed" };
    if (e.state === "inprogress") return { text: "กำลังสอบอยู่ (ทำต่อ)", cls: "is-running" };
    if (e.state === "done") return { text: e.resultStatus || "ส่งแล้ว", cls: "is-done" };
    if (e.closed) return { text: "ปิดรับแล้ว", cls: "is-closed" };
    return { text: "ยังไม่ได้สอบ", cls: "is-open" };
  }

  function renderStudentExams() {
    var section = $("online-exam-section");
    var list = $("online-exam-list");
    var menu = $("online-exam-menu-item");
    var badge = $("online-exam-menu-badge");
    if (!section || !list) return;

    window.__stuExams = exams;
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
      var metaParts = ["เวลาสอบ " + (e.duration || "-") + " นาที"];
      if (e.questionCount) metaParts.push(e.questionCount + " ข้อ");
      if (e.state === "done" && e.totalScore != null && !e.hideScore) {
        metaParts.push("ได้ " + e.totalScore + "/" + e.totalPoints + " คะแนน");
      }
      info.appendChild(h("p", "oe-meta", metaParts.join(" · ")));
      row.appendChild(info);
      var right = h("div", "oe-right");
      right.appendChild(h("span", "oe-badge " + st.cls, st.text));
      if (((e.state !== "done" && !e.closed) || e.state === "inprogress") && !notOpenYet(e)) {
        var btn = h("button", "oe-start", e.state === "inprogress" ? "ทำต่อ" : "เริ่มสอบ");
        btn.type = "button";
        btn.addEventListener("click", function () { openStartDialog(e); });
        right.appendChild(btn);
      }
      row.appendChild(right);
      list.appendChild(row);
    });
  }

  function loadStudentExams() {
    if (!student || !student.studentId || !student.subject || !student.room) return Promise.resolve();
    return rpc("get_student_available_exams", {
      p_student_id: student.studentId,
      p_subject: student.subject,
      p_class_room: student.room
    }).then(function (res) {
      var serverNow = res && res.server_now ? new Date(res.server_now).getTime() : Date.now();
      serverOffsetMs = serverNow - Date.now();
      if (!window.__exStartTick) {
        window.__exStartTick = setInterval(function () {
          if (!session && exams.some(function (x) { return x.startMs; })) renderStudentExams();
        }, 15000);
      }
      var list = (res && res.exams) || [];
      exams = list.map(function (item) {
        var sub = item.submission || { status: "not_started" };
        var endMs = item.end_at ? new Date(item.end_at).getTime() : null;
        var isClosed = item.assignment_status === "closed" || (endMs && serverNow > endMs);
        var mappedState = sub.status === "submitted"
          ? "done"
          : (sub.status === "in_progress" ? "inprogress" : "not_started");
        return {
          assignId: item.assignment_id,
          examId: item.exam_id,
          title: item.title,
          duration: item.duration_minutes,
          maxViolations: item.max_tab_switches,
          questionCount: item.question_count,
          totalPoints: item.total_points,
          needsCode: !!item.needs_code,
          closed: isClosed,
          startMs: item.start_at ? new Date(item.start_at).getTime() : null,
          state: mappedState,
          resultStatus: mappedState === "done" ? submitReasonLabel(sub.submit_reason) : "",
          totalScore: sub.total_score,
          hideScore: item.show_score_immediately === false || scoreHidden(item.assignment_id)
        };
      });
      renderStudentExams();
      schedulePopup();
    }).catch(function () {
      exams = [];
      renderStudentExams();
    });
  }

  window.addEventListener("student-loaded", function (event) {
    var d = event.detail || {};
    student = readStudentProfileFromDOM(d);
    exams = [];
    renderStudentExams();

    var pend = (d.data && d.data.assignments || []).filter(function (a) { return a.status === "missing"; }).length;
    var pb = $("menu-pending-badge");
    if (pb) { pb.textContent = String(pend); pb.classList.toggle("hidden", !pend); }

    loadStudentExams();
  });

  function otherPopupOpen() {
    var a1 = $("studentPopup-overlay"), a2 = $("student-popup-overlay"), b = $("pending-work-modal");
    return (a1 && !a1.classList.contains("hidden")) ||
           (a2 && !a2.classList.contains("hidden")) ||
           (b && !b.classList.contains("hidden"));
  }

  function schedulePopup() {
    clearInterval(popupTimer);
    var target = exams.filter(function (e) { return e.state !== "done" && !e.closed; })[0];
    if (!target || session || !student) return;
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
    if (e.state !== "inprogress") {
      var label = h("label", "oe-code-label", e.needsCode ? "รหัสเข้าสอบ (ขอจากครู)" : "รหัสเข้าสอบ (ถ้าครูกำหนดไว้ ให้กรอกที่นี่)");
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
      if (codeInput && e.needsCode && !codeInput.value.trim()) { msg.textContent = "กรุณากรอกรหัสเข้าสอบ"; codeInput.focus(); return; }

      try {
        var root = document.documentElement;
        var req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (req) { var p = req.call(root); if (p && p.catch) p.catch(function () {}); }
      } catch (err) {}

      student = readStudentProfileFromDOM(student);
      go.disabled = true; later.disabled = true;
      go.textContent = "กำลังเตรียมข้อสอบ...";

      rpc("start_or_resume_exam", {
        p_assignment_id: e.assignId,
        p_student_id: student.studentId,
        p_student_name: student.studentName,
        p_student_no: student.studentNo,
        p_class_room: student.room,
        p_access_code: codeInput ? codeInput.value.trim() : ""
      }).then(function (reply) {
        closeStartDialog();
        var sub = reply.submission || {};
        if (sub.status === "submitted") {
          e.state = "done";
          e.resultStatus = submitReasonLabel(sub.submit_reason);
          renderStudentExams();
          leaveFullscreen();
          toast("ข้อสอบนี้ส่งแล้ว (" + e.resultStatus + ")");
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
    var sub = reply.submission || {};
    var exMeta = reply.exam || {};
    var serverNowMs = new Date(reply.server_now).getTime();
    var startedAtMs = new Date(sub.started_at).getTime();
    var durationMs = (Number(exMeta.duration_minutes) || 30) * 60 * 1000;
    var endsAtMs = startedAtMs + durationMs;
    if (reply.end_at) {
      var hardEnd = new Date(reply.end_at).getTime();
      if (!isNaN(hardEnd) && hardEnd < endsAtMs) endsAtMs = hardEnd;
    }

    var mappedQuestions = (reply.questions || []).map(function (q) {
      return {
        id: q.id,
        type: q.question_type === "written" ? "text" : "mcq",
        text: q.question_text,
        choices: Array.isArray(q.choices) ? q.choices : [],
        points: Number(q.points) || 0
      };
    });

    // สุ่มลำดับข้อ/ตัวเลือกต่อคน: ใช้ seed จากรหัสการสอบ ทำให้รีเฟรชแล้วลำดับเดิม
    function seedFrom(str) {
      var hsh = 2166136261;
      for (var si = 0; si < str.length; si++) { hsh ^= str.charCodeAt(si); hsh = Math.imul(hsh, 16777619); }
      return hsh >>> 0;
    }
    function rng(seed) {
      var a = seed;
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function shuffled(arr, rand) {
      var out = arr.slice();
      for (var k = out.length - 1; k > 0; k--) {
        var r = Math.floor(rand() * (k + 1));
        var tmp = out[k]; out[k] = out[r]; out[r] = tmp;
      }
      return out;
    }
    mappedQuestions.forEach(function (q) {
      q.perm = q.choices.map(function (_, ci) { return ci; });
      if (exMeta.shuffle_choices && q.type === "mcq") {
        q.perm = shuffled(q.perm, rng(seedFrom(String(sub.id) + "|" + q.id)));
      }
    });
    if (exMeta.shuffle_questions) {
      mappedQuestions = shuffled(mappedQuestions, rng(seedFrom(String(sub.id) + "|order")));
    }

    var s = {
      exam: exam,
      attemptId: sub.id,
      studentId: student.studentId,
      title: exMeta.title || exam.title,
      endsAt: endsAtMs,
      offset: serverNowMs - Date.now(),
      maxViolations: Number(exMeta.max_tab_switches != null ? exMeta.max_tab_switches : 3),
      violations: Number(sub.tab_leave_count) || 0,
      questions: mappedQuestions,
      answers: Object.assign({}, sub.answers || {}),
      dirty: false,
      lastSentAt: Date.now(),
      away: false,
      ended: false,
      submitting: false,
      saving: false,
      handlers: []
    };
    session = s;
    document.body.classList.add("exam-active");

    // สำรองคำตอบในเครื่อง: base = คำตอบล่าสุดที่เซิร์ฟเวอร์ยืนยันแล้ว
    var draftKey = "examDraft:" + sub.id;
    var base = Object.assign({}, sub.answers || {});
    var draft = storeGet(draftKey);
    var restored = 0;
    if (draft && draft.startedAt === sub.started_at && draft.answers) {
      Object.keys(draft.answers).forEach(function (qid) {
        var mine = draft.answers[qid];
        // กู้คืนเฉพาะข้อที่เครื่องนี้ยังส่งไม่สำเร็จ และเซิร์ฟเวอร์ไม่ได้ถูกแก้จากที่อื่น
        if (mine !== (draft.base || {})[qid] && s.answers[qid] === (draft.base || {})[qid] && mine !== s.answers[qid]) {
          s.answers[qid] = mine;
          restored++;
        }
      });
      if (restored) s.dirty = true;
    }
    function writeDraft() {
      return storeSet(draftKey, { startedAt: sub.started_at, base: base, answers: s.answers });
    }

    var page = h("div", "ex-page");
    page.id = "exam-page";

    var bar = h("div", "ex-bar");
    var titleBox = h("div", "ex-bar-title");
    titleBox.appendChild(h("strong", "", s.title));
    var viol = h("span", "ex-viol");
    titleBox.appendChild(viol);
    var saveState = h("span", "ex-save");
    saveState.setAttribute("role", "status");
    titleBox.appendChild(saveState);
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
        var choices = h("div", "ex-choices");
        q.perm.forEach(function (ci, di) {
          var c = q.choices[ci];
          var label = h("label", "ex-choice");
          var radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "ex-" + q.id;
          radio.value = String(ci);
          if (s.answers[q.id] !== undefined && s.answers[q.id] !== "" && Number(s.answers[q.id]) === ci) {
            radio.checked = true;
            label.classList.add("is-picked");
          }
          radio.addEventListener("change", function () {
            s.answers[q.id] = String(ci);
            choices.querySelectorAll(".ex-choice").forEach(function (n) { n.classList.remove("is-picked"); });
            label.classList.add("is-picked");
            markDirty();
          });
          label.appendChild(radio);
          label.appendChild(h("span", "ex-choice-letter", LETTERS[di] || String(di + 1)));
          label.appendChild(h("span", "ex-choice-text", c));
          choices.appendChild(label);
        });
        card.appendChild(choices);
      } else {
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

    var cover = h("div", "ex-cover hidden");
    var coverBox = h("div", "ex-cover-box");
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
      progressFill.style.width = (s.questions.length ? Math.round(answered * 100 / s.questions.length) : 0) + "%";
      return answered;
    }
    updateProgress();

    var debounceTimer = null;
    var backedUp = true;
    function showSave(kind, text) {
      saveState.className = "ex-save " + kind;
      saveState.textContent = text;
    }
    function showUnsaved(failed) {
      var where = backedUp ? " (สำรองในเครื่องแล้ว)" : "";
      if (failed) showSave("is-error", "ยังไม่บันทึก เชื่อมต่อไม่ได้" + where);
      else showSave("is-pending", "● ยังไม่บันทึก" + where);
    }
    function markDirty() {
      s.dirty = true;
      updateProgress();
      backedUp = writeDraft();
      showUnsaved(navigator.onLine === false);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () { saveAnswers(false); }, 3000);
    }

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
      s.lastSentAt = Date.now();
      var sent = Object.assign({}, s.answers);
      showSave("is-pending", "กำลังบันทึก...");
      return rpc("autosave_exam_answers", {
        p_submission_id: s.attemptId,
        p_student_id: s.studentId,
        p_answers: sent
      }).then(function (r) {
        if (s.ended) return;
        if (r && r.status && r.status !== "in_progress") {
          // ถูกส่งจากฝั่งเซิร์ฟเวอร์แล้ว (เช่น ครูบังคับส่ง)
          finishExam(submitReasonLabel(r.status), false, null);
          return;
        }
        if (r && r.success === false) throw new Error(r.message || "บันทึกไม่สำเร็จ");
        base = sent;
        backedUp = writeDraft();
        if (s.dirty) showUnsaved(false);
        else showSave("", "บันทึกแล้ว " + fmtThaiTime(new Date().toISOString()));
      }).catch(function () {
        s.dirty = true;
        if (!s.ended) showUnsaved(true);
      }).then(function () {
        s.saving = false;
      });
    }
    // ทุก 10 วินาที: ส่งถ้ามีการแก้ไข และส่งซ้ำทุก 60 วินาทีเพื่อเช็กว่าครูบังคับส่งหรือยัง
    var saveTimer = setInterval(function () { saveAnswers(Date.now() - s.lastSentAt >= 60000); }, 10000);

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
      rpc("log_exam_tab_leave", {
        p_submission_id: s.attemptId,
        p_student_id: s.studentId,
        p_event_type: reason,
        p_detail: reason
      }).then(function (r) {
        if (r && r.tab_leave_count != null) {
          s.violations = Math.max(s.violations, Number(r.tab_leave_count));
          updateViol();
        }
        if ((r && r.should_auto_submit) || s.violations > s.maxViolations) {
          submit("violation");
        }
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

    on(window, "offline", function () { showUnsaved(true); });
    on(window, "online", function () { saveAnswers(true); });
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
        s.away = false;
        if (fullscreenSupported() && !isFullscreen()) {
          s.away = true;
          coverMsg.textContent = "กรุณากด “อนุญาต” เพื่อเข้าโหมดเต็มหน้าจอ แล้วกดปุ่มอีกครั้ง";
          return;
        }
        cover.classList.add("hidden");
      }, 250);
    });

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
    on(document, "keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      var block =
        k === "f12" || k === "printscreen" || k === "f5" ||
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
      if (s.ended || !SB_CFG.url || !SB_CFG.anonKey) return;
      try {
        fetch(SB_CFG.url + "/rest/v1/rpc/autosave_exam_answers", {
          method: "POST",
          keepalive: true,
          headers: {
            "Content-Type": "application/json",
            "apikey": SB_CFG.anonKey,
            "Authorization": "Bearer " + SB_CFG.anonKey
          },
          body: JSON.stringify({
            p_submission_id: s.attemptId,
            p_student_id: s.studentId,
            p_answers: s.answers
          })
        });
      } catch (err) {}
    });

    try { history.pushState({ exam: 1 }, "", location.href); } catch (e) {}
    on(window, "popstate", function () {
      try { history.pushState({ exam: 1 }, "", location.href); } catch (e) {}
      if (!s.ended) toast("กำลังสอบอยู่ ไม่สามารถย้อนกลับได้", "warn");
    });

    function submit(reason) {
      if (s.ended || s.submitting) return;
      s.submitting = true;
      submitBtn.disabled = true; footSubmit.disabled = true;
      var reasonCode = reason || "manual";
      toast(reasonCode === "timeout" ? "หมดเวลา กำลังส่งข้อสอบ..." : (reasonCode === "violation" ? "เกินจำนวนครั้งที่กำหนด กำลังส่งข้อสอบ..." : "กำลังส่งข้อสอบ..."));
      var tries = 0;
      (function go() {
        rpc("submit_exam", {
          p_submission_id: s.attemptId,
          p_student_id: s.studentId,
          p_answers: s.answers,
          p_submit_reason: reasonCode
        }).then(function (r) {
          finishExam(submitReasonLabel(reasonCode), reasonCode === "violation", r);
        }).catch(function (err) {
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
      var total = s.questions.length;
      var unanswered = total - s.questions.filter(function (q) {
        var v = s.answers[q.id]; return v !== undefined && v !== null && String(v).trim() !== "";
      }).length;
      var text = unanswered ? "ยังไม่ได้ตอบ " + unanswered + " ข้อ ต้องการส่งข้อสอบหรือไม่?" : "ตรวจคำตอบครบแล้ว ต้องการส่งข้อสอบหรือไม่?";
      confirmBox(text, "ส่งข้อสอบ", "กลับไปตรวจ", function () { submit("manual"); });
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

    function finishExam(status, forced, result) {
      if (s.ended) return;
      s.ended = true;
      clearInterval(tickTimer); clearInterval(saveTimer); clearTimeout(debounceTimer);
      storeRemove(draftKey);
      if (result && result.show_score_immediately === false) {
        storeSet("examHideScore:" + exam.assignId, true);
        exam.hideScore = true;
      }
      s.handlers.forEach(function (x) { x[0].removeEventListener(x[1], x[2], x[3]); });
      leaveFullscreen();
      page.replaceChildren();
      var end = h("div", "ex-end");
      end.appendChild(h("h2", "", forced ? "ระบบส่งข้อสอบให้แล้ว" : "ส่งข้อสอบเรียบร้อย"));
      end.appendChild(h("p", "", forced
        ? "คุณออกจากหน้าสอบเกินจำนวนที่กำหนด ระบบจึงส่งคำตอบที่ทำไว้ให้ครูโดยอัตโนมัติ (" + status + ")"
        : status === "หมดเวลา" ? "หมดเวลาสอบ ระบบส่งคำตอบของคุณแล้ว" : "บันทึกคำตอบเรียบร้อยแล้ว"));

      if (result && result.show_score_immediately && result.total_score != null) {
        var scoreNote = result.has_written
          ? "คะแนนปรนัยเบื้องต้น " + result.auto_score + " / " + result.total_points + " คะแนน (รอครูตรวจข้อเขียน)"
          : "คะแนนที่ได้ " + result.total_score + " / " + result.total_points + " คะแนน";
        end.appendChild(h("p", "font-semibold text-purple-700 mt-2", scoreNote));
        exam.totalScore = result.total_score;
      }

      var back = h("button", "oe-btn-primary", "กลับหน้าหลัก");
      back.type = "button";
      back.addEventListener("click", function () {
        page.remove();
        document.body.classList.remove("exam-active");
        session = null;
        loadStudentExams();
      });
      end.appendChild(back);
      page.appendChild(end);
      exam.state = "done";
      exam.resultStatus = status;
      renderStudentExams();
    }

    if (restored) {
      toast("กู้คำตอบที่ยังไม่ได้บันทึกจากเครื่องนี้ " + restored + " ข้อ");
      saveAnswers(true);
    } else showSave("", "บันทึกแล้ว");
    if (reply.resumed) {
      toast("กลับเข้าหน้าสอบ ระบบบันทึกเป็นการออกจากหน้าสอบ 1 ครั้ง", "warn");
      if (s.violations > s.maxViolations) submit("violation");
    }
    window.scrollTo(0, 0);

    window.__examSession = s;
    window.__examReportAway = reportAway;
  }

  /* =====================================================
     ครู
     ===================================================== */
  var T = {
    exams: [], assigns: [], rooms: null, view: "list", monitorId: null,
    monitorData: null, monitorChannel: null,
    pollTimer: null, entryTimer: null, lastViol: {}, loadingList: false
  };
  window.__examState = T;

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

  function buildRoomsStructure(roomsList, subjectLabels) {
    var order = [], map = {};
    (roomsList || []).forEach(function (r) {
      if (!map[r.subject]) {
        var label = (subjectLabels && subjectLabels[r.subject]) ||
          (window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject);
        map[r.subject] = { key: r.subject, label: label, rooms: [] };
        order.push(r.subject);
      }
      var list = Array.isArray(r.studentList) ? r.studentList : (Array.isArray(r.students) ? r.students : []);
      map[r.subject].rooms.push({
        room: String(r.room),
        rawLabel: String(r.roomLabel || r.room),
        label: "ห้อง " + (r.roomLabel || r.room),
        students: list
      });
    });
    return order.map(function (k) { return map[k]; });
  }

  function roomsFromDashboard() {
    return buildRoomsStructure(window.teacherRoomData || [], window.teacherSubjectLabels || {});
  }

  function loadRooms() {
    var local = roomsFromDashboard();
    if (local.length) { T.rooms = local; return Promise.resolve(T.rooms); }
    if (T.rooms && T.rooms.length) return Promise.resolve(T.rooms);
    var token = sessionStorage.getItem("teacherToken");
    if (token && window.__SUPABASE_RPC) {
      return window.__SUPABASE_RPC("dash_teacher_get_overview", { p_token: token }).then(function (data) {
        if (data && data.success && Array.isArray(data.rooms)) {
          window.teacherRoomData = data.rooms;
          window.teacherSubjectLabels = data.subjectLabels || {};
          T.rooms = buildRoomsStructure(data.rooms, data.subjectLabels);
          return T.rooms;
        }
        return [];
      }).catch(function () { return []; });
    }
    return Promise.resolve([]);
  }

  function normRoom(v) {
    return String(v || "").replace(/^ห้อง\s*/i, "").replace(/^ม\.\d+\//, "").trim();
  }

  function roomObjOf(subject, room) {
    var found = null;
    var targetNorm = normRoom(room);
    (T.rooms || []).forEach(function (s) {
      if (s.key !== subject) return;
      s.rooms.forEach(function (r) {
        if (String(r.room) === String(room) || normRoom(r.room) === targetNorm || String(r.rawLabel) === String(room)) {
          found = r;
        }
      });
    });
    return found;
  }

  function roomLabelOf(subject, room) {
    var r = roomObjOf(subject, room);
    return (r && r.label) || ("ห้อง " + room);
  }

  function subjectLabelOf(subject) {
    var s = (T.rooms || []).filter(function (x) { return x.key === subject; })[0];
    return s ? s.label : subject;
  }

  function refreshLists() {
    T.loadingList = true;
    return Promise.all([
      rpc("teacher_get_exams"),
      rpc("teacher_get_exam_stats").then(function (d) { return { data: d || [] }; }).catch(function () {
        /* ยังไม่ได้สร้างฟังก์ชันบนเซิร์ฟเวอร์: ใช้วิธีเดิมชั่วคราว (จะอ่านไม่ได้หลังปิดสิทธิ์อ่านสาธารณะ) */
        return sb ? sb.from("exam_submissions").select("assignment_id, status, tab_leave_count") : { data: [] };
      })
    ]).then(function (res) {
      var rawExams = res[0] || [];
      var subs = (res[1] && res[1].data) || [];

      var statMap = {};
      subs.forEach(function (s) {
        if (!statMap[s.assignment_id]) statMap[s.assignment_id] = { started: 0, running: 0, done: 0, violators: 0 };
        var st = statMap[s.assignment_id];
        if (s.status !== "not_started") st.started++;
        if (s.status === "in_progress") st.running++;
        if (s.status === "submitted") st.done++;
        if (Number(s.tab_leave_count) > 0) st.violators++;
      });

      T.exams = rawExams.map(function (e) {
        return {
          examId: e.id,
          title: e.title,
          subject: e.subject,
          duration: e.duration_minutes,
          maxScore: Number(e.total_points) || 0,
          count: Number(e.question_count) || 0
        };
      });

      var flatAssigns = [];
      rawExams.forEach(function (e) {
        (e.assignments || []).forEach(function (a) {
          var st = statMap[a.id] || { started: 0, running: 0, done: 0, violators: 0 };
          flatAssigns.push({
            assignId: a.id,
            examId: e.id,
            title: e.title,
            subject: a.subject,
            room: a.class_room,
            status: a.status === "active" ? "open" : "closed",
            code: a.access_code || "",
            duration: a.duration_minutes || e.duration_minutes,
            maxViolations: a.max_tab_switches != null ? a.max_tab_switches : e.max_tab_switches,
            started: st.started,
            running: st.running,
            done: st.done,
            violators: st.violators,
            createdAt: a.created_at || ""
          });
        });
      });

      flatAssigns.sort(function (x, y) { return String(x.createdAt).localeCompare(String(y.createdAt)); });
      T.assigns = flatAssigns;
      T.loadingList = false;
      updateEntryInfo();
    }).catch(function (e) {
      T.loadingList = false;
      throw e;
    });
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

  window.__examClosePanel = closePanel;

  // ปุ่มอัปเดตข้อมูล: หน้ารายการและหน้าติดตามผลเท่านั้น (หน้าแก้ไขไม่โหลดทับงานที่พิมพ์ค้างไว้)
  window.__examRefresh = function () {
    if (T.view === "monitor") return pollMonitor(false);
    if (T.view === "list") return refreshLists().then(function () { if (T.view === "list") renderList(); });
    return null;
  };

  function stopMonitor() {
    clearInterval(T.pollTimer);
    T.pollTimer = null;
    T.monitorId = null;
    if (T.scoreClose) T.scoreClose();
    if (T.monitorChannel && sb) {
      try { sb.removeChannel(T.monitorChannel); } catch (e) {}
      T.monitorChannel = null;
    }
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
    panel.appendChild(headerBar("ข้อสอบออนไลน์", "จัดการคลังข้อสอบและติดตามการสอบแบบเรียลไทม์", "← กลับหน้าหลัก", closePanel));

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
      info.appendChild(h("p", "tex-meta", [ex.subject, ex.count + " ข้อ", ex.duration + " นาที", "เต็ม " + f2(ex.maxScore) + " คะแนน"].filter(Boolean).join(" · ")));
      row.appendChild(info);
      var act = h("div", "tex-actions");
      [["มอบหมาย", "is-primary", function () { openAssign(ex); }],
       ["ข้อสอบกระดาษ", "", function () { openPaper(ex.examId); }],
       ["สรุปผลรายห้อง", "", function () { openRoomSummary(ex); }],
       ["แก้ไข", "", function () { openEditor(ex.examId); }],
       ["ทำสำเนา", "", function () { openEditor(ex.examId, true); }],
       ["ลบ", "is-danger", function () { deleteExam(ex); }]].forEach(function (b) {
        var btn = h("button", "tex-btn " + b[1], b[0]); btn.type = "button"; btn.addEventListener("click", b[2]); act.appendChild(btn);
      });
      row.appendChild(act);
      bank.appendChild(row);
    });
    panel.appendChild(bank);

    var asg = h("div", "tex-block");
    var ah = h("div", "tex-block-head");
    ah.appendChild(h("h3", "", "การสอบที่มอบหมายให้ห้อง"));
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
        var nextStatus = a.status === "open" ? "closed" : "active";
        rpc("teacher_update_assignment_status", { p_assignment_id: a.assignId, p_status: nextStatus })
          .then(function () {
            toast(nextStatus === "active" ? "เปิดรับคำตอบแล้ว" : "ปิดรับคำตอบแล้ว");
            return refreshLists();
          }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
      });
      var del = h("button", "tex-btn is-danger", "ยกเลิก"); del.type = "button";
      del.addEventListener("click", function () {
        askYes("ยกเลิกการมอบหมาย \"" + a.title + "\" ให้ " + roomLabelOf(a.subject, a.room) + " ? (ผลสอบของห้องนี้จะถูกลบด้วย)", function () {
        rpc("teacher_unassign_exam", { p_assignment_id: a.assignId })
          .then(function () {
            toast("ยกเลิกการมอบหมายแล้ว");
            return refreshLists();
          }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
      });});
      act.appendChild(mon); act.appendChild(tog); act.appendChild(del);
      row.appendChild(act);
      asg.appendChild(row);
    });
    panel.appendChild(asg);
  }

  // จัดหน้าเป็นข้อสอบกระดาษ (exam-paper.js)
  function openPaper(examId) {
    if (!window.ExamPaper) { toast("ไม่พบไฟล์ exam-paper.js", "warn"); return; }
    rpc("teacher_get_exam_detail", { p_exam_id: examId }).then(function (d) {
      stopMonitor();
      T.view = "edit";
      window.ExamPaper.mount($("teacher-exam-panel"), d, renderList);
    }).catch(function (e) { toast(e.message, "warn"); });
  }

  function deleteExam(ex) {
    askYes("ลบข้อสอบ \"" + ex.title + "\" ออกจากคลัง?", function () {
    rpc("teacher_delete_exam", { p_exam_id: ex.examId })
      .then(function () {
        toast("ลบข้อสอบเรียบร้อย");
        return refreshLists();
      }).then(renderList).catch(function (e) { toast(e.message, "warn"); });
  });}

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
      ? rpc("teacher_get_exam_detail", { p_exam_id: examId }).then(function (d) {
          var ex = d.exam || {};
          return {
            examId: ex.id,
            title: ex.title || "",
            subject: ex.subject || "",
            duration: ex.duration_minutes || 30,
            shuffleQ: !!ex.shuffle_questions,
            shuffleC: !!ex.shuffle_choices,
            showScore: ex.show_score_immediately !== false,
            locked: !!d.has_submissions,
            questions: (d.questions || []).map(function (q) {
              if (q.question_type === "written") {
                return { type: "text", text: q.question_text || "", points: Number(q.points) || 5 };
              }
              return {
                type: "mcq",
                text: q.question_text || "",
                choices: Array.isArray(q.choices) && q.choices.length ? q.choices : ["", "", "", ""],
                answer: q.correct_answer != null && q.correct_answer !== "" ? Number(q.correct_answer) : -1,
                points: Number(q.points) || 1
              };
            })
          };
        })
      : Promise.resolve({ title: "", subject: "", duration: 30, questions: [blankQuestion("mcq")], locked: false });

    Promise.all([ready, loadRooms()]).then(function (res) {
      var exam = res[0];
      var state = {
        examId: asCopy ? "" : (exam.examId || ""),
        title: asCopy ? exam.title + " (สำเนา)" : exam.title,
        subject: exam.subject || "",
        duration: exam.duration || 30,
        shuffleQ: !!exam.shuffleQ,
        shuffleC: !!exam.shuffleC,
        showScore: exam.showScore !== false,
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
    function checkField(label, key) {
      var l = h("label", "tex-field tex-check");
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!state[key];
      cb.addEventListener("change", function () { state[key] = cb.checked; });
      l.appendChild(cb); l.appendChild(h("span", "", label));
      return l;
    }
    meta.appendChild(checkField("สุ่มลำดับข้อให้นักเรียนแต่ละคน", "shuffleQ"));
    meta.appendChild(checkField("สุ่มลำดับตัวเลือก (ก ข ค ง) ให้นักเรียนแต่ละคน", "shuffleC"));
    meta.appendChild(checkField("แสดงคะแนนให้นักเรียนเห็นทันทีหลังส่ง", "showScore"));
    panel.appendChild(meta);

    var list = h("div", "tex-questions");
    var summary = h("p", "tex-summary");

    function updateSummary() {
      var pts = 0;
      state.questions.forEach(function (q) { pts += Number(q.points) || 0; });
      summary.textContent = "ทั้งหมด " + state.questions.length + " ข้อ · คะแนนเต็ม " + f2(Math.round(pts * 100) / 100);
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
              var rm = h("button", "tex-btn", "ลบ"); rm.type = "button"; rm.title = "ลบตัวเลือก";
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

      var payload = state.questions.map(function (q, idx) {
        if (q.type !== "mcq") {
          return {
            question_order: idx + 1,
            question_type: "written",
            question_text: q.text.trim(),
            choices: [],
            correct_answer: null,
            points: Number(q.points) || 0
          };
        }
        var map = [], choices = [];
        q.choices.forEach(function (c, ci) {
          if (c.trim()) {
            map[ci] = choices.length;
            choices.push(c.trim());
          }
        });
        return {
          question_order: idx + 1,
          question_type: "multiple_choice",
          question_text: q.text.trim(),
          choices: choices,
          correct_answer: String(map[q.answer]),
          points: Number(q.points) || 0
        };
      });

      save.disabled = true; save.textContent = "กำลังบันทึก...";
      rpc("teacher_save_exam", {
        p_exam_id: state.examId || null,
        p_title: state.title.trim(),
        p_subject: state.subject.trim(),
        p_description: "",
        p_duration_minutes: Number(state.duration) || 30,
        p_max_tab_switches: 3,
        p_shuffle_questions: !!state.shuffleQ,
        p_shuffle_choices: !!state.shuffleC,
        p_show_score_immediately: !!state.showScore,
        p_created_by: "teacher",
        p_questions: payload
      }).then(function () {
        toast("บันทึกข้อสอบเรียบร้อย");
        return refreshLists();
      }).then(renderList)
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
      var startIn = h("input"); startIn.type = "datetime-local";
      var endIn = h("input"); endIn.type = "datetime-local";
      var form = h("div", "tex-form");
      [["รหัสเข้าสอบ (แนะนำ)", code], ["ออกจากหน้าสอบได้ (ครั้ง)", viol], ["เวลาสอบ (นาที)", dur],
       ["เริ่มเปิดสอบ (เว้นว่าง = เปิดทันที)", startIn], ["ปิดรับ (เว้นว่าง = ไม่กำหนด)", endIn]].forEach(function (p) {
        var l = h("label", "tex-field"); l.appendChild(h("span", "", p[0])); l.appendChild(p[1]); form.appendChild(l);
      });
      box.appendChild(form);

      var actions = h("div", "oe-dialog-actions");
      var no = h("button", "oe-btn-secondary", "ยกเลิก"); no.type = "button";
      no.addEventListener("click", function () { layer.remove(); });
      var yes = h("button", "oe-btn-primary", "มอบหมาย"); yes.type = "button";
      yes.addEventListener("click", function () {
        var targets = checks.filter(function (c) { return c.cb.checked; });
        if (!targets.length) { toast("กรุณาเลือกห้องอย่างน้อย 1 ห้อง", "warn"); return; }

        var startIso = startIn.value ? new Date(startIn.value).toISOString() : new Date().toISOString();
        var endIso = endIn.value ? new Date(endIn.value).toISOString() : null;
        if (endIso && endIso <= startIso) { toast("เวลาปิดรับต้องหลังเวลาเริ่ม", "warn"); return; }

        var bySubj = {};
        targets.forEach(function (t) {
          if (!bySubj[t.subject]) bySubj[t.subject] = [];
          bySubj[t.subject].push(String(t.room));
        });

        yes.disabled = true; yes.textContent = "กำลังมอบหมาย...";
        var jobs = Object.keys(bySubj).map(function (subj) {
          return rpc("teacher_assign_exam", {
            p_exam_id: ex.examId,
            p_subject: subj,
            p_class_rooms: bySubj[subj],
            p_start_at: startIso,
            p_end_at: endIso,
            p_access_code: code.value.trim(),
            p_duration_minutes: Number(dur.value) || ex.duration,
            p_max_tab_switches: Number(viol.value)
          });
        });

        Promise.all(jobs).then(function () {
          layer.remove();
          toast("มอบหมายข้อสอบให้ " + targets.length + " ห้องเรียบร้อย");
          return refreshLists();
        }).then(renderList).catch(function (e) {
          yes.disabled = false; yes.textContent = "มอบหมาย";
          toast(e.message, "warn");
        });
      });
      actions.appendChild(no); actions.appendChild(yes);
      box.appendChild(actions);
      layer.appendChild(box);
      document.body.appendChild(layer);
    });
  }

  // ---------- ติดตามสด (Supabase Realtime + Fallback Polling) ----------
  function openMonitor(assignId) {
    stopMonitor();
    T.view = "monitor";
    T.monitorId = assignId;
    T.lastViol = {};
    var panel = $("teacher-exam-panel");
    panel.replaceChildren();
    panel.appendChild(h("p", "tex-empty", "กำลังโหลดข้อมูลติดตามการสอบ..."));

    loadRooms().then(function () { return pollMonitor(true); });

    /* เลิกใช้ Realtime อ่านตารางตรง (ต้องเปิดสิทธิ์อ่านสาธารณะ) ใช้การดึงข้อมูลซ้ำทุก 5 วินาทีแทน */

    T.pollTimer = setInterval(function () {
      if (document.hidden || T.monitorId !== assignId) return;
      pollMonitor(false);
    }, 5000);
  }

  function buildMonitorRows(raw) {
    var a = raw.assignment || {};
    var ex = raw.exam || {};
    var subs = raw.submissions || [];
    var logs = raw.tab_logs || [];

    var latestLogMap = {};
    logs.forEach(function (l) {
      if (!latestLogMap[l.submission_id]) {
        latestLogMap[l.submission_id] = (l.detail || l.event_type || "") + " (" + fmtThaiTime(l.created_at) + ")";
      }
    });

    var subMap = {};
    subs.forEach(function (s) { subMap[String(s.student_id)] = s; });

    var roomObj = roomObjOf(a.subject, a.class_room);
    var roster = (roomObj && roomObj.students) || [];
    var seen = {};
    var students = [];

    function toRow(studentId, number, name, s) {
      var attempt = null;
      if (s) {
        var stText = s.status === "in_progress"
          ? "กำลังสอบ"
          : submitReasonLabel(s.submit_reason);
        attempt = {
          attemptId: s.id,
          status: stText,
          rawStatus: s.status,
          violations: Number(s.tab_leave_count) || 0,
          last: latestLogMap[s.id] || "",
          mcq: Number(s.auto_score) || 0,
          text: Number(s.written_score) || 0,
          total: Number(s.total_score) || 0,
          max: Number(ex.total_points) || 0,
          graded: !!s.is_graded,
          submittedAt: s.submitted_at || "",
          answers: s.answers || {},
          questionScores: s.question_scores || {}
        };
      }
      return {
        studentId: String(studentId),
        number: String(number || "-"),
        name: String(name || studentId),
        attempt: attempt
      };
    }

    roster.forEach(function (r, idx) {
      var sid = String(r.id || r.studentId || r.code || "");
      if (!sid) return;
      seen[sid] = true;
      students.push(toRow(sid, r.number || r.no || (idx + 1), r.name, subMap[sid]));
    });

    subs.forEach(function (s) {
      var sid = String(s.student_id);
      if (seen[sid]) return;
      seen[sid] = true;
      students.push(toRow(sid, s.student_no, s.student_name || sid, s));
    });

    return {
      serverTime: raw.server_now || new Date().toISOString(),
      assignment: {
        assignId: a.id,
        title: ex.title || "",
        subject: a.subject,
        room: a.class_room,
        maxViolations: a.max_tab_switches != null ? a.max_tab_switches : ex.max_tab_switches,
        totalPoints: Number(ex.total_points) || 0
      },
      questions: raw.questions || [],
      students: students
    };
  }

  function pollMonitor(first) {
    var id = T.monitorId;
    if (!id) return Promise.resolve();
    return rpc("teacher_get_monitor_data", { p_assignment_id: id }).then(function (raw) {
      if (T.monitorId !== id) return;
      var d = buildMonitorRows(raw);
      T.monitorData = d;

      d.students.forEach(function (s) {
        var v = s.attempt ? s.attempt.violations : 0;
        var prev = T.lastViol[s.studentId];
        if (!first && prev !== undefined && v > prev) {
          toast("" + (s.name || s.studentId) + " (เลขที่ " + s.number + ") ออกจากหน้าสอบ: " + (s.attempt.last || ""), "warn");
        } else if (!first && prev === undefined && v > 0) {
          toast("" + (s.name || s.studentId) + " ออกจากหน้าสอบ: " + (s.attempt.last || ""), "warn");
        }
        T.lastViol[s.studentId] = v;
      });
      renderMonitor(d);
    }).catch(function (e) {
      if (first) { toast(e.message, "warn"); renderList(); }
    });
  }

  function exportMonitorExcel(d) {
    var a = d.assignment;
    var rows = [
      ["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล", "สถานะ", "ออกจากหน้าสอบ (ครั้ง)", "คะแนนข้อกา", "คะแนนข้อเขียน", "คะแนนรวม", "คะแนนเต็ม", "เวลาส่ง"]
    ];
    d.students.slice().sort(function (x, y) { return Number(x.number) - Number(y.number); }).forEach(function (s) {
      var at = s.attempt;
      rows.push([
        s.number,
        s.studentId,
        s.name,
        at ? at.status : "ยังไม่เริ่ม",
        at ? at.violations : 0,
        at ? at.mcq : "",
        at ? (at.graded ? at.text : "รอตรวจ") : "",
        at ? at.total : "",
        a.totalPoints,
        at && at.submittedAt ? fmtThaiTime(at.submittedAt) : ""
      ]);
    });

    var csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (val) {
        var str = String(val == null ? "" : val).replace(/"/g, '""');
        return '"' + str + '"';
      }).join(",");
    }).join("\r\n");

    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "ผลสอบ_" + (a.title || "exam").replace(/[^\wก-๙\-]+/g, "_") + "_" + roomLabelOf(a.subject, a.room).replace(/\//g, "-") + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("ดาวน์โหลดไฟล์ผลสอบเรียบร้อย (เปิดด้วย Excel ได้ทันที)");
  }

  function exportMonitorPdf(d) {
    if (!window.__printPdf) { toast("ฟังก์ชัน PDF ยังไม่พร้อม รีเฟรชหน้าแล้วลองใหม่", "warn"); return; }
    var a = d.assignment;
    var C = {
      done: { bg: "#93c47d", fg: "#1f2937" }, running: { bg: "#cfe2f3", fg: "#1f2937" },
      bad: { bg: "#f4cccc", fg: "#7f1d1d" }, none: { bg: "#ffffff", fg: "#374151" }
    };
    var rows = d.students.slice().sort(function (x, y) { return parseInt(x.number, 10) - parseInt(y.number, 10); }).map(function (s) {
      var at = s.attempt;
      var st = !at ? C.none : at.rawStatus === "in_progress" ? C.running : at.status === "ส่งแล้ว" ? C.done : C.bad;
      var finished = at && at.rawStatus !== "in_progress";
      return [
        { t: s.number }, { t: s.studentId }, { t: s.name, left: true },
        { t: at ? at.status : "ยังไม่เริ่ม", bg: st.bg, fg: st.fg },
        { t: at ? at.violations : "-", bg: at && at.violations ? "#f4cccc" : "", fg: at && at.violations ? "#7f1d1d" : "" },
        { t: at ? at.mcq : "-" },
        { t: finished ? (at.graded ? at.text : "รอตรวจ") : "-" },
        { t: at ? at.total + "/" + at.max : "-", bg: at && finished ? st.bg : "", fg: at && finished ? st.fg : "" }
      ];
    });
    window.__printPdf({
      title: "ผลสอบ " + a.title,
      subtitle: subjectLabelOf(a.subject) + " · " + roomLabelOf(a.subject, a.room),
      legend: [
        { bg: C.done.bg, text: "ส่งแล้ว" }, { bg: C.running.bg, text: "กำลังสอบ" },
        { bg: C.bad.bg, text: "ถูกบังคับส่ง/หมดเวลา หรือออกจากหน้าสอบ" }, { bg: "#ffffff", text: "ยังไม่เริ่ม" }
      ],
      headers: [{ t: "เลขที่" }, { t: "รหัส" }, { t: "ชื่อ-นามสกุล" }, { t: "สถานะ" }, { t: "ออกจากหน้าสอบ (ครั้ง)" }, { t: "ข้อกา" }, { t: "ข้อเขียน" }, { t: "รวม" }],
      rows: rows,
      landscape: false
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
      else if (s.attempt.rawStatus === "in_progress") running++;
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

    ensureMonitorStyle();
    panel.appendChild(h("p", "tex-live", "● อัปเดตเรียลไทม์อัตโนมัติ · ล่าสุด " + fmtThaiTime(d.serverTime)));
    var barRow = h("div", "mon-tools");
    var viewBtn = h("button", "mon-btn is-solid", "ดูคะแนน");
    viewBtn.type = "button";
    viewBtn.addEventListener("click", function () { openScoreView(d); });
    var anBtn = h("button", "mon-btn is-solid", "วิเคราะห์ข้อสอบ");
    anBtn.type = "button";
    anBtn.addEventListener("click", function () { openAnalysis(d); });
    var exportBtn = h("button", "mon-btn", "ส่งออก Excel (.csv)");
    exportBtn.type = "button";
    exportBtn.addEventListener("click", function () { exportMonitorExcel(d); });
    var pdfBtn = h("button", "mon-btn", "ดาวน์โหลด PDF");
    pdfBtn.type = "button";
    pdfBtn.addEventListener("click", function () { exportMonitorPdf(d); });
    var toolBtns = [viewBtn, anBtn, exportBtn, pdfBtn];
    var writtenQs = (d.questions || []).filter(function (q) { return q.question_type === "written"; });
    if (writtenQs.length) {
      var pendingW = d.students.filter(function (s) { return s.attempt && s.attempt.rawStatus !== "in_progress" && !s.attempt.graded; }).length;
      var wgBtn = h("button", "mon-btn is-solid", "ตรวจข้อเขียน" + (pendingW ? " (รอตรวจ " + pendingW + ")" : ""));
      wgBtn.type = "button";
      wgBtn.addEventListener("click", function () { openWrittenGrader(T.monitorData || d); });
      toolBtns.unshift(wgBtn);
    }
    toolBtns.forEach(function (x) { barRow.appendChild(x); });
    panel.appendChild(barRow);
    if (T.scoreRefresh) T.scoreRefresh(d);

    var wrap = h("div", "tex-table-wrap");
    var table = h("table", "tex-table");
    var thead = h("thead"); var hr = h("tr");
    ["เลขที่", "ชื่อ", "สถานะ", "ออกจากหน้า", "เหตุการณ์ล่าสุด", ""].forEach(function (t) { hr.appendChild(h("th", "", t)); });
    thead.appendChild(hr); table.appendChild(thead);
    var tb = h("tbody");
    d.students.slice().sort(function (x, y) { return Number(x.number) - Number(y.number); }).forEach(function (s) {
      var at = s.attempt;
      var tr = h("tr", at && at.violations ? "is-violation" : "");
      tr.appendChild(h("td", "", s.number));
      tr.appendChild(h("td", "tex-name", s.name));
      var st = h("td");
      if (!at) st.appendChild(badge("ยังไม่เริ่ม", "is-closed"));
      else st.appendChild(badge(at.status, at.rawStatus === "in_progress" ? "is-live" : at.status === "ส่งแล้ว" ? "is-done" : "is-danger"));
      tr.appendChild(st);
      tr.appendChild(h("td", at && at.violations ? "tex-viol" : "", at ? String(at.violations) : "-"));
      tr.appendChild(h("td", "tex-last", at ? at.last : ""));
      var finished = at && at.rawStatus !== "in_progress";
      var act = h("td", "tex-act-cell");
      var actBox = h("div", "tex-actions");
      if (at) {
        var view = h("button", "tex-btn is-primary", finished ? "ตรวจ/ดูคำตอบ" : "ดูคำตอบ"); view.type = "button";
        view.addEventListener("click", function () { openGrade(s); });
        actBox.appendChild(view);
        if (!finished) {
          var fs = h("button", "tex-btn is-danger", "บังคับส่ง"); fs.type = "button";
          fs.addEventListener("click", function () { forceSubmit(s, fs); });
          actBox.appendChild(fs);
        }
        var rs = h("button", "tex-btn", "ให้สอบใหม่"); rs.type = "button";
        rs.addEventListener("click", function () {
          askYes("ให้ " + s.name + " สอบใหม่? คำตอบเดิมจะถูกยกเลิก", function () {
          rpc("teacher_reset_submission", { p_submission_id: at.attemptId })
            .then(function () {
              toast("ล้างข้อมูลเดิมเรียบร้อย นักเรียนสามารถเข้าสอบใหม่ได้ทันที");
              return pollMonitor(false);
            }).catch(function (e) { toast(e.message, "warn"); });
        });});
        actBox.appendChild(rs);
      }
      act.appendChild(actBox);
      tr.appendChild(act);
      tb.appendChild(tr);
    });
    table.appendChild(tb); wrap.appendChild(table); panel.appendChild(wrap);
    panel.appendChild(h("p", "tex-hint", "ข้อมูลผลสอบและประวัติสลับแท็บถูกบันทึกแบบเรียลไทม์บน Supabase คะแนนจะไม่แสดงในตารางนี้ เพื่อไม่ให้นักเรียนเห็นกัน กดปุ่ม “ดูคะแนน” เมื่อต้องการดู และส่งเข้าตารางคะแนนได้จากหน้านั้น"));
    window.scrollTo(0, scroll);
  }

  // ---------- ดูคะแนน (หน้าต่างลอยแสดงทุกเลขที่) ----------
  var MON_CSS =
    ".mon-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.6rem;margin:.4rem 0 1rem}" +
    ".mon-btn{min-height:2.7rem;border:1.5px solid #c4b5fd;border-radius:.8rem;background:#fff;color:#6d28d9;font-weight:600;font-size:.9rem;padding:.4rem .8rem}" +
    ".mon-btn.is-solid{background:#7c3aed;border-color:#7c3aed;color:#fff;font-weight:700}" +
    ".mon-btn:disabled{opacity:.5}" +
    ".tex-live{margin:.3rem 0 .2rem}" +
    ".tex-chips{margin:.8rem 0 .6rem;gap:.6rem}" +
    ".sv-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:8000;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:12px}" +
    "body.tap-open #contact-teacher{display:none!important}" +
    ".sv-box{width:97vw;max-width:1200px;height:100%;max-height:900px;display:flex;flex-direction:column;background:#fff;border-radius:1.25rem;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden;padding:.4rem .4rem 0}" +
    ".sv-head{padding:.4rem .75rem .2rem;text-align:center;flex:none}.sv-head h3{font-size:1rem;font-weight:700;color:#374151}" +
    ".sv-sub{font-size:.75rem;color:#6b7280}.sv-count{font-weight:700;color:#5b21b6;font-size:.85rem}" +
    ".sv-body{flex:1;min-height:0;overflow:auto;padding:.3rem .6rem;display:flex;flex-direction:column;gap:12px}" +
    ".sv-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px;min-height:0}" +
    ".sv-card{min-width:0;min-height:0;overflow:hidden;border-radius:.6rem;border:2px solid #d8d0f5;background:#f5f3ff;display:flex;align-items:center;justify-content:space-between;gap:.3rem;padding:0 .35rem}" +
    ".sv-no{font-weight:700;font-size:1.05rem;color:#4c1d95;flex:none}" +
    ".sv-score{flex:1;min-width:0;max-width:70%;text-align:center;background:#fff;border-radius:.45rem;padding:.15rem .2rem;font-weight:700;font-size:1.1rem;color:#1f2937;white-space:nowrap}" +
    ".sv-score small{font-size:.65rem;font-weight:400;color:#6b7280}" +
    ".sv-card.is-none .sv-score{color:#9ca3af;font-weight:400}.sv-card.is-wait .sv-score{color:#b45309}" +
    ".sv-foot{flex:none;padding:.3rem .6rem .6rem}.sv-note{min-height:1rem;text-align:center;font-size:.75rem;color:#6b7280}" +
    ".sv-actions{display:flex;gap:.6rem;justify-content:center;margin-top:.3rem}" +
    ".sv-actions .mon-btn{min-width:8rem}";

  function ensureMonitorStyle() {
    if (document.getElementById("mon-style")) return;
    var st = document.createElement("style");
    st.id = "mon-style"; st.textContent = MON_CSS; document.head.appendChild(st);
  }

  function openScoreView(d0) {
    ensureMonitorStyle();
    if (T.scoreClose) T.scoreClose();
    var cur = d0;
    var layer = h("div", "sv-layer");
    var box = h("div", "sv-box");
    var head = h("div", "sv-head");
    var title = h("h3", "", "คะแนนสอบ");
    var sub = h("p", "sv-sub");
    var count = h("p", "sv-count");
    head.append(title, sub, count);
    var body = h("div", "sv-body");
    var foot = h("div", "sv-foot");
    var note = h("p", "sv-note");
    var actions = h("div", "sv-actions");
    var closeBtn = h("button", "mon-btn", "ปิด"); closeBtn.type = "button";
    var pushBtn = h("button", "mon-btn is-solid", "ส่งคะแนนเข้าตารางคะแนน"); pushBtn.type = "button";
    actions.append(closeBtn, pushBtn);
    foot.append(note, actions);
    box.append(head, body, foot); layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function close() {
      layer.remove();
      document.body.classList.remove("tap-open");
      if (T.scoreRefresh === render) T.scoreRefresh = null;
      if (T.scoreClose === close) T.scoreClose = null;
    }
    T.scoreClose = close;
    closeBtn.addEventListener("click", close);
    layer.addEventListener("click", function (e) { if (e.target === layer) close(); });
    pushBtn.addEventListener("click", function () { openPushScores(cur); });

    function parseNo(v) {
      var m = String(v == null ? "" : v).match(/^\s*(\d+)\s*(.*?)\s*$/);
      return { num: m ? Number(m[1]) : 1e9, group: m ? m[2] : "" };
    }

    function render(d) {
      cur = d;
      var a = d.assignment;
      sub.textContent = subjectLabelOf(a.subject) + " · " + roomLabelOf(a.subject, a.room);
      var list = d.students.map(function (s, i) {
        var n = parseNo(s.number);
        return { s: s, i: i, num: n.num, group: n.group };
      }).sort(function (x, y) { return x.group.localeCompare(y.group, "th") || x.num - y.num || x.i - y.i; });
      var sent = 0, waiting = 0;
      list.forEach(function (x) {
        var at = x.s.attempt;
        if (at && at.rawStatus !== "in_progress") { sent++; if (!at.graded) waiting++; }
      });
      count.textContent = "ส่งแล้ว " + sent + "/" + list.length + " คน · คะแนนเต็ม " + (list.filter(function (x) { return x.s.attempt; }).map(function (x) { return x.s.attempt.max; })[0] || "-");
      note.textContent = waiting ? "* ยังมี " + waiting + " คนที่รอตรวจข้อเขียน คะแนนอาจเปลี่ยน" : "";
      pushBtn.disabled = !sent;
      body.replaceChildren();
      var groups = [];
      list.forEach(function (x) {
        var last = groups[groups.length - 1];
        if (last && last.key === x.group) last.items.push(x); else groups.push({ key: x.group, items: [x] });
      });
      groups.forEach(function (g) {
        var grid = h("div", "sv-grid");
        var rows = Math.ceil(g.items.length / 5);
        grid.style.flex = rows + " 1 0";
        grid.style.minHeight = (rows * 34 + (rows - 1) * 6) + "px";
        g.items.forEach(function (x) {
          var at = x.s.attempt;
          var done = at && at.rawStatus !== "in_progress";
          var cls = "sv-card" + (!done ? " is-none" : !at.graded ? " is-wait" : "");
          var card = h("div", cls);
          card.title = x.s.name || "";
          card.appendChild(h("span", "sv-no", String(x.s.number)));
          var sc = h("span", "sv-score");
          if (!done) sc.textContent = at ? "กำลังสอบ" : "-";
          else { sc.textContent = f2(at.total); if (!at.graded) sc.appendChild(h("small", "", " *")); }
          card.appendChild(sc);
          grid.appendChild(card);
        });
        body.appendChild(grid);
      });
    }
    T.scoreRefresh = render;
    render(d0);
  }

  // ---------- บังคับส่ง (เน็ตหลุด / เครื่องดับ) ----------
  function forceSubmit(student_, button) {
    var assignId = T.monitorId;
    askYes("บังคับส่งข้อสอบของ " + student_.name + " ?\n\nระบบจะใช้คำตอบที่บันทึกถึงเซิร์ฟเวอร์ล่าสุด คำตอบที่ค้างในเครื่องนักเรียนจะไม่ถูกนับ", function () {
    button.disabled = true;
    rpc("teacher_get_monitor_data", { p_assignment_id: assignId }).then(function (raw) {
      var row = (raw.submissions || []).filter(function (x) { return x.id === student_.attempt.attemptId; })[0];
      if (!row || row.status !== "in_progress") throw new Error("นักเรียนคนนี้ไม่ได้อยู่ระหว่างสอบแล้ว");
      var args = { p_submission_id: row.id, p_student_id: String(row.student_id), p_answers: row.answers || {} };
      function send(reason) { return rpc("submit_exam", Object.assign({ p_submit_reason: reason }, args)); }
      return send("forced").catch(function () { return send("manual"); });
    }).then(function () {
      toast("บังคับส่งข้อสอบของ " + student_.name + " แล้ว");
    }).catch(function (e) {
      button.disabled = false;
      toast(e.message, "warn");
    }).then(function () { return pollMonitor(false); });
  });}

  // ---------- ส่งคะแนนสอบเข้าตารางคะแนน ----------
  function openPushScores(d) {
    var a = d.assignment;
    var room = { subject: a.subject, room: String(a.room) };
    var roomObj = roomObjOf(a.subject, a.room);
    if (roomObj) room.room = roomObj.room;
    var token = sessionStorage.getItem("teacherToken") || "";
    function scoreRpc(fn, extra) {
      if (!window.__SUPABASE_RPC) return Promise.reject(new Error("ระบบตารางคะแนนยังไม่พร้อม รีเฟรชหน้าแล้วลองใหม่"));
      return window.__SUPABASE_RPC(fn, Object.assign({ p_token: token, p_subject: room.subject, p_room: room.room }, extra)).then(function (r) {
        if (r && r.success === false) throw new Error(r.message || "บันทึกไม่สำเร็จ");
        return r || {};
      });
    }
    function loadTable() { return scoreRpc("dash_teacher_get_room_scores"); }
    var isFormula = function (title) { return /^(รวมคะแนน|เกรด)$|เก็บเกรด\s*4/.test(String(title || "").trim()); };
    var hasWritten = (d.questions || []).some(function (q) { return q.question_type === "written"; });

    var layer = h("div", "oe-overlay oe-overlay-top");
    var box = h("div", "oe-dialog tex-grade tex-push");
    box.appendChild(h("h3", "oe-dialog-title", "ส่งคะแนนสอบเข้าตารางคะแนน"));
    box.appendChild(h("p", "tex-meta", a.title + " · " + roomLabelOf(a.subject, a.room) + " · เต็ม " + a.totalPoints + " คะแนน"));
    var controls = h("div", "tex-push-controls");
    var select = h("select"); select.setAttribute("aria-label", "ช่องคะแนนปลายทาง");
    var newName = h("input"); newName.type = "text"; newName.maxLength = 80; newName.value = a.title; newName.setAttribute("aria-label", "ชื่อช่องคะแนนใหม่");
    var mode = h("select"); mode.setAttribute("aria-label", "ถ้ามีคะแนนเดิมในช่อง");
    [["skip", "คนที่มีคะแนนแล้ว: ข้าม"], ["over", "คนที่มีคะแนนแล้ว: เขียนทับ"], ["add", "คนที่มีคะแนนแล้ว: บวกเพิ่มเข้าช่องเดิม"]].forEach(function (o) { mode.appendChild(new Option(o[1], o[0])); });
    controls.appendChild(select); controls.appendChild(newName); controls.appendChild(mode);

    // จำบนเซิร์ฟเวอร์ว่าบวกให้ใครไปแล้ว (เก็บคะแนนก่อนบวก) เพื่อไม่ให้บวกซ้ำ ใช้ได้ทุกเครื่อง
    // รูปแบบ {รหัสสอบ: {รหัสช่อง: {รหัสย่อนักเรียน: คะแนนก่อนบวก}}} ไม่เก็บรหัสนักเรียนตรง ๆ
    var examId = T.monitorId;
    function addedKey(colId) { return "examAdded:" + examId + ":" + colId; }
    function sid(id) { return window.ScoreTotals ? window.ScoreTotals.key(room.subject, room.room, id) : String(id); }
    function readAdded(colId) {
      var all = (window.RoomKV && window.RoomKV.get(room, "exadd")) || {};
      var legacy = {};
      try { legacy = JSON.parse(localStorage.getItem(addedKey(colId))) || {}; } catch (e) {}
      var out = {};
      Object.keys(legacy).forEach(function (id) { out[sid(id)] = legacy[id]; });
      var srv = (all[String(examId)] || {})[String(colId)] || {};
      Object.keys(srv).forEach(function (k) { out[k] = srv[k]; });
      return out;
    }
    function markAdded(colId, id, before) {
      if (!window.RoomKV) return;
      var all = JSON.parse(JSON.stringify(window.RoomKV.get(room, "exadd") || {}));
      var byCol = all[String(examId)] || (all[String(examId)] = {});
      var m = byCol[String(colId)] || (byCol[String(colId)] = {});
      Object.assign(m, readAdded(colId));
      m[sid(id)] = before;
      window.RoomKV.put(room, "exadd", all);
    }
    function flushAdded() {
      if (!window.RoomKV) return;
      var v = window.RoomKV.get(room, "exadd");
      if (v) window.RoomKV.save(room, "exadd", v);
    }
    if (window.RoomKV) window.RoomKV.load(room, "exadd").then(function () { try { if (table && table.columns && table.columns.length) preview(); } catch (e) {} });

    // ปรับคะแนนก่อนส่ง
    var scaleRow = h("div");
    scaleRow.style.cssText = "display:flex;gap:.5rem;flex-wrap:wrap";
    var op = h("select"); op.setAttribute("aria-label", "วิธีคิดคะแนน");
    [["none", "ใช้คะแนนสอบตามเดิม"], ["full", "เทียบเป็นคะแนนเต็ม"], ["div", "หารด้วย"], ["mul", "คูณด้วย"]].forEach(function (o) { op.appendChild(new Option(o[1], o[0])); });
    var factor = h("input"); factor.type = "number"; factor.min = "0"; factor.step = "any"; factor.inputMode = "decimal";
    factor.setAttribute("aria-label", "ตัวเลขที่ใช้คิดคะแนน");
    op.style.cssText = "flex:2 1 10rem;width:auto";
    factor.style.cssText = "flex:1 1 5rem;min-width:0;padding:.45rem .6rem;border:1px solid #d1d5db;border-radius:.5rem;font:inherit";
    scaleRow.appendChild(op); scaleRow.appendChild(factor);
    var scaleInfo = h("p", "tex-meta");
    if (!hasWritten) { controls.appendChild(scaleRow); controls.appendChild(scaleInfo); }

    // ข้อสอบที่มีข้อเขียน: แยกคิดคะแนนส่วนข้อกากับส่วนข้อเขียนคนละเกณฑ์
    var mcqQs = (d.questions || []).filter(function (q) { return q.question_type !== "written"; });
    var wrQs = (d.questions || []).filter(function (q) { return q.question_type === "written"; });
    var mcqMax = mcqQs.reduce(function (t, q) { return t + (Number(q.points) || 0); }, 0);
    var wrMax = wrQs.reduce(function (t, q) { return t + (Number(q.points) || 0); }, 0);
    var mcqFull = h("input"), wrFull = h("input"), partInfo = h("p", "tex-meta");
    [mcqFull, wrFull].forEach(function (x) {
      x.type = "number"; x.min = "0"; x.step = "any"; x.inputMode = "decimal";
      x.style.cssText = "width:5.5rem;padding:.4rem .5rem;border:1px solid #d1d5db;border-radius:.5rem;font:inherit;text-align:center";
    });
    mcqFull.value = String(mcqMax); wrFull.value = String(wrMax);
    mcqFull.setAttribute("aria-label", "คะแนนเต็มส่วนข้อกาที่ต้องการ"); wrFull.setAttribute("aria-label", "คะแนนเต็มส่วนข้อเขียนที่ต้องการ");
    function partVals() {
      var m = mcqMax > 0 ? Number(mcqFull.value) : 0, w = Number(wrFull.value);
      if (mcqMax > 0 && (mcqFull.value.trim() === "" || !isFinite(m) || m < 0)) return null;
      if (wrFull.value.trim() === "" || !isFinite(w) || w < 0) return null;
      return { m: m, w: w };
    }
    function floor2(v) { return Math.floor(v * 100 + 1e-9) / 100; }
    // คะแนนส่วนข้อกา/ข้อเขียนของนักเรียนหลังคิด (null ถ้าตัวเลขยังไม่ครบ)
    function partsOf(at) {
      var p = partVals(); if (!p) return null;
      var m = mcqMax > 0 ? at.mcq * p.m / mcqMax : 0;
      var w = wrMax > 0 ? at.text * p.w / wrMax : 0;
      return { m: m, w: w, t: floor2(m + w) };
    }
    function partsChanged() {
      var p = partVals(); if (!p) return true;
      return (mcqMax > 0 && p.m !== mcqMax) || p.w !== wrMax;
    }
    // คืนค่า null เมื่อยังกรอกตัวเลขไม่ครบ
    function convert(score) {
      if (op.value === "none") return score;
      var n = Number(factor.value);
      if (!(n > 0) || (op.value === "full" && !(a.totalPoints > 0))) return null;
      var v = op.value === "div" ? score / n : op.value === "mul" ? score * n : score * n / a.totalPoints;
      // ไม่ปัดเศษ: ตัดเก็บทศนิยม 2 ตำแหน่ง (1e-9 กันค่าคลาดของเลขทศนิยมในเครื่อง)
      return Math.floor(v * 100 + 1e-9) / 100;
    }
    var side = h("div", "tex-push-side");   // ฝั่งตัวเลือก (จอกว้างอยู่ซ้าย ตารางอยู่ขวา)
    side.appendChild(controls);
    if (hasWritten) {
      var parts = h("div"); parts.style.cssText = "display:flex;flex-direction:column;gap:.45rem;margin:.4rem 0;text-align:left";
      function partRow(label, inp, extra) {
        var r = h("div"); r.style.cssText = "font-size:.85rem;color:#374151";
        var line = h("div"); line.style.cssText = "display:flex;align-items:center;gap:.5rem;margin-top:.2rem;flex-wrap:wrap";
        line.appendChild(inp); line.appendChild(extra);
        r.appendChild(h("div", "", label)); r.appendChild(line); return r;
      }
      var mcqHint = h("span", "tex-meta"), wrHint = h("span", "tex-meta");
      if (mcqMax > 0) parts.appendChild(partRow("ส่วนข้อกา " + mcqQs.length + " ข้อ (เดิมเต็ม " + f2(mcqMax) + ") ให้เต็มกี่คะแนน", mcqFull, mcqHint));
      parts.appendChild(partRow("ส่วนข้อเขียน " + wrQs.length + " ข้อ (เดิมเต็ม " + f2(wrMax) + ") ให้เต็มกี่คะแนน", wrFull, wrHint));
      side.appendChild(parts);
      scaleInfo.style.textAlign = "left";
      side.appendChild(scaleInfo);
      var partsUpdate = function () {
        var p = partVals();
        mcqHint.textContent = p && mcqMax > 0 && mcqQs.length ? "เฉลี่ยข้อละ " + f2(p.m / mcqQs.length) + " คะแนน" : "";
        wrHint.textContent = p && wrQs.length ? "เฉลี่ยข้อละ " + f2(p.w / wrQs.length) + " คะแนน" : "";
      };
      mcqFull.addEventListener("input", function () { partsUpdate(); rescale(); });
      wrFull.addEventListener("input", function () { partsUpdate(); rescale(); });
      partsUpdate();
    }
    var content = h("div", "tex-table-wrap");
    content.appendChild(h("p", "tex-meta", "กำลังโหลดตารางคะแนน..."));
    var main = h("div", "tex-push-body");
    main.appendChild(side); main.appendChild(content);
    box.appendChild(main);
    var note = h("p", "tex-meta");
    note.setAttribute("aria-live", "polite");
    box.appendChild(note);
    var actions = h("div", "oe-dialog-actions");
    var close = h("button", "oe-btn-secondary", "ปิด"); close.type = "button";
    close.addEventListener("click", function () { layer.remove(); });
    var go = h("button", "oe-btn-primary", "ส่งคะแนน"); go.type = "button"; go.disabled = true;
    actions.appendChild(close); actions.appendChild(go);
    box.appendChild(actions);
    layer.appendChild(box);
    document.body.appendChild(layer);

    var table = null;
    var plan = [];

    // แสดงตัวเลือกเป็นปุ่มให้เห็นทั้งหมด (ค่ายังเก็บใน select เดิมที่ซ่อนไว้ การคิดคะแนนไม่เปลี่ยน)
    function chipGroup(sel, title, before) {
      var wrap = h("div"); wrap.style.cssText = "text-align:left";
      var label = h("div", "", title); label.style.cssText = "font-size:.85rem;font-weight:600;color:#4c1d95;margin:.2rem 0 .3rem";
      var row = h("div", "tex-chips"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:.4rem;max-height:9rem;overflow:auto";
      wrap.appendChild(label); wrap.appendChild(row);
      before.parentNode.insertBefore(wrap, before);
      sel.style.display = "none";
      return { wrap: wrap, draw: function () {
        row.replaceChildren();
        Array.prototype.forEach.call(sel.options, function (o) {
          var on = o.value === sel.value;
          var b = h("button", "", o.text.replace("คนที่มีคะแนนแล้ว: ", "")); b.type = "button";
          b.setAttribute("aria-pressed", String(on));
          b.style.cssText = "min-height:2.5rem;max-width:100%;padding:.3rem .85rem;border-radius:999px;border:1.5px solid " + (on ? "#7c3aed" : "#d8d0f7") +
            ";background:" + (on ? "#7c3aed" : "#fff") + ";color:" + (on ? "#fff" : "#4c1d95") + ";font:inherit;font-size:.85rem;text-align:left;cursor:pointer";
          b.addEventListener("click", function () {
            if (sel.disabled || sel.value === o.value) return;
            sel.value = o.value;
            sel.dispatchEvent(new Event("change"));
          });
          row.appendChild(b);
        });
      } };
    }
    var destChips = chipGroup(select, "ส่งคะแนนไปที่ช่อง", select);
    var modeChips = chipGroup(mode, "ถ้านักเรียนมีคะแนนในช่องนั้นแล้ว", mode);
    var opChips = chipGroup(op, "วิธีคิดคะแนน", scaleRow.parentNode ? scaleRow : select);
    if (!scaleRow.parentNode) opChips.wrap.remove();   // ข้อสอบมีข้อเขียน ใช้ช่องแยกข้อกา/ข้อเขียนแทน
    var destHint = h("p", "tex-meta"); destHint.style.textAlign = "left";
    controls.insertBefore(destHint, newName);
    function drawChips() {
      var isNew = select.value === "__new";
      modeChips.wrap.style.display = isNew ? "none" : "";
      destHint.textContent = select.options.length < 2 ? "ห้องนี้ยังไม่มีช่องคะแนนอื่นในตาราง จึงสร้างช่องใหม่ได้อย่างเดียว"
        : isNew ? "กดชื่อช่องที่มีอยู่ ถ้าต้องการเขียนทับหรือบวกเพิ่ม" : "";
      destHint.style.display = destHint.textContent ? "" : "none";
      destChips.draw(); modeChips.draw(); opChips.draw();
    }

    function cmp(v) { var t = f2(v); return t.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1"); }
    function fullOfExam() {
      if (!hasWritten) return convert(a.totalPoints);
      var p = partVals(); return p ? floor2((mcqMax > 0 ? p.m : 0) + p.w) : null;
    }
    function preview() {
      var isNew = select.value === "__new";
      newName.style.display = isNew ? "" : "none";
      var how = isNew ? "skip" : mode.value;
      var col = (table.columns || []).filter(function (c) { return String(c.id) === select.value; })[0];
      var added = how === "add" && col ? readAdded(col.id) : {};
      var exam = {};
      d.students.forEach(function (s) { exam[s.studentId] = s.attempt; });
      plan = [];
      var scaled = hasWritten ? partsChanged() : op.value !== "none";
      factor.style.display = scaled ? "" : "none";
      var full = fullOfExam();
      scaleInfo.textContent = !scaled ? "" : full === null ? (hasWritten ? "กรุณาใส่คะแนนเต็มของแต่ละส่วนให้ครบ" : "กรุณาใส่ตัวเลขที่มากกว่า 0") : "คะแนนเต็มหลังคิด: " + f2(full) + " คะแนน (จากเต็ม " + f2(a.totalPoints) + ")";
      var t = h("table", "tex-table");
      var head = h("tr");
      ["ชื่อ", "คะแนนเดิม", hasWritten ? "ข้อกา + ข้อเขียน = รวม" : how === "add" ? "รวมเป็น" : "คะแนนที่จะส่ง"].forEach(function (x) { head.appendChild(h("th", "", x)); });
      t.appendChild(h("thead")).appendChild(head);
      var body = t.appendChild(h("tbody"));
      (table.students || []).forEach(function (st) {
        var at = exam[String(st.id)];
        var old = col ? (st.scores || {})[col.column] : "";
        old = old == null ? "" : String(old).trim();
        var pt = at && hasWritten ? partsOf(at) : null;
        var score = at ? (hasWritten ? (pt ? pt.t : null) : convert(at.total)) : null;
        var skip = "";
        if (!at) skip = "ไม่ได้สอบ";
        else if (at.rawStatus === "in_progress") skip = "กำลังสอบ";
        else if (hasWritten && !at.graded) skip = "ยังไม่ได้ตรวจข้อเขียน";
        else if (score === null) skip = "รอใส่ตัวเลข";
        else if (how === "add" && old !== "" && isNaN(Number(old))) skip = "คะแนนเดิมไม่ใช่ตัวเลข";
        else if (how === "add" && added.hasOwnProperty(sid(st.id)) && added[sid(st.id)] !== old) skip = "บวกไปแล้ว";
        else if (how !== "add" && old !== "" && Number(old) === score) skip = "ตรงกันแล้ว";
        else if (how === "skip" && old !== "") skip = "มีคะแนนแล้ว";
        var total = score;
        if (!skip && how === "add") total = Math.round((Number(old || 0) + score) * 1e6) / 1e6;
        if (!skip) plan.push({ id: String(st.id), name: st.name, score: total, before: old });
        var shown = scaled && at && score !== null ? f2(at.total) + " → " + f2(score) : f2(score);
        if (hasWritten && at && pt && !skip) shown = cmp(pt.m) + " + " + cmp(pt.w) + " = " + cmp(score);
        if (!skip && how === "add") shown = f2(old || "0") + " + " + f2(score) + " = " + f2(total);
        var tr = h("tr");
        tr.appendChild(h("td", "tex-name", st.name || st.id));
        tr.appendChild(h("td", "", old === "" ? "-" : f2(old)));
        tr.appendChild(h("td", skip ? "tex-last" : "tex-total", skip ? "ข้าม: " + skip : shown));
        body.appendChild(tr);
      });
      content.replaceChildren(t);
      drawChips();
      go.disabled = !plan.length;
      go.textContent = plan.length ? "ส่งคะแนน " + plan.length + " คน" : "ไม่มีคะแนนที่ต้องส่ง";
    }

    function fillOptions() {
      select.replaceChildren();
      (table.columns || []).filter(function (c) { return !isFormula(c.title); }).forEach(function (c) {
        select.appendChild(new Option(c.title, String(c.id)));
      });
      select.appendChild(new Option("+ สร้างช่องคะแนนใหม่", "__new"));
      var same = (table.columns || []).filter(function (c) { return String(c.title).trim() === a.title.trim(); })[0];
      select.value = same ? String(same.id) : "__new";
      preview();
    }

    select.addEventListener("change", function () { note.textContent = ""; preview(); });
    mode.addEventListener("change", function () { note.textContent = ""; preview(); });
    function rescale() { note.textContent = ""; if (table) preview(); }
    op.addEventListener("change", rescale);
    factor.addEventListener("input", rescale);

    go.addEventListener("click", function () {
      var jobs = plan.slice();
      var adding = select.value !== "__new" && mode.value === "add";
      var title = newName.value.trim();
      var isNew = select.value === "__new";
      if (isNew) {
        if (!title || isFormula(title)) { note.textContent = "กรุณาตั้งชื่อช่องคะแนน (ห้ามใช้ รวมคะแนน / เกรด)"; return; }
        if ((table.columns || []).some(function (c) { return String(c.title).trim() === title; })) { note.textContent = "มีช่องชื่อนี้แล้ว เลือกจากรายการด้านบน"; return; }
      }
      askYes((adding) ? ("บวกคะแนนเพิ่มเข้าช่อง \"" + select.options[select.selectedIndex].text + "\" จำนวน " + jobs.length + " คน ?") : null, function () {
      // คะแนนเต็มของช่อง = คะแนนเต็มหลังคิด (บวกเพิ่มเข้าช่องเดิม ไม่เปลี่ยนคะแนนเต็มของช่องนั้น)
      var fullValue = adding ? null : fullOfExam();
      if (!(fullValue > 0)) fullValue = null;
      var fullNote = "";
      go.disabled = close.disabled = select.disabled = mode.disabled = newName.disabled = op.disabled = factor.disabled = true;
      var failed = [];
      var colId = select.value;
      var ready = !isNew ? Promise.resolve() : scoreRpc("dash_teacher_add_score", { p_title: title }).then(loadTable).then(function (fresh) {
        table = fresh;
        var made = (fresh.columns || []).filter(function (c) { return String(c.title).trim() === title; })[0];
        if (!made) throw new Error("สร้างช่องคะแนนไม่สำเร็จ");
        colId = String(made.id);
        fillOptions();
        go.disabled = true;
      });
      // ก่อนบวก โหลดคะแนนล่าสุดอีกครั้ง เผื่อมีการแก้ในตารางระหว่างเปิดหน้านี้ค้างไว้
      if (adding) ready = loadTable().then(function (fresh) {
        table = fresh;
        preview();
        jobs = plan.slice();
        go.disabled = true;
      });
      ready.then(function () {
        return jobs.reduce(function (chain, job, i) {
          return chain.then(function () {
            note.textContent = "กำลังส่ง " + (i + 1) + "/" + jobs.length + "...";
            var col = (table.columns || []).filter(function (c) { return String(c.id) === colId; })[0];
            if (adding) markAdded(col.id, job.id, job.before);
            return scoreRpc("dash_teacher_update_score", { p_student_id: job.id, p_col_id: col.id, p_score: String(job.score) })
              .catch(function () { failed.push(job.name || job.id); });
          });
        }, Promise.resolve());
      }).then(function () {
        if (adding) flushAdded();
        var col = (table.columns || []).filter(function (c) { return String(c.id) === colId; })[0];
        if (!fullValue || !col || !window.ScoreFull || failed.length >= jobs.length) return;
        return window.ScoreFull.set(room, col.title, fullValue).catch(function () {
          fullNote = " · บันทึกคะแนนเต็มไม่สำเร็จ ใส่ที่การ์ดในหน้าจัดการคะแนนได้";
        });
      }).then(function () {
        note.textContent = "กำลังคิดรวมคะแนนและเกรด...";
        var sync = window.__syncScoreFormulas ? window.__syncScoreFormulas(room) : Promise.resolve();
        return sync.then(function () { return ""; }, function () { return " · ช่องรวม/เกรดยังไม่อัปเดต ให้เปิดตารางคะแนนของห้องนี้หนึ่งครั้ง"; });
      }).then(function (syncNote) {
        return loadTable().then(function (fresh) {
          table = fresh;
          fillOptions();
          select.value = colId;
          mode.value = "skip";
          preview();
          note.textContent = "ส่งสำเร็จ " + (jobs.length - failed.length) + " คน" + (failed.length ? " · ไม่สำเร็จ: " + failed.join(", ") : "") + syncNote;
        });
      }).catch(function (e) {
        note.textContent = e.message;
        go.disabled = false;
      }).then(function () {
        close.disabled = select.disabled = mode.disabled = newName.disabled = op.disabled = factor.disabled = false;
      });
    });});

    loadTable().then(function (res) { table = res; fillOptions(); })
      .catch(function (e) { content.replaceChildren(h("p", "tex-meta", "โหลดตารางคะแนนไม่ได้: " + e.message)); });
  }

  // ---------- กราฟวิเคราะห์ข้อสอบ ----------
  var CHART_CSS =
    ".oe-dialog.tex-grade.exc-wide{width:97vw;max-width:1200px}.exc-wide .exc-legend button{width:auto!important;flex:none}.exc-wide .tex-sum-table{width:100%}.exc-wide .tex-grade-list,.exc-wide .tex-grade-list *{text-align:left}" +
    ".exc{margin:.6rem 0 1rem}.exc-legend{display:flex;flex-wrap:wrap;gap:.4rem .9rem;font-size:.8rem;color:#374151;margin-bottom:.5rem}" +
    ".exc-key{display:inline-flex;align-items:center;gap:.35rem}.exc-dot{width:.75rem;height:.75rem;border-radius:3px;display:inline-block;flex:none}" +
    "button.exc-key{border:1px solid #e5defa;border-radius:999px;background:#fff;padding:.25rem .65rem;font:inherit;color:inherit}button.exc-key[aria-pressed=false]{opacity:.4;text-decoration:line-through}" +
    ".exc-num{text-align:right;white-space:nowrap}.exc-scroll{overflow-x:auto}.exc svg{display:block;font-family:inherit;touch-action:pan-x pan-y}" +
    ".exc-read{font-size:.85rem;color:#374151;background:#f7f5ff;border-radius:.6rem;padding:.5rem .7rem;margin-top:.4rem}";
  function chartStyle() {
    if (document.getElementById("exc-style")) return;
    var s = document.createElement("style");
    s.id = "exc-style";
    s.textContent = CHART_CSS;
    document.head.appendChild(s);
  }
  function dot(color) { var d = h("span", "exc-dot"); d.style.background = color; return d; }

  // กราฟเส้น: ร้อยละที่ตอบถูกรายข้อ เส้นละห้อง
  function roomLineChart(list) {
    chartStyle();
    var COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
    var questions = [];
    list.forEach(function (it) {
      if (!questions.length && (it.d.questions || []).length) questions = it.d.questions;
    });
    var mcq = questions.map(function (q, i) { return { q: q, no: i + 1 }; }).filter(function (x) {
      return x.q.question_type !== "written" && x.q.correct_answer != null && x.q.correct_answer !== "";
    });
    var rooms = [];
    list.forEach(function (it) {
      var subs = (it.d.submissions || []).filter(function (s) { return s.status === "submitted"; });
      if (!subs.length) return;
      var values = mcq.map(function (x) {
        var right = subs.filter(function (s) {
          var v = (s.answers || {})[x.q.id];
          return v !== undefined && v !== "" && Number(v) === Number(x.q.correct_answer);
        }).length;
        return { right: right, pct: right * 100 / subs.length };
      });
      rooms.push({ name: roomLabelOf(it.a.subject, it.a.room), n: subs.length, values: values, on: true });
    });
    var wrap = h("div", "exc");
    wrap.appendChild(h("h4", "tex-meta", "ร้อยละที่ตอบถูกรายข้อ เทียบระหว่างห้อง (เฉพาะข้อปรนัย)"));
    if (!mcq.length || !rooms.length) {
      wrap.appendChild(h("p", "tex-meta", mcq.length ? "ยังไม่มีห้องที่ส่งข้อสอบ" : "ข้อสอบชุดนี้ไม่มีข้อปรนัย"));
      return wrap;
    }
    rooms.forEach(function (r, i) {
      r.color = COLORS[i % COLORS.length];
      r.dash = i >= COLORS.length ? "6 4" : "";
      r.avg = r.values.reduce(function (s, v) { return s + v.pct; }, 0) / r.values.length;
    });
    var legend = h("div", "exc-legend");
    var scroll = h("div", "exc-scroll");
    var read = h("div", "exc-read");
    var picked = 0;
    rooms.forEach(function (r) {
      var b = h("button", "exc-key"); b.type = "button"; b.setAttribute("aria-pressed", "true");
      b.appendChild(dot(r.color));
      b.appendChild(document.createTextNode(r.name + " (" + r.n + " คน · เฉลี่ย " + Math.round(r.avg) + "%)"));
      b.addEventListener("click", function () { r.on = !r.on; b.setAttribute("aria-pressed", String(r.on)); draw(); });
      legend.appendChild(b);
    });
    wrap.appendChild(legend); wrap.appendChild(scroll); wrap.appendChild(read);

    function el(tag, attrs, text) {
      var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
      if (text != null) node.textContent = text;
      return node;
    }
    function draw() {
      var left = 38, right = 12, top = 10, bottom = 36, height = 320;
      var width = Math.max(scroll.clientWidth || 560, left + right + mcq.length * 20);
      var step = (width - left - right) / mcq.length;
      function x(i) { return left + step * (i + 0.5); }
      function y(p) { return top + (height - top - bottom) * (1 - p / 100); }
      var svg = el("svg", { width: width, height: height, role: "img", "aria-label": "กราฟเส้นเทียบร้อยละที่ตอบถูกรายข้อของแต่ละห้อง" });
      [0, 25, 50, 75, 100].forEach(function (p) {
        svg.appendChild(el("line", { x1: left, x2: width - right, y1: y(p), y2: y(p), stroke: "#eceaf4", "stroke-width": 1 }));
        svg.appendChild(el("text", { x: left - 6, y: y(p) + 4, "text-anchor": "end", "font-size": 11, fill: "#6b7280" }, p + "%"));
      });
      mcq.forEach(function (m, i) {
        svg.appendChild(el("text", { x: x(i), y: height - bottom + 16, "text-anchor": "middle", "font-size": 11, fill: "#6b7280" }, m.no));
      });
      svg.appendChild(el("text", { x: left + (width - left - right) / 2, y: height - 4, "text-anchor": "middle", "font-size": 11, fill: "#6b7280" }, "ข้อที่"));
      svg.appendChild(el("line", { x1: x(picked), x2: x(picked), y1: top, y2: height - bottom, stroke: "#a78bfa", "stroke-width": 1 }));
      rooms.forEach(function (r) {
        if (!r.on) return;
        var line = el("polyline", { points: r.values.map(function (v, i) { return x(i) + "," + y(v.pct); }).join(" "), fill: "none", stroke: r.color, "stroke-width": 2, "stroke-linejoin": "round" });
        if (r.dash) line.setAttribute("stroke-dasharray", r.dash);
        svg.appendChild(line);
        r.values.forEach(function (v, i) {
          svg.appendChild(el("circle", { cx: x(i), cy: y(v.pct), r: i === picked ? 5.5 : 4, fill: r.color, stroke: "#fff", "stroke-width": 2 }));
        });
      });
      function choose(ev) {
        var at = ev.clientX - svg.getBoundingClientRect().left;
        var i = Math.max(0, Math.min(mcq.length - 1, Math.floor((at - left) / step)));
        if (i === picked) return;
        picked = i;
        var keep = scroll.scrollLeft;
        draw();
        scroll.scrollLeft = keep;
      }
      svg.addEventListener("click", choose);
      svg.addEventListener("pointermove", function (ev) { if (ev.pointerType === "mouse") choose(ev); });
      scroll.replaceChildren(svg);

      read.replaceChildren(h("strong", "", "ข้อ " + mcq[picked].no + ": " + (mcq[picked].q.question_text || "")));
      rooms.forEach(function (r) {
        if (!r.on) return;
        var line = h("div", "exc-key"); line.style.display = "flex";
        line.appendChild(dot(r.color));
        var v = r.values[picked];
        line.appendChild(document.createTextNode(r.name + " ถูก " + v.right + "/" + r.n + " (" + Math.round(v.pct) + "%)"));
        read.appendChild(line);
      });
      read.appendChild(h("div", "tex-meta", (width > (scroll.clientWidth || width) ? "เลื่อนกราฟซ้าย-ขวาเพื่อดูครบทุกข้อ · " : "") + "แตะที่กราฟเพื่อดูข้ออื่น · แตะชื่อห้องเพื่อซ่อน/แสดงเส้น"));
    }
    setTimeout(draw, 0);
    // หมุนจอ / ย่อขยายหน้าต่าง ให้วาดใหม่ตามความกว้าง
    function onResize() {
      if (!wrap.isConnected) { window.removeEventListener("resize", onResize); return; }
      draw();
    }
    window.addEventListener("resize", onResize);
    return wrap;
  }

  // ---------- วิเคราะห์ข้อสอบ ----------
  var AN_CSS =
    ".oe-dialog.tex-grade.exa{box-sizing:border-box;width:100%;max-width:1200px;height:92vh;height:92dvh;max-height:100%;display:flex;flex-direction:column;overflow:hidden;padding:0;text-align:left}" +
    ".exa button{font:inherit;cursor:pointer;width:auto;margin:0}" +
    ".exa-head{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem;padding:.9rem 1.2rem;border-bottom:1px solid #eee9fb}" +
    ".exa-title{flex:1;min-width:11rem}.exa-title h3{margin:0;font-size:1.15rem;font-weight:700;color:#432ba8}.exa-title p{margin:0;font-size:.8rem;color:#6b7280}" +
    ".exa-head .exa-btn{border:1.5px solid #ddd6fe;border-radius:999px;background:#fff;color:#5b3fd6;padding:.45rem 1rem;font-size:.85rem}" +
    ".exa-kpis{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;padding:.8rem 1.2rem 0}" +
    ".exa-kpi{display:flex;flex-direction:column;border:1px solid #e6e1f5;border-radius:.9rem;padding:.5rem .8rem;background:#faf9ff;text-align:left;color:#221b3a}" +
    ".exa-kpi small{font-size:.75rem;color:#6b7280}.exa-kpi strong{font-size:1.35rem;line-height:1.3;color:#432ba8}.exa-kpi.is-bad strong{color:#b91c1c}" +
    ".exa-tools{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;padding:.7rem 1.2rem}" +
    ".exa-group{display:flex;flex-wrap:wrap;gap:.35rem}" +
    ".exa-chip{border:1.5px solid #e6e1f5;border-radius:999px;background:#fff;color:#4b4768;padding:.3rem .8rem;font-size:.82rem}" +
    ".exa-chip[aria-pressed=true]{background:#5b3fd6;border-color:#5b3fd6;color:#fff}" +
    ".exa-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.8rem;padding:0 1.2rem 1.1rem}" +
    ".exa-list,.exa-detail{min-height:0;overflow:auto;border:1px solid #e6e1f5;border-radius:1rem;background:#fff}" +
    ".exa-list{padding:.35rem}" +
    ".exa .exa-row{display:grid;grid-template-columns:3.6rem minmax(0,1fr) 3rem;align-items:center;gap:.6rem;width:100%;border:0;border-radius:.6rem;background:transparent;padding:.42rem .55rem;font-size:.85rem;color:#221b3a;text-align:left}" +
    ".exa-row:hover{background:#f7f5ff}.exa .exa-row[aria-current=true]{background:#ede9fe;box-shadow:inset 0 0 0 1.5px #8b6cf0}" +
    ".exa-bar{display:flex;height:14px;border-radius:999px;overflow:hidden;background:#eceaf5}.exa-bar i{display:block;height:100%}" +
    ".exa-pct{text-align:right;font-weight:600}.exa-pct.is-bad{color:#b91c1c}" +
    ".exa-detail{padding:1rem 1.15rem}" +
    ".exa-qtext{margin:.5rem 0 .8rem;font-size:1rem;line-height:1.7;white-space:pre-wrap;color:#221b3a}" +
    ".exa-choice{border:1.5px solid #e6e1f5;border-radius:.8rem;padding:.55rem .75rem;margin-bottom:.45rem;font-size:.9rem;line-height:1.55;color:#221b3a}" +
    ".exa-choice.is-key{border-color:#2e9e4f;background:#f0faf3}.exa-choice.is-top{border-color:#e0524f;background:#fdf3f3}" +
    ".exa-choice-top{display:flex;gap:.6rem;justify-content:space-between}.exa-choice-top b{flex:none;white-space:nowrap}" +
    ".exa-choice .exa-bar{height:6px;margin-top:.35rem}" +
    ".exa-tag{display:inline-block;margin-top:.2rem;font-size:.75rem;font-weight:600}.is-key .exa-tag{color:#166534}.is-top .exa-tag{color:#b91c1c}" +
    "@media(max-width:860px){.oe-dialog.tex-grade.exa{height:96vh;height:96dvh}.exa-kpis{padding:.6rem .7rem 0;gap:.4rem}.exa-kpi strong{font-size:1.05rem}.exa-head,.exa-tools{padding:.6rem .7rem}" +
    ".exa-body{grid-template-columns:1fr;grid-template-rows:minmax(0,2fr) minmax(0,3fr);padding:0 .7rem .7rem;gap:.5rem}}";

  function openAnalysis(d) {
    var qs = d.questions || [];
    var done = d.students.filter(function (s) { return s.attempt && s.attempt.rawStatus !== "in_progress"; });
    if (!document.getElementById("exa-style")) {
      var st = document.createElement("style"); st.id = "exa-style"; st.textContent = AN_CSS; document.head.appendChild(st);
    }
    var rows = qs.map(function (q, i) {
      var isMcq = q.question_type !== "written";
      var info = { q: q, no: i + 1, mcq: isMcq, pct: null };
      if (isMcq) {
        var key = q.correct_answer != null && q.correct_answer !== "" ? Number(q.correct_answer) : -1;
        var right = 0, blank = 0, by = {}, wrongBy = {};
        done.forEach(function (s) {
          var a = s.attempt.answers ? s.attempt.answers[q.id] : undefined;
          if (a === undefined || a === "") { blank++; return; }
          by[Number(a)] = (by[Number(a)] || 0) + 1;
          if (Number(a) === key) right++;
          else wrongBy[a] = (wrongBy[a] || 0) + 1;
        });
        var topWrong = null;
        Object.keys(wrongBy).forEach(function (k) { if (topWrong === null || wrongBy[k] > wrongBy[topWrong]) topWrong = k; });
        info.pct = done.length ? right / done.length : null;
        info.right = right; info.blank = blank; info.key = key; info.by = by;
        info.topWrong = topWrong === null ? null : Number(topWrong);
      } else {
        var sum = 0, n = 0;
        done.forEach(function (s) {
          var v = s.attempt.questionScores ? s.attempt.questionScores[q.id] : undefined;
          if (v !== undefined && s.attempt.graded) { sum += Number(v) || 0; n++; }
        });
        info.avg = n ? sum / n : null;
        info.pct = n && Number(q.points) ? (sum / n) / Number(q.points) : null;
      }
      return info;
    });

    var layer = h("div", "oe-overlay oe-overlay-top");
    var box = h("div", "oe-dialog tex-grade exa");
    function btn(cls, text, fn) { var b = h("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }

    var head = h("div", "exa-head");
    var title = h("div", "exa-title");
    title.appendChild(h("h3", "", "วิเคราะห์ข้อสอบ"));
    title.appendChild(h("p", "", "คิดจากผู้ที่ส่งแล้ว " + done.length + " คน"));
    head.appendChild(title);
    var thisExam = (T.exams || []).filter(function (e) {
      return (T.assigns || []).some(function (a) { return a.assignId === T.monitorId && a.examId === e.examId; });
    })[0];
    if (thisExam) head.appendChild(btn("exa-btn", "เทียบรายห้อง (กราฟเส้น)", function () { openRoomSummary(thisExam); }));
    head.appendChild(btn("exa-btn", "ปิด", function () { layer.remove(); }));
    box.appendChild(head);
    layer.appendChild(box);
    document.body.appendChild(layer);
    if (!done.length || !rows.length) {
      box.appendChild(h("p", "tex-meta exa-tools", rows.length ? "ยังไม่มีนักเรียนส่งข้อสอบ" : "ข้อสอบชุดนี้ยังไม่มีคำถาม"));
      return;
    }

    var mcqRows = rows.filter(function (r) { return r.mcq; });
    var hardest = mcqRows.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
    var hardCount = rows.filter(function (r) { return r.pct !== null && r.pct < 0.5; }).length;
    var current = rows[0].no, order = "no", only = "all";

    var kpis = h("div", "exa-kpis");
    function kpi(label, value, cls, fn) {
      var k = fn ? btn("exa-kpi " + cls, "", fn) : h("div", "exa-kpi " + cls);
      k.appendChild(h("small", "", label)); k.appendChild(h("strong", "", value)); kpis.appendChild(k);
    }
    var avg = mcqRows.length ? mcqRows.reduce(function (s, r) { return s + r.pct; }, 0) / mcqRows.length : null;
    kpi("ข้อกา ตอบถูกเฉลี่ย", avg === null ? "-" : Math.round(avg * 100) + "%", "");
    kpi("ข้อที่ถูกไม่ถึงครึ่ง (แตะดู)", hardCount + " ข้อ", hardCount ? "is-bad" : "", function () { only = "hard"; order = "hard"; draw(true); });
    kpi("ข้อที่ยากที่สุด (แตะดู)", hardest ? "ข้อ " + hardest.no : "-", "is-bad", function () { if (!hardest) return; only = "all"; current = hardest.no; draw(); });
    box.appendChild(kpis);

    var tools = h("div", "exa-tools");
    var filterBox = h("div", "exa-group"), sortBox = h("div", "exa-group");
    var filterBtns = [["all", "ทุกข้อ (" + rows.length + ")"], ["hard", "เฉพาะข้อยาก (" + hardCount + ")"]].map(function (x) {
      var b = btn("exa-chip", x[1], function () { only = x[0]; draw(true); }); filterBox.appendChild(b); return [x[0], b];
    });
    var sortBtns = [["no", "เรียงตามข้อ"], ["hard", "ยากสุดขึ้นก่อน"]].map(function (x) {
      var b = btn("exa-chip", x[1], function () { order = x[0]; draw(true); }); sortBox.appendChild(b); return [x[0], b];
    });
    tools.appendChild(filterBox); tools.appendChild(sortBox);
    box.appendChild(tools);

    var body = h("div", "exa-body");
    var list = h("div", "exa-list"), detail = h("div", "exa-detail");
    body.appendChild(list); body.appendChild(detail);
    box.appendChild(body);

    function bar(part, color) {
      var b = h("span", "exa-bar"), i = document.createElement("i");
      i.style.width = Math.round(part * 100) + "%"; i.style.background = color; b.appendChild(i); return b;
    }
    function showDetail(r) {
      detail.replaceChildren();
      if (!r) { detail.appendChild(h("p", "tex-meta", "ไม่มีข้อที่ถูกไม่ถึงครึ่ง")); return; }
      var qh = h("div", "tex-q-head");
      qh.appendChild(h("strong", "", "ข้อ " + r.no));
      qh.appendChild(badge(r.mcq ? "ข้อกา" : "ข้อเขียน", r.mcq ? "is-open" : "is-closed"));
      if (r.mcq) qh.appendChild(h("span", "tex-meta", "ตอบถูก " + r.right + "/" + done.length + " (" + Math.round(r.pct * 100) + "%)"));
      else qh.appendChild(h("span", "tex-meta", r.avg === null ? "ยังไม่มีคะแนนที่ตรวจแล้ว" : "เฉลี่ย " + r.avg.toFixed(2) + "/" + f2(r.q.points)));
      detail.appendChild(qh);
      detail.appendChild(h("p", "exa-qtext", r.q.question_text));
      if (!r.mcq) return;
      (Array.isArray(r.q.choices) ? r.q.choices : []).forEach(function (text, i) {
        var n = r.by[i] || 0, isKey = i === r.key, isTop = !isKey && i === r.topWrong;
        var c = h("div", "exa-choice" + (isKey ? " is-key" : isTop ? " is-top" : ""));
        var line = h("div", "exa-choice-top");
        line.appendChild(h("span", "", LETTERS[i] + ". " + (text || "")));
        line.appendChild(h("b", "", n + " คน"));
        c.appendChild(line);
        c.appendChild(bar(n / done.length, isKey ? "#2e9e4f" : isTop ? "#e0524f" : "#a5a1b8"));
        if (isKey || isTop) c.appendChild(h("span", "exa-tag", isKey ? "✓ เฉลย" : "ตอบผิดมากที่สุด"));
        detail.appendChild(c);
      });
      if (r.blank) detail.appendChild(h("p", "tex-meta", "ไม่ได้ตอบ " + r.blank + " คน"));
    }
    function draw(toTop) {
      var shown = rows.filter(function (r) { return only === "all" || (r.pct !== null && r.pct < 0.5); });
      if (order === "hard") shown.sort(function (a, b) { return (a.pct === null ? 2 : a.pct) - (b.pct === null ? 2 : b.pct); });
      if (!shown.some(function (r) { return r.no === current; })) current = shown.length ? shown[0].no : null;
      else if (toTop) current = shown[0].no;
      var keep = toTop ? 0 : list.scrollTop;
      list.replaceChildren();
      var active = null;
      shown.forEach(function (r) {
        var b = btn("exa-row", "", function () { current = r.no; draw(); });
        b.appendChild(h("span", "", "ข้อ " + r.no));
        b.appendChild(bar(r.pct || 0, r.pct !== null && r.pct < 0.5 ? "#e0524f" : "#2e9e4f"));
        b.appendChild(h("span", "exa-pct" + (r.pct !== null && r.pct < 0.5 ? " is-bad" : ""), r.pct === null ? "-" : Math.round(r.pct * 100) + "%"));
        if (r.no === current) { b.setAttribute("aria-current", "true"); active = b; }
        list.appendChild(b);
      });
      list.scrollTop = keep;
      if (active) {
        var top = active.offsetTop - list.offsetTop;
        if (top < list.scrollTop || top + active.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, top - list.clientHeight / 3);
      }
      filterBtns.forEach(function (x) { x[1].setAttribute("aria-pressed", String(x[0] === only)); });
      sortBtns.forEach(function (x) { x[1].setAttribute("aria-pressed", String(x[0] === order)); });
      showDetail(shown.filter(function (r) { return r.no === current; })[0]);
      detail.scrollTop = 0;
    }
    draw();
  }

  // ---------- สรุปผลสอบเปรียบเทียบรายห้อง ----------
  function openRoomSummary(ex) {
    var assigns = T.assigns.filter(function (a) { return a.examId === ex.examId; });
    if (!assigns.length) { toast("ข้อสอบนี้ยังไม่ได้มอบหมายให้ห้องใด", "warn"); return; }
    var layer = h("div", "oe-overlay oe-overlay-top");
    var box = h("div", "oe-dialog tex-grade");
    chartStyle();
    box.classList.add("exc-wide");
    box.appendChild(h("h3", "oe-dialog-title", "สรุปผลสอบรายห้อง"));
    box.appendChild(h("p", "tex-meta", ex.title + " · เต็ม " + f2(ex.maxScore) + " คะแนน"));
    var content = h("div", "");
    content.appendChild(h("p", "tex-meta", "กำลังโหลด..."));
    box.appendChild(content);
    var actions = h("div", "oe-dialog-actions");
    var csvBtn = h("button", "oe-btn-secondary", "ดาวน์โหลด CSV"); csvBtn.type = "button"; csvBtn.disabled = true;
    var close = h("button", "oe-btn-primary", "ปิด"); close.type = "button";
    close.addEventListener("click", function () { layer.remove(); });
    actions.appendChild(csvBtn); actions.appendChild(close);
    box.appendChild(actions);
    layer.appendChild(box);
    document.body.appendChild(layer);

    Promise.all(assigns.map(function (a) {
      return rpc("teacher_get_monitor_data", { p_assignment_id: a.assignId }).then(function (d) { return { a: a, d: d }; });
    })).then(function (list) {
      var rows = [], all = [];
      list.forEach(function (it) {
        var subs = (it.d.submissions || []).filter(function (s) { return s.status === "submitted"; });
        var scores = subs.map(function (s) { return Number(s.total_score) || 0; });
        scores.forEach(function (v) { all.push(v); });
        rows.push({
          label: it.a.subject + " ห้อง " + it.a.room,
          started: (it.d.submissions || []).length,
          done: subs.length,
          pending: subs.filter(function (s) { return !s.is_graded; }).length,
          scores: scores
        });
      });
      function stat(sc) {
        if (!sc.length) return { avg: null, max: null, min: null };
        var sum = sc.reduce(function (x, y) { return x + y; }, 0);
        return { avg: sum / sc.length, max: Math.max.apply(null, sc), min: Math.min.apply(null, sc) };
      }
      function fmt(v) { return v === null ? "-" : f2(Math.round(v * 100) / 100); }
      function pct(v) { return v === null || !ex.maxScore ? "-" : Math.round(v / ex.maxScore * 1000) / 10 + "%"; }
      rows.sort(function (x, y) { return (stat(y.scores).avg || 0) - (stat(x.scores).avg || 0); });
      var total = { label: "รวมทุกห้อง", started: 0, done: 0, pending: 0, scores: all };
      rows.forEach(function (r) { total.started += r.started; total.done += r.done; total.pending += r.pending; });

      var head = ["ห้อง", "เริ่มสอบ", "ส่งแล้ว", "รอตรวจข้อเขียน", "เฉลี่ย", "% ของคะแนนเต็ม", "สูงสุด", "ต่ำสุด"];
      var table = h("table", "tex-sum-table");
      var tr = h("tr");
      head.forEach(function (t) { tr.appendChild(h("th", "", t)); });
      table.appendChild(h("thead")).appendChild(tr);
      var tb = h("tbody");
      var csv = [head];
      rows.concat([total]).forEach(function (r, idx, arr) {
        var st = stat(r.scores);
        var cells = [r.label, r.started, r.done, r.pending, fmt(st.avg), pct(st.avg), fmt(st.max), fmt(st.min)];
        csv.push(cells);
        var row = h("tr", idx === arr.length - 1 ? "is-total" : "");
        cells.forEach(function (c, ci) { row.appendChild(h("td", ci ? "num" : "", String(c))); });
        tb.appendChild(row);
      });
      table.appendChild(tb);
      var tableWrap = h("div", "exc-scroll");
      tableWrap.appendChild(table);
      content.replaceChildren(roomLineChart(list), tableWrap);
      content.appendChild(h("p", "tex-meta", "คิดเฉพาะผู้ที่ส่งแล้ว (คะแนนข้อเขียนที่ยังไม่ตรวจนับเป็น 0 ไปก่อน)"));
      csvBtn.disabled = false;
      csvBtn.addEventListener("click", function () {
        var text = "\ufeff" + csv.map(function (r) {
          return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(",");
        }).join("\r\n");
        var url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
        var a = document.createElement("a");
        a.href = url; a.download = "สรุปผลสอบรายห้อง_" + ex.title.replace(/[^\wก-๙ ._-]/g, "") + ".csv";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }).catch(function (e) { content.replaceChildren(h("p", "tex-meta", "โหลดไม่ได้: " + e.message)); });
  }


  // ---------- หน้าตรวจข้อเขียนโดยเฉพาะ (ดูคำตอบทุกคนทีละข้อ ให้คะแนนแล้วบันทึกทีเดียว) ----------
  var WG_CSS =
    ".wg-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:8000;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:12px}" +
    ".wg-box{width:97vw;max-width:980px;height:100%;max-height:900px;display:flex;flex-direction:column;background:#fff;border-radius:1.25rem;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}" +
    ".wg-head{padding:.8rem 1rem .5rem;flex:none;border-bottom:1px solid #ede9fe}.wg-head h3{font-size:1.05rem;font-weight:700;color:#374151;margin:0}" +
    ".wg-sub{font-size:.78rem;color:#6b7280;margin:.15rem 0 0}.wg-prog{font-size:.85rem;font-weight:700;color:#5b21b6;margin:.25rem 0 0}" +
    ".wg-tabs{display:flex;gap:.45rem;overflow-x:auto;padding:.55rem 1rem;flex:none;border-bottom:1px solid #ede9fe;-webkit-overflow-scrolling:touch}" +
    ".wg-tab{flex:none;white-space:nowrap;border:1.5px solid #c4b5fd;border-radius:999px;background:#fff;color:#6d28d9;font:inherit;font-size:.85rem;font-weight:600;padding:.3rem .85rem}" +
    ".wg-tab[aria-selected=true]{background:#7c3aed;border-color:#7c3aed;color:#fff}.wg-tab small{font-weight:400;opacity:.85;margin-left:.25rem}" +
    ".wg-q{padding:.6rem 1rem;flex:none;background:#faf8ff;border-bottom:1px solid #ede9fe;text-align:left}" +
    ".wg-q-text{margin:0;font-size:.92rem;color:#1f2937;white-space:pre-wrap;text-align:left}.wg-q-key{margin:.35rem 0 0;font-size:.8rem;color:#6d28d9;white-space:pre-wrap;text-align:left}" +
    ".wg-tool{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin:.45rem 0 0;font-size:.8rem;color:#4b5563}.wg-tool label{display:inline-flex;align-items:center;gap:.35rem}" +
    ".wg-list{flex:1;min-height:0;overflow:auto;padding:.7rem 1rem;display:flex;flex-direction:column;gap:.6rem;-webkit-overflow-scrolling:touch}" +
    ".wg-card{display:grid;grid-template-columns:1fr;gap:.5rem;border:1.5px solid #e5defa;border-radius:.9rem;padding:.7rem .8rem;background:#fff;text-align:left}" +
    ".wg-card.is-done{border-color:#bbf7d0;background:#f7fef9}.wg-card.is-bad{border-color:#fca5a5;background:#fff7f7}" +
    ".wg-who{display:flex;flex-wrap:wrap;gap:.2rem .6rem;align-items:baseline;font-size:.88rem;font-weight:700;color:#4c1d95}.wg-who small{font-weight:400;color:#6b7280;font-size:.75rem}" +
    ".wg-ans{background:#f8fafc;border:1px solid #e2e8f0;border-radius:.6rem;padding:.55rem .7rem;font-size:.9rem;line-height:1.6;color:#1f2937;white-space:pre-wrap;word-break:break-word;text-align:left;margin:0;max-height:16rem;overflow:auto}" +
    ".wg-ans.is-empty{color:#9ca3af;font-style:italic}" +
    ".wg-score{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}.wg-score span{font-size:.82rem;color:#4b5563}" +
    ".wg-score input{width:5.2rem;min-height:2.4rem;padding:.3rem .5rem;border:1.5px solid #c4b5fd;border-radius:.6rem;font:inherit;font-size:1rem;text-align:center}" +
    ".wg-quick{border:1px solid #ddd6fe;background:#f5f3ff;color:#6d28d9;border-radius:.6rem;font:inherit;font-size:.78rem;padding:.3rem .65rem;min-height:2.1rem}" +
    ".wg-foot{flex:none;padding:.5rem 1rem .8rem;border-top:1px solid #ede9fe}.wg-note{min-height:1.1rem;font-size:.78rem;color:#6b7280;text-align:center;margin:0 0 .35rem}" +
    ".wg-actions{display:flex;gap:.6rem;justify-content:center}.wg-actions .mon-btn{min-width:8rem}" +
    "@media (min-width:720px){.wg-card{grid-template-columns:1fr 11rem;align-items:start}.wg-card .wg-who{grid-column:1/-1}.wg-score{flex-direction:column;align-items:stretch;align-self:start}.wg-score input{width:100%}}";

  function openWrittenGrader(d0) {
    ensureMonitorStyle();
    if (!document.getElementById("wg-style")) {
      var wst = document.createElement("style"); wst.id = "wg-style"; wst.textContent = WG_CSS; document.head.appendChild(wst);
    }
    var d = d0;
    var qs = (d.questions || []).filter(function (q) { return q.question_type === "written"; });
    if (!qs.length) { toast("ข้อสอบนี้ไม่มีข้อเขียน", "warn"); return; }
    var qAll = d.questions || [];
    var rows = d.students.filter(function (s) { return s.attempt && s.attempt.rawStatus !== "in_progress"; })
      .sort(function (x, y) { return Number(x.number) - Number(y.number) || String(x.number).localeCompare(String(y.number), "th"); });
    var notSent = d.students.length - rows.length;
    // สถานะคะแนนที่ตรวจในหน้านี้ (ค่าเริ่มต้นมาจากที่เคยบันทึกไว้)
    var saved = {}, draft = {}, dirty = {};
    rows.forEach(function (s) {
      var m = {}; var qsx = s.attempt.questionScores || {};
      qs.forEach(function (q) { if (qsx[q.id] !== undefined && qsx[q.id] !== null && qsx[q.id] !== "") m[q.id] = Number(qsx[q.id]); });
      saved[s.studentId] = m; draft[s.studentId] = Object.assign({}, m); dirty[s.studentId] = false;
    });
    var curQ = qs[0].id, onlyTodo = false;

    var layer = h("div", "wg-layer");
    var box = h("div", "wg-box");
    var head = h("div", "wg-head");
    head.appendChild(h("h3", "", "ตรวจข้อเขียน"));
    var a = d.assignment || {};
    head.appendChild(h("p", "wg-sub", (a.title || "") + (a.subject ? " · " + subjectLabelOf(a.subject) + " · " + roomLabelOf(a.subject, a.room) : "")));
    var prog = h("p", "wg-prog"); head.appendChild(prog);
    var tabs = h("div", "wg-tabs"); tabs.setAttribute("role", "tablist");
    var qbox = h("div", "wg-q");
    var list = h("div", "wg-list");
    var foot = h("div", "wg-foot");
    var note = h("p", "wg-note");
    var actions = h("div", "wg-actions");
    var closeBtn = h("button", "mon-btn", "ปิด"); closeBtn.type = "button";
    var saveBtn = h("button", "mon-btn is-solid", "บันทึกคะแนน"); saveBtn.type = "button";
    actions.append(closeBtn, saveBtn); foot.append(note, actions);
    box.append(head);
    if (qs.length > 1) box.appendChild(tabs);
    box.append(qbox, list, foot); layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function anyDirty() { return Object.keys(dirty).some(function (k) { return dirty[k]; }); }
    function close(force) {
      if (!force && anyDirty()) {
        askYes("ออกจากหน้าตรวจข้อเขียน?\nคะแนนที่กรอกไว้แต่ยังไม่บันทึกจะหายไป", function () { close(true); });
        return;
      }
      layer.remove(); document.body.classList.remove("tap-open");
    }
    closeBtn.addEventListener("click", function () { close(false); });
    layer.addEventListener("click", function (e) { if (e.target === layer) close(false); });

    function doneCount(qid) { return rows.filter(function (s) { return draft[s.studentId][qid] !== undefined; }).length; }
    function updateProgress() {
      var full = rows.filter(function (s) { return qs.every(function (q) { return draft[s.studentId][q.id] !== undefined; }); }).length;
      prog.textContent = "ให้คะแนนครบแล้ว " + full + " / " + rows.length + " คน" + (notSent ? " · ยังไม่ส่งข้อสอบ " + notSent + " คน" : "");
      Array.prototype.forEach.call(tabs.children, function (b) {
        var q = qs.filter(function (x) { return String(x.id) === b.getAttribute("data-q"); })[0];
        if (q) b.querySelector("small").textContent = doneCount(q.id) + "/" + rows.length;
      });
      saveBtn.disabled = !anyDirty();
    }

    function renderTabs() {
      tabs.replaceChildren();
      qs.forEach(function (q) {
        var no = qAll.indexOf(q) + 1;
        var b = h("button", "wg-tab", "ข้อ " + no + " (" + q.points + ")"); b.type = "button";
        b.setAttribute("role", "tab"); b.setAttribute("data-q", String(q.id));
        b.setAttribute("aria-selected", String(q.id) === String(curQ) ? "true" : "false");
        b.appendChild(h("small", "", ""));
        b.addEventListener("click", function () { curQ = q.id; renderTabs(); renderList(); });
        tabs.appendChild(b);
      });
    }

    function renderList() {
      var q = qs.filter(function (x) { return String(x.id) === String(curQ); })[0];
      var no = qAll.indexOf(q) + 1;
      qbox.replaceChildren();
      qbox.appendChild(h("p", "wg-q-text", "ข้อ " + no + " (เต็ม " + q.points + " คะแนน)  " + (q.question_text || "")));
      var key = typeof q.correct_answer === "string" ? q.correct_answer.trim() : "";
      if (key && qs.length >= 1 && isNaN(Number(key))) qbox.appendChild(h("p", "wg-q-key", "แนวคำตอบ: " + key));
      var tool = h("div", "wg-tool");
      var lab = h("label"); var cb = h("input"); cb.type = "checkbox"; cb.checked = onlyTodo;
      cb.addEventListener("change", function () { onlyTodo = cb.checked; renderList(); });
      lab.append(cb, document.createTextNode("แสดงเฉพาะคนที่ยังไม่ให้คะแนนข้อนี้"));
      var fillAll = h("button", "wg-quick", "ตั้งทุกคนที่ยังว่างเป็น 0"); fillAll.type = "button";
      fillAll.addEventListener("click", function () {
        rows.forEach(function (s) { if (draft[s.studentId][q.id] === undefined) { draft[s.studentId][q.id] = 0; dirty[s.studentId] = true; } });
        renderList();
      });
      tool.append(lab, fillAll); qbox.appendChild(tool);

      list.replaceChildren();
      var shown = 0;
      rows.forEach(function (s) {
        var at = s.attempt;
        var cur = draft[s.studentId][q.id];
        if (onlyTodo && cur !== undefined) return;
        shown++;
        var card = h("div", "wg-card" + (cur !== undefined ? " is-done" : ""));
        var who = h("div", "wg-who", "เลขที่ " + s.number + " " + s.name);
        who.appendChild(h("small", "", "ข้อกา " + f2(at.mcq) + " คะแนน"));
        card.appendChild(who);
        var raw = at.answers ? at.answers[q.id] : undefined;
        var empty = raw === undefined || raw === null || String(raw).trim() === "";
        card.appendChild(h("p", "wg-ans" + (empty ? " is-empty" : ""), empty ? "(ไม่ได้ตอบ)" : String(raw)));
        var sc = h("div", "wg-score");
        sc.appendChild(h("span", "", "คะแนน (เต็ม " + q.points + ")"));
        var inp = h("input"); inp.type = "number"; inp.min = "0"; inp.max = String(q.points); inp.step = "0.5"; inp.inputMode = "decimal";
        inp.setAttribute("aria-label", "คะแนนข้อ " + no + " ของเลขที่ " + s.number);
        if (cur !== undefined) inp.value = String(cur);
        inp.addEventListener("input", function () {
          var t = inp.value.trim();
          if (t === "") { delete draft[s.studentId][q.id]; card.classList.remove("is-done", "is-bad"); }
          else {
            var v = Number(t);
            if (!isFinite(v) || v < 0 || v > Number(q.points)) { card.classList.add("is-bad"); card.classList.remove("is-done"); return; }
            draft[s.studentId][q.id] = v; card.classList.remove("is-bad"); card.classList.add("is-done");
          }
          dirty[s.studentId] = JSON.stringify(draft[s.studentId]) !== JSON.stringify(saved[s.studentId]);
          note.textContent = ""; updateProgress();
        });
        var full = h("button", "wg-quick", "เต็ม"); full.type = "button";
        var zero = h("button", "wg-quick", "0"); zero.type = "button";
        function setV(v) { inp.value = String(v); inp.dispatchEvent(new Event("input")); }
        full.addEventListener("click", function () { setV(q.points); });
        zero.addEventListener("click", function () { setV(0); });
        var qrow = h("div"); qrow.style.cssText = "display:flex;gap:.4rem";
        qrow.append(full, zero);
        sc.append(inp, qrow);
        card.appendChild(sc);
        list.appendChild(card);
      });
      if (!shown) list.appendChild(h("p", "tex-meta", rows.length ? "ให้คะแนนข้อนี้ครบทุกคนแล้ว" : "ยังไม่มีนักเรียนที่ส่งข้อสอบ"));
      updateProgress();
    }

    saveBtn.addEventListener("click", function () {
      var targets = rows.filter(function (s) { return dirty[s.studentId]; });
      if (!targets.length) return;
      var blanks = targets.filter(function (s) { return qs.some(function (q) { return draft[s.studentId][q.id] === undefined; }); }).length;
      function run() {
        saveBtn.disabled = closeBtn.disabled = true;
        var failed = [], i = 0;
        targets.reduce(function (chain, s) {
          return chain.then(function () {
            i++; note.textContent = "กำลังบันทึก " + i + "/" + targets.length + "...";
            var scores = {};
            qs.forEach(function (q) { scores[q.id] = draft[s.studentId][q.id] === undefined ? 0 : draft[s.studentId][q.id]; });
            return rpc("teacher_grade_written", { p_submission_id: s.attempt.attemptId, p_written_scores: scores })
              .then(function () {
                saved[s.studentId] = Object.assign({}, draft[s.studentId]); dirty[s.studentId] = false;
              })
              .catch(function () { failed.push(s.name); });
          });
        }, Promise.resolve()).then(function () {
          closeBtn.disabled = false;
          note.textContent = failed.length ? "บันทึกไม่สำเร็จ: " + failed.join(", ") : "บันทึกเรียบร้อย " + targets.length + " คน";
          if (!failed.length) toast("บันทึกคะแนนข้อเขียนเรียบร้อย " + targets.length + " คน");
          renderList();
          return pollMonitor(false);
        });
      }
      if (blanks) askYes("บันทึกคะแนนข้อเขียน " + targets.length + " คน\n" + blanks + " คนยังไม่ได้ให้คะแนนบางข้อ ข้อที่ว่างจะนับเป็น 0 กลับมาแก้ภายหลังได้", run);
      else run();
    });

    renderTabs(); renderList();
  }

  function openGrade(studentRow) {
    var d = T.monitorData;
    if (!d || !studentRow || !studentRow.attempt) return;
    var at = studentRow.attempt;
    var layer = h("div", "oe-overlay oe-overlay-top");
    var box = h("div", "oe-dialog tex-grade");
    box.appendChild(h("h3", "oe-dialog-title", "เลขที่ " + studentRow.number + " " + studentRow.name));
    box.appendChild(h("p", "tex-meta", "สถานะ: " + at.status + " · ออกจากหน้าสอบ " + at.violations + " ครั้ง" + (at.last ? " · ล่าสุด: " + at.last : "")));

    var inputs = {};
    var list = h("div", "tex-grade-list");
    (d.questions || []).forEach(function (q, i) {
      var c = h("div", "tex-q");
      var head = h("div", "tex-q-head");
      head.appendChild(h("strong", "", "ข้อ " + (i + 1)));
      var isMcq = q.question_type !== "written";
      head.appendChild(badge(isMcq ? "ข้อกา" : "ข้อเขียน", isMcq ? "is-open" : "is-closed"));
      head.appendChild(h("span", "tex-meta", q.points + " คะแนน"));
      c.appendChild(head);
      c.appendChild(h("p", "tex-q-text", q.question_text));

      var ans = at.answers ? at.answers[q.id] : undefined;
      if (isMcq) {
        var ansIdx = ans !== undefined && ans !== "" ? Number(ans) : -1;
        var keyIdx = q.correct_answer != null && q.correct_answer !== "" ? Number(q.correct_answer) : -1;
        var choices = Array.isArray(q.choices) ? q.choices : [];
        var ok = ansIdx >= 0 && ansIdx === keyIdx;
        c.appendChild(h("p", ok ? "tex-ans is-right" : "tex-ans is-wrong",
          "นักเรียนตอบ: " + (ansIdx < 0 ? "(ไม่ได้ตอบ)" : LETTERS[ansIdx] + ". " + (choices[ansIdx] || "")) + (ok ? "  (ถูก)" : "  (ผิด)")));
        if (!ok && keyIdx >= 0) {
          c.appendChild(h("p", "tex-ans is-key", "เฉลย: " + LETTERS[keyIdx] + ". " + (choices[keyIdx] || "")));
        }
      } else {
        var box2 = h("div", "tex-written", (ans === undefined || ans === "") ? "(ไม่ได้ตอบ)" : String(ans));
        c.appendChild(box2);
        var l = h("label", "tex-points");
        l.appendChild(document.createTextNode("ให้คะแนน (เต็ม " + q.points + ") "));
        var inp = h("input"); inp.type = "number"; inp.min = 0; inp.max = q.points; inp.step = "0.5";
        if (at.questionScores && at.questionScores[q.id] !== undefined) {
          inp.value = at.questionScores[q.id];
        }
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
      var sorted = d.students.slice().sort(function (x, y) { return Number(x.number) - Number(y.number); });
      var myIdx = sorted.indexOf(studentRow);
      var nextRow = null;
      for (var ni = myIdx + 1; ni < sorted.length; ni++) {
        var na = sorted[ni].attempt;
        if (na && na.rawStatus !== "in_progress" && !na.graded) { nextRow = sorted[ni]; break; }
      }
      function doSave(goNext) {
        var scores = {};
        Object.keys(inputs).forEach(function (k) { scores[k] = Number(inputs[k].value) || 0; });
        save.disabled = true; if (saveNext) saveNext.disabled = true;
        rpc("teacher_grade_written", {
          p_submission_id: at.attemptId,
          p_written_scores: scores
        }).then(function (updated) {
          toast("บันทึกคะแนนข้อเขียนเรียบร้อย (รวม " + updated.total_score + ")");
          layer.remove();
          return pollMonitor(false).then(function () {
            if (!goNext || !nextRow) return;
            var fresh = (T.monitorData && T.monitorData.students || []).filter(function (s) { return s.studentId === nextRow.studentId; })[0];
            if (fresh) openGrade(fresh);
          });
        }).catch(function (e) {
          save.disabled = false; if (saveNext) saveNext.disabled = false;
          toast(e.message, "warn");
        });
      }
      var save = h("button", "oe-btn-primary", "บันทึกคะแนนข้อเขียน"); save.type = "button";
      save.addEventListener("click", function () { doSave(false); });
      var saveNext = null;
      if (nextRow) {
        saveNext = h("button", "oe-btn-primary", "บันทึกและตรวจคนถัดไป →"); saveNext.type = "button";
        saveNext.addEventListener("click", function () { doSave(true); });
      }
      actions.appendChild(save);
      if (saveNext) actions.appendChild(saveNext);
    }
    box.appendChild(actions);
    layer.appendChild(box);
    document.body.appendChild(layer);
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
  setTimeout(init, 1500);

  // ดึงผลสอบทุกห้อง/ทุกการมอบหมาย สำหรับปุ่มสำรองทั้งหมด (ใช้โดย script-2.js)
  window.__examBackupData = function () {
    return Promise.all([loadRooms(), refreshLists()]).then(function () {
      return Promise.all((T.assigns || []).map(function (a) {
        return rpc("teacher_get_monitor_data", { p_assignment_id: a.assignId }).then(function (raw) {
          var d = buildMonitorRows(raw);
          var rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล", "สถานะ", "ออกจากหน้าสอบ (ครั้ง)", "คะแนนข้อกา", "คะแนนข้อเขียน", "คะแนนรวม", "คะแนนเต็ม", "เวลาส่ง"]];
          d.students.slice().sort(function (x, y) { return Number(x.number) - Number(y.number); }).forEach(function (st) {
            var at = st.attempt;
            rows.push([st.number, st.studentId, st.name,
              at ? at.status : "ยังไม่เริ่ม", at ? at.violations : 0,
              at ? at.mcq : "", at ? (at.graded ? at.text : "รอตรวจ") : "",
              at ? at.total : "", d.assignment.totalPoints,
              at && at.submittedAt ? fmtThaiTime(at.submittedAt) : ""]);
          });
          return { subject: a.subject, room: a.room, title: a.title, rows: rows };
        }).catch(function () { return null; });
      }));
    }).then(function (list) { return list.filter(Boolean); });
  };

  window.__examTest = { parseImport: parseImport };
})();
