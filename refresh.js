// ปุ่ม "อัปเดตข้อมูล" ของครู: ดึงข้อมูลล่าสุดของหน้าที่เปิดอยู่ โดยไม่ออกจากหน้านั้น
(function () {
  const $ = (id) => document.getElementById(id);
  const shown = (el) => !!el && el.getClientRects().length > 0;
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>';

  const button = document.createElement("button");
  button.type = "button";
  button.id = "teacher-refresh";
  button.hidden = true;
  button.setAttribute("aria-live", "polite");
  button.innerHTML = ICON + '<span class="trf-words"><span></span><small></small></span>';
  document.body.appendChild(button);
  const text = button.querySelector(".trf-words > span");
  const age = button.querySelector("small");
  // เวลาที่ดึงข้อมูลล่าสุดของแต่ละหน้า
  const loadedAt = {};
  let lastKey = "";
  const pageKey = () => {
    const dash = $("teacher-dashboard");
    const page = dash.dataset.page || "home";
    const room = window.teacherSelectedRoom || {};
    const detail = $("teacher-room-detail");
    return page === "room" ? [page, room.subject, room.room, detail && detail.dataset.view].join("|") : page;
  };
  function showAge() {
    const key = pageKey();
    // หน้าในห้องเรียนโหลดใหม่ทุกครั้งที่เปิด หน้าอื่นนับจากครั้งแรกที่โหลด
    if (!loadedAt[key] || (key !== lastKey && key.indexOf("room|") === 0)) loadedAt[key] = Date.now();
    lastKey = key;
    const minutes = Math.floor((Date.now() - loadedAt[key]) / 60000);
    const value = minutes < 1 ? "ล่าสุดเมื่อสักครู่" : minutes < 60 ? "ล่าสุด " + minutes + " นาทีที่แล้ว" : "ล่าสุด " + Math.floor(minutes / 60) + " ชม. ที่แล้ว";
    if (age.textContent !== value) age.textContent = value;
  }
  const IDLE = "อัปเดตข้อมูล";
  text.textContent = IDLE;
  let busy = false, resetTimer = 0;

  // หน้าที่เป็นการพิมพ์/สร้างเอกสาร ไม่มีข้อมูลนักเรียนให้อัปเดต จึงซ่อนปุ่ม
  function available() {
    const dash = $("teacher-dashboard");
    if (!sessionStorage.getItem("teacherToken") || !shown(dash)) return false;
    // หน้าสร้างบทเรียน: อัปเดตเฉพาะรายการประกาศ ไม่แตะงานที่กำลังพิมพ์
    if (shown($("teacher-lesson-page"))) return !!activeList();
    if (dash.dataset.page === "exam") {
      const state = window.__examState;
      return !!state && (state.view === "list" || state.view === "monitor");
    }
    return true;
  }

  function activeList() {
    return Array.from(document.querySelectorAll("#teacher-lesson-page .ps-active")).find(shown);
  }

  // ปุ่มรีเฟรชเดิมทุกจุด (รวมที่ไฟล์อื่นสร้างขึ้นทีหลัง) ซ่อนไว้ เหลือปุ่ม "อัปเดตข้อมูล" ปุ่มเดียว
  const OLD = /^(รีเฟรช|รีเฟรชข้อมูล)$/;
  function hideOld() {
    document.querySelectorAll("button, a, [role=button]").forEach((el) => {
      if (el !== button && OLD.test(el.textContent.trim()) && el.style.display !== "none") {
        el.style.setProperty("display", "none", "important");
      }
    });
  }
  new MutationObserver(hideOld).observe(document.body, { childList: true, subtree: true, characterData: true });
  hideOld();

  // ย้ายปุ่มขึ้นไปอยู่บนแถบด้านบน ข้างปุ่ม "ย้อนกลับ" จะได้ไม่ลอยทับเนื้อหา
  function dock() {
    const dash = $("teacher-dashboard");
    const bar = dash && dash.querySelector(".ts-topbar");
    if (bar && button.parentNode !== bar) bar.insertBefore(button, bar.querySelector("#teacher-back"));
  }

  function sync() {
    dock();
    const ok = available();
    if (button.hidden === ok) button.hidden = !ok;
    if (ok) showAge();
  }
  setInterval(sync, 500);

  // รอให้สิ่งที่กำลังบันทึกเสร็จก่อน ไม่ให้ข้อมูลเก่ามาทับ
  async function waitForSaving() {
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 200));
      if (!document.querySelector("#teacher-dashboard .teacher-saving")) return true;
    }
    return false;
  }

  // กดปุ่มรีเฟรชที่มีอยู่แล้วในการ์ดนั้น
  function press(cardId, label) {
    const card = $(cardId);
    if (!shown(card)) return;
    const found = Array.from(card.querySelectorAll("button")).find((b) => b.textContent.trim() === label);
    if (found && !found.disabled) found.click();
  }

  function jobs() {
    const dash = $("teacher-dashboard");
    const page = dash.dataset.page || "home";
    const list = [];
    const add = (fn) => { if (fn) list.push(fn()); };

    if (shown($("teacher-lesson-page"))) {
      const box = activeList();
      add(box && box.reload);
      return list;
    }
    if (page === "exam") {
      add(window.__examRefresh);
      return list;
    }
    add(window.__refreshOverview);
    if (page === "room") {
      const detail = $("teacher-room-detail");
      if (window.__refreshRoomView) list.push(window.__refreshRoomView(detail && detail.dataset.view));
      return list;
    }
    if (shown($("teacher-analytics-card"))) add(window.__refreshAnalytics);
    if (shown($("teacher-viewlog-card"))) add(window.__refreshViewlog);
    press("teacher-today-card", "รีเฟรช");
    press("teacher-requests-card", "รีเฟรช");
    return list;
  }

  // ข้อความที่พิมพ์ค้างไว้ (ยังไม่ส่ง) ต้องอยู่เหมือนเดิมหลังอัปเดต
  function keepTyped() {
    const kept = ["teacher-announcement-all", "teacher-popup-all", "teacher-popup-title"]
      .map($).filter((el) => shown(el) && el.value !== "").map((el) => [el, el.value]);
    return () => kept.forEach(([el, value]) => { el.value = value; });
  }

  function finish(cls, message) {
    button.classList.remove("is-busy");
    button.classList.add(cls);
    text.textContent = message;
    button.disabled = false;
    busy = false;
    resetTimer = setTimeout(() => { button.classList.remove("is-ok", "is-bad"); text.textContent = IDLE; }, 4000);
  }

  button.addEventListener("click", async function () {
    if (busy) return;
    busy = true;
    clearTimeout(resetTimer);
    button.disabled = true;
    button.classList.remove("is-ok", "is-bad");
    button.classList.add("is-busy");
    text.textContent = "กำลังอัปเดต...";

    if (!(await waitForSaving())) return finish("is-bad", "ยังบันทึกไม่เสร็จ ลองอีกครั้ง");

    const dash = $("teacher-dashboard");
    const restoreTyped = keepTyped();
    const x = window.scrollX, y = window.scrollY;
    const boxes = Array.from(dash.querySelectorAll("*"))
      .filter((el) => el.scrollLeft || el.scrollTop).map((el) => [el, el.scrollLeft, el.scrollTop]);
    dash.style.minHeight = dash.offsetHeight + "px";   // กันหน้ากระโดดขณะวาดตารางใหม่
    const errorsBefore = window.__rpcErrors || 0;
    let failed = false;
    try {
      await Promise.all(jobs());
    } catch (error) {
      console.error(error);
      failed = true;
    }
    restoreTyped();
    window.scrollTo(x, y);
    boxes.forEach(([el, left, top]) => { el.scrollLeft = left; el.scrollTop = top; });
    dash.style.minHeight = "";

    if (failed || (window.__rpcErrors || 0) > errorsBefore) return finish("is-bad", "อัปเดตไม่สำเร็จ ลองอีกครั้ง");
    const time = new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
    loadedAt[pageKey()] = Date.now();
    showAge();
    finish("is-ok", "อัปเดตแล้ว " + time + " น.");
  });
})();
