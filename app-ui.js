/* กล่องโต้ตอบและเมนูเลือกที่แต่งให้เข้ากับระบบ แทนกล่องมาตรฐานของเบราว์เซอร์
   - AppUI.prompt / AppUI.confirm / AppUI.alert / AppUI.modal
   - window.alert ถูกแทนด้วยกล่องของระบบ (ไม่หยุดรอ)
   - เมนู <select> ทุกอันเปิดเป็นรายการแบบของระบบ (ค่าและ event change ทำงานเหมือนเดิม) */
(function () {
  "use strict";
  if (window.AppUI) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var openCount = 0;
  function lockScroll(on) {
    openCount += on ? 1 : -1;
    document.body.classList.toggle("au-lock", openCount > 0);
  }

  // ---------- กล่องทั่วไป ----------
  // opts: { title, sub, body(Node), actions:[{label, primary, danger, keepOpen, onClick(api)}], onCancel, wide }
  function modal(opts) {
    var layer = el("div", "au-overlay");
    var box = el("div", "au-dialog" + (opts.wide ? " au-wide" : ""));
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    if (opts.title) {
      box.appendChild(el("h3", "au-title", opts.title));
      box.setAttribute("aria-label", opts.title);
    }
    if (opts.sub) box.appendChild(el("p", "au-sub", opts.sub));
    var body = el("div", "au-body");
    if (opts.body) body.appendChild(opts.body);
    box.appendChild(body);
    var msg = el("p", "au-msg");
    msg.setAttribute("aria-live", "polite");
    box.appendChild(msg);
    var bar = el("div", "au-actions");
    box.appendChild(bar);
    layer.appendChild(box);

    var closed = false;
    var prevFocus = document.activeElement;
    var api = {
      el: box, body: body,
      setMessage: function (t, bad) { msg.textContent = t || ""; msg.classList.toggle("is-bad", !!bad); },
      setBusy: function (on) {
        Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { b.disabled = !!on; });
        box.classList.toggle("is-busy", !!on);
      },
      close: function () {
        if (closed) return;
        closed = true;
        document.removeEventListener("keydown", onKey, true);
        layer.classList.add("is-out");
        setTimeout(function () { layer.remove(); }, 120);
        lockScroll(false);
        try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) {}
      }
    };
    function cancel() { api.close(); if (opts.onCancel) opts.onCancel(); }
    (opts.actions || []).forEach(function (a) {
      var b = el("button", "au-btn" + (a.primary ? " is-primary" : "") + (a.danger ? " is-danger" : ""), a.label);
      b.type = "button";
      b.addEventListener("click", function () {
        if (a.cancel) { cancel(); return; }
        var r = a.onClick ? a.onClick(api) : null;
        if (!a.keepOpen && r !== false) api.close();
      });
      bar.appendChild(b);
    });
    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); cancel(); return; }
      if (e.key === "Tab") {
        var f = box.querySelectorAll("button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])");
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey, true);
    layer.addEventListener("mousedown", function (e) { if (e.target === layer && opts.dismissOnOutside !== false) cancel(); });
    document.body.appendChild(layer);
    lockScroll(true);
    requestAnimationFrame(function () {
      layer.classList.add("is-in");
      var f = opts.focus ? box.querySelector(opts.focus) : box.querySelector("input:not([type=checkbox]),textarea");
      if (!f) f = bar.querySelector(".is-primary") || bar.querySelector("button");
      if (f) { try { f.focus(); if (f.select) f.select(); } catch (e) {} }
    });
    return api;
  }

  function prompt(o) {
    o = typeof o === "string" ? { title: o } : (o || {});
    return new Promise(function (resolve) {
      var wrap = el("div");
      if (o.label) wrap.appendChild(el("label", "au-label", o.label));
      var input = el(o.multiline ? "textarea" : "input", "au-input");
      if (!o.multiline) input.type = "text";
      else input.rows = 3;
      input.value = o.value || "";
      if (o.placeholder) input.placeholder = o.placeholder;
      wrap.appendChild(input);
      var api;
      function submit() {
        var v = input.value;
        if (o.required !== false && !v.trim()) { api.setMessage(o.requiredText || "กรุณากรอกข้อมูล", true); input.focus(); return; }
        api.close();
        resolve(v);
      }
      api = modal({
        title: o.title, sub: o.sub, body: wrap,
        onCancel: function () { resolve(null); },
        actions: [
          { label: "ยกเลิก", cancel: true },
          { label: o.okText || "ตกลง", primary: true, keepOpen: true, onClick: submit }
        ]
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !(o.multiline && e.shiftKey)) { if (!o.multiline || e.ctrlKey || e.metaKey) { e.preventDefault(); submit(); } }
      });
    });
  }

  function confirm(o) {
    o = typeof o === "string" ? { title: o } : (o || {});
    return new Promise(function (resolve) {
      var body = el("div");
      if (o.message) String(o.message).split("\n").forEach(function (ln) { body.appendChild(el("p", "au-text", ln || "\u00a0")); });
      modal({
        title: o.title, body: body,
        onCancel: function () { resolve(false); },
        actions: [
          { label: o.cancelText || "ยกเลิก", cancel: true },
          { label: o.okText || "ตกลง", primary: !o.danger, danger: !!o.danger, onClick: function () { resolve(true); } }
        ]
      });
    });
  }

  var alertQueue = Promise.resolve();
  function alertBox(message, title) {
    var text = String(message == null ? "" : message);
    alertQueue = alertQueue.then(function () {
      return new Promise(function (resolve) {
        var body = el("div");
        text.split("\n").forEach(function (line) { body.appendChild(el("p", "au-text", line || "\u00a0")); });
        modal({
          title: title || "", body: body,
          onCancel: resolve,
          actions: [{ label: "ตกลง", primary: true, onClick: function () { resolve(); } }]
        });
      });
    });
    return alertQueue;
  }
  window.alert = function (m) { alertBox(m); };

  // ---------- เมนูเลือกของระบบ (แทนรายการของเบราว์เซอร์) ----------
  var pop = null;
  function closePop() {
    if (!pop) return;
    var p = pop; pop = null;
    document.removeEventListener("pointerdown", p.onOutside, true);
    document.removeEventListener("keydown", p.onKey, true);
    window.removeEventListener("resize", p.close);
    window.removeEventListener("scroll", p.onScroll, true);
    p.list.remove();
    p.sel.classList.remove("au-open");
    p.sel.setAttribute("aria-expanded", "false");
  }

  function openSelect(sel) {
    if (sel.disabled) return;
    if (pop && pop.sel === sel) { closePop(); return; }
    closePop();
    var items = [];
    var list = el("div", "au-list");
    list.setAttribute("role", "listbox");
    function addItem(opt) {
      var b = el("button", "au-item");
      b.type = "button";
      b.setAttribute("role", "option");
      var label = el("span", "au-item-label", opt.textContent);
      var mark = el("span", "au-item-mark", opt.selected ? "\u2713" : "");
      b.append(label, mark);
      if (opt.disabled) b.disabled = true;
      if (opt.selected) b.classList.add("is-selected");
      b.addEventListener("click", function () {
        sel.value = opt.value;
        closePop();
        sel.dispatchEvent(new Event("input", { bubbles: true }));
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        try { sel.focus({ preventScroll: true }); } catch (e) {}
      });
      list.appendChild(b);
      items.push(b);
    }
    Array.prototype.forEach.call(sel.children, function (c) {
      if (c.tagName === "OPTGROUP") {
        list.appendChild(el("div", "au-group", c.label));
        Array.prototype.forEach.call(c.children, addItem);
      } else if (c.tagName === "OPTION") addItem(c);
    });
    if (!items.length) return;
    document.body.appendChild(list);

    var r = sel.getBoundingClientRect();
    var vh = window.innerHeight;
    var below = vh - r.bottom - 12;
    var above = r.top - 12;
    var openUp = below < 180 && above > below;
    var maxH = Math.max(140, Math.min(320, openUp ? above : below));
    list.style.minWidth = r.width + "px";
    list.style.maxWidth = Math.min(window.innerWidth - 16, Math.max(r.width, 360)) + "px";
    list.style.maxHeight = maxH + "px";
    var left = Math.min(Math.max(8, r.left), window.innerWidth - Math.max(r.width, list.offsetWidth) - 8);
    list.style.left = left + "px";
    if (openUp) { list.style.bottom = (vh - r.top + 6) + "px"; list.classList.add("is-up"); }
    else list.style.top = (r.bottom + 6) + "px";
    sel.classList.add("au-open");
    sel.setAttribute("aria-expanded", "true");

    var active = Math.max(0, items.findIndex(function (b) { return b.classList.contains("is-selected"); }));
    function mark(i) {
      items.forEach(function (b, k) { b.classList.toggle("is-active", k === i); });
      active = i;
      if (items[i]) items[i].scrollIntoView({ block: "nearest" });
    }
    mark(active);
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePop(); try { sel.focus(); } catch (x) {} }
      else if (e.key === "ArrowDown") { e.preventDefault(); mark(Math.min(items.length - 1, active + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mark(Math.max(0, active - 1)); }
      else if (e.key === "Home") { e.preventDefault(); mark(0); }
      else if (e.key === "End") { e.preventDefault(); mark(items.length - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); if (items[active]) items[active].click(); }
      else if (e.key === "Tab") closePop();
    }
    function onOutside(e) { if (!list.contains(e.target) && e.target !== sel) closePop(); }
    function onScroll(e) { if (!list.contains(e.target)) closePop(); }
    pop = { sel: sel, list: list, onKey: onKey, onOutside: onOutside, onScroll: onScroll, close: closePop };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onOutside, true);
    window.addEventListener("resize", closePop);
    window.addEventListener("scroll", onScroll, true);
  }

  // ใช้รายการของระบบเฉพาะเครื่องที่ใช้เมาส์ (คอมพิวเตอร์) ส่วนมือถือ/แท็บเล็ตใช้ตัวเลือกของเครื่อง
  // เพราะ iOS เปิดตัวเลือกของตัวเองทับเสมอ ปิดไม่ได้
  var finePointer = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;
  function pickable(t) {
    if (!finePointer || !finePointer.matches) return false;
    return t && t.tagName === "SELECT" && !t.multiple && !(t.size > 1) && !t.hasAttribute("data-native");
  }
  document.addEventListener("mousedown", function (e) {
    if (e.button !== 0 || !pickable(e.target)) return;
    e.preventDefault();
    try { e.target.focus({ preventScroll: true }); } catch (x) {}
    openSelect(e.target);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (pop || !pickable(e.target)) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openSelect(e.target);
    }
  }, true);
  // แตะที่ป้ายชื่อ (label) ให้เปิดรายการเหมือนกดที่ช่อง
  document.addEventListener("click", function (e) {
    var l = e.target.closest && e.target.closest("label[for]");
    if (!l) return;
    var t = document.getElementById(l.getAttribute("for"));
    if (pickable(t)) { e.preventDefault(); try { t.focus({ preventScroll: true }); } catch (x) {} openSelect(t); }
  });

  // ถามยืนยันแล้วค่อยทำต่อ (msg ว่าง = ทำต่อทันที) ใช้แทน confirm() ของเบราว์เซอร์
  function askYesAsync(msg) {
    if (!msg) return Promise.resolve(true);
    msg = String(msg);
    var lines = msg.split("\n");
    var danger = /ลบ|ล้าง|ถาวร|ยกเลิก|เขียนทับ|ทับ/.test(lines[0]);
    return confirm({ title: lines[0], message: lines.slice(1).join("\n").trim(), danger: danger,
      okText: danger ? "ยืนยัน" : "ตกลง" });
  }
  window.askYesAsync = askYesAsync;
  window.askYes = function (msg, cb) {
    askYesAsync(msg).then(function (ok) { if (ok) cb(); });
  };

  window.AppUI = { modal: modal, prompt: prompt, confirm: confirm, alert: alertBox, openSelect: openSelect };
})();
