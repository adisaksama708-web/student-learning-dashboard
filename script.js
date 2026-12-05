document.addEventListener('gesturestart', (event) => event.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (event) => event.preventDefault(), { passive: false });
document.addEventListener('gestureend', (event) => event.preventDefault(), { passive: false });
document.addEventListener('wheel', (event) => {
  if (event.ctrlKey) event.preventDefault();
}, { passive: false });

if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}

const API_URL = 'https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec';
const responseCache = new Map();
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- สถิติเว็บไซต์ (JSONP) ---
let statsLoading = false;

function loadWebsiteStats() {
  if (statsLoading) return;
  statsLoading = true;

  const statsStatus = document.getElementById('statsStatus');
  const refreshButton = document.getElementById('stats-refresh-btn');
  const statsPanel = document.querySelector('.website-stats');
  const subjectRoomStatsEl = document.getElementById('subject-room-stats');
  const statIds = ['totalViews', 'totalAssignments', 'totalSubmitted', 'totalMissing'];

  const finishLoading = () => {
    statsLoading = false;
    if (refreshButton) refreshButton.disabled = false;
    if (statsPanel) statsPanel.classList.remove('stats-loading');
  };

  const showStatsError = (message) => {
    statIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
    if (subjectRoomStatsEl) subjectRoomStatsEl.innerHTML = '';
    if (statsStatus) {
      statsStatus.textContent = message;
      statsStatus.style.color = '#dc2626';
    }
    finishLoading();
  };

  if (statsStatus) {
    statsStatus.textContent = 'กำลังโหลดข้อมูล...';
    statsStatus.style.color = '#3973c6';
  }
  if (refreshButton) refreshButton.disabled = true;
  if (statsPanel) statsPanel.classList.add('stats-loading');

  if (!WEB_APP_URL || !/\/exec(?:$|[?#])/.test(WEB_APP_URL)) {
    showStatsError('ไม่สามารถโหลดข้อมูลได้: กรุณาใช้ URL ของ Google Apps Script Web App ที่ลงท้ายด้วย /exec ไม่ใช่ลิงก์แก้ไข Google Sheets');
    return;
  }

  window.handleStats = function(data) {
    const hasValidStats =
      data &&
      data.success === true &&
      [data.totalViews, data.totalAssignments, data.totalSubmitted, data.totalMissing].every(
        (value) => value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value))
      );

    if (!hasValidStats) {
      showStatsError('ไม่สามารถโหลดข้อมูลสถิติได้');
      return;
    }

    const totalViewsEl = document.getElementById('totalViews');
    const totalAssignmentsEl = document.getElementById('totalAssignments');
    const totalSubmittedEl = document.getElementById('totalSubmitted');
    const totalMissingEl = document.getElementById('totalMissing');

    if (totalViewsEl) totalViewsEl.textContent = Number(data.totalViews).toLocaleString('th-TH');
    if (totalAssignmentsEl) totalAssignmentsEl.textContent = Number(data.totalAssignments).toLocaleString('th-TH');
    if (totalSubmittedEl) totalSubmittedEl.textContent = Number(data.totalSubmitted).toLocaleString('th-TH');
    if (totalMissingEl) totalMissingEl.textContent = Number(data.totalMissing).toLocaleString('th-TH');

    if (subjectRoomStatsEl) {
      const groups = [
        { label: 'สังคมศึกษา', key: 'สังคม', rooms: ['10', '12'] },
        { label: 'ประวัติศาสตร์', key: 'ประวัติศาสตร์', rooms: ['6', '7', '12'] }
      ];

      subjectRoomStatsEl.innerHTML = groups
        .map((group) => {
          const roomCards = group.rooms
            .map((room) => {
              const item = data.bySubject?.[group.key]?.[room] || {};
              const totalAssignments = Number(item.totalAssignments) || 0;
              const submitted = Number(item.totalSubmitted) || 0;
              const missing = Number(item.totalMissing) || 0;
              const submittedPercent = item.submittedPercent ?? 0;
              const missingPercent = item.missingPercent ?? 0;
              const uniqueStudents = item.uniqueStudents ?? 0;
              const totalNoPermission = item.totalNoPermission ?? 0;
              const submittedWidth = Math.max(0, Math.min(100, Number(submittedPercent) || 0));

              return `
                <div class="room-stat-card">
                  <div class="room-stat-title">${escapeHtml(group.label)} ห้อง ${escapeHtml(room)}</div>
                  <div class="room-stat-values">
                    <span class="room-stat-total">งานทั้งหมด<strong>${totalAssignments.toLocaleString('th-TH')}</strong></span>
                    <span class="room-stat-submitted">ส่งแล้ว<strong>${submitted.toLocaleString('th-TH')}</strong></span>
                    <span class="room-stat-missing">ยังไม่ส่ง<strong>${missing.toLocaleString('th-TH')}</strong></span>
                  </div>
                  <div class="mt-3">
                    <div class="flex justify-between gap-2 text-[10px] font-semibold">
                      <span class="text-[#31845a]">ส่งแล้ว ${escapeHtml(submittedPercent)}%</span>
                      <span class="text-[#c27a20]">ยังไม่ส่ง ${escapeHtml(missingPercent)}%</span>
                    </div>
                    <div class="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-red-500" aria-label="สัดส่วนการส่งงาน">
                      <div class="h-full bg-[#31845a]" style="width:${submittedWidth}%"></div>
                    </div>
                    <div class="mt-2 flex justify-between gap-2 text-[10px] font-semibold text-[#748091]">
                      <span>นักเรียน ${escapeHtml(uniqueStudents)} คน</span>
                      <span class="text-right">ไม่มีสิทธิ์ส่ง ${escapeHtml(totalNoPermission)} งาน</span>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('');

          return `<div class="subject-group-title">${escapeHtml(group.label)}</div>${roomCards}`;
        })
        .join('');
    }

    if (statsStatus) {
      statsStatus.textContent = 'อัปเดตข้อมูลแล้ว';
      statsStatus.style.color = '#8993a1';
    }
    finishLoading();
  };

  const oldScript = document.getElementById('stats-jsonp-script');
  if (oldScript) oldScript.remove();

  const script = document.createElement('script');
  script.id = 'stats-jsonp-script';
  script.src = `${WEB_APP_URL}?action=stats&callback=handleStats&t=${Date.now()}`;
  script.onerror = function() {
    showStatsError('ไม่สามารถโหลดข้อมูลสถิติได้');
  };
  document.body.appendChild(script);
}

loadWebsiteStats();

// --- คิวป๊อปอัปคะแนนและงานค้าง ---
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

const pendingWorkModal = document.getElementById('pending-work-modal');
const pendingWorkList = document.getElementById('pending-work-list');
const pendingWorkTotal = document.getElementById('pending-work-total');
const pendingWorkClose = document.getElementById('pending-work-close');

const menuButton = document.getElementById('menu-button');
const mainMenu = document.getElementById('main-menu');
const subjectSelect = document.getElementById('subject-select');
const roomSelect = document.getElementById('room-select');
const statsRoomPanel = document.getElementById('stats-room-panel');
const statsSubmenu = document.getElementById('stats-submenu');
const statsOverview = document.getElementById('stats-overview');
const statsTitleToggle = document.getElementById('stats-title-toggle');
const statsRoomToggle = document.getElementById('stats-room-toggle');
const subjectRoomStats = document.getElementById('subject-room-stats');
const formCard = document.querySelector('[data-template-id="search-card"]');
const resultSections = ['info-card', 'announcements-section', 'assignment-section', 'summary-section', 'exam-section', 'grade-section'];
const resultMenuItems = document.getElementById('result-menu-items');

const setActiveMenu = (item, group = null) => {
  document
    .querySelectorAll('#main-menu .menu-active, #main-menu .menu-active-group, #stats-room-toggle.menu-active')
    .forEach((el) => el.classList.remove('menu-active', 'menu-active-group'));
  if (item) item.classList.add('menu-active');
  if (group) group.classList.add('menu-active-group');
};

const showHome = () => {
  document.getElementById('results')?.classList.add('hidden');
  document.getElementById('error-state')?.classList.add('hidden');
  document.getElementById('loading')?.classList.add('hidden');
  resultMenuItems?.classList.add('hidden');
  formCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const showResultSection = (section) => {
  resultSections.forEach((id) => {
    const element = document.querySelector(`[data-template-id="${id}"]`) || document.getElementById(id);
    if (element) {
      element.classList.toggle('hidden', section !== 'all' && id !== section);
    }
  });

  const assignmentCards = document.querySelectorAll('#assignment-grid > [data-pending]');
  const noPendingMessage = document.getElementById('no-pending-message');

  if (section === 'all') {
    assignmentCards.forEach((card) => {
      card.classList.remove('hidden');
    });
    if (noPendingMessage) {
      noPendingMessage.classList.add('hidden');
    }
  } else if (section === 'assignment-section') {
    assignmentCards.forEach((card) => {
      card.classList.toggle('hidden', card.dataset.pending !== 'true');
    });
    if (noPendingMessage) {
      noPendingMessage.classList.toggle(
        'hidden',
        ![...assignmentCards].some((card) => card.dataset.pending === 'true')
      );
    }
  }

  mainMenu?.classList.remove('hidden');
};

showPendingWorkPopupIfNeeded = () => {
  if (!currentStudentHasPendingWork || studentPopupPendingWorkShown || (currentStudentHasScorePopup && !studentPopupScoreShown)) {
    return;
  }
  studentPopupPendingWorkShown = true;
  mainMenu?.classList.add('hidden');
  setActiveMenu(null);
  pendingWorkModal?.classList.remove('hidden');
  pendingWorkClose?.focus();
};

const closeStudentPopup = () => {
  if (!studentPopupScoreOpen || studentPopupScoreHandled) return;
  studentPopupOverlay?.classList.add('hidden');
  studentPopupScoreOpen = false;
  studentPopupScoreHandled = true;
  studentPopupScoreShown = true;
  studentPopupAck?.blur();
  showPendingWorkPopupIfNeeded();
};

const closePendingWorkModal = () => {
  pendingWorkModal?.classList.add('hidden');
  studentPopupPendingWorkShown = true;
  pendingWorkClose?.blur();

  const mainContent = document.querySelector('main');
  if (mainContent) mainContent.classList.remove('hidden');

  const results = document.getElementById('results');
  if (results) results.classList.remove('hidden');

  showResultSection('all');
  mainMenu?.classList.remove('hidden');
};

studentPopupAck?.addEventListener('click', closeStudentPopup);
studentPopupOverlay?.addEventListener('click', (event) => {
  if (event.target === studentPopupOverlay) closeStudentPopup();
});

pendingWorkClose?.addEventListener('click', closePendingWorkModal);
pendingWorkModal?.addEventListener('click', (event) => {
  if (event.target === pendingWorkModal) closePendingWorkModal();
});

// --- สไลด์สถิติ ---
const statsSlides = [...document.querySelectorAll('.stats-slide')].slice(0, 4);
const statsDots = [...document.querySelectorAll('.stats-dot')].slice(0, 4);
const statsCarousel = document.querySelector('.stats-grid');
let activeStatsSlide = 0;
let statsAutoTimer = null;
let statsPointerStart = null;
let statsPointerMoved = false;

function showStatsSlide(index) {
  if (!statsSlides.length) return;
  activeStatsSlide = (index + statsSlides.length) % statsSlides.length;
  statsSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeStatsSlide));
  statsDots.forEach((dot, i) => {
    dot.classList.toggle('is-active', i === activeStatsSlide);
    dot.toggleAttribute('aria-current', i === activeStatsSlide);
  });
}

function resetStatsAutoTimer() {
  clearTimeout(statsAutoTimer);
  if (!statsSlides.length) return;
  statsAutoTimer = setTimeout(() => {
    showStatsSlide(activeStatsSlide + 1);
    resetStatsAutoTimer();
  }, 5000);
}

statsDots.forEach((dot, i) =>
  dot.addEventListener('click', () => {
    showStatsSlide(i);
    resetStatsAutoTimer();
  })
);

if (statsCarousel) {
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
}

resetStatsAutoTimer();

// --- เมนูและการกรองข้อมูล ---
const setStatsExpanded = (toggle, panel, expanded) => {
  if (panel) panel.classList.toggle('hidden', !expanded);
  if (toggle) toggle.setAttribute('aria-expanded', String(expanded));
  if (expanded && panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

statsRoomToggle?.addEventListener('click', () => {
  setActiveMenu(statsRoomToggle);
  setStatsExpanded(statsRoomToggle, statsRoomPanel, statsRoomPanel?.classList.contains('hidden'));
});

const filterRoomStats = (filter) => {
  if (!subjectRoomStats) return;
  subjectRoomStats.classList.remove('hidden');
  document
    .querySelectorAll('#subject-room-stats .subject-group-title, #subject-room-stats .room-stat-card')
    .forEach((el) => {
      const matches =
        filter === 'all' ||
        (filter === 'social' && el.textContent.includes('สังคมศึกษา')) ||
        (filter === 'history' && el.textContent.includes('ประวัติศาสตร์'));
      el.classList.toggle('hidden', !matches);
    });
  subjectRoomStats.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

document.querySelectorAll('[data-room-filter]').forEach((button) =>
  button.addEventListener('click', () => filterRoomStats(button.dataset.roomFilter))
);

document.getElementById('home-button')?.addEventListener('click', showHome);

document.getElementById('back-button')?.addEventListener('click', () => {
  const resultsEl = document.getElementById('results');
  if (!resultsEl || resultsEl.classList.contains('hidden')) {
    showHome();
  } else {
    resultsEl.classList.add('hidden');
    formCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

menuButton?.addEventListener('click', (event) => {
  event.stopPropagation();
  mainMenu?.classList.toggle('hidden');
});

document.addEventListener('click', (event) => {
  if (mainMenu && !mainMenu.contains(event.target) && event.target !== menuButton) {
    mainMenu.classList.add('hidden');
  }
});

document.getElementById('self-check-menu-item')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('self-check-menu-item'));
  mainMenu?.classList.add('hidden');
  showHome();
});

document.getElementById('pending-work-menu-item')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('pending-work-menu-item'));
  mainMenu?.classList.add('hidden');
  pendingWorkModal?.classList.remove('hidden');
  pendingWorkClose?.focus();
});

document.getElementById('stats-menu-item')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('stats-menu-item'));
  statsSubmenu?.classList.remove('hidden');
  setStatsExpanded(statsRoomToggle, statsRoomPanel, true);
});

document.getElementById('stats-all-rooms')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('stats-all-rooms'));
  statsSubmenu?.classList.remove('hidden');
  setStatsExpanded(statsRoomToggle, statsRoomPanel, true);
});

document.getElementById('stats-social')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('stats-social'), document.getElementById('stats-all-rooms'));
  filterRoomStats('social');
});

document.getElementById('stats-history')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('stats-history'), document.getElementById('stats-all-rooms'));
  filterRoomStats('history');
});

document.getElementById('stats-all-filter')?.addEventListener('click', () => {
  setActiveMenu(document.getElementById('stats-all-filter'), document.getElementById('stats-all-rooms'));
  filterRoomStats('all');
});

document.querySelectorAll('[data-section]').forEach((button) =>
  button.addEventListener('click', () => {
    setActiveMenu(button);
    statsRoomPanel?.classList.add('hidden');
    statsSubmenu?.classList.add('hidden');
    showResultSection(button.dataset.section);
  })
);

window.addEventListener('popstate', showHome);

subjectSelect?.addEventListener('change', () => {
  if (!roomSelect) return;
  if (subjectSelect.value === 'history') {
    roomSelect.innerHTML = '<option value="6">ม.2/6</option><option value="7">ม.2/7</option><option value="12">ม.2/12</option>';
    roomSelect.value = '6';
  } else {
    roomSelect.innerHTML = '<option value="10">ม.2/10</option><option value="12">ม.2/12</option>';
    roomSelect.value = '10';
  }
});

// --- ค้นหาข้อมูลนักเรียน ---
document.getElementById('search-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const room = document.getElementById('room-select')?.value || '';
  const subject = document.getElementById('subject-select')?.value || '';
  const studentId = document.getElementById('student-id')?.value.trim() || '';
  if (!studentId) return;

  const resultsEl = document.getElementById('results');
  const errorStateEl = document.getElementById('error-state');
  const loadingEl = document.getElementById('loading');

  resultsEl?.classList.add('hidden');
  errorStateEl?.classList.add('hidden');
  loadingEl?.classList.remove('hidden');

  try {
    const cacheKey = `${subject}|${room}|${studentId}`;
    let data = responseCache.get(cacheKey);
    if (!data) {
      const res = await fetch(`${API_URL}?subject=${encodeURIComponent(subject)}&room=${encodeURIComponent(room)}&studentId=${encodeURIComponent(studentId)}`);
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }
      data = await res.json();
      if (data && !data.error && data.found) {
        responseCache.set(cacheKey, data);
      }
    }

    loadingEl?.classList.add('hidden');

    if (!data || data.error || !data.found) {
      errorStateEl?.classList.remove('hidden');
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
      if (studentPopupTitle) studentPopupTitle.textContent = popupTitle;
      if (studentPopupValue) studentPopupValue.textContent = popupValue;
      studentPopupOverlay?.classList.remove('hidden');
      pendingWorkModal?.classList.add('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
      studentPopupAck?.focus();
    } else {
      studentPopupScoreHandled = true;
      studentPopupScoreShown = true;
      studentPopupOverlay?.classList.add('hidden');
    }

    const nameEl = document.getElementById('student-name');
    const nicknameEl = document.getElementById('student-nickname');
    const roomEl = document.getElementById('student-room');
    const codeEl = document.getElementById('student-code');
    const numberEl = document.getElementById('student-number');

    if (nameEl) nameEl.textContent = data.name || '';
    if (nicknameEl) nicknameEl.textContent = data.nickname ? `(${data.nickname})` : '';
    if (roomEl) roomEl.textContent = `ห้อง ม.2/${room}`;
    if (codeEl) codeEl.textContent = `รหัส ${studentId}`;
    if (numberEl) numberEl.textContent = data.number ? `เลขที่ ${data.number}` : '';

    // ประกาศ
    const announcementsSection = document.getElementById('announcements-section');
    const announcementsContent = document.getElementById('announcements-content');
    const announcements = data.announcements || data.announcement || null;

    if (announcementsSection && announcementsContent) {
      if (announcements && String(announcements).trim()) {
        announcementsContent.innerHTML = `<p class="text-gray-700 text-sm leading-relaxed">${escapeHtml(announcements)}</p>`;
      } else {
        announcementsContent.innerHTML = '<p class="text-gray-500 text-sm italic">ไม่มีประกาศ</p>';
      }
      announcementsSection.classList.remove('hidden');
    }

    // รายการงาน
    const grid = document.getElementById('assignment-grid');
    let done = 0;
    let total = 0;
    let pending = 0;
    const assignments = Array.isArray(data.assignments) ? data.assignments : [];
    const pendingStatuses = new Set(['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง']);

    if (grid) {
      grid.innerHTML = '';
      assignments.forEach((a, i) => {
        total++;
        const normalizedStatus = String(a.status || '').trim().toLowerCase();
        const normalizedStatusText = String(a.statusText || '').trim().toLowerCase();
        const isPending =
          pendingStatuses.has(normalizedStatus) ||
          pendingStatuses.has(normalizedStatusText) ||
          ['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง'].some(
            (label) => normalizedStatus.includes(label) || normalizedStatusText.includes(label)
          );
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

        const statusLabel = status === 'no_permission' ? 'ไม่มีสิทธิ์ส่ง' : a.statusText || fallbackStatusLabel;
        const scoreMatch = String(statusLabel).match(/([+-])\s*\d+(?:\.\d+)?\s*คะแนน/);
        const statusText = scoreMatch ? String(statusLabel).replace(scoreMatch[0], '').trim() : statusLabel;
        const scoreText = scoreMatch ? scoreMatch[0] : '';
        const scoreColor = scoreMatch?.[1] === '+' ? 'text-green-600' : scoreMatch?.[1] === '-' ? 'text-red-600' : '';

        const card = document.createElement('div');
        card.className = `card-hover rounded-xl p-4 border-l-4 shadow-md fade-in ${bgColor} ${borderColor}`.trim();
        if (status === 'no_permission') {
          card.style.backgroundColor = statusBackgroundColor;
          card.style.color = statusTextColor;
        }
        card.dataset.pending = String(isPending);
        if (!isPending) card.classList.add('hidden');
        card.style.animationDelay = `${i * 0.05}s`;
        card.style.opacity = '0';
        card.innerHTML = `
          <p class="font-medium text-gray-800 text-sm"${status === 'no_permission' ? ` style="color:${escapeHtml(statusTextColor)}"` : ''}>${escapeHtml(a.name)}</p>
          <span class="assignment-status-bar ${escapeHtml(textColor)}"${status === 'no_permission' ? ` style="color:${escapeHtml(statusTextColor)};background:rgba(255,255,255,.2)"` : ''}>${escapeHtml(statusText)}${scoreText ? ` <span class="${escapeHtml(scoreColor)}">${escapeHtml(scoreText)}</span>` : ''}</span>
        `;
        grid.appendChild(card);
      });

      const pendingCount = document.getElementById('pending-count');
      if (pendingCount) {
        pendingCount.textContent = `งานยังไม่ส่ง ${pending} งาน`;
        pendingCount.classList.remove('hidden');
      }

      const pendingMessage = document.createElement('p');
      pendingMessage.id = 'no-pending-message';
      pendingMessage.className = 'col-span-full text-center text-gray-500 py-6';
      pendingMessage.textContent = 'ไม่มีงานที่ค้างส่ง';
      pendingMessage.classList.toggle('hidden', pending > 0);
      grid.appendChild(pendingMessage);
    }

    // ป๊อปอัปงานค้าง
    if (pendingWorkList && pendingWorkTotal) {
      pendingWorkList.innerHTML = '';
      if (pending > 0) {
        const pendingItems = assignments.filter((a) => {
          const status = String(a.status || '').trim().toLowerCase();
          const statusText = String(a.statusText || '').trim().toLowerCase();
          return (
            pendingStatuses.has(status) ||
            pendingStatuses.has(statusText) ||
            ['missing', 'ไม่ส่ง', 'ยังไม่ส่ง', 'ยังไม่ได้ส่ง'].some(
              (label) => status.includes(label) || statusText.includes(label)
            )
          );
        });
        pendingItems.forEach((assignment) => {
          const item = document.createElement('div');
          const isAbsent = String(assignment.status || '').trim().toLowerCase() === 'absent';
          item.className = isAbsent ? 'pending-dark-card' : '';
          item.innerHTML = `<span class="pending-work-name">${escapeHtml(assignment.name || 'งานที่ยังไม่ส่ง')}</span><span class="pending-work-status">${isAbsent ? 'ไม่มาโรงเรียน' : 'ยังไม่ส่ง'}</span>`;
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
    }

    currentStudentHasPendingWork = pending > 0;
    showPendingWorkPopupIfNeeded();

    // ส่วนงานและสรุปผล
    const assignmentSection = document.getElementById('assignment-section');
    if (assignmentSection) {
      assignmentSection.classList.toggle('hidden', total <= 0);
    }

    const summarySection = document.getElementById('summary-section');
    if (summarySection) {
      if (total > 0) {
        summarySection.classList.remove('hidden');
        const doneCountEl = document.getElementById('done-count');
        const undoneCountEl = document.getElementById('undone-count');
        const progressBarEl = document.getElementById('progress-bar');
        const progressText = document.getElementById('progress-text');
        const pct = Math.round((done / total) * 100);

        if (doneCountEl) doneCountEl.textContent = done;
        if (undoneCountEl) undoneCountEl.textContent = total - done;
        if (progressBarEl) progressBarEl.style.width = `${pct}%`;
        if (progressText) {
          progressText.textContent = `ส่งแล้ว ${done} จาก ${total} งาน (${pct}%)`;
          const latestWorkUpdate = data.latestWorkUpdateAt || data.latestWorkUpdate;
          progressText.appendChild(document.createElement('br'));
          progressText.appendChild(
            document.createTextNode(latestWorkUpdate ? `ครูอัปเดตสถานะงานล่าสุด ${latestWorkUpdate}` : 'ยังไม่มีข้อมูลการอัปเดต')
          );
        }
      } else {
        summarySection.classList.add('hidden');
      }
    }

    // เกรดและคะแนนสอบ
    const examSection = document.getElementById('exam-section');
    const examGrid = document.getElementById('exam-grid');
    const allExams = (data.exams || data.scores || []).filter(
      (item) => item && item.name && item.score !== undefined && item.score !== 'undefined'
    );
    const grades = allExams.filter((item) => /เกรด|grade/i.test(String(item.name)));
    const exams = allExams.filter((item) => !/เกรด|grade/i.test(String(item.name)));

    const gradeSection = document.getElementById('grade-section');
    const gradeContent = document.getElementById('grade-content');
    if (gradeSection && gradeContent) {
      if (grades.length > 0) {
        gradeContent.innerHTML = '';
        grades.forEach((g) => {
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
          gradeCard.innerHTML = `
            <p class="font-medium text-gray-800 text-sm">${escapeHtml(g.name)}</p>
            <p class="text-3xl font-bold text-amber-600 mt-2">${escapeHtml(g.score)}</p>
            ${encouragement ? `<p class="text-amber-700 font-medium mt-2">${escapeHtml(encouragement)}</p>` : ''}
          `;
          gradeContent.appendChild(gradeCard);
        });
        gradeSection.classList.remove('hidden');
      } else {
        gradeContent.innerHTML = '';
        gradeSection.classList.add('hidden');
      }
    }

    if (examSection && examGrid) {
      if (exams.length > 0) {
        examGrid.innerHTML = '';
        exams.forEach((examItem, i) => {
          const eCard = document.createElement('div');
          eCard.className = 'rounded-xl p-4 border-l-4 border-purple-500 bg-purple-50 shadow-sm fade-in';
          eCard.style.animationDelay = `${(i + total) * 0.05}s`;
          eCard.style.opacity = '0';
          const classAverage =
            examItem.classAverage === null || examItem.classAverage === undefined || examItem.classAverage === ''
              ? 'ยังไม่มีข้อมูลค่าเฉลี่ย'
              : `คะแนนเฉลี่ยห้อง ${examItem.classAverage}`;
          eCard.innerHTML = `
            <p class="font-medium text-gray-800 text-sm">${escapeHtml(examItem.name)}</p>
            <p class="text-lg font-bold text-purple-600 mt-2">${escapeHtml(examItem.score)}</p>
            <p class="text-xs text-gray-500 mt-1">${escapeHtml(classAverage)}</p>
          `;
          examGrid.appendChild(eCard);
        });
        examSection.classList.remove('hidden');
      } else {
        examGrid.innerHTML = '';
        examSection.classList.add('hidden');
      }
    }

    const mainContent = document.querySelector('main');
    if (mainContent) mainContent.classList.remove('hidden');
    resultsEl?.classList.remove('hidden');
    resultMenuItems?.classList.remove('hidden');
    if (!currentStudentHasScorePopup && !currentStudentHasPendingWork) {
      showResultSection('all');
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  } catch (err) {
    console.error('Error fetching student data:', err);
    loadingEl?.classList.add('hidden');
    errorStateEl?.classList.remove('hidden');
  }
});
