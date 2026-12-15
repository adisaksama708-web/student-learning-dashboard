// student.js — หน้านักเรียน (index.html)
(function () {
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // opts: { title, subtitle, legend:[{bg,fg,text}], headers:[{t, vertical}], rows:[[{t,bg,fg,left}]], landscape, note }
  function buildHtml(opts) {
    const cols = opts.headers.length;
    const fontPt = cols <= 8 ? 10 : cols <= 14 ? 8.5 : cols <= 24 ? 7.5 : 6.5;
    let vHeight = 0;
    opts.headers.forEach(function (h) {
      if (h.vertical) vHeight = Math.max(vHeight, String(h.t).length);
    });
    vHeight = Math.min(70, Math.max(14, vHeight * 1.9 + 4));

    const head = opts.headers.map(function (h) {
      return '<th class="' + (h.vertical ? "v" : "") + '"><span>' + esc(h.t) + "</span></th>";
    }).join("");

    const body = opts.rows.map(function (row) {
      return "<tr>" + row.map(function (c) {
        const style = (c.bg ? "background:" + c.bg + ";" : "") + (c.fg ? "color:" + c.fg + ";" : "");
        return '<td class="' + (c.left ? "l" : "") + '" style="' + style + '">' + esc(c.t) + "</td>";
      }).join("") + "</tr>";
    }).join("");

    const legend = (opts.legend || []).map(function (l) {
      return '<span class="lg"><i style="background:' + l.bg + '"></i>' + esc(l.text) + "</span>";
    }).join("");

    const today = new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });

    return '<!doctype html><html lang="th"><head><meta charset="utf-8"><title>' + esc(opts.title) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Mitr:wght@300;400;500&display=swap" rel="stylesheet">' +
      "<style>" +
      "@page{size:A4 " + (opts.landscape === false ? "portrait" : "landscape") + ";margin:8mm}" +
      "*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
      "body{margin:0;font-family:'Mitr','Sarabun','Noto Sans Thai',Tahoma,sans-serif;font-size:" + fontPt + "pt;color:#111}" +
      "h1{font-size:14pt;margin:0 0 2mm;font-weight:500}.sub{font-size:9pt;color:#444;margin:0 0 2mm}" +
      ".lgs{margin:0 0 3mm}.lg{display:inline-block;margin-right:4mm;font-size:8pt}" +
      ".lg i{display:inline-block;width:3.2mm;height:3.2mm;border:.3pt solid #666;margin-right:1.2mm;vertical-align:-.5mm}" +
      "table{border-collapse:collapse;width:auto;margin:0 auto 0 0}thead{display:table-header-group}tr{break-inside:avoid}" +
      "th:nth-child(1),td:nth-child(1){width:11mm}th:nth-child(2),td:nth-child(2){width:15mm}td.l{min-width:50mm}" +
      "th,td{border:.4pt solid #777;padding:.6mm 1mm;text-align:center;line-height:1.25}" +
      "th{background:#ede9fe;font-weight:500}td.l{text-align:left;white-space:nowrap}" +
      "th.v{padding:1mm .3mm;width:7mm}th.v span{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;height:" + vHeight + "mm;text-align:left}" +
      ".note{margin-top:3mm;font-size:7.5pt;color:#555}.foot{margin-top:2mm;font-size:7.5pt;color:#777}" +
      "</style></head><body>" +
      "<h1>" + esc(opts.title) + "</h1>" +
      '<p class="sub">' + esc(opts.subtitle || "") + " · พิมพ์เมื่อ " + esc(today) + "</p>" +
      '<div class="lgs">' + legend + "</div>" +
      "<table><thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table>" +
      (opts.note ? '<p class="note">' + esc(opts.note) + "</p>" : "") +
      "</body></html>";
  }

  window.__printPdf = function (opts) {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.appendChild(iframe);
    const win = iframe.contentWindow;
    const doc = win.document;
    doc.open();
    doc.write(buildHtml(opts));
    doc.close();

    let printed = false;
    function go() {
      if (printed) return;
      printed = true;
      try {
        win.focus();
        win.print();
      } catch (e) {
        alert("เปิดหน้าต่างพิมพ์ไม่ได้ กรุณาลองใหม่");
      }
      setTimeout(function () { iframe.remove(); }, 120000);
    }
    const fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    fontsReady.then(function () { setTimeout(go, 500); });
    setTimeout(go, 3500);
  };
})();

// กรองงานในหน้านักเรียน: ยังไม่ส่ง / ส่งแล้ว / ทั้งหมด + ค้นหาชื่องาน
let assignmentFilterMode = 'all';
function applyAssignmentFilter() {
  const cards = document.querySelectorAll('#assignment-grid > [data-pending]');
  const search = (document.getElementById('assignment-search')?.value || '').trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const isPending = card.dataset.pending === 'true';
    const okMode = assignmentFilterMode === 'all' || (assignmentFilterMode === 'pending' ? isPending : card.dataset.done === 'true');
    const okSearch = !search || (card.dataset.name || '').toLowerCase().includes(search);
    const show = okMode && okSearch;
    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  document.querySelectorAll('#assignment-filter [data-mode]').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.mode === assignmentFilterMode);
  });
  const message = document.getElementById('no-pending-message');
  if (message) {
    message.textContent = search ? 'ไม่พบงานที่ค้นหา'
      : assignmentFilterMode === 'pending' ? 'ไม่มีงานที่ค้างส่ง'
      : assignmentFilterMode === 'done' ? 'ยังไม่มีงานที่ส่งแล้ว' : 'ไม่มีงาน';
    message.classList.toggle('hidden', visible > 0);
  }
}
function setAssignmentFilter(mode) {
  assignmentFilterMode = mode;
  applyAssignmentFilter();
}
document.addEventListener('click', (event) => {
  const btn = event.target.closest && event.target.closest('#assignment-filter [data-mode]');
  if (btn) setAssignmentFilter(btn.dataset.mode);
});
document.addEventListener('input', (event) => {
  if (event.target && event.target.id === 'assignment-search') applyAssignmentFilter();
});

// จำนวนวันจากวันนี้ถึงกำหนดส่ง (ติดลบ = เกินกำหนด)
const responseCache = new Map();

// สร้างปุ่มกรองวิชาในเมนูและหน้าสถิติจากข้อมูลห้องที่ได้รับ
function buildSubjectFilters(groups) {
  const menuClass = 'block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50';
  const items = groups.map(g => ({ key: g.key, label: g.label })).concat([{ key: 'all', label: 'แสดงทั้งหมด' }]);
  const submenu = document.getElementById('stats-submenu');
  const options = document.querySelector('.stats-options');
  submenu.replaceChildren();
  options.replaceChildren();
  items.forEach(item => {
    const menuButton = document.createElement('button');
    menuButton.type = 'button';
    menuButton.className = menuClass;
    menuButton.setAttribute('role', 'menuitem');
    menuButton.textContent = item.label;
    menuButton.dataset.menuFilter = item.key;
    submenu.appendChild(menuButton);
    const optionButton = document.createElement('button');
    optionButton.type = 'button';
    optionButton.textContent = item.label;
    optionButton.dataset.roomFilter = item.key;
    options.appendChild(optionButton);
  });
}

let statsLoading = false;
async function loadWebsiteStats(fresh) {
  if (statsLoading) return;
  statsLoading = true;
  const statsStatus = document.getElementById("statsStatus");
  const refreshButton = document.getElementById("stats-refresh-btn");
  const statsPanel = document.querySelector('.website-stats');
  const statIds = ["totalViews", "totalAssignments", "totalSubmitted", "totalMissing"];
  const showStatsError = (message) => {
    statIds.forEach((id) => document.getElementById(id).textContent = "—");
    document.getElementById('subject-room-stats').innerHTML = '';
    statsStatus.textContent = message;
    statsStatus.style.color = "#dc2626";
  };
  statsStatus.textContent = "กำลังโหลดข้อมูล...";
  statsStatus.style.color = "#3973c6";
  refreshButton.disabled = true;
  statsPanel.classList.add('stats-loading');

  try {
    const data = await supabaseRpc('dash_get_stats', {});
    const hasValidStats = data && data.success === true &&
      [data.totalViews, data.totalAssignments, data.totalSubmitted, data.totalMissing].every((value) =>
        value !== undefined && value !== null && value !== "" && Number.isFinite(Number(value))
      );
    if (!hasValidStats) {
      showStatsError("ไม่สามารถโหลดข้อมูลสถิติได้");
      return;
    }

    document.getElementById("totalViews").textContent = Number(data.totalViews).toLocaleString("th-TH");
    document.getElementById("totalAssignments").textContent = Number(data.totalAssignments).toLocaleString("th-TH");
    document.getElementById("totalSubmitted").textContent = Number(data.totalSubmitted).toLocaleString("th-TH");
    document.getElementById("totalMissing").textContent = Number(data.totalMissing).toLocaleString("th-TH");
    const subjectRoomStats = document.getElementById('subject-room-stats');
    const groups = Object.keys(data.bySubject || {}).map(key => ({
      label: (data.subjectLabels || {})[key] || key,
      key,
      rooms: Object.keys(data.bySubject[key] || {}).sort((a, b) => Number(a) - Number(b))
    }));
    subjectRoomStats.innerHTML = groups.map(group => `<div class="subject-group-title" data-subject="${group.key}">${group.label}</div>${group.rooms.map(room => {
      const item = data.bySubject?.[group.key]?.[room] || {};
      const totalAssignments = Number(item.totalAssignments) || 0;
      const submitted = Number(item.totalSubmitted) || 0;
      const missing = Number(item.totalMissing) || 0;
      const submittedPercent = item.submittedPercent ?? 0;
      const missingPercent = item.missingPercent ?? 0;
      const uniqueStudents = item.uniqueStudents ?? 0;
      const totalNoPermission = item.totalNoPermission ?? 0;
      const submittedWidth = Math.max(0, Math.min(100, Number(submittedPercent) || 0));
      return `<div class="room-stat-card" data-subject="${group.key}"><div class="room-stat-title">${group.label} ห้อง ${room}</div><div class="room-stat-values"><span class="room-stat-total">งานทั้งหมด<strong>${totalAssignments.toLocaleString('th-TH')}</strong></span><span class="room-stat-submitted">ส่งแล้ว<strong>${submitted.toLocaleString('th-TH')}</strong></span><span class="room-stat-missing">ยังไม่ส่ง<strong>${missing.toLocaleString('th-TH')}</strong></span></div><div class="mt-3"><div class="flex justify-between gap-2 text-[10px] font-semibold"><span class="text-[#31845a]">ส่งแล้ว ${submittedPercent}%</span><span class="text-[#c27a20]">ยังไม่ส่ง ${missingPercent}%</span></div><div class="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-red-500" aria-label="สัดส่วนการส่งงาน"><div class="h-full bg-[#31845a]" style="width:${submittedWidth}%"></div></div><div class="mt-2 flex justify-between gap-2 text-[10px] font-semibold text-[#748091]"><span>นักเรียน ${uniqueStudents} คน</span><span class="text-right">ไม่มีสิทธิ์ส่ง ${totalNoPermission} งาน</span></div></div></div>`;
    }).join('')}`).join('');
    buildSubjectFilters(groups);
    statsStatus.textContent = "อัปเดตข้อมูลแล้ว";
    statsStatus.style.color = "#8993a1";
  } catch (error) {
    console.error("โหลดสถิติไม่สำเร็จ:", error);
    showStatsError("ไม่สามารถโหลดข้อมูลสถิติได้");
  } finally {
    statsLoading = false;
    refreshButton.disabled = false;
    statsPanel.classList.remove('stats-loading');
  }
}

loadWebsiteStats();

// Added: show only the popup belonging to the student ID just verified.
const studentPopupOverlay = document.getElementById('studentPopup-overlay');
const studentPopupTitle = document.getElementById('studentPopup-title');
const studentPopupValue = document.getElementById('studentPopup-value');
const studentPopupAck = document.getElementById('studentPopup-ack');
let studentPopupQueueStarted = false;
let studentPopupScoreOpen = false;
let studentPopupScoreHandled = false;
let studentPopupScoreShown = false;
let studentPopupPendingWorkShown = false;
let currentStudentHasScorePopup = false;
let currentStudentHasPendingWork = false;
let showPendingWorkPopupIfNeeded = () => {};

const closeStudentPopup = () => {
  if (!studentPopupScoreOpen || studentPopupScoreHandled) return;
  studentPopupOverlay.classList.add('hidden');
  studentPopupScoreOpen = false;
  studentPopupScoreHandled = true;
  studentPopupScoreShown = true;
  studentPopupAck.blur();
  showPendingWorkPopupIfNeeded();
};
studentPopupAck.addEventListener('click', closeStudentPopup);
studentPopupOverlay.addEventListener('click', (event) => { if (event.target === studentPopupOverlay) closeStudentPopup(); });

const pendingWorkModal = document.getElementById('pending-work-modal');
const pendingWorkList = document.getElementById('pending-work-list');
const pendingWorkTotal = document.getElementById('pending-work-total');
showPendingWorkPopupIfNeeded = () => {
  if (!currentStudentHasPendingWork || studentPopupPendingWorkShown || (currentStudentHasScorePopup && !studentPopupScoreShown)) return;
  studentPopupPendingWorkShown = true;
  mainMenu.classList.add('hidden');
  setActiveMenu(null);
  pendingWorkModal.classList.remove('hidden');
  document.getElementById('pending-work-close').focus();
};

const closePendingWorkModal = () => {
  pendingWorkModal.classList.add('hidden');
  studentPopupPendingWorkShown = true;
  document.getElementById('pending-work-close').blur();

  if (resultMenuItems.classList.contains('hidden')) return;

  const mainContent = document.querySelector('main');
  if (mainContent) mainContent.classList.remove('hidden');

  const results = document.getElementById('results');
  if (results) results.classList.remove('hidden');

  showResultSection('all');
  mainMenu.classList.remove('hidden');
};

document.getElementById('pending-work-close').addEventListener('click', closePendingWorkModal);
pendingWorkModal.addEventListener('click', (event) => {
  if (event.target === pendingWorkModal) closePendingWorkModal();
});

const statsSlides = [...document.querySelectorAll('.stats-slide')].slice(0, 4);
const statsDots = [...document.querySelectorAll('.stats-dot')].slice(0, 4);
const statsCarousel = document.querySelector('.stats-grid');
let activeStatsSlide = 0;
let statsAutoTimer = null;
let statsPointerStart = null;
let statsPointerMoved = false;
function showStatsSlide(index) {
  activeStatsSlide = (index + statsSlides.length) % statsSlides.length;
  statsSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeStatsSlide));
  statsDots.forEach((dot, i) => {
    dot.classList.toggle('is-active', i === activeStatsSlide);
    dot.toggleAttribute('aria-current', i === activeStatsSlide);
  });
}
function resetStatsAutoTimer() {
  clearTimeout(statsAutoTimer);
  statsAutoTimer = setTimeout(() => {
    showStatsSlide(activeStatsSlide + 1);
    resetStatsAutoTimer();
  }, 5000);
}
statsDots.forEach((dot, i) => dot.addEventListener('click', () => {
  showStatsSlide(i);
  resetStatsAutoTimer();
}));
statsCarousel.addEventListener('pointerdown', (event) => {
  statsPointerStart = event.clientX;
  statsPointerMoved = false;
  statsCarousel.setPointerCapture?.(event.pointerId);
  statsCarousel.classList.add('is-dragging');
  clearTimeout(statsAutoTimer);
});
statsCarousel.addEventListener('pointermove', (event) => {
  if (statsPointerStart === null) return;
  if (Math.abs(event.clientX - statsPointerStart) > 8) {
    statsPointerMoved = true;
    event.preventDefault();
  }
});
statsCarousel.addEventListener('pointerup', (event) => {
  if (statsPointerStart !== null && statsPointerMoved) {
    const delta = event.clientX - statsPointerStart;
    if (Math.abs(delta) >= 40) showStatsSlide(activeStatsSlide + (delta < 0 ? 1 : -1));
  }
  statsPointerStart = null;
  statsCarousel.classList.remove('is-dragging');
  resetStatsAutoTimer();
});
statsCarousel.addEventListener('pointercancel', () => {
  statsPointerStart = null;
  statsCarousel.classList.remove('is-dragging');
  resetStatsAutoTimer();
});
resetStatsAutoTimer();

const subjectSelect = document.getElementById('subject-select');
const roomSelect = document.getElementById('room-select');
const statsRoomPanel = document.getElementById('stats-room-panel');
const statsSubmenu = document.getElementById('stats-submenu');
const statsOverview = document.getElementById('stats-overview');
const statsTitleToggle = document.getElementById('stats-title-toggle');
const statsRoomToggle = document.getElementById('stats-room-toggle');
const subjectRoomStats = document.getElementById('subject-room-stats');
const setActiveMenu = (item, group = null) => {
  document.querySelectorAll('#main-menu .menu-active, #main-menu .menu-active-group, #stats-room-toggle.menu-active').forEach((el) => el.classList.remove('menu-active', 'menu-active-group'));
  if (item) item.classList.add('menu-active');
  if (group) group.classList.add('menu-active-group');
};
const setStatsExpanded = (toggle, panel, expanded) => {
  panel.classList.toggle('hidden', !expanded);
  toggle.setAttribute('aria-expanded', String(expanded));
  if (expanded) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
statsRoomToggle.addEventListener('click', () => { setActiveMenu(statsRoomToggle); setStatsExpanded(statsRoomToggle, statsRoomPanel, statsRoomPanel.classList.contains('hidden')); });
const filterRoomStats = (filter) => {
  subjectRoomStats.classList.remove('hidden');
  document.querySelectorAll('#subject-room-stats .subject-group-title, #subject-room-stats .room-stat-card').forEach((el) => {
    const matches = filter === 'all' || el.dataset.subject === filter;
    el.classList.toggle('hidden', !matches);
  });
  subjectRoomStats.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
document.addEventListener('click', (event) => {
  const option = event.target.closest?.('[data-room-filter]');
  if (option) { filterRoomStats(option.dataset.roomFilter); return; }
  const menuItem = event.target.closest?.('[data-menu-filter]');
  if (menuItem) { setActiveMenu(menuItem, document.getElementById('stats-all-rooms')); filterRoomStats(menuItem.dataset.menuFilter); }
});

const formCard = document.querySelector('[data-template-id="search-card"]');
const resultSections = ['info-card', 'announcements-section', 'online-exam-section', 'materials-section', 'assignment-section', 'summary-section', 'exam-section', 'grade-section'];
const resultMenuItems = document.getElementById('result-menu-items');
const showHome = () => {
  document.getElementById('results').classList.add('hidden');
  document.getElementById('error-state').classList.add('hidden');
  document.getElementById('loading').classList.add('hidden');
  resultMenuItems.classList.add('hidden');
  formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const showResultSection = (section, filter) => {
  resultSections.forEach(id => {
    const element =
      document.querySelector(`[data-template-id="${id}"]`) ||
      document.getElementById(id);

    if (element) {
      element.classList.toggle(
        'hidden',
        section !== 'all' && id !== section
      );
    }
  });

  if (section === 'all') {
    setAssignmentFilter('all');
  } else if (section === 'assignment-section') {
    setAssignmentFilter(filter || 'all');
  }

  mainMenu.classList.remove('hidden');
};

document.getElementById('back-button').addEventListener('click', () => {
  if (document.getElementById('results').classList.contains('hidden')) showHome();
  else { document.getElementById('results').classList.add('hidden'); formCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
const menuButton = document.getElementById('menu-button');
const mainMenu = document.getElementById('main-menu');
menuButton.addEventListener('click', (event) => { event.stopPropagation(); mainMenu.classList.toggle('hidden'); });
document.addEventListener('click', (event) => { if (!mainMenu.contains(event.target) && event.target !== menuButton) mainMenu.classList.add('hidden'); });
document.getElementById('self-check-menu-item').addEventListener('click', () => { setActiveMenu(document.getElementById('self-check-menu-item')); mainMenu.classList.add('hidden'); showHome(); });
document.getElementById('stats-menu-item').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-menu-item')); statsSubmenu.classList.remove('hidden'); setStatsExpanded(statsRoomToggle, statsRoomPanel, true); });
document.getElementById('stats-all-rooms').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-all-rooms')); statsSubmenu.classList.remove('hidden'); setStatsExpanded(statsRoomToggle, statsRoomPanel, true); });
document.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => { setActiveMenu(button); statsRoomPanel.classList.add('hidden'); statsSubmenu.classList.add('hidden'); showResultSection(button.dataset.section, button.dataset.filter); }));
window.addEventListener('popstate', showHome);

// รายการวิชา/ห้องจากฐานข้อมูล
let roomsConfig = null;
const roomLabel = (subject, room) => {
  const found = roomsConfig?.find(item => item.key === subject)?.rooms.find(item => String(item.room) === String(room));
  return found?.label || 'ม.2/' + room;
};
subjectSelect.addEventListener('change', () => {
  if (roomsConfig) {
    const rooms = roomsConfig.find(item => item.key === subjectSelect.value)?.rooms || [];
    roomSelect.replaceChildren();
    rooms.forEach((item, index) => {
      const option = new Option(item.label, item.room);
      option.defaultSelected = index === 0;
      roomSelect.add(option);
    });
    return;
  }
  if (subjectSelect.value === 'history') {
    roomSelect.innerHTML = '<option value="6">ม.2/6</option><option value="7">ม.2/7</option><option value="12">ม.2/12</option>';
    roomSelect.value = '6';
  } else {
    roomSelect.innerHTML = '<option value="10">ม.2/10</option><option value="12">ม.2/12</option>';
    roomSelect.value = '10';
  }
});

async function loadRoomsConfig() {
  try {
    const data = await supabaseRpc('dash_get_rooms', {});
    if (!data.success || !data.subjects?.length) return;
    roomsConfig = data.subjects;
    const preferred = { history: 'ประวัติศาสตร์', social: 'สังคม' }[subjectSelect.value] || subjectSelect.value;
    const keep = roomsConfig.some(item => item.key === preferred) ? preferred : roomsConfig[0].key;
    subjectSelect.replaceChildren();
    roomsConfig.forEach(item => {
      const option = new Option(item.label, item.key);
      option.defaultSelected = item.key === keep;
      subjectSelect.add(option);
    });
    subjectSelect.value = keep;
    subjectSelect.dispatchEvent(new Event('change'));
  } catch (error) {
    console.warn('โหลดรายการห้องไม่ได้ ใช้รายการเดิม', error);
  }
}
loadRoomsConfig();

document.getElementById('search-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const room = document.getElementById('room-select').value;
  const subject = document.getElementById('subject-select').value;
  const studentId = document.getElementById('student-id').value.trim();
  if (!studentId) return;

  document.getElementById('results').classList.add('hidden');
  document.getElementById('error-state').classList.add('hidden');
  document.getElementById('loading').classList.remove('hidden');

  try {
    const cacheKey = `${subject}|${room}|${studentId}`;
    let data = responseCache.get(cacheKey);
    if (!data) {
      data = await supabaseRpc('dash_student_search', {
        p_subject: subject,
        p_room: String(room),
        p_student_id: studentId
      });
      if (!data.error && data.found && !(data.onlineExams && data.onlineExams.length)) {
        responseCache.set(cacheKey, data);
      }
    }
    document.getElementById('loading').classList.add('hidden');

    if (data.error || !data.found) {
      console.warn('ไม่พบข้อมูล:', data);
      document.getElementById('error-state').classList.remove('hidden');
      return;
    }

    studentPopupQueueStarted = true;
    studentPopupScoreOpen = false;
    studentPopupScoreHandled = false;
    studentPopupScoreShown = false;
    studentPopupPendingWorkShown = false;
    currentStudentHasScorePopup = false;
    currentStudentHasPendingWork = false;

    const popupData = data.popup ?? data.popupData ?? {};
    const popupTitle = String(popupData.title ?? popupData.Title ?? '').trim();
    const popupValue = String(popupData.value ?? popupData.Value ?? '').trim();
    const popupShow = popupData.show ?? popupData.Show;

    const popupShowIsTrue = (value) =>
      value === true ||
      value === 1 ||
      (typeof value === 'string' && ['true', '1'].includes(value.trim().toLowerCase()));

    const studentPopupHasValue =
      popupTitle !== '' &&
      popupValue !== '' &&
      (popupShow === undefined ? true : popupShowIsTrue(popupShow));

    currentStudentHasScorePopup = studentPopupHasValue;

    if (studentPopupHasValue) {
      studentPopupScoreOpen = true;
      studentPopupTitle.textContent = popupTitle;
      studentPopupValue.textContent = popupValue;
      studentPopupOverlay.classList.remove('hidden');
      pendingWorkModal.classList.add('hidden');
      lucide.createIcons();
      studentPopupAck.focus();
    } else {
      studentPopupScoreHandled = true;
      studentPopupScoreShown = true;
      studentPopupOverlay.classList.add('hidden');
    }

    document.getElementById('student-name').textContent = data.name || '';
    document.getElementById('student-nickname').textContent = data.nickname ? `(${data.nickname})` : '';
    document.getElementById('student-room').textContent = `ห้อง ${roomLabel(subject, room)}`;
    document.getElementById('student-code').textContent = `รหัส ${studentId}`;
    document.getElementById('student-number').textContent = data.number ? `เลขที่ ${data.number}` : '';
    window.dispatchEvent(new CustomEvent('student-loaded', { detail: { data, subject, room, studentId } }));

    // Handle announcements section
    const announcementsSection = document.getElementById('announcements-section');
    const announcementsContent = document.getElementById('announcements-content');
    const announcements = String(data.announcements || data.announcement || '');

    if (announcements && announcements.trim()) {
      const paragraph = document.createElement('p');
      paragraph.className = 'text-gray-700 text-sm leading-relaxed whitespace-pre-wrap';
      paragraph.textContent = announcements;
      announcementsContent.replaceChildren(paragraph);
      announcementsSection.classList.remove('hidden');
    } else {
      announcementsContent.innerHTML = '<p class="text-gray-500 text-sm italic">ไม่มีประกาศ</p>';
      announcementsSection.classList.remove('hidden');
    }

    // โหลดรายการคะแนนและงานที่ครูสั่งซ่อนจากนักเรียน
    const WORK_VIS_PREFIX = '__work__:';
    let hiddenScoreTitles = new Set();
    let hiddenWorkTitles = new Set();
    try {
      const visRes = await supabaseRpc('dash_get_score_visibility', {
        p_subject: subject,
        p_room: String(room)
      });
      if (visRes && Array.isArray(visRes.hidden)) {
        visRes.hidden.forEach(t => {
          const raw = String(t).trim();
          if (raw.startsWith(WORK_VIS_PREFIX)) {
            hiddenWorkTitles.add(raw.slice(WORK_VIS_PREFIX.length).trim());
          } else {
            hiddenScoreTitles.add(raw);
          }
        });
      }
    } catch (e) {}

    const grid = document.getElementById('assignment-grid');
    grid.innerHTML = '';
    let done = 0, total = 0, pending = 0;
    const assignments = (data.assignments || []).filter(a =>
      a && !hiddenWorkTitles.has(String(a.name || '').trim())
    );
    const pendingStatuses = new Set(['missing', 'absent', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง', 'ไม่มาโรงเรียน']);
    const pendingKeywords = ['missing', 'absent', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง', 'ไม่มาโรงเรียน'];
    const isPendingWork = (a) => {
      const normalizedStatus = String(a.status || '').trim().toLowerCase();
      const normalizedStatusText = String(a.statusText || '').trim().toLowerCase();
      return pendingStatuses.has(normalizedStatus) ||
        pendingStatuses.has(normalizedStatusText) ||
        pendingKeywords.some(label => normalizedStatus.includes(label) || normalizedStatusText.includes(label));
    };

    assignments.forEach((a, i) => {
      total++;
      const isPending = isPendingWork(a);
      if (isPending) pending++;
      const status = a.status || '';
      let bgColor = 'bg-red-100';
      let borderColor = 'border-red-500';
      let textColor = 'text-red-700';
      let fallbackStatusLabel = 'ยังไม่ส่ง';
      let statusBackgroundColor = '';
      let statusTextColor = '';

      if (status === 'done' || status === true) {
        done++;
        bgColor = 'bg-green-100';
        borderColor = 'border-green-500';
        textColor = 'text-green-700';
        fallbackStatusLabel = 'ส่งแล้ว';
      } else if (status === 'late') {
        done++;
        bgColor = 'bg-yellow-100';
        borderColor = 'border-yellow-500';
        textColor = 'text-yellow-700';
        fallbackStatusLabel = 'ส่งช้า';
      } else if (status === 'absent') {
        bgColor = 'bg-red-900';
        borderColor = 'border-red-900';
        textColor = 'text-red-50';
        fallbackStatusLabel = 'ไม่มาโรงเรียน';
      } else if (status === 'no_permission') {
        bgColor = '';
        borderColor = '';
        textColor = '';
        fallbackStatusLabel = 'ไม่มีสิทธิ์ส่ง';
        statusBackgroundColor = a.statusBackgroundColor || '#000000';
        statusTextColor = a.statusTextColor || '#FFFFFF';
      }
      const statusLabel = status === 'no_permission' ? 'ไม่มีสิทธิ์ส่ง' : (a.statusText || fallbackStatusLabel);
      const scoreMatch = String(statusLabel).match(/([+-])\s*\d+(?:\.\d+)?\s*คะแนน/);
      const statusText = scoreMatch ? String(statusLabel).replace(scoreMatch[0], '').trim() : statusLabel;
      const scoreText = scoreMatch ? scoreMatch[0] : '';
      const scoreColor = scoreMatch?.[1] === '+' ? 'text-green-600' : scoreMatch?.[1] === '-' ? 'text-red-600' : '';

      const card = document.createElement('div');
      card.className = `card-hover rounded-xl p-4 border-l-4 shadow-md fade-in ${bgColor} ${borderColor}`;
      if (status === 'no_permission') {
        card.style.backgroundColor = statusBackgroundColor;
        card.style.color = statusTextColor;
      }
      card.dataset.pending = String(isPending);
      card.dataset.name = String(a.name || '');
      card.dataset.done = String(status === 'done' || status === true || status === 'late');
      card.style.animationDelay = `${i * 0.05}s`;
      card.style.opacity = '0';
      card.innerHTML = `
        <p class="font-medium text-gray-800 text-sm"${status === 'no_permission' ? ` style="color:${statusTextColor}"` : status === 'absent' ? ' style="color:#fff"' : ''}>${a.name}</p>
        <span class="assignment-status-bar ${textColor}"${status === 'no_permission' ? ` style="color:${statusTextColor};background:rgba(255,255,255,.2)"` : ''}>${statusText}${scoreText ? ` <span class="${scoreColor}">${scoreText}</span>` : ''}</span>
      `;
      const dueText = formatDueDate(a.dueDate);
      if (dueText) {
        const days = daysUntil(a.dueDate);
        const dueLine = document.createElement('p');
        dueLine.className = 'assignment-due' + (isPending && days !== null && days < 0 ? ' is-overdue' : '');
        dueLine.textContent = `กำหนดส่ง ${dueText}`;
        if (isPending && days !== null) {
          const badge = document.createElement('span');
          badge.className = 'due-badge' + (days < 0 ? ' is-overdue' : days <= 2 ? ' is-soon' : '');
          badge.textContent = dueBadgeText(days);
          dueLine.appendChild(badge);
        }
        card.appendChild(dueLine);
      }
      if (a.changedAt) {
        const changed = formatChangedAt(a.changedAt);
        if (changed) {
          const hist = document.createElement('p');
          hist.className = 'assignment-history';
          hist.textContent = `ครูบันทึกว่า “${statusText}” เมื่อ ${changed}`;
          card.appendChild(hist);
        }
      }
      grid.appendChild(card);
    });
    const pendingCount = document.getElementById('pending-count');
    pendingCount.textContent = `งานยังไม่ส่ง ${pending} งาน`;
    pendingCount.classList.remove('hidden');
    const pendingMessage = document.createElement('p');
    pendingMessage.id = 'no-pending-message';
    pendingMessage.className = 'col-span-full text-center text-gray-500 py-6';
    pendingMessage.textContent = 'ไม่มีงานที่ค้างส่ง';
    grid.appendChild(pendingMessage);
    const searchBox = document.getElementById('assignment-search');
    if (searchBox) searchBox.value = '';
    setAssignmentFilter('all');
    renderDueCalendar(assignments);

    pendingWorkList.innerHTML = '';
    if (pending > 0) {
      const pendingItems = assignments.filter(isPendingWork);
      pendingItems.forEach((assignment) => {
        const item = document.createElement('div');
        const isAbsent = String(assignment.status || '').trim().toLowerCase() === 'absent' ||
          String(assignment.statusText || '').includes('ไม่มาโรงเรียน');
        item.className = isAbsent ? 'pending-dark-card' : '';
        item.innerHTML = `<span class="pending-work-name">${assignment.name || 'งานที่ยังไม่ส่ง'}</span><span class="pending-work-status">${isAbsent ? 'ไม่มาโรงเรียน (ยังไม่ส่ง)' : 'ยังไม่ส่ง'}</span>`;
        pendingWorkList.appendChild(item);
      });
      pendingWorkTotal.textContent = `รวมงานที่ยังไม่ส่งทั้งหมด ${pending} งาน`;
    } else {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'py-4 text-center text-gray-500';
      emptyMessage.textContent = 'ไม่มีงานที่ยังไม่ส่ง';
      pendingWorkList.appendChild(emptyMessage);
      pendingWorkTotal.textContent = '';
    }
    currentStudentHasPendingWork = pending > 0;
    showPendingWorkPopupIfNeeded();

    const assignmentSection = document.getElementById('assignment-section');
    if (total > 0) {
      assignmentSection.classList.remove('hidden');
    } else {
      assignmentSection.classList.add('hidden');
    }

    const summarySection = document.getElementById('summary-section');
    if (total > 0) {
      summarySection.classList.remove('hidden');
      document.getElementById('done-count').textContent = done;
      document.getElementById('undone-count').textContent = total - done;
      const pct = Math.round((done / total) * 100);
      document.getElementById('progress-bar').style.width = pct + '%';
      const progressText = document.getElementById('progress-text');
      progressText.textContent = `ส่งแล้ว ${done} จาก ${total} งาน (${pct}%)`;
      const latestWorkUpdate = data.latestWorkUpdateAt || data.latestWorkUpdate;
      const updateBreak = document.createElement('br');
      progressText.appendChild(updateBreak);
      progressText.appendChild(document.createTextNode(latestWorkUpdate ? `ครูอัปเดตสถานะงานล่าสุด ${latestWorkUpdate}` : 'ยังไม่มีข้อมูลการอัปเดต'));
      renderProgressExtra(assignments);
      renderSummaryCards(assignments);
    } else {
      summarySection.classList.add('hidden');
    }

    const examSection = document.getElementById('exam-section');
    const examGrid = document.getElementById('exam-grid');

    const allExams = (data.exams || data.scores || []).filter(e =>
      e &&
      e.name &&
      e.score !== undefined &&
      e.score !== 'undefined' &&
      !hiddenScoreTitles.has(String(e.name).trim())
    );
    const grades = allExams.filter(e => /เกรด|grade/i.test(String(e.name)));
    const exams = allExams.filter(e => !/เกรด|grade/i.test(String(e.name)));
    const gradeSection = document.getElementById('grade-section');
    const gradeContent = document.getElementById('grade-content');
    if (grades.length > 0) {
      gradeContent.innerHTML = '';
      grades.forEach(g => {
        const gradeCard = document.createElement('div');
        gradeCard.className = 'w-full max-w-md rounded-xl p-5 border-2 border-amber-500 bg-white/80 shadow-sm text-center';
        const gradeNumber = Number(String(g.score).replace(/[^0-9.]/g, ''));
        const encouragementMap = {
          1: 'สู้อีกนิด',
          1.5: 'มาอีกหน่อย ทำได้อยู่แล้ว',
          2: 'อดทนอีกหน่อย ครึ่งทางแล้ว',
          2.5: 'มาถูกทางแล้ว ไปกันต่อ',
          3: 'ทรงมาดีแล้วมาก',
          3.5: 'เก่งมาก อีกนิดจะท็อปแล้ว',
          4: 'เก่งที่สุด ท็อปฟอร์มมาก'
        };
        const encouragement = encouragementMap[gradeNumber] || '';
        gradeCard.innerHTML = `<p class="font-medium text-gray-800 text-sm">${g.name}</p><p class="text-3xl font-bold text-amber-600 mt-2">${g.score}</p>${encouragement ? `<p class="text-amber-700 font-medium mt-2">${encouragement}</p>` : ''}`;
        gradeContent.appendChild(gradeCard);
      });
      gradeSection.classList.remove('hidden');
    } else {
      gradeContent.innerHTML = '';
      gradeSection.classList.add('hidden');
    }

    if (exams.length > 0) {
      examGrid.innerHTML = '';
      exams.forEach((e, i) => {
        const eCard = document.createElement('div');
        eCard.className = 'rounded-xl p-4 border-l-4 border-purple-500 bg-purple-50 shadow-sm fade-in';
        eCard.style.animationDelay = `${(i + total) * 0.05}s`;
        eCard.style.opacity = '0';
        const classAverage = e.classAverage === null || e.classAverage === undefined || e.classAverage === ''
          ? 'ยังไม่มีข้อมูลค่าเฉลี่ย'
          : `คะแนนเฉลี่ยห้อง ${e.classAverage}`;
        eCard.innerHTML = `
          <p class="font-medium text-gray-800 text-sm">${e.name}</p>
          <p class="text-lg font-bold text-purple-600 mt-2">${e.score}</p>
          <p class="text-xs text-gray-500 mt-2 leading-relaxed">${classAverage}</p>
        `;
        const numRe = /^-?\d+(\.\d+)?$/;
        const myScore = String(e.score).trim();
        const avgText = e.classAverage === null || e.classAverage === undefined ? '' : String(e.classAverage).trim();
        if (numRe.test(myScore) && numRe.test(avgText) && Number(myScore) >= 0 && Number(avgText) >= 0) {
          const mine = Number(myScore);
          const avg = Number(avgText);
          const top = Math.max(mine, avg) || 1;
          const chart = document.createElement('div');
          chart.className = 'score-compare';
          chart.setAttribute('role', 'img');
          chart.setAttribute('aria-label', `คะแนนของคุณ ${mine} ค่าเฉลี่ยห้อง ${avg}`);
          [['คุณ', mine, 'is-mine'], ['ค่าเฉลี่ยห้อง', avg, 'is-avg']].forEach(([label, value, cls]) => {
            const row = document.createElement('div');
            row.className = 'score-compare-row';
            const name = document.createElement('span');
            name.className = 'score-compare-label';
            name.textContent = label;
            const track = document.createElement('span');
            track.className = 'score-compare-track';
            const bar = document.createElement('span');
            bar.className = 'score-compare-bar ' + cls;
            bar.style.width = Math.max(2, (value / top) * 100) + '%';
            track.appendChild(bar);
            const num = document.createElement('span');
            num.className = 'score-compare-value';
            num.textContent = Number.isInteger(value) ? value : value.toFixed(2);
            row.append(name, track, num);
            chart.appendChild(row);
          });
          const diff = mine - avg;
          const note = document.createElement('p');
          note.className = 'score-compare-note';
          note.textContent = Math.abs(diff) < 0.005
            ? 'เท่ากับค่าเฉลี่ยห้อง'
            : diff > 0 ? `สูงกว่าค่าเฉลี่ยห้อง ${diff.toFixed(2).replace(/\.?0+$/, '')} คะแนน`
                       : `ต่ำกว่าค่าเฉลี่ยห้อง ${Math.abs(diff).toFixed(2).replace(/\.?0+$/, '')} คะแนน`;
          chart.appendChild(note);
          eCard.appendChild(chart);
        }
        examGrid.appendChild(eCard);
      });
      examSection.classList.remove('hidden');
    } else {
      examGrid.innerHTML = '';
      examSection.classList.add('hidden');
    }

    document.getElementById('results').classList.remove('hidden');
    resultMenuItems.classList.remove('hidden');
    showResultSection('all');
    mainMenu.classList.remove('hidden');
  } catch (err) {
    console.error('ค้นหาไม่สำเร็จ:', err);
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error-state').classList.remove('hidden');
  }
});


// =====================================================
// TEACHER LOGIN SYSTEM (SUPABASE RPC)
// =====================================================

function renderProgressExtra(assignments) {
  const box = document.getElementById('progress-extra');
  if (!box) return;
  box.replaceChildren();

  const late = assignments.filter(a => a.status === 'late').length;
  const lateLine = document.createElement('p');
  lateLine.textContent = late > 0 ? `ส่งช้า ${late} งาน` : 'ยังไม่มีงานที่ส่งช้า';
  box.appendChild(lateLine);

  const pendingWithDue = assignments
    .filter(a => ['missing', 'absent'].includes(String(a.status || '').toLowerCase()) && daysUntil(a.dueDate) !== null)
    .sort((x, y) => daysUntil(x.dueDate) - daysUntil(y.dueDate));

  if (pendingWithDue.length) {
    const nearest = pendingWithDue[0];
    const days = daysUntil(nearest.dueDate);
    const line = document.createElement('p');
    line.className = days < 0 ? 'is-overdue' : (days <= 2 ? 'is-soon' : '');
    line.textContent = `งานค้างที่ใกล้กำหนดที่สุด: ${nearest.name} (${dueBadgeText(days)})`;
    box.appendChild(line);
  }
}

// ---- ปฏิทินกำหนดส่ง 7 วันข้างหน้า
function renderDueCalendar(assignments) {
  const wrap = document.getElementById('due-calendar');
  const list = document.getElementById('due-calendar-list');
  if (!wrap || !list) return;
  list.replaceChildren();

  const upcoming = assignments
    .map(a => ({ a, days: daysUntil(a.dueDate) }))
    .filter(x => x.days !== null && ((x.days >= 0 && x.days <= 14) || (x.days < 0 && !['done', 'late'].includes(x.a.status))))
    .sort((x, y) => x.days - y.days);

  const hasAnyDue = assignments.some(a => a.dueDate);
  wrap.classList.toggle('hidden', !hasAnyDue);
  if (!hasAnyDue) return;

  if (!upcoming.length) {
    const empty = document.createElement('p');
    empty.className = 'due-calendar-empty';
    empty.textContent = 'ไม่มีงานค้างหรืองานที่ถึงกำหนดใน 14 วันข้างหน้า';
    list.appendChild(empty);
    return;
  }

  let currentDate = '';
  upcoming.forEach(({ a, days }) => {
    if (a.dueDate !== currentDate) {
      currentDate = a.dueDate;
      const head = document.createElement('p');
      head.className = 'due-calendar-date';
      head.textContent = `${formatDueDate(a.dueDate)} • ${dueBadgeText(days)}`;
      list.appendChild(head);
    }
    const done = ['done', 'late'].includes(a.status);
    const row = document.createElement('p');
    row.className = 'due-calendar-item' + (done ? ' is-done' : '');
    row.textContent = (done ? '' : '• ') + a.name + (done ? ' (ส่งแล้ว)' : '');
    list.appendChild(row);
  });
}


// ---- การ์ดสรุปรายบุคคล: ส่งแล้ว / ส่งช้า / ยังไม่ส่ง
function renderSummaryCards(assignments) {
  const box = document.getElementById('summary-cards');
  if (!box) return;
  box.replaceChildren();

  const count = (fn) => assignments.filter(fn).length;
  const items = [
    ['ส่งแล้ว', count(a => a.status === 'done' || a.status === true), 'is-done'],
    ['ส่งช้า', count(a => a.status === 'late'), 'is-late'],
    ['ยังไม่ส่ง', count(a => ['missing', 'absent'].includes(String(a.status || '').toLowerCase())), 'is-missing']
  ];

  items.forEach(([label, value, cls]) => {
    const card = document.createElement('div');
    card.className = 'summary-stat ' + cls;
    const num = document.createElement('strong');
    num.textContent = String(value);
    const text = document.createElement('span');
    text.textContent = label;
    const unit = document.createElement('small');
    unit.textContent = 'งาน';
    card.append(num, text, unit);
    box.appendChild(card);
  });
}


// ===================================================
// ประวัติการเข้าดูของนักเรียนรายคน (ใต้การ์ดสถานะงาน) แยกรายห้องได้
// ===================================================
