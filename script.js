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

    const API_URL = 'https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec';
    window.__API_URL = API_URL;
    const responseCache = new Map();
    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec";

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
    function loadWebsiteStats(fresh) {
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

      if (!WEB_APP_URL || !/\/exec(?:$|[?#])/.test(WEB_APP_URL)) {
        showStatsError("ไม่สามารถโหลดข้อมูลได้: กรุณาใช้ URL ของ Google Apps Script Web App ที่ลงท้ายด้วย /exec ไม่ใช่ลิงก์แก้ไข Google Sheets");
        statsLoading = false;
        refreshButton.disabled = false;
        statsPanel.classList.remove('stats-loading');
        return;
      }

      let received = false;
      window.handleStats = function(data) {
        received = true;
        console.log("สถิติ:", data);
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
        const groups = Object.keys(data.bySubject || {}).map(key => ({ label: (data.subjectLabels || {})[key] || key, key, rooms: Object.keys(data.bySubject[key] || {}) }));
        subjectRoomStats.innerHTML = groups.map(group => `<div class="subject-group-title" data-subject="${group.key}">${group.label}</div>${group.rooms.map(room => { const item = data.bySubject?.[group.key]?.[room] || {}; const totalAssignments = Number(item.totalAssignments) || 0; const submitted = Number(item.totalSubmitted) || 0; const missing = Number(item.totalMissing) || 0; const submittedPercent = item.submittedPercent ?? 0; const missingPercent = item.missingPercent ?? 0; const uniqueStudents = item.uniqueStudents ?? 0; const totalNoPermission = item.totalNoPermission ?? 0; const submittedWidth = Math.max(0, Math.min(100, Number(submittedPercent) || 0)); const missingWidth = Math.max(0, Math.min(100, Number(missingPercent) || 0)); return `<div class="room-stat-card" data-subject="${group.key}"><div class="room-stat-title">${group.label} ห้อง ${room}</div><div class="room-stat-values"><span class="room-stat-total">งานทั้งหมด<strong>${totalAssignments.toLocaleString('th-TH')}</strong></span><span class="room-stat-submitted">ส่งแล้ว<strong>${submitted.toLocaleString('th-TH')}</strong></span><span class="room-stat-missing">ยังไม่ส่ง<strong>${missing.toLocaleString('th-TH')}</strong></span></div><div class="mt-3"><div class="flex justify-between gap-2 text-[10px] font-semibold"><span class="text-[#31845a]">ส่งแล้ว ${submittedPercent}%</span><span class="text-[#c27a20]">ยังไม่ส่ง ${missingPercent}%</span></div><div class="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-red-500" aria-label="สัดส่วนการส่งงาน"><div class="h-full bg-[#31845a]" style="width:${submittedWidth}%"></div></div><div class="mt-2 flex justify-between gap-2 text-[10px] font-semibold text-[#748091]"><span>นักเรียน ${uniqueStudents} คน</span><span class="text-right">ไม่มีสิทธิ์ส่ง ${totalNoPermission} งาน</span></div></div></div>`; }).join('')}`).join('');
        buildSubjectFilters(groups);
        statsStatus.textContent = "อัปเดตข้อมูลแล้ว";
        statsStatus.style.color = "#8993a1";
      };

      const oldScript = document.getElementById('stats-jsonp-script');
      if (oldScript) oldScript.remove();
      const script = document.createElement("script");
      script.id = 'stats-jsonp-script';
      script.src = WEB_APP_URL + "?action=stats&callback=handleStats&t=" + Date.now() + (fresh === true ? "&fresh=1" : "");
      const finishLoading = () => { statsLoading = false; refreshButton.disabled = false; statsPanel.classList.remove('stats-loading'); };
      script.onload = function() {
        if (!received) showStatsError("เซิร์ฟเวอร์ไม่ได้ส่งข้อมูลสถิติกลับมา");
        finishLoading();
      };
      script.onerror = function() { showStatsError("ไม่สามารถโหลดข้อมูลสถิติได้"); finishLoading(); };
      document.body.appendChild(script);
    }

    loadWebsiteStats();

    // Added: show only the popup belonging to the student ID just verified.
    const studentPopupOverlay = document.getElementById('studentPopup-overlay');
    const studentPopupTitle = document.getElementById('studentPopup-title');
    const studentPopupValue = document.getElementById('studentPopup-value');
    const studentPopupAck = document.getElementById('studentPopup-ack');
    // สถานะคิวเฉพาะการค้นหานักเรียนแต่ละครั้ง ป้องกัน callback เปิดซ้ำ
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
  // ส่งต่อไปป๊อปอัปงานค้าง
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

  // ยังไม่ได้ค้นหานักเรียน ไม่ต้องเปิดหน้าผลลัพธ์
  if (resultMenuItems.classList.contains('hidden')) return;

  // เปิดหน้าข้อมูลนักเรียน
  const mainContent = document.querySelector('main');
  if (mainContent) {
    mainContent.classList.remove('hidden');
  }

  // เปิดส่วนแสดงผลนักเรียน
  const results = document.getElementById('results');
  if (results) {
    results.classList.remove('hidden');
  }

  // แสดงข้อมูลทุกส่วน
  showResultSection('all');
  setActiveMenu(document.querySelector('#result-menu-items [data-section="all"]'));

  // แสดงเมนูหลัก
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
    const resultSections = ['info-card', 'announcements-section', 'assignment-section', 'summary-section', 'exam-section', 'grade-section'];
    const resultMenuItems = document.getElementById('result-menu-items');
    const showHome = () => {
      document.getElementById('results').classList.add('hidden');
      document.getElementById('error-state').classList.add('hidden');
      document.getElementById('loading').classList.add('hidden');
      resultMenuItems.classList.add('hidden');
      formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const showResultSection = (section) => {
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

  const assignmentCards = document.querySelectorAll(
    '#assignment-grid > [data-pending]'
  );

  const noPendingMessage = document.getElementById('no-pending-message');

  setAssignmentFilter('all');

  // คงเมนูหลักไว้และใช้งานได้ตามปกติ
  mainMenu.classList.remove('hidden');
};
        // ปรับเมนูให้ตรงกับข้อมูลของนักเรียนที่ค้นหา: ซ่อนหัวข้อที่ไม่มีข้อมูล แสดงจำนวนงานค้าง
    const updateStudentMenu = ({ hasAnnouncement, total, pending, hasExams, hasGrades }) => {
      const visible = {
        'info-card': true,
        'announcements-section': hasAnnouncement,
        'assignment-section': total > 0,
        'summary-section': total > 0,
        'exam-section': hasExams,
        'grade-section': hasGrades,
        'all': true
      };
      document.querySelectorAll('#result-menu-items [data-section]').forEach(btn => {
        btn.classList.toggle('hidden', !visible[btn.dataset.section]);
      });
      document.getElementById('pending-work-menu-item').classList.toggle('hidden', pending === 0);
      const count = document.getElementById('pending-menu-count');
      count.textContent = String(pending);
      count.classList.toggle('hidden', pending === 0);
      setActiveMenu(document.querySelector('#result-menu-items [data-section="all"]'));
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
    document.getElementById('pending-work-menu-item').addEventListener('click', () => {
      setActiveMenu(document.getElementById('pending-work-menu-item'));
      mainMenu.classList.add('hidden');
      pendingWorkModal.classList.remove('hidden');
      document.getElementById('pending-work-close').focus();
    });
    document.getElementById('stats-menu-item').addEventListener('click', () => {
      setActiveMenu(document.getElementById('stats-menu-item'));
      statsSubmenu.classList.add('hidden');
      setStatsExpanded(statsRoomToggle, statsRoomPanel, false);
      mainMenu.classList.add('hidden');
      statsOverview.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('stats-all-rooms').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-all-rooms')); statsSubmenu.classList.remove('hidden'); setStatsExpanded(statsRoomToggle, statsRoomPanel, true); });
    document.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => { setActiveMenu(button); statsRoomPanel.classList.add('hidden'); statsSubmenu.classList.add('hidden'); showResultSection(button.dataset.section); }));
    window.addEventListener('popstate', showHome);
    // รายการวิชา/ห้องจากชีต "ตั้งค่าห้อง" (ถ้าโหลดไม่ได้ใช้รายการเดิมในหน้าเว็บ)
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
    (async () => {
      try {
        const response = await fetch(`${API_URL}?action=rooms`);
        const data = await response.json();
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
    })();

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
          const query = new URLSearchParams({ subject, room, studentId });
          const res = await fetch(`${API_URL}?${query}`);
          const text = await res.text();
          if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
          try {
            data = JSON.parse(text);
          } catch (parseError) {
            throw new Error(`เซิร์ฟเวอร์ไม่ได้ตอบเป็น JSON: ${text.slice(0, 200)}`);
          }
          // จำเฉพาะผลที่สำเร็จ
          if (!data.error && data.found) responseCache.set(cacheKey, data);
        }
        document.getElementById('loading').classList.add('hidden');

        if (data.error || !data.found) {
          console.warn('ไม่พบข้อมูล:', data);
          document.getElementById('error-state').classList.remove('hidden');
          return;
        }

        // เริ่มคิวใหม่เมื่อค้นหารหัสนักเรียนใหม่ และล้างสถานะเดิมทั้งหมด
        studentPopupQueueStarted = true;
        studentPopupScoreOpen = false;
        studentPopupScoreHandled = false;
        studentPopupScoreShown = false;
        studentPopupPendingWorkShown = false;
        currentStudentHasScorePopup = false;
        currentStudentHasPendingWork = false;

        // อ่าน record นักเรียนด้วยรหัสแบบ normalize string เท่านั้น ไม่ใช้เลขที่หรือข้อมูล global
const popupData = data.popup ?? data.popupData ?? {};

const popupTitle = String(
    popupData.title ?? popupData.Title ?? ''
).trim();

const popupValue = String(
    popupData.value ?? popupData.Value ?? ''
).trim();

const popupShow = popupData.show ?? popupData.Show;

const popupShowIsTrue = (value) =>
    value === true ||
    value === 1 ||
    (
        typeof value === 'string' &&
        ['true', '1'].includes(value.trim().toLowerCase())
    );

const studentPopupHasValue =
    popupTitle !== '' &&
    popupValue !== '' &&
    (
        popupShow === undefined
            ? true
            : popupShowIsTrue(popupShow)
    );

currentStudentHasScorePopup = studentPopupHasValue;

        if (studentPopupHasValue) {
          // จุดเริ่มคิวคะแนนก่อน และส่งต่อไปป๊อปอัปงานเดิมหลังรับทราบเท่านั้น
          studentPopupScoreOpen = true;
          studentPopupTitle.textContent = popupTitle;
          studentPopupValue.textContent = popupValue;
          studentPopupOverlay.classList.remove('hidden');
          pendingWorkModal.classList.add('hidden');
          lucide.createIcons();
          studentPopupAck.focus();
        } else {
          // ไม่พบ record หรือคะแนนว่าง: ข้ามคะแนนและส่งต่อคิวงานเดิมทันที
          studentPopupScoreHandled = true;
          studentPopupScoreShown = true;
          studentPopupOverlay.classList.add('hidden');
        }

        document.getElementById('student-name').textContent = data.name || '';
        document.getElementById('student-nickname').textContent = data.nickname ? `(${data.nickname})` : '';
        document.getElementById('student-room').textContent = `ห้อง ${roomLabel(subject, room)}`;
        document.getElementById('student-code').textContent = `รหัส ${studentId}`;
        document.getElementById('student-number').textContent = data.number ? `เลขที่ ${data.number}` : '';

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

        const grid = document.getElementById('assignment-grid');
        grid.innerHTML = '';
        let done = 0, total = 0, pending = 0;
        const assignments = data.assignments || [];
        const pendingStatuses = new Set(['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง']);
        assignments.forEach((a, i) => {
          total++;
          const normalizedStatus = String(a.status || '').trim().toLowerCase();
          const normalizedStatusText = String(a.statusText || '').trim().toLowerCase();
          const isPending = pendingStatuses.has(normalizedStatus) || pendingStatuses.has(normalizedStatusText) || ['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง'].some(label => normalizedStatus.includes(label) || normalizedStatusText.includes(label));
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

        // Show only unsubmitted assignments in the announcement-style popup.
        pendingWorkList.innerHTML = '';
        if (pending > 0) {
          const pendingItems = assignments.filter((a) => {
            const status = String(a.status || '').trim().toLowerCase();
            const statusText = String(a.statusText || '').trim().toLowerCase();
            return pendingStatuses.has(status) || pendingStatuses.has(statusText) || ['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง'].some(label => status.includes(label) || statusText.includes(label));
          });
          pendingItems.forEach((assignment) => {
            const item = document.createElement('div');
            const isAbsent = String(assignment.status || '').trim().toLowerCase() === 'absent';
            item.className = isAbsent ? 'pending-dark-card' : '';
            item.innerHTML = `<span class="pending-work-name">${assignment.name || 'งานที่ยังไม่ส่ง'}</span><span class="pending-work-status">${isAbsent ? 'ไม่มาโรงเรียน' : 'ยังไม่ส่ง'}</span>`;
            pendingWorkList.appendChild(item);
          });
          pendingWorkTotal.textContent = '';
        } else {
          const emptyMessage = document.createElement('p');
          emptyMessage.className = 'py-4 text-center text-gray-500';
          emptyMessage.textContent = 'ไม่มีงานที่ยังไม่ส่ง';
          pendingWorkList.appendChild(emptyMessage);
          pendingWorkTotal.textContent = '';
        }
        /* Keep the popup focused on this student's pending work, after any score popup. */
        currentStudentHasPendingWork = pending > 0;
        showPendingWorkPopupIfNeeded();

        // Show assignment section if there are assignments
        const assignmentSection = document.getElementById('assignment-section');
        if (total > 0) {
          assignmentSection.classList.remove('hidden');
        } else {
          assignmentSection.classList.add('hidden');
        }

        // Show summary section if there are assignments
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

        // Handle exam/scores data
        const examSection = document.getElementById('exam-section');
        const examGrid = document.getElementById('exam-grid');
        
        // Support both data.exams and data.scores, filter out undefined values
        const allExams = (data.exams || data.scores || []).filter(e => e && e.name && e.score !== undefined && e.score !== 'undefined');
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

        // แสดงหน้าผลลัพธ์ทั้งหมด
document.getElementById('results').classList.remove('hidden');
// แสดงเมนูหลัก
resultMenuItems.classList.remove('hidden');
// แสดงข้อมูลนักเรียนทุกส่วนตั้งแต่ค้นหาสำเร็จ
showResultSection('all');
updateStudentMenu({
  hasAnnouncement: !!announcements.trim(),
  total, pending,
  hasExams: exams.length > 0,
  hasGrades: grades.length > 0
});
// แสดงปุ่มเมนูตามปกติ
mainMenu.classList.remove('hidden');
      } catch (err) {
        console.error('ค้นหาไม่สำเร็จ:', err);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error-state').classList.remove('hidden');
      }
    });


// =====================================================
// TEACHER LOGIN SYSTEM
// ระบบเข้าสู่ระบบครู
// =====================================================

function initTeacherLogin() {
  // ป้องกันการผูก Event ซ้ำ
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

  // URL ของ Google Apps Script
  const appScriptUrl =
    typeof WEB_APP_URL !== "undefined"
      ? WEB_APP_URL
      : typeof API_URL !== "undefined"
        ? API_URL
        : "";

  if (!appScriptUrl) {
    messageBox.textContent = "ไม่พบ URL ของระบบ กรุณาตรวจสอบการตั้งค่า";
    return;
  }

  // สร้าง iframe สำหรับรับผลการตรวจสอบ
  let loginFrame = document.getElementById("teacher-login-frame");

  if (!loginFrame) {
    loginFrame = document.createElement("iframe");
    loginFrame.id = "teacher-login-frame";
    loginFrame.name = "teacher-login-frame";
    loginFrame.style.display = "none";
    document.body.appendChild(loginFrame);
  }

  // สร้างฟอร์มสำหรับส่งข้อมูลไป Apps Script
  let postForm = document.getElementById("teacher-login-post-form");

  if (!postForm) {
    postForm = document.createElement("form");
    postForm.id = "teacher-login-post-form";
    postForm.method = "POST";
    postForm.target = "teacher-login-frame";
    postForm.style.display = "none";

    const fields = [
  "action",
  "username",
  "password",
  "nonce",
  "token",
  "subject",
  "room",
  "studentId",
  "column",
  "status",
  "title",
  "score"
];

    fields.forEach(function (fieldName) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = fieldName;
      input.id = "teacher-post-" + fieldName;
      postForm.appendChild(input);
    });

    document.body.appendChild(postForm);
  }

  postForm.action = appScriptUrl;

  function setMessage(message, color) {
    messageBox.textContent = message;
    messageBox.style.color = color || "#444";
  }

  function postField(name) {
    return document.getElementById("teacher-post-" + name);
  }

  let pendingNonce = null;
  let loginTimeout = null;
  let isSubmitting = false;

  // รับผลการตรวจสอบจาก Apps Script
  window.addEventListener("message", function (event) {
    const data = event.data;

    if (!data || data.type !== "TEACHER_LOGIN_RESULT") return;
    if (!pendingNonce || data.nonce !== pendingNonce) return;

    clearTimeout(loginTimeout);
    pendingNonce = null;
    isSubmitting = false;

    if (data.success === true && data.token) {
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

      // แจ้งสถานะให้ส่วนอื่นของเว็บไซต์ทราบ
      window.dispatchEvent(
        new CustomEvent("teacherLoginSuccess", {
          detail: {
            username: data.username || "",
            role: data.role || "",
            permissions: data.permissions || []
          }
        })
      );

     // ปิดหน้าต่างเข้าสู่ระบบเมื่อเข้าสู่ระบบสำเร็จ
if (modal) {
  modal.hidden = true;
  modal.style.display = "none";
  modal.classList.add("hidden");
}

// ซ่อนฉากหลังของหน้าต่างเข้าสู่ระบบ
const backdrop = document.getElementById("teacher-login-backdrop");
if (backdrop) {
  backdrop.classList.add("hidden");
}

// ซ่อนปุ่มเข้าสู่ระบบครูหลังเข้าสู่ระบบสำเร็จ
const openButton = document.getElementById("teacher-login-open");
if (openButton) {
  openButton.classList.add("hidden");
}

    } else {
      setMessage(
        data.message || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
        "#dc2626"
      );
      passwordInput.value = "";
    }
  });

  // เมื่อกดปุ่มเข้าสู่ระบบ
  loginForm.addEventListener("submit", function (event) {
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

    pendingNonce =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2);

    postField("action").value = "teacher_login";
    postField("username").value = username;
    postField("password").value = password;
    postField("nonce").value = pendingNonce;

    loginTimeout = setTimeout(function () {
      if (!pendingNonce) return;

      pendingNonce = null;
      isSubmitting = false;

      setMessage(
        "ไม่ได้รับคำตอบจากระบบ กรุณาตรวจสอบ Apps Script และลองอีกครั้ง",
        "#dc2626"
      );
    }, 25000);

    try {
      postForm.submit();
      postField("password").value = "";
    } catch (error) {
      clearTimeout(loginTimeout);
      pendingNonce = null;
      isSubmitting = false;
      setMessage("ไม่สามารถเชื่อมต่อระบบเข้าสู่ระบบได้", "#dc2626");
    }
  });
   
  // ==========================================
  // TEACHER DASHBOARD - LOAD GOOGLE SHEETS DATA
  // ==========================================


// ==========================================
// TEACHER DASHBOARD - WORK SUMMARY
// ==========================================

// แสดงการ์ดสรุปสถานะงาน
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
      element.textContent = Number(summary[key] || 0)
        .toLocaleString("th-TH");
    }
  });
};

window.teacherSubjectLabels = {};
window.teacherSubjectLabel = function(subject) {
  return window.teacherSubjectLabels[subject] || subject;
};

// สร้างปุ่มเลือกห้องจากรายการห้องในชีต "ตั้งค่าห้อง"
window.renderTeacherRoomButtons = function(rooms) {
  const grid = document.getElementById("teacher-room-grid");
  if (!grid) return;
  grid.replaceChildren();

  // จัดกลุ่มตามวิชา โดยคงลำดับที่พบในชีตตั้งค่าห้อง
  const order = [];
  const groups = {};
  rooms.forEach(function(room) {
    if (!groups[room.subject]) { groups[room.subject] = []; order.push(room.subject); }
    groups[room.subject].push(room);
  });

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
    heading.appendChild(count);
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

// เปลี่ยนหัวข้อสถิติตามหน้าปัจจุบัน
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
    title.textContent = "ภาพรวมสถานะงานทุกห้อง";
  }
};

// แสดงสถิติตามหน้าที่กำลังเปิด
window.renderCurrentTeacherSummary = function() {
  const selected = window.teacherSelectedRoom;

  if (selected) {
    const rooms = window.teacherRoomData || [];

    const roomData = rooms.find(function(item) {
      return String(item.subject || "").trim() ===
          String(selected.subject || "").trim() &&
        String(item.room || "").trim() ===
          String(selected.room || "").trim();
    });

    if (roomData) {
      window.renderTeacherWorkSummary(roomData.workSummary);
    }
  } else {
    window.renderTeacherWorkSummary(
      window.teacherOverviewSummary
    );
  }

  window.updateTeacherOverviewTitle();
};

let overviewNonce = null;
let overviewTimeout = null;

// ขอข้อมูลภาพรวมจาก Google Sheets
function requestTeacherOverview() {
  const token = sessionStorage.getItem("teacherToken");

  if (!token) return;

  if (overviewNonce) return;

  overviewNonce =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);

  postField("username").value = "";
  postField("password").value = "";
  postField("action").value = "teacher_get_overview";
  postField("token").value = token;
  postField("nonce").value = overviewNonce;

  clearTimeout(overviewTimeout);

  overviewTimeout = setTimeout(function() {
    overviewNonce = null;
    console.error("หมดเวลารอข้อมูลภาพรวมจาก Google Sheets");
  }, 25000);

  try {
    postForm.submit();
  } catch (error) {
    clearTimeout(overviewTimeout);
    overviewNonce = null;
    console.error("ไม่สามารถเรียกข้อมูลภาพรวมได้", error);
  }
}

// รับข้อมูลภาพรวมจาก Apps Script
window.addEventListener("message", function(event) {
  const data = event.data;

  if (!data || data.type !== "TEACHER_OVERVIEW_RESULT") return;
  if (!overviewNonce || data.nonce !== overviewNonce) return;

  clearTimeout(overviewTimeout);
  overviewNonce = null;

  if (!data.success) {
    console.error("Teacher overview:", data.message);
    const grid = document.getElementById("teacher-room-grid");
    if (grid) grid.textContent = data.message || "โหลดรายการห้องไม่สำเร็จ";
    return;
  }

  window.teacherSubjectLabels = data.subjectLabels || {};
  window.renderTeacherRoomButtons(data.rooms || []);

  // เก็บข้อมูลห้องเรียนและสรุปงาน
  window.teacherRoomData = data.rooms || [];
  window.teacherOverviewSummary = data.workSummary || {};

  // แสดงสถิติตามหน้าปัจจุบัน
  window.renderCurrentTeacherSummary();

  console.log("ข้อมูลห้องเรียนทั้งหมด:", window.teacherRoomData);

  // แสดงจำนวนนักเรียนทั้งหมด
  const totalElement = document.getElementById(
    "teacher-total-students"
  );

  if (totalElement) {
    totalElement.textContent = Number(data.totalStudents || 0)
      .toLocaleString("th-TH");
  }

  // แสดงจำนวนนักเรียนแยกตามห้อง
  (data.rooms || []).forEach(function(room) {
    const button = document.querySelector(
      '.teacher-room-button[data-subject="' +
      room.subject +
      '"][data-room="' +
      room.room +
      '"]'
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

      if (title) {
        title.insertAdjacentElement("afterend", count);
      }
    }

    count.textContent =
      Number(room.students || 0).toLocaleString("th-TH") +
      " คน";
  });

  // หากกำลังเปิดห้องอยู่ ให้อัปเดตรายละเอียดห้องด้วย
  if (window.teacherSelectedRoom) {
    window.refreshTeacherRoomDetail();
  }
});

// เมื่อครูเข้าสู่ระบบ ให้ดึงข้อมูลเพียงครั้งเดียว
window.addEventListener("teacherLoginSuccess", function() {
  requestTeacherOverview();
});

// ปุ่มรีเฟรชข้อมูลด้วยตนเอง
const overviewRefreshButton = document.getElementById("teacher-overview-refresh");

if (overviewRefreshButton) {
  overviewRefreshButton.addEventListener("click", function() {
    if (overviewNonce) return;

    overviewRefreshButton.disabled = true;
    overviewRefreshButton.textContent = "กำลังโหลด...";

    requestTeacherOverview();

    const checkRefresh = setInterval(function() {
      if (!overviewNonce) {
        clearInterval(checkRefresh);
        overviewRefreshButton.disabled = false;
        overviewRefreshButton.textContent = "↻ รีเฟรชข้อมูล";
      }
    }, 300);
  });
}

console.log("ระบบเข้าสู่ระบบครูพร้อมทำงาน");


// ==========================================
// อัปเดตรายละเอียดห้องหลังรีเฟรช
// ==========================================

window.refreshTeacherRoomDetail = function() {
  const selected = window.teacherSelectedRoom;
  if (!selected) return;

  const rooms = window.teacherRoomData || [];

  const selectedRoom = rooms.find(function(item) {
    return String(item.subject || "").trim() ===
        String(selected.subject || "").trim() &&
      String(item.room || "").trim() ===
        String(selected.room || "").trim();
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

 
} // ปิด function initTeacherLogin

// เริ่มต้นระบบเข้าสู่ระบบครูหลังจาก HTML โหลดเสร็จ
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
    // แสดงฉากหลังของหน้าต่างเข้าสู่ระบบ
    const backdrop = document.getElementById("teacher-login-backdrop");
    if (backdrop) {
      backdrop.classList.remove("hidden");
    }
  });
  console.log("เชื่อมปุ่มเปิดหน้าต่างเข้าสู่ระบบครูแล้ว");
} else {
    console.error("ไม่พบปุ่มหรือหน้าต่างเข้าสู่ระบบครู", {
      openButton: !!openButton,
      modal: !!modal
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
  // แสดงหน้าหลักครูหลังเข้าสู่ระบบ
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
    if (studentMain) {
      studentMain.classList.add("hidden");
    }
    window.scrollTo(0, 0);
  });

 
 // ตรวจจับการคลิกปุ่มเลือกห้อง
document.addEventListener("click", function (event) {
  

  const button = event.target.closest
    ? event.target.closest(".teacher-room-button")
    : null;

  

  // ถ้าไม่ใช่ปุ่มเลือกห้อง ให้ข้าม
  if (button) {
    const subject = button.dataset.subject;
    const room = button.dataset.room;

    window.teacherSelectedRoom = {
      subject: subject,
      room: room
    };
     
      const rooms = window.teacherRoomData || [];

     const selectedRoom = rooms.find(function (item) {
  return String(item.subject || "").trim() ===
      String(subject || "").trim() &&
    String(item.room || "").trim() ===
      String(room || "").trim();
});

     console.log("ตรวจสอบการเลือกห้อง:", {
  buttonSubject: subject,
  buttonRoom: room,
  availableRooms: rooms.map(function (item) {
    return {
      subject: item.subject,
      room: item.room
    };
  }),
  selectedRoom: selectedRoom
});

      const detail = document.getElementById("teacher-room-detail");
      const selectionSection = document.getElementById(
  "teacher-room-selection"
);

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
     // เปลี่ยนการ์ดสรุปเป็นข้อมูลเฉพาะห้องที่เลือก
window.renderCurrentTeacherSummary();

      if (subjectLabel) {
        subjectLabel.textContent =
          window.teacherSubjectLabel(subject);
      }

      if (roomTitle) {
        roomTitle.textContent = "ห้อง " + room;
      }

      if (roomTotal) {
        roomTotal.textContent = "นักเรียน " + students.length + " คน";
      }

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

      if (emptyMessage) {
        emptyMessage.classList.toggle("hidden", students.length > 0);
      }

      if (selectionSection) {
        selectionSection.classList.add("hidden");
      }

     detail.classList.remove("hidden");

// เลื่อนหน้าจอไปยังรายละเอียดห้องที่เลือก
detail.scrollIntoView({
  behavior: "smooth",
  block: "start"
});

return;
    }

    // ปุ่มกลับ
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
// เมนูจัดการงานและคะแนน
// =====================================================

(function () {

  function showTeacherView(view, shouldScroll = true) {
    const menu = document.getElementById("teacher-management-menu");
    const jobs = document.getElementById("teacher-jobs-view");
    const scores = document.getElementById("teacher-scores-view");

    if (!menu || !jobs || !scores) return;

    document.getElementById("teacher-messages-view")
      ?.classList.toggle("hidden", view !== "messages");

    // ปุ่มลบห้องแสดงเฉพาะหน้าเลือกประเภทข้อมูล
    const detail = document.getElementById("teacher-room-detail");
    if (detail) detail.dataset.view = view;

    menu.classList.toggle("hidden", view !== "menu");
    jobs.classList.toggle("hidden", view !== "jobs");
    scores.classList.toggle("hidden", view !== "scores");

    if (shouldScroll) {
  window.scrollTo(0, 0);
}
  }

  document.addEventListener("click", function (event) {

    const target = event.target;

    if (!target.closest) return;

    // เปิดหน้าจัดการงาน
    if (target.closest("#teacher-open-jobs")) {
      showTeacherView("jobs");
    }

    // เปิดหน้าจัดการคะแนน
    if (target.closest("#teacher-open-scores")) {
      showTeacherView("scores");
    }

    if (target.closest("#teacher-open-messages")) {
      showTeacherView("messages");
    }

    // กลับไปเมนูหลัก
    if (
      target.closest("#teacher-messages-back") ||
      target.closest("#teacher-jobs-back") ||
      target.closest("#teacher-scores-back")
    ) {
      showTeacherView("menu");
    }

    // กลับไปเลือกห้อง
    if (target.closest("#teacher-room-back")) {
      showTeacherView("menu");
    }

  });

})();


// =====================================================
// TEACHER DASHBOARD - WORK & SCORE MANAGEMENT
// =====================================================

(function () {
  const APP_URL =
    typeof WEB_APP_URL !== "undefined"
      ? WEB_APP_URL
      : typeof API_URL !== "undefined"
        ? API_URL
        : "";

  const fields = [
    "action",
    "nonce",
    "token",
    "subject",
    "room",
    "studentId",
    "column",
    "status",
    "title",
    "score",
    "newTitle",
    "payload"
  ];

  let lastWork = null;

  function makeNonce() {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function sendTeacherAction(action, values) {
    return new Promise(function (resolve, reject) {
      if (!APP_URL) {
        reject(new Error("ไม่พบ URL ของ Google Apps Script"));
        return;
      }

      const nonce = makeNonce();
      let completed = false;
      let requestFrame = null;

      function finish(error, data) {
        if (completed) return;
        completed = true;
        clearTimeout(timeout);
        window.removeEventListener("message", listener);
        const frame = requestFrame;
        if (frame) setTimeout(function () { frame.remove(); }, 1000);

        if (error) reject(error);
        else resolve(data);
      }

      function listener(event) {
        const data = event.data;

        if (
          !data ||
          data.type !== "TEACHER_ACTION_RESULT" ||
          data.nonce !== nonce
        ) return;

        if (data.action !== action) return;

        if (!data.success) {
          finish(new Error(data.message || "ดำเนินการไม่สำเร็จ"));
          return;
        }

        finish(null, data);
      }

      const timeout = setTimeout(function () {
        finish(new Error("หมดเวลารอข้อมูลจาก Google Sheets"));
      }, 25000);

      window.addEventListener("message", listener);

      // สร้าง iframe และฟอร์มแยกทุกคำขอ เพื่อไม่ให้คำขอที่ส่งติดกันทับกัน
      requestFrame = document.createElement("iframe");
      requestFrame.name = "teacher-data-" + nonce;
      requestFrame.style.display = "none";
      document.body.appendChild(requestFrame);

      const requestForm = document.createElement("form");
      requestForm.method = "POST";
      requestForm.action = APP_URL;
      requestForm.target = requestFrame.name;
      requestForm.style.display = "none";

      const payload = Object.assign({}, values, {
        action: action,
        nonce: nonce,
        token: sessionStorage.getItem("teacherToken") || ""
      });

      fields.forEach(function (name) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = payload[name] == null ? "" : payload[name];
        requestForm.appendChild(input);
      });

      document.body.appendChild(requestForm);

      try {
        requestForm.submit();
      } catch (error) {
        finish(new Error("ไม่สามารถส่งข้อมูลไป Google Sheets ได้"));
      } finally {
        requestForm.remove();
      }
    });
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

  async function loadTeacherWork(selectedColumn) {
    try {
      const room = selectedRoom();

      const data = await sendTeacherAction(
        "teacher_get_room_work",
        room
      );

      const head = document.getElementById("teacher-jobs-head");
      const body = document.getElementById("teacher-jobs-body");
      const cards = document.getElementById("teacher-work-cards");
      const selectedTitle = document.getElementById(
        "teacher-selected-work-title"
      );

      if (!head || !body || !cards) {
        throw new Error("ไม่พบส่วนแสดงรายการงานใน HTML");
      }

      const assignments = data.assignments || [];
      const students = data.students || [];
      lastWork = { room: room, assignments: assignments, students: students };

      // เลือกงานที่ต้องการแสดง
      if (selectedColumn !== undefined && selectedColumn !== null) {
        selectedTeacherWorkColumn = Number(selectedColumn);
      }

      let selectedAssignment = assignments.find(function (item) {
        return Number(item.column) === Number(selectedTeacherWorkColumn);
      });

      // ถ้ายังไม่เคยเลือกงาน ให้เลือกงานแรก
      if (!selectedAssignment && assignments.length > 0) {
        selectedAssignment = assignments[0];
        selectedTeacherWorkColumn = Number(selectedAssignment.column);
      }

      // ==========================================
      // แสดงการ์ดงานทั้งหมด
      // ==========================================

      cards.replaceChildren();

      assignments.forEach(function (assignment) {
        const card = document.createElement("button");

        card.type = "button";
        card.className =
          "teacher-work-card min-w-[180px] max-w-[260px] flex-1 rounded-xl border p-4 text-left shadow-sm transition";

        card.dataset.column = assignment.column;

        const isSelected =
          Number(assignment.column) === Number(selectedTeacherWorkColumn);

        if (isSelected) {
          card.classList.add(
            "border-purple-500",
            "bg-purple-50",
            "ring-2",
            "ring-purple-200"
          );
        } else {
          card.classList.add(
            "border-gray-200",
            "bg-white",
            "hover:border-purple-300",
            "hover:bg-purple-50"
          );
        }

        const label = document.createElement("span");
        label.className = "block text-xs font-medium text-purple-600";
        label.textContent = isSelected ? "กำลังเลือกงานนี้" : "เลือกดูงาน";

        const title = document.createElement("span");
        title.className =
          "mt-2 block break-words text-base font-bold text-gray-800";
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

        cards.appendChild(card);
      });

      // ==========================================
      // กรณียังไม่มีงาน
      // ==========================================

      refreshWorkCards();
      setupWorkTools(room, selectedAssignment, body);

      const deleteJob = document.getElementById("teacher-delete-job");
      if (deleteJob) {
        deleteJob.classList.toggle("hidden", !selectedAssignment);
        deleteJob.onclick = selectedAssignment ? async function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          const done = await deleteTeacherColumn("teacher_delete_work", room, selectedAssignment, "งาน", deleteJob);
          if (done) {
            selectedTeacherWorkColumn = null;
            await loadTeacherWork();
          }
        } : null;
      }

      if (!selectedAssignment) {
        selectedTeacherWorkColumn = null;

        if (selectedTitle) {
          selectedTitle.textContent = "ยังไม่มีงาน";
        }

        head.replaceChildren();
        body.replaceChildren();

        const tr = document.createElement("tr");
        const td = makeCell("ยังไม่มีงาน กรุณากดปุ่ม + เพิ่มงาน");
        td.colSpan = 5;
        tr.appendChild(td);
        body.appendChild(tr);

        return;
      }

      // ==========================================
      // แสดงชื่องานที่เลือก
      // ==========================================

      if (selectedTitle) {
        selectedTitle.textContent = selectedAssignment.title;
      }

      // ==========================================
      // สร้างหัวตารางเฉพาะงานที่เลือก
      // ==========================================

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
        if (wrapper) {
          wrapper.classList.add("teacher-jobs-scroll");
        }
      }

      // จัดรูปแบบหัวตาราง 4 คอลัมน์แรก
      const headerRow = head.querySelector("tr");

      if (headerRow) {
        const headerCells = headerRow.querySelectorAll("th, td");

        headerCells.forEach(function (cell, index) {
          if (index < 4) {
            cell.classList.add("teacher-sticky-col");
            cell.classList.add("teacher-sticky-header");
            cell.classList.add("teacher-sticky-" + index);
          } else {
            cell.classList.add("teacher-work-header");
          }
        });
      }

      // ==========================================
      // สถานะการส่งงาน
      // ==========================================

      const statusLabels = {
        missing: "ยังไม่ส่ง",
        submitted: "ส่งแล้ว",
        late: "ส่งช้า",
        absent: "ไม่มาโรงเรียน",
        no_permission: "ไม่มีสิทธิ์ส่ง"
      };

      // ==========================================
      // กำหนดสีสถานะงาน
      // ==========================================

      function applyTeacherWorkStatusColor(select, status) {
        const statusColors = {
          missing: {
            background: "#ffffff",
            color: "#374151"
          },
          submitted: {
            background: "#93c47d",
            color: "#1f2937"
          },
          late: {
            background: "#ffe599",
            color: "#78350f"
          },
          absent: {
            background: "#e06666",
            color: "#ffffff"
          },
          no_permission: {
            background: "#000000",
            color: "#ffffff"
          }
        };

        const style = statusColors[status] || statusColors.missing;

        select.style.backgroundColor = style.background;
        select.style.color = style.color;
        select.style.borderColor = style.background;
      }
     
      // ==========================================
      // ตั้งสถานะทั้งห้องจากหัวตาราง
      // ==========================================

      const workHeader = headerRow && headerRow.children[4];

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

      // ==========================================
      // แสดงรายชื่อนักเรียน
      // ==========================================

      students.forEach(function (student, index) {
        const tr = document.createElement("tr");
        tr.dataset.search = [index + 1, student.number, student.id, student.name]
          .join(" ").toLowerCase();

        const studentValues = [
          index + 1,
          student.id,
          student.name,
          studentNumber(student)
        ];

        studentValues.forEach(function (value, columnIndex) {
          const td = makeCell(value);

          td.classList.add("teacher-sticky-col");
          td.classList.add("teacher-sticky-" + columnIndex);

          tr.appendChild(td);
        });

        // แสดงเฉพาะสถานะของงานที่เลือก
        const td = makeCell("");
        td.classList.add("teacher-work-cell");

        const select = document.createElement("select");
        select.className = "teacher-work-status";

        select.dataset.studentId = student.id;
        select.dataset.column = selectedAssignment.column;

        let current =
          (student.statuses || [])[
            selectedAssignment.column - 5
          ] || "missing";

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
                status: newValue
              });
              current = newValue;
              (student.statuses || (student.statuses = []))[selectedAssignment.column - 5] = newValue;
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
        tr.appendChild(td);

        body.appendChild(tr);
      });

      applyJobFilter();

      // ==========================================
      // กรณีไม่มีนักเรียน
      // ==========================================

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
    const title = prompt("กรอกชื่อหัวข้องานใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกชื่อหัวข้องาน");
      return;
    }

    try {
      const room = selectedRoom();

      const result = await sendTeacherAction(
        "teacher_add_work",
        {
          ...room,
          title: title.trim()
        }
      );

      alert(result.message || "เพิ่มงานเรียบร้อย");

      // โหลดงานใหม่และเลือกงานล่าสุดที่เพิ่ม
      await loadTeacherWork();

    } catch (error) {
      showError(error);
    }
  }


  // ===================================================
  // LOAD SCORE DATA
  // ===================================================

  async function loadTeacherScores() {
    try {
      const room = selectedRoom();

      const data = await sendTeacherAction(
        "teacher_get_room_scores",
        room
      );

      const head = document.getElementById("teacher-scores-head");
      const body = document.getElementById("teacher-scores-body");

      if (!head || !body) {
        throw new Error("ไม่พบตารางจัดการคะแนนใน HTML");
      }

      const columns = data.columns || [];
      const students = data.students || [];

      const titles = ["ลำดับ", "รหัสนักเรียน", "ชื่อ-นามสกุล", "เลขที่"]
        .concat(columns.map(function (item) {
          return item.title;
        }));

      makeHeaderRow(head, titles);
      columns.forEach(function (column, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "teacher-delete-button";
        button.textContent = "ลบ";
        button.setAttribute("aria-label", "ลบคะแนน " + column.title);
        button.addEventListener("click", async function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          if (await deleteTeacherColumn("teacher_delete_score", room, column, "คะแนน", button)) {
            await loadTeacherScores();
          }
        });
        const headCell = head.querySelector("tr").children[index + 4];
        const actions = document.createElement("div");
        actions.className = "teacher-head-actions";

        const renameButton = document.createElement("button");
        renameButton.type = "button";
        renameButton.className = "teacher-rename-button";
        renameButton.textContent = "แก้ชื่อ";
        renameButton.setAttribute("aria-label", "เปลี่ยนชื่อ " + column.title);
        renameButton.addEventListener("click", async function () {
          if (body.querySelector(".teacher-saving")) return alert("กำลังบันทึกอยู่ กรุณารอสักครู่");
          const name = prompt("ชื่อหัวข้อคะแนนใหม่", column.title);
          if (name === null || !name.trim() || name.trim() === column.title) return;
          try {
            await sendTeacherAction("teacher_rename_score", {
              ...room, column: column.column, title: column.title, newTitle: name.trim()
            });
            await loadTeacherScores();
          } catch (error) { showError(error); }
        });

        actions.appendChild(renameButton);
        actions.appendChild(button);
        headCell.appendChild(actions);
      });

      const table = head.closest("table");
      table?.classList.add("teacher-scores-table", "teacher-jobs-table");
      table?.parentElement?.classList.add("teacher-jobs-scroll");
      body.replaceChildren();

      students.forEach(function (student, index) {
        const tr = document.createElement("tr");

        tr.appendChild(makeCell(index + 1));
        tr.appendChild(makeCell(student.id));
        tr.appendChild(makeCell(student.name));
        tr.appendChild(makeCell(studentNumber(student)));

        columns.forEach(function (column) {
          const td = makeCell("");
          const input = document.createElement("input");

          input.type = "number";
          input.step = "any";
          input.className =
            "w-24 rounded-lg border border-gray-300 p-2 text-sm";

          let original = (student.scores || {})[column.column];
          input.value = original == null ? "" : original;

          let queue = Promise.resolve();
          input.addEventListener("change", function () {
            const value = input.value;
            input.classList.add("teacher-saving");

            queue = queue.then(async function () {
              try {
                await sendTeacherAction("teacher_update_score", {
                  ...room,
                  studentId: student.id,
                  column: column.column,
                  score: value
                });
                original = value;
              } catch (error) {
                showError(error);
                input.value = original == null ? "" : original;
              } finally {
                input.classList.remove("teacher-saving");
              }
            });
          });

          td.appendChild(input);
          tr.appendChild(td);
        });

        body.appendChild(tr);
      });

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
    const title = prompt("กรอกชื่อหัวข้อคะแนนใหม่");
    if (title === null) return;

    if (!title.trim()) {
      alert("กรุณากรอกหัวข้อคะแนน");
      return;
    }

    try {
      const room = selectedRoom();

      const result = await sendTeacherAction(
        "teacher_add_score",
        {
          ...room,
          title: title.trim()
        }
      );

      alert(result.message || "เพิ่มหัวข้อคะแนนเรียบร้อย");
      await loadTeacherScores();

    } catch (error) {
      showError(error);
    }
  }


  // ===================================================
  // WORK CARDS: PENDING COUNT / DUE DATE / RENAME / MOVE / LINE SUMMARY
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

  function setupWorkTools(room, assignment, body) {
    const tools = document.getElementById("teacher-work-tools");
    if (!tools) return;
    tools.classList.toggle("hidden", !assignment);
    if (!assignment) return;

    const dueInput = document.getElementById("teacher-work-due");
    const rename = document.getElementById("teacher-rename-job");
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
            ...room, column: assignment.column, title: assignment.title, newTitle: value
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
            ...room, column: assignment.column, title: assignment.title, newTitle: ""
          });
          assignment.dueDate = "";
          if (dueInput) dueInput.value = "";
          clearDue.disabled = true;
          refreshWorkCards();
        } catch (error) { showError(error); }
      };
    }

    if (rename) {
      rename.onclick = async function () {
        if (busy()) return;
        const name = prompt("ชื่อหัวข้องานใหม่", assignment.title);
        if (name === null || !name.trim() || name.trim() === assignment.title) return;
        try {
          await sendTeacherAction("teacher_rename_work", {
            ...room, column: assignment.column, title: assignment.title, newTitle: name.trim()
          });
          await loadTeacherWork(assignment.column);
        } catch (error) { showError(error); }
      };
    }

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
        copy.textContent = ok ? "คัดลอกแล้ว ✓" : "คัดลอกไม่ได้";
        setTimeout(function () { copy.textContent = old; }, 1800);
      };
    }

    if (share) {
      share.onclick = function () {
        window.open("https://line.me/R/share?text=" + encodeURIComponent(buildLineSummary()), "_blank", "noopener");
      };
    }
  }

  // สรุปงานค้างของห้องที่เปิดอยู่ (ใช้เลขที่ ไม่ใส่ชื่อ)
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
    if (!any) lines.push("ไม่มีงานค้างส่ง 🎉");
    return lines.join("\n");
  }

  // CREATE ROOM FROM TEMPLATE (admin only)
  (function setupCreateRoom() {
    // ปุ่มอาจถูกสร้างทีหลัง จึงค้นหาตอนใช้งานและใช้ event delegation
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

    // ปุ่มห้องถูกวาดใหม่ทุกครั้งที่โหลดภาพรวม จึงตามดูการเปลี่ยนแปลงของตารางปุ่ม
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

    function parseStudents(text) {
      const rows = [];
      text.split(/\r?\n/).forEach(function (line) {
        if (!line.trim()) return;
        const cols = (line.indexOf("\t") !== -1 ? line.split("\t") : line.split(",")).map(function (c) { return c.trim(); });
        rows.push(cols);
      });
      return rows;
    }

    // ลบห้อง: ยืนยัน 2 ครั้ง แล้วลบทั้งแถวตั้งค่าและชีตของห้อง
    document.addEventListener("click", async function (event) {
      const btn = event.target.closest && event.target.closest("#teacher-delete-room");
      if (!btn || btn.disabled) return;

      let room;
      try { room = selectedRoom(); } catch (error) { return showError(error); }
      const subj = window.teacherSubjectLabel ? window.teacherSubjectLabel(room.subject) : room.subject;
      const name = subj + " ห้อง " + room.room;

      if (!confirm("ต้องการลบ " + name + " ใช่ไหม\nชีตงานและชีตคะแนนของห้องนี้จะถูกลบออกจากไฟล์")) return;
      if (!confirm("ยืนยันอีกครั้ง: ลบ " + name + " ถาวร\nกู้คืนได้ผ่านประวัติเวอร์ชันของ Google Sheets เท่านั้น")) return;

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
      if (!confirm("สร้างห้องใหม่และชีตทั้ง 2 ใบ ใช่ไหม")) return;

      const subject = document.getElementById("new-room-subject").value.trim();
      submit.disabled = true;
      msg.textContent = "กำลังสร้างห้อง...";
      try {
        const result = await sendTeacherAction("teacher_create_room", {
          payload: JSON.stringify({
            subject: subject,
            subjectLabel: document.getElementById("new-room-subject-label").value.trim(),
            room: document.getElementById("new-room-room").value.trim(),
            roomLabel: document.getElementById("new-room-room-label").value.trim(),
            students: students
          })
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
          payload: JSON.stringify({ titles: titles, targets: targets })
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

  // TEACHER ANALYTICS (ภาพรวมสถานะงาน: ปรับตามห้องที่เลือก / รวมทุกห้อง)
  const analytics = { data: null, loadedAt: 0, loading: false, subject: null };

  // เรียงเลขห้องจากน้อยไปมากเสมอ (เลขล้วนเทียบเป็นตัวเลข ไม่เช่นนั้นเทียบแบบธรรมชาติ)
  function byRoomNo(a, b) {
    const x = parseFloat(a.room), y = parseFloat(b.room);
    if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
    return String(a.room).localeCompare(String(b.room), "th", { numeric: true });
  }

  function sortRoomsAsc(rooms) {
    const order = [];
    rooms.forEach(function (r) { if (order.indexOf(r.subject) === -1) order.push(r.subject); });
    return rooms.slice().sort(function (a, b) {
      return order.indexOf(a.subject) - order.indexOf(b.subject) || byRoomNo(a, b);
    });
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
    return Number(n).toFixed(2).replace(/\.?0+$/, "");
  }

  function pct(part, whole) {
    return whole > 0 ? Math.round((part * 1000) / whole) / 10 : 0;
  }

  function loadAnalytics(force) {
    if (analytics.loading) return;
    if (!force && analytics.data && Date.now() - analytics.loadedAt < 60000) { renderAnalytics(); return; }
    if (!sessionStorage.getItem("teacherToken")) return;

    analytics.loading = true;
    const box = document.getElementById("teacher-analytics");
    if (box && !analytics.data) box.textContent = "กำลังโหลดสถิติเชิงลึก...";

    sendTeacherAction("teacher_get_analytics", {})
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

  function makeTable(headers, rows, className, leftCols) {
    leftCols = leftCols || [0];
    const wrap = el("div", "analytics-table-wrap");
    const table = el("table", "analytics-table " + (className || ""));
    const thead = el("thead");
    const hr = el("tr");
    headers.forEach(function (t, i) { hr.appendChild(el("th", leftCols.indexOf(i) !== -1 ? "is-left" : "", t)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = el("tbody");
    rows.forEach(function (cells) {
      const tr = el("tr");
      cells.forEach(function (c, i) {
        const cls = leftCols.indexOf(i) !== -1 ? "is-left" : "";
        if (c instanceof Node) { const td = el("td", cls); td.appendChild(c); tr.appendChild(td); }
        else tr.appendChild(el("td", cls, String(c)));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function section(title, note, open) {
    const d = el("details", "analytics-block");
    if (open) d.open = true;
    const sm = el("summary");
    sm.appendChild(el("strong", "", title));
    if (note) sm.appendChild(el("span", "analytics-note", note));
    d.appendChild(sm);
    return d;
  }

  function passMarks() {
    try { return JSON.parse(localStorage.getItem("teacherPassMarks") || "{}") || {}; } catch (e) { return {}; }
  }
  function savePassMark(title, value) {
    try {
      const m = passMarks();
      if (value === "" || isNaN(Number(value))) delete m[title]; else m[title] = Number(value);
      localStorage.setItem("teacherPassMarks", JSON.stringify(m));
    } catch (e) {}
  }

  function renderSubjectCards(box, rooms) {
    if (!rooms.length) { box.appendChild(el("p", "analytics-empty", "ยังไม่มีข้อมูลสถิติ")); return; }

    box.appendChild(el("h3", "analytics-heading", "สถิติเชิงลึก : เลือกวิชา"));
    const grid = el("div", "subject-card-grid");
    const order = [];
    rooms.forEach(function (r) { if (order.indexOf(r.subject) === -1) order.push(r.subject); });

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

      const card = el("button", "subject-card");
      card.type = "button";
      card.appendChild(el("span", "subject-card-title", list[0].subjectLabel));
      card.appendChild(el("span", "subject-card-sub", list.length + " ห้อง • นักเรียน " + students + " คน"));
      card.appendChild(el("span", "subject-card-rate", pct(done, done + miss) + "%"));
      card.appendChild(el("span", "subject-card-rate-label", "อัตราการส่งงานรวม"));
      const stats = el("span", "subject-card-stats");
      [["ค้างอยู่", miss + " รายการ"], ["เสี่ยง", risk + " คน"], ["ไม่เคยเข้าดู", never + " คน"]].forEach(function (x) {
        const cell = el("span", "subject-card-stat");
        cell.appendChild(el("strong", "", x[1]));
        cell.appendChild(el("small", "", x[0]));
        stats.appendChild(cell);
      });
      card.appendChild(stats);
      card.appendChild(el("span", "subject-card-open", "ดูรายละเอียด ›"));
      card.addEventListener("click", function () { analytics.subject = key; renderAnalytics(); box.scrollIntoView({ behavior: "smooth", block: "start" }); });
      grid.appendChild(card);
    });

    box.appendChild(grid);
  }

  // หน้ารายวิชา = ซ่อนภาพรวมทุกห้องและปุ่มเลือกห้อง / หน้าห้อง = ซ่อนปุ่มเลือกห้อง
  function syncTeacherLayout() {
    const inSubject = !window.teacherSelectedRoom && !!analytics.subject;
    document.getElementById("teacher-overview-card")?.classList.toggle("hidden", inSubject);
    document.getElementById("teacher-room-selection")?.classList.toggle("hidden", inSubject || !!window.teacherSelectedRoom);
  }

  function renderAnalytics() {
    const box = document.getElementById("teacher-analytics");
    if (!box) return;
    syncTeacherLayout();
    if (!analytics.data) return;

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
      scope.mode === "subject" ? "สถิติเชิงลึก: " + rooms[0].subjectLabel : "สถิติเชิงลึก: " + roomName(rooms[0])));

    // ---- เปรียบเทียบระหว่างห้อง
    if (scope.mode !== "room" && rooms.length > 1) {
      const rows = rooms.map(function (r) {
        const done = r.summary.submitted, miss = r.summary.missing;
        const risk = r.students.filter(function (s) { return s.pending >= RISK_MIN_PENDING; }).length;
        const never = r.students.filter(function (s) { return s.views === 0; }).length;
        return { r: r, rate: pct(done, done + miss), miss: miss, risk: risk, never: never };
      }).sort(function (a, b) { return byRoomNo(a.r, b.r); });
      const maxMiss = Math.max.apply(null, rows.map(function (x) { return x.miss; }));

      const d = section("เปรียบเทียบระหว่างห้อง", "เรียงตามเลขห้อง • ตัวหนาสีแดง = ค้างมากสุด", true);
      d.appendChild(makeTable(
        ["ห้อง", "นักเรียน", "ส่งแล้ว", "ยังไม่ส่ง (รายการ)", "เสี่ยง (คน)", "ไม่เคยเข้าดู (คน)"],
        rows.map(function (x) {
          const missCell = el("span", x.miss === maxMiss && maxMiss > 0 ? "is-worst" : "", String(x.miss));
          return [rn(x.r), x.r.students.length, x.rate + "%", missCell, x.risk, x.never];
        })
      ));
      box.appendChild(d);
    }

    // ---- นักเรียนเสี่ยง
    const risky = [];
    rooms.forEach(function (r) {
      r.students.forEach(function (s) { if (s.pending >= RISK_MIN_PENDING) risky.push({ r: r, s: s }); });
    });
    risky.sort(function (a, b) { return b.s.pending - a.s.pending || byRoomNo(a.r, b.r) || parseFloat(a.s.no) - parseFloat(b.s.no); });
    {
      const d = section("นักเรียนเสี่ยง (ค้าง " + RISK_MIN_PENDING + " งานขึ้นไป)", risky.length + " คน", risky.length > 0 && risky.length <= 12);
      if (risky.length) {
        d.appendChild(makeTable(
          scope.mode !== "room" ? ["ห้อง", "เลขที่", "ชื่อ", "ค้าง (งาน)", "ส่งช้า"] : ["เลขที่", "ชื่อ", "ค้าง (งาน)", "ส่งช้า"],
          risky.map(function (x) {
            const row = [x.s.no, x.s.name, x.s.pending, x.s.late];
            return scope.mode !== "room" ? [rn(x.r)].concat(row) : row;
          }),
          "is-risk",
          scope.mode !== "room" ? [0, 2] : [1]
        ));
      } else d.appendChild(el("p", "analytics-empty", "ไม่มีนักเรียนที่ค้างถึงเกณฑ์"));
      box.appendChild(d);
    }

    // ---- อัตราการส่งต่องาน
    {
      const map = {};
      rooms.forEach(function (r) {
        r.works.forEach(function (w) {
          const m = map[w.title] || (map[w.title] = { title: w.title, submitted: 0, late: 0, missing: 0, noperm: 0, total: 0 });
          m.submitted += w.submitted; m.late += w.late; m.missing += w.missing; m.noperm += w.noperm; m.total += w.total;
        });
      });
      const list = Object.keys(map).map(function (k) {
        const m = map[k];
        const eligible = m.total - m.noperm;
        m.rate = pct(m.submitted, eligible);
        m.eligible = eligible;
        return m;
      }).sort(function (a, b) { return a.rate - b.rate; });

      const d = section("อัตราการส่งต่องาน", "เรียงจากส่งน้อยสุด", false);
      if (list.length) {
        const wrap = el("div", "work-rate-list");
        list.forEach(function (m) {
          const row = el("div", "work-rate-row");
          row.appendChild(el("span", "work-rate-title", m.title));
          const track = el("span", "work-rate-track");
          const bar = el("span", "work-rate-bar" + (m.rate < 50 ? " is-low" : ""));
          bar.style.width = Math.max(m.rate, 1) + "%";
          track.appendChild(bar);
          row.appendChild(track);
          row.appendChild(el("span", "work-rate-value", m.rate + "% (" + m.submitted + "/" + m.eligible + ")"));
          wrap.appendChild(row);
        });
        d.appendChild(wrap);
      } else d.appendChild(el("p", "analytics-empty", "ยังไม่มีงาน"));
      box.appendChild(d);
    }

    // ---- คะแนนเชิงสถิติ
    {
      const map = {};
      rooms.forEach(function (r) {
        r.scores.forEach(function (sc) {
          const m = map[sc.title] || (map[sc.title] = { title: sc.title, values: [] });
          m.values = m.values.concat(sc.values);
        });
      });
      const titles = Object.keys(map).filter(function (t) { return map[t].values.length; });
      const marks = passMarks();

      const d = section("คะแนนเชิงสถิติ", "เฉลี่ย / สูงสุด / ต่ำสุด / ต่ำกว่าเกณฑ์", false);
      if (titles.length) {
        const wrap = el("div", "analytics-table-wrap");
        const table = el("table", "analytics-table");
        const thead = el("thead");
        const hr = el("tr");
        ["หัวข้อ", "จำนวนคน", "เฉลี่ย", "สูงสุด", "ต่ำสุด", "เกณฑ์ผ่าน (คะแนน)", "ต่ำกว่าเกณฑ์ (คน)"].forEach(function (t, i) { hr.appendChild(el("th", i === 0 ? "is-left" : "", t)); });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");

        titles.forEach(function (t) {
          const v = map[t].values;
          const avg = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
          const tr = el("tr");
          tr.appendChild(el("td", "is-left", t));
          tr.appendChild(el("td", "", v.length));
          tr.appendChild(el("td", "", fmt(avg)));
          tr.appendChild(el("td", "", fmt(Math.max.apply(null, v))));
          tr.appendChild(el("td", "", fmt(Math.min.apply(null, v))));

          const tdIn = el("td");
          const input = el("input", "pass-mark-input");
          input.type = "number";
          input.step = "any";
          input.placeholder = "ใส่เกณฑ์";
          input.setAttribute("aria-label", "เกณฑ์ผ่าน " + t);
          if (marks[t] !== undefined) input.value = marks[t];
          tdIn.appendChild(input);
          tr.appendChild(tdIn);

          const below = el("td", "", "–");
          function update() {
            savePassMark(t, input.value);
            below.textContent = input.value === "" ? "–" : String(v.filter(function (x) { return x < Number(input.value); }).length);
          }
          input.addEventListener("input", update);
          if (marks[t] !== undefined) below.textContent = String(v.filter(function (x) { return x < marks[t]; }).length);
          tr.appendChild(below);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        d.appendChild(wrap);
        d.appendChild(el("p", "analytics-note-block", "เกณฑ์ผ่านที่กรอกจะจำไว้ในเบราว์เซอร์เครื่องนี้ (ไม่ได้บันทึกลงชีต)"));
      } else d.appendChild(el("p", "analytics-empty", "ยังไม่มีคะแนนที่เป็นตัวเลข"));
      box.appendChild(d);
    }

    // ---- นักเรียนที่ไม่เคยเข้ามาตรวจ
    {
      const never = [];
      let total = 0;
      rooms.forEach(function (r) {
        r.students.forEach(function (s) { total++; if (s.views === 0) never.push({ r: r, s: s }); });
      });
      const d = section("นักเรียนที่ไม่เคยเข้ามาตรวจงาน", never.length + " จาก " + total + " คน", false);
      if (never.length) {
        d.appendChild(makeTable(
          scope.mode !== "room" ? ["ห้อง", "เลขที่", "ชื่อ"] : ["เลขที่", "ชื่อ"],
          never.map(function (x) {
            const row = [x.s.no, x.s.name];
            return scope.mode !== "room" ? [rn(x.r)].concat(row) : row;
          }),
          "",
          scope.mode !== "room" ? [0, 2] : [1]
        ));
      } else d.appendChild(el("p", "analytics-empty", "ทุกคนเคยเข้ามาตรวจแล้ว 🎉"));
      d.appendChild(el("p", "analytics-note-block", "นับจากชีต “สถิติการเข้าดู” ทั้งหมดที่บันทึกไว้"));
      box.appendChild(d);
    }
  }

  // โหลด/สลับขอบเขตเมื่อ: ล็อกอิน, รีเฟรช, เข้าห้อง, กลับ
  window.addEventListener("teacherLoginSuccess", function () {
    analytics.data = null;
    analytics.subject = null;
    syncTeacherLayout();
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

      // ครูเปลี่ยนห้องระหว่างรอ ไม่ต้องแสดงข้อมูลเก่า
      if (window.teacherSelectedRoom !== room) return;

      titleInput.value = data.popupTitle || "";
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

        // ป๊อปอัปจะแสดงเมื่อมีหัวข้อ จึงบันทึกหัวข้อไปด้วย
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

    // เลือกการ์ดงาน
    const workCard = target.closest(".teacher-work-card");

    if (workCard) {
      const column = Number(workCard.dataset.column);
      loadTeacherWork(column);
      return;
    }

    // เปิดหน้าจัดการงาน
    if (target.closest("#teacher-open-jobs")) {
      loadTeacherWork();
    }

    // เปิดหน้าจัดการคะแนน
    if (target.closest("#teacher-open-scores")) {
      loadTeacherScores();
    }

    if (target.closest("#teacher-open-messages")) {
      loadTeacherMessages();
    }

    // เพิ่มงาน
    if (target.closest("#teacher-add-job")) {
      addTeacherWork();
    }

    // เพิ่มหัวข้อคะแนน
    if (target.closest("#teacher-add-score")) {
      addTeacherScore();
    }
  });

  console.log("ระบบจัดการงานและคะแนนครูพร้อมทำงาน");
})();

// =====================================================
// ซ่อนการ์ดล็อกอินเมื่อเข้าระบบ และปุ่มออกจากระบบ
// =====================================================
window.addEventListener("teacherLoginSuccess", function () {
  document.querySelector(".teacher-login-card")?.classList.add("hidden");
});

// คืนหน้าเว็บให้เหมือนตอนเข้ามาใหม่ (ไม่ต้องโหลดหน้าซ้ำ)
function resetApp() {
  const byId = (id) => document.getElementById(id);
  const hide = (...ids) => ids.forEach((id) => byId(id)?.classList.add("hidden"));
  const show = (...ids) => ids.forEach((id) => byId(id)?.classList.remove("hidden"));
  const clear = (...ids) => ids.forEach((id) => byId(id)?.replaceChildren());

  // ลบข้อมูลที่จำไว้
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

  // หน้านักเรียน
  byId("search-form")?.reset();
  subjectSelect.dispatchEvent(new Event("change"));
  hide("results", "error-state", "loading", "result-menu-items", "main-menu",
    "stats-submenu", "stats-room-panel", "pending-work-modal", "studentPopup-overlay", "pending-count");
  clear("student-name", "student-nickname", "student-room", "student-code", "student-number",
    "announcements-content", "assignment-grid", "exam-grid", "grade-content",
    "pending-work-list", "progress-text", "studentPopup-title", "studentPopup-value");
  currentStudentHasScorePopup = false;
  currentStudentHasPendingWork = false;
  studentPopupScoreOpen = false;
  setActiveMenu(null);
  byId("stats-room-toggle")?.setAttribute("aria-expanded", "false");

  // หน้าครู
  hide("teacher-dashboard", "teacher-room-detail", "teacher-messages-view", "teacher-delete-job", "teacher-jobs-view", "teacher-scores-view");
  show("teacher-room-selection", "teacher-management-menu", "teacher-login-open");
  clear("teacher-work-cards", "teacher-jobs-head", "teacher-jobs-body",
    "teacher-scores-head", "teacher-scores-body", "teacher-student-list", "teacher-messages-body");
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
}

window.addEventListener("click", function (event) {
  if (event.target.closest?.("#teacher-dashboard-logout, #home-button")) {
    event.preventDefault();
    // ลบเซสชันฝั่งเซิร์ฟเวอร์ด้วย (ไม่รอผลลัพธ์)
    try {
      const token = sessionStorage.getItem("teacherToken");
      if (token && window.__API_URL) {
        fetch(window.__API_URL, {
          method: "POST",
          mode: "no-cors",
          keepalive: true,
          body: new URLSearchParams({ action: "teacher_logout", token: token })
        }).catch(function () {});
      }
    } catch (error) {}
    resetApp();
  }
}, true);

// =====================================================
// เลื่อนช่องในตารางครูด้วยแป้นพิมพ์
// ลูกศรขึ้น/ลง และ Enter = เปลี่ยนนักเรียน (คอลัมน์เดิม)
// ช่องสถานะงาน: Space = ส่งแล้ว, กด 1-5 เลือกสถานะ แล้วเลื่อนลง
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
    next.scrollIntoView({ block: "center", inline: "nearest" });
    if (next.tagName === "INPUT") next.select();
  };

  // ช่องข้อความหลายบรรทัด: เลื่อนช่องเมื่อเคอร์เซอร์อยู่บรรทัดแรก/สุดท้าย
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
    move(1);
  }
});


// ---- ความคืบหน้าส่วนตัว: ส่งช้า + งานค้างที่ใกล้ครบกำหนดที่สุด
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
    .filter(x => x.days !== null && x.days >= 0 && x.days <= 7)
    .sort((x, y) => x.days - y.days);

  const hasAnyDue = assignments.some(a => a.dueDate);
  wrap.classList.toggle('hidden', !hasAnyDue);
  if (!hasAnyDue) return;

  if (!upcoming.length) {
    const empty = document.createElement('p');
    empty.className = 'due-calendar-empty';
    empty.textContent = 'ไม่มีงานที่ถึงกำหนดใน 7 วันข้างหน้า';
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
    row.textContent = (done ? '✓ ' : '• ') + a.name + (done ? ' (ส่งแล้ว)' : '');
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
