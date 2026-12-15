/* exam-split.js — แบ่งคะแนนกลางภาค/ปลายภาคในหน้าจัดการคะแนนของครู และแสดงให้นักเรียนเห็นอัตโนมัติ
 * วางทับไฟล์ exam-split.js เดิมได้ทันที ไม่ต้องแก้ script.js
 * - หน้าครู: แยก 2 การ์ดครึ่ง ๆ (กลางภาค / ปลายภาค), ใส่คะแนนเต็ม, เลือกช่องคะแนนห้ามซ้ำข้ามฝั่ง,
 *           เพิ่มคอลัมน์ในตารางพร้อมปุ่มติ๊ก "นักเรียนเห็น / นักเรียนไม่เห็น" และบันทึกขึ้น Supabase อัตโนมัติ
 * - หน้านักเรียน: ดัก event "student-loaded" แล้วแสดงการ์ด "รวมกลางภาค" / "รวมปลายภาค" ในหน้าผลคะแนน
 */
(function () {
  "use strict";

  var PREFIX = "__exam_split__:";
  var PARTS = [
    {
      key: "mid",
      label: "กลางภาค",
      bg: "#e0f2fe",
      fg: "#075985",
      cardBg: "#f0f9ff",
      cardBorder: "#bae6fd",
      chipBorder: "#38bdf8",
      barColor: "#0284c7"
    },
    {
      key: "final",
      label: "ปลายภาค",
      bg: "#fce7f3",
      fg: "#9d174d",
      cardBg: "#fdf2f8",
      cardBorder: "#fbcfe8",
      chipBorder: "#f472b6",
      barColor: "#db2777"
    }
  ];

  var ctx = null;
  var cfg = null;
  var pills = [];
  var ui = {};
  var visUI = {};
  var statusEl = null;
  var attachSeq = 0;
  var dirty = false;

  var syncedKeysByRoom = {};
  var syncTimers = {};
  var syncQueue = Promise.resolve();

  function storageKey(room) {
    return "teacherExamSplit:" + room.subject + ":" + room.room;
  }

  function getSyncedSet(roomKey) {
    if (!syncedKeysByRoom[roomKey]) syncedKeysByRoom[roomKey] = new Set();
    return syncedKeysByRoom[roomKey];
  }

  function num(v) {
    var n = Number(v);
    return v !== "" && v != null && isFinite(n) && n > 0 ? n : null;
  }

  function trimStr(v) {
    return v == null ? "" : String(v).trim();
  }

  function el(tag, text, style) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (style) n.style.cssText = style;
    return n;
  }

  function injectStyles() {
    if (document.getElementById("exam-split-style")) return;
    var st = document.createElement("style");
    st.id = "exam-split-style";
    st.textContent =
      ".es-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.85rem}" +
      "@media (max-width:640px){.es-grid{grid-template-columns:1fr}}" +
      ".es-card{border-radius:.9rem;padding:.95rem 1rem;display:flex;flex-direction:column;gap:.7rem;min-width:0}" +
      ".es-head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding-bottom:.45rem;border-bottom:1px solid rgba(0,0,0,.08)}" +
      ".es-title{font-size:1rem;font-weight:700;margin:0}" +
      ".es-badge{font-size:.75rem;font-weight:600;padding:.15rem .55rem;border-radius:999px;white-space:nowrap}" +
      ".es-full-row{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;font-size:.85rem}" +
      ".es-full-input{width:6.2rem;padding:.32rem .55rem;border:1.5px solid #d1d5db;border-radius:.5rem;background:#fff;font-size:.88rem;font-weight:600;color:#111827}" +
      ".es-full-input:focus{outline:none;border-color:#7c3aed}" +
      ".es-pick-label{font-size:.8rem;font-weight:600;color:#4b5563}" +
      ".es-chips{display:flex;flex-wrap:wrap;gap:.4rem}" +
      ".es-chip{display:inline-flex;align-items:center;gap:.35rem;border:1.5px solid #e5e7eb;border-radius:.5rem;background:#fff;padding:.28rem .6rem;font-size:.8rem;line-height:1.25;user-select:none;transition:all .14s}" +
      ".es-chip input{width:.95rem;height:.95rem;margin:0;flex:none}" +
      ".es-chip-tag{font-size:.68rem;font-weight:600;opacity:.85}" +
      ".es-status{margin-top:.45rem;font-size:.75rem;color:#6b7280;display:flex;flex-wrap:wrap;justify-content:space-between;gap:.4rem}" +
      ".es-student-bar{margin-top:.5rem;height:.45rem;width:100%;border-radius:999px;background:rgba(0,0,0,.08);overflow:hidden}" +
      ".es-student-bar>span{display:block;height:100%;border-radius:999px}";
    document.head.appendChild(st);
  }

  function parseRemote(visHidden) {
    var keys = [];
    var latest = null;
    var latestTs = -1;
    (Array.isArray(visHidden) ? visHidden : []).forEach(function (entry) {
      var raw = trimStr(entry);
      if (raw.indexOf(PREFIX) !== 0) return;
      keys.push(raw);
      try {
        var obj = JSON.parse(raw.slice(PREFIX.length));
        var ts = Number(obj && obj.ts) || 0;
        if (ts >= latestTs) {
          latestTs = ts;
          latest = obj;
        }
      } catch (e) {}
    });
    return { keys: keys, data: latest };
  }

  function unpack(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (raw.m || raw.f) {
      return {
        mid: {
          ids: Array.isArray(raw.m && raw.m.i) ? raw.m.i.map(String) : [],
          titles: Array.isArray(raw.m && raw.m.t) ? raw.m.t.map(trimStr).filter(Boolean) : [],
          points: num(raw.m && raw.m.p),
          visible: raw.m && raw.m.s === 0 ? false : true
        },
        final: {
          ids: Array.isArray(raw.f && raw.f.i) ? raw.f.i.map(String) : [],
          titles: Array.isArray(raw.f && raw.f.t) ? raw.f.t.map(trimStr).filter(Boolean) : [],
          points: num(raw.f && raw.f.p),
          visible: raw.f && raw.f.s === 0 ? false : true
        }
      };
    }
    return {
      mid: {
        ids: Array.isArray(raw.mid && raw.mid.ids) ? raw.mid.ids.map(String) : [],
        titles: Array.isArray(raw.mid && raw.mid.titles) ? raw.mid.titles.map(trimStr).filter(Boolean) : [],
        points: num(raw.mid && raw.mid.points),
        visible: raw.mid && typeof raw.mid.visible === "boolean" ? raw.mid.visible : true
      },
      final: {
        ids: Array.isArray(raw.final && raw.final.ids) ? raw.final.ids.map(String) : [],
        titles: Array.isArray(raw.final && raw.final.titles) ? raw.final.titles.map(trimStr).filter(Boolean) : [],
        points: num(raw.final && raw.final.points),
        visible: raw.final && typeof raw.final.visible === "boolean" ? raw.final.visible : true
      }
    };
  }

  function pack(config) {
    return {
      v: 2,
      ts: Date.now(),
      m: {
        i: config.mid.ids,
        t: config.mid.titles,
        p: config.mid.points,
        s: config.mid.visible ? 1 : 0
      },
      f: {
        i: config.final.ids,
        t: config.final.titles,
        p: config.final.points,
        s: config.final.visible ? 1 : 0
      }
    };
  }

  // จัดระเบียบค่าและกันไม่ให้ช่องคะแนนเดียวกันอยู่ทั้งกลางภาคและปลายภาค
  function normalizeForTeacher(raw, regularCols) {
    var byId = {};
    var byTitle = {};
    (regularCols || []).forEach(function (c) {
      byId[String(c.id)] = c;
      byTitle[trimStr(c.title)] = c;
    });

    var unpacked = unpack(raw) || {};
    var used = {};
    var out = {};

    PARTS.forEach(function (p) {
      var s = unpacked[p.key] || {};
      var ids = [];
      var titles = [];

      function addCol(col) {
        if (!col) return;
        var id = String(col.id);
        if (used[id]) return;
        used[id] = true;
        ids.push(id);
        titles.push(trimStr(col.title));
      }

      if (Array.isArray(s.ids) && s.ids.length) {
        s.ids.forEach(function (id) { addCol(byId[String(id)]); });
      }
      if (!ids.length && Array.isArray(s.titles) && s.titles.length) {
        s.titles.forEach(function (t) { addCol(byTitle[trimStr(t)]); });
      }

      out[p.key] = {
        ids: ids,
        titles: titles,
        points: num(s.points),
        visible: typeof s.visible === "boolean" ? s.visible : true
      };
    });

    return out;
  }

  function syncTitlesFromCols() {
    if (!ctx || !cfg) return;
    var byId = {};
    (ctx.regularCols || []).forEach(function (c) { byId[String(c.id)] = trimStr(c.title); });
    PARTS.forEach(function (p) {
      cfg[p.key].titles = cfg[p.key].ids.map(function (id) { return byId[id]; }).filter(Boolean);
    });
  }

  function loadLocal(room) {
    try {
      return JSON.parse(localStorage.getItem(storageKey(room)) || "null");
    } catch (e) {
      return null;
    }
  }

  function saveLocal() {
    if (!ctx || !cfg) return;
    try {
      localStorage.setItem(storageKey(ctx.room), JSON.stringify(cfg));
    } catch (e) {}
  }

  function setStatus(text, color) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    statusEl.style.color = color || "#6b7280";
  }

  function scheduleRemoteSave(immediate) {
    if (!ctx || !cfg || typeof window.__SUPABASE_RPC !== "function") return;
    var token = "";
    try { token = sessionStorage.getItem("teacherToken") || ""; } catch (e) {}
    if (!token) return;

    var roomSnap = { subject: ctx.room.subject, room: String(ctx.room.room) };
    var rKey = storageKey(roomSnap);
    var payloadKey = PREFIX + JSON.stringify(pack(cfg));
    var mySeq = attachSeq;

    clearTimeout(syncTimers[rKey]);
    setStatus("กำลังบันทึกค่ากลางภาค/ปลายภาค...", "#6d28d9");

    function runSync() {
      syncQueue = syncQueue.then(async function () {
        var syncedSet = getSyncedSet(rKey);
        try {
          var prevKeys = Array.from(syncedSet);
          await window.__SUPABASE_RPC("dash_teacher_set_score_visibility", {
            p_token: token,
            p_subject: roomSnap.subject,
            p_room: roomSnap.room,
            p_col_title: payloadKey,
            p_is_hidden: true
          });
          syncedSet.add(payloadKey);

          for (var i = 0; i < prevKeys.length; i++) {
            if (prevKeys[i] === payloadKey) continue;
            try {
              await window.__SUPABASE_RPC("dash_teacher_set_score_visibility", {
                p_token: token,
                p_subject: roomSnap.subject,
                p_room: roomSnap.room,
                p_col_title: prevKeys[i],
                p_is_hidden: false
              });
              syncedSet.delete(prevKeys[i]);
            } catch (err) {}
          }
          if (mySeq === attachSeq) {
            setStatus("บันทึกแล้ว · นักเรียนเห็นอัปเดตตามที่เลือก", "#059669");
          }
        } catch (error) {
          console.error("บันทึกค่ากลางภาค/ปลายภาคไม่สำเร็จ:", error);
          if (mySeq === attachSeq) {
            setStatus("บันทึกขึ้นเซิร์ฟเวอร์ไม่สำเร็จ (เก็บไว้ในเครื่องนี้แล้ว)", "#dc2626");
          }
        }
      });
    }

    if (immediate) runSync();
    else syncTimers[rKey] = setTimeout(runSync, 450);
  }

  function save(immediate) {
    dirty = true;
    syncTitlesFromCols();
    saveLocal();
    scheduleRemoteSave(immediate);
  }

  function computeTeacher(student, partKey) {
    var c = cfg[partKey];
    var sum = 0;
    ctx.regularCols.forEach(function (col) {
      if (c.ids.indexOf(String(col.id)) === -1) return;
      var raw = (student.scores || {})[col.column];
      var s = trimStr(raw);
      if (/^-?\d+(\.\d+)?$/.test(s)) sum += Number(s);
    });
    return Math.round(sum * 100) / 100;
  }

  function titleOf(p, config) {
    var c = config[p.key];
    return "รวม" + p.label + (c.points ? " (เต็ม " + c.points + ")" : "");
  }

  function syncInputs() {
    PARTS.forEach(function (p) {
      var partUI = ui[p.key];
      if (!partUI || !partUI.fullInput) return;
      partUI.fullInput.value = cfg[p.key].points ? String(cfg[p.key].points) : "";
    });
  }

  function syncCheckboxes() {
    PARTS.forEach(function (p) {
      var other = p.key === "mid" ? PARTS[1] : PARTS[0];
      var myIds = cfg[p.key].ids;
      var otherIds = cfg[other.key].ids;
      var partUI = ui[p.key];
      if (!partUI) return;

      if (partUI.badge) {
        partUI.badge.textContent = "เลือกแล้ว " + myIds.length + " ช่อง";
      }

      Object.keys(partUI.items).forEach(function (id) {
        var item = partUI.items[id];
        var checkedHere = myIds.indexOf(id) !== -1;
        var lockedByOther = otherIds.indexOf(id) !== -1;

        item.cb.checked = checkedHere;
        item.cb.disabled = lockedByOther;
        item.tag.textContent = lockedByOther ? "(" + other.label + ")" : "";
        item.tag.style.display = lockedByOther ? "inline" : "none";

        if (lockedByOther) {
          item.lbl.style.opacity = "0.48";
          item.lbl.style.cursor = "not-allowed";
          item.lbl.style.background = "#f3f4f6";
          item.lbl.style.borderColor = "#e5e7eb";
          item.lbl.style.color = "#6b7280";
          item.lbl.style.fontWeight = "400";
          item.lbl.title = "ช่องนี้ถูกเลือกไว้ใน" + other.label + "แล้ว";
        } else if (checkedHere) {
          item.lbl.style.opacity = "1";
          item.lbl.style.cursor = "pointer";
          item.lbl.style.background = p.bg;
          item.lbl.style.borderColor = p.chipBorder;
          item.lbl.style.color = p.fg;
          item.lbl.style.fontWeight = "600";
          item.lbl.title = "";
        } else {
          item.lbl.style.opacity = "1";
          item.lbl.style.cursor = "pointer";
          item.lbl.style.background = "#ffffff";
          item.lbl.style.borderColor = "#e5e7eb";
          item.lbl.style.color = "#374151";
          item.lbl.style.fontWeight = "400";
          item.lbl.title = "";
        }
      });
    });
  }

  function syncHeaderVisUI() {
    PARTS.forEach(function (p) {
      var item = visUI[p.key];
      if (!item) return;
      var isVisible = !!cfg[p.key].visible;
      item.checkbox.checked = isVisible;
      item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
      item.labelEl.className = isVisible
        ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700 select-none"
        : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500 select-none";
    });
  }

  function buildPanel() {
    injectStyles();
    var old = document.getElementById("teacher-exam-split-panel");
    if (old) old.remove();
    ui = {};

    var panel = el("div", null, "margin-bottom:1rem;color:#374151");
    panel.id = "teacher-exam-split-panel";

    var grid = el("div");
    grid.className = "es-grid";

    PARTS.forEach(function (p) {
      var otherKey = p.key === "mid" ? "final" : "mid";
      ui[p.key] = { items: {}, badge: null, fullInput: null };

      var card = el("div", null, "border:1.5px solid " + p.cardBorder + ";background:" + p.cardBg);
      card.className = "es-card";

      // บรรทัดที่ 1: หัวข้อ กลางภาค / ปลายภาค
      var header = el("div");
      header.className = "es-head";
      var h = el("h4", p.label, "color:" + p.fg);
      h.className = "es-title";
      var badge = el("span", "", "background:" + p.bg + ";color:" + p.fg);
      badge.className = "es-badge";
      ui[p.key].badge = badge;
      header.append(h, badge);
      card.appendChild(header);

      // บรรทัดที่ 2: ใส่คะแนนเต็มกลางภาค / ปลายภาค
      var fullRow = el("div");
      fullRow.className = "es-full-row";
      fullRow.appendChild(el("span", "ใส่คะแนนเต็ม" + p.label, "font-weight:600;color:#1f2937"));

      var inp = el("input");
      inp.type = "number";
      inp.min = "0";
      inp.step = "any";
      inp.className = "es-full-input";
      inp.placeholder = "เช่น 50";
      inp.addEventListener("input", function () {
        cfg[p.key].points = num(inp.value);
        save(false);
        refresh();
      });
      ui[p.key].fullInput = inp;
      fullRow.append(inp, el("span", "คะแนน", "color:#6b7280;font-size:.8rem"));
      card.appendChild(fullRow);

      // บรรทัดที่ 3: เลือกช่องคะแนน (ห้ามเลือกซ้ำกับอีกฝั่ง)
      var pickLabel = el("div", "เลือกช่องคะแนน:");
      pickLabel.className = "es-pick-label";
      card.appendChild(pickLabel);

      var chips = el("div");
      chips.className = "es-chips";
      if (!ctx.regularCols.length) {
        chips.appendChild(el("span", "ยังไม่มีช่องคะแนนในห้องนี้", "font-size:.78rem;color:#9ca3af"));
      } else {
        ctx.regularCols.forEach(function (col, idx) {
          var id = String(col.id);
          var lbl = el("label");
          lbl.className = "es-chip";
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.addEventListener("change", function () {
            if (cb.checked && cfg[otherKey].ids.indexOf(id) !== -1) {
              cb.checked = false;
              return;
            }
            var list = cfg[p.key].ids.filter(function (x) { return x !== id; });
            if (cb.checked) list.push(id);
            cfg[p.key].ids = list;
            save(false);
            syncCheckboxes();
            refresh();
          });
          var text = el("span", (idx + 1) + ". " + col.title);
          var tag = el("span", "");
          tag.className = "es-chip-tag";
          lbl.append(cb, text, tag);
          chips.appendChild(lbl);
          ui[p.key].items[id] = { cb: cb, lbl: lbl, tag: tag };
        });
      }
      card.appendChild(chips);
      grid.appendChild(card);
    });

    panel.appendChild(grid);

    var statusRow = el("div");
    statusRow.className = "es-status";
    statusEl = el("span", "เลือกช่องคะแนนเพื่อแยกแสดงในตาราง และเปิด/ปิด \"นักเรียนเห็น\" ได้ที่หัวตาราง");
    statusRow.appendChild(statusEl);
    panel.appendChild(statusRow);

    syncInputs();
    syncCheckboxes();
    return panel;
  }

  function applyRemoteForTeacher(visHidden, mySeq) {
    if (mySeq !== attachSeq || !ctx) return;
    var rKey = storageKey(ctx.room);
    var syncedSet = getSyncedSet(rKey);
    var remote = parseRemote(visHidden);
    remote.keys.forEach(function (k) { syncedSet.add(k); });

    if (remote.data && !dirty) {
      cfg = normalizeForTeacher(remote.data, ctx.regularCols);
      saveLocal();
      syncInputs();
      syncCheckboxes();
      syncHeaderVisUI();
      refresh();

      // ถ้าชื่อคอลัมน์ถูกเปลี่ยน ให้ซิงค์ชื่อใหม่ขึ้น Supabase
      var oldUnpacked = unpack(remote.data);
      var titleChanged = PARTS.some(function (p) {
        return JSON.stringify((oldUnpacked && oldUnpacked[p.key] && oldUnpacked[p.key].titles) || []) !==
               JSON.stringify(cfg[p.key].titles);
      });
      if (titleChanged) scheduleRemoteSave(true);
    } else if (!remote.data && !dirty) {
      var hasSelection = cfg.mid.ids.length > 0 || cfg.final.ids.length > 0;
      if (hasSelection) scheduleRemoteSave(true);
    }
  }

  function attach(context) {
    var mySeq = ++attachSeq;
    ctx = context;
    pills = [];
    visUI = {};
    dirty = false;

    cfg = normalizeForTeacher(loadLocal(ctx.room), ctx.regularCols);
    saveLocal();

    // ล้างคอลัมน์เดิม (กรณีวาดตารางซ้ำ)
    [ctx.head, ctx.body].forEach(function (root) {
      if (!root) return;
      Array.prototype.forEach.call(root.querySelectorAll("[data-es]"), function (n) { n.remove(); });
    });

    if (ctx.controlPanel) ctx.controlPanel.insertAdjacentElement("afterend", buildPanel());

    // แทรกคอลัมน์ก่อน "รวมคะแนน"
    var at = 4 + ctx.regularCols.length;
    var headRow = ctx.head && ctx.head.querySelector("tr");
    if (headRow) {
      var ref = headRow.children[at] || null;
      PARTS.forEach(function (p) {
        var th = document.createElement("th");
        th.className = "px-3 py-3 text-left text-sm font-semibold text-gray-700";
        th.style.textAlign = "center";
        th.style.verticalAlign = "middle";
        th.dataset.es = p.key;

        var titleSpan = el("span", titleOf(p, cfg));
        titleSpan.dataset.esTitle = p.key;
        th.appendChild(titleSpan);

        // ปุ่มติ๊ก "นักเรียนเห็น / นักเรียนไม่เห็น" บนหัวตาราง
        var actions = document.createElement("div");
        actions.className = "teacher-head-actions mt-1 flex flex-col items-center justify-center gap-1.5";
        actions.style.width = "100%";
        actions.style.textAlign = "center";

        var visLabel = document.createElement("label");
        var visCb = document.createElement("input");
        visCb.type = "checkbox";
        visCb.className = "h-3.5 w-3.5 cursor-pointer rounded border-gray-300 accent-blue-600";
        var visText = document.createElement("span");
        visLabel.append(visCb, visText);

        visCb.addEventListener("change", function () {
          cfg[p.key].visible = visCb.checked;
          syncHeaderVisUI();
          save(true);
        });

        visUI[p.key] = { checkbox: visCb, textEl: visText, labelEl: visLabel };
        actions.appendChild(visLabel);
        th.appendChild(actions);

        headRow.insertBefore(th, ref);
      });
      syncHeaderVisUI();
    }

    Array.prototype.forEach.call(ctx.body.children, function (tr, i) {
      var ref = tr.children[at] || null;
      PARTS.forEach(function (p) {
        var td = document.createElement("td");
        td.className = "px-3 py-3 text-gray-700";
        td.dataset.es = p.key;
        var pill = el(
          "div",
          "",
          "display:inline-block;min-width:4.5rem;border-radius:.5rem;padding:.375rem .75rem;text-align:center;font-size:.875rem;font-weight:700;background:" + p.bg + ";color:" + p.fg
        );
        td.appendChild(pill);
        tr.insertBefore(td, ref);
        pills.push({ part: p, student: ctx.students[i], el: pill });
      });
    });

    refresh();

    // ดึงค่าที่บันทึกไว้บน Supabase ของห้องนี้มาซิงค์อัตโนมัติ
    if (Array.isArray(ctx.visHidden)) {
      applyRemoteForTeacher(ctx.visHidden, mySeq);
    } else if (typeof window.__SUPABASE_RPC === "function") {
      window.__SUPABASE_RPC("dash_get_score_visibility", {
        p_subject: ctx.room.subject,
        p_room: String(ctx.room.room)
      }).then(function (res) {
        applyRemoteForTeacher((res && res.hidden) || [], mySeq);
      }).catch(function () {});
    }
  }

  function refresh() {
    if (!ctx || !cfg) return;
    var headRow = ctx.head && ctx.head.querySelector("tr");
    if (headRow) {
      PARTS.forEach(function (p) {
        var t = headRow.querySelector('[data-es-title="' + p.key + '"]');
        if (t) t.textContent = titleOf(p, cfg);
      });
    }
    pills.forEach(function (x) {
      if (!x.student) return;
      var v = computeTeacher(x.student, x.part.key);
      x.el.textContent = String(v);
      var over = cfg[x.part.key].points && v > cfg[x.part.key].points;
      x.el.style.outline = over ? "2px solid #dc2626" : "";
      x.el.title = over ? "เกินคะแนนเต็มที่ตั้งไว้" : "";
    });
  }

  // แสดงการ์ดคะแนน "รวมกลางภาค" และ "รวมปลายภาค" ในหน้านักเรียน (#exam-grid)
  function renderStudent(opts) {
    if (!opts || !opts.examGrid || !opts.examSection) return;
    injectStyles();

    Array.prototype.forEach.call(
      opts.examGrid.querySelectorAll("[data-es-student]"),
      function (n) { n.remove(); }
    );

    var remote = parseRemote(opts.visHidden);
    var sCfg = unpack(remote.data || (opts.room ? loadLocal(opts.room) : null));
    if (!sCfg) return;

    var scoreMap = {};
    (opts.rawExams || []).forEach(function (e) {
      if (!e || !e.name) return;
      var s = trimStr(e.score);
      if (/^-?\d+(\.\d+)?$/.test(s)) {
        scoreMap[trimStr(e.name)] = Number(s);
      }
    });

    // แทรกไว้ก่อนการ์ด "รวมคะแนน"
    var beforeNode = null;
    Array.prototype.forEach.call(opts.examGrid.children, function (card) {
      if (beforeNode) return;
      var titleEl = card.querySelector("p");
      if (titleEl && /^รวมคะแนน$/i.test(trimStr(titleEl.textContent))) {
        beforeNode = card;
      }
    });

    var added = 0;
    PARTS.forEach(function (p) {
      var partCfg = sCfg[p.key];
      if (!partCfg || !partCfg.visible || !partCfg.titles || !partCfg.titles.length) return;

      var sum = 0;
      partCfg.titles.forEach(function (title) {
        if (Object.prototype.hasOwnProperty.call(scoreMap, title)) {
          sum += scoreMap[title];
        }
      });
      sum = Math.round(sum * 100) / 100;

      var card = document.createElement("div");
      card.dataset.esStudent = p.key;
      card.className = "rounded-xl p-4 shadow-sm";
      card.style.cssText =
        "border-left:4px solid " + p.barColor + ";background:" + p.cardBg + ";border-top:1px solid " + p.cardBorder + ";border-right:1px solid " + p.cardBorder + ";border-bottom:1px solid " + p.cardBorder;

      var titleP = el("p", "รวม" + p.label, "font-weight:600;font-size:.875rem;color:" + p.fg + ";margin:0");
      var valText = partCfg.points ? (sum + " / " + partCfg.points) : String(sum);
      var scoreP = el("p", valText, "font-size:1.25rem;font-weight:700;color:" + p.fg + ";margin:.45rem 0 0");
      card.append(titleP, scoreP);

      if (partCfg.points) {
        var pct = Math.max(0, Math.min(100, (sum / partCfg.points) * 100));
        var barWrap = el("div");
        barWrap.className = "es-student-bar";
        var bar = el("span", null, "width:" + pct + "%;background:" + p.barColor);
        barWrap.appendChild(bar);
        card.appendChild(barWrap);
        card.appendChild(el("p", "คะแนนเต็ม " + partCfg.points + " คะแนน", "font-size:.75rem;color:#6b7280;margin:.35rem 0 0"));
      }

      opts.examGrid.insertBefore(card, beforeNode);
      added++;
    });

    if (added > 0) {
      opts.examSection.classList.remove("hidden");
    }
  }

  // ดักเหตุการณ์จาก script.js เมื่อนักเรียนค้นหาคะแนนเสร็จ เพื่อแสดงกลางภาค/ปลายภาคอัตโนมัติ
  var studentSeq = 0;
  var studentObserver = null;

  window.addEventListener("student-loaded", function (event) {
    var detail = event && event.detail;
    if (!detail || !detail.data) return;

    var seq = ++studentSeq;
    if (studentObserver) {
      studentObserver.disconnect();
      studentObserver = null;
    }

    var roomObj = { subject: detail.subject, room: String(detail.room) };
    var rawExams = detail.data.exams || detail.data.scores || [];
    var visHidden = [];
    var visDone = false;

    function tryRender() {
      if (seq !== studentSeq || !visDone) return;
      var results = document.getElementById("results");
      var examGrid = document.getElementById("exam-grid");
      var examSection = document.getElementById("exam-section");
      if (!results || !examGrid || !examSection) return;
      if (results.classList.contains("hidden")) return;

      if (studentObserver) {
        studentObserver.disconnect();
        studentObserver = null;
      }
      renderStudent({
        examSection: examSection,
        examGrid: examGrid,
        rawExams: rawExams,
        room: roomObj,
        visHidden: visHidden
      });
    }

    var resultsEl = document.getElementById("results");
    if (resultsEl && resultsEl.classList.contains("hidden") && window.MutationObserver) {
      studentObserver = new MutationObserver(function () {
        if (!resultsEl.classList.contains("hidden")) {
          setTimeout(tryRender, 0);
        }
      });
      studentObserver.observe(resultsEl, { attributes: true, attributeFilter: ["class"] });
    }

    var fetchVis = typeof window.__SUPABASE_RPC === "function"
      ? window.__SUPABASE_RPC("dash_get_score_visibility", {
          p_subject: roomObj.subject,
          p_room: roomObj.room
        }).then(function (res) {
          return (res && Array.isArray(res.hidden)) ? res.hidden : [];
        }).catch(function () { return []; })
      : Promise.resolve([]);

    fetchVis.then(function (hidden) {
      if (seq !== studentSeq) return;
      visHidden = hidden;
      visDone = true;
      setTimeout(tryRender, 0);
    });
  });

  // ล้างแผงเมื่อครูออกจากระบบหรือกลับหน้าแรก
  window.addEventListener("click", function (event) {
    if (event.target && event.target.closest && event.target.closest("#teacher-dashboard-logout, #home-button")) {
      var panel = document.getElementById("teacher-exam-split-panel");
      if (panel) panel.remove();
      ctx = null;
    }
  }, true);

  window.ExamSplit = {
    attach: attach,
    refresh: refresh,
    renderStudent: renderStudent
  };
})();
