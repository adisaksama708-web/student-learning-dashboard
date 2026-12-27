// ปุ่ม "ย้อนกลับ" ปุ่มเดียวของหน้าครู อยู่มุมขวาบน กดครั้งละหนึ่งหน้า
(function () {
  const $ = (id) => document.getElementById(id);
  const TEXT = /^(←\s*)?กลับ(หน้าหลัก|รายการ|คลังข้อสอบ|ไปเมนู|ไปเลือกวิชา)?$|^←\s*ยกเลิก$/;

  const style = document.createElement("style");
  style.textContent =
    ".tx-backsrc{display:none!important}" +
    "#teacher-back{flex:none;display:inline-flex;align-items:center;gap:.35rem;margin:0 0 0 auto;width:auto;min-height:40px;padding:.35rem 1.1rem;border:1.5px solid #a78bfa;border-radius:999px;background:rgba(255,255,255,.14);color:#fff!important;-webkit-text-fill-color:#fff;font:500 .95rem 'AppFont',sans-serif;white-space:nowrap;cursor:pointer}" +
    "#teacher-back:hover{background:rgba(255,255,255,.26)}#teacher-back:disabled{opacity:.4;cursor:default}" +
    "@media(max-width:1023px){.ts-top-logout~#teacher-back{margin-left:0}}" +
    "@media(max-width:640px){#teacher-back{min-height:34px;padding:.2rem .7rem;font-size:.8rem}}";
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.type = "button";
  button.id = "teacher-back";
  button.textContent = "← ย้อนกลับ";

  // ปุ่มกลับเดิม "ใช้ได้อยู่" เมื่อกล่องที่ครอบมันยังแสดงอยู่ (ตัวมันเองถูกซ่อนไว้แล้ว)
  function alive(el) {
    if (!el || el.disabled || el.hidden || el.classList.contains("hidden")) return false;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).display === "none") return false;
    }
    return true;
  }

  function sources() {
    const found = [];
    [$("teacher-dashboard"), $("teacher-exam-panel")].forEach((root) => {
      if (!root) return;
      root.querySelectorAll("button, a").forEach((el) => {
        if (el !== button && !found.includes(el) && TEXT.test(el.textContent.trim())) found.push(el);
      });
    });
    return found;
  }

  // ปุ่มของชั้นที่ลึกที่สุดในหน้าปัจจุบัน (ไม่รวม "กลับหน้าหลัก" ซึ่งใช้เป็นทางสุดท้าย)
  function deeper(list) {
    const order = ["#teacher-messages-back", "#teacher-jobs-back", "#teacher-scores-back", "#teacher-room-back", ".analytics-back"];
    const rank = (el) => { const i = order.findIndex((s) => el.matches(s)); return i < 0 ? order.length : i; };
    return list.filter((el) => !el.matches(".ps-home") && !/กลับหน้าหลัก/.test(el.textContent) && alive(el))
      .sort((a, b) => rank(a) - rank(b))[0];
  }

  // ประวัติหน้าที่เคยเปิด: หมวดในเมนูซ้าย + ห้องที่เปิดอยู่
  const trail = [];
  const items = () => Array.from(document.querySelectorAll("#teacher-sidebar .ts-item"));
  const homeItem = () => items().findIndex((b) => b.dataset.sec === "home");
  function here() {
    const i = items().findIndex((b) => b.getAttribute("aria-current") === "page");
    if (i < 0) return null;
    const dash = $("teacher-dashboard");
    const r = dash.dataset.page === "room" ? window.teacherSelectedRoom : null;
    return { i: i, subject: r ? String(r.subject) : "", room: r ? String(r.room) : "" };
  }
  const same = (a, b) => !!a && !!b && a.i === b.i && a.subject === b.subject && a.room === b.room;
  function track() {
    const now = here();
    if (now && !same(trail[trail.length - 1], now)) { trail.push(now); if (trail.length > 30) trail.shift(); }
  }

  // เปิดหน้าตามที่จดไว้ (ถ้าเป็นห้อง ให้เข้าห้องนั้นอีกครั้ง)
  function show(page) {
    const item = items()[page.i];
    if (item) item.click();
    if (!page.room) return;
    const roomButton = Array.from(document.querySelectorAll(".teacher-room-button"))
      .find((b) => b.dataset.subject === page.subject && b.dataset.room === page.room);
    if (roomButton) roomButton.click();
  }

  function canGoBack(list) {
    const now = here();
    return !!deeper(list) || trail.length > 1 || (!!now && now.i !== homeItem()) || list.some((el) => alive(el));
  }

  function sync() {
    const dash = $("teacher-dashboard");
    if (!dash) return;
    const bar = dash.querySelector(".ts-topbar");
    if (!bar) return;                       // ยังไม่มีแถบบน: คงปุ่มเดิมไว้ก่อน
    if (button.parentNode !== bar) bar.appendChild(button);
    if (!sessionStorage.getItem("teacherToken")) { trail.length = 0; return; }
    const list = sources();
    list.forEach((el) => { if (!el.classList.contains("tx-backsrc")) el.classList.add("tx-backsrc"); });
    track();
    const off = !canGoBack(list);
    if (button.disabled !== off) button.disabled = off;
  }

  button.addEventListener("click", function () {
    sync();
    const list = sources();
    const inner = deeper(list);
    if (inner) {
      // หน้าแก้ไขข้อสอบ: ถามก่อนทิ้งสิ่งที่พิมพ์ไว้
      const editing = document.querySelector("#teacher-exam-panel .tex-foot");
      if (editing && alive(editing) && !confirm("ออกจากหน้าแก้ไขข้อสอบ? สิ่งที่ยังไม่บันทึกจะหายไป")) return;
      const leavingRoom = inner.matches("#teacher-room-back");
      inner.click();
      // ออกจากห้อง: กลับไปหน้าที่เปิดอยู่ก่อนเข้าห้อง (เช่น หน้าแรก)
      if (leavingRoom && trail.length > 1) { trail.pop(); show(trail[trail.length - 1]); }
    } else if (trail.length > 1) {
      trail.pop();
      show(trail[trail.length - 1]);
    } else {
      const home = list.find((el) => alive(el));
      if (home) home.click(); else if (items()[homeItem()]) items()[homeItem()].click();
    }
    window.scrollTo(0, 0);
    setTimeout(sync, 150);
  });

  window.addEventListener("teacherLoginSuccess", () => { trail.length = 0; });
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; sync(); }, 120);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-current", "data-page", "data-focus", "data-lesson"] });
  setInterval(sync, 700);
})();
