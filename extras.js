// ส่วนเสริมฝั่งครู: แถบแจ้งเตือน, ตัวเลขแดงบนเมนู, แถบอัตราการส่งงาน, หน้ากำลังโหลด/ไม่มีข้อมูล
(function () {
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const shown = (el) => !!el && el.getClientRects().length > 0;
  const loggedIn = () => !!sessionStorage.getItem("teacherToken") && shown($("teacher-dashboard"));
  const atHome = () => {
    const d = $("teacher-dashboard");
    return (d.dataset.page || "home") === "home" && !d.dataset.focus && !d.hasAttribute("data-lesson");
  };

  // ---------- ข้อมูลที่ต้องแจ้งครู ----------
  const requestCount = () => {
    const el = $("teacher-requests-count");
    return el && !el.classList.contains("hidden") ? Number(el.textContent) || 0 : 0;
  };

  let asked = false;
  function alerts() {
    const list = [];
    const n = requestCount();
    if (n) list.push({ key: "req", tone: "is-red", text: "มีคำขอตรวจสอบ " + n + " รายการ", go: openRequests });

    const rooms = window.__analytics && window.__analytics.data;
    if (!rooms) {
      if (!asked && window.__refreshAnalytics) { asked = true; window.__refreshAnalytics(); }
      return list;
    }
    rooms
      .map((r) => ({ r, count: (r.students || []).filter((s) => s.pending > 0).length }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .forEach((x) => {
        const name = (x.r.subjectLabel || "") + " ห้อง " + (x.r.roomLabel || x.r.room);
        list.push({ key: name + x.count, tone: "is-amber", text: name + " มีนักเรียนค้างส่งงาน " + x.count + " คน", go: () => openRoom(x.r) });
      });
    return list;
  }

  const menuItem = (pattern) =>
    Array.from(document.querySelectorAll("#teacher-sidebar .ts-item")).find((b) => pattern.test(b.textContent));

  function openRequests() {
    const nav = Array.from(document.querySelectorAll("#teacher-dashboard button"))
      .find((b) => shown(b) && b.textContent.trim() === "ไปตรวจสอบ") || menuItem(/คำขอ|ตรวจสอบ/);
    if (nav) nav.click();
    else if ($("teacher-requests-card")) $("teacher-requests-card").scrollIntoView({ behavior: "smooth" });
  }

  function openRoom(room) {
    const button = Array.from(document.querySelectorAll(".teacher-room-button"))
      .find((b) => b.dataset.subject === String(room.subject) && b.dataset.room === String(room.room));
    // ใช้แถวบนหน้าหลักก่อน (ทางเดียวกับที่ครูกดเอง)
    const label = (room.subjectLabel || "") + " ห้อง " + (room.roomLabel || room.room);
    const plain = (value) => value.replace(/ม\.|\s/g, "");
    const row = Array.from(document.querySelectorAll(".tx-row")).find((el) =>
      plain(el.firstElementChild ? el.firstElementChild.textContent : "") === plain(label));
    const chosen = () => {
      const now = window.teacherSelectedRoom;
      return !!now && String(now.subject) === String(room.subject) && String(now.room) === String(room.room);
    };
    if (row) row.click();
    setTimeout(() => {
      if (!chosen() && button) button.click();
      setTimeout(() => { const jobs = $("teacher-open-jobs"); if (chosen() && jobs) jobs.click(); }, 150);
    }, 150);
  }

  // ---------- แถบแจ้งเตือน ----------
  const banner = make("div");
  banner.id = "tx-banner";
  const main = make("button", "tx-banner-main");
  main.type = "button";
  const dot = make("span", "tx-banner-dot");
  const msg = make("span", "tx-banner-text");
  msg.setAttribute("aria-live", "polite");
  main.append(dot, msg, make("span", "tx-banner-go", "ดู ›"));
  const next = make("button", "tx-banner-next");
  next.type = "button";
  next.setAttribute("aria-label", "ข้อความถัดไป");
  banner.append(main, next);

  let items = [], index = 0, current = null, turnedAt = Date.now();
  function paint() {
    current = items[index % items.length];
    banner.className = current.tone;
    msg.textContent = current.text;
    next.textContent = (index % items.length + 1) + "/" + items.length + " ›";
    next.hidden = items.length < 2;
  }
  const turn = () => { index = (index + 1) % items.length; turnedAt = Date.now(); paint(); };
  main.addEventListener("click", () => current && current.go());
  next.addEventListener("click", turn);

  // จุดยึดคือเนื้อหาหน้าหลักที่มองเห็นจริง ถ้าหาไม่เจอจะไม่แสดง (กันแถบไปบังเมนูหรือทั้งหน้า)
  function homeAnchor() {
    const dash = $("teacher-dashboard");
    const all = Array.from(dash.querySelectorAll("button, h1, h2, h3, h4, p, div, span"));
    let el = all.find((n) => n !== banner && shown(n) && n.tagName === "BUTTON" && n.textContent.trim().indexOf("เปิดห้องที่สอนล่าสุด") === 0) ||
      all.find((n) => !n.children.length && shown(n) && n.textContent.trim() === "อัตราการส่งงานแต่ละห้อง");
    if (!el) return null;
    // ไต่ขึ้นจนได้ชิ้นที่เรียงต่อกันในแนวตั้ง จะได้แทรกเป็นแถวของตัวเอง
    if (el.tagName !== "BUTTON") el = el.parentElement;
    while (el.parentElement && el.parentElement !== dash) {
      const style = getComputedStyle(el.parentElement);
      const row = (style.display.indexOf("flex") >= 0 && style.flexDirection.indexOf("row") === 0) ||
        (style.display.indexOf("grid") >= 0 && style.gridTemplateColumns.split(" ").length > 1);
      if (!row) break;
      el = el.parentElement;
    }
    return el.parentElement ? el : null;
  }

  function updateBanner() {
    const list = atHome() ? alerts() : [];
    const anchor = list.length ? homeAnchor() : null;
    if (!anchor) { banner.remove(); items = []; return; }
    const changed = list.map((i) => i.key).join("|") !== items.map((i) => i.key).join("|");
    items = list;
    if (changed) { index = 0; turnedAt = Date.now(); }
    if (!banner.isConnected || banner.nextElementSibling !== anchor) {
      anchor.before(banner);
      paint();
    } else if (changed) paint();
    // หยุดสลับขณะชี้หรือโฟกัสอยู่ จะได้อ่านทัน
    else if (items.length > 1 && Date.now() - turnedAt > 4500 && !banner.matches(":hover, :focus-within")) turn();
  }

  // ---------- ตัวเลขแดงบนเมนู ----------
  function updateBadge() {
    const item = menuItem(/คำขอ|ตรวจสอบ/);
    if (!item) return;
    const n = requestCount();
    let badge = item.querySelector(".tx-badge");
    if (!n) { if (badge) badge.remove(); return; }
    if (!badge) badge = item.appendChild(make("span", "tx-badge"));
    const text = n > 99 ? "99+" : String(n);
    if (badge.textContent !== text) badge.textContent = text;
  }

  // ---------- แถบอัตราการส่งงานแต่ละห้อง ----------
  function updateBars() {
    const dash = $("teacher-dashboard");
    const title = Array.from(dash.querySelectorAll("h1,h2,h3,h4,p,div,span"))
      .find((el) => !el.children.length && el.textContent.trim() === "อัตราการส่งงานแต่ละห้อง");
    if (!title) return;
    let card = title.parentElement;
    while (card && card !== dash && !/\d%/.test(card.textContent)) card = card.parentElement;
    if (!card || card === dash) return;
    card.querySelectorAll("*").forEach((leaf) => {
      if (leaf.children.length) return;
      const found = /^(\d+(?:\.\d+)?)%$/.exec(leaf.textContent.trim());
      if (!found) return;
      let row = leaf.parentElement;
      while (row !== card && row.textContent.indexOf("ห้อง") < 0) row = row.parentElement;
      if (row === card) return;
      const value = Math.min(100, Number(found[1]));
      let bar = row.querySelector(".tx-bar");
      if (!bar) {
        row.classList.add("tx-row");
        bar = row.appendChild(make("span", "tx-bar"));
        bar.appendChild(make("i"));
        bar.setAttribute("aria-hidden", "true");
      }
      const tone = value >= 90 ? "is-good" : value >= 70 ? "is-mid" : "is-low";
      if (bar.dataset.value !== String(value)) {
        bar.dataset.value = value;
        bar.className = "tx-bar " + tone;
        bar.firstChild.style.width = value + "%";
      }
    });
  }

  // ---------- กำลังโหลด / ยังไม่มีข้อมูล ----------
  function markStates() {
    $("teacher-dashboard").querySelectorAll("p, div, td").forEach((el) => {
      const text = el.children.length ? "" : el.textContent.trim();
      el.classList.toggle("tx-loading", /^กำลังโหลด/.test(text));
      el.classList.toggle("tx-empty", text.length < 80 && /^(ยังไม่มี|ไม่มี(ข้อมูล|รายการ|คำขอ|ข้อสอบ|งาน))/.test(text));
    });
  }

  setInterval(function () {
    if (!loggedIn()) { banner.remove(); items = []; asked = false; return; }
    updateBanner();
    updateBadge();
    updateBars();
    markStates();
  }, 700);
})();
