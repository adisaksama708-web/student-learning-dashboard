function fmt2(v) {
  if (v === null || v === undefined) return "";
  var s = String(v).trim();
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s).toFixed(2) : String(v);
}
window.fmt2 = fmt2;

// =====================================================
// SUPABASE CONFIGURATION & RPC CLIENT
// =====================================================
const SUPABASE_URL = 'https://arcrucyzhjbsckjjabap.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gVuB5HUiKDoMMkwEWMjkFw_d5POs_e6';

async function supabaseRpcRaw(fnName, params = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
    },
    body: JSON.stringify(params)
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    throw new Error(`เซิร์ฟเวอร์ตอบกลับผิดรูปแบบ (${res.status}): ${text.slice(0, 200)}`);
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error_description || `เกิดข้อผิดพลาด (${res.status})`);
  }

  return data;
}

async function supabaseRpc(fnName, params = {}) {
  try {
    return await supabaseRpcRaw(fnName, params);
  } catch (error) {
    window.__rpcErrors = (window.__rpcErrors || 0) + 1;
    throw error;
  }
}

window.__SUPABASE_RPC = supabaseRpc;


// =====================================================
// PDF EXPORT (พิมพ์เป็น PDF ผ่านหน้าต่างพิมพ์ของเบราว์เซอร์ เก็บสีพื้นของช่อง)
// =====================================================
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
      "<style>" +
      (function () { var u = function (f) { return new URL("fonts/" + f, document.baseURI).href; };
        var th = "U+0E01-0E5B,U+200B-200D,U+25CC", la = "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC,U+2212";
        return "@font-face{font-family:AppFont;font-weight:100 500;src:url(" + u("th-400.woff2") + ");unicode-range:" + th + "}" +
          "@font-face{font-family:AppFont;font-weight:600 900;src:url(" + u("th-700.woff2") + ");unicode-range:" + th + "}" +
          "@font-face{font-family:AppFont;font-weight:100 500;src:url(" + u("latin-400.woff2") + ");unicode-range:" + la + "}" +
          "@font-face{font-family:AppFont;font-weight:600 900;src:url(" + u("latin-700.woff2") + ");unicode-range:" + la + "}"; })() +
      "@page{size:A4 " + (opts.landscape === false ? "portrait" : "landscape") + ";margin:8mm}" +
      "*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
      "body{margin:0;font-family:AppFont,Tahoma,sans-serif;font-size:" + fontPt + "pt;color:#111}" +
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
function daysUntil(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + 'T00:00:00') - t) / 86400000);
}
function dueBadgeText(days) {
  if (days === null) return '';
  if (days < 0) return `เกินกำหนด ${-days} วัน`;
  if (days === 0) return 'ครบกำหนดวันนี้';
  return `เหลืออีก ${days} วัน`;
}
function formatChangedAt(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' +
    d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
}

// แปลง yyyy-mm-dd เป็นวันที่ไทย
function formatDueDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return "";
  return d.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}
function isPastDue(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return false;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return new Date(iso + "T00:00:00") < t;
}

document.addEventListener('gesturestart', (event) => event.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (event) => event.preventDefault(), { passive: false });
document.addEventListener('gestureend', (event) => event.preventDefault(), { passive: false });
document.addEventListener('wheel', (event) => {
  if (event.ctrlKey) event.preventDefault();
}, { passive: false });

lucide.createIcons();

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
    window.ScorePass.popup(null); // ล้างป้ายของนักเรียนคนก่อน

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
    document.getElementById('student-nickname').textContent = data.nickname ? `ชื่อเล่น ${data.nickname}` : '';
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
    let scoreOrder = null;
    let scoreFulls = new Map();
    let totalFromRoom = null;
    let totalFull = null;
    let passMarks = {};
    try {
      const visRes = await supabaseRpc('dash_get_score_visibility', {
        p_subject: subject,
        p_room: String(room)
      });
      if (visRes && Array.isArray(visRes.hidden)) {
        scoreOrder = readScoreOrder(visRes.hidden);
        scoreFulls = window.ScoreFull.read(visRes.hidden);
        passMarks = window.RoomKV.read(visRes.hidden, 'passmark') || {};
        totalFromRoom = window.ScoreTotals.forStudent(visRes.hidden, subject, room, studentId);
        totalFull = window.ScoreTotals.fullOf(visRes.hidden);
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
    if (studentPopupHasValue) window.ScorePass.popup(passMarks, popupTitle, popupValue);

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
      card.dataset.due = String(a.dueDate || '');
      card.dataset.status = status === true ? 'done' : String(status);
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
        const dueTxt = formatDueDate(assignment.dueDate);
        item.innerHTML = `<span class="pending-work-name">${assignment.name || 'งานที่ยังไม่ส่ง'}</span><span class="pending-work-status">${isAbsent ? 'ไม่มาโรงเรียน' : 'ค้าง'}</span>${dueTxt ? `<span class="pending-work-due">กำหนดส่ง ${dueTxt}</span>` : ''}`;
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

    const allExams = sortScoresForStudent((data.exams || data.scores || []).filter(e =>
      e &&
      e.name &&
      e.score !== undefined &&
      e.score !== 'undefined' &&
      (/^(รวมคะแนน|เกรด|เก็บเกรด\s*4.*|เก็บอีก.*)$/.test(String(e.name).trim()) || !hiddenScoreTitles.has(String(e.name).trim()))
    ), scoreOrder);
    // "รวมคะแนน" ขึ้นบนสุดเสมอ ปิดไม่ได้ ไม่มีคะแนนแสดง 0
    const serverTotal = (data.exams || data.scores || []).find(e => e && /^รวมคะแนน$/.test(String(e.name).trim()));
    let totalShown = totalFromRoom;
    if (totalShown === null && serverTotal && /^-?\d+(\.\d+)?$/.test(String(serverTotal.score).trim())) totalShown = Number(serverTotal.score);
    for (let i = allExams.length - 1; i >= 0; i--) if (/^รวมคะแนน$/.test(String(allExams[i].name).trim())) allExams.splice(i, 1);
    allExams.unshift({ name: 'รวมคะแนน', score: String(totalShown === null ? 0 : totalShown) });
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
        eCard.className = 'rounded-xl px-3 py-2 border-l-4 border-purple-500 bg-purple-50 shadow-sm fade-in';
        eCard.style.animationDelay = `${(i + total) * 0.05}s`;
        eCard.style.opacity = '0';
        // ช่อง "รวมคะแนน" แสดงเป็นแท็บยาว มีแค่ชื่อกับคะแนน
        if (/^รวมคะแนน$/.test(String(e.name).trim())) {
          eCard.style.gridColumn = '1 / -1';
          eCard.style.display = 'flex';
          eCard.style.alignItems = 'center';
          eCard.style.justifyContent = 'space-between';
          eCard.innerHTML = `<p class="font-semibold text-gray-800">${e.name}</p><p class="font-bold text-purple-600" style="font-size:1.6rem;line-height:1.1">${fmt2(e.score)}${totalFull ? `<span style="margin-left:.4rem;font-size:.75rem;font-weight:400;color:#6b7280;white-space:nowrap">เต็ม ${fmt2(totalFull)} คะแนน</span>` : ''}</p>`;
          const totalPass = window.ScorePass.result(passMarks, e.name, e.score);
          if (totalPass) {
            eCard.style.flexWrap = 'wrap';
            const line = window.ScorePass.badge(totalPass);
            line.style.flexBasis = '100%';
            eCard.appendChild(line);
          }
          examGrid.appendChild(eCard);
          return;
        }
        const classAverage = e.classAverage === null || e.classAverage === undefined || e.classAverage === ''
          ? 'ยังไม่มีข้อมูลค่าเฉลี่ย'
          : `คะแนนเฉลี่ยห้อง ${fmt2(e.classAverage)}`;
        eCard.innerHTML = `
          <p class="font-medium text-gray-800 text-sm">${e.name}</p>
          <p class="font-bold text-purple-600 mt-0.5 score-line" style="font-size:1.6rem;line-height:1.1">${fmt2(e.score)}</p>
          <p class="text-xs text-gray-500 mt-1 leading-snug">${classAverage}</p>
        `;
        const fullScore = scoreFulls.get(String(e.name).trim());
        if (fullScore && String(e.score).trim() !== '') {
          const of = document.createElement('span');
          of.textContent = `เต็ม ${fmt2(fullScore)} คะแนน`;
          of.style.cssText = 'margin-left:.4rem;font-size:.75rem;font-weight:400;color:#6b7280;white-space:nowrap';
          eCard.querySelector('.score-line').appendChild(of);
          const myNum = Number(String(e.score).trim());
          if (/^-?\d+(\.\d+)?$/.test(String(e.score).trim()) && myNum >= 0) {
            const pct = Math.min(100, Math.round(myNum / fullScore * 100));
            const bar = document.createElement('div');
            bar.style.cssText = 'display:flex;align-items:center;gap:.5rem;margin-top:.2rem';
            const track = document.createElement('span');
            track.style.cssText = 'flex:1;height:.4rem;border-radius:999px;background:#e9e3f8;overflow:hidden';
            const fill = document.createElement('span');
            fill.style.cssText = `display:block;height:100%;width:${pct}%;border-radius:999px;background:${pct >= 80 ? '#16a34a' : pct >= 50 ? '#7c3aed' : '#f59e0b'}`;
            track.appendChild(fill);
            const txt = document.createElement('span');
            txt.style.cssText = 'font-size:.72rem;color:#6b7280;white-space:nowrap';
            txt.textContent = `${pct}% ของคะแนนเต็ม`;
            bar.append(track, txt);
            eCard.querySelector('.score-line').insertAdjacentElement('afterend', bar);
          }
        }
        const pass = window.ScorePass.result(passMarks, e.name, e.score);
        if (pass) eCard.appendChild(window.ScorePass.badge(pass));
        const numRe = /^-?\d+(\.\d+)?$/;
        const myScore = String(e.score).trim();
        const avgText = e.classAverage === null || e.classAverage === undefined ? '' : String(e.classAverage).trim();
        if (numRe.test(myScore) && numRe.test(avgText) && Number(myScore) >= 0 && Number(avgText) >= 0) {
          const mine = Number(myScore);
          const avg = Number(avgText);
          const top = Math.max(mine, avg) || 1;
          const chart = document.createElement('div');
          chart.className = 'score-compare';
          chart.style.cssText = 'margin-top:.4rem;gap:.15rem';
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
            num.textContent = value.toFixed(2);
            row.append(name, track, num);
            chart.appendChild(row);
          });
          const diff = mine - avg;
          const note = document.createElement('p');
          note.className = 'score-compare-note';
          note.style.margin = '0';
          note.textContent = Math.abs(diff) < 0.005
            ? 'เท่ากับค่าเฉลี่ยห้อง'
            : diff > 0 ? `สูงกว่าค่าเฉลี่ยห้อง ${diff.toFixed(2)} คะแนน`
                       : `ต่ำกว่าค่าเฉลี่ยห้อง ${Math.abs(diff).toFixed(2)} คะแนน`;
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
  } catch (err) {
    console.error('ค้นหาไม่สำเร็จ:', err);
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error-state').classList.remove('hidden');
  }
});


// ลำดับช่องคะแนนที่ครูลากไว้ เก็บเป็นรายการหนึ่งในตาราง visibility ของห้อง
// รูปแบบ: __order__:score:<เวลา>:<JSON [[id, ชื่อช่อง], ...]>
const SCORE_ORDER_PREFIX = '__order__:score:';
function readScoreOrder(hidden) {
  let best = null;
  (hidden || []).forEach(t => {
    const raw = String(t).trim();
    if (!raw.startsWith(SCORE_ORDER_PREFIX)) return;
    const m = raw.slice(SCORE_ORDER_PREFIX.length).match(/^(\d+):(.*)$/);
    if (!m) return;
    try {
      const pairs = JSON.parse(m[2]);
      if (Array.isArray(pairs) && (!best || Number(m[1]) > best.time)) {
        best = { time: Number(m[1]), pairs: pairs };
      }
    } catch (e) {}
  });
  return best ? best.pairs : null;
}
// สลับเฉพาะรายการที่อยู่ในลำดับของครู รายการอื่น (รวมคะแนน เกรด ฯลฯ) อยู่ตำแหน่งเดิม
function sortScoresForStudent(list, pairs) {
  if (!pairs) return list;
  const rank = new Map(pairs.map((p, i) => [String(p[1]).trim(), i]));
  const key = e => String(e.name).trim();
  const moving = list.filter(e => rank.has(key(e))).sort((a, b) => rank.get(key(a)) - rank.get(key(b)));
  let n = 0;
  return list.map(e => rank.has(key(e)) ? moving[n++] : e);
}

// คะแนนรวมของนักเรียน เก็บเป็นรายการหนึ่งในตาราง visibility ของห้อง ให้หน้านักเรียนอ่านไปแสดงเป็นแท็บ "รวมคะแนน"
// รูปแบบ: __total__:<เวลา>:<JSON {รหัสย่อของนักเรียน: คะแนนรวม}>  (ไม่เก็บรหัสนักเรียนตรง ๆ)
window.ScoreTotals = (function () {
  const PREFIX = '__total__:';
  function hash(text) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const keyOf = (subject, room, id) => hash(String(subject) + ':' + String(room) + ':' + String(id).trim());
  function read(hidden) {
    let best = null;
    (hidden || []).forEach(t => {
      const m = String(t).match(/^__total__:(\d+):(.*)$/);
      if (!m) return;
      try {
        const obj = JSON.parse(m[2]);
        if (obj && typeof obj === 'object' && (!best || Number(m[1]) > best.time)) best = { time: Number(m[1]), obj: obj };
      } catch (e) {}
    });
    return best ? best.obj : {};
  }
  function fullOf(hidden) {
    const v = read(hidden).__full;
    return Number(v) > 0 ? Number(v) : null;
  }
  function forStudent(hidden, subject, room, id) {
    const v = read(hidden)[keyOf(subject, room, id)];
    return v === undefined || v === null || v === '' ? null : Number(v);
  }
  let queue = Promise.resolve();
  let timer = null;
  async function publish(room, totalsById) {
    const obj = {};
    Object.keys(totalsById).forEach(id => {
      if (id === '__full') { if (Number(totalsById[id]) > 0) obj.__full = Math.round(totalsById[id] * 100) / 100; return; }
      obj[keyOf(room.subject, room.room, id)] = Math.round(totalsById[id] * 100) / 100;
    });
    const call = (title, on) => supabaseRpc('dash_teacher_set_score_visibility', {
      p_token: sessionStorage.getItem('teacherToken') || '',
      p_subject: room.subject, p_room: String(room.room), p_col_title: title, p_is_hidden: on
    }).then(res => { if (res && res.success === false) throw new Error(res.message || 'บันทึกไม่สำเร็จ'); });
    const vis = await supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) });
    if (!vis || !Array.isArray(vis.hidden)) throw new Error('โหลดข้อมูลไม่สำเร็จ');
    const old = read(vis.hidden);
    if (JSON.stringify(old) === JSON.stringify(obj)) return;
    const entry = PREFIX + Date.now() + ':' + JSON.stringify(obj);
    await call(entry, true);
    const after = await supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) });
    const all = ((after && after.hidden) || []).map(String);
    if (all.indexOf(entry) === -1) throw new Error('เซิร์ฟเวอร์ไม่ได้เก็บคะแนนรวมไว้');
    await Promise.all(all.filter(t => t.startsWith(PREFIX) && t !== entry).map(t => call(t, false)));
  }
  // compute(room) -> Promise<{id: total}>  (ผู้เรียกกำหนดวิธีคิด)
  function schedule(room, compute) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      queue = queue.then(async function () {
        const totals = await compute(room);
        if (totals) await publish(room, totals);
      }).catch(function (e) { console.warn('เก็บคะแนนรวมไม่สำเร็จ', e); });
    }, 2500);
  }
  function now(room, compute) {
    queue = queue.then(async function () {
      const totals = await compute(room);
      if (totals) await publish(room, totals);
    }).catch(function (e) { console.warn('เก็บคะแนนรวมไม่สำเร็จ', e); });
    return queue;
  }
  return { now: now, read: read, forStudent: forStudent, fullOf: fullOf, schedule: schedule, key: keyOf };
})();

// ค่าติ๊กช่องรวมคะแนนของแต่ละห้อง เก็บบนเซิร์ฟเวอร์ (รายการ __sum__:<เวลา>:<JSON>) ใช้ได้ทุกเครื่อง
window.SumCfg = (function () {
  const PREFIX = '__sum__:';
  const lsKey = room => 'teacherScoreSumCfg:' + room.subject + ':' + room.room;
  let queue = Promise.resolve();
  function read(hidden) {
    let best = null;
    (hidden || []).forEach(t => {
      const m = String(t).trim().match(/^__sum__:(\d+):(.*)$/);
      if (!m) return;
      try {
        const o = JSON.parse(m[2]);
        if (o && typeof o === 'object' && (!best || Number(m[1]) > best.time)) best = { time: Number(m[1]), obj: o };
      } catch (e) {}
    });
    return best ? best.obj : null;
  }
  function save(room, cfg) {
    const run = async function () {
      const call = (title, on) => supabaseRpc('dash_teacher_set_score_visibility', {
        p_token: sessionStorage.getItem('teacherToken') || '', p_subject: room.subject, p_room: String(room.room),
        p_col_title: title, p_is_hidden: on
      }).then(res => { if (res && res.success === false) throw new Error(res.message || 'บันทึกไม่สำเร็จ'); });
      const entry = PREFIX + Date.now() + ':' + JSON.stringify(cfg);
      await call(entry, true);
      const vis = await supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) });
      const all = ((vis && vis.hidden) || []).map(String);
      if (all.indexOf(entry) === -1) throw new Error('เซิร์ฟเวอร์ไม่ได้เก็บค่ารวมคะแนนไว้');
      await Promise.all(all.filter(t => t.startsWith(PREFIX) && t !== entry).map(t => call(t, false)));
    };
    queue = queue.then(run).catch(e => console.warn('เก็บค่ารวมคะแนนไม่สำเร็จ', e));
    return queue;
  }
  // เซิร์ฟเวอร์มีค่า -> ใช้ค่านั้น / ไม่มี แต่เครื่องนี้มี -> ส่งขึ้นเซิร์ฟเวอร์
  function prime(room, hidden) {
    const s = read(hidden);
    try {
      if (s) { localStorage.setItem(lsKey(room), JSON.stringify(s)); return; }
      const local = JSON.parse(localStorage.getItem(lsKey(room)) || 'null');
      if (local) save(room, local);
    } catch (e) {}
  }
  return { read: read, prime: prime, save: save };
})();

// ที่เก็บค่าทั่วไปบนเซิร์ฟเวอร์ ต่อห้อง ต่อชื่อ: รายการ __kv_<ชื่อ>__:<เวลา>:<JSON> ในตาราง visibility (นักเรียนอ่านได้ จึงห้ามใส่รหัสนักเรียนตรง ๆ)
// อ่านแบบ sync จากแคช (ถ้ายังไม่ได้โหลดจากเซิร์ฟเวอร์ใช้ค่าในเบราว์เซอร์ก่อน) / โหลดครั้งแรกถ้าเซิร์ฟเวอร์ว่างแต่เครื่องนี้มี จะส่งขึ้นเซิร์ฟเวอร์ให้
window.RoomKV = (function () {
  const cache = {};
  let queue = Promise.resolve();
  const ck = (room, name) => name + '|' + room.subject + ':' + String(room.room);
  const prefix = name => '__kv_' + name + '__:';
  const ls = (room, name) => 'roomKV:' + ck(room, name);
  function read(hidden, name) {
    const re = new RegExp('^__kv_' + name + '__:(\\d+):(.*)$');
    let best = null;
    (hidden || []).forEach(t => {
      const m = String(t).trim().match(re);
      if (!m) return;
      try {
        const o = JSON.parse(m[2]);
        if (o && typeof o === 'object' && (!best || Number(m[1]) > best.time)) best = { time: Number(m[1]), obj: o };
      } catch (e) {}
    });
    return best ? best.obj : null;
  }
  function get(room, name, legacyKey) {
    const k = ck(room, name);
    if (cache[k]) return cache[k];
    try {
      const v = JSON.parse(localStorage.getItem(ls(room, name)) || localStorage.getItem(legacyKey || '__none__') || 'null');
      if (v && typeof v === 'object') return v;
    } catch (e) {}
    return null;
  }
  function rpcSet(room, title, on) {
    return supabaseRpc('dash_teacher_set_score_visibility', {
      p_token: sessionStorage.getItem('teacherToken') || '', p_subject: room.subject, p_room: String(room.room),
      p_col_title: title, p_is_hidden: on
    }).then(res => { if (res && res.success === false) throw new Error(res.message || 'บันทึกไม่สำเร็จ'); });
  }
  function save(room, name, obj) {
    cache[ck(room, name)] = obj;
    try { localStorage.setItem(ls(room, name), JSON.stringify(obj)); } catch (e) {}
    const run = async function () {
      const entry = prefix(name) + Date.now() + ':' + JSON.stringify(obj);
      await rpcSet(room, entry, true);
      const vis = await supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) });
      const all = ((vis && vis.hidden) || []).map(String);
      if (all.indexOf(entry) === -1) throw new Error('เซิร์ฟเวอร์ไม่ได้เก็บค่า ' + name + ' ไว้');
      await Promise.all(all.filter(t => t.startsWith(prefix(name)) && t !== entry).map(t => rpcSet(room, t, false)));
    };
    const result = queue.then(run);
    queue = result.catch(e => console.warn('เก็บค่าไม่สำเร็จ', name, e));
    return queue;
  }
  // ใส่ค่าจากเซิร์ฟเวอร์เข้าแคช คืน true ถ้าค่าเปลี่ยนไปจากที่ใช้อยู่
  function prime(room, hidden, name, legacyKey) {
    const before = JSON.stringify(get(room, name, legacyKey));
    const s = read(hidden, name);
    if (s) {
      cache[ck(room, name)] = s;
      try { localStorage.setItem(ls(room, name), JSON.stringify(s)); } catch (e) {}
      return JSON.stringify(s) !== before;
    }
    const local = get(room, name, legacyKey);
    if (local && Object.keys(local).length) save(room, name, local);
    return false;
  }
  function load(room, name, legacyKey) {
    return supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) })
      .then(vis => { if (vis && Array.isArray(vis.hidden)) prime(room, vis.hidden, name, legacyKey); return get(room, name, legacyKey); })
      .catch(() => get(room, name, legacyKey));
  }
  function update(room, name, edit, legacyKey) {
    const cur = JSON.parse(JSON.stringify(get(room, name, legacyKey) || {}));
    edit(cur);
    return save(room, name, cur);
  }
  function put(room, name, obj) {
    cache[ck(room, name)] = obj;
    try { localStorage.setItem(ls(room, name), JSON.stringify(obj)); } catch (e) {}
  }
  return { read: read, get: get, save: save, put: put, prime: prime, load: load, update: update };
})();

// ผ่าน/ไม่ผ่าน ของช่องคะแนน (ครูเลือกเองได้ทุกช่อง) เก็บเป็น {ชื่อช่อง: คะแนนผ่าน} ต่อห้อง (ใช้ RoomKV ชื่อ passmark)
window.ScorePass = {
  // คืน null = ไม่ต้องแสดงอะไร (ครูไม่ได้ตั้งเกณฑ์ หรือยังไม่มีคะแนนเป็นตัวเลข)
  result: (marks, title, score) => {
    const need = Number(marks && marks[String(title || '').trim()]);
    const text = String(score == null ? '' : score).trim();
    if (!(need > 0) || !/^-?\d+(\.\d+)?$/.test(text)) return null;
    return { need: need, passed: Number(text) >= need };
  },
  badge: pass => {
    const line = document.createElement('p');
    line.style.cssText = 'margin-top:.35rem;display:flex;flex-wrap:wrap;align-items:center;gap:.4rem';
    const tag = document.createElement('span');
    tag.textContent = pass.passed ? 'ผ่าน' : 'ไม่ผ่าน';
    tag.style.cssText = 'padding:.1rem .8rem;border-radius:999px;font-weight:600;' +
      (pass.passed ? 'background:#dcfce7;color:#166534' : 'background:#fee2e2;color:#991b1b');
    const need = document.createElement('span');
    need.textContent = `เกณฑ์ผ่าน ${fmt2(pass.need)} คะแนน`;
    need.style.cssText = 'font-size:.75rem;color:#6b7280';
    line.append(tag, need);
    return line;
  },
  // ป๊อปอัปคะแนน: หัวข้อป๊อปอัปคือชื่อช่องคะแนนที่ครูดึงมาส่ง
  popup: (marks, title, value) => {
    const old = document.getElementById('studentPopup-pass');
    if (old) old.remove();
    const pass = window.ScorePass.result(marks, title, value);
    if (!pass) return;
    const line = window.ScorePass.badge(pass);
    line.id = 'studentPopup-pass';
    line.style.justifyContent = 'center';
    line.style.fontSize = '1.15rem';
    document.getElementById('studentPopup-value').insertAdjacentElement('afterend', line);
  }
};

// คะแนนเต็มของแต่ละช่องคะแนน เก็บเป็นรายการหนึ่งในตาราง visibility ของห้อง (นักเรียนอ่านได้)
// รูปแบบ: __full__:<เวลา>:<JSON [[ชื่อช่อง, คะแนนเต็ม], ...]>
window.ScoreFull = (function () {
  const PREFIX = '__full__:';
  const cache = {};
  let queue = Promise.resolve();
  const key = room => room.subject + ':' + String(room.room);
  const norm = t => String(t == null ? '' : t).trim();
  function read(hidden) {
    let best = null;
    (hidden || []).forEach(t => {
      const m = norm(t).match(/^__full__:(\d+):(.*)$/);
      if (!m) return;
      try {
        const pairs = JSON.parse(m[2]);
        if (Array.isArray(pairs) && (!best || Number(m[1]) > best.time)) best = { time: Number(m[1]), pairs: pairs };
      } catch (e) {}
    });
    const map = new Map();
    (best ? best.pairs : []).forEach(p => {
      if (Array.isArray(p) && Number(p[1]) > 0) map.set(norm(p[0]), Number(p[1]));
    });
    return map;
  }
  function prime(room, hidden) { cache[key(room)] = read(hidden); return cache[key(room)]; }
  function get(room, title) {
    const m = cache[key(room)];
    const v = m && m.get(norm(title));
    return v > 0 ? v : null;
  }
  function load(room) {
    return supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) })
      .then(vis => {
        if (!vis || !Array.isArray(vis.hidden)) throw new Error('โหลดคะแนนเต็มไม่สำเร็จ');
        return prime(room, vis.hidden);
      });
  }
  function change(room, edit) {
    const run = async function () {
      function set(title, on) {
        return supabaseRpc('dash_teacher_set_score_visibility', {
          p_token: sessionStorage.getItem('teacherToken') || '',
          p_subject: room.subject, p_room: String(room.room),
          p_col_title: title, p_is_hidden: on
        }).then(res => {
          if (res && res.success === false) throw new Error(res.message || 'บันทึกไม่สำเร็จ');
        });
      }
      const map = new Map(await load(room));
      const before = JSON.stringify(Array.from(map));
      edit(map);
      if (JSON.stringify(Array.from(map)) === before) return;
      const entry = PREFIX + Date.now() + ':' + JSON.stringify(Array.from(map));
      await set(entry, true);
      const vis = await supabaseRpc('dash_get_score_visibility', { p_subject: room.subject, p_room: String(room.room) });
      const all = ((vis && vis.hidden) || []).map(String);
      if (all.indexOf(entry) === -1) throw new Error('เซิร์ฟเวอร์ไม่ได้เก็บคะแนนเต็มไว้');
      await Promise.all(all.filter(t => t.startsWith(PREFIX) && t !== entry).map(t => set(t, false)));
      prime(room, [entry]);
      try { if (window.__scheduleTotals) window.__scheduleTotals(room); } catch (e) {}
    };
    const result = queue.then(run);
    queue = result.catch(() => {});
    return result;
  }
  return {
    read: read, prime: prime, get: get, load: load,
    set: (room, title, value) => change(room, m => {
      if (Number(value) > 0) m.set(norm(title), Number(value)); else m.delete(norm(title));
    }),
    rename: (room, from, to) => change(room, m => {
      const v = m.get(norm(from));
      if (v) { m.delete(norm(from)); m.set(norm(to), v); }
    })
  };
})();

// =====================================================
// TEACHER LOGIN SYSTEM (SUPABASE RPC)
// =====================================================

function initTeacherLogin() {
  if (window.teacherLoginInitialized) return;
  window.teacherLoginInitialized = true;

  const loginForm = document.getElementById("teacher-login-form");
  const usernameInput = document.getElementById("teacher-username");
  const passwordInput = document.getElementById("teacher-password");
  const messageBox = document.getElementById("teacher-login-message");
  const modal = document.getElementById("teacher-login-modal");

  if (!loginForm || !usernameInput || !passwordInput || !messageBox) {
    console.error("ไม่พบองค์ประกอบ HTML ของระบบเข้าสู่ระบบครู");
    return;
  }

  function setMessage(message, color) {
    messageBox.textContent = message;
    messageBox.style.color = color || "#444";
  }

  let isSubmitting = false;

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSubmitting) return;

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
      setMessage("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน", "#dc2626");
      return;
    }

    isSubmitting = true;
    setMessage("กำลังตรวจสอบบัญชีครู...", "#2563eb");

    try {
      const data = await supabaseRpc("dash_teacher_login", {
        p_username: username,
        p_password: password
      });

      if (data && data.success === true && data.token) {
        try {
          sessionStorage.setItem("teacherToken", data.token);
          sessionStorage.setItem("teacherUsername", data.username || "");
          sessionStorage.setItem("teacherRole", data.role || "");
          sessionStorage.setItem(
            "teacherPermissions",
            JSON.stringify(data.permissions || [])
          );
        } catch (error) {
          setMessage("ไม่สามารถบันทึกข้อมูลการเข้าสู่ระบบได้", "#dc2626");
          return;
        }

        setMessage("เข้าสู่ระบบสำเร็จ", "#16a34a");
        passwordInput.value = "";

        window.dispatchEvent(
          new CustomEvent("teacherLoginSuccess", {
            detail: {
              username: data.username || "",
              role: data.role || "",
              permissions: data.permissions || []
            }
          })
        );

        if (modal) {
          modal.hidden = true;
          modal.style.display = "none";
          modal.classList.add("hidden");
        }

        const backdrop = document.getElementById("teacher-login-backdrop");
        if (backdrop) backdrop.classList.add("hidden");

        const openButton = document.getElementById("teacher-login-open");
        if (openButton) openButton.classList.add("hidden");
      } else {
        setMessage(
          (data && data.message) || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
          "#dc2626"
        );
        passwordInput.value = "";
      }
    } catch (error) {
      setMessage(error.message || "ไม่สามารถเชื่อมต่อระบบเข้าสู่ระบบได้", "#dc2626");
      passwordInput.value = "";
    } finally {
      isSubmitting = false;
    }
  });

  // ==========================================
  // TEACHER DASHBOARD - WORK SUMMARY
  // ==========================================

  window.renderTeacherWorkSummary = function(summary) {
    summary = summary || {};
    const elements = {
      totalWork: "teacher-overview-total-work",
      submitted: "teacher-overview-submitted",
      missing: "teacher-overview-missing",
      late: "teacher-overview-late",
      no_permission: "teacher-overview-no-permission"
    };

    Object.keys(elements).forEach(function(key) {
      const element = document.getElementById(elements[key]);
      if (element) {
        element.textContent = Number(summary[key] || 0).toLocaleString("th-TH");
      }
    });
  };

  window.teacherSubjectLabels = {};
  window.teacherSubjectLabel = function(subject) {
    return window.teacherSubjectLabels[subject] || subject;
  };

  // ลำดับวิชาที่ต้องการ: สังคมศึกษา -> ประวัติศาสตร์ -> อื่น ๆ
  window.teacherSubjectRank = function(subject) {
    const label = String(window.teacherSubjectLabel(subject) || subject || "").trim();
    const i = ["สังคมศึกษา", "ประวัติศาสตร์"].indexOf(label);
    return i < 0 ? 99 : i;
  };

  // เรียงห้อง: สังคมศึกษาก่อน แล้วประวัติศาสตร์ ห้องน้อยไปมาก
  window.compareRooms = function (a, b) {
    return window.teacherSubjectRank(a.subject) - window.teacherSubjectRank(b.subject) ||
      String(a.subject).localeCompare(String(b.subject)) ||
      String(a.room).localeCompare(String(b.room), "th", { numeric: true });
  };

  window.renderTeacherRoomButtons = function(rooms) {
    const grid = document.getElementById("teacher-room-grid");
    if (!grid) return;
    grid.replaceChildren();

    const order = [];
    const groups = {};
    rooms.forEach(function(room) {
      if (!groups[room.subject]) { groups[room.subject] = []; order.push(room.subject); }
      groups[room.subject].push(room);
    });

    order.sort(function(x, y) { return window.teacherSubjectRank(x) - window.teacherSubjectRank(y); });
    order.forEach(function(subjectKey) {
      const list = groups[subjectKey].slice().sort(function (a, b) {
        const x = parseFloat(a.room), y = parseFloat(b.room);
        if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
        return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
      });
      const section = document.createElement("div");
      section.className = "teacher-room-group";

      const heading = document.createElement("h3");
      heading.className = "teacher-room-group-title";
      heading.textContent = window.teacherSubjectLabel(subjectKey);
      const count = document.createElement("span");
      count.textContent = list.length + " ห้อง";
      const sumBtn = document.createElement("button");
      sumBtn.type = "button";
      sumBtn.className = "ss-open";
      sumBtn.dataset.subject = subjectKey;
      sumBtn.textContent = "สรุปที่นักเรียนเห็น";
      sumBtn.style.cssText = "margin-left:auto;margin-right:12px;padding:.2rem .8rem;border-radius:999px;border:1px solid #c4b5fd;background:#fff;color:#5b3fd6;font-size:.8rem;font-weight:600";
      heading.append(sumBtn, count);
      section.appendChild(heading);

      const row = document.createElement("div");
      row.className = "grid grid-cols-1 gap-3 md:grid-cols-2";

      list.forEach(function(room, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "teacher-room-button rounded-2xl border border-purple-100 bg-white p-5 text-left shadow-sm transition hover:border-purple-400 hover:bg-purple-50" +
          (list.length % 2 === 1 && index === list.length - 1 ? " md:col-span-2" : "");
        button.dataset.subject = room.subject;
        button.dataset.room = room.room;

        const line = document.createElement("span");
        line.className = "flex items-center justify-between";
        const title = document.createElement("span");
        title.className = "block text-lg font-bold text-gray-800";
        title.textContent = "ห้อง " + (room.roomLabel || room.room);
        const arrow = document.createElement("span");
        arrow.className = "text-2xl text-purple-500";
        arrow.textContent = "›";
        line.append(title, arrow);
        button.appendChild(line);
        row.appendChild(button);
      });

      section.appendChild(row);
      grid.appendChild(section);
    });
  };

  window.updateTeacherOverviewTitle = function() {
    const title = document.getElementById("teacher-overview-title");
    if (!title) return;

    const selected = window.teacherSelectedRoom;
    if (selected) {
      title.textContent =
        "สถิติงาน" +
        window.teacherSubjectLabel(selected.subject) +
        " ห้อง " + selected.room;
    } else {
      title.textContent = "สถานะงานทุกห้อง";
    }
  };

  window.renderCurrentTeacherSummary = function() {
    const selected = window.teacherSelectedRoom;
    if (selected) {
      const rooms = window.teacherRoomData || [];
      const roomData = rooms.find(function(item) {
        return String(item.subject || "").trim() === String(selected.subject || "").trim() &&
          String(item.room || "").trim() === String(selected.room || "").trim();
      });
      if (roomData) {
        window.renderTeacherWorkSummary(roomData.workSummary);
      }
    } else {
      window.renderTeacherWorkSummary(window.teacherOverviewSummary);
    }
    window.updateTeacherOverviewTitle();
  };

  let overviewLoading = false;

  async function requestTeacherOverview() {
    const token = sessionStorage.getItem("teacherToken");
    if (!token || overviewLoading) return;

    overviewLoading = true;
    try {
      const data = await supabaseRpc("dash_teacher_get_overview", { p_token: token });
      if (!data || !data.success) {
        const grid = document.getElementById("teacher-room-grid");
        if (grid) grid.textContent = (data && data.message) || "โหลดรายการห้องไม่สำเร็จ";
        return;
      }

      window.teacherSubjectLabels = data.subjectLabels || {};
      window.renderTeacherRoomButtons(data.rooms || []);
      window.teacherRoomData = data.rooms || [];
      // ส่งคะแนนรวม/คะแนนเต็มของทุกห้องให้นักเรียน (ครั้งเดียวต่อการเปิดหน้า)
      if (!window.__totalsAllPublished && window.teacherRoomData.length) {
        window.__totalsAllPublished = true;
        setTimeout(function () {
          (window.teacherRoomData || []).reduce(function (p, r) {
            return p.then(function () { return window.__publishTotalsNow ? window.__publishTotalsNow({ subject: r.subject, room: r.room }) : null; });
          }, Promise.resolve());
        }, 3000);
      }
      window.teacherOverviewSummary = data.workSummary || {};
      window.renderCurrentTeacherSummary();

      const totalElement = document.getElementById("teacher-total-students");
      if (totalElement) {
        totalElement.textContent = Number(data.totalStudents || 0).toLocaleString("th-TH");
      }

      (data.rooms || []).forEach(function(room) {
        const button = document.querySelector(
          '.teacher-room-button[data-subject="' + room.subject + '"][data-room="' + room.room + '"]'
        );
        if (!button) return;

        let count = button.querySelector(".teacher-room-count");
        if (!count) {
          count = document.createElement("span");
          count.className = "teacher-room-count";
          count.style.display = "block";
          count.style.fontSize = "13px";
          count.style.color = "#64748b";
          count.style.marginTop = "5px";

          const title = button.querySelector(".text-lg");
          if (title) title.insertAdjacentElement("afterend", count);
        }

        count.textContent = Number(room.students || 0).toLocaleString("th-TH") + " คน";
      });

      if (window.teacherSelectedRoom) {
        window.refreshTeacherRoomDetail();
      }
    } catch (error) {
      console.error("ไม่สามารถเรียกข้อมูลภาพรวมได้", error);
      const grid = document.getElementById("teacher-room-grid");
      if (grid) grid.textContent = error.message || "โหลดรายการห้องไม่สำเร็จ";
    } finally {
      overviewLoading = false;
    }
  }

  window.__refreshOverview = requestTeacherOverview;

  window.addEventListener("teacherLoginSuccess", function() {
    requestTeacherOverview();
  });

  const overviewRefreshButton = document.getElementById("teacher-overview-refresh");
  if (overviewRefreshButton) {
    overviewRefreshButton.addEventListener("click", async function() {
      if (overviewLoading) return;
      overviewRefreshButton.disabled = true;
      overviewRefreshButton.textContent = "กำลังโหลด...";
      try {
        await requestTeacherOverview();
      } finally {
        overviewRefreshButton.disabled = false;
        overviewRefreshButton.textContent = "รีเฟรชข้อมูล";
      }
    });
  }

  window.refreshTeacherRoomDetail = function() {
    const selected = window.teacherSelectedRoom;
    if (!selected) return;

    const rooms = window.teacherRoomData || [];
    const selectedRoom = rooms.find(function(item) {
      return String(item.subject || "").trim() === String(selected.subject || "").trim() &&
        String(item.room || "").trim() === String(selected.room || "").trim();
    });

    if (!selectedRoom) return;

    const students = selectedRoom.studentList || [];
    const roomTotal = document.getElementById("teacher-room-total");
    const studentList = document.getElementById("teacher-student-list");
    const emptyMessage = document.getElementById("teacher-student-empty");

    if (roomTotal) {
      roomTotal.textContent = "นักเรียน " + students.length + " คน";
    }

    if (studentList) {
      studentList.replaceChildren();
      students.forEach(function(student, index) {
        const tr = document.createElement("tr");
        [
          index + 1,
          student.id || "-",
          student.name || "-",
          student.nickname || "-"
        ].forEach(function(value) {
          const td = document.createElement("td");
          td.className = "px-3 py-3 text-gray-700";
          td.textContent = value;
          tr.appendChild(td);
        });
        studentList.appendChild(tr);
      });
    }

    if (emptyMessage) {
      emptyMessage.classList.toggle("hidden", students.length > 0);
    }

    window.renderCurrentTeacherSummary();
  };
}

function startTeacherLoginSystem() {
  initTeacherLogin();

  const openButton = document.getElementById("teacher-login-open");
  const modal = document.getElementById("teacher-login-modal");
  const closeButton = document.getElementById("teacher-login-close");
  const backdrop = document.getElementById("teacher-login-backdrop");

  if (openButton && modal) {
    openButton.addEventListener("click", function () {
      modal.hidden = false;
      modal.style.display = "flex";
      modal.classList.remove("hidden");
      const bd = document.getElementById("teacher-login-backdrop");
      if (bd) bd.classList.remove("hidden");
    });
  }
  if (closeButton && modal) {
    closeButton.addEventListener("click", function () {
      modal.hidden = true;
      modal.style.display = "none";
      modal.classList.add("hidden");
    });
  }
  if (backdrop && modal) {
    backdrop.addEventListener("click", function () {
      modal.hidden = true;
      modal.style.display = "none";
      modal.classList.add("hidden");
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startTeacherLoginSystem);
} else {
  startTeacherLoginSystem();
}


// ==========================================
// TEACHER DASHBOARD - เปิดหน้าครูหลังเข้าสู่ระบบ
// ==========================================

(function () {
  window.addEventListener("teacherLoginSuccess", function (event) {
    const dashboard = document.getElementById("teacher-dashboard");
    if (!dashboard) return;
    dashboard.classList.remove("hidden");
    const welcome = document.getElementById("teacher-welcome");
    if (welcome) {
      welcome.textContent =
        "ยินดีต้อนรับ " + ((event.detail || {}).username || "ครูผู้สอน");
    }
    const studentMain = document.querySelector("main");
    if (studentMain) studentMain.classList.add("hidden");
    window.scrollTo(0, 0);
  });

  document.addEventListener("click", function (event) {
    const button = event.target.closest ? event.target.closest(".teacher-room-button") : null;

    if (button) {
      const subject = button.dataset.subject;
      const room = button.dataset.room;

      window.teacherSelectedRoom = { subject: subject, room: room };

      const rooms = window.teacherRoomData || [];
      const selectedRoom = rooms.find(function (item) {
        return String(item.subject || "").trim() === String(subject || "").trim() &&
          String(item.room || "").trim() === String(room || "").trim();
      });

      const detail = document.getElementById("teacher-room-detail");
      const selectionSection = document.getElementById("teacher-room-selection");
      const subjectLabel = document.getElementById("teacher-room-subject");
      const roomTitle = document.getElementById("teacher-room-title");
      const roomTotal = document.getElementById("teacher-room-total");
      const studentList = document.getElementById("teacher-student-list");
      const emptyMessage = document.getElementById("teacher-student-empty");

      if (!selectedRoom) {
        window.teacherSelectedRoom = null;
        alert("ยังไม่มีข้อมูลห้องนี้ กรุณารอสักครู่ หรือกดรีเฟรชข้อมูล");
        return;
      }

      const students = selectedRoom.studentList || [];
      window.renderCurrentTeacherSummary();

      if (subjectLabel) subjectLabel.textContent = window.teacherSubjectLabel(subject);
      if (roomTitle) roomTitle.textContent = "ห้อง " + room;
      if (roomTotal) roomTotal.textContent = "นักเรียน " + students.length + " คน";

      studentList.replaceChildren();
      students.forEach(function (student, index) {
        const tr = document.createElement("tr");
        [
          index + 1,
          student.id || "-",
          student.name || "-",
          student.nickname || "-"
        ].forEach(function (value) {
          const td = document.createElement("td");
          td.className = "px-3 py-3 text-gray-700";
          td.textContent = value;
          tr.appendChild(td);
        });
        studentList.appendChild(tr);
      });

      if (emptyMessage) emptyMessage.classList.toggle("hidden", students.length > 0);
      if (selectionSection) selectionSection.classList.add("hidden");

      detail.classList.remove("hidden");
      // ซ่อนการ์ดอื่น (รวมตารางรายชื่อประวัติการเข้าดู) ให้เสร็จก่อนเลื่อนหน้า
      // ไม่งั้นหน้าจะเลื่อนผ่านรายชื่อยาว ๆ แล้วค้างอยู่กลางหน้าเมื่อรายชื่อถูกซ่อนทีหลัง
      const dashboard = document.getElementById("teacher-dashboard");
      if (dashboard) dashboard.dataset.page = "room";
      document.getElementById("teacher-viewlog-card")?.classList.add("hidden");
      detail.scrollIntoView({ block: "start" });
      return;
    }

    if (event.target.closest && event.target.closest("#teacher-room-back")) {
      const detail = document.getElementById("teacher-room-detail");
      const selection = document.getElementById("teacher-room-selection");

      if (detail) detail.classList.add("hidden");
      if (selection) selection.classList.remove("hidden");

      window.teacherSelectedRoom = null;
      window.renderCurrentTeacherSummary();
      window.scrollTo(0, 0);
    }
  });
})();

// =====================================================
// TEACHER MANAGEMENT MENU
// =====================================================

(function () {
  function showTeacherView(view, shouldScroll = true) {
    const menu = document.getElementById("teacher-management-menu");
    const jobs = document.getElementById("teacher-jobs-view");
    const scores = document.getElementById("teacher-scores-view");

    if (!menu || !jobs || !scores) return;

    document.getElementById("teacher-messages-view")?.classList.toggle("hidden", view !== "messages");

    const detail = document.getElementById("teacher-room-detail");
    if (detail) detail.dataset.view = view;

    menu.classList.toggle("hidden", view !== "menu");
    jobs.classList.toggle("hidden", view !== "jobs");
    scores.classList.toggle("hidden", view !== "scores");

    if (shouldScroll) window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!target.closest) return;

    if (target.closest("#teacher-open-jobs")) showTeacherView("jobs");
    if (target.closest("#teacher-open-scores")) showTeacherView("scores");
    if (target.closest("#teacher-open-messages")) showTeacherView("messages");
    if (
      target.closest("#teacher-messages-back") ||
      target.closest("#teacher-jobs-back") ||
      target.closest("#teacher-scores-back") ||
      target.closest("#teacher-room-back")
    ) {
      showTeacherView("menu");
    }
  });
})();


// =====================================================
// TEACHER DASHBOARD - WORK & SCORE MANAGEMENT (SUPABASE)
// =====================================================

(function () {
  let lastWork = null;
  let lastScores = null;

  function downloadCsvFile(filename, rows) {
    const csv = "\uFEFF" + rows.map(function (row) {
      return row.map(function (val) {
        const str = String(val == null ? "" : val).replace(/"/g, '""');
        return '"' + str + '"';
      }).join(",");
    }).join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function getRoomDisplayLabel(room) {
    const found = (window.teacherRoomData || []).find(function (item) {
      return String(item.subject || "").trim() === String(room.subject || "").trim() &&
        String(item.room || "").trim() === String(room.room || "").trim();
    });
    return (found && found.roomLabel) ? String(found.roomLabel) : String(room.room || "");
  }

  function safeFilePart(text) {
    return String(text || "").trim().replace(/[\/\\:*?"<>|\s]+/g, "_");
  }

  // หัวคอลัมน์ในไฟล์ส่งออก: ใส่คะแนนเต็มต่อท้าย เช่น "แผนที่ (เต็ม 8)"
  function exportTitle(col) {
    const f = lastScores && window.ScoreFull ? window.ScoreFull.get(lastScores.room, col.title) : null;
    return f && !isFormulaColTitle(col.title) ? col.title + " (เต็ม " + fmt2(f) + ")" : col.title;
  }
  // หน้าต่างให้เลือกว่าจะส่งออกช่องไหนบ้าง แล้วเรียก run(รายการ id ที่เลือก)
  function pickExportCols(run) {
    if (!lastScores || !(lastScores.columns || []).length) { run(null); return; }
    const cols = lastScores.columns;
    const layer = document.createElement("div");
    layer.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(30,20,60,.45);display:flex;align-items:center;justify-content:center;padding:1rem";
    const box = document.createElement("div");
    box.style.cssText = "background:#fff;border-radius:1.1rem;max-width:26rem;width:100%;max-height:85vh;display:flex;flex-direction:column;padding:1.1rem;box-shadow:0 10px 40px rgba(0,0,0,.25)";
    const h = document.createElement("h3");
    h.textContent = "เลือกช่องที่จะส่งออก"; h.style.cssText = "font-weight:700;font-size:1.05rem;margin-bottom:.6rem;color:#1f2937";
    const bar = document.createElement("div"); bar.style.cssText = "display:flex;gap:.8rem;margin-bottom:.5rem;font-size:.85rem";
    const list = document.createElement("div"); list.style.cssText = "overflow:auto;display:flex;flex-direction:column;gap:.35rem;margin-bottom:.8rem";
    const boxes = cols.map(function (c) {
      const l = document.createElement("label"); l.style.cssText = "display:flex;align-items:center;gap:.5rem;padding:.4rem .6rem;border:1px solid #e5e0f5;border-radius:.6rem;cursor:pointer;font-size:.9rem";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = true; cb.value = String(c.id);
      const sp = document.createElement("span"); sp.textContent = exportTitle(c);
      l.append(cb, sp); list.appendChild(l); return cb;
    });
    function link(text, fn) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.style.cssText = "color:#6d28d9;font-weight:600";
      b.onclick = fn; bar.appendChild(b);
    }
    link("เลือกทั้งหมด", function () { boxes.forEach(function (c) { c.checked = true; }); });
    link("ล้าง", function () { boxes.forEach(function (c) { c.checked = false; }); });
    const act = document.createElement("div"); act.style.cssText = "display:flex;justify-content:flex-end;gap:.5rem";
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = "ยกเลิก";
    cancel.style.cssText = "padding:.5rem 1rem;border:1.5px solid #ddd6fe;border-radius:999px;color:#6d28d9";
    const ok = document.createElement("button"); ok.type = "button"; ok.textContent = "ส่งออก";
    ok.style.cssText = "padding:.5rem 1.2rem;border-radius:999px;background:#6d28d9;color:#fff;font-weight:600";
    cancel.onclick = function () { layer.remove(); };
    ok.onclick = function () {
      const ids = boxes.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (!ids.length) { alert("เลือกอย่างน้อย 1 ช่อง"); return; }
      layer.remove();
      run(ids.length === cols.length ? null : new Set(ids));
    };
    act.append(cancel, ok);
    box.append(h, bar, list, act); layer.appendChild(box);
    layer.addEventListener("click", function (e) { if (e.target === layer) layer.remove(); });
    document.body.appendChild(layer);
  }

  // ช่องกรอกที่เกินคะแนนเต็มขึ้นกรอบแดง
  function checkOverFull(input) {
    const r = window.teacherSelectedRoom;
    const f = r && window.ScoreFull ? window.ScoreFull.get(r, input.dataset.fullTitle) : null;
    const over = f && input.value !== "" && Number(input.value) > f;
    input.style.borderColor = over ? "#dc2626" : "";
    input.style.background = over ? "#fef2f2" : "";
    input.style.color = over ? "#b91c1c" : "";
    input.title = over ? "เกินคะแนนเต็ม " + f : "";
  }
  window.__scoreOverCheck = function () {
    document.querySelectorAll("#teacher-scores-body input[data-full-title]").forEach(checkOverFull);
  };

  function ensureExportButton(id, anchorId, fallbackContainer, onClick) {
    let btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "teacher-tool-button dl-btn";
      btn.textContent = "ส่งออก Excel (.csv)";
      const anchor = document.getElementById(anchorId);
      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(btn, anchor);
      } else if (fallbackContainer && fallbackContainer.parentElement) {
        const bar = document.createElement("div");
        bar.className = "mb-3 flex justify-end";
        bar.appendChild(btn);
        fallbackContainer.parentElement.insertBefore(bar, fallbackContainer);
      }
    }
    btn.onclick = onClick;
    return btn;
  }


  // ===================================================
  // PDF: สีตามสถานะ/คะแนน
  // ===================================================
  const PDF_STATUS = {
    missing:       { bg: "#ffffff", fg: "#374151", mark: "",        label: "ยังไม่ส่ง" },
    submitted:     { bg: "#93c47d", fg: "#1f2937", mark: "ส่ง",     label: "ส่งแล้ว" },
    late:          { bg: "#ffe599", fg: "#78350f", mark: "ช้า",     label: "ส่งช้า" },
    absent:        { bg: "#e06666", fg: "#ffffff", mark: "ขาด",     label: "ไม่มาโรงเรียน" },
    no_permission: { bg: "#000000", fg: "#ffffff", mark: "—",       label: "ไม่มีสิทธิ์ส่ง" }
  };

  function pdfHeaderInfo(room) {
    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
    return { subj: subj, roomLabel: getRoomDisplayLabel(room) };
  }

  function exportTeacherWorkPdf() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const assignments = lastWork.assignments || [];
    const info = pdfHeaderInfo(lastWork.room);

    const headers = [{ t: "เลขที่" }, { t: "รหัส" }, { t: "ชื่อ-นามสกุล" }]
      .concat(assignments.map(function (a) { return { t: a.title, vertical: true }; }))
      .concat([{ t: "ส่งแล้ว", vertical: true }, { t: "ส่งช้า", vertical: true }, { t: "ยังไม่ส่ง", vertical: true }]);

    const rows = lastWork.students.map(function (student) {
      let done = 0, late = 0, miss = 0;
      const cells = [
        { t: studentNumber(student) },
        { t: student.id || "" },
        { t: student.name || "", left: true }
      ];
      assignments.forEach(function (a) {
        const raw = (student.statuses || [])[Number(a.column) - 5] || "missing";
        const st = PDF_STATUS[raw] || PDF_STATUS.missing;
        if (raw === "submitted") done++;
        else if (raw === "late") late++;
        else if (raw === "missing" || raw === "absent") miss++;
        const dl = Number((student.deltas || [])[Number(a.column) - 5] || 0);
        cells.push({ t: st.mark + (raw === "submitted" && dl ? (dl > 0 ? "+" : "") + dl : ""), bg: st.bg, fg: st.fg });
      });
      cells.push({ t: done }, { t: late }, { t: miss, fg: miss ? "#b91c1c" : "#111" });
      return cells;
    });

    window.__printPdf({
      title: "ตารางส่งงาน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "นักเรียน " + lastWork.students.length + " คน · งานทั้งหมด " + assignments.length + " รายการ",
      legend: Object.keys(PDF_STATUS).map(function (k) {
        return { bg: PDF_STATUS[k].bg, text: PDF_STATUS[k].label + (PDF_STATUS[k].mark ? " (" + PDF_STATUS[k].mark + ")" : "") };
      }),
      headers: headers,
      rows: rows,
      note: "ช่องสีแสดงสถานะการส่งงานเหมือนในระบบ — ในหน้าต่างพิมพ์ให้เลือกปลายทาง “บันทึกเป็น PDF” และเปิดตัวเลือก “กราฟิกพื้นหลัง” ถ้ามี"
    });
  }

  function exportTeacherScoresPdf(sel) {
    if (!lastScores || !Array.isArray(lastScores.students) || lastScores.students.length === 0) {
      alert("ยังไม่มีข้อมูลคะแนนหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const allColumns = lastScores.columns || [];
    const columns = sel ? allColumns.filter(function (c) { return sel.has(String(c.id)); }) : allColumns;
    const regularCols = allColumns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const cfg = loadSumConfig(lastScores.room, regularCols);
    const includedCols = getIncludedRegularCols(regularCols, cfg);
    const info = pdfHeaderInfo(lastScores.room);

    const hasTotalDb = !!sel || columns.some(function (c) { return isTotalColTitle(c.title); });
    const hasGradeDb = !!sel || columns.some(function (c) { return isGradeColTitle(c.title); });
    const hasNeed4Db = !!sel || columns.some(function (c) { return isNeed4ColTitle(c.title); });

    const headers = [{ t: "เลขที่" }, { t: "รหัส" }, { t: "ชื่อ-นามสกุล" }]
      .concat(columns.map(function (c) { return { t: exportTitle(c), vertical: true }; }));
    if (!hasTotalDb) headers.push({ t: "รวมคะแนน", vertical: true });
    if (!hasGradeDb) headers.push({ t: "เกรด", vertical: true });
    if (!hasNeed4Db) headers.push({ t: "เก็บเกรด 4 เพิ่มอีก", vertical: true });

    const rows = lastScores.students.map(function (student) {
      const total = gradeAwareTotal(lastScores.gb, student, includedCols);
      const grade = calcGradeFromTotal(total);
      const need4 = calcNeed4FromTotal(total);

      const cells = [
        { t: studentNumber(student) },
        { t: student.id || "" },
        { t: student.name || "", left: true }
      ];
      columns.forEach(function (col) {
        if (isTotalColTitle(col.title)) { cells.push({ t: fmt2(total) }); return; }
        if (isGradeColTitle(col.title)) { cells.push({ t: grade }); return; }
        if (isNeed4ColTitle(col.title)) { cells.push({ t: fmt2(need4) }); return; }
        const raw = (student.scores || {})[col.column];
        const str = raw == null ? "" : String(raw).trim();
        cells.push({ t: fmt2(str) });
      });
      if (!hasTotalDb) cells.push({ t: fmt2(total) });
      if (!hasGradeDb) cells.push({ t: grade });
      if (!hasNeed4Db) cells.push({ t: fmt2(need4) });
      return cells;
    });

    window.__printPdf({
      title: "ตารางคะแนน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "นักเรียน " + lastScores.students.length + " คน · ส่งออก " + columns.length + " ช่อง" + (sel ? "" : " (รวมเฉพาะช่องที่เลือกในหน้าจัดการคะแนน)"),
      legend: [],
      headers: headers,
      rows: rows,
      note: ""
    });
  }

  function exportMissingReportPdf() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const assignments = lastWork.assignments || [];
    const info = pdfHeaderInfo(lastWork.room);
    const list = lastWork.students.map(function (st) {
      let done = 0, late = 0, noperm = 0;
      const missTitles = [];
      assignments.forEach(function (a) {
        const raw = (st.statuses || [])[Number(a.column) - 5] || "missing";
        if (raw === "submitted") done++;
        else if (raw === "late") { done++; late++; }
        else if (raw === "no_permission") noperm++;
        else missTitles.push(a.title);
      });
      return { st: st, done: done, late: late, miss: missTitles.length, titles: missTitles, total: assignments.length - noperm };
    }).sort(function (x, y) { return y.miss - x.miss; });

    const rows = list.map(function (r, i) {
      return [
        { t: i + 1 },
        { t: studentNumber(r.st) },
        { t: r.st.name || "", left: true },
        { t: r.done + "/" + r.total },
        { t: r.late },
        { t: r.miss, fg: r.miss ? "#b91c1c" : "#111", bg: r.miss >= 3 ? "#fee2e2" : "" },
        { t: r.titles.join(", "), left: true }
      ];
    });
    window.__printPdf({
      title: "รายงานงานค้างส่งรายคน " + info.subj + " ห้อง " + info.roomLabel,
      subtitle: "เรียงจากค้างมากไปน้อย · งานทั้งหมด " + assignments.length + " รายการ",
      legend: [],
      headers: [{ t: "ที่" }, { t: "เลขที่" }, { t: "ชื่อ-นามสกุล" }, { t: "ส่งแล้ว" }, { t: "ส่งช้า" }, { t: "ค้าง" }, { t: "งานที่ค้าง" }],
      rows: rows,
      note: ""
    });
  }

  async function backupRoomCsv() {
    const room = selectedRoom();
    try {
      exportTeacherWorkExcel();
      const data = await sendTeacherAction("teacher_get_room_scores", room);
      const columns = data.columns || [];
      const students = data.students || [];
      const rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(columns.map(function (c) { return c.title; }))];
      students.forEach(function (s) {
        rows.push([studentNumber(s), s.id || "", s.name || ""].concat(columns.map(function (c) {
          const v = (s.scores || {})[c.column];
          return v == null ? "" : v;
        })));
      });
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      downloadCsvFile("สำรองคะแนน_" + safeFilePart(subj) + "_ห้อง_" + safeFilePart(getRoomDisplayLabel(room)) + ".csv", rows);
    } catch (error) { showError(error); }
  }


  function buildScoreRows(data) {
    const columns = data.columns || [];
    const rows = [["เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"].concat(columns.map(function (c) { return c.title; }))];
    (data.students || []).forEach(function (s) {
      rows.push([studentNumber(s), s.id || "", s.name || ""].concat(columns.map(function (c) {
        const v = (s.scores || {})[c.column];
        return v == null ? "" : v;
      })));
    });
    return rows;
  }

  async function backupAllRooms() {
    const btn = document.getElementById("teacher-backup-all");
    const rooms = (window.teacherRoomData || []).slice();
    if (!rooms.length) { alert("ยังไม่มีรายการห้องเรียน กรุณารอโหลดหรือกดรีเฟรชก่อน"); return; }
    const oldText = btn ? btn.textContent : "";
    if (btn) btn.disabled = true;
    const sheets = [];
    const failed = [];
    try {
      for (let i = 0; i < rooms.length; i++) {
        const room = { subject: rooms[i].subject, room: rooms[i].room };
        const tag = (window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject) + " " + getRoomDisplayLabel(room);
        if (btn) btn.textContent = "กำลังสำรอง " + (i + 1) + "/" + rooms.length + "...";
        try {
          const work = await sendTeacherAction("teacher_get_room_work", room);
          const assignments = work.assignments || [];
          const students = work.students || [];
          sheets.push({ name: "งาน " + tag, rows: buildWorkRows({ room: room, assignments: assignments, students: students }) });
        } catch (e) { failed.push("งาน " + tag + ": " + e.message); }
        try {
          const sc = await sendTeacherAction("teacher_get_room_scores", room);
          sheets.push({ name: "คะแนน " + tag, rows: buildScoreRows(sc) });
        } catch (e) { failed.push("คะแนน " + tag + ": " + e.message); }
      }
      if (btn) btn.textContent = "กำลังดึงผลสอบ...";
      if (window.__examBackupData) {
        try {
          const exams = await window.__examBackupData();
          exams.forEach(function (x) {
            const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(x.subject) : x.subject;
            sheets.push({ name: "สอบ " + x.title + " " + subj + " " + getRoomDisplayLabel({ subject: x.subject, room: x.room }), rows: x.rows });
          });
        } catch (e) { failed.push("ผลสอบ: " + e.message); }
      }
      if (!sheets.length) { alert("สำรองไม่สำเร็จ ไม่พบข้อมูล\n" + failed.join("\n")); return; }

      const stamp = new Date().toISOString().slice(0, 10);
      const index = [["ชีต", "จำนวนแถว (รวมหัวตาราง)"]].concat(sheets.map(function (s) { return [s.name, s.rows.length]; }));
      if (failed.length) { index.push([""], ["ดึงข้อมูลไม่สำเร็จ"]); failed.forEach(function (f) { index.push([f]); }); }

      if (window.XLSX) {
        const wb = XLSX.utils.book_new();
        const used = {};
        function sheetName(raw) {
          let base = String(raw).replace(/[\[\]:*?\/\\]/g, "-").slice(0, 28) || "sheet";
          let name = base, n = 2;
          while (used[name.toLowerCase()]) name = base.slice(0, 26) + "_" + n++;
          used[name.toLowerCase()] = true;
          return name;
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(index), sheetName("สารบัญ"));
        sheets.forEach(function (s) { XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.rows), sheetName(s.name)); });
        XLSX.writeFile(wb, "สำรองทุกห้อง_" + stamp + ".xlsx");
      } else {
        // ไม่มี SheetJS: รวมเป็น CSV ไฟล์เดียว คั่นแต่ละส่วนด้วยแถวหัวข้อ
        let all = index.slice();
        sheets.forEach(function (s) { all.push([""], ["### " + s.name]); all = all.concat(s.rows); });
        downloadCsvFile("สำรองทุกห้อง_" + stamp + ".csv", all);
      }
      if (failed.length) alert("สำรองเสร็จ แต่บางส่วนดึงไม่สำเร็จ:\n" + failed.join("\n"));
    } catch (error) { showError(error); }
    finally { if (btn) { btn.disabled = false; btn.textContent = oldText; } }
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("#teacher-backup-all")) backupAllRooms();
  });


  // ===================================================
  // ส่งข้อความถึงนักเรียนที่ค้างงานทีเดียว
  // ===================================================
  async function getPendingStudents(room, minCount) {
    const work = await sendTeacherAction("teacher_get_room_work", room);
    const assigns = work.assignments || [];
    return (work.students || []).map(function (s) {
      const miss = assigns.filter(function (a) {
        const r = (s.statuses || [])[Number(a.column) - 5] || "missing";
        return r === "missing" || r === "absent";
      }).map(function (a) { return a.title; });
      return { student: s, miss: miss };
    }).filter(function (x) { return x.miss.length >= minCount; });
  }

  function fillPendingTemplate(tpl, item) {
    const names = item.miss.slice(0, 5).join(", ") + (item.miss.length > 5 ? " และอื่น ๆ" : "");
    return tpl.replace(/\{ชื่อ\}/g, item.student.name || "")
      .replace(/\{จำนวน\}/g, String(item.miss.length))
      .replace(/\{งาน\}/g, names);
  }

  function ensurePdfButton(id, afterId, onClick) {
    let btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "teacher-tool-button dl-btn";
      btn.textContent = "ดาวน์โหลด PDF";
      const after = document.getElementById(afterId);
      if (after && after.parentElement) after.insertAdjacentElement("afterend", btn);
    }
    btn.onclick = onClick;
    return btn;
  }

  function buildWorkRows(work) {
    const statusLabels = {
      missing: "ยังไม่ส่ง",
      submitted: "ส่งแล้ว",
      late: "ส่งช้า",
      absent: "ไม่มาโรงเรียน",
      no_permission: "ไม่มีสิทธิ์ส่ง"
    };

    const assignments = work.assignments || [];
    const header = [
      "ลำดับ",
      "เลขที่",
      "รหัสนักเรียน",
      "ชื่อ-นามสกุล"
    ].concat(
      assignments.map(function (a) { return a.title; }),
      ["ส่งตรงเวลา (งาน)", "ส่งช้า (งาน)", "รวมส่งแล้ว (งาน)", "ยังไม่ส่ง/ขาด (งาน)", "ไม่มีสิทธิ์ส่ง (งาน)"]
    );

    const rows = [header];

    work.students.forEach(function (student, index) {
      let submittedCount = 0;
      let lateCount = 0;
      let missingCount = 0;
      let noPermCount = 0;

      const workCells = assignments.map(function (a) {
        const raw = (student.statuses || [])[Number(a.column) - 5] || "missing";
        if (raw === "submitted") submittedCount++;
        else if (raw === "late") lateCount++;
        else if (raw === "no_permission") noPermCount++;
        else missingCount++;
        const dl = Number((student.deltas || [])[Number(a.column) - 5] || 0);
        return (statusLabels[raw] || raw) + (raw === "submitted" && dl ? " " + (dl > 0 ? "+" : "") + dl : "");
      });

      rows.push([
        index + 1,
        studentNumber(student),
        student.id || "",
        student.name || ""
      ].concat(workCells, [
        submittedCount,
        lateCount,
        submittedCount + lateCount,
        missingCount,
        noPermCount
      ]));
    });
    return rows;
  }

  function exportTeacherWorkExcel() {
    if (!lastWork || !Array.isArray(lastWork.students) || lastWork.students.length === 0) {
      alert("ยังไม่มีข้อมูลงานหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }
    const rows = buildWorkRows(lastWork);
    const subjLabel = window.teacherSubjectLabel ? window.teacherSubjectLabel(lastWork.room.subject) : lastWork.room.subject;
    const roomLabel = getRoomDisplayLabel(lastWork.room);
    const filename = "รายการส่งงาน_" + safeFilePart(subjLabel) + "_ห้อง_" + safeFilePart(roomLabel) + ".csv";
    downloadCsvFile(filename, rows);
  }

  // ===================================================
  // FORMULA & SCORE TABLE HELPERS
  // ===================================================

  function isTotalColTitle(title) {
    return /^รวมคะแนน$/i.test(String(title || "").trim());
  }

  function isGradeColTitle(title) {
    return /^เกรด$/i.test(String(title || "").trim());
  }

  function isNeed4ColTitle(title) {
    return /เก็บเกรด\s*4/i.test(String(title || "").trim());
  }

  function isMidColTitle(title) {
    return /^รวมกลางภาค$/i.test(String(title || "").trim());
  }

  function isFinalColTitle(title) {
    return /^รวมปลายภาค$/i.test(String(title || "").trim());
  }

  function isFormulaColTitle(title) {
    return isTotalColTitle(title) || isGradeColTitle(title) || isNeed4ColTitle(title) ||
      isMidColTitle(title) || isFinalColTitle(title);
  }

  // ถ้าห้องนี้ตั้งค่าหน้าตัดเกรดแล้ว ใช้คะแนนรวมจากตัวชี้วัด ไม่อย่างนั้นคิดแบบเดิม
  function gradeAwareTotal(gb, student, includedCols) {
    // รวมคะแนนที่นักเรียนเห็น คิดจากช่องที่ติ๊กไว้เท่านั้น ไม่เกี่ยวกับหน้าตัดเกรด
    return calcTotalScore(student, includedCols);
  }

  function calcTotalScore(student, includedCols) {
    let sum = 0;
    includedCols.forEach(function (col) {
      const raw = (student.scores || {})[col.column];
      const str = raw == null ? "" : String(raw).trim();
      if (str !== "" && /^-?\d+(\.\d+)?$/.test(str)) {
        sum += Number(str);
      }
    });
    return Math.round(sum * 100) / 100;
  }

  // =IF(N4>=80,"4",IF(N4>=75,"3.5",IF(N4>=70,"3",IF(N4>=65,"2.5",IF(N4>=60,"2",IF(N4>=55,"1.5",IF(N4>=50,"1","0")))))))
  function calcGradeFromTotal(total) {
    const n = Number(total) || 0;
    if (n >= 80) return "4";
    if (n >= 75) return "3.5";
    if (n >= 70) return "3";
    if (n >= 65) return "2.5";
    if (n >= 60) return "2";
    if (n >= 55) return "1.5";
    if (n >= 50) return "1";
    return "0";
  }

  // =IF(AND((80-N4)>=0, (80-N4)<=80), 80-N4, 0)
  function calcNeed4FromTotal(total) {
    const n = Number(total) || 0;
    const diff = Math.round((80 - n) * 100) / 100;
    if (diff >= 0 && diff <= 80) return String(diff);
    return "0";
  }

  function getSumConfigKey(room) {
    return "teacherScoreSumCfg:" + room.subject + ":" + room.room;
  }

  function loadSumConfig(room, regularCols) {
    const colIds = regularCols.map(function (c) { return String(c.id); });
    const defaultExcluded = regularCols
      .filter(function (c) { return /ไม่รวม/.test(String(c.title || "")); })
      .map(function (c) { return String(c.id); });

    const fallback = {
      startIdx: 0,
      endIdx: Math.max(0, regularCols.length - 1),
      excludedIds: defaultExcluded
    };

    if (!regularCols.length) return fallback;

    try {
      const saved = JSON.parse(localStorage.getItem(getSumConfigKey(room)) || "null");
      if (!saved) return fallback;
      const excluded = new Set(
        (Array.isArray(saved.excludedIds) ? saved.excludedIds.map(String) : defaultExcluded)
          .filter(function (id) { return colIds.indexOf(id) !== -1; })
      );
      // ค่าเดิมที่เคยเลือกเป็นช่วง: ช่องนอกช่วงถือว่าไม่ถูกติ๊ก
      const startIdx = Math.max(0, Number(saved.startIdx) || 0);
      const endIdx = saved.endIdx == null ? regularCols.length - 1 : Number(saved.endIdx);
      regularCols.forEach(function (c, idx) {
        if (idx < startIdx || idx > endIdx) excluded.add(String(c.id));
      });
      return { startIdx: 0, endIdx: regularCols.length - 1, excludedIds: Array.from(excluded) };
    } catch (e) {
      return fallback;
    }
  }

  function saveSumConfig(room, cfg) {
    try {
      localStorage.setItem(getSumConfigKey(room), JSON.stringify(cfg));
    } catch (e) {}
    if (window.SumCfg) window.SumCfg.save(room, cfg);
    if (window.__scheduleTotals) window.__scheduleTotals(room);
  }

  function getIncludedRegularCols(regularCols, cfg) {
    if (!regularCols.length) return [];
    const excludedSet = new Set((cfg.excludedIds || []).map(String));
    return regularCols.filter(function (col, idx) {
      return idx >= cfg.startIdx && idx <= cfg.endIdx && !excludedSet.has(String(col.id));
    });
  }

  function exportTeacherScoresExcel(sel) {
    if (!lastScores || !Array.isArray(lastScores.students) || lastScores.students.length === 0) {
      alert("ยังไม่มีข้อมูลคะแนนหรือรายชื่อนักเรียนสำหรับส่งออก");
      return;
    }

    const allColumns = lastScores.columns || [];
    const columns = sel ? allColumns.filter(function (c) { return sel.has(String(c.id)); }) : allColumns;
    const regularCols = allColumns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const cfg = loadSumConfig(lastScores.room, regularCols);
    const includedCols = getIncludedRegularCols(regularCols, cfg);

    const hasTotalDb = !!sel || columns.some(function (c) { return isTotalColTitle(c.title); });
    const hasGradeDb = !!sel || columns.some(function (c) { return isGradeColTitle(c.title); });
    const hasNeed4Db = !!sel || columns.some(function (c) { return isNeed4ColTitle(c.title); });

    const extraHeaders = [];
    if (!hasTotalDb) extraHeaders.push("รวมคะแนน");
    if (!hasGradeDb) extraHeaders.push("เกรด");
    if (!hasNeed4Db) extraHeaders.push("เก็บเกรด 4 เพิ่มอีก");

    const header = ["ลำดับ", "เลขที่", "รหัสนักเรียน", "ชื่อ-นามสกุล"]
      .concat(columns.map(exportTitle))
      .concat(extraHeaders);

    const rows = [header];

    lastScores.students.forEach(function (student, index) {
      const total = gradeAwareTotal(lastScores.gb, student, includedCols);
      const grade = calcGradeFromTotal(total);
      const need4 = calcNeed4FromTotal(total);

      const scoreCells = columns.map(function (col) {
        if (isTotalColTitle(col.title)) return fmt2(total);
        if (isGradeColTitle(col.title)) return grade;
        if (isNeed4ColTitle(col.title)) return fmt2(need4);

        const raw = (student.scores || {})[col.column];
        const str = raw == null ? "" : String(raw).trim();
        return fmt2(str);
      });

      const extraCells = [];
      if (!hasTotalDb) extraCells.push(fmt2(total));
      if (!hasGradeDb) extraCells.push(grade);
      if (!hasNeed4Db) extraCells.push(fmt2(need4));

      rows.push([
        index + 1,
        studentNumber(student),
        student.id || "",
        student.name || ""
      ].concat(scoreCells, extraCells));
    });

    const subjLabel = window.teacherSubjectLabel ? window.teacherSubjectLabel(lastScores.room.subject) : lastScores.room.subject;
    const roomLabel = getRoomDisplayLabel(lastScores.room);
    const filename = "คะแนนเก็บ_" + safeFilePart(subjLabel) + "_ห้อง_" + safeFilePart(roomLabel) + ".csv";
    downloadCsvFile(filename, rows);
  }

  // ใช้โดย exam.js: คิดช่อง รวมคะแนน / เกรด / เก็บเกรด 4 ใหม่ หลังส่งคะแนนสอบเข้าตาราง
  // คิดคะแนนรวมของนักเรียนทุกคนในห้อง (วิธีเดียวกับช่องรวมคะแนน) แล้วเก็บให้หน้านักเรียนอ่าน
  async function computeRoomTotals(room) {
    const data = await sendTeacherAction("teacher_get_room_scores", room);
    try {
      const v0 = await supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) });
      if (v0 && Array.isArray(v0.hidden)) window.SumCfg.prime(room, v0.hidden);
    } catch (e) {}
    const columns = data.columns || [];
    const regular = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const included = getIncludedRegularCols(regular, loadSumConfig(room, regular));
    let gb = { state: "none" };
    if (window.GradeBook) {
      gb = window.GradeBook.resolve(await supabaseRpc("dash_get_score_visibility", {
        p_subject: room.subject, p_room: String(room.room)
      }), regular);
    }
    const out = {};
    for (const student of data.students || []) out[String(student.id)] = Number(gradeAwareTotal(gb, student, included)) || 0;
    // คะแนนเต็มของรวมคะแนน = ผลรวมคะแนนเต็มของช่องที่ติ๊กรวม
    try {
      const vis = await supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) });
      const fm = window.ScoreFull.read((vis && vis.hidden) || []);
      let fsum = 0;
      included.forEach(function (c) { fsum += Number(fm.get(String(c.title).trim())) || 0; });
      if (fsum > 0) out.__full = fsum;
    } catch (e) {}
    return out;
  }
  function scheduleTotals(room) { window.ScoreTotals.schedule(room, computeRoomTotals); }
  window.__scheduleTotals = scheduleTotals;
  window.__roomTotalsMap = computeRoomTotals;
  window.__includedTitles = function (room, columns) {
    const regular = (columns || []).filter(function (c) { return !isFormulaColTitle(c.title); });
    return getIncludedRegularCols(regular, loadSumConfig(room, regular)).map(function (c) { return String(c.title).trim(); });
  };
  window.__publishTotalsNow = function (room) { return window.ScoreTotals.now(room, computeRoomTotals); };

  // คิดช่องรวม/เกรดในตาราง แล้วเก็บ "คะแนนรวมที่นักเรียนเห็น" ขึ้นเซิร์ฟเวอร์เสมอ (แม้ห้องนั้นไม่มีช่องรวมในตาราง หรือคิดช่องรวมไม่สำเร็จ)
  window.__syncScoreFormulas = async function (room) {
    let err = null;
    try { await syncScoreFormulasInner(room); } catch (e) { err = e; }
    try { await window.ScoreTotals.now(room, computeRoomTotals); } catch (e) { if (!err) err = e; }
    if (err) throw err;
  };
  async function syncScoreFormulasInner(room) {
    const data = await sendTeacherAction("teacher_get_room_scores", room);
    const columns = data.columns || [];
    const totalCol = columns.find(function (c) { return isTotalColTitle(c.title); });
    const gradeCol = columns.find(function (c) { return isGradeColTitle(c.title); });
    const need4Col = columns.find(function (c) { return isNeed4ColTitle(c.title); });
    if (!totalCol && !gradeCol && !need4Col) return;
    const regular = columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    const included = getIncludedRegularCols(regular, loadSumConfig(room, regular));
    let gb = { state: "none" };
    if (window.GradeBook) {
      gb = window.GradeBook.resolve(await supabaseRpc("dash_get_score_visibility", {
        p_subject: room.subject, p_room: String(room.room)
      }), regular);
    }
    for (const student of data.students || []) {
      const total = gradeAwareTotal(gb, student, included);
      const targets = [[totalCol, String(total)], [gradeCol, calcGradeFromTotal(total)], [need4Col, calcNeed4FromTotal(total)]];
      for (const [col, value] of targets) {
        if (!col) continue;
        const old = (student.scores || {})[col.column];
        const oldText = old == null ? "" : String(old).trim();
        if (oldText === value || (oldText !== "" && Number(oldText) === Number(value))) continue;
        const res = await sendTeacherAction("teacher_update_score", { ...room, studentId: student.id, colId: col.id, score: value });
        if (res && res.success === false) throw new Error(res.message || "อัปเดตช่องรวมคะแนนไม่สำเร็จ");
      }
    }
  }

  async function sendTeacherAction(action, values = {}) {
    const token = sessionStorage.getItem("teacherToken") || "";
    const subject = values.subject || "";
    const room = values.room != null ? String(values.room) : "";

    switch (action) {
      case "teacher_get_room_work":
        return await supabaseRpc("dash_teacher_get_room_work", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_update_work_status":
        return await supabaseRpc("dash_teacher_update_work_status", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_student_id: String(values.studentId || ""),
          p_assign_id: values.assignId,
          p_status: values.status
        });

      case "teacher_update_work_all":
        return await supabaseRpc("dash_teacher_update_work_all", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_status: values.status
        });

      case "teacher_undo_work_all":
        return await supabaseRpc("dash_teacher_undo_work_all", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_undo_id: values.title
        });

      case "teacher_add_work":
        return await supabaseRpc("dash_teacher_add_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title
        });

      case "teacher_delete_work":
        return await supabaseRpc("dash_teacher_delete_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId
        });

      case "teacher_rename_work":
        return await supabaseRpc("dash_teacher_rename_work", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_new_title: values.newTitle
        });

      case "teacher_set_work_due":
        return await supabaseRpc("dash_teacher_set_work_due", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_assign_id: values.assignId,
          p_due_date: values.newTitle || ""
        });

      case "teacher_get_room_scores":
        return await supabaseRpc("dash_teacher_get_room_scores", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_update_score":
        if (window.__scheduleTotals) window.__scheduleTotals(values);
        return await supabaseRpc("dash_teacher_update_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_student_id: String(values.studentId || ""),
          p_col_id: values.colId,
          p_score: values.score == null ? "" : String(values.score)
        });

      case "teacher_add_score":
        return await supabaseRpc("dash_teacher_add_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title
        });

      case "teacher_delete_score":
        return await supabaseRpc("dash_teacher_delete_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_col_id: values.colId
        });

      case "teacher_rename_score":
        return await supabaseRpc("dash_teacher_rename_score", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_col_id: values.colId,
          p_new_title: values.newTitle
        });

      case "teacher_get_room_messages":
        return await supabaseRpc("dash_teacher_get_room_messages", {
          p_token: token,
          p_subject: subject,
          p_room: room
        });

      case "teacher_save_popup_title":
        return await supabaseRpc("dash_teacher_save_popup_title", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_title: values.title || ""
        });

      case "teacher_save_message":
        return await supabaseRpc("dash_teacher_save_message", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_kind: values.title,
          p_student_id: String(values.studentId || ""),
          p_text: values.score == null ? "" : String(values.score)
        });

      case "teacher_create_room": {
        const parsed = typeof values.payload === "string" ? JSON.parse(values.payload) : values.payload;
        return await supabaseRpc("dash_teacher_create_room", {
          p_token: token,
          p_payload: parsed
        });
      }

      case "teacher_delete_room":
        return await supabaseRpc("dash_teacher_delete_room", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_confirm_room: String(values.title || "")
        });

      case "teacher_copy_works": {
        const parsed = typeof values.payload === "string" ? JSON.parse(values.payload) : values.payload;
        return await supabaseRpc("dash_teacher_copy_works", {
          p_token: token,
          p_subject: subject,
          p_room: room,
          p_payload: parsed
        });
      }

      case "teacher_get_view_logs":
        return await supabaseRpc("dash_teacher_get_view_logs", { p_token: token });

      case "teacher_get_analytics":
        return await supabaseRpc("dash_teacher_get_analytics", {
          p_token: token
        });

      default:
        throw new Error("ไม่รู้จักคำสั่ง: " + action);
    }
  }

  function selectedRoom() {
    const room = window.teacherSelectedRoom;
    if (!room || !room.subject || !room.room) {
      throw new Error("กรุณาเลือกห้องเรียนก่อน");
    }
    return room;
  }

  function makeCell(text, className) {
    const td = document.createElement("td");
    td.className = className || "px-3 py-3 text-gray-700";
    td.textContent = text == null ? "" : String(text);
    return td;
  }

  function studentNumber(student) {
    return student.number ?? student.no ?? student.studentNumber ?? student["เลขที่"] ?? "-";
  }

  function makeHeaderRow(head, titles) {
    head.replaceChildren();
    const tr = document.createElement("tr");
    titles.forEach(function (title) {
      const th = document.createElement("th");
      th.className = "px-3 py-3 text-left text-sm font-semibold text-gray-700";
      th.textContent = title;
      tr.appendChild(th);
    });
    head.appendChild(tr);
  }

  function showError(error) {
    alert(error.message || "เกิดข้อผิดพลาด");
  }

  // ===================================================
  // LOAD WORK DATA - SELECT ONE WORK AT A TIME
  // ===================================================

  let selectedTeacherWorkColumn = null;
  const WORK_VIS_PREFIX = "__work__:";

  // สไตล์ปุ่ม ลบ / แก้ชื่อ ใช้ร่วมกันทั้งการ์ดงานและการ์ดคะแนน
  function ensureCardActionStyle() {
    if (document.getElementById("score-card-style")) return;
    const st = document.createElement("style");
    st.id = "score-card-style";
    st.textContent =
      ".score-card-actions{display:flex;justify-content:flex-end;align-items:center;gap:.4rem;margin-top:auto;padding-top:.6rem}" +
      ".score-card-btn{min-height:1.9rem;padding:.15rem .8rem;border-radius:999px;font:inherit;font-size:.78rem;font-weight:600;line-height:1;background:#fff;cursor:pointer;touch-action:manipulation;transition:background .12s,transform .08s}" +
      ".score-card-btn:active{transform:scale(.96)}" +
      ".score-card-btn.is-delete{border:1.5px solid #f1a5a5;color:#b91c1c}" +
      ".score-card-btn.is-delete:hover{background:#fef2f2}" +
      ".score-card-btn.is-rename{border:1.5px solid #c4b5fd;color:#6d28d9}" +
      ".score-card-btn.is-rename:hover{background:#f5f3ff}" +
      ".score-card-btn:disabled{opacity:.5}" +
      ".score-card-full{display:flex;align-items:center;flex-wrap:wrap;gap:.25rem .5rem;margin-top:.55rem;font-size:.78rem;color:#4b5563;cursor:text}" +
      ".score-card-full input{box-sizing:border-box;width:6.2rem;min-height:2rem;padding:.2rem;border:1.5px solid #c4b5fd;border-radius:.6rem;background:#fff;text-align:center;font:inherit;font-size:16px;color:#1f2937;-webkit-user-select:text;user-select:text}" +
      ".score-card-full small{flex:1 1 100%;font-size:.7rem}" +
      ".score-card-full small:empty{display:none}" +
      "#teacher-work-cards .score-card-actions{margin-top:0}" +
      "#teacher-work-cards .teacher-work-card{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
      "#teacher-work-cards .score-card-actions{padding-top:.6rem;margin-top:auto}" +
      "#teacher-score-cards .teacher-work-card{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
      ".card-drag-source{opacity:.35!important;border-style:dashed!important}" +
      ".card-drag-float{position:fixed!important;z-index:2000;margin:0!important;pointer-events:none;opacity:.6;background:#fff!important;box-shadow:0 12px 28px rgba(76,29,149,.28)!important;transform:rotate(2deg);display:flex;flex-direction:column;border:1.5px solid #7c3aed;border-radius:.75rem;padding:10px 12px 5px;box-sizing:border-box}" +
      ".card-drop-line{position:fixed;z-index:2001;width:5px;border-radius:999px;background:#7c3aed;box-shadow:0 0 0 4px rgba(124,58,237,.18);pointer-events:none}" +
      ".card-drop-line span{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);white-space:nowrap;background:#7c3aed;color:#fff;font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px}" +
      "#teacher-works-vis{margin:.5rem 0 1.25rem}" +
      "#teacher-works-vis .sumc-item{display:flex;align-items:center;gap:.6rem;min-height:2.6rem;padding:.4rem .75rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#374151;font-size:.88rem;line-height:1.25;cursor:pointer;user-select:none;transition:background .12s,border-color .12s}" +
      "#teacher-works-vis .sumc-item.is-on{border-color:#7c3aed;background:#f3efff;color:#4c1d95;font-weight:600}" +
      "#teacher-works-vis .sumc-item input{width:1.15rem;height:1.15rem;min-width:1.15rem;flex:none;accent-color:#7c3aed;cursor:pointer;margin:0}" +
      "#teacher-works-vis .sumc-item span{min-width:0;overflow-wrap:anywhere}";
    document.head.appendChild(st);
  }

  // ลำดับการ์ดงาน (เปลี่ยนเฉพาะการแสดงผล เก็บแยกตามวิชา+ห้องในเบราว์เซอร์นี้)
  function workOrderKey(room) {
    return "teacherWorkOrder:" + room.subject + ":" + room.room;
  }
  function workOrderId(a) {
    return String(a.id != null ? a.id : "col-" + a.column);
  }
  function orderedAssignments(room, list, key) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key || workOrderKey(room)) || "[]"); } catch (e) {}
    if (!Array.isArray(saved) || !saved.length) return list.slice();
    const rank = new Map(saved.map(function (id, i) { return [String(id), i]; }));
    function r(a) { return rank.has(workOrderId(a)) ? rank.get(workOrderId(a)) : Infinity; }
    return list.slice().sort(function (a, b) {
      const x = r(a), y = r(b);
      return x === y ? 0 : x < y ? -1 : 1;
    });
  }
  // ลากสลับการ์ด พร้อมเส้นบอกตำแหน่งที่จะวาง (เมาส์: ลากได้เลย / จอสัมผัส: กดค้างก่อน)
  function enableCardDrag(row, onReorder) {
    // ใช้ callback ของการวาดครั้งล่าสุดเสมอ (ไม่งั้นจะค้างอยู่ที่ห้อง/วิชาแรกที่เปิด)
    row._onReorder = onReorder;
    if (row._cardDrag) return;
    row._cardDrag = true;
    let st = null;

    function cardFrom(target) {
      if (!target.closest || target.closest("button, input, label, select")) return null;
      const c = target.closest(".teacher-work-card");
      return c && row.contains(c) ? c : null;
    }
    function others() {
      return Array.from(row.querySelectorAll(".teacher-work-card"))
        .filter(function (c) { return c !== st.card; });
    }
    function place() {
      const list = others();
      let idx = 0;
      list.forEach(function (c) {
        const r = c.getBoundingClientRect();
        if (st.x > r.left + r.width / 2) idx++;
      });
      st.index = idx;
      const rr = row.getBoundingClientRect();
      const prev = list[idx - 1], next = list[idx];
      const ref = (prev || next || st.card).getBoundingClientRect();
      let x = prev && next ? (ref.right + next.getBoundingClientRect().left) / 2
        : prev ? ref.right + 5 : ref.left - 5;
      x = Math.max(rr.left + 2, Math.min(rr.right - 3, x));
      st.line.style.left = (x - 2.5) + "px";
      st.line.style.top = ref.top + "px";
      st.line.style.height = ref.height + "px";
      st.label.textContent = prev ? "วางหลังตรงนี้" : "วางเป็นอันแรก";
      const half = st.label.offsetWidth / 2 + 4;
      const lx = Math.max(half, Math.min(window.innerWidth - half, x));
      st.label.style.left = (2.5 + lx - x) + "px";
      st.float.style.left = (st.x - st.dx) + "px";
      st.float.style.top = (st.y - st.dy) + "px";
    }
    function tick() {
      if (!st || !st.active) return;
      const r = row.getBoundingClientRect();
      if (st.x < r.left + 50) row.scrollLeft -= 9;
      else if (st.x > r.right - 50) row.scrollLeft += 9;
      place();
      st.raf = requestAnimationFrame(tick);
    }
    function activate() {
      if (!st || st.active) return;
      if (!st.card.isConnected) { st = null; return; }
      st.active = true;
      const r = st.card.getBoundingClientRect();
      st.dx = st.sx - r.left; st.dy = st.sy - r.top;
      st.float = st.card.cloneNode(true);
      st.float.className = "card-drag-float";
      st.float.removeAttribute("data-column");
      st.float.querySelectorAll("[data-column]").forEach(function (e) { e.removeAttribute("data-column"); });
      st.float.style.width = r.width + "px";
      st.float.style.height = r.height + "px";
      st.line = document.createElement("div");
      st.line.className = "card-drop-line";
      st.label = document.createElement("span");
      st.line.appendChild(st.label);
      (document.getElementById("teacher-dashboard") || document.body).append(st.float, st.line);
      st.card.classList.add("card-drag-source");
      tick();
    }
    function finish(commit) {
      if (!st) return;
      const s = st;
      clearTimeout(s.timer);
      if (s.active) {
        cancelAnimationFrame(s.raf);
        s.float.remove(); s.line.remove();
        s.card.classList.remove("card-drag-source");
        if (commit && s.card.isConnected) {
          const list = others();
          row.insertBefore(s.card, list[s.index] || null);
          row._onReorder(Array.from(row.querySelectorAll(".teacher-work-card"))
            .map(function (c) { return c.dataset.orderId; }));
        }
        // กันไม่ให้การปล่อยเมาส์หลังลาก กลายเป็นการกดเลือกการ์ด
        const block = function (e) { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener("click", block, true);
        setTimeout(function () { window.removeEventListener("click", block, true); }, 80);
      }
      st = null;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("keydown", onKey);
    }
    function onMouseMove(e) {
      if (!st) return;
      st.x = e.clientX; st.y = e.clientY;
      if (!st.active && Math.hypot(st.x - st.sx, st.y - st.sy) > 6) activate();
      if (st && st.active) e.preventDefault();
    }
    function onMouseUp() { finish(true); }
    function onKey(e) { if (e.key === "Escape") finish(false); }

    row.addEventListener("mousedown", function (e) {
      const card = e.button === 0 && cardFrom(e.target);
      if (!card || st) return;
      st = { card: card, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, active: false };
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
      document.addEventListener("keydown", onKey);
    });
    row.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { finish(false); return; }
      const card = cardFrom(e.target);
      if (!card || st) return;
      const t = e.touches[0];
      st = { card: card, sx: t.clientX, sy: t.clientY, x: t.clientX, y: t.clientY, active: false };
      st.timer = setTimeout(activate, 300);
    }, { passive: true });
    row.addEventListener("touchmove", function (e) {
      if (!st) return;
      const t = e.touches[0];
      st.x = t.clientX; st.y = t.clientY;
      if (st.active) e.preventDefault();
      else if (Math.hypot(st.x - st.sx, st.y - st.sy) > 8) finish(false);
    }, { passive: false });
    row.addEventListener("touchend", function (e) {
      if (st && st.active && e.cancelable) e.preventDefault();
      finish(true);
    });
    row.addEventListener("touchcancel", function () { finish(false); });
    row.addEventListener("contextmenu", function (e) { if (st && st.active) e.preventDefault(); });
  }

  function saveCardOrder(key, ids) {
    try { localStorage.setItem(key, JSON.stringify(ids)); }
    catch (e) { alert("บันทึกลำดับการ์ดไม่สำเร็จ"); }
  }
  let scoreOrderQueue = Promise.resolve();
  function publishScoreOrder(room, cols) {
    const run = async function () {
      const pairs = cols.map(function (c) { return [workOrderId(c), String(c.title).trim()]; });
      const entry = SCORE_ORDER_PREFIX + Date.now() + ":" + JSON.stringify(pairs);
      function set(title, on) {
        return supabaseRpc("dash_teacher_set_score_visibility", {
          p_token: sessionStorage.getItem("teacherToken") || "",
          p_subject: room.subject,
          p_room: String(room.room),
          p_col_title: title,
          p_is_hidden: on
        }).then(function (res) {
          if (res && res.success === false) throw new Error(res.message || "บันทึกไม่สำเร็จ");
        });
      }
      await set(entry, true);
      const vis = await supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) });
      const all = ((vis && vis.hidden) || []).map(String);
      if (all.indexOf(entry) === -1) throw new Error("เซิร์ฟเวอร์ไม่ได้เก็บลำดับไว้");
      await Promise.all(all.filter(function (t) {
        return t.startsWith(SCORE_ORDER_PREFIX) && t !== entry;
      }).map(function (t) { return set(t, false); }));
    };
    const result = scoreOrderQueue.then(run);
    scoreOrderQueue = result.catch(function () {});
    return result;
  }
  function scoreOrderKey(room) {
    return "teacherScoreOrder:" + room.subject + ":" + room.room;
  }

  // การ์ดพับได้ (ช่องรวมคะแนน / งานที่นักเรียนเห็น) หน้าตาแบบเดียวกับกลางภาค/ปลายภาค
  const foldOpen = {};
  function buildFold(container, key, titleText, hintText, asPopup) {
    if (!document.getElementById("fold-style")) {
      const st = document.createElement("style");
      st.id = "fold-style";
      st.textContent =
        ".fold:not(.hidden){display:block!important}" +
        ".fold{box-sizing:border-box;border:1.5px solid #ddd6fe;background:#faf8ff;border-radius:1.1rem;overflow:hidden;box-shadow:0 1px 2px rgba(34,27,58,.04)}" +
        "#teacher-dashboard .fold .fold-toggle,.fold .fold-toggle{width:100%;display:flex;align-items:center;gap:.7rem;padding:.8rem 1rem;background:none;border:0;border-radius:0;box-shadow:none;cursor:pointer;text-align:left;font:inherit;color:inherit}" +
        ".fold .fold-toggle:focus-visible{outline:2px solid #6d28d9;outline-offset:-3px}" +
        ".fold-text{flex:1;min-width:0}" +
        ".fold-title{display:block;font-size:1.05rem;font-weight:600;color:#4c1d95}" +
        ".fold-hint{display:block;margin-top:.1rem;font-size:.8rem;font-weight:400;color:#6b7280}" +
        ".fold-badge{flex:none;background:#ede9fe;color:#4c1d95;border-radius:999px;padding:.2rem .75rem;font-size:.75rem;font-weight:500;white-space:nowrap}" +
        ".fold-chev{flex:none;width:1.15rem;height:1.15rem;color:#4c1d95;transition:transform .25s ease}" +
        ".fold.open .fold-chev{transform:rotate(180deg)}" +
        ".fold-collapse{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease}" +
        ".fold.open .fold-collapse{grid-template-rows:1fr}" +
        ".fold-inner{min-height:0;overflow:hidden;visibility:hidden;transition:visibility 0s linear .28s}" +
        ".fold.open .fold-inner{visibility:visible;transition-delay:0s}" +
        ".fold-body{padding:.75rem 1rem 1rem;border-top:1px solid rgba(0,0,0,.07)}" +
        ".fold-btns{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.7rem}" +
        ".fold-btns:empty{display:none}" +
        ".fold .sumc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(13rem,100%),1fr));gap:.5rem}";
      document.head.appendChild(st);
    }
    container.replaceChildren();
    container.classList.add("fold");
    container.classList.toggle("open", !!foldOpen[key]);
    function make(tag, cls, parent, text) {
      const n = document.createElement(tag);
      n.className = cls;
      if (text != null) n.textContent = text;
      parent.appendChild(n);
      return n;
    }
    const toggle = make("button", "fold-toggle", container);
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", String(!!foldOpen[key]));
    const text = make("span", "fold-text", toggle);
    make("span", "fold-title", text, titleText);
    make("span", "fold-hint", text, hintText);
    const badge = make("span", "fold-badge", toggle);
    toggle.insertAdjacentHTML("beforeend", '<svg class="fold-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    toggle.addEventListener("click", function (ev) {
      if (asPopup) { ev.stopImmediatePropagation(); openFoldPopup(); return; }
      foldOpen[key] = !foldOpen[key];
      container.classList.toggle("open", foldOpen[key]);
      toggle.setAttribute("aria-expanded", String(foldOpen[key]));
    });
    const body = make("div", "fold-body", make("div", "fold-inner", make("div", "fold-collapse", container)));
    // โหมดป๊อปอัพ: กดหัวการ์ดแล้วเนื้อหาเด้งเป็นหน้าต่าง ปิดแล้วเนื้อหากลับที่เดิม
    function openFoldPopup() {
      const home = body.parentNode;
      const ov = document.createElement("div");
      ov.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(17,24,39,.5);display:flex;align-items:center;justify-content:center;padding:12px";
      const box = document.createElement("div");
      box.style.cssText = "background:#fff;border-radius:18px;max-width:640px;width:100%;max-height:88vh;overflow:auto;box-shadow:0 24px 60px rgba(0,0,0,.35)";
      const head = document.createElement("div");
      head.style.cssText = "position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 20px;background:linear-gradient(135deg,#7c5ce6,#4527a0);color:#fff";
      const t = document.createElement("div");
      t.innerHTML = '<div style="font-weight:700;font-size:1.15rem"></div><div style="font-size:.78rem;opacity:.85"></div>';
      t.firstChild.textContent = titleText; t.lastChild.textContent = hintText;
      const x = document.createElement("button");
      x.type = "button"; x.textContent = "ปิด";
      x.style.cssText = "border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:10px;padding:4px 16px;font-size:.88rem;background:transparent";
      head.append(t, x);
      body.style.cssText = "display:block;border-top:0;padding:16px 20px 20px";
      box.append(head, body);
      ov.appendChild(box);
      function close() { body.style.cssText = ""; home.appendChild(body); ov.remove(); }
      x.onclick = close;
      ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
      document.body.appendChild(ov);
    }
    return { body: body, badge: badge, btns: make("div", "fold-btns", body) };
  }

  async function renameTeacherWork(room, assignment, button) {
    const name = await window.askText("ชื่อหัวข้องานใหม่", assignment.title);
    if (name === null || !name.trim() || name.trim() === assignment.title) return;
    const newTitle = name.trim();
    const wasHidden = !!lastWork?.hiddenWorkSet?.has(assignment.title.trim());
    button.disabled = true;
    try {
      await sendTeacherAction("teacher_rename_work", {
        ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: newTitle
      });
      if (wasHidden) {
        await Promise.all([[assignment.title, false], [newTitle, true]].map(function (p) {
          return supabaseRpc("dash_teacher_set_score_visibility", {
            p_token: sessionStorage.getItem("teacherToken") || "",
            p_subject: room.subject,
            p_room: String(room.room),
            p_col_title: WORK_VIS_PREFIX + p[0],
            p_is_hidden: p[1]
          }).catch(function () {});
        }));
      }
      await loadTeacherWork();
    } catch (error) {
      showError(error);
    } finally {
      button.disabled = false;
    }
  }

  async function loadTeacherWork(selectedColumn) {
    try {
      const room = selectedRoom();
      const [data, visRes] = await Promise.all([
        sendTeacherAction("teacher_get_room_work", room),
        supabaseRpc("dash_get_score_visibility", {
          p_subject: room.subject,
          p_room: String(room.room)
        }).catch(function () { return { hidden: [] }; })
      ]);

      const head = document.getElementById("teacher-jobs-head");
      const body = document.getElementById("teacher-jobs-body");
      const cards = document.getElementById("teacher-work-cards");
      const selectedTitle = document.getElementById("teacher-selected-work-title");

      if (!head || !body || !cards) {
        throw new Error("ไม่พบส่วนแสดงรายการงานใน HTML");
      }

      const hiddenWorkSet = new Set(
        ((visRes && visRes.hidden) || [])
          .map(function (t) { return String(t).trim(); })
          .filter(function (t) { return t.startsWith(WORK_VIS_PREFIX); })
          .map(function (t) { return t.slice(WORK_VIS_PREFIX.length).trim(); })
      );

      const assignments = data.assignments || [];
      const students = data.students || [];
      lastWork = { room: room, assignments: assignments, students: students, hiddenWorkSet: hiddenWorkSet };
      ensureExportButton("teacher-export-jobs", "teacher-add-job", cards, exportTeacherWorkExcel);
      ensurePdfButton("teacher-pdf-jobs", "teacher-export-jobs", exportTeacherWorkPdf);
      ensurePdfButton("teacher-pdf-missing", "teacher-pdf-jobs", exportMissingReportPdf).textContent = "รายงานค้างส่งรายคน";
      ensurePdfButton("teacher-backup-room", "teacher-pdf-missing", backupRoomCsv).textContent = "สำรองทั้งห้อง (งาน+คะแนน)";

      const workVisControls = [];
      function updateWorkVisibilityControls() {
        const badge = document.getElementById("teacher-works-vis-badge");
        if (badge) {
          const shown = assignments.filter(function (a) { return !hiddenWorkSet.has(String(a.title).trim()); }).length;
          badge.textContent = "เห็น " + shown + "/" + assignments.length + " งาน";
        }
        workVisControls.forEach(function (item) {
          const isVisible = !hiddenWorkSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          if (item.chip) {
            item.labelEl.classList.toggle("is-on", isVisible);
            return;
          }
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center rounded border border-blue-200 bg-blue-50 select-none"
            : "inline-flex cursor-pointer items-center rounded border border-gray-300 bg-white select-none";

          const textColor = isVisible ? "#1d4ed8" : "#6b7280";
          item.labelEl.style.setProperty("font-size", "11px", "important");
          item.labelEl.style.setProperty("font-weight", "400", "important");
          item.labelEl.style.setProperty("line-height", "1.2", "important");
          item.labelEl.style.setProperty("padding", "2px 6px", "important");
          item.labelEl.style.setProperty("gap", "4px", "important");
          item.labelEl.style.setProperty("color", textColor, "important");

          item.textEl.style.setProperty("font-size", "11px", "important");
          item.textEl.style.setProperty("font-weight", "400", "important");
          item.textEl.style.setProperty("line-height", "1.2", "important");
          item.textEl.style.setProperty("color", textColor, "important");
        });
      }

      async function setWorksVisibility(titles, hide) {
        await Promise.all(titles.map(function (title) {
          return supabaseRpc("dash_teacher_set_score_visibility", {
            p_token: sessionStorage.getItem("teacherToken") || "",
            p_subject: room.subject,
            p_room: String(room.room),
            p_col_title: WORK_VIS_PREFIX + title,
            p_is_hidden: hide
          });
        }));
        titles.forEach(function (title) {
          if (hide) hiddenWorkSet.add(title.trim());
          else hiddenWorkSet.delete(title.trim());
        });
        updateWorkVisibilityControls();
      }

      function renderWorkVisChips() {
        const grid = document.getElementById("teacher-works-vis-grid");
        if (!grid) return;
        for (let i = workVisControls.length - 1; i >= 0; i--) {
          if (workVisControls[i].chip) workVisControls.splice(i, 1);
        }
        grid.replaceChildren();
        orderedAssignments(room, assignments).forEach(function (a, idx) {
          const label = createWorkVisCheckbox(a.title);
          const item = workVisControls[workVisControls.length - 1];
          item.chip = true;
          label.className = "sumc-item";
          item.checkbox.className = "";
          item.checkbox.removeAttribute("style");
          item.textEl.textContent = (idx + 1) + ". " + a.title;
          grid.appendChild(label);
        });
        updateWorkVisibilityControls();
      }

      function createWorkVisCheckbox(title) {
        const visLabel = document.createElement("label");
        const visCheckbox = document.createElement("input");
        visCheckbox.type = "checkbox";
        visCheckbox.className = "cursor-pointer rounded border-gray-300 accent-blue-600";
        visCheckbox.style.setProperty("width", "11px", "important");
        visCheckbox.style.setProperty("height", "11px", "important");
        visCheckbox.style.setProperty("min-width", "11px", "important");
        visCheckbox.style.setProperty("min-height", "11px", "important");
        visCheckbox.style.setProperty("margin", "0", "important");
        const visText = document.createElement("span");
        visLabel.append(visCheckbox, visText);

        visLabel.addEventListener("click", function (e) { e.stopPropagation(); });
        visCheckbox.addEventListener("click", function (e) { e.stopPropagation(); });
        visCheckbox.addEventListener("change", async function (e) {
          e.stopPropagation();
          const nextHidden = !visCheckbox.checked;
          visCheckbox.disabled = true;
          try {
            await setWorksVisibility([title], nextHidden);
          } catch (error) {
            showError(error);
          } finally {
            visCheckbox.disabled = false;
            updateWorkVisibilityControls();
          }
        });

        workVisControls.push({ title: title, checkbox: visCheckbox, textEl: visText, labelEl: visLabel });
        return visLabel;
      }

      const addJobBtn = document.getElementById("teacher-add-job");
      const workCards = document.getElementById("teacher-work-cards");
      if (addJobBtn && workCards) {
        let visBar = document.getElementById("teacher-works-vis");
        if (!visBar) {
          visBar = document.createElement("div");
          visBar.id = "teacher-works-vis";
          visBar.className = "sumc";
          const fold = buildFold(visBar, "workVis", "งานที่นักเรียนเห็น", "ติ๊กงานที่จะให้นักเรียนเห็น");
          fold.badge.id = "teacher-works-vis-badge";
          fold.btns.classList.add("sumc-btns");
          const grid = document.createElement("div");
          grid.className = "sumc-grid";
          grid.id = "teacher-works-vis-grid";
          fold.body.appendChild(grid);
          workCards.insertAdjacentElement("afterend", visBar);
        }
        visBar.classList.toggle("hidden", assignments.length === 0);
        const visBtns = visBar.querySelector(".sumc-btns");
        let showAllWorksBtn = document.getElementById("teacher-show-all-works");
        if (!showAllWorksBtn) {
          showAllWorksBtn = document.createElement("button");
          showAllWorksBtn.type = "button";
          showAllWorksBtn.id = "teacher-show-all-works";
          showAllWorksBtn.className = "rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50";
          showAllWorksBtn.textContent = "ให้นักเรียนเห็นทุกงาน";
          visBtns.appendChild(showAllWorksBtn);
        }

        let hideAllWorksBtn = document.getElementById("teacher-hide-all-works");
        if (!hideAllWorksBtn) {
          hideAllWorksBtn = document.createElement("button");
          hideAllWorksBtn.type = "button";
          hideAllWorksBtn.id = "teacher-hide-all-works";
          hideAllWorksBtn.className = "rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50";
          hideAllWorksBtn.textContent = "ซ่อนทุกงานจากนักเรียน";
          visBtns.appendChild(hideAllWorksBtn);
        }

        showAllWorksBtn.disabled = assignments.length === 0;
        hideAllWorksBtn.disabled = assignments.length === 0;

        const handleBulkWorksVisibility = async function (hide) {
          if (!assignments.length) return;
          showAllWorksBtn.disabled = true;
          hideAllWorksBtn.disabled = true;
          try {
            await setWorksVisibility(assignments.map(function (a) { return a.title; }), hide);
          } catch (err) {
            showError(err);
          } finally {
            showAllWorksBtn.disabled = assignments.length === 0;
            hideAllWorksBtn.disabled = assignments.length === 0;
          }
        };

        showAllWorksBtn.onclick = function () { handleBulkWorksVisibility(false); };
        hideAllWorksBtn.onclick = function () { handleBulkWorksVisibility(true); };
      }

      if (selectedColumn !== undefined && selectedColumn !== null) {
        selectedTeacherWorkColumn = Number(selectedColumn);
      }

      const displayAssignments = orderedAssignments(room, assignments);
      ensureCardActionStyle();
      enableCardDrag(cards, function (ids) {
        if (!lastWork || !lastWork.room) return;
        saveCardOrder(workOrderKey(lastWork.room), ids);
        renderWorkVisChips();
      });

      let selectedAssignment = assignments.find(function (item) {
        return Number(item.column) === Number(selectedTeacherWorkColumn);
      });

      if (!selectedAssignment && assignments.length > 0) {
        selectedAssignment = displayAssignments[0];
        selectedTeacherWorkColumn = Number(selectedAssignment.column);
      }

      cards.replaceChildren();

      displayAssignments.forEach(function (assignment) {
        const card = document.createElement("div");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.className =
          "teacher-work-card flex flex-col min-w-[180px] max-w-[260px] flex-1 cursor-pointer rounded-xl border text-left shadow-sm transition";
        card.style.setProperty("display", "flex", "important");
        card.style.setProperty("flex-direction", "column", "important");
        card.style.setProperty("padding", "10px 12px 5px 12px", "important");
        card.dataset.column = assignment.column;
        card.dataset.orderId = workOrderId(assignment);
        card.addEventListener("keydown", function (e) {
          if (e.target === card && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            loadTeacherWork(Number(assignment.column));
          }
        });

        const isSelected = Number(assignment.column) === Number(selectedTeacherWorkColumn);

        if (isSelected) {
          card.classList.add("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200");
        } else {
          card.classList.add("border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
        }

        const label = document.createElement("span");
        label.className = "block text-xs font-medium text-purple-600";
        label.textContent = isSelected ? "กำลังเลือกงานนี้" : "เลือกดูงาน";

        const title = document.createElement("span");
        title.className = "mt-2 block break-words text-base font-bold text-gray-800";
        title.textContent = assignment.title;

        card.appendChild(label);
        card.appendChild(title);

        const pending = document.createElement("span");
        pending.className = "teacher-card-pending";
        pending.dataset.column = assignment.column;
        card.appendChild(pending);

        const due = document.createElement("span");
        due.className = "teacher-card-due";
        due.dataset.column = assignment.column;
        card.appendChild(due);

        const cardActions = document.createElement("div");
        cardActions.className = "score-card-actions";
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "score-card-btn is-delete";
        delBtn.textContent = "ลบ";
        delBtn.setAttribute("aria-label", "ลบงาน " + assignment.title);
        const renBtn = document.createElement("button");
        renBtn.type = "button";
        renBtn.className = "score-card-btn is-rename";
        renBtn.textContent = "แก้ชื่อ";
        renBtn.setAttribute("aria-label", "เปลี่ยนชื่อ " + assignment.title);
        [delBtn, renBtn].forEach(function (b) {
          b.addEventListener("click", function (e) { e.stopPropagation(); });
          b.addEventListener("keydown", function (e) { e.stopPropagation(); });
        });
        delBtn.addEventListener("click", async function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          const wasSelected = Number(assignment.column) === Number(selectedTeacherWorkColumn);
          const keep = assignments.find(function (a) { return Number(a.column) === Number(selectedTeacherWorkColumn); });
          if (await deleteTeacherColumn("teacher_delete_work", room, assignment, "งาน", delBtn)) {
            // เลขคอลัมน์ของงานอื่นอาจเลื่อนหลังลบ จึงหาใหม่จาก id
            selectedTeacherWorkColumn = null;
            if (!wasSelected && keep) {
              try {
                const fresh = await sendTeacherAction("teacher_get_room_work", room);
                const same = (fresh.assignments || []).find(function (a) { return workOrderId(a) === workOrderId(keep); });
                if (same) selectedTeacherWorkColumn = Number(same.column);
              } catch (e) {}
            }
            await loadTeacherWork();
          }
        });
        renBtn.addEventListener("click", function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          renameTeacherWork(room, assignment, renBtn);
        });
        cardActions.append(delBtn, renBtn);
        card.appendChild(cardActions);

        cards.appendChild(card);
      });

      renderWorkVisChips();
      refreshWorkCards();
      setupWorkTools(room, selectedAssignment, body);

      if (!selectedAssignment) {
        selectedTeacherWorkColumn = null;
        if (selectedTitle) selectedTitle.textContent = "ยังไม่มีงาน";
        head.replaceChildren();
        body.replaceChildren();
        updateWorkVisibilityControls();

        const tr = document.createElement("tr");
        const td = makeCell("ยังไม่มีงาน กรุณากดปุ่ม + เพิ่มงาน");
        td.colSpan = 5;
        tr.appendChild(td);
        body.appendChild(tr);
        return;
      }

      if (selectedTitle) selectedTitle.textContent = selectedAssignment.title;

      const titles = [
        "ลำดับ",
        "รหัสนักเรียน",
        "ชื่อ-นามสกุล",
        "เลขที่",
        selectedAssignment.title
      ];

      makeHeaderRow(head, titles);
      body.replaceChildren();

      const table = head.closest("table");
      if (table) {
        table.classList.add("teacher-jobs-table");
        const wrapper = table.parentElement;
        if (wrapper) wrapper.classList.add("teacher-jobs-scroll");
      }

      const headerRow = head.querySelector("tr");
      if (headerRow) {
        const headerCells = headerRow.querySelectorAll("th, td");
        headerCells.forEach(function (cell, index) {
          if (index < 4) {
            cell.classList.add("teacher-sticky-col", "teacher-sticky-header", "teacher-sticky-" + index);
          } else {
            cell.classList.add("teacher-work-header");
          }
        });
      }

      const statusLabels = {
        missing: "ยังไม่ส่ง",
        submitted: "ส่งแล้ว",
        late: "ส่งช้า",
        absent: "ไม่มาโรงเรียน",
        no_permission: "ไม่มีสิทธิ์ส่ง"
      };

      function applyTeacherWorkStatusColor(select, status) {
        const statusColors = {
          missing: { background: "#ffffff", color: "#374151" },
          submitted: { background: "#93c47d", color: "#1f2937" },
          late: { background: "#ffe599", color: "#78350f" },
          absent: { background: "#e06666", color: "#ffffff" },
          no_permission: { background: "#000000", color: "#ffffff" }
        };
        const style = statusColors[status] || statusColors.missing;
        select.style.backgroundColor = style.background;
        select.style.color = style.color;
        select.style.borderColor = style.background;
      }

      const workHeader = headerRow && headerRow.children[4];
      if (workHeader) {
        const headerVisWrap = document.createElement("div");
        headerVisWrap.className = "mt-1 mb-1";
        headerVisWrap.appendChild(createWorkVisCheckbox(selectedAssignment.title));
        workHeader.appendChild(headerVisWrap);
      }

      updateWorkVisibilityControls();

      if (workHeader && students.length > 0) {
        const bulk = document.createElement("select");
        bulk.className = "teacher-bulk-status";
        bulk.setAttribute("aria-label", "ตั้งสถานะทั้งห้อง");
        bulk.add(new Option("ทั้งห้อง…", ""));
        Object.keys(statusLabels).forEach(function (status) {
          bulk.add(new Option(statusLabels[status] + "ทั้งห้อง", status));
        });

        bulk.addEventListener("change", async function () {
          const status = bulk.value;
          if (!status) return;

          if (body.querySelector(".teacher-saving")) {
            alert("กำลังบันทึกรายคนอยู่ กรุณารอสักครู่แล้วเลือกใหม่");
            bulk.value = "";
            return;
          }

          const filterNote = (document.getElementById("teacher-job-search")?.value.trim() ||
            document.getElementById("teacher-job-pending-only")?.checked)
            ? "\n(ใช้กับทั้งห้อง ไม่ใช่เฉพาะคนที่กรองอยู่)" : "";
          const skipNote = status === "submitted" || status === "late"
            ? "\n(คนที่ \"ไม่มีสิทธิ์ส่ง\" จะไม่ถูกเปลี่ยน)"
            : "";

          if (!confirm('ตั้ง "' + statusLabels[status] + '" ให้ทั้งห้อง ' + room.room +
              ' ในงาน "' + selectedAssignment.title + '" ใช่ไหม' + skipNote + filterNote)) {
            bulk.value = "";
            return;
          }

          const controls = [bulk, ...body.querySelectorAll("select")];
          controls.forEach(function (el) { el.disabled = true; });

          try {
            const result = await sendTeacherAction("teacher_update_work_all", {
              ...room,
              column: selectedAssignment.column,
              assignId: selectedAssignment.id,
              status: status
            });
            await loadTeacherWork(selectedAssignment.column);
            showUndoBar(result.message, result.undoId, room, selectedAssignment);
          } catch (error) {
            showError(error);
            controls.forEach(function (el) { el.disabled = false; });
            bulk.value = "";
          }
        });

        workHeader.appendChild(bulk);
      }

      students.forEach(function (student, index) {
        const tr = document.createElement("tr");
        tr.dataset.search = [index + 1, student.number, student.id, student.name].join(" ").toLowerCase();

        const studentValues = [
          index + 1,
          student.id,
          student.name,
          studentNumber(student)
        ];

        studentValues.forEach(function (value, columnIndex) {
          const td = makeCell(value);
          td.classList.add("teacher-sticky-col", "teacher-sticky-" + columnIndex);
          tr.appendChild(td);
        });

        const td = makeCell("");
        td.classList.add("teacher-work-cell");

        const select = document.createElement("select");
        select.className = "teacher-work-status";
        select.dataset.studentId = student.id;
        select.dataset.column = selectedAssignment.column;

        let current = (student.statuses || [])[selectedAssignment.column - 5] || "missing";

        Object.keys(statusLabels).forEach(function (status) {
          const option = document.createElement("option");
          option.value = status;
          option.textContent = statusLabels[status];
          select.appendChild(option);
        });

        select.value = current;
        applyTeacherWorkStatusColor(select, current);

        let queue = Promise.resolve();
        select.addEventListener("change", function () {
          const newValue = select.value;
          applyTeacherWorkStatusColor(select, newValue);
          select.classList.add("teacher-saving");

          queue = queue.then(async function () {
            try {
              await sendTeacherAction("teacher_update_work_status", {
                ...room,
                studentId: student.id,
                column: selectedAssignment.column,
                assignId: selectedAssignment.id,
                status: newValue
              });
              current = newValue;
              (student.statuses || (student.statuses = []))[selectedAssignment.column - 5] = newValue;
              if (newValue !== "submitted" && student.deltas) student.deltas[selectedAssignment.column - 5] = 0;
              refreshWorkCards();
            } catch (error) {
              showError(error);
              select.value = current;
              applyTeacherWorkStatusColor(select, current);
            } finally {
              select.classList.remove("teacher-saving");
            }
          });
        });

        td.appendChild(select);
        const dNow = Number((student.deltas || [])[selectedAssignment.column - 5] || 0);
        const badge = document.createElement("span");
        badge.className = "teacher-delta-badge" + (dNow > 0 ? " is-plus" : dNow < 0 ? " is-minus" : "");
        badge.textContent = dNow > 0 ? "+" + dNow : dNow < 0 ? String(dNow) : "";
        td.appendChild(badge);
        select.addEventListener("change", function () {
          if (select.value !== "submitted") { badge.textContent = ""; badge.className = "teacher-delta-badge"; }
        });
        tr.appendChild(td);
        body.appendChild(tr);
      });

      applyJobFilter();

      if (students.length === 0) {
        const tr = document.createElement("tr");
        const td = makeCell("ไม่พบรายชื่อนักเรียน");
        td.colSpan = 5;
        tr.appendChild(td);
        body.appendChild(tr);
      }
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // ADD WORK
  // ===================================================

  async function addTeacherWork() {
    const title = await window.askText("กรอกชื่อหัวข้องานใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกชื่อหัวข้องาน");
      return;
    }

    try {
      const room = selectedRoom();
      const result = await sendTeacherAction("teacher_add_work", {
        ...room,
        title: title.trim()
      });

      alert(result.message || "เพิ่มงานเรียบร้อย");
      await loadTeacherWork();
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // LOAD SCORE DATA
  // ===================================================

  function applyScoreFilter() {
    const q = (document.getElementById("teacher-score-search")?.value || "").trim().toLowerCase();
    document.querySelectorAll("#teacher-scores-body tr").forEach(function (tr) {
      if (!tr.dataset.s) tr.dataset.s = Array.from(tr.cells).slice(1, 4).map(function (c) { return c.textContent; }).join(" ").toLowerCase();
      tr.hidden = !!q && !tr.dataset.s.includes(q);
    });
  }

  // บันทึกคะแนนผ่านของช่อง (value = null คือเอาออก) แล้วอ่านกลับจากเซิร์ฟเวอร์เพื่อยืนยัน
  async function savePass(room, title, value) {
    const key = String(title).trim();
    await window.RoomKV.update(room, "passmark", function (m) {
      if (value) m[key] = value; else delete m[key];
    });
    const vis = await supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) });
    const saved = window.RoomKV.read((vis && vis.hidden) || [], "passmark") || {};
    if ((saved[key] || null) !== value) throw new Error("เซิร์ฟเวอร์ไม่ได้เก็บค่าไว้");
  }

  // ช่องติ๊ก "มีผ่าน/ไม่ผ่าน" + ช่องใส่คะแนนผ่าน บนการ์ดหัวข้อคะแนน
  function buildPassRow(room, title) {
    const key = String(title).trim();
    let saved = Number((window.RoomKV.get(room, "passmark") || {})[key]) || null;
    const box = document.createElement("div");
    box.className = "score-card-full";
    const tickLabel = document.createElement("label");
    tickLabel.style.cssText = "display:flex;align-items:center;gap:.4rem;flex:1 1 100%;cursor:pointer";
    const tick = document.createElement("input");
    tick.type = "checkbox";
    tick.checked = !!saved;
    tick.style.cssText = "width:1.1rem;min-height:1.1rem;height:1.1rem;flex:none;margin:0;accent-color:#7c3aed";
    tickLabel.append(tick, document.createTextNode("มีผ่าน/ไม่ผ่าน"));
    const needLabel = document.createElement("label");
    needLabel.style.cssText = "display:flex;align-items:center;gap:.5rem";
    const need = document.createElement("input");
    need.type = "number"; need.min = "0"; need.step = "any"; need.inputMode = "decimal";
    need.placeholder = "ใส่";
    need.value = saved || "";
    need.setAttribute("aria-label", "คะแนนผ่านของ " + title);
    needLabel.append(document.createTextNode("คะแนนผ่าน"), need);
    needLabel.style.display = saved ? "flex" : "none";
    const msg = document.createElement("small");
    msg.setAttribute("aria-live", "polite");
    box.append(tickLabel, needLabel, msg);
    ["click", "keydown", "pointerdown"].forEach(function (ev) {
      box.addEventListener(ev, function (e) { e.stopPropagation(); });
    });

    function say(text, color) { msg.textContent = text; msg.style.color = color; }
    async function store(value) {
      say("กำลังบันทึก...", "#6b7280");
      try {
        await savePass(room, title, value);
        saved = value;
        say(value ? "บันทึกแล้ว" : "เอาผ่าน/ไม่ผ่านออกแล้ว", "#15803d");
      } catch (error) {
        say("บันทึกไม่สำเร็จ ลองใหม่", "#b91c1c");
      }
    }
    tick.addEventListener("change", function () {
      needLabel.style.display = tick.checked ? "flex" : "none";
      if (!tick.checked) { need.value = ""; store(null); return; }
      say("ใส่คะแนนผ่าน", "#92400e");
      need.focus();
    });
    need.addEventListener("keydown", function (e) { if (e.key === "Enter") need.blur(); });
    need.addEventListener("change", function () {
      const value = Number(need.value) > 0 ? Number(need.value) : null;
      if (!value) say("ใส่คะแนนผ่านที่มากกว่า 0", "#b91c1c");
      store(value).then(function () { if (!value) say("ใส่คะแนนผ่านที่มากกว่า 0", "#b91c1c"); });
    });
    return box;
  }

  // ครั้งแรกที่เปิดห้องในรอบนี้ ให้เก็บ รวมคะแนน/เกรด ที่นักเรียนเห็นให้ตรงกับตารางเสมอ (ทำเงียบ ๆ เบื้องหลัง)
  const formulaSyncedRooms = new Set();
  async function loadTeacherScores() {
    try {
      const room = selectedRoom();
      const syncKey = room.subject + ":" + room.room;
      scheduleTotals(room);
      const [data, visRes] = await Promise.all([
        sendTeacherAction("teacher_get_room_scores", room),
        supabaseRpc("dash_get_score_visibility", {
          p_subject: room.subject,
          p_room: String(room.room)
        }).catch(function () { return { hidden: [], failed: true }; })
      ]);

      // ลำดับบนเซิร์ฟเวอร์เป็นหลัก เพื่อให้ทุกเครื่องและหน้านักเรียนตรงกัน
      if (visRes && !visRes.failed) {
        window.ScoreFull.prime(room, visRes.hidden);
        window.RoomKV.prime(room, visRes.hidden, "passmark");
        window.SumCfg.prime(room, visRes.hidden);
        if (!formulaSyncedRooms.has(syncKey)) {
          formulaSyncedRooms.add(syncKey);
          setTimeout(function () {
            if (window.__syncScoreFormulas) window.__syncScoreFormulas(room).catch(function () { formulaSyncedRooms.delete(syncKey); });
          }, 2500);
        }
      }
      const serverOrder = readScoreOrder(visRes && visRes.hidden);
      if (serverOrder) {
        try { localStorage.setItem(scoreOrderKey(room), JSON.stringify(serverOrder.map(function (p) { return String(p[0]); }))); } catch (e) {}
      }

      const head = document.getElementById("teacher-scores-head");
      const body = document.getElementById("teacher-scores-body");

      if (!head || !body) {
        throw new Error("ไม่พบตารางจัดการคะแนนใน HTML");
      }

      const hiddenSet = new Set(((visRes && visRes.hidden) || []).map(function (t) { return String(t).trim(); }));
      const rawColumns = data.columns || [];
      const students = data.students || [];
      const rawRegular = rawColumns.filter(function (c) { return !isFormulaColTitle(c.title); });
      // เรียงช่องคะแนนตามลำดับการ์ดที่ครูลากไว้ (หัวตาราง ช่องรวมคะแนน และไฟล์ส่งออกใช้ลำดับนี้)
      const regularCols = orderedAssignments(room, rawRegular, scoreOrderKey(room));
      let nextRegular = 0;
      const columns = rawColumns.map(function (c) {
        return isFormulaColTitle(c.title) ? c : regularCols[nextRegular++];
      });
      const gb = window.GradeBook ? window.GradeBook.resolve(visRes, rawRegular) : { state: "none" };
      const gbFrozen = gb.state === "broken" || gb.state === "unknown";
      lastScores = { room: room, columns: columns, students: students, gb: gb };

      // เผยแพร่ลำดับที่เคยลากไว้ก่อนอัปเดตนี้ และอัปเดตเมื่อมีการแก้ชื่อ/เพิ่ม/ลบช่อง
      let hasLocalOrder = false;
      try { hasLocalOrder = !!localStorage.getItem(scoreOrderKey(room)); } catch (e) {}
      const orderNow = JSON.stringify(regularCols.map(function (c) { return [workOrderId(c), String(c.title).trim()]; }));
      if (!(visRes && visRes.failed) && regularCols.length && hasLocalOrder && orderNow !== JSON.stringify(serverOrder)) {
        publishScoreOrder(room, regularCols).catch(function (e) { console.error("เผยแพร่ลำดับคะแนนไม่สำเร็จ:", e); });
      }

      const totalDbCol = columns.find(function (c) { return isTotalColTitle(c.title); }) || null;
      const gradeDbCol = columns.find(function (c) { return isGradeColTitle(c.title); }) || null;
      const need4DbCol = columns.find(function (c) { return isNeed4ColTitle(c.title); }) || null;
      const midDbCol = columns.find(function (c) { return isMidColTitle(c.title); }) || null;
      const finalDbCol = columns.find(function (c) { return isFinalColTitle(c.title); }) || null;

      // จัดลำดับคอลัมน์แสดงผล: ช่องคะแนนทั่วไป -> รวมคะแนน -> เกรด -> เก็บเกรด 4 เพิ่มอีก
      const displayCols = regularCols.map(function (c) {
        return { kind: "regular", title: c.title, col: c };
      });
      displayCols.push({ kind: "total", title: totalDbCol ? totalDbCol.title : "รวมคะแนน", col: totalDbCol });
      displayCols.push({ kind: "grade", title: gradeDbCol ? gradeDbCol.title : "เกรด", col: gradeDbCol });
      displayCols.push({ kind: "need4", title: need4DbCol ? need4DbCol.title : "เก็บเกรด 4 เพิ่มอีก", col: need4DbCol });

      const table = head.closest("table");
      table?.classList.add("teacher-scores-table", "teacher-jobs-table");
      const scrollWrapper = table?.parentElement;
      scrollWrapper?.classList.add("teacher-jobs-scroll");
      ensureExportButton("teacher-export-scores", "teacher-add-score", scrollWrapper || head, function () { pickExportCols(exportTeacherScoresExcel); });
      ensurePdfButton("teacher-pdf-scores", "teacher-export-scores", function () { pickExportCols(exportTeacherScoresPdf); });

      // แผงควบคุมด้านบนตารางคะแนน (เลือกช่วงรวมคะแนน + ปุ่มซ่อน/แสดงทุกช่อง + สถานะวางจาก Excel/Sheets)
      let controlPanel = document.getElementById("teacher-scores-control-panel");
      if (!controlPanel && scrollWrapper && scrollWrapper.parentElement) {
        controlPanel = document.createElement("div");
        controlPanel.id = "teacher-scores-control-panel";
        scrollWrapper.parentElement.insertBefore(controlPanel, scrollWrapper);
      }

      // ปุ่มกรอกแบบแตะเลขที่ + ช่องค้นหาชื่อ อยู่ใต้ช่องรวมคะแนน
      let scoreTools = document.getElementById("teacher-scores-tools");
      if (!scoreTools && controlPanel) {
        scoreTools = document.createElement("div");
        scoreTools.id = "teacher-scores-tools";
        scoreTools.className = "teacher-filter-bar mb-4";
        const tapBtn = document.createElement("button");
        tapBtn.type = "button";
        tapBtn.id = "teacher-tap-score";
        tapBtn.className = "teacher-tool-button is-primary";
        tapBtn.textContent = "กรอกคะแนนแบบแตะเลขที่";
        tapBtn.style.cssText = "min-height:2.4rem;background:#7c3aed;border-color:#7c3aed;color:#fff;font-weight:700";
        const find = document.createElement("input");
        find.type = "search";
        find.id = "teacher-score-search";
        find.placeholder = "ค้นหาชื่อ / รหัส / เลขที่";
        find.setAttribute("aria-label", "ค้นหานักเรียน");
        find.autocomplete = "off";
        find.addEventListener("input", applyScoreFilter);
        scoreTools.append(tapBtn, find);
        controlPanel.insertAdjacentElement("afterend", scoreTools);
      }
      const scoreSearch = document.getElementById("teacher-score-search");
      if (scoreSearch) scoreSearch.value = "";

      let sumCfg = loadSumConfig(room, rawRegular);
      const rowRefs = [];
      const syncQueues = new Map();

      function queueSaveDbCell(student, dbCol, newValue, inputEl) {
        if (!dbCol) return;
        const cleanNew = newValue == null ? "" : String(newValue).trim();
        const oldVal = (student.scores || {})[dbCol.column];
        const cleanOld = oldVal == null ? "" : String(oldVal).trim();
        if (cleanNew === cleanOld) return;
        if (
          cleanNew !== "" &&
          cleanOld !== "" &&
          /^-?\d+(\.\d+)?$/.test(cleanNew) &&
          /^-?\d+(\.\d+)?$/.test(cleanOld) &&
          Number(cleanNew) === Number(cleanOld)
        ) {
          return;
        }

        const key = student.id + "::" + dbCol.id;
        if (inputEl) inputEl.classList.add("teacher-saving");

        const prev = syncQueues.get(key) || Promise.resolve();
        const next = prev.then(async function () {
          try {
            await sendTeacherAction("teacher_update_score", {
              ...room,
              studentId: student.id,
              column: dbCol.column,
              colId: dbCol.id,
              score: cleanNew
            });
            (student.scores || (student.scores = {}))[dbCol.column] = cleanNew;
          } catch (err) {
            console.error("บันทึกคะแนนอัตโนมัติไม่สำเร็จ:", err);
          } finally {
            if (inputEl) inputEl.classList.remove("teacher-saving");
          }
        });
        syncQueues.set(key, next);
      }

      function recalculateAllRows(syncFormulasToDb) {
        const includedCols = getIncludedRegularCols(regularCols, sumCfg);
        rowRefs.forEach(function (ref) {
          if (gbFrozen) {
            // คิดเกรดไม่ได้ตอนนี้: แสดงค่าที่บันทึกไว้เดิม และไม่เขียนทับ
            [[ref.totalEl, totalDbCol], [ref.gradeEl, gradeDbCol], [ref.need4El, need4DbCol]].forEach(function (x) {
              const v = x[1] ? (ref.student.scores || {})[x[1].column] : null;
              if (x[0]) x[0].textContent = v == null || v === "" ? "-" : (x[0] === ref.gradeEl ? String(v) : fmt2(v));
            });
            return;
          }
          const total = gradeAwareTotal(gb, ref.student, includedCols);
          const grade = calcGradeFromTotal(total);
          const need4 = calcNeed4FromTotal(total);

          if (ref.totalEl) ref.totalEl.textContent = fmt2(total);
          if (ref.gradeEl) ref.gradeEl.textContent = grade;
          if (ref.need4El) ref.need4El.textContent = fmt2(need4);

          // รวมกลางภาค / รวมปลายภาค (คำนวณจาก exam-split.js) — บันทึกลงช่องจริงเพื่อให้นักเรียนเห็นได้
          if (window.ExamSplit) {
            [["mid", ref.midEl, midDbCol], ["final", ref.finalEl, finalDbCol]].forEach(function (x) {
              const v = window.ExamSplit.value(ref.student, x[0]);
              if (x[1]) x[1].textContent = v == null ? "-" : fmt2(v);
              if (syncFormulasToDb && v != null && x[2]) queueSaveDbCell(ref.student, x[2], String(v), null);
            });
          }

          if (syncFormulasToDb) {
            if (totalDbCol) queueSaveDbCell(ref.student, totalDbCol, String(total), null);
            if (gradeDbCol) queueSaveDbCell(ref.student, gradeDbCol, grade, null);
            if (need4DbCol) queueSaveDbCell(ref.student, need4DbCol, need4, null);
          }
        });
        if (window.ExamSplit) window.ExamSplit.refresh();
      }

      function renderControlPanel() {
        if (!controlPanel) return;
        if (!document.getElementById("sumc-style")) {
          const st = document.createElement("style");
          st.id = "sumc-style";
          st.textContent =
            "#teacher-scores-control-panel.sumc #teacher-paste-status:not(:empty){display:block;padding:0 1rem .7rem}" +
            ".sumc-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .7rem;margin-bottom:.7rem}" +
            ".sumc-title{font-weight:700;color:#4c1d95;font-size:1rem}.sumc-hint{font-size:.8rem;color:#6b7280}" +
            ".sumc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(13rem,1fr));gap:.5rem}" +
            ".sumc-item{display:flex;align-items:center;gap:.6rem;min-height:2.6rem;padding:.4rem .75rem;border:1.5px solid #ddd6fe;border-radius:.75rem;background:#fff;color:#374151;font-size:.88rem;line-height:1.25;cursor:pointer;user-select:none;transition:background .12s,border-color .12s}" +
            ".sumc-item.is-on{border-color:#7c3aed;background:#f3efff;color:#4c1d95;font-weight:600}" +
            ".sumc-item input{width:1.15rem;height:1.15rem;flex:none;accent-color:#7c3aed;cursor:pointer;margin:0}" +
            ".sumc-item span{min-width:0;overflow-wrap:anywhere}";
          document.head.appendChild(st);
        }
        controlPanel.className = "sumc mb-4 text-sm text-gray-700";
        const fold = buildFold(controlPanel, "scoreSum", "ช่องรวมคะแนน",
          regularCols.length ? "ติ๊กช่องที่จะนำมารวม" : "ยังไม่มีหัวข้อคะแนนสำหรับรวม");
        function updateBadge() {
          const ex = new Set((sumCfg.excludedIds || []).map(String));
          const n = regularCols.filter(function (c) { return !ex.has(String(c.id)); }).length;
          fold.badge.textContent = "เลือกแล้ว " + n + " ช่อง";
        }
        updateBadge();

        const grid = document.createElement("div");
        grid.className = "sumc-grid";
        fold.body.appendChild(grid);

        if (regularCols.length) {
          const excludedSet = new Set((sumCfg.excludedIds || []).map(String));
          regularCols.forEach(function (col, idx) {
            const lbl = document.createElement("label");
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = !excludedSet.has(String(col.id));
            lbl.className = "sumc-item" + (cb.checked ? " is-on" : "");
            cb.addEventListener("change", function () {
              lbl.classList.toggle("is-on", cb.checked);
              const nextEx = new Set((sumCfg.excludedIds || []).map(String));
              if (cb.checked) nextEx.delete(String(col.id));
              else nextEx.add(String(col.id));
              sumCfg.excludedIds = Array.from(nextEx);
              saveSumConfig(room, sumCfg);
              updateBadge();
              recalculateAllRows(true);
            });
            const text = document.createElement("span");
            text.textContent = (idx + 1) + ". " + col.title;
            lbl.append(cb, text);
            grid.appendChild(lbl);
          });
        }

        // สถานะตอนวางข้อมูลจาก Excel/Sheets (แสดงเมื่อมีการวางเท่านั้น)
        const pasteStatus = document.createElement("span");
        pasteStatus.id = "teacher-paste-status";
        pasteStatus.className = "text-xs font-semibold text-purple-700";
        document.getElementById("teacher-paste-status")?.remove();
        (scoreTools || controlPanel).appendChild(pasteStatus);
      }

      // สร้างหัวตาราง
      const titles = ["ลำดับ", "รหัสนักเรียน", "ชื่อ-นามสกุล", "เลขที่"]
        .concat(displayCols.map(function (item) { return item.title; }));
      makeHeaderRow(head, titles);

      const visControls = [];
      const cardVis = [];
      function updateVisibilityButtons() {
        cardVis.forEach(function (item) {
          const isVisible = !hiddenSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700 select-none"
            : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500 select-none";
        });
        visControls.forEach(function (item) {
          const isVisible = !hiddenSet.has(item.title.trim());
          item.checkbox.checked = isVisible;
          item.textEl.textContent = isVisible ? "นักเรียนเห็น" : "นักเรียนไม่เห็น";
          item.labelEl.className = isVisible
            ? "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700 select-none"
            : "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-500 select-none";
        });
      }

      displayCols.forEach(function (dCol, index) {
        const headCell = head.querySelector("tr").children[index + 4];
        const actions = document.createElement("div");
        actions.className = "teacher-head-actions mt-1 flex flex-col items-center justify-center gap-1.5";
        actions.style.width = "100%";
        actions.style.textAlign = "center";
        headCell.style.textAlign = "center";
        headCell.style.verticalAlign = "middle";

        if (dCol.kind !== "regular" || isFormulaColTitle(dCol.title)) { headCell.appendChild(actions); return; }
        // กล่องสี่เหลี่ยมติ๊ก นักเรียนเห็น / นักเรียนไม่เห็น บนหัวตาราง
        const visLabel = document.createElement("label");
        const visCheckbox = document.createElement("input");
        visCheckbox.type = "checkbox";
        visCheckbox.className = "h-3.5 w-3.5 cursor-pointer rounded border-gray-300 accent-blue-600";
        const visText = document.createElement("span");
        visLabel.append(visCheckbox, visText);

        visCheckbox.addEventListener("change", async function () {
          const nextVisible = visCheckbox.checked;
          const nextHidden = !nextVisible;
          visCheckbox.disabled = true;
          try {
            await supabaseRpc("dash_teacher_set_score_visibility", {
              p_token: sessionStorage.getItem("teacherToken") || "",
              p_subject: room.subject,
              p_room: String(room.room),
              p_col_title: dCol.title,
              p_is_hidden: nextHidden
            });
            if (nextHidden) hiddenSet.add(dCol.title.trim());
            else hiddenSet.delete(dCol.title.trim());
          } catch (error) {
            showError(error);
          } finally {
            visCheckbox.disabled = false;
            updateVisibilityButtons();
          }
        });
        visControls.push({ title: dCol.title, checkbox: visCheckbox, textEl: visText, labelEl: visLabel });
        actions.appendChild(visLabel);

        headCell.appendChild(actions);
      });

      updateVisibilityButtons();
      renderControlPanel();

      // สร้างแถวข้อมูลนักเรียน
      body.replaceChildren();
      const editableInputGrid = [];

      students.forEach(function (student, rIdx) {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell(rIdx + 1));
        tr.appendChild(makeCell(student.id));
        tr.appendChild(makeCell(student.name));
        tr.appendChild(makeCell(studentNumber(student)));

        const rowInputs = [];
        let totalEl = null;
        let gradeEl = null;
        let need4El = null;
        let midEl = null;
        let finalEl = null;

        displayCols.forEach(function (dCol) {
          if (dCol.kind === "regular") {
            const column = dCol.col;
            const td = makeCell("");
            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.className = "w-24 rounded-lg border border-gray-300 p-2 text-sm";
            input.dataset.rowIdx = String(rIdx);
            input.dataset.regIdx = String(rowInputs.length);

            let original = (student.scores || {})[column.column];
            input.value = original == null ? "" : fmt2(original);
            input.dataset.fullTitle = column.title;
            checkOverFull(input);

            input.addEventListener("input", function () {
              checkOverFull(input);
              (student.scores || (student.scores = {}))[column.column] = input.value;
              recalculateAllRows(false);
            });

            input.addEventListener("change", function () {
              const value = input.value;
              (student.scores || (student.scores = {}))[column.column] = value;
              recalculateAllRows(true);

              input.value = fmt2(value);
              if (String(value) === String(original == null ? "" : original)) return;
              input.classList.add("teacher-saving");
              const key = student.id + "::" + column.id;
              const prev = syncQueues.get(key) || Promise.resolve();
              const next = prev.then(async function () {
                try {
                  await sendTeacherAction("teacher_update_score", {
                    ...room,
                    studentId: student.id,
                    column: column.column,
                    colId: column.id,
                    score: value
                  });
                  original = value;
                } catch (error) {
                  showError(error);
                  input.value = original == null ? "" : fmt2(original);
                  (student.scores || (student.scores = {}))[column.column] = original;
                  recalculateAllRows(true);
                } finally {
                  input.classList.remove("teacher-saving");
                }
              });
              syncQueues.set(key, next);
            });

            rowInputs.push({
              input: input,
              student: student,
              column: column,
              getOriginal: function () { return original; },
              setOriginal: function (v) { original = v; }
            });
            td.appendChild(input);
            tr.appendChild(td);
          } else {
            const td = makeCell("");
            const pill = document.createElement("div");
            pill.className = dCol.kind === "total"
              ? "inline-block min-w-[4.5rem] rounded-lg bg-purple-100 px-3 py-1.5 text-center text-sm font-bold text-purple-900"
              : dCol.kind === "grade"
                ? "inline-block min-w-[4.5rem] rounded-lg bg-emerald-100 px-3 py-1.5 text-center text-sm font-bold text-emerald-900"
                : "inline-block min-w-[4.5rem] rounded-lg bg-amber-100 px-3 py-1.5 text-center text-sm font-bold text-amber-900";
            if (dCol.kind === "mid" || dCol.kind === "final") {
              pill.className = "inline-block min-w-[4.5rem] rounded-lg px-3 py-1.5 text-center text-sm font-bold";
              pill.style.cssText = dCol.kind === "mid" ? "background:#e0f2fe;color:#075985" : "background:#fce7f3;color:#9d174d";
              pill.textContent = "-";
            }
            td.appendChild(pill);
            tr.appendChild(td);

            if (dCol.kind === "mid") midEl = pill;
            if (dCol.kind === "final") finalEl = pill;
            if (dCol.kind === "total") totalEl = pill;
            if (dCol.kind === "grade") gradeEl = pill;
            if (dCol.kind === "need4") need4El = pill;
          }
        });

        editableInputGrid.push(rowInputs);
        rowRefs.push({ student: student, totalEl: totalEl, gradeEl: gradeEl, need4El: need4El, midEl: midEl, finalEl: finalEl });
        body.appendChild(tr);
      });

      // รองรับการคัดลอกและกดวาง (Ctrl+V / Cmd+V) จาก Google Sheets หรือ Excel
      body.onpaste = async function (event) {
        const target = event.target;
        if (!target || target.tagName !== "INPUT" || target.dataset.rowIdx === undefined) return;

        const text = (event.clipboardData || window.clipboardData)?.getData("text/plain") || "";
        if (!text.includes("\t") && !text.includes("\n")) return;

        event.preventDefault();
        const startRow = Number(target.dataset.rowIdx);
        const startCol = Number(target.dataset.regIdx);

        const rawLines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        if (rawLines.length > 1 && rawLines[rawLines.length - 1] === "") rawLines.pop();

        const matrix = rawLines.map(function (line) { return line.split("\t"); });
        const tasks = [];

        matrix.forEach(function (cells, rOffset) {
          const targetRow = editableInputGrid[startRow + rOffset];
          if (!targetRow) return;

          cells.forEach(function (rawCell, cOffset) {
            const cellObj = targetRow[startCol + cOffset];
            if (!cellObj) return;

            const trimmed = String(rawCell == null ? "" : rawCell).trim().replace(/,/g, "");
            if (trimmed !== "" && !/^-?\d+(\.\d+)?$/.test(trimmed)) return;

            cellObj.input.value = trimmed;
            (cellObj.student.scores || (cellObj.student.scores = {}))[cellObj.column.column] = trimmed;

            if (String(trimmed) !== String(cellObj.getOriginal() == null ? "" : cellObj.getOriginal())) {
              tasks.push({ cellObj: cellObj, value: trimmed });
            }
          });
        });

        recalculateAllRows(true);

        const statusEl = document.getElementById("teacher-paste-status");
        if (!tasks.length) {
          if (statusEl) statusEl.textContent = "วางข้อมูลแล้ว (ไม่มีค่าที่เปลี่ยนแปลง)";
          return;
        }

        if (statusEl) statusEl.textContent = "กำลังบันทึกคะแนนที่วาง " + tasks.length + " ช่อง...";
        let savedCount = 0;

        for (let i = 0; i < tasks.length; i += 8) {
          const batch = tasks.slice(i, i + 8);
          await Promise.all(batch.map(async function (t) {
            t.cellObj.input.classList.add("teacher-saving");
            try {
              await sendTeacherAction("teacher_update_score", {
                ...room,
                studentId: t.cellObj.student.id,
                column: t.cellObj.column.column,
                colId: t.cellObj.column.id,
                score: t.value
              });
              t.cellObj.setOriginal(t.value);
              savedCount++;
            } catch (err) {
              console.error("บันทึกช่องที่วางไม่สำเร็จ:", err);
            } finally {
              t.cellObj.input.classList.remove("teacher-saving");
            }
          }));
          if (statusEl) statusEl.textContent = "กำลังบันทึก " + savedCount + "/" + tasks.length + " ช่อง...";
        }

        if (statusEl) {
          statusEl.textContent = "บันทึกคะแนนที่วางสำเร็จ " + savedCount + " ช่อง";
          setTimeout(function () {
            if (statusEl.textContent.includes("สำเร็จ")) statusEl.textContent = "";
          }, 4000);
        }
      };

      // ตั้งค่า กลางภาค/ปลายภาค (ต้องทำก่อนคำนวณรอบแรก)
      if (window.ExamSplit) {
        window.ExamSplit.attach({
          room: room,
          regularCols: regularCols,
          students: students,
          controlPanel: controlPanel,
          hasDb: { mid: !!midDbCol, final: !!finalDbCol },
          pdfInfo: pdfHeaderInfo(room),
          onChange: function () { recalculateAllRows(true); },
          onCfg: function () { window.GradeBook?.refresh(); },
          createColumn: async function (title) {
            try {
              await sendTeacherAction("teacher_add_score", { ...room, title: title });
              await loadTeacherScores();
            } catch (error) {
              showError(error);
              throw error;
            }
          }
        });
      }

      // คำนวณค่าเริ่มต้นทันทีเมื่อเปิดตาราง
      recalculateAllRows(true);

      if (window.GradeBook) {
        window.GradeBook.attach({
          room: room,
          calc: gb,
          cols: regularCols,
          students: students,
          info: pdfHeaderInfo(room),
          number: studentNumber,
          grade: calcGradeFromTotal,
          need80: calcNeed4FromTotal,
          missingCols: [["รวมคะแนน", totalDbCol], ["เกรด", gradeDbCol], ["เก็บเกรด 4 เพิ่มอีก", need4DbCol]]
            .filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }),
          currentTotal: function (student) {
            if (gb.state === "ok") return gb.total(student);
            if (gb.state === "none") return calcTotalScore(student, getIncludedRegularCols(regularCols, sumCfg));
            return totalDbCol ? Number((student.scores || {})[totalDbCol.column]) || 0 : 0;
          },
          sumTotal: function (student) { return calcTotalScore(student, getIncludedRegularCols(regularCols, sumCfg)); },
          reload: loadTeacherScores
        });
      }


      ensureCardActionStyle();
      // การ์ดหัวข้อคะแนน: หน้าตาและขนาดตัวอักษรเหมือนการ์ดในหน้าจัดการงาน
      (function renderScoreCards() {
        const host = controlPanel && controlPanel.parentElement;
        if (!host) return;
        let wrap = document.getElementById("teacher-score-cards-wrap");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "teacher-score-cards-wrap";
          wrap.className = "mb-5";
          host.insertBefore(wrap, controlPanel);
        }
        wrap.replaceChildren();
        if (!regularCols.length) return;
        const h4 = document.createElement("h4");
        h4.className = "mb-3 text-sm font-semibold text-gray-600";
        h4.textContent = "เลือกหัวข้อคะแนนที่ต้องการกรอก";
        const row = document.createElement("div");
        row.id = "teacher-score-cards";
        row.className = "flex gap-3 overflow-x-auto pb-3";
        wrap.append(h4, row);

        const cardEls = [];
        enableCardDrag(row, async function (ids) {
          saveCardOrder(scoreOrderKey(room), ids);
          // รอให้คะแนนที่กำลังบันทึกเสร็จก่อน แล้วค่อยวาดตารางใหม่ตามลำดับใหม่
          for (let t = 0; t < 100 && body.querySelector(".teacher-saving"); t++) {
            await new Promise(function (r) { setTimeout(r, 100); });
          }
          try {
            await publishScoreOrder(room, orderedAssignments(room, regularCols, scoreOrderKey(room)));
          } catch (error) {
            alert("บันทึกลำดับให้นักเรียนเห็นไม่สำเร็จ: " + (error.message || error));
          }
          await loadTeacherScores();
        });
        function applySel(sel) {
          cardEls.forEach(function (c, i) {
            const on = i === sel;
            c.card.classList.remove("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200",
              "border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
            if (on) c.card.classList.add("border-purple-500", "bg-purple-50", "ring-2", "ring-purple-200");
            else c.card.classList.add("border-gray-200", "bg-white", "hover:border-purple-300", "hover:bg-purple-50");
            c.label.textContent = on ? "กำลังเลือกหัวข้อนี้" : "เลือกดูหัวข้อ";
            if (on && c.col) window.__tapSelColId = String(c.col.id);
          });
        }

        regularCols.forEach(function (col, i) {
          let n = 0, sum = 0;
          students.forEach(function (s) {
            const raw = (s.scores || {})[col.column];
            const str = raw == null ? "" : String(raw).trim();
            if (str !== "") { n++; if (/^-?\d+(\.\d+)?$/.test(str)) sum += Number(str); }
          });
          const card = document.createElement("div");
          card.setAttribute("role", "button");
          card.tabIndex = 0;
          card.dataset.orderId = workOrderId(col);
          card.className = "teacher-work-card teacher-score-card flex flex-col min-w-[180px] max-w-[260px] flex-1 cursor-pointer rounded-xl border text-left shadow-sm transition";
          card.style.setProperty("display", "flex", "important");
          card.style.setProperty("flex-direction", "column", "important");
          card.style.setProperty("padding", "10px 12px 5px 12px", "important");

          const label = document.createElement("span");
          label.className = "block text-xs font-medium text-purple-600";
          const title = document.createElement("span");
          title.className = "mt-2 block break-words text-base font-bold text-gray-800";
          title.textContent = col.title;
          const pending = document.createElement("span");
          pending.className = "teacher-card-pending" + (n >= students.length ? " is-done" : "");
          pending.textContent = n >= students.length ? "กรอกครบแล้ว" : "ยังไม่กรอก " + (students.length - n) + " คน";
          const due = document.createElement("span");
          due.className = "teacher-card-due";
          due.textContent = n ? "คะแนนเฉลี่ย " + (sum / n).toFixed(2) : "";
          card.append(label, title, pending, due);

          const fullRow = document.createElement("label");
          fullRow.className = "score-card-full";
          const fullCap = document.createElement("span");
          fullCap.textContent = "คะแนนเต็ม";
          const fullIn = document.createElement("input");
          fullIn.type = "number"; fullIn.min = "0"; fullIn.step = "any"; fullIn.inputMode = "decimal";
          fullIn.placeholder = "ใส่";
          fullIn.setAttribute("aria-label", "คะแนนเต็มของ " + col.title);
          let savedFull = window.ScoreFull.get(room, col.title);
          fullIn.value = savedFull ? fmt2(savedFull) : "";
          const fullMsg = document.createElement("small");
          fullMsg.setAttribute("aria-live", "polite");
          ["click", "keydown", "pointerdown"].forEach(function (ev) {
            fullRow.addEventListener(ev, function (e) { e.stopPropagation(); });
          });
          fullIn.addEventListener("keydown", function (e) { if (e.key === "Enter") fullIn.blur(); });
          fullIn.addEventListener("change", async function () {
            const v = Number(fullIn.value) > 0 ? Number(fullIn.value) : null;
            fullMsg.style.color = "#6b7280";
            fullMsg.textContent = "กำลังบันทึก...";
            try {
              await window.ScoreFull.set(room, col.title, v);
              savedFull = v;
              fullMsg.style.color = "#15803d";
              fullMsg.textContent = "บันทึกแล้ว";
              window.__scoreOverCheck();
              if (window.GradeBook) window.GradeBook.refresh();
              if (window.ExamSplit) window.ExamSplit.refresh();
              setTimeout(function () { fullMsg.textContent = ""; }, 1800);
            } catch (error) {
              fullIn.value = savedFull || "";
              fullMsg.style.color = "#b91c1c";
              fullMsg.textContent = "บันทึกไม่สำเร็จ ลองใหม่";
            }
          });
          fullRow.append(fullCap, fullIn, fullMsg);
          card.appendChild(fullRow);
          card.appendChild(buildPassRow(room, col.title));

          const cardActions = document.createElement("div");
          cardActions.className = "score-card-actions";
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "score-card-btn is-delete";
          delBtn.textContent = "ลบ";
          delBtn.setAttribute("aria-label", "ลบคะแนน " + col.title);
          const renBtn = document.createElement("button");
          renBtn.type = "button";
          renBtn.className = "score-card-btn is-rename";
          renBtn.textContent = "แก้ชื่อ";
          renBtn.setAttribute("aria-label", "เปลี่ยนชื่อ " + col.title);
          [delBtn, renBtn].forEach(function (b) {
            b.addEventListener("click", function (e) { e.stopPropagation(); });
            b.addEventListener("keydown", function (e) { e.stopPropagation(); });
          });
          delBtn.addEventListener("click", async function () {
            if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
            if (await deleteTeacherColumn("teacher_delete_score", room, col, "คะแนน", delBtn)) {
              try { await window.ScoreFull.set(room, col.title, null); } catch (e) {}
              if ((window.RoomKV.get(room, "passmark") || {})[String(col.title).trim()]) {
                try { await savePass(room, col.title, null); } catch (e) {}
              }
              await loadTeacherScores();
            }
          });
          renBtn.addEventListener("click", async function () {
            if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
            const name = await window.askText("ชื่อหัวข้อคะแนนใหม่", col.title);
            if (name === null || !name.trim() || name.trim() === col.title) return;
            try {
              await sendTeacherAction("teacher_rename_score", {
                ...room, column: col.column, colId: col.id, title: col.title, newTitle: name.trim()
              });
              try { await window.ScoreFull.rename(room, col.title, name.trim()); }
              catch (e) { alert("เปลี่ยนชื่อแล้ว แต่ย้ายคะแนนเต็มไม่สำเร็จ ใส่คะแนนเต็มที่การ์ดอีกครั้งนะ"); }
              const passNeed = Number((window.RoomKV.get(room, "passmark") || {})[String(col.title).trim()]) || null;
              if (passNeed) {
                try { await savePass(room, name.trim(), passNeed); await savePass(room, col.title, null); }
                catch (e) { alert("เปลี่ยนชื่อแล้ว แต่ย้ายคะแนนผ่านไม่สำเร็จ ติ๊กที่การ์ดอีกครั้งนะ"); }
              }
              await loadTeacherScores();
            } catch (error) { showError(error); }
          });
          cardActions.append(delBtn, renBtn);
          card.appendChild(cardActions);


          function go() {
            applySel(i);
            const colIdx = 5 + i;
            const th = head.querySelector("th:nth-child(" + colIdx + ")");
            const input = body.querySelector("tr td:nth-child(" + colIdx + ") input");
            if (th) {
              th.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
              th.classList.add("teacher-col-flash");
              setTimeout(function () { th.classList.remove("teacher-col-flash"); }, 1600);
            }
            if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 350);
          }
          card.addEventListener("click", go);
          card.addEventListener("keydown", function (e) {
            if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(); }
          });
          cardEls.push({ card: card, label: label, col: col });
        });
        cardEls.forEach(function (c) { row.appendChild(c.card); });
        applySel(0);
        updateVisibilityButtons();
      })();


      if (students.length === 0) {
        const tr = document.createElement("tr");
        const td = makeCell("ไม่พบรายชื่อนักเรียน");
        td.colSpan = Math.max(titles.length, 1);
        tr.appendChild(td);
        body.appendChild(tr);
      }
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // ADD SCORE HEADER
  // ===================================================

  async function addTeacherScore() {
    const title = await window.askText("กรอกชื่อหัวข้อคะแนนใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกหัวข้อคะแนน");
      return;
    }

    try {
      const room = selectedRoom();
      const result = await sendTeacherAction("teacher_add_score", {
        ...room,
        title: title.trim()
      });

      alert(result.message || "เพิ่มหัวข้อคะแนนเรียบร้อย");
      await loadTeacherScores();
    } catch (error) {
      showError(error);
    }
  }

  // ===================================================
  // WORK CARDS: PENDING COUNT / DUE DATE / RENAME / LINE SUMMARY
  // ===================================================
  const PENDING_STATUSES = ["missing", "absent"];

  function pendingStudents(column) {
    if (!lastWork) return [];
    return lastWork.students.filter(function (st) {
      return PENDING_STATUSES.indexOf((st.statuses || [])[column - 5] || "missing") !== -1;
    });
  }

  function refreshWorkCards() {
    if (!lastWork) return;
    lastWork.assignments.forEach(function (a) {
      const pend = document.querySelector('.teacher-card-pending[data-column="' + a.column + '"]');
      const due = document.querySelector('.teacher-card-due[data-column="' + a.column + '"]');
      const n = pendingStudents(Number(a.column)).length;
      if (pend) {
        pend.textContent = n > 0 ? "ยังไม่ส่ง " + n + " คน" : "ส่งครบแล้ว";
        pend.classList.toggle("is-done", n === 0);
      }
      if (due) {
        const text = formatDueDate(a.dueDate);
        due.textContent = text ? "กำหนดส่ง " + text : "";
        due.classList.toggle("is-overdue", !!text && n > 0 && isPastDue(a.dueDate));
      }
    });
  }

  // ===================================================
  // รับงานแบบแตะเลขที่
  // ===================================================

  const TAP_CSS =
    ".tap-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:1200;background:rgba(30,20,60,.55);display:flex;align-items:center;justify-content:center;padding:12px}" +
    "body.tap-open #contact-teacher{display:none!important}" +
    ".tap-box{width:97vw;max-width:1200px;height:100%;max-height:900px;display:flex;flex-direction:column;background:#fff;border-radius:1.25rem;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden;padding:.4rem .4rem 0}" +
    ".tap-head{padding:.4rem .75rem .2rem;text-align:center;flex:none}.tap-head h3{font-size:1rem;font-weight:700;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".tap-sub{font-size:.75rem;color:#6b7280}" +
    ".tap-bar{display:flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:center;justify-content:center;margin-top:.2rem}.tap-count{font-weight:700;color:#5b21b6}" +
    ".tap-modes{display:flex;gap:.4rem}" +
    ".tap-modes button{border:2px solid #e5defa;border-radius:999px;padding:.15rem .8rem;font-size:.8rem;background:#fff;color:#374151}" +
    ".tap-modes button[aria-pressed=true]{border-color:#7c3aed;background:#f3efff;color:#5b21b6;font-weight:700}" +
    ".tap-body{flex:1;min-height:0;overflow:auto;padding:.3rem .6rem;display:flex;flex-direction:column;gap:12px}" +
    ".tap-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px;min-height:0}" +
    ".tap-card{min-width:0;min-height:0;overflow:hidden;border-radius:.6rem;border:2px solid #d8d0f5;background:#fff;color:#1f2937;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;column-gap:.5rem;padding:0 2px;touch-action:manipulation;user-select:none}" +
    ".tap-card strong{font-size:1.25rem;line-height:1.1}.tap-card span{font-size:.65rem;line-height:1.1}" +
    ".tap-card.is-submitted{background:#93c47d;border-color:#6aa84f}.tap-card.is-late{background:#ffe599;border-color:#e6b800;color:#78350f}" +
    ".tap-card.is-absent{background:#e06666;border-color:#cc4444;color:#fff}.tap-card.is-no_permission{background:#000;border-color:#000;color:#fff}" +
    ".tap-card.is-saving{opacity:.55;border-style:dashed}" +
    ".tap-foot{flex:none;padding:.2rem .6rem .5rem}" +
    ".tap-msg{min-height:1.2rem;text-align:center;font-size:.8rem;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".tap-actions{display:flex;gap:.6rem;justify-content:center;margin-top:.2rem}";

  const TAP_LABELS = { missing: "ยังไม่ส่ง", submitted: "ส่งแล้ว", late: "ส่งช้า", absent: "ไม่มาโรงเรียน", no_permission: "ไม่มีสิทธิ์" };

  function ensureTapStyle() {
    if (document.getElementById("tap-style")) return;
    const style = document.createElement("style");
    style.id = "tap-style";
    style.textContent = TAP_CSS + TAP_SCORE_CSS;
    document.head.appendChild(style);
  }

  // เลขที่แบบ "12ก": เรียงตามตัวอักษรก่อน (ก ทั้งหมด แล้ว ข) จากนั้นเรียงตามตัวเลข
  function sortByNumber(students) {
    return students.map(function (st, order) {
      const no = String(studentNumber(st));
      const m = no.match(/^\s*(\d+)\s*(.*?)\s*$/);
      return { st: st, order: order, no: no, num: m ? Number(m[1]) : 1e9, group: m ? m[2] : "" };
    }).sort(function (a, b) {
      return a.group.localeCompare(b.group, "th") || a.num - b.num || a.order - b.order;
    });
  }

  // แต่ละกลุ่ม (ก, ข) ขึ้นแถวใหม่ และแบ่งความสูงจอตามจำนวนแถว เพื่อให้เห็นครบในหน้าเดียว
  function fillTapGrid(body, shown, summary, makeCard) {
    body.replaceChildren();
    const groups = [];
    shown.forEach(function (x) {
      const last = groups[groups.length - 1];
      if (last && last.key === x.group) last.items.push(x);
      else groups.push({ key: x.group, items: [x] });
    });
    groups.forEach(function (g) {
      const grid = document.createElement("div");
      grid.className = "tap-grid";
      const rows = Math.ceil(g.items.length / 5);
      // หน้าสรุปมีไม่กี่คน จึงใช้ความสูงคงที่ ไม่ยืดการ์ดจนเต็มจอ
      if (summary) grid.style.gridAutoRows = "52px";
      else {
        grid.style.flex = rows + " 1 0";
        grid.style.minHeight = (rows * 34 + (rows - 1) * 6) + "px";
      }
      g.items.forEach(function (x) { grid.appendChild(makeCard(x)); });
      body.appendChild(grid);
    });
  }

  function openTapReceive(room, assignment) {
    if (!lastWork) return;
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    const idx = Number(assignment.column) - 5;
    const list = sortByNumber(lastWork.students || []);
    list.forEach(function (x) {
      x.status = (x.st.statuses || [])[idx] || "missing";
      x.saved = x.status;
      x.tapped = false;
      x.queue = Promise.resolve();
      x.waiting = 0;
    });

    let mode = assignment.dueDate && isPastDue(assignment.dueDate) ? "late" : "submitted";
    let summary = false;

    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "รับงานแบบแตะเลขที่");
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", assignment.title));
    head.appendChild(make("p", "tap-sub", "ห้อง " + (room.label || room.room) + " · แตะเลขที่เมื่อรับงาน แตะซ้ำเพื่อยกเลิก"));
    const count = make("p", "tap-count");
    const bar = make("div", "tap-bar");
    bar.appendChild(count);
    const modes = make("div", "tap-modes");
    const modeButtons = ["submitted", "late", "absent", "no_permission"].map(function (key) {
      const b = make("button", "", key === "no_permission" ? "ไม่มีสิทธิ์ส่ง" : TAP_LABELS[key]);
      b.type = "button";
      b.onclick = function () { mode = key; render(); };
      modes.appendChild(b);
      return { key: key, el: b };
    });
    bar.appendChild(modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");
    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const doneBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = doneBtn.type = "button";
    actions.appendChild(closeBtn);
    actions.appendChild(doneBtn);
    const foot = make("div", "tap-foot");
    foot.append(msg, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function card(x, onClick) {
      const b = make("button", "tap-card is-" + x.status + (x.waiting ? " is-saving" : ""));
      b.type = "button";
      b.appendChild(make("strong", "", x.no));
      if (x.status !== "missing") b.appendChild(make("span", "", TAP_LABELS[x.status] || x.status));
      b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || "") + " " + (TAP_LABELS[x.status] || ""));
      b.setAttribute("aria-pressed", String(x.status === "submitted" || x.status === "late" || (x.tapped && (x.status === "absent" || x.status === "no_permission"))));
      if (onClick && (x.status !== "no_permission" || x.tapped)) b.onclick = function () { onClick(x); };
      else b.disabled = true;
      return b;
    }

    function render() {
      const got = list.filter(function (x) { return x.status === "submitted" || x.status === "late"; }).length;
      const left = list.filter(function (x) { return x.status === "missing" || x.status === "absent"; });
      count.textContent = "ส่งแล้ว " + got + " คน · เหลือ " + left.length + " คน";
      modes.style.display = summary ? "none" : "";
      modeButtons.forEach(function (m) { m.el.setAttribute("aria-pressed", String(mode === m.key)); });
      doneBtn.textContent = summary ? "กลับไปรับงานต่อ" : "เสร็จ ดูคนที่เหลือ";
      fillTapGrid(body, summary ? left : list, summary, function (x) { return card(x, summary ? null : tap); });
      if (summary) {
        const title = make("p", "tap-count", left.length ? "เลขที่ที่ยังไม่ส่ง " + left.length + " คน" : "ส่งครบแล้ว");
        title.style.textAlign = "center";
        body.insertBefore(title, body.firstChild);
      }
    }

    function tap(x) {
      const done = x.status === "submitted" || x.status === "late" || (x.tapped && (x.status === "absent" || x.status === "no_permission"));
      if (done && !x.tapped && !confirm("เลขที่ " + x.no + " " + (x.st.name || "") + " บันทึกว่า" + TAP_LABELS[x.status] + "ไว้ก่อนแล้ว\nเปลี่ยนเป็นยังไม่ส่งใช่ไหม")) return;
      // แตะซ้ำ = กลับเป็นสถานะก่อนแตะ (เช่น ไม่มาโรงเรียน)
      const next = done ? (x.tapped ? x.before : "missing") : mode;
      if (!done) x.before = x.status;
      x.tapped = !done;
      x.status = next;
      x.waiting++;
      msg.textContent = (done ? "ยกเลิก " : "") + "เลขที่ " + x.no + " " + (x.st.name || "") + (done ? "" : " " + TAP_LABELS[next]);
      render();
      x.queue = x.queue.then(async function () {
        try {
          const result = await sendTeacherAction("teacher_update_work_status", {
            ...room, studentId: x.st.id, column: assignment.column, assignId: assignment.id, status: next
          });
          if (result && result.success === false) throw new Error(result.message);
          x.saved = next;
          (x.st.statuses || (x.st.statuses = []))[idx] = next;
          if (next !== "submitted" && x.st.deltas) x.st.deltas[idx] = 0;
        } catch (error) {
          if (x.status === next) { x.status = x.saved; x.tapped = false; }
          msg.textContent = "เลขที่ " + x.no + " บันทึกไม่สำเร็จ กรุณาแตะใหม่";
        }
        x.waiting--;
        render();
      });
    }

    doneBtn.onclick = function () { summary = !summary; msg.textContent = ""; render(); body.scrollTop = 0; };
    closeBtn.onclick = async function () {
      closeBtn.disabled = doneBtn.disabled = true;
      msg.textContent = "กำลังบันทึก...";
      await Promise.all(list.map(function (x) { return x.queue; }));
      layer.remove();
      document.body.classList.remove("tap-open");
      await loadTeacherWork(assignment.column);
    };
    render();
  }

  // ===================================================
  // กรอกคะแนนแบบแตะเลขที่
  // ===================================================

  const TAP_SCORE_CSS =
    ".tap-col{display:block;max-width:420px;width:100%;margin:.25rem auto 0;border:2px solid #e5defa;border-radius:.6rem;padding:.2rem .6rem;font:inherit;font-size:.9rem;background:#fff}" +
    ".tap-card.is-scored{background:#93c47d;border-color:#6aa84f}" +
    // การ์ดคะแนน: เลขที่ฝั่งซ้าย คะแนนอยู่ในกรอบขาวฝั่งขวา
    ".tap-card.has-score{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);align-items:stretch;column-gap:0;padding:3px}" +
    ".tap-card.has-score strong{align-self:center;justify-self:center}" +
    ".tap-card.has-score span{display:flex;align-items:center;justify-content:center;min-width:0;background:#fff;border:1px solid #c4b5fd;border-radius:.45rem;color:#5b21b6;font-size:1.45rem;font-weight:700;line-height:1}" +
    ".tap-card.has-score span.is-empty{color:#9ca3af;background:#f9fafb;border-style:dashed}" +
    "@media (max-width:600px){.tap-card.has-score{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:1px}.tap-card.has-score strong{font-size:.8rem}.tap-card.has-score span{font-size:1rem}}" +
    ".tap-card.is-picked{background:#ede9fe;border-color:#7c3aed;box-shadow:0 0 0 3px #7c3aed inset}" +
    ".tap-card.is-edited{background:#fde047;border-color:#ca8a04}" +
    ".tap-card.is-over{background:#fca5a5;border-color:#dc2626}" +
    ".tap-card.is-over.has-score span{color:#b91c1c;border-color:#dc2626}" +
    ".tap-full{margin:.15rem 0 0;font-size:.8rem;color:#6b7280}.tap-full b{color:#5b21b6}" +
    ".tap-legend{display:flex;justify-content:center;gap:.7rem;font-size:.7rem;color:#6b7280;margin-top:.15rem}.tap-legend i{display:inline-block;width:.7rem;height:.7rem;border-radius:.2rem;margin-right:.25rem;vertical-align:-1px;border:1px solid rgba(0,0,0,.2)}" +
    ".tap-pad{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:.25rem auto;max-width:900px}" +
    "@media (min-width:700px){.tap-pad{grid-template-columns:repeat(12,1fr) 2fr}}" +
    ".tap-pad button{border:1px solid #c4b5fd;border-radius:.5rem;background:#fff;color:#1f2937;font:inherit;font-size:1.15rem;font-weight:700;min-height:2.5rem;touch-action:manipulation}" +
    ".tap-pad button.is-next{background:#7c3aed;color:#fff;border-color:#7c3aed;font-size:.95rem;grid-column:1/-1}" +
    "@media (min-width:700px){.tap-pad button.is-next{grid-column:auto}}" +
    ".tap-same{display:flex;justify-content:center;align-items:center;gap:.5rem;margin:.25rem 0;font-size:.95rem}" +
    ".tap-same input{width:7rem;border:2px solid #7c3aed;border-radius:.6rem;padding:.3rem .6rem;font:inherit;font-size:1.1rem;font-weight:700;text-align:center}";

  let tapScoreColumnId = null;

  function openTapScore() {
    const room = selectedRoom();
    if (!lastScores || lastScores.room.subject !== room.subject || String(lastScores.room.room) !== String(room.room)) {
      alert("กำลังโหลดตารางคะแนน กรุณารอสักครู่");
      return;
    }
    const columns = lastScores.columns.filter(function (c) { return !isFormulaColTitle(c.title); });
    if (!columns.length) {
      alert("ยังไม่มีหัวข้อคะแนน กรุณากด + เพิ่มหัวข้อคะแนน ก่อน");
      return;
    }
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    function clean(v) { return v == null ? "" : String(v).trim(); }

    let column = columns.find(function (c) { return String(c.id) === String(window.__tapSelColId); }) || columns.find(function (c) { return String(c.id) === tapScoreColumnId; }) || columns[columns.length - 1];
    const list = sortByNumber(lastScores.students || []);
    let mode = "each";      // each = กรอกทีละคน, same = แตะให้คะแนนเท่ากัน
    let summary = false;
    let picked = null;      // การ์ดที่กำลังกรอก
    let typed = null;       // ค่าที่กำลังพิมพ์ (null = ยังไม่ได้พิมพ์)
    let undo = {};          // โหมดคะแนนเท่ากัน: ค่าก่อนแตะ

    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "กรอกคะแนนแบบแตะเลขที่");
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", "กรอกคะแนน ห้อง " + (lastScores.room.label || lastScores.room.room)));
    const select = make("select", "tap-col");
    select.setAttribute("aria-label", "ช่องคะแนน");
    columns.forEach(function (c) { select.appendChild(new Option(c.title, String(c.id))); });
    select.value = String(column.id);
    // ใช้หัวข้อที่เลือกไว้ในการ์ดด้านบน ไม่ต้องเลือกซ้ำ
    select.style.display = "none";
    const colName = make("p", "tap-colname", column.title);
    colName.style.cssText = "margin:.1rem 0 0;font-weight:700;color:#5b21b6;font-size:1.05rem";
    head.appendChild(select);
    head.appendChild(colName);
    const fullInfo = make("p", "tap-full");
    head.appendChild(fullInfo);
    const legend = make("div", "tap-legend");
    [["#93c47d", "มีคะแนน"], ["#fde047", "แก้แล้ว (รอบนี้)"], ["#fca5a5", "เกินคะแนนเต็ม"]].forEach(function (l) {
      const s = make("span"); const i = make("i"); i.style.background = l[0]; s.append(i, l[1]); legend.appendChild(s);
    });
    head.appendChild(legend);
    const bar = make("div", "tap-bar");
    const count = make("p", "tap-count");
    bar.appendChild(count);
    const modes = make("div", "tap-modes");
    const modeButtons = [["each", "กรอกทีละคน"], ["same", "แตะให้คะแนนเท่ากัน"]].map(function (m) {
      const b = make("button", "", m[1]);
      b.type = "button";
      b.onclick = function () {
        commit();
        picked = null;
        mode = m[0];
        msg.textContent = "";
        render();
        if (mode === "same") same.focus();
      };
      modes.appendChild(b);
      return { key: m[0], el: b };
    });
    bar.appendChild(modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const foot = make("div", "tap-foot");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");

    const sameRow = make("label", "tap-same", "คะแนนที่จะให้ ");
    const same = make("input");
    same.type = "number";
    same.step = "any";
    same.inputMode = "decimal";
    sameRow.appendChild(same);

    const pad = make("div", "tap-pad");
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", ".", "⌫", "ถัดไป"].forEach(function (k) {
      const b = make("button", k === "ถัดไป" ? "is-next" : "", k);
      b.type = "button";
      b.onclick = function () { press(k); };
      pad.appendChild(b);
    });

    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const doneBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = doneBtn.type = "button";
    actions.append(closeBtn, doneBtn);
    foot.append(msg, sameRow, pad, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    const queues = new Map();
    function scoreOf(st) { return clean((st.scores || {})[column.column]); }
    // คะแนนตอนเปิดหน้านี้ ไว้เทียบว่าใครถูกแก้ในรอบนี้ (ปิดแล้วเปิดใหม่จะนับใหม่)
    const origs = new Map();
    list.forEach(function (x) {
      const st = x.st;
      columns.forEach(function (c) { origs.set(st.id + "::" + c.id, clean((st.scores || {})[c.column])); });
    });
    function fullOf() { return window.ScoreFull ? window.ScoreFull.get(room, column.title) : null; }

    function save(st, col, value) {
      const scores = st.scores || (st.scores = {});
      const before = clean(scores[col.column]);
      if (before === value) return;
      scores[col.column] = value;
      const key = st.id + "::" + col.id;
      st.tapSaving = (st.tapSaving || 0) + 1;
      const next = (queues.get(key) || Promise.resolve()).then(async function () {
        try {
          const result = await sendTeacherAction("teacher_update_score", {
            ...room, studentId: st.id, column: col.column, colId: col.id, score: value
          });
          if (result && result.success === false) throw new Error(result.message);
        } catch (error) {
          if (clean(scores[col.column]) === value) scores[col.column] = before;
          msg.textContent = "เลขที่ " + studentNumber(st) + " บันทึกไม่สำเร็จ กรุณากรอกใหม่";
        }
        st.tapSaving--;
        render();
      });
      queues.set(key, next);
    }

    // บันทึกค่าที่พิมพ์ค้างไว้ของการ์ดที่เลือกอยู่
    function commit() {
      if (!picked || typed === null) return true;
      const value = typed.replace(/\.$/, "");
      if (value !== "" && !/^\d*\.?\d+$/.test(value)) {
        msg.textContent = "ตัวเลขไม่ถูกต้อง";
        return false;
      }
      const st = picked.st;
      typed = null;
      const text = value === "" ? "" : String(Number(value));
      msg.textContent = "เลขที่ " + picked.no + " " + (st.name || "") + " " + (text === "" ? "ลบคะแนนแล้ว" : "ได้ " + text);
      save(st, column, text);
      return true;
    }

    function pick(x) {
      if (!commit()) return;
      picked = x;
      typed = null;
      render();
    }

    function press(key) {
      if (mode !== "each") return;
      if (!picked) { msg.textContent = "แตะเลขที่ก่อน"; return; }
      if (key === "ถัดไป") {
        if (!commit()) return;
        picked = list[list.indexOf(picked) + 1] || null;
        if (!picked) msg.textContent += " · ครบคนสุดท้ายแล้ว";
      } else if (key === "⌫") {
        typed = (typed === null ? scoreOf(picked.st) : typed).slice(0, -1);
      } else {
        // พิมพ์ตัวแรกจะแทนคะแนนเดิม
        const now = typed === null ? "" : typed;
        if (key === "." && now.includes(".")) return;
        if (now.length >= 6) return;
        typed = (key === "." && now === "") ? "0." : now + key;
      }
      render();
    }

    function giveSame(x) {
      const value = same.value.trim();
      if (value === "" || !/^\d*\.?\d+$/.test(value)) {
        msg.textContent = "ใส่คะแนนที่จะให้ก่อน แล้วจึงแตะเลขที่";
        same.focus();
        return;
      }
      const st = x.st;
      const old = scoreOf(st);
      const text = String(Number(value));
      const key = String(st.id);
      if (Object.prototype.hasOwnProperty.call(undo, key) && old === undo[key].to) {
        const back = undo[key].from;
        delete undo[key];
        msg.textContent = "ยกเลิก เลขที่ " + x.no + " " + (st.name || "");
        save(st, column, back);
      } else {
        if (old === text) { msg.textContent = "เลขที่ " + x.no + " มีคะแนน " + text + " อยู่แล้ว"; return; }
        if (old !== "" && !confirm("เลขที่ " + x.no + " " + (st.name || "") + " มีคะแนน " + old + " อยู่แล้ว\nเปลี่ยนเป็น " + text + " ใช่ไหม")) return;
        undo[key] = { from: old, to: text };
        msg.textContent = "เลขที่ " + x.no + " " + (st.name || "") + " ได้ " + text;
        save(st, column, text);
      }
      render();
    }

    function card(x, onClick) {
      const typing = x === picked && typed !== null;
      const value = typing ? typed : scoreOf(x.st);
      const shownValue = typing ? value : fmt2(value);
      const full = fullOf();
      const over = full && value !== "" && Number(value) > full;
      const edited = scoreOf(x.st) !== origs.get(x.st.id + "::" + column.id);
      const cls = "tap-card has-score" + (x === picked ? " is-picked" : scoreOf(x.st) !== "" ? " is-scored" : "") +
        (edited && x !== picked ? " is-edited" : "") + (over ? " is-over" : "") + (x.st.tapSaving ? " is-saving" : "");
      const b = make("button", cls);
      b.type = "button";
      b.appendChild(make("strong", "", x.no));
      b.appendChild(make("span", value === "" ? "is-empty" : "", value === "" ? "–" : shownValue));
      b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || "") + (value === "" ? " ยังไม่มีคะแนน" : " คะแนน " + shownValue));
      b.onclick = function () { onClick(x); };
      return b;
    }

    function render() {
      const left = list.filter(function (x) { return scoreOf(x.st) === ""; });
      const fullNow = fullOf();
      fullInfo.replaceChildren();
      if (fullNow) { fullInfo.append("คะแนนเต็ม "); fullInfo.appendChild(make("b", "", fmt2(fullNow))); fullInfo.append(" คะแนน"); }
      else fullInfo.textContent = "ยังไม่ได้ตั้งคะแนนเต็มของช่องนี้ (ตั้งที่การ์ดในหน้าจัดการคะแนน)";
      count.textContent = "มีคะแนน " + (list.length - left.length) + " คน · เหลือ " + left.length + " คน";
      modeButtons.forEach(function (m) { m.el.setAttribute("aria-pressed", String(mode === m.key)); });
      modes.style.display = summary ? "none" : "";
      sameRow.style.display = !summary && mode === "same" ? "" : "none";
      pad.style.display = !summary && mode === "each" ? "" : "none";
      doneBtn.textContent = summary ? "กลับไปกรอกต่อ" : "เสร็จ ดูคนที่เหลือ";
      fillTapGrid(body, summary ? left : list, summary, function (x) {
        return card(x, summary ? function (item) {
          summary = false;
          mode = "each";
          pick(item);
        } : mode === "each" ? pick : giveSame);
      });
      if (summary) {
        body.insertBefore(make("p", "tap-count", left.length ? "เลขที่ที่ยังไม่มีคะแนน " + left.length + " คน" : "มีคะแนนครบทุกคนแล้ว"), body.firstChild);
        body.firstChild.style.textAlign = "center";
      }
    }

    function onKey(event) {
      if (event.target === same || event.target === select || mode !== "each" || summary) return;
      const map = { Backspace: "⌫", Enter: "ถัดไป", ",": "." };
      const key = map[event.key] || event.key;
      if (/^[0-9.]$/.test(key) || key === "⌫" || key === "ถัดไป") {
        event.preventDefault();
        press(key);
      }
    }
    document.addEventListener("keydown", onKey);

    select.onchange = function () {
      commit();
      column = columns.find(function (c) { return String(c.id) === select.value; });
      tapScoreColumnId = String(column.id);
      colName.textContent = column.title;
      picked = null;
      typed = null;
      undo = {};
      msg.textContent = "";
      render();
    };
    tapScoreColumnId = String(column.id);
    doneBtn.onclick = function () {
      if (!commit()) return;
      picked = null;
      summary = !summary;
      render();
      body.scrollTop = 0;
    };
    closeBtn.onclick = async function () {
      if (!commit()) return;
      closeBtn.disabled = doneBtn.disabled = true;
      msg.textContent = "กำลังบันทึก...";
      await Promise.all(Array.from(queues.values()));
      document.removeEventListener("keydown", onKey);
      layer.remove();
      document.body.classList.remove("tap-open");
      // โหลดใหม่เพื่อคิดช่อง รวมคะแนน / เกรด ให้ตรง
      await loadTeacherScores();
    };
    render();
  }


  // ===================================================
  // คำนวณคะแนนงาน: แปลงสถานะการส่งงานเป็นคะแนนเก็บ แล้วส่งเข้าตารางคะแนน
  // ===================================================
  function wcKey(room) { return "workCalc:" + room.subject + ":" + room.room; }
  function wcLoad(room) { return window.RoomKV.get(room, "wc", wcKey(room)); }
  function wcSave(room, cfg) { window.RoomKV.save(room, "wc", cfg); }
  function wcFloor(v) { return Math.floor(v * 100 + 1e-9) / 100; }
  function wcAddedKey(room, colId) { return "workCalcAdded:" + room.subject + ":" + room.room + ":" + colId; }
  // บันทึกว่าบวกคะแนนให้ใครไปแล้ว เก็บบนเซิร์ฟเวอร์ รูปแบบ {รหัสช่อง: {รหัสย่อนักเรียน: คะแนนก่อนบวก}}
  const wcSid = (room, id) => window.ScoreTotals.key(room.subject, room.room, id);
  function wcReadAdded(room, colId) {
    const all = window.RoomKV.get(room, "wcadd") || {};
    let legacy = {};
    try { legacy = JSON.parse(localStorage.getItem(wcAddedKey(room, colId))) || {}; } catch (e) {}
    const out = {};
    Object.keys(legacy).forEach(function (id) { out[wcSid(room, id)] = legacy[id]; });
    Object.assign(out, all[String(colId)] || {});
    return out;
  }
  function wcMarkAdded(room, colId, id, before) {
    const all = JSON.parse(JSON.stringify(window.RoomKV.get(room, "wcadd") || {}));
    const m = all[String(colId)] || (all[String(colId)] = {});
    Object.assign(m, wcReadAdded(room, colId));
    m[wcSid(room, id)] = before;
    window.RoomKV.put(room, "wcadd", all);
  }
  function wcFlushAdded(room) { const v = window.RoomKV.get(room, "wcadd"); if (v) window.RoomKV.save(room, "wcadd", v); }

  function wcPicked(cfg) {
    const all = (lastWork && lastWork.assignments) || [];
    if (!cfg || !Array.isArray(cfg.picked)) return all;
    const set = new Set(cfg.picked.map(String));
    const got = all.filter(function (a) { return set.has(String(a.id)); });
    return got;
  }

  // คืน {n, sub, late, miss, excl, per, score}  (score เป็น null เมื่อยังไม่ได้ตั้งคะแนนรวม)
  function wcCompute(student, assigns, cfg) {
    let sub = 0, late = 0, miss = 0, noperm = 0, excl = 0, delta = 0;
    assigns.forEach(function (a) {
      const i = Number(a.column) - 5;
      const st = (student.statuses || [])[i] || "missing";
      if (st === "submitted") { sub++; delta += Number((student.deltas || [])[i] || 0) || 0; }
      else if (st === "late") late++;
      else if (st === "no_permission") { noperm++; if (cfg && cfg.npMode === "exclude") excl++; }
      else if (st === "absent") { if (cfg && cfg.absentMode === "exclude") excl++; else miss++; }
      else miss++;
    });
    const n = assigns.length;
    const counted = n - excl;
    const out = { n: n, counted: counted, sub: sub, late: late, miss: miss, noperm: noperm, excl: excl, per: 0, score: null };
    const total = cfg ? Number(cfg.total) : 0;
    if (!(total > 0) || !n) return out;
    if (counted <= 0) { out.score = 0; return out; }
    const per = total / counted;
    out.per = per;
    const lateVal = Number(cfg.lateVal) || 0;
    const lateEach = cfg.lateMode === "deduct" ? Math.max(0, per - lateVal) : per * Math.min(100, Math.max(0, lateVal)) / 100;
    let raw = sub * per + late * lateEach;
    if (cfg.npMode === "deduct") raw -= noperm * Math.max(0, Number(cfg.npVal) || 0);
    if (cfg.useDelta !== false) raw += delta;
    out.score = wcFloor(Math.max(0, raw));
    return out;
  }

  const WC_CSS = [
    ".wc-table tbody tr.wc-np td{background:#fff4e5!important}",
    ".wc-edit{width:5.2rem;padding:.3rem .4rem;border:1.5px solid #ddd6fe;border-radius:.6rem;background:#fff;text-align:center;font:600 16px 'AppFont',sans-serif;color:#432ba8}",
    ".wc-edit.mine{border-color:#f59e0b;background:#fffbeb}",
    ".wc-undo{margin-left:.3rem;border:0;background:#fef3c7;color:#92400e;border-radius:.5rem;padding:.25rem .5rem;cursor:pointer}",
    ".wc-table td small{display:block;font-size:.7rem;font-weight:500;color:#b45309;white-space:nowrap}",
    ".wc-layer button.wc-stat.np{border:1.5px solid #f0b968;background:#fff;color:#a85a07;font-family:inherit;cursor:pointer}",
    ".wc-layer button.wc-stat.np.on{background:#b45309;border-color:#b45309;color:#fff}",
    /* ---------- โครง ---------- */
    ".wc-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:1200;background:rgba(34,27,58,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:12px;animation:wcFade .2s ease}",
    "body.tap-open #contact-teacher{display:none!important}",
    ".wc-box{width:100%;max-width:780px;max-height:100%;display:flex;flex-direction:column;background:#fff;color:#221b3a;border-radius:1.5rem;box-shadow:0 24px 70px rgba(34,27,58,.32);overflow:hidden;animation:wcPop .26s ease}",
    ".wc-head{flex:none;display:flex;align-items:center;gap:.8rem;padding:1rem 1.1rem .9rem;border-bottom:1px solid #eee9fb;background:linear-gradient(135deg,#faf8ff,#fff)}",
    ".wc-head-ico{flex:none;width:2.8rem;height:2.8rem;display:grid;place-items:center;border-radius:.95rem;background:#f1edff;color:#5b3fd6}",
    ".wc-head-ico svg{width:1.45rem;height:1.45rem}",
    ".wc-head-text{flex:1;min-width:0}",
    ".wc-title{font-size:1.05rem;font-weight:600;line-height:1.35;color:#432ba8}",
    ".wc-sub{font-size:.74rem;color:#8b86a3;margin-top:.05rem}",
    ".wc-x{flex:none;width:2.4rem;height:2.4rem;display:grid;place-items:center;border:0;border-radius:999px;background:#f4f1fb;color:#6b6685;font-size:1.35rem;line-height:1;cursor:pointer;transition:background .15s,color .15s}",
    ".wc-x:hover{background:#e9e2fb;color:#432ba8}",
    ".wc-main{flex:1;min-height:0;overflow:auto;padding:1rem 1.1rem;display:flex;flex-direction:column;gap:.85rem;background:#faf9fd}",
    ".wc-sec{background:#fff;border:1px solid #e6e1f5;border-radius:1.15rem;padding:.9rem 1rem 1rem;display:flex;flex-direction:column;gap:.7rem;box-shadow:0 1px 2px rgba(34,27,58,.04)}",
    ".wc-sec-head{display:flex;align-items:center;gap:.65rem}",
    ".wc-sec h4{flex:1;margin:0;font-size:.95rem;font-weight:600;color:#221b3a;line-height:1.4}",
    ".wc-hint{margin:0;font-size:.76rem;line-height:1.65;color:#8b86a3}",
    ".wc-lab{display:block;margin-bottom:.3rem;font-size:.78rem;font-weight:500;color:#4b4768}",
    ".wc-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.wc-row>*{min-width:0}",

    /* ---------- ช่องกรอก ---------- */
    ".wc-input{width:100%;height:2.6rem;box-sizing:border-box;padding:0 .9rem;border:1.5px solid #e6e1f5;border-radius:.85rem;font:inherit;font-size:.9rem;color:#221b3a;background:#fbfaff;min-width:0;transition:border-color .15s,box-shadow .15s,background .15s}",
    ".wc-input:hover{border-color:#cfc6ee}",
    ".wc-input:focus{outline:none;border-color:#5b3fd6;background:#fff;box-shadow:0 0 0 4px rgba(91,63,214,.15)}",
    ".wc-input::placeholder{color:#b3aecb}",
    ".wc-input-wrap{position:relative}",
    ".wc-input-wrap .wc-input{padding-right:4.4rem}",
    ".wc-unit{position:absolute;right:1rem;top:50%;transform:translateY(-50%);font-size:.78rem;color:#8b86a3;pointer-events:none}",
    ".wc-total{height:2.8rem;font-size:1.1rem;font-weight:600;color:#432ba8}",
    ".wc-select{-webkit-appearance:none;appearance:none;padding-right:2.5rem;background:#fbfaff url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%278%27%20fill=%27none%27%20stroke=%27%23221b3a%27%20stroke-width=%272%27%3E%3Cpath%20d=%27M1%201l5%205%205-5%27/%3E%3C/svg%3E) no-repeat right 1rem center}",
    ".wc-quick{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}",
    ".wc-quick-lab{font-size:.74rem;color:#8b86a3;margin-right:.2rem}",
    ".wc-chip{min-width:2.6rem;height:1.9rem;padding:0 .75rem;border:1.5px solid #e6e1f5;border-radius:999px;background:#fff;color:#5b3fd6;font:inherit;font-size:.8rem;cursor:pointer;transition:background .15s,border-color .15s,color .15s}",
    ".wc-chip:hover{background:#f1edff}",
    ".wc-chip.on{background:#5b3fd6;border-color:#5b3fd6;color:#fff}",
    ".wc-chip:disabled{opacity:.5;cursor:not-allowed}",

    /* ---------- เลือกงาน ---------- */
    ".wc-link{flex:none;border:0;background:none;padding:.25rem .5rem;border-radius:.6rem;color:#5b3fd6;font:inherit;font-size:.78rem;cursor:pointer}",
    ".wc-link:hover{background:#f1edff}.wc-link:disabled{opacity:.5;cursor:not-allowed}",
    ".wc-pickbar{display:flex;gap:.2rem;margin:-.25rem 0 -.1rem -.5rem}",
    ".wc-count{flex:none;padding:.1rem .65rem;border-radius:999px;background:#f1edff;color:#432ba8;font-size:.74rem;font-weight:500}",
    ".wc-picks{display:flex;flex-wrap:wrap;gap:.45rem}",
    ".wc-pill{position:relative;display:inline-flex;align-items:center;gap:.45rem;padding:.4rem .85rem .4rem .65rem;border:1.5px solid #e6e1f5;border-radius:999px;background:#fff;color:#4b4768;font-size:.8rem;line-height:1.3;cursor:pointer;user-select:none;transition:border-color .15s,background .15s,color .15s}",
    ".wc-pill:hover{border-color:#cfc6ee}",
    ".wc-pill input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}",
    ".wc-pill i{flex:none;width:1.1rem;height:1.1rem;display:grid;place-items:center;border:1.5px solid #cfc6ee;border-radius:.35rem;background:#fff}",
    ".wc-pill.on{border-color:#5b3fd6;background:#f1edff;color:#432ba8}",
    ".wc-pill.on i{background:#5b3fd6;border-color:#5b3fd6}",
    ".wc-pill.on i::after{content:'';width:.3rem;height:.55rem;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}",
    ".wc-pill:focus-within{box-shadow:0 0 0 3px rgba(91,63,214,.22)}",
    ".wc-callout{display:flex;flex-direction:column;gap:.1rem;padding:.65rem .9rem;border-radius:.95rem;background:#f1edff;color:#432ba8;font-size:.82rem}",
    ".wc-callout b{font-weight:600}.wc-callout span{font-size:.74rem;color:#6b5bb5}",
    ".wc-callout.warn{background:#fff4e0;color:#92400e}.wc-callout.warn span{color:#b45309}",

    /* ---------- กติกา (พับได้) ---------- */
    ".wc-fold .wc-sec-head{cursor:pointer}",
    ".wc-chev{flex:none;width:.6rem;height:.6rem;margin:0 .35rem .2rem 0;border:solid #8b86a3;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .2s}",
    ".wc-fold.open .wc-chev{transform:rotate(225deg);margin-bottom:-.2rem}",
    ".wc-rule-sum{font-size:.78rem;line-height:1.6;color:#6b6685;padding-left:0}",
    ".wc-fold.open .wc-rule-sum{display:none}",
    ".wc-fold-body{display:none;flex-direction:column;gap:.85rem}",
    ".wc-fold.open .wc-fold-body{display:flex}",
    ".wc-seg{display:flex;gap:.25rem;padding:.25rem;background:#f4f1fb;border-radius:.95rem}",
    ".wc-seg button{flex:1 1 0;min-height:2.5rem;padding:.2rem .45rem;border:0;border-radius:.75rem;background:transparent;color:#6b6685;font:inherit;font-size:.8rem;line-height:1.3;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}",
    ".wc-seg button.on{background:#fff;color:#432ba8;font-weight:600;box-shadow:0 1px 4px rgba(34,27,58,.16)}",
    ".wc-seg button:disabled{opacity:.45;cursor:not-allowed}",
    ".wc-switch{position:relative;display:flex;align-items:center;gap:.75rem;font-size:.82rem;color:#374151;cursor:pointer}",
    ".wc-switch input{position:absolute;opacity:0;width:1px;height:1px}",
    ".wc-switch i{flex:none;position:relative;width:2.7rem;height:1.55rem;border-radius:999px;background:#d9d4ec;transition:background .2s}",
    ".wc-switch i::after{content:'';position:absolute;top:.2rem;left:.2rem;width:1.15rem;height:1.15rem;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}",
    ".wc-switch input:checked+i{background:#5b3fd6}",
    ".wc-switch input:checked+i::after{transform:translateX(1.15rem)}",
    ".wc-switch input:focus-visible+i{box-shadow:0 0 0 3px rgba(91,63,214,.28)}",

    /* ---------- ตัวอย่างผล ---------- */
    ".wc-stats{display:flex;flex-wrap:wrap;gap:.4rem}",
    ".wc-exp{display:flex;gap:.4rem;flex:none}",
    ".wc-exp button{height:1.9rem;padding:0 .8rem;border:1.5px solid #d9d4ec;border-radius:999px;background:#fff;color:#5b3fd6;font:inherit;font-size:.76rem;font-weight:500;cursor:pointer;transition:background .15s}",
    ".wc-exp button:hover{background:#f1edff}.wc-exp button:disabled{opacity:.5;cursor:not-allowed}",
    ".wc-stat{display:inline-flex;align-items:center;padding:.25rem .8rem;border-radius:999px;font-size:.76rem;font-weight:500}",
    ".wc-stat.ok{background:#e8f8ee;color:#15803d}.wc-stat.skip{background:#fff4e0;color:#b45309}",
    ".wc-tablewrap{max-height:36vh;overflow:auto;border:1px solid #eee9fb;border-radius:.95rem}",
    ".wc-table{width:100%;border-collapse:separate;border-spacing:0;font-size:.78rem}",
    ".wc-table th,.wc-table td{padding:.5rem .7rem;text-align:left;border-bottom:1px solid #f1eef9;white-space:nowrap}",
    ".wc-table th{position:sticky;top:0;z-index:1;background:#f1edff;color:#432ba8;font-weight:600}",
    ".wc-table tbody tr:nth-child(even) td{background:#faf9fd}",
    ".wc-table tbody tr:last-child td{border-bottom:0}",
    ".wc-table .num{text-align:center}",
    ".wc-score{font-weight:600;color:#221b3a}",
    ".wc-skip{color:#b45309}.wc-ok{color:#15803d;font-weight:600}",

    /* ---------- ส่วนท้าย ---------- */
    ".wc-foot{flex:none;padding:.8rem 1.1rem calc(.9rem + env(safe-area-inset-bottom));border-top:1px solid #eee9fb;background:#fff}",
    ".wc-msg{margin-bottom:.55rem;font-size:.8rem;line-height:1.55;color:#4b4768}",
    ".wc-msg:empty{display:none}",
    ".wc-actions{display:flex;gap:.6rem;justify-content:flex-end}",
    ".wc-actions button{min-height:2.6rem;padding:.4rem 1.4rem;border:1.5px solid #d9d4ec;border-radius:999px;background:#fff;color:#4b4768;font:inherit;font-size:.88rem;font-weight:500;cursor:pointer;transition:background .15s,opacity .15s}",
    ".wc-actions button:hover{background:#f7f5fc}",
    ".wc-actions button:disabled{opacity:.55;cursor:not-allowed}",
    ".wc-actions button.wc-go{flex:1 1 auto;max-width:22rem;background:#5b3fd6;border-color:#5b3fd6;color:#fff;box-shadow:0 6px 16px rgba(91,63,214,.3)}",
    ".wc-actions button.wc-go:hover{background:#432ba8}",
    ".wc-actions button.wc-go:disabled{background:#cbbff3;border-color:#cbbff3;box-shadow:none;opacity:1}",
    ".wc-none{color:#9ca3af}",
    ".wc-layer{box-sizing:border-box}",
    ".wc-side{display:flex;flex-direction:column;gap:.85rem;flex:none}",
    ".wc-preview{flex:none}",
    ".wc-preview .wc-tablewrap{max-height:62vh;max-height:62dvh}",
    ".wc-preview .wc-table{font-size:.86rem}",
    "@media (min-width:900px){",
    ".wc-box{max-width:1240px;height:100%}",
    ".wc-main{flex-direction:row;overflow:hidden}",
    ".wc-side{flex:0 0 340px;min-height:0;overflow:auto;padding-right:.2rem}",
    ".wc-side>.wc-sec{flex:none}",
    ".wc-side .wc-row{grid-template-columns:1fr}",
    ".wc-side>.wc-sec:nth-child(4){order:-1}",
    ".wc-side .wc-picks{max-height:11rem;overflow:auto}",
    ".wc-preview{flex:1 1 auto;min-width:0;min-height:0}",
    ".wc-preview .wc-tablewrap{flex:1 1 0;min-height:0;max-height:none}",
    ".wc-preview .wc-table th,.wc-preview .wc-table td{padding:.55rem .6rem}",
    "}",
    "@keyframes wcFade{from{opacity:0}to{opacity:1}}",
    "@keyframes wcPop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}",
    "@keyframes wcSheet{from{opacity:.5;transform:translateY(48px)}to{opacity:1;transform:translateY(0)}}",

    /* ---------- มือถือ: เลื่อนขึ้นจากด้านล่าง ---------- */
    "@media (max-width:640px){",
    ".wc-layer{align-items:flex-end;padding:0}",
    ".wc-box{max-width:none;max-height:94%;border-radius:1.5rem 1.5rem 0 0;animation:wcSheet .28s ease}",
    ".wc-head{padding:.9rem .95rem .8rem}",
    ".wc-main{padding:.8rem .8rem;gap:.7rem}",
    ".wc-sec{padding:.8rem .85rem .9rem;border-radius:1rem}",
    ".wc-row{grid-template-columns:1fr}",
    ".wc-input,.wc-select{font-size:16px}",
    ".wc-total{font-size:16px}",
    ".wc-total{font-size:1.1rem}",
    ".wc-rule-sum{padding-left:0}",
    ".wc-foot{padding:.7rem .85rem calc(.8rem + env(safe-area-inset-bottom))}",
    ".wc-actions button{padding:.4rem 1.1rem}",
    ".wc-actions button.wc-go{max-width:none}",
    ".wc-table th,.wc-table td{padding:.4rem .5rem;font-size:.74rem}",
    ".wc-edit{width:4rem}",
    "}"
  ].join("");

  async function openWorkCalc(room) {
    if (!lastWork || !lastWork.assignments.length) { alert("ห้องนี้ยังไม่มีงาน"); return; }
    let wcStyle = document.getElementById("wc-style");
    if (!wcStyle) { wcStyle = document.createElement("style"); wcStyle.id = "wc-style"; document.head.appendChild(wcStyle); }
    wcStyle.textContent = WC_CSS;
    document.querySelectorAll(".wc-layer").forEach(function (n) { n.remove(); });

    try { await Promise.all([window.RoomKV.load(room, "wc", wcKey(room)), window.RoomKV.load(room, "wcadd")]); } catch (e) {}
    const saved = wcLoad(room) || {};
    const hasSaved = Object.keys(saved).length > 0;
    const students = sortByNumber(lastWork.students || []).map(function (x) { return x.st; });
    const assigns = lastWork.assignments;
    let table = { columns: [], students: [] };
    let plan = [];
    let expRows = [];
    let busy = false;
    const manual = {};   // คะแนนที่ครูแก้เองรายคน (id → คะแนน) ใช้แทนคะแนนที่คำนวณได้

    function el(tag, cls, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }
    function lab(text) { return el("span", "wc-lab", text); }
    function svgIcon(paths) {
      const NS = "http://www.w3.org/2000/svg";
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
      s.setAttribute("stroke-width", "1.9"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
      s.setAttribute("aria-hidden", "true");
      paths.forEach(function (d) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
      return s;
    }
    // หัวข้อแต่ละส่วน: วงกลมเลขขั้น + ชื่อ (+ คำอธิบายสั้น ๆ)
    function section(step, title, hint) {
      const root = el("section", "wc-sec");
      const head = el("div", "wc-sec-head");
      head.append(el("h4", "", title));
      root.appendChild(head);
      if (hint) root.appendChild(el("p", "wc-hint", hint));
      return { root: root, head: head };
    }
    // ปุ่มเลือกแบบแท็บ ผูกกับ <select> ที่ซ่อนไว้ (ค่าและเหตุการณ์ change ใช้ select เดิม)
    const segSyncs = [];
    function seg(select, labels) {
      const wrap = el("div", "wc-seg");
      wrap.setAttribute("role", "group");
      const btns = Array.prototype.map.call(select.options, function (o) {
        const b = el("button", "", labels[o.value] || o.text);
        b.type = "button"; b.dataset.v = o.value;
        b.addEventListener("click", function () {
          if (select.disabled || select.value === o.value) return;
          select.value = o.value;
          select.dispatchEvent(new Event("change"));
        });
        wrap.appendChild(b);
        return b;
      });
      segSyncs.push(function () {
        btns.forEach(function (b) {
          const on = b.dataset.v === select.value;
          b.classList.toggle("on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
          b.disabled = !!select.disabled;
        });
      });
      return wrap;
    }
    function syncSegs() { segSyncs.forEach(function (f) { f(); }); }

    const layer = el("div", "wc-layer");
    document.body.classList.add("tap-open");
    const box = el("div", "wc-box");
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");

    // ---------- หัวหน้าต่าง ----------
    const head = el("div", "wc-head");
    const ico = el("div", "wc-head-ico");
    ico.appendChild(svgIcon(["M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M8 7h8", "M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"]));
    const titles = el("div", "wc-head-text");
    titles.append(
      el("div", "wc-title", "คำนวณคะแนนงาน"),
      el("div", "wc-sub", "ห้อง " + room.room + " · นักเรียน " + students.length + " คน · " + assigns.length + " งาน")
    );
    const xBtn = el("button", "wc-x", "×"); xBtn.type = "button"; xBtn.setAttribute("aria-label", "ปิดหน้าต่าง");
    head.append(ico, titles, xBtn);
    const main = el("div", "wc-main");

    // ---------- 1) คะแนนเต็ม ----------
    const total = el("input", "wc-input wc-total");
    total.type = "number"; total.min = "0"; total.step = "any"; total.inputMode = "decimal";
    total.placeholder = "เช่น 15"; total.value = saved.total || "";
    const totalWrap = el("div", "wc-input-wrap"); totalWrap.append(total, el("span", "wc-unit", "คะแนน"));
    const quick = el("div", "wc-quick");
    quick.appendChild(el("span", "wc-quick-lab", "เลือกเร็ว"));
    const quickBtns = [10, 15, 20, 25, 30].map(function (n) {
      const b = el("button", "wc-chip", String(n)); b.type = "button";
      b.addEventListener("click", function () { total.value = String(n); onChange(); });
      quick.appendChild(b);
      return { b: b, n: n };
    });
    const s1 = section(1, "คะแนนเก็บเต็มกี่คะแนน", "กรอกคะแนนรวมที่นักเรียนจะได้ เมื่อส่งงานที่เลือกครบทุกชิ้น");
    s1.root.append(totalWrap, quick);

    // ---------- 2) เลือกงาน ----------
    const pickSet = new Set((Array.isArray(saved.picked) ? saved.picked : assigns.map(function (a) { return a.id; })).map(String));
    const picks = el("div", "wc-picks");
    const boxes = assigns.map(function (a) {
      const l = el("label", "wc-pill");
      const c = document.createElement("input"); c.type = "checkbox"; c.checked = pickSet.has(String(a.id)); c.value = a.id;
      l.append(c, el("i"), el("span", "", a.title));
      picks.appendChild(l);
      return c;
    });
    const allBtn = el("button", "wc-link", "เลือกทั้งหมด"); allBtn.type = "button";
    const noneBtn = el("button", "wc-link", "ล้าง"); noneBtn.type = "button";
    const pickCount = el("span", "wc-count");
    const info = el("div", "wc-callout");
    const s2 = section(2, "เลือกงานที่นำมานับ");
    s2.head.appendChild(pickCount);
    const pickBar = el("div", "wc-pickbar"); pickBar.append(allBtn, noneBtn);
    s2.root.append(pickBar, picks, info);

    // ---------- 3) กติกา (พับเก็บได้) ----------
    const lateMode = el("select");
    lateMode.append(new Option("ได้กี่ % ของชิ้นนั้น", "pct"), new Option("หักชิ้นละกี่คะแนน", "deduct"));
    lateMode.value = saved.lateMode || "pct";
    const lateVal = el("input", "wc-input"); lateVal.type = "number"; lateVal.min = "0"; lateVal.step = "any"; lateVal.inputMode = "decimal";
    lateVal.value = saved.lateVal != null ? saved.lateVal : 50;
    const lateLabelText = lab("ได้กี่เปอร์เซ็นต์ของชิ้นนั้น");
    const lateUnit = el("span", "wc-unit", "%");
    const absentMode = el("select");
    absentMode.append(new Option("ไม่มาโรงเรียน = ได้ 0 ชิ้นนั้น", "zero"), new Option("ไม่มาโรงเรียน = ไม่นับชิ้นนั้น", "exclude"));
    absentMode.value = saved.absentMode || "zero";
    const npMode = el("select");
    npMode.append(new Option("เท่างานค้าง", "zero"), new Option("หักคะแนนเพิ่ม", "deduct"), new Option("ไม่นับชิ้นนั้น", "exclude"));
    npMode.value = saved.npMode || "zero";
    const npVal = el("input", "wc-input"); npVal.type = "number"; npVal.min = "0"; npVal.step = "any"; npVal.inputMode = "decimal";
    npVal.value = saved.npVal != null ? saved.npVal : 1;
    const useDelta = document.createElement("input"); useDelta.type = "checkbox"; useDelta.checked = saved.useDelta !== false;
    const deltaLabel = el("label", "wc-switch");
    deltaLabel.append(useDelta, el("i"), el("span", "", "รวมคะแนน +1/-1 ที่ให้ไว้ในแต่ละงาน"));

    const s3 = section(3, "กติกาการให้คะแนน");
    s3.root.classList.add("wc-fold");
    if (!hasSaved) s3.root.classList.add("open");
    const chev = el("span", "wc-chev"); s3.head.appendChild(chev);
    s3.head.setAttribute("role", "button"); s3.head.tabIndex = 0;
    s3.head.setAttribute("aria-expanded", hasSaved ? "false" : "true");
    function toggleFold() {
      const open = s3.root.classList.toggle("open");
      s3.head.setAttribute("aria-expanded", open ? "true" : "false");
    }
    s3.head.addEventListener("click", toggleFold);
    s3.head.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleFold(); } });
    const ruleSum = el("div", "wc-rule-sum");
    const foldBody = el("div", "wc-fold-body");
    const lateRow = el("div", "wc-row");
    const lateModeField = el("div"); lateModeField.append(lab("ส่งช้า ให้คะแนนแบบไหน"), seg(lateMode, { pct: "ได้เป็น %", deduct: "หักเป็นคะแนน" }));
    const lateValWrap = el("div", "wc-input-wrap"); lateValWrap.append(lateVal, lateUnit);
    const lateValField = el("div"); lateValField.append(lateLabelText, lateValWrap);
    lateRow.append(lateModeField, lateValField);
    const absentField = el("div"); absentField.append(lab("ไม่มาโรงเรียน"), seg(absentMode, { zero: "ได้ 0 คะแนน", exclude: "ไม่นับชิ้นนั้น" }));
    const npField = el("div"); npField.append(lab("ไม่มีสิทธิ์ส่ง"), seg(npMode, { zero: "เท่างานค้าง", deduct: "หักเพิ่ม", exclude: "ไม่นับ" }));
    const npValWrap = el("div", "wc-input-wrap"); npValWrap.append(npVal, el("span", "wc-unit", "คะแนน"));
    const npValField = el("div"); npValField.append(lab("หักเพิ่มชิ้นละกี่คะแนน"), npValWrap);
    const npHint = el("p", "wc-hint");
    const npNote = el("div", "wc-callout");
    let npOnly = false;
    foldBody.append(lateRow, absentField, npField, npValField, npHint, npNote, deltaLabel, el("p", "wc-hint", "ยังไม่ส่ง = 0 คะแนน"));
    s3.root.append(ruleSum, foldBody);

    // ---------- 4) ปลายทาง ----------
    const dest = el("select", "wc-input wc-select");
    const newName = el("input", "wc-input"); newName.type = "text"; newName.placeholder = "ตั้งชื่อช่องคะแนนใหม่ เช่น คะแนนเก็บ"; newName.value = saved.destTitle || "คะแนนเก็บ";
    const mode = el("select");
    mode.append(new Option("ข้ามคนที่มีคะแนนแล้ว", "skip"), new Option("เขียนทับคะแนนเดิม", "over"), new Option("บวกเพิ่มเข้าช่องเดิม", "add"));
    mode.value = "skip";
    const modeHint = el("p", "wc-hint");
    const s4 = section(4, "ส่งเข้าช่องคะแนนไหน");
    const destField = el("div"); destField.append(lab("ช่องปลายทาง"), dest);
    const modeField = el("div"); modeField.append(lab("ถ้าช่องนั้นมีคะแนนอยู่แล้ว"), seg(mode, { skip: "ข้ามที่มีแล้ว", over: "เขียนทับ", add: "บวกเพิ่ม" }), modeHint);
    s4.root.append(destField, newName, modeField);

    // ---------- 5) ตัวอย่างผล ----------
    const stats = el("div", "wc-stats");
    const wrap = el("div", "wc-tablewrap");
    const s5 = section(5, "ตัวอย่างผลก่อนส่ง");
    const exp = el("div", "wc-exp");
    const pdfBtn = el("button", "", "PDF"); pdfBtn.type = "button"; pdfBtn.title = "ส่งออกตารางตัวอย่างเป็น PDF";
    const xlsBtn = el("button", "", "Excel"); xlsBtn.type = "button"; xlsBtn.title = "ส่งออกตารางตัวอย่างเป็น Excel";
    exp.append(pdfBtn, xlsBtn); s5.head.appendChild(exp);
    s5.root.append(stats, wrap);

    // จอกว้าง: ตัวเลือกอยู่ซ้าย ตารางอยู่ขวาเต็มความสูง
    const side = el("div", "wc-side"); side.append(s1.root, s2.root, s3.root, s4.root);
    s5.root.classList.add("wc-preview");
    main.append(side, s5.root);

    // ---------- ส่วนท้าย ----------
    const foot = el("div", "wc-foot");
    const msg = el("div", "wc-msg"); msg.setAttribute("aria-live", "polite");
    const actions = el("div", "wc-actions");
    const closeBtn = el("button", "", "ปิด"); closeBtn.type = "button";
    const go = el("button", "wc-go", "ส่งคะแนนเข้าตาราง"); go.type = "button"; go.disabled = true;
    actions.append(closeBtn, go); foot.append(msg, actions);
    box.append(head, main, foot); layer.appendChild(box); document.body.appendChild(layer);

    function onKey(e) { if (e.key === "Escape") close(); }
    function close() {
      if (busy) return;
      const left = Object.keys(manual).length;
      if (left && !confirm("มีคะแนนที่แก้เองยังไม่ได้ส่ง " + left + " คน ปิดหน้านี้เลยไหม")) return;
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("tap-open"); layer.remove();
    }
    document.addEventListener("keydown", onKey);
    closeBtn.onclick = close;
    xBtn.onclick = close;
    layer.addEventListener("click", function (e) { if (e.target === layer) close(); });

    function cfgNow() {
      return {
        total: Number(total.value) || 0,
        picked: assigns.filter(function (a, i) { return boxes[i].checked; }).map(function (a) { return a.id; }),
        lateMode: lateMode.value, lateVal: Number(lateVal.value) || 0,
        absentMode: absentMode.value, useDelta: useDelta.checked,
        npMode: npMode.value, npVal: Number(npVal.value) || 0,
        destTitle: dest.value === "__new" ? newName.value.trim() : ((table.columns.find(function (c) { return String(c.id) === dest.value; }) || {}).title || "")
      };
    }

    function colOf(id) { return table.columns.find(function (c) { return String(c.id) === String(id); }); }

    function preview() {
      // จำช่องที่กำลังพิมพ์และตำแหน่งเลื่อน ไว้คืนหลังวาดตารางใหม่
      const act = document.activeElement;
      const focusId = act && wrap.contains(act) ? act.dataset.id : null;
      const top = wrap.scrollTop, left = wrap.scrollLeft;
      const cfg = cfgNow();
      const picked = wcPicked(cfg);
      const isNew = dest.value === "__new";
      newName.style.display = isNew ? "" : "none";
      mode.disabled = isNew;
      const how = isNew ? "skip" : mode.value;
      lateVal.max = cfg.lateMode === "pct" ? "100" : "";
      lateLabelText.textContent = cfg.lateMode === "pct" ? "ได้กี่เปอร์เซ็นต์ของชิ้นนั้น" : "หักชิ้นละกี่คะแนน";
      lateUnit.textContent = cfg.lateMode === "pct" ? "%" : "คะแนน";
      npValField.style.display = cfg.npMode === "deduct" ? "" : "none";
      npHint.textContent = cfg.npMode === "deduct" ? "ชิ้นที่ไม่มีสิทธิ์ส่งได้ 0 แล้วหักจากคะแนนรวมอีกชิ้นละ " + cfg.npVal + " คะแนน (ไม่ต่ำกว่า 0)"
        : cfg.npMode === "exclude" ? "ตัดชิ้นนั้นออก แล้วคิดคะแนนเต็มจากงานที่เหลือของคนนั้น"
        : "ได้ 0 คะแนนในชิ้นนั้น เหมือนยังไม่ส่ง";
      const col = isNew ? null : colOf(dest.value);
      const added = how === "add" && col ? wcReadAdded(room, col.id) : {};
      const oldOf = {};
      (table.students || []).forEach(function (s) { oldOf[String(s.id)] = col ? s.scores && s.scores[col.column] : ""; });

      // ปุ่มเลือกเร็ว / ป้ายงานที่เลือก / จำนวนงาน
      quickBtns.forEach(function (q) { q.b.classList.toggle("on", Number(total.value) === q.n); });
      boxes.forEach(function (c) { c.parentNode.classList.toggle("on", c.checked); });
      pickCount.textContent = picked.length + "/" + assigns.length;

      info.replaceChildren();
      info.classList.toggle("warn", !picked.length);
      if (!picked.length) {
        info.append(el("b", "", "ยังไม่ได้เลือกงาน"), el("span", "", "ติ๊กงานที่ต้องการนับด้านบน"));
      } else if (!(cfg.total > 0)) {
        info.append(el("b", "", "เลือกแล้ว " + picked.length + " งาน"), el("span", "", "กรอกคะแนนเก็บเต็มด้านบน เพื่อให้ระบบคำนวณ"));
      } else {
        info.append(el("b", "", "นับ " + picked.length + " งาน · ชิ้นละ " + fmt2(wcFloor(cfg.total / picked.length)) + " คะแนน"), el("span", "", "ส่งครบทุกชิ้นได้ " + fmt2(cfg.total) + " คะแนน"));
      }

      // สรุปกติกาตอนพับเก็บ
      ruleSum.textContent = "ส่งช้า " + (cfg.lateMode === "pct" ? "ได้ " + cfg.lateVal + "%" : "หักชิ้นละ " + cfg.lateVal + " คะแนน") +
        " · ไม่มาโรงเรียน " + (cfg.absentMode === "exclude" ? "ไม่นับชิ้นนั้น" : "ได้ 0") +
        " · ไม่มีสิทธิ์ " + (cfg.npMode === "deduct" ? "หักเพิ่มชิ้นละ " + cfg.npVal : cfg.npMode === "exclude" ? "ไม่นับ" : "เท่างานค้าง") +
        " · " + (cfg.useDelta ? "รวม +1/-1" : "ไม่รวม +1/-1") + " (แตะเพื่อแก้)";

      modeHint.textContent = isNew ? "จะสร้างช่องใหม่ แล้วใส่คะแนนให้ทุกคน"
        : how === "skip" ? "คนที่มีคะแนนในช่องนี้อยู่แล้วจะไม่ถูกแก้"
        : how === "over" ? "แทนที่คะแนนเดิมของทุกคน (ระบบจะถามยืนยันก่อนส่ง)"
        : "บวกเข้ากับคะแนนเดิมในช่อง (ระบบจะถามยืนยันก่อนส่ง)";

      plan = [];
      expRows = [];
      const reasons = {};
      const t = el("table", "wc-table");
      const hr = el("tr");
      [["เลขที่", "num"], ["ชื่อ", ""], ["คะแนนเดิม", "num"], ["ได้ (แก้ได้)", "num"], [how === "add" ? "รวมเป็น" : "ลงช่อง", ""], ["สถานะงาน", ""]].forEach(function (x) { hr.appendChild(el("th", x[1], x[0])); });
      t.appendChild(el("thead")).appendChild(hr);
      const tb = t.appendChild(el("tbody"));
      // ใครไม่มีสิทธิ์ส่งในงานที่นับ และคะแนนต่างจากแบบ "เท่างานค้าง" กี่คน
      const zeroCfg = Object.assign({}, cfg, { npMode: "zero" });
      let npPeople = 0, npPieces = 0, npChanged = 0;
      students.forEach(function (st) {
        const r = wcCompute(st, picked, cfg);
        if (!r.noperm) return;
        npPeople++; npPieces += r.noperm;
        if (r.score !== wcCompute(st, picked, zeroCfg).score) npChanged++;
      });
      if (!npPeople) npOnly = false;
      students.forEach(function (st) {
        const r = wcCompute(st, picked, cfg);
        const sid = String(st.id);
        const calc = r.score;
        const mine = calc !== null && Object.prototype.hasOwnProperty.call(manual, sid);
        if (mine) r.score = manual[sid];
        const old0 = oldOf[String(st.id)];
        const old = old0 == null ? "" : String(old0).trim();
        let skip = "";
        if (r.score === null) skip = "รอกรอกคะแนนรวม";
        else if (how === "add" && old !== "" && isNaN(Number(old))) skip = "คะแนนเดิมไม่ใช่ตัวเลข";
        else if (how === "add" && Object.prototype.hasOwnProperty.call(added, wcSid(room, st.id)) && added[wcSid(room, st.id)] !== old) skip = "บวกไปแล้ว";
        else if (how !== "add" && !isNew && old !== "" && Number(old) === r.score) skip = "ตรงกันแล้ว";
        else if (how === "skip" && !isNew && old !== "" && !mine) skip = "มีคะแนนแล้ว";   // แก้เอง = ตั้งใจส่งคนนี้
        let final = r.score;
        if (!skip && how === "add") final = Math.round((Number(old || 0) + r.score) * 1e6) / 1e6;
        const manualOver = mine && how === "skip" && !isNew && old !== "";
        if (!skip) plan.push({ id: String(st.id), name: st.name, score: final, before: old, manualOver: manualOver });
        else reasons[skip] = (reasons[skip] || 0) + 1;
        const tr = el("tr");
        tr.appendChild(el("td", "num", String(studentNumber(st))));
        tr.appendChild(el("td", "", st.name || st.id));
        // คะแนนที่กรอกไว้แล้วในช่องปลายทาง (ช่องใหม่ = ยังไม่มีใครกรอก, โหลดตารางไม่ได้ = -)
        tr.appendChild(el("td", old !== "" ? "num wc-score" : "num wc-none", old !== "" ? old : isNew || col ? "ยังไม่กรอก" : "-"));
        const got = el("td", "num wc-score", r.score === null ? "-" : "");
        if (r.score !== null) {
          const inp = el("input", "wc-edit" + (mine ? " mine" : ""));
          inp.type = "number"; inp.min = "0"; inp.step = "any"; inp.inputMode = "decimal";
          inp.value = String(Math.round(r.score * 100) / 100);
          inp.dataset.id = sid; inp.disabled = busy;
          inp.setAttribute("aria-label", "คะแนนที่ได้ของ " + (st.name || sid));
          inp.addEventListener("focus", function () { inp.select(); });
          inp.addEventListener("change", function () {
            const v = inp.value.trim() === "" ? NaN : Number(inp.value);
            if (!(v >= 0) || v === Math.round(calc * 100) / 100) delete manual[sid];
            else manual[sid] = v;
            msg.textContent = "";
            setTimeout(preview, 0);   // รอให้โฟกัสย้ายไปช่องใหม่ก่อน
          });
          inp.addEventListener("keydown", function (e) {
            if (e.key !== "Enter") return;
            e.preventDefault();
            const all = Array.from(wrap.querySelectorAll(".wc-edit"));
            const next = all[all.indexOf(inp) + 1];
            if (next) next.focus(); else inp.blur();
          });
          got.appendChild(inp);
          if (mine) {
            const undo = el("button", "wc-undo", "↺"); undo.type = "button"; undo.disabled = busy;
            undo.title = "กลับไปใช้คะแนนที่คำนวณได้";
            undo.setAttribute("aria-label", undo.title);
            undo.onclick = function () { delete manual[sid]; preview(); };
            got.appendChild(undo);
            got.appendChild(el("small", "", "คำนวณได้ " + fmt2(calc) + (cfg.total > 0 && r.score > cfg.total ? " · เกินคะแนนเต็ม" : "")));
          }
        }
        if (r.noperm) {
          tr.classList.add("wc-np");
          const base = wcCompute(st, picked, zeroCfg).score;
          if (!mine && calc !== null && base !== calc) got.appendChild(el("small", "", "จาก " + fmt2(base) + " (" + (calc > base ? "+" : "−") + fmt2(Math.abs(calc - base)) + ")"));
        }
        tr.appendChild(got);
        tr.appendChild(el("td", skip ? "wc-skip" : "wc-ok", skip ? "ข้าม: " + skip : (how === "add" ? fmt2(old || "0") + " + " + fmt2(r.score) + " = " + fmt2(final) : fmt2(final) + (manualOver ? " (ทับของเดิม)" : ""))));
        tr.appendChild(el("td", "", r.n ? "ส่ง " + r.sub + " · ช้า " + r.late + " · ค้าง " + r.miss + (r.noperm ? " · ไม่มีสิทธิ์ " + r.noperm : "") + (r.excl ? " · ไม่นับ " + r.excl : "") : "-"));
        if (!npOnly || r.noperm) tb.appendChild(tr);
        expRows.push({
          no: studentNumber(st), id: st.id || "", name: st.name || "",
          sub: r.n ? r.sub : "", late: r.n ? r.late : "", miss: r.n ? r.miss : "", noperm: r.n ? r.noperm : "", excl: r.n ? r.excl : "",
          score: r.score === null ? "" : r.score
        });
      });
      wrap.replaceChildren(t);
      wrap.scrollTop = top; wrap.scrollLeft = left;
      if (focusId != null) {
        const back = Array.from(wrap.querySelectorAll(".wc-edit")).find(function (n) { return n.dataset.id === focusId; });
        if (back) back.focus({ preventScroll: true });
      }
      pdfBtn.disabled = xlsBtn.disabled = !students.length;

      stats.replaceChildren();
      stats.appendChild(el("span", "wc-stat ok", "จะส่ง " + plan.length + " คน"));
      Object.keys(reasons).forEach(function (k) { stats.appendChild(el("span", "wc-stat skip", "ข้าม " + reasons[k] + " คน · " + k)); });

      const nMine = Object.keys(manual).length;
      if (nMine) {
        const reset = el("button", "wc-stat np", "แก้เอง " + nMine + " คน · ล้างทั้งหมด");
        reset.type = "button"; reset.disabled = busy;
        reset.onclick = function () { Object.keys(manual).forEach(function (k) { delete manual[k]; }); preview(); };
        stats.appendChild(reset);
      }
      if (npPeople) {
        const only = el("button", "wc-stat np" + (npOnly ? " on" : ""), npOnly ? "ดูทุกคน" : "ดูเฉพาะคนไม่มีสิทธิ์ส่ง (" + npPeople + " คน)");
        only.type = "button";
        only.onclick = function () { npOnly = !npOnly; preview(); };
        stats.appendChild(only);
      }
      npNote.replaceChildren();
      npNote.classList.toggle("warn", !npPeople);
      if (!npPeople) {
        npNote.append(el("b", "", "ไม่มีใครไม่มีสิทธิ์ส่งในงานที่นับ"));
      } else {
        npNote.append(el("b", "", "ไม่มีสิทธิ์ส่ง " + npPeople + " คน รวม " + npPieces + " ชิ้น"),
          el("span", "", cfg.npMode === "zero" ? "ตอนนี้คิดเท่างานค้าง"
            : "คะแนนเปลี่ยน " + npChanged + " คน" + (npChanged && how === "skip" && !isNew ? " · ถ้าจะส่งคะแนนใหม่ทับของเดิม ให้เลือก \"เขียนทับ\" ในข้อ 4" : "")));
      }

      go.disabled = !plan.length;
      go.textContent = plan.length ? "ส่งคะแนน " + plan.length + " คน"
        : !picked.length ? "เลือกงานก่อน"
        : !(cfg.total > 0) ? "กรอกคะแนนเก็บเต็มก่อน"
        : "ไม่มีคะแนนที่ต้องส่ง";
      syncSegs();
    }

    // ---------- ส่งออกตารางตัวอย่าง ----------
    function expInfo() {
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      const roomLabel = typeof getRoomDisplayLabel === "function" ? getRoomDisplayLabel(room) : room.room;
      const cfg = cfgNow();
      const picked = wcPicked(cfg);
      const full = Number(cfg.total) > 0 ? Number(cfg.total) : "";
      const destName = dest.value === "__new" ? (newName.value.trim() || "ช่องใหม่") : dest.options[dest.selectedIndex] ? dest.options[dest.selectedIndex].text : "";
      return { subj: subj, roomLabel: roomLabel, full: full, nPicked: picked.length, destName: destName };
    }
    function stampName(ext) {
      const i = expInfo();
      return ("คะแนนงาน_" + i.subj + "_ห้อง" + i.roomLabel + "_" + new Date().toISOString().slice(0, 10) + "." + ext).replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "_");
    }
    function exportPdf() {
      if (!expRows.length) return;
      if (!window.__printPdf) { msg.textContent = "ส่งออก PDF ไม่ได้ในหน้านี้"; return; }
      const i = expInfo();
      window.__printPdf({
        title: "คะแนนงาน " + i.subj + " ห้อง " + i.roomLabel,
        subtitle: "นักเรียน " + expRows.length + " คน · นับ " + i.nPicked + " งาน" + (i.full !== "" ? " · คะแนนเต็ม " + i.full : ""),
        legend: [],
        landscape: false,
        headers: [{ t: "เลขที่" }, { t: "ชื่อ-นามสกุล" }, { t: "ส่งแล้ว" }, { t: "ส่งช้า" }, { t: "ค้างส่ง" }, { t: "ไม่มีสิทธิ์" }, { t: "ไม่นับ" }, { t: "คะแนนที่ได้" }],
        rows: expRows.map(function (x) {
          return [{ t: x.no }, { t: x.name, left: true }, { t: x.sub }, { t: x.late }, { t: x.miss }, { t: x.noperm }, { t: x.excl }, { t: x.score, fg: "#432ba8" }];
        })
      });
    }
    function exportXlsx() {
      if (!expRows.length) return;
      const i = expInfo();
      const rows = [["คะแนนงาน " + i.subj + " ห้อง " + i.roomLabel], ["นับ " + i.nPicked + " งาน" + (i.full !== "" ? " · คะแนนเต็ม " + i.full : "")], [],
        ["เลขที่", "รหัส", "ชื่อ-นามสกุล", "ส่งแล้ว", "ส่งช้า", "ค้างส่ง", "ไม่มีสิทธิ์", "ไม่นับ", "คะแนนที่ได้"]];
      expRows.forEach(function (x) { rows.push([x.no, x.id, x.name, x.sub, x.late, x.miss, x.noperm, x.excl, x.score]); });
      if (window.XLSX) {
        const ws = XLSX.utils.aoa_to_sheet(rows);
        ws["!cols"] = [{ wch: 8 }, { wch: 14 }, { wch: 30 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 13 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "คะแนนงาน");
        XLSX.writeFile(wb, stampName("xlsx"));
        return;
      }
      const csv = "\uFEFF" + rows.map(function (r) {
        return r.map(function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
      }).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      const a = document.createElement("a"); a.href = url; a.download = stampName("csv");
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
    pdfBtn.onclick = exportPdf;
    xlsBtn.onclick = exportXlsx;

    function fillDest(selectId) {
      dest.replaceChildren();
      (table.columns || []).filter(function (c) { return !isFormulaColTitle(c.title); }).forEach(function (c) {
        dest.appendChild(new Option(c.title, String(c.id)));
      });
      dest.appendChild(new Option("+ สร้างช่องคะแนนใหม่", "__new"));
      let pick = selectId;
      if (!pick) {
        const same = (table.columns || []).find(function (c) { return !isFormulaColTitle(c.title) && String(c.title).trim() === String(saved.destTitle || "").trim(); });
        pick = same ? String(same.id) : "__new";
      }
      dest.value = pick;
    }

    function onChange() { msg.textContent = ""; if (table) { wcSave(room, cfgNow()); preview(); } }
    // เปลี่ยนโหมดส่งช้า → ตั้งค่าเริ่มต้นของโหมดนั้นก่อน แล้วค่อยคำนวณใหม่
    lateMode.addEventListener("change", function () { lateVal.value = lateMode.value === "pct" ? 50 : 0.5; });
    [total, lateVal, npVal].forEach(function (e) { e.addEventListener("input", onChange); });
    [lateMode, absentMode, npMode, useDelta, mode, dest, newName].forEach(function (e) { e.addEventListener("change", onChange); });
    newName.addEventListener("input", onChange);
    boxes.forEach(function (c) { c.addEventListener("change", onChange); });
    allBtn.onclick = function () { boxes.forEach(function (c) { c.checked = true; }); onChange(); };
    noneBtn.onclick = function () { boxes.forEach(function (c) { c.checked = false; }); onChange(); };

    async function loadTable() {
      const data = await sendTeacherAction("teacher_get_room_scores", room);
      table = { columns: data.columns || [], students: data.students || [] };
    }

    try {
      msg.textContent = "กำลังโหลดตารางคะแนน...";
      await Promise.all([loadTable(), window.ScoreFull.load(room).catch(function () {})]); fillDest(); msg.textContent = ""; preview();
    } catch (e) { msg.textContent = "โหลดตารางคะแนนไม่สำเร็จ: " + (e.message || e); preview(); }
    if (!total.value && window.innerWidth > 700) total.focus();

    go.onclick = async function () {
      preview();   // ให้รายการส่งตรงกับช่องที่เพิ่งแก้
      if (!plan.length) return;
      const cfg = cfgNow();
      const isNew = dest.value === "__new";
      const adding = !isNew && mode.value === "add";
      if (isNew) {
        if (!cfg.destTitle || isFormulaColTitle(cfg.destTitle)) { msg.textContent = "กรุณาตั้งชื่อช่องคะแนน (ห้ามใช้ รวมคะแนน / เกรด)"; return; }
        if (table.columns.some(function (c) { return String(c.title).trim() === cfg.destTitle; })) { msg.textContent = "มีช่องชื่อนี้แล้ว เลือกจากรายการด้านบน"; return; }
      }
      if (!isNew && mode.value === "over" && !confirm("เขียนทับคะแนนในช่อง \"" + dest.options[dest.selectedIndex].text + "\" จำนวน " + plan.length + " คน ?")) return;
      const nOver = plan.filter(function (x) { return x.manualOver; }).length;
      if (nOver && !confirm("มี " + nOver + " คนที่ครูแก้คะแนนเอง และจะเขียนทับคะแนนเดิมในช่อง ส่งเลยไหม")) return;
      if (adding && !confirm("บวกคะแนนเพิ่มเข้าช่อง \"" + dest.options[dest.selectedIndex].text + "\" จำนวน " + plan.length + " คน ?")) return;
      // คะแนนเต็มของช่อง = คะแนนเก็บเต็มด้านบน (บวกเพิ่มเข้าช่องเดิม ไม่เปลี่ยนคะแนนเต็มของช่องนั้น)
      const fullValue = !adding && cfg.total > 0 ? cfg.total : null;
      const controls = [go, closeBtn, xBtn, total, lateMode, lateVal, absentMode, npMode, npVal, useDelta, dest, newName, mode, allBtn, noneBtn].concat(quickBtns.map(function (q) { return q.b; }), boxes);
      busy = true;
      controls.forEach(function (c) { c.disabled = true; });
      syncSegs();
      wrap.querySelectorAll("input,button").forEach(function (c) { c.disabled = true; });
      go.textContent = "กำลังส่ง...";
      const failed = [];
      try {
        let colId = dest.value;
        if (isNew) {
          const r = await sendTeacherAction("teacher_add_score", { ...room, title: cfg.destTitle });
          if (r && r.success === false) throw new Error(r.message || "สร้างช่องคะแนนไม่สำเร็จ");
          await loadTable();
          const made = table.columns.find(function (c) { return String(c.title).trim() === cfg.destTitle; });
          if (!made) throw new Error("สร้างช่องคะแนนไม่สำเร็จ");
          colId = String(made.id); fillDest(colId);
        } else if (adding) {
          // โหลดคะแนนล่าสุดก่อนบวก เผื่อมีการแก้ในตารางระหว่างเปิดหน้านี้ค้างไว้
          await loadTable(); preview();
        }
        const jobs = plan.slice();
        for (let i = 0; i < jobs.length; i++) {
          msg.textContent = "กำลังส่ง " + (i + 1) + "/" + jobs.length + "...";
          if (adding) wcMarkAdded(room, colId, jobs[i].id, jobs[i].before);
          try {
            const res = await sendTeacherAction("teacher_update_score", { ...room, studentId: jobs[i].id, colId: colId, score: String(jobs[i].score) });
            if (res && res.success === false) throw new Error(res.message || "fail");
            delete manual[jobs[i].id];
          } catch (e) { failed.push(jobs[i].name || jobs[i].id); }
        }
        if (adding) wcFlushAdded(room);
        let syncNote = "";
        const destCol = colOf(colId);
        if (fullValue && destCol && failed.length < jobs.length) {
          try { await window.ScoreFull.set(room, destCol.title, fullValue); }
          catch (e) { syncNote = " · บันทึกคะแนนเต็มไม่สำเร็จ ใส่ที่การ์ดในหน้าจัดการคะแนนได้"; }
        }
        msg.textContent = "กำลังคิดรวมคะแนนและเกรด...";
        try { if (window.__syncScoreFormulas) await window.__syncScoreFormulas(room); }
        catch (e) { syncNote += " · ช่องรวม/เกรดยังไม่อัปเดต ให้เปิดตารางคะแนนของห้องนี้หนึ่งครั้ง"; }
        await loadTable(); fillDest(colId); mode.value = "skip"; wcSave(room, cfgNow());
        try { await loadTeacherScores(); } catch (e) {}
        preview();
        msg.textContent = "ส่งสำเร็จ " + (jobs.length - failed.length) + " คน" + (failed.length ? " · ไม่สำเร็จ: " + failed.join(", ") : "") + syncNote;
      } catch (e) {
        msg.textContent = "ผิดพลาด: " + (e.message || e);
      } finally {
        busy = false;
        controls.forEach(function (c) { c.disabled = false; });
        mode.disabled = dest.value === "__new";
        preview();
      }
    };
  }

  function setupWorkTools(room, assignment, body) {
    const tools = document.getElementById("teacher-work-tools");
    if (!tools) return;
    tools.classList.toggle("hidden", !assignment);
    document.getElementById("teacher-tap-open")?.classList.toggle("hidden", !assignment);
    document.getElementById("teacher-calc-open")?.classList.toggle("hidden", !assignment);
    if (!assignment) return;

    const dueInput = document.getElementById("teacher-work-due");
    const copy = document.getElementById("teacher-copy-line");
    const share = document.getElementById("teacher-share-line");
    const copyOpen = document.getElementById("teacher-copy-open");
    if (copyOpen) copyOpen.onclick = function () { openCopyDialog(room); };

    function busy() {
      if (body.querySelector(".teacher-saving")) {
        alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
        return true;
      }
      return false;
    }

    if (dueInput) {
      dueInput.value = assignment.dueDate || "";
      dueInput.onchange = async function () {
        const value = dueInput.value;
        try {
          await sendTeacherAction("teacher_set_work_due", {
            ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: value
          });
          assignment.dueDate = value;
          const cd = document.getElementById("teacher-clear-due");
          if (cd) cd.disabled = !value;
          refreshWorkCards();
        } catch (error) {
          showError(error);
          dueInput.value = assignment.dueDate || "";
        }
      };
    }

    const clearDue = document.getElementById("teacher-clear-due");
    if (clearDue) {
      clearDue.disabled = !assignment.dueDate;
      clearDue.onclick = async function () {
        if (!assignment.dueDate) return;
        try {
          await sendTeacherAction("teacher_set_work_due", {
            ...room, column: assignment.column, assignId: assignment.id, title: assignment.title, newTitle: ""
          });
          assignment.dueDate = "";
          if (dueInput) dueInput.value = "";
          clearDue.disabled = true;
          refreshWorkCards();
        } catch (error) { showError(error); }
      };
    }

    function openDeltaDialog(delta) {
      const dlg = document.getElementById("teacher-delta-dialog");
      if (!dlg) return;
      const list = document.getElementById("teacher-delta-list");
      const msg = document.getElementById("teacher-delta-message");
      const all = document.getElementById("teacher-delta-all");
      const idx = Number(assignment.column) - 5;
      document.getElementById("teacher-delta-title").textContent = (delta > 0 ? "+1" : "-1") + " คะแนน";
      document.getElementById("teacher-delta-work").textContent = "งาน: " + assignment.title;
      msg.textContent = "";
      all.checked = false;
      list.replaceChildren();
      (lastWork?.students || []).forEach(function (st) {
        const cur = Number((st.deltas || [])[idx] || 0);
        const label = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = st.id;
        const t = document.createElement("span");
        t.textContent = (st.number ? st.number + " " : "") + (st.name || st.id) + (cur ? "  (ตอนนี้ " + (cur > 0 ? "+" : "") + cur + ")" : "");
        label.append(cb, t);
        list.appendChild(label);
      });
      all.onchange = function () {
        list.querySelectorAll("input").forEach(function (c) { c.checked = all.checked; });
      };
      async function apply(value) {
        const ids = Array.from(list.querySelectorAll("input:checked")).map(function (c) { return c.value; });
        if (!ids.length) { msg.textContent = "กรุณาเลือกนักเรียนอย่างน้อย 1 คน"; return; }
        msg.textContent = "กำลังบันทึก...";
        try {
          await supabaseRpc("dash_teacher_set_score_delta", {
            p_token: sessionStorage.getItem("teacherToken") || "",
            p_subject: room.subject,
            p_room: String(room.room),
            p_assign_id: assignment.id,
            p_student_ids: ids,
            p_delta: value
          });
          dlg.close();
          await loadTeacherWork(assignment.column);
        } catch (error) { msg.textContent = ""; showError(error); }
      }
      document.getElementById("teacher-delta-form").onsubmit = function (e) { e.preventDefault(); apply(delta); };
      document.getElementById("teacher-delta-clear").onclick = function () { apply(0); };
      document.getElementById("teacher-delta-cancel").onclick = function () { dlg.close(); };
      dlg.showModal();
    }
    document.getElementById("teacher-multi-status")?.remove();

    let tapBtn = document.getElementById("teacher-tap-open");
    if (!tapBtn) {
      tapBtn = document.createElement("button");
      tapBtn.type = "button";
      tapBtn.id = "teacher-tap-open";
      tapBtn.className = "teacher-tool-button is-primary";
      tapBtn.textContent = "รับงานแบบแตะเลขที่";
      document.getElementById("teacher-job-search").insertAdjacentElement("beforebegin", tapBtn);
    }
    tapBtn.classList.remove("hidden");
    let calcBtn = document.getElementById("teacher-calc-open");
    if (!calcBtn) {
      calcBtn = document.createElement("button");
      calcBtn.type = "button";
      calcBtn.id = "teacher-calc-open";
      calcBtn.className = "teacher-tool-button is-primary";
      calcBtn.textContent = "คำนวณคะแนนงาน";
      calcBtn.title = "แปลงการส่งงานเป็นคะแนนเก็บ แล้วส่งเข้าตารางคะแนน";
      tapBtn.insertAdjacentElement("beforebegin", calcBtn);
    }
    calcBtn.classList.remove("hidden");
    calcBtn.onclick = function () { ensureTapStyle(); openWorkCalc(room); };
    tapBtn.onclick = function () {
      if (!busy()) openTapReceive(room, assignment);
    };

    const dPlus = document.getElementById("teacher-delta-plus");
    const dMinus = document.getElementById("teacher-delta-minus");
    if (dPlus) dPlus.onclick = function () { openDeltaDialog(1); };
    if (dMinus) dMinus.onclick = function () { openDeltaDialog(-1); };

    if (copy) {
      copy.onclick = async function () {
        const text = buildLineSummary();
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
        if (!ok) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { ok = document.execCommand("copy"); } catch (e) {}
          ta.remove();
        }
        const old = copy.textContent;
        copy.textContent = ok ? "คัดลอกแล้ว" : "คัดลอกไม่ได้";
        setTimeout(function () { copy.textContent = old; }, 1800);
      };
    }

    if (share) {
      share.onclick = function () {
        window.open("https://line.me/R/share?text=" + encodeURIComponent(buildLineSummary()), "_blank", "noopener");
      };
    }
  }

  function buildLineSummary() {
    if (!lastWork) return "";
    const r = lastWork.room || {};
    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject;
    const lines = ["สรุปงานค้างส่ง " + subj + " ห้อง " + r.room];
    let any = false;
    lastWork.assignments.forEach(function (a) {
      const list = pendingStudents(Number(a.column));
      if (!list.length) return;
      any = true;
      const due = formatDueDate(a.dueDate);
      lines.push("");
      lines.push("• " + a.title + (due ? " (ส่งภายใน " + due + ")" : "") + " ค้าง " + list.length + " คน");
      lines.push("  เลขที่ " + list.map(function (st) { return st.number || st.id; }).join(", "));
    });
    if (!any) lines.push("ไม่มีงานค้างส่ง");
    return lines.join("\n");
  }

  // CREATE ROOM (admin only)
  (function setupCreateRoom() {
    const dialog = document.getElementById("teacher-room-dialog");
    const form = document.getElementById("teacher-room-form");
    if (!dialog || !form) return;

    const msg = document.getElementById("new-room-message");
    const submit = document.getElementById("new-room-submit");
    const cancel = document.getElementById("new-room-cancel");

    function syncVisibility() {
      let admin = false;
      try { admin = sessionStorage.getItem("teacherRole") === "admin"; } catch (e) {}
      const openBtn = document.getElementById("teacher-create-room-open");
      if (openBtn) openBtn.classList.toggle("hidden", !admin);
      const delBtn = document.getElementById("teacher-delete-room");
      if (delBtn) delBtn.classList.toggle("hidden", !admin);

      const list = document.getElementById("new-room-subject-list");
      const signature = Object.keys(window.teacherSubjectLabels || {}).join("|");
      if (list && list.dataset.signature !== signature) {
        list.dataset.signature = signature;
        list.replaceChildren();
        Object.keys(window.teacherSubjectLabels || {}).forEach(function (key) {
          const o = document.createElement("option");
          o.value = key;
          list.appendChild(o);
        });
      }
    }

    if (window.MutationObserver) {
      new MutationObserver(syncVisibility).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("teacherLoginSuccess", syncVisibility);
    syncVisibility();

    document.addEventListener("click", function (event) {
      if (!event.target.closest || !event.target.closest("#teacher-create-room-open")) return;
      msg.textContent = "";
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
    });
    cancel.addEventListener("click", function () {
      if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
    });


    // นำเข้ารายชื่อจากไฟล์ Excel/CSV: เติมลงช่องรายชื่อ (เลขที่, รหัส, ชื่อ, ชื่อเล่น)
    (function () {
      const ta = document.getElementById("new-room-students");
      const file = document.getElementById("new-room-students-file");
      if (!ta || !file) return;
      file.addEventListener("change", async function () {
        const f = file.files && file.files[0];
        if (!f) return;
        try {
          if (!window.XLSX) throw new Error("โหลดตัวอ่านไฟล์ Excel ไม่สำเร็จ ให้วางรายชื่อจาก Excel ลงในช่องแทน");
          const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
          const grid = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" });
          const lines = [];
          grid.forEach(function (r) {
            const c = r.slice(0, 4).map(function (v) { return String(v == null ? "" : v).trim(); });
            if (!c[0] && !c[1] && !c[2]) return;
            if (!lines.length && !/^\d+$/.test(c[0])) return; // ข้ามแถวหัวตาราง
            lines.push(c.join("\t"));
          });
          if (!lines.length) throw new Error("ไม่พบรายชื่อในไฟล์ (คอลัมน์: เลขที่, รหัส, ชื่อ, ชื่อเล่น)");
          ta.value = lines.join("\n");
          msg.textContent = "นำเข้า " + lines.length + " รายชื่อจากไฟล์ — ตรวจสอบก่อนกดสร้างห้อง";
        } catch (e) { msg.textContent = e.message; }
        file.value = "";
      });
    })();

    function parseStudents(text) {
      const rows = [];
      text.split(/\r?\n/).forEach(function (line) {
        if (!line.trim()) return;
        const cols = (line.indexOf("\t") !== -1 ? line.split("\t") : line.split(",")).map(function (c) { return c.trim(); });
        rows.push(cols);
      });
      return rows;
    }

    document.addEventListener("click", async function (event) {
      const btn = event.target.closest && event.target.closest("#teacher-delete-room");
      if (!btn || btn.disabled) return;

      let room;
      try { room = selectedRoom(); } catch (error) { return showError(error); }
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      const name = subj + " ห้อง " + room.room;

      if (!confirm("ต้องการลบ " + name + " ใช่ไหม\nข้อมูลงานและคะแนนทั้งหมดของห้องนี้จะถูกลบ")) return;
      if (!confirm("ยืนยันอีกครั้ง: ลบ " + name + " ถาวร")) return;

      btn.disabled = true;
      try {
        await sendTeacherAction("teacher_delete_room", { ...room, title: room.room });
        alert("ลบห้องเรียบร้อย");
        document.getElementById("teacher-room-back")?.click();
        document.getElementById("teacher-overview-refresh")?.click();
      } catch (error) {
        showError(error);
      } finally {
        btn.disabled = false;
      }
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const students = parseStudents(document.getElementById("new-room-students").value);
      if (!students.length || students.some(function (r) { return r.length < 3; })) {
        msg.textContent = "รายชื่อต้องมีอย่างน้อย 3 ช่องต่อแถว: เลขที่, รหัส, ชื่อ (ชื่อเล่นไม่บังคับ)";
        return;
      }
      if (!confirm("สร้างห้องใหม่และรายชื่อนักเรียน ใช่ไหม")) return;

      const subject = document.getElementById("new-room-subject").value.trim();
      submit.disabled = true;
      msg.textContent = "กำลังสร้างห้อง...";
      try {
        const result = await sendTeacherAction("teacher_create_room", {
          payload: {
            subject: subject,
            subjectLabel: document.getElementById("new-room-subject-label").value.trim(),
            room: document.getElementById("new-room-room").value.trim(),
            roomLabel: document.getElementById("new-room-room-label").value.trim(),
            students: students
          }
        });
        msg.textContent = result.message || "สร้างห้องเรียบร้อย";
        form.reset();
        if (dialog.close) dialog.close();
        const refresh = document.getElementById("teacher-overview-refresh");
        if (refresh) refresh.click();
      } catch (error) {
        msg.textContent = error.message || "สร้างห้องไม่สำเร็จ";
      } finally {
        submit.disabled = false;
      }
    });
  })();

  // COPY WORKS TO OTHER ROOMS
  function openCopyDialog(room) {
    const dialog = document.getElementById("teacher-copy-dialog");
    if (!dialog || !lastWork) return;

    const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
    document.getElementById("teacher-copy-source").textContent = "จาก " + subj + " ห้อง " + room.room;
    document.getElementById("teacher-copy-message").textContent = "";

    const works = document.getElementById("teacher-copy-works");
    works.replaceChildren();
    lastWork.assignments.forEach(function (a) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = true;
      box.value = a.title;
      label.append(box, document.createTextNode(" " + a.title + (a.dueDate ? " (" + formatDueDate(a.dueDate) + ")" : "")));
      works.appendChild(label);
    });

    const rooms = document.getElementById("teacher-copy-rooms");
    rooms.replaceChildren();
    (window.teacherRoomData || []).forEach(function (r) {
      if (String(r.subject) === String(room.subject) && String(r.room) === String(room.room)) return;
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.dataset.subject = r.subject;
      box.dataset.room = r.room;
      label.append(box, document.createTextNode(" " + (window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject) + " ห้อง " + (r.roomLabel || r.room)));
      rooms.appendChild(label);
    });

    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
  }

  (function setupCopyDialog() {
    const dialog = document.getElementById("teacher-copy-dialog");
    const form = document.getElementById("teacher-copy-form");
    if (!dialog || !form) return;
    const msg = document.getElementById("teacher-copy-message");
    const submit = document.getElementById("teacher-copy-submit");

    document.getElementById("teacher-copy-cancel").addEventListener("click", function () {
      if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const titles = Array.from(document.querySelectorAll("#teacher-copy-works input:checked")).map(function (b) { return b.value; });
      const targets = Array.from(document.querySelectorAll("#teacher-copy-rooms input:checked")).map(function (b) {
        return { subject: b.dataset.subject, room: b.dataset.room };
      });
      if (!titles.length) { msg.textContent = "กรุณาเลือกงานอย่างน้อย 1 งาน"; return; }
      if (!targets.length) { msg.textContent = "กรุณาเลือกห้องปลายทางอย่างน้อย 1 ห้อง"; return; }
      if (!confirm("คัดลอก " + titles.length + " งาน ไป " + targets.length + " ห้อง ใช่ไหม")) return;

      let room;
      try { room = selectedRoom(); } catch (error) { msg.textContent = error.message; return; }

      submit.disabled = true;
      msg.textContent = "กำลังคัดลอก...";
      try {
        const result = await sendTeacherAction("teacher_copy_works", {
          ...room,
          payload: { titles: titles, targets: targets }
        });
        msg.textContent = (result.report || []).join("\n") || result.message;
        msg.style.whiteSpace = "pre-line";
        analytics.loadedAt = 0;
      } catch (error) {
        msg.textContent = error.message || "คัดลอกไม่สำเร็จ";
      } finally {
        submit.disabled = false;
      }
    });
  })();

  // TEACHER ANALYTICS
  const analytics = { data: null, loadedAt: 0, loading: false, subject: null };
  window.__analytics = analytics;
  window.__loadAnalytics = function (force) { loadAnalytics(force); };

  function byRoomNo(a, b) {
    const x = parseFloat(a.room), y = parseFloat(b.room);
    if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
    return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
  }

  function sortRoomsAsc(rooms) {
    return rooms.slice().sort(window.compareRooms);
  }
  const RISK_MIN_PENDING = 3;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fmt(n) {
    if (n === null || n === undefined || !isFinite(n)) return "–";
    return Number(n).toFixed(2);
  }

  function pct(part, whole) {
    return whole > 0 ? Math.round((part * 1000) / whole) / 10 : 0;
  }

  window.__refreshAnalytics = function () { return loadAnalytics(true); };

  function loadAnalytics(force) {
    if (analytics.loading) return;
    if (!force && analytics.data && Date.now() - analytics.loadedAt < 60000) { renderAnalytics(); return; }
    if (!sessionStorage.getItem("teacherToken")) return;

    analytics.loading = true;
    const box = document.getElementById("teacher-analytics");
    if (box && !analytics.data) box.textContent = "กำลังโหลดสถิติเชิงลึก...";

    return sendTeacherAction("teacher_get_analytics", {})
      .then(function (data) {
        analytics.data = sortRoomsAsc(data.rooms || []);
        analytics.loadedAt = Date.now();
      })
      .catch(function (error) {
        if (box && !analytics.data) box.textContent = "โหลดสถิติเชิงลึกไม่สำเร็จ: " + (error.message || "");
      })
      .finally(function () {
        analytics.loading = false;
        renderAnalytics();
      });
  }

  function currentScopeRooms() {
    const all = analytics.data || [];
    const sel = window.teacherSelectedRoom;
    if (sel) {
      return {
        mode: "room",
        rooms: all.filter(function (r) {
          return String(r.subject) === String(sel.subject) && String(r.room) === String(sel.room);
        })
      };
    }
    if (analytics.subject) {
      return { mode: "subject", rooms: all.filter(function (r) { return r.subject === analytics.subject; }) };
    }
    return { mode: "all", rooms: all };
  }

  function roomName(r) {
    return r.subjectLabel + " ห้อง " + (r.roomLabel || r.room);
  }

  // เกณฑ์ผ่านเก็บบนเซิร์ฟเวอร์ ผูกกับห้องแรก (เรียงตามวิชา/ห้อง) ของข้อมูลสถิติ เพราะเกณฑ์ใช้ร่วมกันทุกห้อง
  function passAnchor() {
    const all = Array.isArray(analytics.data) ? analytics.data : [];
    return all.slice().sort(function (a, b) { return String(a.subject).localeCompare(String(b.subject)) || String(a.room).localeCompare(String(b.room), "th", { numeric: true }); })[0] || null;
  }
  function passMarks() {
    const r = passAnchor();
    if (r) { const v = window.RoomKV.get(r, "pass", "teacherPassMarks"); if (v) return v; }
    try { return JSON.parse(localStorage.getItem("teacherPassMarks") || "{}") || {}; } catch (e) { return {}; }
  }
  function savePassMark(title, value) {
    const r = passAnchor();
    const m = JSON.parse(JSON.stringify(passMarks()));
    if (value === "" || isNaN(Number(value))) delete m[title]; else m[title] = Number(value);
    try { localStorage.setItem("teacherPassMarks", JSON.stringify(m)); } catch (e) {}
    if (r) window.RoomKV.save(r, "pass", m);
  }
  let passLoaded = false;
  function loadPassMarks() {
    const r = passAnchor();
    if (passLoaded || !r) return;
    passLoaded = true;
    const before = JSON.stringify(passMarks());
    window.RoomKV.load(r, "pass", "teacherPassMarks").then(function () {
      if (JSON.stringify(passMarks()) !== before) renderAnalytics();
    });
  }

  // ---------- กราฟ และตัวเลขที่กดดูรายชื่อได้ ----------
  function totals(rooms) {
    const t = { done: 0, late: 0, missing: 0, noperm: 0, students: 0, risk: 0, never: 0 };
    rooms.forEach(function (r) {
      r.works.forEach(function (w) {
        const sum = w.submitted + w.late + w.missing + w.noperm;
        // ถ้าผลรวมเกินจำนวนทั้งหมด แปลว่า "ส่งแล้ว" นับส่งช้าไว้ด้วย
        t.done += sum > w.total ? w.submitted - w.late : w.submitted;
        t.late += w.late; t.missing += w.missing; t.noperm += w.noperm;
      });
      r.students.forEach(function (s) {
        t.students++;
        if (s.pending >= RISK_MIN_PENDING) t.risk++;
        if (s.views === 0) t.never++;
      });
    });
    return t;
  }
  function showNever(rooms) {
    window.StatPop.names("นักเรียนที่ไม่เคยเข้าดู", rooms.map(function (r) {
      return { room: r, people: r.students.filter(function (s) { return s.views === 0; }).map(function (s) { return { no: s.no, name: s.name }; }) };
    }));
  }
  function showList(kind, rooms) {
    if (kind === "never") showNever(rooms); else window.StatPop.work(kind, rooms);
  }
  function kpiRow(rooms) {
    const t = totals(rooms);
    const row = el("div", "an-kpis");
    [["missing", "ยังไม่ส่ง", t.missing, "รายการ", "is-bad"], ["late", "ส่งช้า", t.late, "รายการ", "is-warn"],
     ["risk", "นักเรียนเสี่ยง", t.risk, "คน", "is-bad"], ["never", "ไม่เคยเข้าดู", t.never, "คน", "is-mute"]].forEach(function (x) {
      const b = el("button", "an-kpi " + x[4]);
      b.type = "button";
      b.appendChild(el("small", "", x[1]));
      b.appendChild(el("strong", "", x[2].toLocaleString("th-TH")));
      b.appendChild(el("span", "", x[3] + " · ดูรายชื่อ ›"));
      b.addEventListener("click", function () { showList(x[0], rooms); });
      row.appendChild(b);
    });
    return row;
  }
  function chartCard(title) {
    const c = el("div", "an-chart");
    c.appendChild(el("p", "an-chart-title", title));
    return c;
  }
  // กราฟวงกลม: parts = [[ชื่อ, จำนวน, สี, ฟังก์ชันเมื่อกด]]
  function donut(title, parts, centerLabel, centerValue) {
    const c = chartCard(title);
    const total = parts.reduce(function (a, p) { return a + p[1]; }, 0);
    const body = el("div", "an-donut-body");
    const ring = el("div", "an-donut");
    let at = 0;
    ring.style.background = total ? "conic-gradient(" + parts.map(function (p) {
      const from = at; at += p[1] * 100 / total;
      return p[2] + " " + from + "% " + at + "%";
    }).join(",") + ")" : "#eceaf5";
    const hole = el("div", "an-donut-hole");
    hole.appendChild(el("strong", "", centerValue));
    hole.appendChild(el("small", "", centerLabel));
    ring.appendChild(hole);
    const legend = el("div", "an-legend");
    parts.forEach(function (p) {
      const item = el(p[3] ? "button" : "div", "an-legend-item");
      if (p[3]) { item.type = "button"; item.addEventListener("click", p[3]); }
      const dot = el("i"); dot.style.background = p[2];
      item.appendChild(dot);
      item.appendChild(el("span", "", p[0]));
      item.appendChild(el("b", "", p[1].toLocaleString("th-TH") + " (" + pct(p[1], total) + "%)" + (p[3] ? " ›" : "")));
      legend.appendChild(item);
    });
    body.append(ring, legend);
    c.appendChild(body);
    return c;
  }
  function donutRow(rooms) {
    const t = totals(rooms);
    const row = el("div", "an-charts");
    row.appendChild(donut("สถานะการส่งงาน", [
      ["ส่งตรงเวลา", t.done, "#22a55a"],
      ["ส่งช้า", t.late, "#f0a92e", function () { showList("late", rooms); }],
      ["ยังไม่ส่ง", t.missing, "#e05252", function () { showList("missing", rooms); }],
      ["ไม่มีสิทธิ์ส่ง", t.noperm, "#9ca3af", function () { showList("no_permission", rooms); }]
    ], "ส่งแล้ว", pct(t.done + t.late, t.done + t.late + t.missing) + "%"));
    row.appendChild(donut("การเข้ามาตรวจงานของนักเรียน", [
      ["เคยเข้าดู", t.students - t.never, "#7c3aed"],
      ["ไม่เคยเข้าดู", t.never, "#d8ccfa", function () { showNever(rooms); }]
    ], "เคยเข้าดู", pct(t.students - t.never, t.students) + "%"));
    return row;
  }
  // แถบสัดส่วน [[จำนวน, สี]]
  function stack(parts) {
    const total = parts.reduce(function (a, p) { return a + p[0]; }, 0);
    const bar = el("span", "an-stack");
    parts.forEach(function (p) {
      if (!p[0]) return;
      const seg = el("span");
      seg.style.width = (p[0] * 100 / total) + "%";
      seg.style.background = p[1];
      bar.appendChild(seg);
    });
    return bar;
  }
  // จำนวนที่ส่งแล้วของงานหนึ่ง (นับส่งช้าด้วย)
  function workDone(w) {
    return w.submitted + w.late + w.missing + w.noperm > w.total ? w.submitted : w.submitted + w.late;
  }
  const LINE_COLORS = ["#6d28d9", "#f59e0b", "#0d9488", "#db2777", "#2563eb", "#65a30d", "#dc2626", "#64748b"];
  function svg(tag, attrs, text) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  // กราฟเส้นของวิชาเดียว: แกนนอน = งาน, แกนตั้ง = % ที่ส่ง, เส้นละห้อง
  function lineChart(rooms) {
    const titles = [];
    rooms.forEach(function (r) { r.works.forEach(function (w) { if (titles.indexOf(w.title) === -1) titles.push(w.title); }); });
    const wrap = el("div", "an-line");
    if (!titles.length) { wrap.appendChild(el("p", "an-hint", "ยังไม่มีงาน")); return wrap; }
    const series = rooms.map(function (r) {
      return titles.map(function (t) {
        const list = r.works.filter(function (w) { return w.title === t; });
        let done = 0, all = 0;
        list.forEach(function (w) { done += workDone(w); all += w.total - w.noperm; });
        return all > 0 ? pct(done, all) : null;
      });
    });
    const names = rooms.map(function (r) { return "ห้อง " + (r.roomLabel || r.room); });
    const known = [].concat.apply([], series).filter(function (v) { return v !== null; });
    // แกนตั้งเริ่มต่ำกว่าค่าน้อยสุดเล็กน้อย จะได้เห็นความต่างชัด
    const low = known.length ? Math.max(0, Math.min(80, Math.floor((Math.min.apply(null, known) - 5) / 10) * 10)) : 0;

    const info = el("p", "an-line-info", "แตะที่กราฟเพื่อดูตัวเลขของแต่ละงาน");
    const scroller = el("div", "an-line-scroll");
    wrap.append(info, scroller);
    function say(i) {
      info.textContent = (i + 1) + ". " + titles[i] + " — " + series.map(function (v, k) {
        return names[k] + " " + (v[i] === null ? "ไม่มีงานนี้" : v[i] + "%");
      }).join(" · ");
    }
    let lastWidth = 0;
    function draw() {
      const width = Math.max(scroller.clientWidth, titles.length * 34 + 60);
      if (!scroller.clientWidth || width === lastWidth) return;
      lastWidth = width;
      const H = 220, L = 40, R = 16, T = 12, B = 28;
      const step = titles.length > 1 ? (width - L - R - 16) / (titles.length - 1) : 0;
      const x = function (i) { return titles.length > 1 ? L + 8 + i * step : (L + width - R) / 2; };
      const y = function (v) { return T + (100 - v) * (H - T - B) / (100 - low); };
      const chart = svg("svg", { width: width, height: H, role: "img", "aria-label": "กราฟเส้นเปรียบเทียบอัตราการส่งงานระหว่างห้อง" });
      for (let g = 0; g <= 4; g++) {
        const v = low + (100 - low) * g / 4;
        chart.appendChild(svg("line", { x1: L, x2: width - R, y1: y(v), y2: y(v), stroke: "#ece8f8" }));
        chart.appendChild(svg("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", class: "an-axis" }, Math.round(v) + "%"));
      }
      titles.forEach(function (t, i) {
        chart.appendChild(svg("text", { x: x(i), y: H - 8, "text-anchor": "middle", class: "an-axis" }, String(i + 1)));
      });
      series.forEach(function (values, k) {
        const color = LINE_COLORS[k % LINE_COLORS.length];
        let d = "", pen = "M";
        values.forEach(function (v, i) {
          if (v === null) { pen = "M"; return; }
          d += pen + x(i) + " " + y(v); pen = "L";
        });
        const attrs = { d: d, fill: "none", stroke: color, "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round" };
        chart.appendChild(svg("path", attrs));
        values.forEach(function (v, i) {
          if (v !== null) chart.appendChild(svg("circle", { cx: x(i), cy: y(v), r: Math.max(2.5, 5.5 - k * 1.5), fill: color }));
        });
      });
      titles.forEach(function (t, i) {
        const w = step || 60;
        const hit = svg("rect", { x: x(i) - w / 2, y: 0, width: w, height: H, fill: "transparent" });
        hit.appendChild(svg("title", {}, t));
        hit.addEventListener("click", function () { say(i); });
        hit.addEventListener("mouseenter", function () { say(i); });
        chart.appendChild(hit);
      });
      scroller.replaceChildren(chart);
    }
    if (window.ResizeObserver) new ResizeObserver(draw).observe(scroller);
    requestAnimationFrame(draw);

    const sum = el("div", "an-line-sum");
    rooms.forEach(function (r, k) {
      const item = el("span");
      const dot = el("i"); dot.style.background = LINE_COLORS[k % LINE_COLORS.length];
      item.append(dot, document.createTextNode(names[k] + " "), el("b", "", pct(r.summary.submitted, r.summary.submitted + r.summary.missing) + "%"));
      sum.appendChild(item);
    });
    wrap.appendChild(sum);
    const key = el("div", "an-line-works");
    titles.forEach(function (t, i) { key.appendChild(el("span", "", (i + 1) + ". " + t)); });
    wrap.appendChild(key);
    return wrap;
  }
  function roomCompare(rooms) {
    const c = chartCard("เปรียบเทียบระหว่างห้อง (% การส่งงานแต่ละงาน)");
    c.appendChild(lineChart(rooms));
    return c;
  }

  // หน้าทุกห้อง: วงกลม % การส่งงานของแต่ละห้อง แยกตามวิชา
  function roomRings(rooms) {
    const c = chartCard("เปรียบเทียบระหว่างห้อง (% การส่งงานรวม)");
    const subjects = [];
    rooms.forEach(function (r) { if (subjects.indexOf(r.subject) === -1) subjects.push(r.subject); });
    const rate = function (list) {
      let done = 0, miss = 0;
      list.forEach(function (r) { done += r.summary.submitted; miss += r.summary.missing; });
      return pct(done, done + miss);
    };
    subjects.forEach(function (key, k) {
      const list = rooms.filter(function (r) { return r.subject === key; });
      const color = LINE_COLORS[k % LINE_COLORS.length];
      const head = el("p", "an-line-subject", list[0].subjectLabel + " · รวม " + rate(list) + "%");
      c.appendChild(head);
      const grid = el("div", "an-rings");
      list.forEach(function (r) {
        const value = rate([r]);
        const item = el("div", "an-ring-item");
        const ring = el("div", "an-donut");
        ring.style.background = "conic-gradient(" + color + " 0% " + value + "%,#eceaf5 " + value + "% 100%)";
        ring.setAttribute("role", "img");
        ring.setAttribute("aria-label", roomName(r) + " ส่งงาน " + value + "%");
        const hole = el("div", "an-donut-hole");
        hole.appendChild(el("strong", "", value + "%"));
        ring.appendChild(hole);
        item.append(ring, el("p", "", "ห้อง " + (r.roomLabel || r.room)));
        grid.appendChild(item);
      });
      c.appendChild(grid);
    });
    return c;
  }

  function riskPanel(rooms) {
    const risky = [];
    rooms.forEach(function (r) {
      r.students.forEach(function (s) { if (s.pending >= RISK_MIN_PENDING) risky.push({ r: r, s: s }); });
    });
    risky.sort(function (a, b) { return b.s.pending - a.s.pending || window.compareRooms(a.r, b.r) || parseFloat(a.s.no) - parseFloat(b.s.no); });
    const c = chartCard("นักเรียนเสี่ยง (ค้าง " + RISK_MIN_PENDING + " งานขึ้นไป) " + risky.length + " คน");
    if (!risky.length) { c.appendChild(el("p", "an-good", "ไม่มีนักเรียนที่ค้างถึงเกณฑ์")); return c; }
    const max = risky[0].s.pending;
    const grid = el("div", "an-risks");
    risky.forEach(function (x) {
      const card = el("button", "an-risk");
      card.type = "button";
      const top = el("span", "an-risk-top");
      top.appendChild(el("span", "an-risk-name", x.s.name));
      top.appendChild(el("b", "", "ค้าง " + x.s.pending));
      card.appendChild(top);
      card.appendChild(el("span", "an-risk-sub", roomName(x.r) + " · เลขที่ " + x.s.no + (x.s.late ? " · ส่งช้า " + x.s.late : "")));
      const track = el("span", "an-risk-track");
      const fill = el("span");
      fill.style.width = (x.s.pending * 100 / max) + "%";
      track.appendChild(fill);
      card.appendChild(track);
      card.addEventListener("click", function () { showList("risk", [x.r]); });
      grid.appendChild(card);
    });
    c.appendChild(grid);
    c.appendChild(el("p", "an-hint", "กดที่ชื่อเพื่อดูว่าค้างงานอะไรบ้าง"));
    return c;
  }

  function workRates(rooms) {
    const map = {};
    rooms.forEach(function (r) {
      r.works.forEach(function (w) {
        const m = map[w.title] || (map[w.title] = { title: w.title, submitted: 0, noperm: 0, total: 0 });
        m.submitted += workDone(w); m.noperm += w.noperm; m.total += w.total;
      });
    });
    const list = Object.keys(map).map(function (k) {
      const m = map[k];
      m.eligible = m.total - m.noperm;
      m.rate = pct(m.submitted, m.eligible);
      return m;
    }).sort(function (a, b) { return a.rate - b.rate; });
    const c = chartCard("อัตราการส่งต่องาน (เรียงจากส่งน้อยสุด)");
    if (!list.length) { c.appendChild(el("p", "an-hint", "ยังไม่มีงาน")); return c; }
    const bars = el("div", "an-bars is-two");
    list.forEach(function (m) {
      const row = el("div", "an-bar-row");
      row.appendChild(el("span", "an-bar-name", m.title));
      row.appendChild(el("b", "", m.rate + "% (" + m.submitted + "/" + m.eligible + ")"));
      const track = el("span", "an-bar-track");
      const bar = el("span", "an-bar-fill" + (m.rate < 50 ? " is-low" : ""));
      bar.style.width = Math.min(Math.max(m.rate, 1), 100) + "%";
      track.appendChild(bar);
      row.appendChild(track);
      bars.appendChild(row);
    });
    c.appendChild(bars);
    return c;
  }

  // คะแนน: เฉลี่ยรายห้อง + ผ่าน/ไม่ผ่านตามเกณฑ์ที่ครูใส่
  function scorePanel(rooms) {
    const map = {}, order = [];
    rooms.forEach(function (r) {
      r.scores.forEach(function (sc) {
        if (!sc.values.length || /เก็บเกรด\s*4|เก็บอีก/.test(sc.title)) return;
        if (!map[sc.title]) { map[sc.title] = []; order.push(sc.title); }
        map[sc.title].push({ r: r, v: sc.values });
      });
    });
    const last = function (t) { const name = String(t).trim(); return name === "เกรด" ? 2 : /^รวมคะแนน$/.test(name) ? 1 : 0; };
    order.sort(function (a, b) { return last(a) - last(b); });
    const c = chartCard("คะแนนแต่ละช่อง: ค่าเฉลี่ย และผ่าน/ไม่ผ่าน");
    if (!order.length) { c.appendChild(el("p", "an-hint", "ยังไม่มีคะแนนที่เป็นตัวเลข")); return c; }
    const grid = el("div", "an-scores");
    order.forEach(function (title) { grid.appendChild(scoreCard(title, map[title], rooms.length > 1)); });
    c.appendChild(grid);
    c.appendChild(el("p", "an-hint", "เกณฑ์ที่ใส่ในหน้านี้ใช้ดูกราฟของครูเท่านั้น ส่วนที่นักเรียนเห็นตั้งที่การ์ดคะแนนของแต่ละห้อง"));
    return c;
  }
  function scoreCard(title, groups, showRoom) {
    const card = el("div", "an-score");
    card.appendChild(el("p", "an-score-title", title));
    const all = groups.reduce(function (a, g) { return a.concat(g.v); }, []);
    const mean = function (v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; };
    const typed = passMarks()[title];
    const onCard = groups.map(function (g) { return Number((window.RoomKV.get(g.r, "passmark") || {})[String(title).trim()]) || null; });
    const same = onCard.every(function (m) { return m === onCard[0]; }) ? onCard[0] : null;

    const field = el("label", "an-pass-field", "เกณฑ์ผ่าน (คะแนน)");
    const input = el("input", "pass-mark-input");
    input.type = "number"; input.step = "any"; input.min = "0"; input.inputMode = "decimal";
    input.placeholder = same !== null ? String(same) : "ใส่เกณฑ์";
    input.setAttribute("aria-label", "เกณฑ์ผ่าน " + title);
    if (typed !== undefined) input.value = typed;
    field.appendChild(input);
    card.appendChild(field);

    const body = el("div");
    card.appendChild(body);
    function draw() {
      body.replaceChildren();
      const marks = groups.map(function (g, i) { return input.value !== "" ? Number(input.value) : onCard[i]; });
      let pass = 0, judged = 0;
      groups.forEach(function (g, i) {
        if (marks[i] === null) return;
        judged += g.v.length;
        pass += g.v.filter(function (x) { return x >= marks[i]; }).length;
      });
      const top = el("div", "an-donut-body");
      const ring = el("div", "an-donut is-small");
      const ok = judged ? pass * 100 / judged : 0;
      ring.style.background = judged ? "conic-gradient(#22a55a 0% " + ok + "%,#e05252 " + ok + "% 100%)" : "#eceaf5";
      const hole = el("div", "an-donut-hole");
      hole.appendChild(el("strong", "", judged ? Math.round(ok) + "%" : "–"));
      hole.appendChild(el("small", "", judged ? "ผ่าน" : "ยังไม่มีเกณฑ์"));
      ring.appendChild(hole);
      const info = el("div", "an-score-info");
      info.appendChild(el("p", "", "เฉลี่ย " + fmt(mean(all)) + " คะแนน"));
      if (judged) {
        info.appendChild(el("p", "is-pass", "ผ่าน " + pass + " คน"));
        info.appendChild(el("p", "is-fail", "ไม่ผ่าน " + (judged - pass) + " คน"));
      } else info.appendChild(el("p", "an-hint", "ใส่เกณฑ์เพื่อดูผ่าน/ไม่ผ่าน"));
      top.append(ring, info);
      body.appendChild(top);

      groups.forEach(function (g, i) {
        const full = Number(window.ScoreFull.get(g.r, title)) || 0;
        const avg = mean(g.v);
        const row = el("div", "an-score-row");
        const line = el("div", "an-score-line");
        line.appendChild(el("span", "", showRoom ? roomName(g.r) : "คะแนนเฉลี่ยห้อง"));
        line.appendChild(el("b", "", "เฉลี่ย " + fmt(avg) + (full ? " / " + full : "")));
        row.appendChild(line);
        const scale = full || Math.max.apply(null, all) || 1;
        const track = el("span", "an-bar-track");
        const fill = el("span", "an-bar-fill");
        fill.style.width = Math.min(Math.max(avg * 100 / scale, 1), 100) + "%";
        track.appendChild(fill);
        row.appendChild(track);
        if (marks[i] !== null) {
          const p = g.v.filter(function (x) { return x >= marks[i]; }).length;
          row.appendChild(stack([[p, "#22a55a"], [g.v.length - p, "#e05252"]]));
          row.appendChild(el("span", "an-score-count", "ผ่าน " + p + " · ไม่ผ่าน " + (g.v.length - p) + " (เกณฑ์ " + marks[i] + ")"));
        }
        body.appendChild(row);
      });
    }
    input.addEventListener("input", draw);
    input.addEventListener("change", function () { savePassMark(title, input.value); });
    draw();
    return card;
  }

  let fullsLoaded = false;
  function loadFulls() {
    if (fullsLoaded || !analytics.data) return;
    fullsLoaded = true;
    Promise.all(analytics.data.map(function (r) {
      return Promise.all([window.ScoreFull.load(r).catch(function () {}), window.RoomKV.load(r, "passmark")]);
    })).then(renderAnalytics);
  }

  function renderSubjectCards(box, rooms) {
    if (!rooms.length) { box.appendChild(el("p", "analytics-empty", "ยังไม่มีข้อมูลสถิติ")); return; }

    box.appendChild(el("h3", "analytics-heading", "สถิติเชิงลึก ทุกห้อง"));
    box.appendChild(kpiRow(rooms));
    box.appendChild(donutRow(rooms));
    box.appendChild(roomRings(rooms));
    box.appendChild(el("h3", "analytics-heading", "เลือกวิชาเพื่อดูรายละเอียด"));
    const grid = el("div", "subject-card-grid");
    const order = [];
    rooms.forEach(function (r) { if (order.indexOf(r.subject) === -1) order.push(r.subject); });
    if (window.teacherSubjectRank) order.sort(function (x, y) { return window.teacherSubjectRank(x) - window.teacherSubjectRank(y); });

    order.forEach(function (key) {
      const list = rooms.filter(function (r) { return r.subject === key; });
      let students = 0, done = 0, miss = 0, risk = 0, never = 0;
      list.forEach(function (r) {
        students += r.students.length;
        done += r.summary.submitted;
        miss += r.summary.missing;
        r.students.forEach(function (s) {
          if (s.pending >= RISK_MIN_PENDING) risk++;
          if (s.views === 0) never++;
        });
      });

      const card = el("div", "subject-card");
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.appendChild(el("span", "subject-card-title", list[0].subjectLabel));
      card.appendChild(el("span", "subject-card-sub", list.length + " ห้อง • นักเรียน " + students + " คน"));
      card.appendChild(el("span", "subject-card-rate", pct(done, done + miss) + "%"));
      card.appendChild(el("span", "subject-card-rate-label", "อัตราการส่งงานรวม"));
      const stats = el("span", "subject-card-stats");
      [["ค้างอยู่", miss + " รายการ", "missing"], ["เสี่ยง", risk + " คน", "risk"], ["ไม่เคยเข้าดู", never + " คน", "never"]].forEach(function (x) {
        const cell = el("button", "subject-card-stat is-click");
        cell.type = "button";
        cell.appendChild(el("strong", "", x[1] + " ›"));
        cell.appendChild(el("small", "", x[0]));
        cell.addEventListener("click", function (e) { e.stopPropagation(); showList(x[2], list); });
        stats.appendChild(cell);
      });
      card.appendChild(stats);
      card.appendChild(el("span", "subject-card-open", "ดูรายละเอียด ›"));
      const go = function () { analytics.subject = key; renderAnalytics(); box.scrollIntoView({ behavior: "smooth", block: "start" }); };
      card.addEventListener("click", go);
      card.addEventListener("keydown", function (e) { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(); } });
      grid.appendChild(card);
    });

    box.appendChild(grid);
  }

  function renderAnalytics() {
    const box = document.getElementById("teacher-analytics");
    if (!box) return;
    if (!analytics.data) return;

    loadPassMarks();
    loadFulls();
    const scope = currentScopeRooms();
    const rooms = scope.rooms;
    const rn = scope.mode === "subject" ? function (r) { return "ห้อง " + (r.roomLabel || r.room); } : roomName;
    box.replaceChildren();

    if (scope.mode === "all") { renderSubjectCards(box, rooms); return; }

    if (!rooms.length) { box.appendChild(el("p", "analytics-empty", "ยังไม่มีข้อมูลสถิติของห้องนี้")); return; }

    if (scope.mode === "subject") {
      const back = el("button", "analytics-back", "← กลับไปเลือกวิชา");
      back.type = "button";
      back.addEventListener("click", function () { analytics.subject = null; renderAnalytics(); });
      box.appendChild(back);
    }

    box.appendChild(el("h3", "analytics-heading",
      scope.mode === "subject" ? "สถิติเชิงลึก " + rooms[0].subjectLabel : "สถิติเชิงลึก " + roomName(rooms[0])));
    box.appendChild(kpiRow(rooms));
    box.appendChild(donutRow(rooms));
    if (scope.mode !== "room" && rooms.length > 1) box.appendChild(roomCompare(rooms));
    box.appendChild(riskPanel(rooms));
    box.appendChild(workRates(rooms));
    box.appendChild(scorePanel(rooms));
  }

  window.addEventListener("teacherLoginSuccess", function () {
    analytics.data = null;
    analytics.subject = null;
    fullsLoaded = false;
    loadAnalytics(true);
  });
  document.addEventListener("click", function (event) {
    const t = event.target;
    if (!t.closest) return;
    if (t.closest("#teacher-overview-refresh")) { loadAnalytics(true); return; }
    if (t.closest(".teacher-room-button, #teacher-room-back")) {
      setTimeout(function () { loadAnalytics(false); }, 80);
    }
  });

  // ===================================================
  // SEARCH / FILTER IN WORK TABLE
  // ===================================================

  function applyJobFilter() {
    const body = document.getElementById("teacher-jobs-body");
    const search = document.getElementById("teacher-job-search");
    const only = document.getElementById("teacher-job-pending-only");
    const counter = document.getElementById("teacher-job-filter-count");
    if (!body || !search || !only) return;

    const query = search.value.trim().toLowerCase();
    let shown = 0;
    let total = 0;

    body.querySelectorAll("tr").forEach(function (tr) {
      if (!tr.dataset.search) return;
      total++;
      const select = tr.querySelector("select");
      const pending = !!select && (select.value === "missing" || select.value === "absent");
      const visible = (!query || tr.dataset.search.includes(query)) && (!only.checked || pending);
      tr.hidden = !visible;
      if (visible) shown++;
    });

    if (counter) {
      counter.textContent = query || only.checked ? "แสดง " + shown + " จาก " + total + " คน" : "";
    }
  }

  document.addEventListener("input", function (event) {
    if (event.target.id === "teacher-job-search") applyJobFilter();
  });
  document.addEventListener("change", function (event) {
    if (event.target.id === "teacher-job-pending-only") applyJobFilter();
  });

  // ===================================================
  // UNDO BAR (after setting a whole room)
  // ===================================================

  function showUndoBar(message, undoId, room, assignment) {
    document.getElementById("teacher-undo-bar")?.remove();

    const bar = document.createElement("div");
    bar.id = "teacher-undo-bar";
    bar.setAttribute("role", "status");

    const text = document.createElement("span");
    text.textContent = message;
    bar.appendChild(text);

    let timer = setTimeout(function () { bar.remove(); }, 30000);

    if (undoId) {
      const undo = document.createElement("button");
      undo.type = "button";
      undo.textContent = "ย้อนกลับ";
      undo.addEventListener("click", async function () {
        undo.disabled = true;
        clearTimeout(timer);

        try {
          const result = await sendTeacherAction("teacher_undo_work_all", {
            ...room,
            column: assignment.column,
            assignId: assignment.id,
            title: undoId
          });
          text.textContent = result.message;
          if (window.teacherSelectedRoom === room) {
            await loadTeacherWork(assignment.column);
          }
        } catch (error) {
          showError(error);
          text.textContent = "ย้อนกลับไม่สำเร็จ";
        }

        undo.remove();
        timer = setTimeout(function () { bar.remove(); }, 6000);
      });
      bar.appendChild(undo);
    }

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "ปิด");
    close.addEventListener("click", function () { clearTimeout(timer); bar.remove(); });
    bar.appendChild(close);

    document.body.appendChild(bar);
  }

  // ===================================================
  // DELETE WORK / SCORE
  // ===================================================

  async function deleteTeacherColumn(action, room, item, kind, button) {
    if (!confirm("ลบ" + kind + ' "' + item.title + '" ของห้อง ' + room.room +
        " ใช่ไหม\nข้อมูลของนักเรียนทุกคนในช่องนี้จะถูกลบ")) return false;

    button.disabled = true;
    try {
      const result = await sendTeacherAction(action, {
        ...room,
        column: item.column,
        assignId: item.id,
        colId: item.id,
        title: item.title
      });
      alert(result.message);
      return true;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      button.disabled = false;
    }
  }

  // ===================================================
  // ANNOUNCEMENT & POPUP
  // ===================================================

  let lastMessageStudents = [];
  let lastMessageCols = [];

  function renderPickCols() {
    const host = document.getElementById("pick-cols");
    if (!host) return;
    const old = host.querySelector("input:checked");
    const keep = old ? old.value : null;
    host.replaceChildren();
    if (!lastMessageCols.length) {
      host.textContent = "ยังไม่มีหัวข้อคะแนนในห้องนี้";
      return;
    }
    const pick = lastMessageCols.some(function (c) { return String(c.id) === keep; }) ? keep : String(lastMessageCols[0].id);
    lastMessageCols.forEach(function (c) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "pick-col";
      input.value = String(c.id);
      input.checked = String(c.id) === pick;
      label.append(input, document.createTextNode(c.title));
      host.appendChild(label);
    });
  }

  // ข้อความรายคน = คะแนนอย่างเดียว (หัวข้ออยู่ที่หัวข้อป๊อปอัป)
  function buildScoreText(student, col) {
    if (col.synthetic) {
      const t = (window.__msgTotals || {})[String(student.id)];
      return t === undefined || t === null ? "ยังไม่มีคะแนน" : fmt2(t);
    }
    const raw = (student.scores || {})[col.column];
    const v = raw == null ? "" : String(raw).trim();
    return v === "" ? "ยังไม่มีคะแนน" : v;
  }

  function openTapMessage(kind, col) {
    ensureTapStyle();
    function make(tag, cls, text) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    const room = selectedRoom();
    const list = sortByNumber(lastMessageStudents);
    const chosen = new Set();
    let latest = null;   // คะแนนล่าสุดจากตารางคะแนน
    const label = kind === "popup" ? "ป๊อปอัป" : "ประกาศ";
    const layer = make("div", "tap-layer");
    const box = make("div", "tap-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "เลือกเลขที่ที่จะส่ง" + label);
    const head = make("div", "tap-head");
    head.appendChild(make("h3", "", "ส่ง" + label + " ห้อง " + (room.label || room.room)));
    head.appendChild(make("p", "tap-sub", "แตะเลขที่ที่ต้องการส่งถึง แตะซ้ำเพื่อยกเลิก"));
    const bar = make("div", "tap-bar");
    const count = make("p", "tap-count");
    const modes = make("div", "tap-modes");
    const allBtn = make("button", "", "เลือกทั้งหมด");
    const noneBtn = make("button", "", "ล้างที่เลือก");
    allBtn.type = noneBtn.type = "button";
    modes.append(allBtn, noneBtn);
    bar.append(count, modes);
    head.appendChild(bar);
    const body = make("div", "tap-body");
    const foot = make("div", "tap-foot");
    const msg = make("p", "tap-msg");
    msg.setAttribute("aria-live", "polite");
    const actions = make("div", "tap-actions");
    const closeBtn = make("button", "teacher-tool-button", "ปิด");
    const sendBtn = make("button", "teacher-tool-button is-primary");
    closeBtn.type = sendBtn.type = "button";
    actions.append(closeBtn, sendBtn);
    foot.append(msg, actions);
    box.append(head, body, foot);
    layer.appendChild(box);
    document.body.appendChild(layer);
    document.body.classList.add("tap-open");

    function render() {
      count.textContent = "เลือกแล้ว " + chosen.size + " จาก " + list.length + " คน";
      sendBtn.textContent = "ส่ง" + label + "ถึง " + chosen.size + " คน";
      sendBtn.disabled = !chosen.size;
      fillTapGrid(body, list, false, function (x) {
        const on = chosen.has(String(x.st.id));
        const b = make("button", "tap-card" + (on ? " is-picked" : ""));
        b.type = "button";
        b.appendChild(make("strong", "", x.no));
        if (on) b.appendChild(make("span", "", "เลือก"));
        b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", "เลขที่ " + x.no + " " + (x.st.name || ""));
        b.onclick = function () {
          const id = String(x.st.id);
          if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
          msg.textContent = chosen.has(id) ? x.st.name + ": " + buildScoreText(x.st, col) : "";
          render();
        };
        return b;
      });
    }
    function close() { layer.remove(); document.body.classList.remove("tap-open"); }
    allBtn.onclick = function () { list.forEach(function (x) { chosen.add(String(x.st.id)); }); render(); };
    noneBtn.onclick = function () { chosen.clear(); render(); };
    closeBtn.onclick = close;
    sendBtn.onclick = async function () {
      const targets = list.filter(function (x) { return chosen.has(String(x.st.id)); });
      if (!targets.length) return;
      if (!confirm("ส่ง" + label + "ถึง " + targets.length + " คน (ทับข้อความเดิมของคนเหล่านี้) ใช่ไหม")) return;
      sendBtn.disabled = closeBtn.disabled = allBtn.disabled = noneBtn.disabled = true;
      let ok = 0;
      const failed = [];
      try {
        if (kind === "popup") {
          await sendTeacherAction("teacher_save_popup_title", { ...room, title: col.title });
          const titleInput = document.getElementById("teacher-popup-title");
          if (titleInput) titleInput.value = col.title;
        }
        // ดึงคะแนนล่าสุดอีกครั้งก่อนส่ง เผื่อมีการแก้ในตารางระหว่างเปิดหน้านี้ค้างไว้
        msg.textContent = "กำลังดึงคะแนนล่าสุด...";
        latest = await sendTeacherAction("teacher_get_room_scores", room);
        if (col.synthetic && window.__roomTotalsMap) window.__msgTotals = await window.__roomTotalsMap(room);
        const fresh = {};
        (latest.students || []).forEach(function (st) { fresh[String(st.id)] = st; });
        for (let i = 0; i < targets.length; i++) {
          msg.textContent = "กำลังส่ง " + (i + 1) + "/" + targets.length + "...";
          try {
            await sendTeacherAction("teacher_save_message", {
              ...room, title: kind, studentId: targets[i].st.id,
              score: buildScoreText(fresh[String(targets[i].st.id)] || targets[i].st, col)
            });
            ok++;
          } catch (err) { failed.push(targets[i].no); }
        }
      } catch (error) {
        showError(error);
      }
      const result = document.getElementById("pick-result");
      if (result) result.textContent = "ส่ง" + label + "สำเร็จ " + ok + " คน" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
      close();
      await loadTeacherMessages();
      if (result) result.textContent = "ส่ง" + label + "สำเร็จ " + ok + " คน" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
    };
    render();
  }

  document.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest("#pick-open")) return;
    const out = document.getElementById("pick-result");
    const kind = document.getElementById("pick-kind").value;
    const checked = document.querySelector("#pick-cols input:checked");
    const col = checked && lastMessageCols.find(function (c) { return String(c.id) === checked.value; });
    if (!col) { out.textContent = "กรุณาเลือกช่องคะแนนก่อน"; return; }
    if (!lastMessageStudents.length) { out.textContent = "กำลังโหลดรายชื่อ กรุณารอสักครู่"; return; }
    out.textContent = "";
    openTapMessage(kind, col);
  });

  document.addEventListener("click", async function (event) {
    const btn = event.target.closest && event.target.closest("[data-clear-msg]");
    if (!btn) return;
    const what = btn.dataset.clearMsg;
    const out = document.getElementById("clear-msg-result");
    const kinds = what === "all" ? ["announcement", "popup"] : [what];
    const names = { announcement: "ประกาศ", popup: "ป๊อปอัป" };
    const rows = Array.from(document.querySelectorAll("#teacher-messages-body tr"));
    const jobs = [];
    rows.forEach(function (tr, i) {
      const student = lastMessageStudents[i];
      if (!student) return;
      const boxes = tr.querySelectorAll("textarea");
      kinds.forEach(function (kind) {
        const box = boxes[kind === "popup" ? 1 : 0];
        if (box && box.value.trim() !== "") jobs.push({ student: student, kind: kind, box: box });
      });
    });
    if (!jobs.length) { out.textContent = "ไม่มี" + kinds.map(function (k) { return names[k]; }).join("/") + "ที่ต้องล้าง"; return; }
    if (!confirm("ล้าง" + kinds.map(function (k) { return names[k]; }).join("และ") + "ของทุกคนในห้องนี้ (" + jobs.length + " ข้อความ) ใช่ไหม\nล้างแล้วกู้คืนไม่ได้")) return;
    const room = selectedRoom();
    document.querySelectorAll("[data-clear-msg]").forEach(function (b) { b.disabled = true; });
    let ok = 0;
    const failed = [];
    try {
      for (let i = 0; i < jobs.length; i += 8) {
        await Promise.all(jobs.slice(i, i + 8).map(async function (j) {
          try {
            await sendTeacherAction("teacher_save_message", { ...room, title: j.kind, studentId: j.student.id, score: "" });
            j.box.value = "";
            ok++;
          } catch (e) { failed.push(j.student.number); }
        }));
        out.textContent = "กำลังล้าง " + ok + "/" + jobs.length + "...";
      }
    } finally {
      document.querySelectorAll("[data-clear-msg]").forEach(function (b) { b.disabled = false; });
    }
    out.textContent = "ล้างแล้ว " + ok + " ข้อความ" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
    await loadTeacherMessages();
    out.textContent = "ล้างแล้ว " + ok + " ข้อความ" + (failed.length ? " · ไม่สำเร็จเลขที่ " + failed.join(", ") : "");
  });

  async function loadTeacherMessages() {
    const body = document.getElementById("teacher-messages-body");
    const titleInput = document.getElementById("teacher-popup-title");
    body.replaceChildren();
    titleInput.value = "";
    document.getElementById("teacher-announcement-all").value = "";
    document.getElementById("teacher-popup-all").value = "";

    try {
      const room = selectedRoom();
      const data = await sendTeacherAction("teacher_get_room_messages", room);

      if (window.teacherSelectedRoom !== room) return;

      titleInput.value = data.popupTitle || "";
      lastMessageStudents = data.students || [];
      try {
        const sc = await sendTeacherAction("teacher_get_room_scores", room);
        lastMessageCols = (sc.columns || []).slice();
        // ช่อง "รวมคะแนน" ไม่ได้อยู่ในข้อมูลของห้องเสมอไป จึงเพิ่มเป็นตัวเลือกพิเศษ คิดจากช่องที่ติ๊กรวมไว้
        if (!lastMessageCols.some(function (c) { return /^รวมคะแนน$/.test(String(c.title || "").trim()); })) {
          lastMessageCols.unshift({ id: "__sumtotal__", title: "รวมคะแนน", synthetic: true });
        }
        if (window.__roomTotalsMap) window.__msgTotals = await window.__roomTotalsMap(room);
      } catch (e) { lastMessageCols = []; }
      renderPickCols();
      body.replaceChildren();

      (data.students || []).forEach(function (student) {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell(student.number));
        tr.appendChild(makeCell(student.name));

        ["announcement", "popup"].forEach(function (kind) {
          const td = document.createElement("td");
          const box = document.createElement("textarea");
          box.rows = 2;
          box.value = student[kind] || "";
          box.setAttribute("aria-label", (kind === "popup" ? "ป๊อปอัป " : "ประกาศ ") + student.name);

          let saved = box.value;
          let queue = Promise.resolve();
          box.addEventListener("change", function () {
            const value = box.value;
            box.classList.add("teacher-saving");
            queue = queue.then(async function () {
              try {
                await sendTeacherAction("teacher_save_message", {
                  ...room, title: kind, studentId: student.id, score: value
                });
                saved = value;
              } catch (error) {
                showError(error);
                box.value = saved;
              } finally {
                box.classList.remove("teacher-saving");
              }
            });
          });

          td.appendChild(box);
          tr.appendChild(td);
        });

        body.appendChild(tr);
      });
    } catch (error) {
      showError(error);
    }
  }

  document.addEventListener("click", async function (event) {
    const button = event.target.closest?.("#teacher-popup-title-save, [data-send-all]");
    if (!button) return;

    try {
      const room = selectedRoom();
      const kind = button.dataset.sendAll;
      let result;

      if (!kind) {
        button.disabled = true;
        result = await sendTeacherAction("teacher_save_popup_title", {
          ...room, title: document.getElementById("teacher-popup-title").value.trim()
        });
      } else {
        const text = document.getElementById(
          kind === "popup" ? "teacher-popup-all" : "teacher-announcement-all"
        ).value;
        const name = kind === "popup" ? "ป๊อปอัป" : "ประกาศ";

        if (kind === "popup" && !document.getElementById("teacher-popup-title").value.trim()) {
          return alert("กรุณากรอกหัวข้อป๊อปอัปก่อน");
        }
        if (!confirm(text.trim()
            ? "บันทึก" + name + "นี้ให้ทั้งห้อง " + room.room + " (ทับข้อความเดิมทุกคน) ใช่ไหม"
            : "ช่องข้อความว่าง ต้องการลบ" + name + "ของทั้งห้อง " + room.room + " ใช่ไหม")) return;

        button.disabled = true;

        if (kind === "popup") {
          await sendTeacherAction("teacher_save_popup_title", {
            ...room, title: document.getElementById("teacher-popup-title").value.trim()
          });
        }
        result = await sendTeacherAction("teacher_save_message", {
          ...room, title: kind, studentId: "", score: text
        });
        await loadTeacherMessages();
      }

      alert(result.message);
    } catch (error) {
      showError(error);
    } finally {
      button.disabled = false;
    }
  });

  // ===================================================
  // BUTTON EVENTS
  // ===================================================

  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!target.closest) return;

    const workCard = target.closest(".teacher-work-card");
    if (workCard) {
      const column = Number(workCard.dataset.column);
      loadTeacherWork(column);
      return;
    }

    if (target.closest("#teacher-open-jobs")) loadTeacherWork();
    if (target.closest("#teacher-open-scores")) loadTeacherScores();
    if (target.closest("#teacher-open-messages")) loadTeacherMessages();
    if (target.closest("#teacher-add-job")) addTeacherWork();
    if (target.closest("#teacher-add-score")) addTeacherScore();
    if (target.closest("#teacher-tap-score")) openTapScore();
  });

  // ปุ่มอัปเดตข้อมูล (refresh.js): โหลดหน้าที่เปิดอยู่ใหม่โดยไม่ย้ายหน้า
  window.__refreshRoomView = function (view) {
    if (view === "jobs") return loadTeacherWork();
    if (view === "scores") return loadTeacherScores();
    if (view === "messages") return loadTeacherMessages();
    return Promise.resolve();
  };

  console.log("ระบบจัดการงานและคะแนนครูพร้อมทำงาน (Supabase)");
})();

// =====================================================
// ซ่อนการ์ดล็อกอินเมื่อเข้าระบบ และปุ่มออกจากระบบ
// =====================================================
window.addEventListener("teacherLoginSuccess", function () {
  document.querySelector(".teacher-login-card")?.classList.add("hidden");
});

function resetApp() {
  const byId = (id) => document.getElementById(id);
  const hide = (...ids) => ids.forEach((id) => byId(id)?.classList.add("hidden"));
  const show = (...ids) => ids.forEach((id) => byId(id)?.classList.remove("hidden"));
  const clear = (...ids) => ids.forEach((id) => byId(id)?.replaceChildren());

  try {
    ["teacherToken", "teacherUsername", "teacherRole", "teacherPermissions"]
      .forEach((key) => sessionStorage.removeItem(key));
  } catch (error) {
    console.warn(error);
  }
  responseCache.clear();
  window.teacherSelectedRoom = null;
  window.teacherRoomData = [];
  window.teacherOverviewSummary = {};

  byId("search-form")?.reset();
  subjectSelect.dispatchEvent(new Event("change"));
  hide("results", "error-state", "loading", "result-menu-items", "main-menu",
    "stats-submenu", "stats-room-panel", "pending-work-modal", "studentPopup-overlay", "pending-count");
  clear("student-name", "student-nickname", "student-room", "student-code", "student-number",
    "announcements-content", "assignment-grid", "exam-grid", "grade-content", "materials-list", "teacher-requests-list",
    "pending-work-list", "progress-text", "studentPopup-title", "studentPopup-value");
  currentStudentHasScorePopup = false;
  currentStudentHasPendingWork = false;
  studentPopupScoreOpen = false;
  setActiveMenu(null);
  byId("stats-room-toggle")?.setAttribute("aria-expanded", "false");

  hide("teacher-dashboard", "teacher-room-detail", "teacher-messages-view", "teacher-jobs-view", "teacher-scores-view");
  show("teacher-room-selection", "teacher-management-menu", "teacher-login-open");
  clear("teacher-work-cards", "teacher-jobs-head", "teacher-jobs-body",
    "teacher-scores-head", "teacher-scores-body", "teacher-student-list", "teacher-messages-body");
  document.getElementById("teacher-scores-control-panel")?.remove();
  document.getElementById("teacher-show-all-works")?.remove();
  document.getElementById("teacher-hide-all-works")?.remove();
  document.querySelectorAll(".teacher-room-count").forEach((el) => el.remove());
  document.getElementById("teacher-undo-bar")?.remove();
  const roomGrid = byId("teacher-room-grid");
  if (roomGrid) roomGrid.textContent = "กำลังโหลดรายการห้อง...";
  document.querySelectorAll('[id^="teacher-overview-"]:not(button):not(h2)')
    .forEach((el) => { el.textContent = "—"; });
  window.updateTeacherOverviewTitle?.();
  byId("teacher-login-form")?.reset();
  if (byId("teacher-login-message")) byId("teacher-login-message").textContent = "";
  const modal = byId("teacher-login-modal");
  if (modal) { modal.hidden = true; modal.style.display = "none"; }
  document.querySelector(".teacher-login-card")?.classList.remove("hidden");

  document.querySelector("main")?.classList.remove("hidden");
  window.scrollTo(0, 0);
  loadWebsiteStats();
  loadRoomsConfig();
}

window.addEventListener("click", function (event) {
  if (event.target.closest?.("#teacher-dashboard-logout, #home-button")) {
    event.preventDefault();
    try {
      const token = sessionStorage.getItem("teacherToken");
      if (token) {
        supabaseRpc("dash_teacher_logout", { p_token: token }).catch(function () {});
      }
    } catch (error) {}
    resetApp();
  }
}, true);

// =====================================================
// เลื่อนช่องในตารางครูด้วยแป้นพิมพ์
// =====================================================
document.addEventListener("keydown", function (event) {
  const field = event.target;
  if (!field.matches?.("#teacher-jobs-body select, #teacher-scores-body input, #teacher-messages-body textarea")) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;

  const isSelect = field.tagName === "SELECT";
  const cell = field.closest("td");
  const move = (step) => {
    let row = cell.parentElement;
    do {
      row = step > 0 ? row.nextElementSibling : row.previousElementSibling;
    } while (row && row.hidden);
    const next = row?.children[cell.cellIndex]?.querySelector("select, input, textarea");
    if (!next) return;
    next.focus({ preventScroll: true });
    if (next.tagName === "INPUT") next.select();

    // เลื่อนหน้าจอเฉพาะเมื่อแถวถัดไปหลุดขอบล่าง/บนของพื้นที่มองเห็นเท่านั้น
    const rect = next.getBoundingClientRect();
    const table = next.closest("table");
    const thead = table?.querySelector("thead");
    const theadBottom = thead ? Math.max(0, thead.getBoundingClientRect().bottom) : 0;

    let scrollParent = null;
    let p = next.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const style = getComputedStyle(p);
      if (/(auto|scroll)/.test(style.overflowY) && p.scrollHeight > p.clientHeight + 2) {
        scrollParent = p;
        break;
      }
      p = p.parentElement;
    }

    if (scrollParent) {
      const cRect = scrollParent.getBoundingClientRect();
      const topLimit = Math.max(cRect.top, theadBottom) + 4;
      const bottomLimit = Math.min(cRect.bottom, window.innerHeight) - 8;
      if (rect.bottom > bottomLimit) {
        scrollParent.scrollTop += rect.top - topLimit - 4;
      } else if (rect.top < topLimit) {
        scrollParent.scrollTop += step < 0 ? (rect.bottom - bottomLimit + 4) : (rect.top - topLimit - 4);
      }
    } else {
      const topLimit = theadBottom + 4;
      const bottomLimit = window.innerHeight - 8;
      if (rect.bottom > bottomLimit) {
        window.scrollBy(0, rect.top - topLimit - 4);
      } else if (rect.top < topLimit) {
        window.scrollBy(0, step < 0 ? (rect.bottom - bottomLimit + 4) : (rect.top - topLimit - 4));
      }
    }
  };

  if (field.tagName === "TEXTAREA") {
    if (event.shiftKey || event.isComposing) return;
    const up = event.key === "ArrowUp";
    if (!up && event.key !== "ArrowDown") return;
    const rest = up
      ? field.value.slice(0, field.selectionStart)
      : field.value.slice(field.selectionEnd);
    if (rest.includes("\n")) return;
    event.preventDefault();
    move(up ? -1 : 1);
    return;
  }

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    move(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (!isSelect) field.dispatchEvent(new Event("blur"));
    move(event.shiftKey ? -1 : 1);
  } else if (isSelect && (event.key === " " || /^[1-5]$/.test(event.key))) {
    event.preventDefault();
    if (field.disabled || event.repeat) return;
    const value = event.key === " " ? "submitted" : field.options[Number(event.key) - 1].value;
    if (field.value !== value) {
      field.value = value;
      field.dispatchEvent(new Event("change"));
    }
  }
});

document.addEventListener("keyup", function (event) {
  if (event.key === " " && event.target.matches?.("#teacher-jobs-body select")) {
    event.preventDefault();
  }
});

// ---- ความคืบหน้าส่วนตัว: งานค้างที่ใกล้ครบกำหนดที่สุด
function renderProgressExtra(assignments) {
  const box = document.getElementById('progress-extra');
  if (!box) return;
  box.replaceChildren();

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

// ---- ปฏิทินรายเดือน: +ตัวเลข = งานที่ครบกำหนด · จุด = วันที่ครูเช็คงาน · กดได้ทุกวัน
const dueCalState = { y: null, m: null, sel: '', open: false };
function renderDueCalendar(assignments) {
  const wrap = document.getElementById('due-calendar');
  const list = document.getElementById('due-calendar-list');
  if (!wrap || !list) return;
  list.replaceChildren();

  const pad = n => String(n).padStart(2, '0');
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isDone = a => ['done', 'late'].includes(a.status) || a.status === true;

  // งานที่มีกำหนดส่ง จัดตามวันที่ครบกำหนด
  const byDue = {};
  assignments.filter(a => /^\d{4}-\d{2}-\d{2}$/.test(String(a.dueDate || '')))
    .forEach(a => { (byDue[a.dueDate] = byDue[a.dueDate] || []).push(a); });
  // งานที่ครูบันทึกสถานะ จัดตามวันที่ครูเช็ค (ใช้วันที่ล่าสุดที่ครูบันทึกของแต่ละงาน)
  const byCheck = {};
  assignments.forEach(a => {
    const d = a.changedAt ? new Date(a.changedAt) : null;
    if (!d || isNaN(d)) return;
    const k = isoOf(d);
    (byCheck[k] = byCheck[k] || []).push({ a: a, at: d });
  });
  Object.keys(byCheck).forEach(k => byCheck[k].sort((x, y) => x.at - y.at));

  const hasAny = Object.keys(byDue).length || Object.keys(byCheck).length;
  wrap.classList.toggle('hidden', !hasAny);
  if (!hasAny) return;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (dueCalState.y === null) { dueCalState.y = today.getFullYear(); dueCalState.m = today.getMonth(); }

  // กดหัวข้อเพื่อเปิด/ปิดปฏิทิน (ค่าเริ่มต้น: ปิด แสดงแค่หัวข้อ)
  const titleEl = wrap.querySelector('.due-calendar-title');
  function applyOpen() {
    list.style.display = dueCalState.open ? '' : 'none';
    if (titleEl) titleEl.setAttribute('aria-expanded', dueCalState.open ? 'true' : 'false');
  }
  if (titleEl && !titleEl.dataset.dcalBound) {
    titleEl.dataset.dcalBound = '1';
    // ห่อชื่อหัวข้อ แล้วเติมวงกลมแสดงจำนวนงานที่มีกำหนดส่งต่อท้ายชื่อ
    const label = document.createElement('span');
    label.className = 'dcal-title-text';
    label.textContent = titleEl.textContent.trim() + ' ';
    const cnt = document.createElement('span');
    cnt.className = 'dcal-count';
    label.appendChild(cnt);
    titleEl.replaceChildren(label);
    titleEl.setAttribute('role', 'button');
    titleEl.tabIndex = 0;
    const toggle = () => { dueCalState.open = !dueCalState.open; applyOpen(); };
    titleEl.addEventListener('click', toggle);
    titleEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }
  const cntEl = wrap.querySelector('.dcal-count');
  if (cntEl) {
    const dueCount = Object.keys(byDue).reduce((t, k) => t + byDue[k].length, 0);
    cntEl.textContent = String(dueCount);
    cntEl.hidden = !dueCount;
    cntEl.setAttribute('aria-label', 'มีกำหนดส่ง ' + dueCount + ' งาน');
  }
  applyOpen();

  function statusLabel(a) {
    if (a.status === 'late') return 'ส่งช้า';
    if (isDone(a)) return 'ส่งแล้ว';
    if (a.status === 'absent') return 'ไม่มาโรงเรียน';
    if (a.status === 'no_permission') return 'ไม่มีสิทธิ์ส่ง';
    return 'ยังไม่ส่ง';
  }

  function draw(scrollToDetail) {
    list.replaceChildren();
    const y = dueCalState.y, m = dueCalState.m;
    const move = delta => () => {
      const d = new Date(y, m + delta, 1);
      dueCalState.y = d.getFullYear(); dueCalState.m = d.getMonth(); dueCalState.sel = ''; draw(false);
    };

    const head = document.createElement('div');
    head.className = 'dcal-head';
    const prev = document.createElement('button'); prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', 'เดือนก่อน'); prev.onclick = move(-1);
    const next = document.createElement('button'); next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', 'เดือนถัดไป'); next.onclick = move(1);
    const title = document.createElement('strong');
    title.textContent = new Date(y, m, 1).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
    head.append(prev, title, next);
    list.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'dcal-grid';
    ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].forEach(w => { const c = document.createElement('div'); c.className = 'dcal-dow'; c.textContent = w; grid.appendChild(c); });
    const first = new Date(y, m, 1).getDay();
    for (let i = 0; i < first; i++) { const c = document.createElement('div'); c.className = 'dcal-empty'; grid.appendChild(c); }
    const total = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= total; d++) {
      const iso = `${y}-${pad(m + 1)}-${pad(d)}`;
      const dues = byDue[iso] || [];
      const checks = byCheck[iso] || [];
      const diff = Math.round((new Date(y, m, d) - today) / 86400000);
      // ทุกวันกดได้
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'dcal-day' + (diff === 0 ? ' is-today' : '') + (diff >= 0 && diff <= 14 ? ' in-range' : '') + (dueCalState.sel === iso ? ' is-selected' : '') + (dues.some(a => !isDone(a)) ? ' has-pending' : '') + (dues.length && !dues.some(a => !isDone(a)) ? ' has-done' : '');
      cell.setAttribute('aria-pressed', dueCalState.sel === iso ? 'true' : 'false');
      const num = document.createElement('span'); num.textContent = String(d); cell.appendChild(num);
      if (dues.length) {
        const badge = document.createElement('em');
        badge.textContent = '+' + dues.length;
        badge.className = !dues.some(a => !isDone(a)) ? 'is-ok' : (diff < 0 ? 'is-over' : 'is-soon');
        cell.appendChild(badge);
      }
      if (checks.length) {
        const dot = document.createElement('i');
        dot.className = 'dcal-dot';
        dot.setAttribute('aria-label', 'ครูเช็คงานวันนี้');
        cell.appendChild(dot);
      }
      cell.onclick = () => { dueCalState.sel = dueCalState.sel === iso ? '' : iso; draw(!!dueCalState.sel); };
      grid.appendChild(cell);
    }
    list.appendChild(grid);

    const hint = document.createElement('p');
    hint.className = 'dcal-legend';
    hint.innerHTML = '<span><em class="is-soon">+1</em> งานที่ครบกำหนดวันนั้น</span><span><i class="dcal-dot"></i> วันที่ครูเช็คงาน</span><span><b class="dcal-swatch"></b> 14 วันข้างหน้า</span>';
    list.appendChild(hint);

    const sel = dueCalState.sel;
    if (sel) {
      const dues = (byDue[sel] || []).filter(a => !isDone(a)); // แสดงเฉพาะงานที่ยังไม่ส่ง
      const dueTotal = (byDue[sel] || []).length;
      const checks = byCheck[sel] || [];
      const box = document.createElement('div');
      box.className = 'dcal-detail';
      const h = document.createElement('p');
      h.className = 'dcal-detail-head';
      h.textContent = formatDueDate(sel);
      box.appendChild(h);

      if (dues.length) {
        const sh = document.createElement('p'); sh.className = 'dcal-sub'; sh.textContent = 'งานที่ยังไม่ส่ง (ครบกำหนดวันนี้)'; box.appendChild(sh);
        dues.forEach(a => {
          const row = document.createElement('p');
          row.className = 'dcal-item' + (isDone(a) ? ' is-done' : '');
          const name = document.createElement('span'); name.textContent = a.name;
          const tag = document.createElement('small'); tag.textContent = statusLabel(a);
          row.append(name, tag);
          box.appendChild(row);
        });
      }
      if (checks.length) {
        const sh = document.createElement('p'); sh.className = 'dcal-sub is-check'; sh.textContent = 'ครูเช็คงานวันนี้'; box.appendChild(sh);
        checks.forEach(({ a, at }) => {
          const row = document.createElement('p');
          row.className = 'dcal-item is-check';
          const name = document.createElement('span');
          name.textContent = a.name;
          const tag = document.createElement('small');
          tag.textContent = statusLabel(a) + ' · ' + at.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
          row.append(name, tag);
          box.appendChild(row);
        });
      }
      if (!dues.length && !checks.length) {
        const none = document.createElement('p');
        none.className = 'dcal-none';
        none.textContent = dueTotal ? 'ไม่มีงานค้างส่งที่ครบกำหนดวันนี้' : 'ไม่มีงานที่ครบกำหนดหรือการเช็คงานในวันนี้';
        box.appendChild(none);
      }
      list.appendChild(box);
      if (scrollToDetail && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  draw(false);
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
(function () {
  const S = { data: null, loading: false, loadedAt: 0, room: "all", q: "", open: new Set(), lastSel: "" };
  window.__viewLogState = S;
  window.__loadViewLogs = function (force) { load(force); };

  function fmtTime(iso) {
    if (!iso) return "ยังไม่เคยเข้า";
    try {
      return new Date(iso).toLocaleString("th-TH", {
        timeZone: "Asia/Bangkok", day: "numeric", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit"
      }) + " น.";
    } catch (e) { return String(iso); }
  }
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function roomKey(s) { return s.subject + "|" + s.room; }

  function ensureCard() {
    let card = document.getElementById("teacher-viewlog-card");
    if (card) return card;
    const after = document.getElementById("teacher-review-card") || document.getElementById("teacher-room-selection");
    if (!after) return null;
    card = node("section", "teacher-card teacher-card-block");
    card.id = "teacher-viewlog-card";
    after.insertAdjacentElement("afterend", card);
    return card;
  }

  window.__refreshViewlog = function () { return load(true); };

  function load(force) {
    const token = sessionStorage.getItem("teacherToken");
    if (!token || S.loading) return;
    if (!force && S.data && Date.now() - S.loadedAt < 60000) { render(); return; }
    S.loading = true;
    const card = ensureCard();
    if (card && !S.data) card.textContent = "กำลังโหลดประวัติการเข้าดู...";
    return supabaseRpc("dash_teacher_get_view_logs", { p_token: token })
      .then(function (res) { S.data = res.students || []; S.loadedAt = Date.now(); })
      .catch(function (e) {
        const c = ensureCard();
        if (c && !S.data) c.textContent = "โหลดประวัติการเข้าดูไม่ได้: " + (e.message || "") + " (ต้องรันไฟล์ view_logs.sql ใน Supabase ก่อน)";
      })
      .finally(function () { S.loading = false; render(); });
  }

  function render() {
    const card = ensureCard();
    if (!card || !S.data) return;
    card.replaceChildren();

    const rooms = [];
    const seen = new Set();
    S.data.slice().sort(window.compareRooms).forEach(function (s) {
      const k = roomKey(s);
      if (!seen.has(k)) { seen.add(k); rooms.push({ key: k, label: s.subject_label + " " + s.room_label }); }
    });

    const head = node("div", "flex flex-wrap items-center justify-between gap-3 mb-3");
    head.appendChild(node("h2", "text-lg font-bold text-gray-800", "ประวัติการเข้าดูของนักเรียน"));
    const tools = node("div", "flex flex-wrap items-center gap-2");
    const sel = node("select", "rounded-lg border border-purple-200 bg-white px-3 py-2 text-sm");
    sel.appendChild(new Option("ทุกห้อง", "all"));
    rooms.forEach(function (r) { sel.appendChild(new Option(r.label, r.key)); });
    sel.value = rooms.some(function (r) { return r.key === S.room; }) ? S.room : "all";
    S.room = sel.value;
    sel.addEventListener("change", function () { S.room = sel.value; render(); });
    const search = node("input", "rounded-lg border border-purple-200 bg-white px-3 py-2 text-sm");
    search.type = "search"; search.placeholder = "ค้นหาชื่อ/เลขที่"; search.value = S.q;
    search.addEventListener("input", function () { S.q = search.value; renderRows(); });
    tools.append(sel, search);
    head.appendChild(tools);
    card.appendChild(head);

    const sum = node("p", "text-sm text-gray-600 mb-2");
    sum.id = "teacher-viewlog-sum";
    card.appendChild(sum);

    const wrap = node("div", "overflow-x-auto");
    const table = node("table", "teacher-viewlog-table w-full border-collapse text-left text-sm");
    const thead = node("thead");
    const hr = node("tr");
    ["ห้อง", "เลขที่", "ชื่อ-นามสกุล", "เข้าดูล่าสุด", "จำนวนครั้ง", ""].forEach(function (t) { hr.appendChild(node("th", "", t)); });
    thead.appendChild(hr);
    const tbody = node("tbody");
    tbody.id = "teacher-viewlog-body";
    table.append(thead, tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    renderRows();
  }

  function renderRows() {
    const tbody = document.getElementById("teacher-viewlog-body");
    const sum = document.getElementById("teacher-viewlog-sum");
    if (!tbody || !S.data) return;
    const q = S.q.trim().toLowerCase();
    let list = S.data.filter(function (s) { return S.room === "all" || roomKey(s) === S.room; });
    const total = list.length;
    const viewed = list.filter(function (s) { return s.views > 0; }).length;
    list = list.filter(function (s) {
      return !q || String(s.name || "").toLowerCase().indexOf(q) >= 0 || String(s.number || "").toLowerCase() === q ||
        String(s.student_id || "").indexOf(q) >= 0;
    });
    if (sum) sum.textContent = "เข้าดูแล้ว " + viewed + " จาก " + total + " คน • ยังไม่เคยเข้า " + (total - viewed) + " คน";

    // เรียงตามห้อง (สังคมก่อน แล้วประวัติ) ในห้องเดียวกันเรียงตามเลขที่
    list = list.slice().sort(function (a, b) {
      return window.compareRooms(a, b) || String(a.number || "").localeCompare(String(b.number || ""), "th", { numeric: true });
    });
    tbody.replaceChildren();
    let lastRoom = null;
    list.forEach(function (s) {
      const id = roomKey(s) + "|" + s.student_id;
      if (roomKey(s) !== lastRoom) {
        lastRoom = roomKey(s);
        const group = node("tr", "teacher-viewlog-room");
        const cell = node("td", "", s.subject_label + " " + s.room_label);
        cell.colSpan = 6;
        group.appendChild(cell);
        tbody.appendChild(group);
      }
      const tr = node("tr", s.views ? "" : "is-never");
      tr.appendChild(node("td", "", s.room_label));
      tr.appendChild(node("td", "", s.number || ""));
      tr.appendChild(node("td", "", s.name || ""));
      tr.appendChild(node("td", "", fmtTime(s.last_view)));
      tr.appendChild(node("td", "", String(s.views)));
      const act = node("td");
      if (s.views > 1) {
        const b = node("button", "text-xs text-purple-700", S.open.has(id) ? "ซ่อน" : "ดูประวัติ");
        b.type = "button";
        b.addEventListener("click", function () { if (S.open.has(id)) S.open.delete(id); else S.open.add(id); renderRows(); });
        act.appendChild(b);
      }
      tr.appendChild(act);
      tbody.appendChild(tr);
      if (S.open.has(id)) {
        const d = node("tr", "teacher-viewlog-detail");
        const td = node("td", "", "ครั้งล่าสุด: " + (s.recent || []).map(fmtTime).join(" • "));
        td.colSpan = 6;
        d.appendChild(td);
        tbody.appendChild(d);
      }
    });
    if (!list.length) {
      const tr = node("tr"); const td = node("td", "", "ไม่พบข้อมูล"); td.colSpan = 6; tr.appendChild(td); tbody.appendChild(tr);
    }
  }

  function tick() {
    const dash = document.getElementById("teacher-dashboard");
    if (!dash || dash.classList.contains("hidden") || !sessionStorage.getItem("teacherToken")) return;
    const rs = document.getElementById("teacher-room-selection");
    if (!rs) return;
    const vc = document.getElementById("teacher-viewlog-card");
    if (vc) {
      const ex = document.getElementById("teacher-exam-panel");
      const rd = document.getElementById("teacher-room-detail");
      // การแสดง/ซ่อนการ์ดนี้ควบคุมโดยเมนูซ้าย (data-sec="viewlog")
      vc.classList.remove("hidden");
    }
    const sel = window.teacherSelectedRoom;
    const selKey = sel ? String(sel.subject).trim() + "|" + String(sel.room).trim() : "all";
    if (selKey !== S.lastSel) { S.lastSel = selKey; S.room = selKey; if (S.data) render(); }
    if (!document.getElementById("teacher-viewlog-card") || (!S.data && !S.loading)) load(false);
  }
  setInterval(tick, 400);
})();


// ===================================================
// สรุปว่าแต่ละห้องกำลังแสดงอะไรให้นักเรียนเห็น (คะแนน + งาน)
// ===================================================
(function () {
  const WORK = "__work__:";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isHard = t => /^(รวมคะแนน|เกรด)$/i.test(String(t).trim()) || /เก็บเกรด\s*4/i.test(String(t));
  const isMF = t => /^(รวมกลางภาค|รวมปลายภาค)$/i.test(String(t).trim());
  const f2 = v => (window.fmt2 ? window.fmt2(v) : String(v));

  async function loadRoom(r) {
    const room = { subject: r.subject, room: r.room };
    const [sc, vis, wk] = await Promise.all([
      supabaseRpc("dash_teacher_get_room_scores", { p_token: sessionStorage.getItem("teacherToken") || "", p_subject: room.subject, p_room: String(room.room) }).catch(() => null),
      supabaseRpc("dash_get_score_visibility", { p_subject: room.subject, p_room: String(room.room) }).catch(() => null),
      supabaseRpc("dash_teacher_get_room_work", { p_token: sessionStorage.getItem("teacherToken") || "", p_subject: room.subject, p_room: String(room.room) }).catch(() => null)
    ]);
    const hidden = ((vis && vis.hidden) || []).map(x => String(x).trim());
    const hiddenScores = new Set(hidden.filter(t => !t.startsWith("__")));
    const hiddenWorks = new Set(hidden.filter(t => t.startsWith(WORK)).map(t => t.slice(WORK.length).trim()));
    const fulls = window.ScoreFull ? window.ScoreFull.read(hidden) : new Map();
    const cols = ((sc && sc.columns) || []).map(c => String(c.title || "").trim()).filter(Boolean);
    const extraCols = ((sc && sc.columns) || []).filter(c => isMF(String(c.title || "").trim()));
    const shown = [], hid = [], extra = [];
    cols.forEach(t => { if (isHard(t)) return; if (isMF(t)) { extra.push(t); return; } if (!hiddenScores.has(t)) shown.push(t); else hid.push(t); });
    const colsAll = cols.filter(t => !isHard(t) && !isMF(t));
    let incl = [];
    try { if (vis && vis.hidden) window.SumCfg.prime(room, vis.hidden); } catch (e) {}
    try { incl = window.__includedTitles ? window.__includedTitles(room, (sc && sc.columns) || []) : []; } catch (e) {}
    const works = ((wk && wk.assignments) || []).map(a => String(a.title || "").trim()).filter(Boolean);
    const wShown = works.filter(t => !hiddenWorks.has(t)), wHid = works.filter(t => hiddenWorks.has(t));
    return { r: r, cols: colsAll, incl: incl, works: works, extraCols: extraCols, ok: !!(sc && vis), extra: extra, shown: shown, hid: hid, wShown: wShown, wHid: wHid, fulls: fulls };
  }

  function chips(list, fulls, cls) {
    if (!list.length) return '<span style="color:#9ca3af">ไม่มี</span>';
    return list.map(t => {
      const f = fulls && fulls.get(t);
      return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;font-size:.78rem;' + cls + '">' + esc(t) + (f ? ' <small style="opacity:.7">/' + f2(f) + '</small>' : '') + '</span>';
    }).join("");
  }

  async function open(subject) {
    const rooms = (window.teacherRoomData || []).filter(r => String(r.subject) === String(subject));
    if (!rooms.length) { alert("ยังไม่มีรายการห้องเรียน กรุณารอโหลดก่อน"); return; }
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(17,24,39,.5);display:flex;align-items:center;justify-content:center;padding:12px";
    const box = document.createElement("div");
    box.style.cssText = "background:#fff;border-radius:18px;max-width:780px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 24px 60px rgba(0,0,0,.35)";
    box.innerHTML = '<div style="padding:24px;color:#6b7280">กำลังโหลดข้อมูล...</div>';
    ov.appendChild(box);
    ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    try {
      const res = [];
      for (let i = 0; i < rooms.length; i += 4) res.push.apply(res, await Promise.all(rooms.slice(i, i + 4).map(loadRoom)));
      const label = r => (window.teacherSubjectLabel ? window.teacherSubjectLabel(r.subject) : r.subject) + " ห้อง " + (r.roomLabel || r.room);
      const srt = a => a.slice().sort();
      const sig = x => JSON.stringify([srt(x.shown), srt(x.wShown), srt(x.wHid), srt(x.hid), srt(x.extra)]);
      const subjName = window.teacherSubjectLabel ? window.teacherSubjectLabel(subject) : subject;
      const okList = res.filter(x => x.ok);
      const same = okList.length > 1 && okList.every(x => sig(x) === sig(okList[0]));
      const badge = okList.length > 1 ? (same
        ? '<span style="background:#dcfce7;color:#166534;border-radius:999px;padding:2px 12px;font-size:.78rem;font-weight:600">เหมือนกันทุกห้อง</span>'
        : '<span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 12px;font-size:.78rem;font-weight:600">แต่ละห้องแสดงไม่เหมือนกัน</span>') : '';
      let html = '<div style="position:sticky;top:0;z-index:2;background:linear-gradient(135deg,#7c5ce6,#4527a0);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px"><div><div style="font-size:.74rem;opacity:.85">สรุปสิ่งที่นักเรียนเห็น</div><div style="font-weight:700;font-size:1.2rem">' + esc(subjName) + '</div></div><button type="button" id="ss-close" style="border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:10px;padding:4px 16px;font-size:.88rem">ปิด</button></div>';
      html += '<div style="padding:14px 20px 20px">';
      html += '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;font-size:.78rem;color:#6b7280">' + badge + '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#86efac;vertical-align:middle"></span> นักเรียนเห็น</span><span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#d1d5db;vertical-align:middle"></span> ซ่อนอยู่</span><span>· ติ๊กเพื่อเปลี่ยนได้เลย</span></div>';
      {
        res.forEach(x => {
          html += '<div style="border:1px solid #e7e2f8;background:#fcfbff;border-radius:14px;padding:10px 14px;margin-bottom:10px;box-shadow:0 1px 3px rgba(80,60,160,.08)">';
          html += '<div style="font-weight:700;margin-bottom:5px;color:#3b2a8f">ห้อง ' + esc(x.r.roomLabel || x.r.room) + '</div>';
          if (!x.ok) { html += '<div style="color:#b91c1c;font-size:.82rem">โหลดข้อมูลห้องนี้ไม่สำเร็จ</div></div>'; return; }
          html += '<div style="font-size:.8rem;color:#374151">คะแนน: ' + x.cols.map(t => {
            const on = x.shown.indexOf(t) !== -1, f = x.fulls.get(t);
            return '<label style="display:inline-flex;align-items:center;gap:4px;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;cursor:pointer;' + (on ? 'background:#dcfce7;color:#166534' : 'background:#f3f4f6;color:#6b7280') + '"><input type="checkbox" class="ss-s" data-i="' + res.indexOf(x) + '" data-t="' + esc(t) + '"' + (on ? ' checked' : '') + '>' + esc(t) + (f ? ' <small style="opacity:.7">/' + f2(f) + '</small>' : '') + '</label>';
          }).join('') + (x.cols.length ? '' : '<span style="color:#9ca3af">ไม่มี</span>') + '</div>';
          const inc = x.incl.filter(t => !isHard(t) && !isMF(t));
          if (inc.length) {
            const fs = inc.map(t => x.fulls.get(t) || 0), sum = fs.reduce((a, b) => a + b, 0), miss = inc.filter((t, i) => !fs[i]);
            html += '<div style="font-size:.8rem;margin-top:3px;padding:4px 10px;border-radius:8px;background:#f5f3ff;color:#4c1d95">รวมคะแนน' + (sum ? 'เต็ม <b>' + f2(sum) + '</b>' : '') + ' = ' + inc.map((t, i) => esc(t) + (fs[i] ? ' ' + f2(fs[i]) : '')).join(' + ') + (miss.length ? ' <span style="color:#b45309">(ยังไม่ตั้งคะแนนเต็ม: ' + miss.map(esc).join(', ') + ')</span>' : '') + '</div>';
          }
          html += '<div style="font-size:.8rem;color:#374151;margin-top:2px">งาน: ';
          html += '<span class="ss-wc" data-i="' + res.indexOf(x) + '">' + x.wShown.length + ' แสดง' + (x.wHid.length ? ' · ' + x.wHid.length + ' ซ่อน' : '') + '</span></div>';
          if (x.extra.length) html += '<div style="font-size:.78rem;color:#b45309;margin-top:2px">มีช่องที่ไม่อยู่ในตารางครู (ซ่อนไม่ได้): ' + x.extra.map(esc).join(', ') + ' <button type="button" class="ss-del" data-i="' + res.indexOf(x) + '" style="margin-left:6px;border:1px solid #fca5a5;color:#b91c1c;border-radius:8px;padding:0 10px;font-size:.78rem">ลบช่องนี้</button></div>';
          if (x.works.length) html += '<details style="font-size:.78rem;margin-top:2px"><summary style="cursor:pointer;color:#6b7280">ดูรายชื่องาน / ติ๊กเลือกงานที่ให้นักเรียนเห็น</summary>' + x.works.map(t => {
            const on = x.wShown.indexOf(t) !== -1;
            return '<label style="display:inline-flex;align-items:center;gap:4px;margin:2px 4px 2px 0;padding:2px 9px;border-radius:999px;cursor:pointer;' + (on ? 'background:#dcfce7;color:#166534' : 'background:#f3f4f6;color:#6b7280') + '"><input type="checkbox" class="ss-w" data-i="' + res.indexOf(x) + '" data-t="' + esc(t) + '"' + (on ? ' checked' : '') + '>' + esc(t) + '</label>';
          }).join('') + '</details>';
          html += '</div>';
        });
      }
      html += '</div>';
      box.innerHTML = html;
      box.querySelector("#ss-close").onclick = () => ov.remove();
      box.querySelectorAll(".ss-s").forEach(cb => cb.onchange = async function () {
        const x = res[Number(cb.dataset.i)], t = cb.dataset.t, show = cb.checked;
        cb.disabled = true;
        try {
          const r = await supabaseRpc("dash_teacher_set_score_visibility", { p_token: sessionStorage.getItem("teacherToken") || "", p_subject: x.r.subject, p_room: String(x.r.room), p_col_title: t, p_is_hidden: !show });
          if (r && r.success === false) throw new Error(r.message || "บันทึกไม่สำเร็จ");
          x.shown = x.cols.filter(c => c === t ? show : x.shown.indexOf(c) !== -1);
          x.hid = x.cols.filter(c => x.shown.indexOf(c) === -1);
          cb.parentElement.style.cssText += show ? ";background:#dcfce7;color:#166534" : ";background:#f3f4f6;color:#6b7280";
        } catch (e) { cb.checked = !show; alert("บันทึกไม่สำเร็จ: " + (e.message || e)); }
        cb.disabled = false;
      });
      box.querySelectorAll(".ss-w").forEach(cb => cb.onchange = async function () {
        const x = res[Number(cb.dataset.i)], t = cb.dataset.t, show = cb.checked;
        cb.disabled = true;
        try {
          const r = await supabaseRpc("dash_teacher_set_score_visibility", { p_token: sessionStorage.getItem("teacherToken") || "", p_subject: x.r.subject, p_room: String(x.r.room), p_col_title: WORK + t, p_is_hidden: !show });
          if (r && r.success === false) throw new Error(r.message || "บันทึกไม่สำเร็จ");
          x.wShown = x.works.filter(w => w === t ? show : x.wShown.indexOf(w) !== -1);
          x.wHid = x.works.filter(w => x.wShown.indexOf(w) === -1);
          cb.parentElement.style.cssText += show ? ";background:#dcfce7;color:#166534" : ";background:#f3f4f6;color:#6b7280";
          const c = box.querySelector('.ss-wc[data-i="' + cb.dataset.i + '"]');
          if (c) c.textContent = x.wShown.length + " แสดง" + (x.wHid.length ? " · " + x.wHid.length + " ซ่อน" : "");
        } catch (e) { cb.checked = !show; alert("บันทึกไม่สำเร็จ: " + (e.message || e)); }
        cb.disabled = false;
      });
      box.querySelectorAll(".ss-del").forEach(btn => btn.onclick = async function () {
        const x = res[Number(btn.dataset.i)];
        if (!confirm("ลบช่อง " + x.extra.join(", ") + " ของ " + label(x.r) + " ใช่ไหม\nข้อมูลของนักเรียนทุกคนในช่องนี้จะถูกลบ")) return;
        btn.disabled = true;
        try {
          for (const c of x.extraCols) {
            const r = await supabaseRpc("dash_teacher_delete_score", { p_token: sessionStorage.getItem("teacherToken") || "", p_subject: x.r.subject, p_room: String(x.r.room), p_col_id: c.id });
            if (r && r.success === false) throw new Error(r.message || "ลบไม่สำเร็จ");
          }
          btn.parentElement.remove();
        } catch (e) { btn.disabled = false; alert("ลบไม่สำเร็จ: " + (e.message || e)); }
      });
    } catch (e) { box.innerHTML = '<div style="color:#b91c1c">โหลดไม่สำเร็จ: ' + esc(e.message || e) + '</div>'; }
  }

  document.addEventListener("click", function (e) {
    const b = e.target && e.target.closest && e.target.closest(".ss-open");
    if (b) { e.stopPropagation(); open(b.dataset.subject); }
  });
})();

// =====================================================
// กล่องกรอกข้อความ และรายการเลือก ให้หน้าตาเข้ากับระบบ
// =====================================================
(function () {
  const css = document.createElement('style');
  css.textContent =
    ".ui-back{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(30,24,60,.42);backdrop-filter:blur(4px)}" +
    ".ui-card{width:min(100%,420px);overflow:hidden;border-radius:1.25rem;background:#fff;box-shadow:0 24px 70px rgba(45,35,92,.24);font-family:'AppFont',sans-serif}" +
    ".ui-accent{height:7px;background:linear-gradient(90deg,#7c3aed,#a855f7,#f59e0b)}" +
    ".ui-body{padding:1.2rem}" +
    ".ui-body label{display:block;margin-bottom:.6rem;font-size:1rem;font-weight:600;color:#4c1d95}" +
    ".ui-input{box-sizing:border-box;width:100%;padding:.7rem .9rem;border:1.5px solid #c4b5fd;border-radius:.8rem;background:#faf9ff;color:#1f2937;font:inherit;font-size:16px;outline:none;-webkit-user-select:text;user-select:text}" +
    ".ui-input:focus{border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.18)}" +
    ".ui-actions{display:flex;gap:.6rem;margin-top:1rem}" +
    ".ui-actions button{flex:1;min-height:2.8rem;border-radius:.8rem;font:inherit;font-size:1rem;font-weight:600;cursor:pointer}" +
    ".ui-cancel{border:1.5px solid #c4b5fd;background:#fff;color:#6d28d9}" +
    ".ui-ok{border:1.5px solid #7c3aed;background:#7c3aed;color:#fff}" +
    ".ui-pick{position:relative;display:grid}" +
    ".ui-pick>button{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:.75rem;background:transparent;cursor:pointer;padding:0;margin:0}" +
    ".ui-pick>button:focus-visible{outline:3px solid #a78bfa;outline-offset:1px}" +
    ".ui-menu-back{position:fixed;inset:0;z-index:10050}" +
    ".ui-menu{position:fixed;box-sizing:border-box;overflow:auto;padding:.4rem;border:1.5px solid #ddd6fe;border-radius:1rem;background:#fff;box-shadow:0 16px 40px rgba(45,35,92,.22);font-family:'AppFont',sans-serif}" +
    ".ui-menu button{display:flex;justify-content:space-between;align-items:center;gap:.75rem;width:100%;min-height:2.75rem;padding:.5rem .85rem;border:0;border-radius:.7rem;background:transparent;color:#1f2937;font:inherit;font-size:1rem;text-align:left;cursor:pointer}" +
    ".ui-menu button:hover,.ui-menu button:focus-visible{background:#f5f3ff;outline:none}" +
    ".ui-menu button[aria-selected=true]{background:#ede9fe;color:#5b21b6;font-weight:600}" +
    ".ui-menu button[aria-selected=true]::after{content:'✓'}";
  document.head.appendChild(css);

  function make(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  // ใช้แทน prompt(): คืนข้อความที่พิมพ์ หรือ null ถ้ากดยกเลิก
  let asking = false;
  window.askText = function (title, value) {
    if (asking) return Promise.resolve(null);
    asking = true;
    return new Promise(function (resolve) {
      const before = document.activeElement;
      const back = make('div', 'ui-back');
      const card = make('form', 'ui-card');
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      const body = make('div', 'ui-body');
      const label = make('label', '', title);
      label.htmlFor = 'ui-ask-input';
      const input = make('input', 'ui-input');
      input.id = 'ui-ask-input';
      input.type = 'text';
      input.autocomplete = 'off';
      input.value = value || '';
      const actions = make('div', 'ui-actions');
      const cancel = make('button', 'ui-cancel', 'ยกเลิก');
      cancel.type = 'button';
      const ok = make('button', 'ui-ok', 'ตกลง');
      ok.type = 'submit';
      actions.append(cancel, ok);
      body.append(label, input, actions);
      card.append(make('div', 'ui-accent'), body);
      back.appendChild(card);
      document.body.appendChild(back);
      function done(result) {
        back.remove();
        asking = false;
        if (before && before.focus) before.focus();
        resolve(result);
      }
      card.addEventListener('submit', function (e) { e.preventDefault(); done(input.value); });
      cancel.addEventListener('click', function () { done(null); });
      back.addEventListener('click', function (e) { e.stopPropagation(); });
      back.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Escape') done(null);
      });
      input.focus();
      input.select();
    });
  };

  // รายการเลือก: ช่อง <select> เดิมยังอยู่ (ค่าและเหตุการณ์ change เหมือนเดิม) เปลี่ยนแค่รายการที่เด้งออกมา
  function openMenu(select, trigger) {
    const back = make('div', 'ui-menu-back');
    const menu = make('div', 'ui-menu');
    menu.setAttribute('role', 'listbox');
    function close() {
      back.remove();
      window.removeEventListener('resize', close);
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus({ preventScroll: true });
    }
    Array.from(select.options).forEach(function (opt) {
      if (opt.disabled || opt.hidden) return;
      const item = make('button', '', opt.textContent);
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(opt.value === select.value));
      item.addEventListener('click', function () {
        const changed = select.value !== opt.value;
        select.value = opt.value;
        close();
        if (changed) {
          select.dispatchEvent(new Event('input', { bubbles: true }));
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      menu.appendChild(item);
    });
    back.appendChild(menu);
    document.body.appendChild(back);
    trigger.setAttribute('aria-expanded', 'true');

    const box = select.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - 12;
    const above = box.top - 12;
    const up = below < Math.min(menu.scrollHeight, 220) && above > below;
    menu.style.left = box.left + 'px';
    menu.style.width = box.width + 'px';
    menu.style.maxHeight = Math.min(320, up ? above : below) + 'px';
    if (up) menu.style.bottom = (window.innerHeight - box.top + 6) + 'px';
    else menu.style.top = (box.bottom + 6) + 'px';

    back.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === back) close();
    });
    back.addEventListener('keydown', function (e) {
      e.stopPropagation();
      const items = Array.from(menu.children);
      const at = items.indexOf(document.activeElement);
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
        if (next) next.focus();
      }
    });
    window.addEventListener('resize', close);
    const current = menu.querySelector('[aria-selected=true]') || menu.firstChild;
    if (current) current.focus({ preventScroll: true });
  }

  ['subject-select', 'room-select', 'pick-kind'].forEach(function (id) {
    const select = document.getElementById(id);
    if (!select) return;
    const wrap = make('div', 'ui-pick');
    select.parentNode.insertBefore(wrap, select);
    const trigger = make('button');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    const label = document.querySelector('label[for="' + id + '"]');
    const describe = function () {
      const opt = select.options[select.selectedIndex];
      trigger.setAttribute('aria-label', (label ? label.textContent + ' ' : '') + (opt ? opt.textContent : ''));
    };
    describe();
    trigger.addEventListener('focus', describe);
    trigger.addEventListener('click', function () { if (!select.disabled) openMenu(select, trigger); });
    if (label) label.addEventListener('click', function (e) { e.preventDefault(); trigger.focus(); });
    select.tabIndex = -1;
    wrap.append(select, trigger);
  });
})();

// =====================================================
// หน้าต่างรายชื่อ (กดจากตัวเลขสถิติ) และการ์ดสถานะงานที่กดได้
// =====================================================
(function () {
  const KINDS = [["missing", "ยังไม่ส่ง"], ["late", "ส่งช้า"], ["no_permission", "ไม่มีสิทธิ์ส่ง"], ["risk", "เสี่ยง"]];
  const RISK_MIN = 3;
  function make(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function roomName(r) {
    return window.teacherSubjectLabel(r.subject) + " ห้อง " + (r.roomLabel || r.room);
  }
  function byNo(a, b) { return String(a.no).localeCompare(String(b.no), "th", { numeric: true }); }

  function shell(title) {
    const old = document.getElementById("stat-pop");
    if (old) old.remove();
    const back = make("div", "sp-back");
    back.id = "stat-pop";
    const box = make("div", "sp-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", title);
    const head = make("div", "sp-head");
    const top = make("div", "sp-top");
    const h = make("h3", "", title);
    const x = make("button", "sp-close", "ปิด");
    x.type = "button";
    top.append(h, x);
    head.appendChild(top);
    const body = make("div", "sp-body");
    box.append(head, body);
    back.appendChild(box);
    document.body.appendChild(back);
    function close() { back.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    x.addEventListener("click", close);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    x.focus();
    return { back: back, head: head, body: body, title: h };
  }

  function search(ui, redraw) {
    const input = make("input", "sp-search");
    input.type = "search";
    input.placeholder = "ค้นหาชื่อ/เลขที่";
    input.addEventListener("input", function () { redraw(); });
    ui.head.appendChild(input);
    return function () { return input.value.trim().toLowerCase(); };
  }

  // groups = [{room, people:[{no, name, works:[]}]}]
  function draw(body, groups, q, unit) {
    body.replaceChildren();
    let shown = 0;
    groups.slice().sort(function (a, b) { return window.compareRooms(a.room, b.room); }).forEach(function (g) {
      const people = g.people.filter(function (p) {
        return !q || String(p.name || "").toLowerCase().indexOf(q) >= 0 || String(p.no).toLowerCase() === q;
      }).sort(byNo);
      if (!people.length) return;
      shown += people.length;
      const head = make("p", "sp-room");
      head.append(make("span", "", roomName(g.room)), make("b", "", people.length + " คน"));
      body.appendChild(head);
      people.forEach(function (p) {
        const item = make("div", "sp-item");
        const line = make("p", "sp-name");
        line.append(make("span", "", "เลขที่ " + p.no + "  " + p.name));
        if (p.works) line.appendChild(make("b", "", p.works.length + " " + unit));
        item.appendChild(line);
        if (p.works) {
          const chips = make("div", "sp-chips");
          p.works.forEach(function (w) { chips.appendChild(make("span", "", w)); });
          item.appendChild(chips);
        }
        body.appendChild(item);
      });
    });
    if (!shown) body.appendChild(make("p", "sp-empty", "ไม่มีรายชื่อ"));
  }

  function names(title, groups) {
    const ui = shell(title);
    let query;
    const redraw = function () { draw(ui.body, groups, query(), ""); };
    query = search(ui, redraw);
    redraw();
  }

  async function work(kind, rooms) {
    const ui = shell("กำลังโหลดรายชื่อ...");
    const token = sessionStorage.getItem("teacherToken") || "";
    ui.body.appendChild(make("p", "sp-empty", "กำลังโหลด..."));
    const data = [], failed = [];
    await Promise.all(rooms.map(function (r) {
      return supabaseRpc("dash_teacher_get_room_work", { p_token: token, p_subject: r.subject, p_room: String(r.room) })
        .then(function (res) {
          if (!res || !Array.isArray(res.students) || !Array.isArray(res.assignments)) throw new Error("ข้อมูลไม่ครบ");
          data.push({ room: r, work: res });
        }).catch(function () { failed.push(roomName(r)); });
    }));
    if (!ui.back.isConnected) return;

    function groupsFor(k) {
      return data.map(function (d) {
        const people = [];
        d.work.students.forEach(function (st) {
          const works = d.work.assignments.filter(function (a) {
            const v = (st.statuses || [])[Number(a.column) - 5] || "missing";
            if (k === "missing" || k === "risk") return v === "missing" || v === "absent";
            return v === k;
          }).map(function (a) { return a.title; });
          if (works.length >= (k === "risk" ? RISK_MIN : 1)) {
            people.push({ no: st.number != null ? st.number : st.no != null ? st.no : "-", name: st.name || st.id, works: works });
          }
        });
        return { room: d.room, people: people };
      });
    }

    let current = kind;
    const tabs = make("div", "sp-tabs");
    ui.head.appendChild(tabs);
    let query;
    function redraw() {
      const label = KINDS.filter(function (x) { return x[0] === current; })[0][1];
      ui.title.textContent = (current === "risk" ? "นักเรียนเสี่ยง (ค้าง " + RISK_MIN + " งานขึ้นไป)" : "งานที่" + label) +
        (rooms.length === 1 ? " · " + roomName(rooms[0]) : "");
      tabs.replaceChildren();
      KINDS.forEach(function (x) {
        const n = groupsFor(x[0]).reduce(function (a, g) { return a + g.people.length; }, 0);
        const b = make("button", x[0] === current ? "is-on" : "", x[1] + " " + n + " คน");
        b.type = "button";
        b.addEventListener("click", function () { current = x[0]; redraw(); });
        tabs.appendChild(b);
      });
      draw(ui.body, groupsFor(current), query(), "งาน");
      if (failed.length) ui.body.prepend(make("p", "sp-error", "โหลดไม่ได้: " + failed.join(", ") + " (รายชื่อยังไม่ครบ)"));
    }
    query = search(ui, redraw);
    redraw();
  }

  window.StatPop = { names: names, work: work };

  // การ์ด ยังไม่ส่ง / ส่งช้า / ไม่มีสิทธิ์ส่ง ในสถานะงาน (ทุกห้อง หรือห้องที่เลือกอยู่) กดดูรายชื่อได้
  [["teacher-overview-missing", "missing"], ["teacher-overview-late", "late"], ["teacher-overview-no-permission", "no_permission"]].forEach(function (x) {
    const value = document.getElementById(x[0]);
    if (!value) return;
    const card = value.parentElement;
    card.classList.add("sp-card");
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    const unit = value.nextElementSibling;
    if (unit) unit.textContent = "รายการ · ดูรายชื่อ ›";
    function open() {
      const all = window.teacherRoomData || [];
      const sel = window.teacherSelectedRoom;
      const rooms = sel ? all.filter(function (r) { return String(r.subject) === String(sel.subject) && String(r.room) === String(sel.room); }) : all;
      if (rooms.length) work(x[1], rooms);
    }
    card.addEventListener("click", open);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
})();
