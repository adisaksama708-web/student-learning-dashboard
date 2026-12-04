 document.addEventListener('gesturestart', (event) => event.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', (event) => event.preventDefault(), { passive: false });
    document.addEventListener('gestureend', (event) => event.preventDefault(), { passive: false });
    document.addEventListener('wheel', (event) => {
      if (event.ctrlKey) event.preventDefault();
    }, { passive: false });

    lucide.createIcons();

    const API_URL = 'https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec';
    const responseCache = new Map();
    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxq9SqfvsixFM403-dxUxnxzHQbOVIUFfxPuR5eHlAxXVxeRNhsJ74lObaPtkr4kHMf/exec";

    let statsLoading = false;
    function loadWebsiteStats() {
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
        return;
      }

      window.handleStats = function(data) {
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
        const groups = [{ label: 'สังคมศึกษา', key: 'สังคม', rooms: ['10', '12'] }, { label: 'ประวัติศาสตร์', key: 'ประวัติศาสตร์', rooms: ['6', '7', '12'] }];
        subjectRoomStats.innerHTML = groups.map(group => `<div class="subject-group-title">${group.label}</div>${group.rooms.map(room => { const item = data.bySubject?.[group.key]?.[room] || {}; const totalAssignments = Number(item.totalAssignments) || 0; const submitted = Number(item.totalSubmitted) || 0; const missing = Number(item.totalMissing) || 0; const submittedPercent = item.submittedPercent ?? 0; const missingPercent = item.missingPercent ?? 0; const uniqueStudents = item.uniqueStudents ?? 0; const totalNoPermission = item.totalNoPermission ?? 0; const submittedWidth = Math.max(0, Math.min(100, Number(submittedPercent) || 0)); const missingWidth = Math.max(0, Math.min(100, Number(missingPercent) || 0)); return `<div class="room-stat-card"><div class="room-stat-title">${group.label} ห้อง ${room}</div><div class="room-stat-values"><span class="room-stat-total">งานทั้งหมด<strong>${totalAssignments.toLocaleString('th-TH')}</strong></span><span class="room-stat-submitted">ส่งแล้ว<strong>${submitted.toLocaleString('th-TH')}</strong></span><span class="room-stat-missing">ยังไม่ส่ง<strong>${missing.toLocaleString('th-TH')}</strong></span></div><div class="mt-3"><div class="flex justify-between gap-2 text-[10px] font-semibold"><span class="text-[#31845a]">ส่งแล้ว ${submittedPercent}%</span><span class="text-[#c27a20]">ยังไม่ส่ง ${missingPercent}%</span></div><div class="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-red-500" aria-label="สัดส่วนการส่งงาน"><div class="h-full bg-[#31845a]" style="width:${submittedWidth}%"></div></div><div class="mt-2 flex justify-between gap-2 text-[10px] font-semibold text-[#748091]"><span>นักเรียน ${uniqueStudents} คน</span><span class="text-right">ไม่มีสิทธิ์ส่ง ${totalNoPermission} งาน</span></div></div></div>`; }).join('')}`).join('');
        statsStatus.textContent = "อัปเดตข้อมูลแล้ว";
        statsStatus.style.color = "#8993a1";
      };

      const oldScript = document.getElementById('stats-jsonp-script');
      if (oldScript) oldScript.remove();
      const script = document.createElement("script");
      script.id = 'stats-jsonp-script';
      script.src = WEB_APP_URL + "?action=stats&callback=handleStats&t=" + Date.now();
      const finishLoading = () => { statsLoading = false; refreshButton.disabled = false; statsPanel.classList.remove('stats-loading'); };
      script.onload = finishLoading;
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
      // จุดส่งต่อไปป๊อปอัปงานเดิม หลังปิดป๊อปอัปคะแนนแล้วเท่านั้น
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
      // Only after closing the notice do students return to the summary with the menu visible.
      showResultSection('summary-section');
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
        const matches = filter === 'all' || (filter === 'social' && el.textContent.includes('สังคมศึกษา')) || (filter === 'history' && el.textContent.includes('ประวัติศาสตร์'));
        el.classList.toggle('hidden', !matches);
      });
      subjectRoomStats.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.querySelectorAll('[data-room-filter]').forEach(button => button.addEventListener('click', () => filterRoomStats(button.dataset.roomFilter)));

    const formCard = document.querySelector('[data-template-id="search-card"]');
    const resultSections = ['info-card', 'announcements-section', 'assignment-section', 'summary-section', 'exam-section', 'grade-section'];
    const resultMenuItems = document.getElementById('result-menu-items');
   
const showHome = () => {
  // ซ่อนผลการค้นหาและข้อความแจ้งเตือน
  document.getElementById('results').classList.add('hidden');
  document.getElementById('error-state').classList.add('hidden');
  document.getElementById('loading').classList.add('hidden');

  // ล้างช่องกรอกรหัสนักเรียน
  document.getElementById('student-id').value = '';

  // ซ่อนเมนูผลการค้นหา
  if (resultMenuItems) {
    resultMenuItems.classList.add('hidden');
  }

  // ซ่อนเมนูหลัก
  const menu = document.getElementById('main-menu');
  if (menu) {
    menu.classList.add('hidden');
  }

  // กลับไปยังหน้ากรอกรหัสนักเรียน
  formCard.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
};

    const showResultSection = (section) => {
      resultSections.forEach(id => {
        const element = document.querySelector(`[data-template-id="${id}"]`) || document.getElementById(id);
        if (element) element.classList.toggle('hidden', section !== 'all' && id !== section);
      });
      const assignmentCards = document.querySelectorAll('#assignment-grid > [data-pending]');
      const noPendingMessage = document.getElementById('no-pending-message');
      if (section === 'all') {
        assignmentCards.forEach(card => card.classList.remove('hidden'));
        if (noPendingMessage) noPendingMessage.classList.add('hidden');
      } else if (section === 'assignment-section') {
        assignmentCards.forEach(card => card.classList.toggle('hidden', card.dataset.pending !== 'true'));
        if (noPendingMessage) noPendingMessage.classList.toggle('hidden', [...assignmentCards].some(card => card.dataset.pending === 'true'));
      }
      mainMenu.classList.remove('hidden');
      menuButton.focus();
    };
    document.getElementById('home-button').addEventListener('click', showHome);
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
    document.getElementById('stats-menu-item').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-menu-item')); statsSubmenu.classList.remove('hidden'); setStatsExpanded(statsRoomToggle, statsRoomPanel, true); });
    document.getElementById('stats-all-rooms').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-all-rooms')); statsSubmenu.classList.remove('hidden'); setStatsExpanded(statsRoomToggle, statsRoomPanel, true); });
    document.getElementById('stats-social').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-social'), document.getElementById('stats-all-rooms')); filterRoomStats('social'); });
    document.getElementById('stats-history').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-history'), document.getElementById('stats-all-rooms')); filterRoomStats('history'); });
    document.getElementById('stats-all-filter').addEventListener('click', () => { setActiveMenu(document.getElementById('stats-all-filter'), document.getElementById('stats-all-rooms')); filterRoomStats('all'); });
    document.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => { setActiveMenu(button); statsRoomPanel.classList.add('hidden'); statsSubmenu.classList.add('hidden'); showResultSection(button.dataset.section); }));
    window.addEventListener('popstate', showHome);
    subjectSelect.addEventListener('change', () => {
      if (subjectSelect.value === 'history') {
        roomSelect.innerHTML = '<option value="6">ม.2/6</option><option value="7">ม.2/7</option><option value="12">ม.2/12</option>';
        roomSelect.value = '6';
      } else {
        roomSelect.innerHTML = '<option value="10">ม.2/10</option><option value="12">ม.2/12</option>';
        roomSelect.value = '10';
      }
    });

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
          const res = await fetch(`${API_URL}?subject=${subject}&room=${room}&studentId=${encodeURIComponent(studentId)}`);
          data = await res.json();
          responseCache.set(cacheKey, data);
        }
        document.getElementById('loading').classList.add('hidden');

        if (data.error || !data.found) {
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
        document.getElementById('student-room').textContent = `ห้อง ม.2/${room}`;
        document.getElementById('student-code').textContent = `รหัส ${studentId}`;
        document.getElementById('student-number').textContent = data.number ? `เลขที่ ${data.number}` : '';

        // Handle announcements section
        const announcementsSection = document.getElementById('announcements-section');
        const announcementsContent = document.getElementById('announcements-content');
        const announcements = data.announcements || data.announcement || null;
        
        if (announcements && announcements.trim()) {
          announcementsContent.innerHTML = `<p class="text-gray-700 text-sm leading-relaxed">${announcements}</p>`;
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
          if (!isPending) card.classList.add('hidden');
          card.style.animationDelay = `${i * 0.05}s`;
          card.style.opacity = '0';
          card.innerHTML = `
            <p class="font-medium text-gray-800 text-sm"${status === 'no_permission' ? ` style="color:${statusTextColor}"` : ''}>${a.name}</p>
            <span class="assignment-status-bar ${textColor}"${status === 'no_permission' ? ` style="color:${statusTextColor};background:rgba(255,255,255,.2)"` : ''}>${statusText}${scoreText ? ` <span class="${scoreColor}">${scoreText}</span>` : ''}</span>

          `;
          grid.appendChild(card);
        });
        const pendingCount = document.getElementById('pending-count');
        pendingCount.textContent = `งานยังไม่ส่ง ${pending} งาน`;
        pendingCount.classList.remove('hidden');
        const pendingMessage = document.createElement('p');
        pendingMessage.id = 'no-pending-message';
        pendingMessage.className = 'col-span-full text-center text-gray-500 py-6';
        pendingMessage.textContent = 'ไม่มีงานที่ค้างส่ง';
        pendingMessage.classList.toggle('hidden', pending > 0);
        grid.appendChild(pendingMessage);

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
            examGrid.appendChild(eCard);
          });
          examSection.classList.remove('hidden');
        } else {
          examGrid.innerHTML = '';
          examSection.classList.add('hidden');
        }

        document.getElementById('results').classList.remove('hidden');
        resultMenuItems.classList.remove('hidden');
        showResultSection('summary-section');
      } catch (err) {
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error-state').classList.remove('hidden');
      }
    });


/* =========================================
   TEACHER LOGIN MODAL CONTROLS
========================================= */

(function initTeacherLogin() {
  function setup() {
    const openButton = document.getElementById("teacher-login-open");
    const closeButton = document.getElementById("teacher-login-close");
    const backdrop = document.getElementById("teacher-login-backdrop");
    const modal = document.getElementById("teacher-login-modal");
    const form = document.getElementById("teacher-login-form");
    const message = document.getElementById("teacher-login-message");

    if (!openButton || !modal) {
      console.error("ไม่พบปุ่มหรือหน้าต่างเข้าสู่ระบบครู");
      return;
    }

    // ป้องกันการผูก Event ซ้ำ
    if (openButton.dataset.initialized === "true") return;
    openButton.dataset.initialized = "true";

    // เปิดหน้าต่าง
    openButton.addEventListener("click", function () {
      modal.hidden = false;
      if (message) message.textContent = "";

      const username = document.getElementById("teacher-username");
      if (username) username.focus();
    });

    // ปิดหน้าต่าง
    function closeModal() {
      modal.hidden = true;
    }

    if (closeButton) {
      closeButton.addEventListener("click", closeModal);
    }

    if (backdrop) {
      backdrop.addEventListener("click", closeModal);
    }

    // ป้องกันการส่งฟอร์มแล้วหน้าเว็บรีโหลด
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (message) {
          message.textContent =
            "หน้าต่างเข้าสู่ระบบทำงานแล้ว แต่ยังไม่ได้เชื่อมต่อระบบตรวจสอบบัญชีครู";
        }
      });
    }

    console.log("Teacher login modal initialized");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup);
  } else {
    setup();
  }
})();

