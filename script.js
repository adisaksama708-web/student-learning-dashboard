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
        statIds.forEach((id) => document.getElementById(id).textContent = "โ€”");
        document.getElementById('subject-room-stats').innerHTML = '';
        statsStatus.textContent = message;
        statsStatus.style.color = "#dc2626";
      };
      statsStatus.textContent = "เธเธณเธฅเธฑเธเนเธซเธฅเธ”เธเนเธญเธกเธนเธฅ...";
      statsStatus.style.color = "#3973c6";
      refreshButton.disabled = true;
      statsPanel.classList.add('stats-loading');

      if (!WEB_APP_URL || !/\/exec(?:$|[?#])/.test(WEB_APP_URL)) {
        showStatsError("เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เนเธซเธฅเธ”เธเนเธญเธกเธนเธฅเนเธ”เน: เธเธฃเธธเธ“เธฒเนเธเน URL เธเธญเธ Google Apps Script Web App เธ—เธตเนเธฅเธเธ—เนเธฒเธขเธ”เนเธงเธข /exec เนเธกเนเนเธเนเธฅเธดเธเธเนเนเธเนเนเธ Google Sheets");
        return;
      }

      window.handleStats = function(data) {
        const hasValidStats = data && data.success === true &&
          [data.totalViews, data.totalAssignments, data.totalSubmitted, data.totalMissing].every((value) =>
            value !== undefined && value !== null && value !== "" && Number.isFinite(Number(value))
          );
        if (!hasValidStats) {
          showStatsError("เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เนเธซเธฅเธ”เธเนเธญเธกเธนเธฅเธชเธ–เธดเธ•เธดเนเธ”เน");
          return;
        }

        document.getElementById("totalViews").textContent = Number(data.totalViews).toLocaleString("th-TH");
        document.getElementById("totalAssignments").textContent = Number(data.totalAssignments).toLocaleString("th-TH");
        document.getElementById("totalSubmitted").textContent = Number(data.totalSubmitted).toLocaleString("th-TH");
        document.getElementById("totalMissing").textContent = Number(data.totalMissing).toLocaleString("th-TH");
        const subjectRoomStats = document.getElementById('subject-room-stats');
        const groups = [{ label: 'เธชเธฑเธเธเธกเธจเธถเธเธฉเธฒ', key: 'เธชเธฑเธเธเธก', rooms: ['10', '12'] }, { label: 'เธเธฃเธฐเธงเธฑเธ•เธดเธจเธฒเธชเธ•เธฃเน', key: 'เธเธฃเธฐเธงเธฑเธ•เธดเธจเธฒเธชเธ•เธฃเน', rooms: ['6', '7', '12'] }];
        subjectRoomStats.innerHTML = groups.map(group => `<div class="subject-group-title">${group.label}</div>${group.rooms.map(room => { const item = data.bySubject?.[group.key]?.[room] || {}; const totalAssignments = Number(item.totalAssignments) || 0; const submitted = Number(item.totalSubmitted) || 0; const missing = Number(item.totalMissing) || 0; const submittedPercent = item.submittedPercent ?? 0; const missingPercent = item.missingPercent ?? 0; const uniqueStudents = item.uniqueStudents ?? 0; const totalNoPermission = item.totalNoPermission ?? 0; const submittedWidth = Math.max(0, Math.min(100, Number(submittedPercent) || 0)); const missingWidth = Math.max(0, Math.min(100, Number(missingPercent) || 0)); return `<div class="room-stat-card"><div class="room-stat-title">${group.label} เธซเนเธญเธ ${room}</div><div class="room-stat-values"><span class="room-stat-total">เธเธฒเธเธ—เธฑเนเธเธซเธกเธ”<strong>${totalAssignments.toLocaleString('th-TH')}</strong></span><span class="room-stat-submitted">เธชเนเธเนเธฅเนเธง<strong>${submitted.toLocaleString('th-TH')}</strong></span><span class="room-stat-missing">เธขเธฑเธเนเธกเนเธชเนเธ<strong>${missing.toLocaleString('th-TH')}</strong></span></div><div class="mt-3"><div class="flex justify-between gap-2 text-[10px] font-semibold"><span class="text-[#31845a]">เธชเนเธเนเธฅเนเธง ${submittedPercent}%</span><span class="text-[#c27a20]">เธขเธฑเธเนเธกเนเธชเนเธ ${missingPercent}%</span></div><div class="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-red-500" aria-label="เธชเธฑเธ”เธชเนเธงเธเธเธฒเธฃเธชเนเธเธเธฒเธ"><div class="h-full bg-[#31845a]" style="width:${submittedWidth}%"></div></div><div class="mt-2 flex justify-between gap-2 text-[10px] font-semibold text-[#748091]"><span>เธเธฑเธเน€เธฃเธตเธขเธ ${uniqueStudents} เธเธ</span><span class="text-right">เนเธกเนเธกเธตเธชเธดเธ—เธเธดเนเธชเนเธ ${totalNoPermission} เธเธฒเธ</span></div></div></div>`; }).join('')}`).join('');
        statsStatus.textContent = "เธญเธฑเธเน€เธ”เธ•เธเนเธญเธกเธนเธฅเนเธฅเนเธง";
        statsStatus.style.color = "#8993a1";
      };

      const oldScript = document.getElementById('stats-jsonp-script');
      if (oldScript) oldScript.remove();
      const script = document.createElement("script");
      script.id = 'stats-jsonp-script';
      script.src = WEB_APP_URL + "?action=stats&callback=handleStats&t=" + Date.now();
      const finishLoading = () => { statsLoading = false; refreshButton.disabled = false; statsPanel.classList.remove('stats-loading'); };
      script.onload = finishLoading;
      script.onerror = function() { showStatsError("เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เนเธซเธฅเธ”เธเนเธญเธกเธนเธฅเธชเธ–เธดเธ•เธดเนเธ”เน"); finishLoading(); };
      document.body.appendChild(script);
    }

    loadWebsiteStats();

    // Added: show only the popup belonging to the student ID just verified.
    const studentPopupOverlay = document.getElementById('studentPopup-overlay');
    const studentPopupTitle = document.getElementById('studentPopup-title');
    const studentPopupValue = document.getElementById('studentPopup-value');
    const studentPopupAck = document.getElementById('studentPopup-ack');
    // เธชเธ–เธฒเธเธฐเธเธดเธงเน€เธเธเธฒเธฐเธเธฒเธฃเธเนเธเธซเธฒเธเธฑเธเน€เธฃเธตเธขเธเนเธ•เนเธฅเธฐเธเธฃเธฑเนเธ เธเนเธญเธเธเธฑเธ callback เน€เธเธดเธ”เธเนเธณ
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
      // เธเธธเธ”เธชเนเธเธ•เนเธญเนเธเธเนเธญเธเธญเธฑเธเธเธฒเธเน€เธ”เธดเธก เธซเธฅเธฑเธเธเธดเธ”เธเนเธญเธเธญเธฑเธเธเธฐเนเธเธเนเธฅเนเธงเน€เธ—เนเธฒเธเธฑเนเธ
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
        const matches = filter === 'all' || (filter === 'social' && el.textContent.includes('เธชเธฑเธเธเธกเธจเธถเธเธฉเธฒ')) || (filter === 'history' && el.textContent.includes('เธเธฃเธฐเธงเธฑเธ•เธดเธจเธฒเธชเธ•เธฃเน'));
        el.classList.toggle('hidden', !matches);
      });
      subjectRoomStats.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.querySelectorAll('[data-room-filter]').forEach(button => button.addEventListener('click', () => filterRoomStats(button.dataset.roomFilter)));

    const formCard = document.querySelector('[data-template-id="search-card"]');
    const resultSections = ['info-card', 'announcements-section', 'assignment-section', 'summary-section', 'exam-section', 'grade-section'];
    const resultMenuItems = document.getElementById('result-menu-items');
   
const showHome = () => {
  // เธเนเธญเธเธเธฅเธเธฒเธฃเธเนเธเธซเธฒเนเธฅเธฐเธเนเธญเธเธงเธฒเธกเนเธเนเธเน€เธ•เธทเธญเธ
  document.getElementById('results').classList.add('hidden');
  document.getElementById('error-state').classList.add('hidden');
  document.getElementById('loading').classList.add('hidden');

  // เธฅเนเธฒเธเธเนเธญเธเธเธฃเธญเธเธฃเธซเธฑเธชเธเธฑเธเน€เธฃเธตเธขเธ
  document.getElementById('student-id').value = '';

  // เธเนเธญเธเน€เธกเธเธนเธเธฅเธเธฒเธฃเธเนเธเธซเธฒ
  if (resultMenuItems) {
    resultMenuItems.classList.add('hidden');
  }

  // เธเนเธญเธเน€เธกเธเธนเธซเธฅเธฑเธ
  const menu = document.getElementById('main-menu');
  if (menu) {
    menu.classList.add('hidden');
  }

  // เธเธฅเธฑเธเนเธเธขเธฑเธเธซเธเนเธฒเธเธฃเธญเธเธฃเธซเธฑเธชเธเธฑเธเน€เธฃเธตเธขเธ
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
        roomSelect.innerHTML = '<option value="6">เธก.2/6</option><option value="7">เธก.2/7</option><option value="12">เธก.2/12</option>';
        roomSelect.value = '6';
      } else {
        roomSelect.innerHTML = '<option value="10">เธก.2/10</option><option value="12">เธก.2/12</option>';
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

        // เน€เธฃเธดเนเธกเธเธดเธงเนเธซเธกเนเน€เธกเธทเนเธญเธเนเธเธซเธฒเธฃเธซเธฑเธชเธเธฑเธเน€เธฃเธตเธขเธเนเธซเธกเน เนเธฅเธฐเธฅเนเธฒเธเธชเธ–เธฒเธเธฐเน€เธ”เธดเธกเธ—เธฑเนเธเธซเธกเธ”
        studentPopupQueueStarted = true;
        studentPopupScoreOpen = false;
        studentPopupScoreHandled = false;
        studentPopupScoreShown = false;
        studentPopupPendingWorkShown = false;
        currentStudentHasScorePopup = false;
        currentStudentHasPendingWork = false;

        // เธญเนเธฒเธ record เธเธฑเธเน€เธฃเธตเธขเธเธ”เนเธงเธขเธฃเธซเธฑเธชเนเธเธ normalize string เน€เธ—เนเธฒเธเธฑเนเธ เนเธกเนเนเธเนเน€เธฅเธเธ—เธตเนเธซเธฃเธทเธญเธเนเธญเธกเธนเธฅ global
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
          // เธเธธเธ”เน€เธฃเธดเนเธกเธเธดเธงเธเธฐเนเธเธเธเนเธญเธ เนเธฅเธฐเธชเนเธเธ•เนเธญเนเธเธเนเธญเธเธญเธฑเธเธเธฒเธเน€เธ”เธดเธกเธซเธฅเธฑเธเธฃเธฑเธเธ—เธฃเธฒเธเน€เธ—เนเธฒเธเธฑเนเธ
          studentPopupScoreOpen = true;
          studentPopupTitle.textContent = popupTitle;
          studentPopupValue.textContent = popupValue;
          studentPopupOverlay.classList.remove('hidden');
          pendingWorkModal.classList.add('hidden');
          lucide.createIcons();
          studentPopupAck.focus();
        } else {
          // เนเธกเนเธเธ record เธซเธฃเธทเธญเธเธฐเนเธเธเธงเนเธฒเธ: เธเนเธฒเธกเธเธฐเนเธเธเนเธฅเธฐเธชเนเธเธ•เนเธญเธเธดเธงเธเธฒเธเน€เธ”เธดเธกเธ—เธฑเธเธ—เธต
          studentPopupScoreHandled = true;
          studentPopupScoreShown = true;
          studentPopupOverlay.classList.add('hidden');
        }

        document.getElementById('student-name').textContent = data.name || '';
        document.getElementById('student-nickname').textContent = data.nickname ? `(${data.nickname})` : '';
        document.getElementById('student-room').textContent = `เธซเนเธญเธ เธก.2/${room}`;
        document.getElementById('student-code').textContent = `เธฃเธซเธฑเธช ${studentId}`;
        document.getElementById('student-number').textContent = data.number ? `เน€เธฅเธเธ—เธตเน ${data.number}` : '';

        // Handle announcements section
        const announcementsSection = document.getElementById('announcements-section');
        const announcementsContent = document.getElementById('announcements-content');
        const announcements = data.announcements || data.announcement || null;
        
        if (announcements && announcements.trim()) {
          announcementsContent.innerHTML = `<p class="text-gray-700 text-sm leading-relaxed">${announcements}</p>`;
          announcementsSection.classList.remove('hidden');
        } else {
          announcementsContent.innerHTML = '<p class="text-gray-500 text-sm italic">เนเธกเนเธกเธตเธเธฃเธฐเธเธฒเธจ</p>';
          announcementsSection.classList.remove('hidden');
        }

        const grid = document.getElementById('assignment-grid');
        grid.innerHTML = '';
        let done = 0, total = 0, pending = 0;
        const assignments = data.assignments || [];
        const pendingStatuses = new Set(['missing', 'เนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเนเธ”เนเธชเนเธ']);
        assignments.forEach((a, i) => {
          total++;
          const normalizedStatus = String(a.status || '').trim().toLowerCase();
          const normalizedStatusText = String(a.statusText || '').trim().toLowerCase();
          const isPending = pendingStatuses.has(normalizedStatus) || pendingStatuses.has(normalizedStatusText) || ['missing', 'เนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเนเธ”เนเธชเนเธ'].some(label => normalizedStatus.includes(label) || normalizedStatusText.includes(label));
          if (isPending) pending++;
          const status = a.status || '';
          let bgColor = 'bg-red-100';
          let borderColor = 'border-red-500';
          let textColor = 'text-red-700';
          let fallbackStatusLabel = 'เธขเธฑเธเนเธกเนเธชเนเธ';
          let statusBackgroundColor = '';
          let statusTextColor = '';
          
          if (status === 'done' || status === true) {
            done++;
            bgColor = 'bg-green-100';
            borderColor = 'border-green-500';
            textColor = 'text-green-700';
            fallbackStatusLabel = 'เธชเนเธเนเธฅเนเธง';
          } else if (status === 'late') {
            done++;
            bgColor = 'bg-yellow-100';
            borderColor = 'border-yellow-500';
            textColor = 'text-yellow-700';
            fallbackStatusLabel = 'เธชเนเธเธเนเธฒ';
          } else if (status === 'absent') {
            bgColor = 'bg-red-900';
            borderColor = 'border-red-900';
            textColor = 'text-red-50';
            fallbackStatusLabel = 'เนเธกเนเธกเธฒเนเธฃเธเน€เธฃเธตเธขเธ';
          } else if (status === 'no_permission') {
            bgColor = '';
            borderColor = '';
            textColor = '';
            fallbackStatusLabel = 'เนเธกเนเธกเธตเธชเธดเธ—เธเธดเนเธชเนเธ';
            statusBackgroundColor = a.statusBackgroundColor || '#000000';
            statusTextColor = a.statusTextColor || '#FFFFFF';
          }
          const statusLabel = status === 'no_permission' ? 'เนเธกเนเธกเธตเธชเธดเธ—เธเธดเนเธชเนเธ' : (a.statusText || fallbackStatusLabel);
          const scoreMatch = String(statusLabel).match(/([+-])\s*\d+(?:\.\d+)?\s*เธเธฐเนเธเธ/);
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
        pendingCount.textContent = `เธเธฒเธเธขเธฑเธเนเธกเนเธชเนเธ ${pending} เธเธฒเธ`;
        pendingCount.classList.remove('hidden');
        const pendingMessage = document.createElement('p');
        pendingMessage.id = 'no-pending-message';
        pendingMessage.className = 'col-span-full text-center text-gray-500 py-6';
        pendingMessage.textContent = 'เนเธกเนเธกเธตเธเธฒเธเธ—เธตเนเธเนเธฒเธเธชเนเธ';
        pendingMessage.classList.toggle('hidden', pending > 0);
        grid.appendChild(pendingMessage);

        // Show only unsubmitted assignments in the announcement-style popup.
        pendingWorkList.innerHTML = '';
        if (pending > 0) {
          const pendingItems = assignments.filter((a) => {
            const status = String(a.status || '').trim().toLowerCase();
            const statusText = String(a.statusText || '').trim().toLowerCase();
            return pendingStatuses.has(status) || pendingStatuses.has(statusText) || ['missing', 'เนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเธชเนเธ', 'เธขเธฑเธเนเธกเนเนเธ”เนเธชเนเธ'].some(label => status.includes(label) || statusText.includes(label));
          });
          pendingItems.forEach((assignment) => {
            const item = document.createElement('div');
            const isAbsent = String(assignment.status || '').trim().toLowerCase() === 'absent';
            item.className = isAbsent ? 'pending-dark-card' : '';
            item.innerHTML = `<span class="pending-work-name">${assignment.name || 'เธเธฒเธเธ—เธตเนเธขเธฑเธเนเธกเนเธชเนเธ'}</span><span class="pending-work-status">${isAbsent ? 'เนเธกเนเธกเธฒเนเธฃเธเน€เธฃเธตเธขเธ' : 'เธขเธฑเธเนเธกเนเธชเนเธ'}</span>`;
            pendingWorkList.appendChild(item);
          });
          pendingWorkTotal.textContent = '';
        } else {
          const emptyMessage = document.createElement('p');
          emptyMessage.className = 'py-4 text-center text-gray-500';
          emptyMessage.textContent = 'เนเธกเนเธกเธตเธเธฒเธเธ—เธตเนเธขเธฑเธเนเธกเนเธชเนเธ';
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
          progressText.textContent = `เธชเนเธเนเธฅเนเธง ${done} เธเธฒเธ ${total} เธเธฒเธ (${pct}%)`;
          const latestWorkUpdate = data.latestWorkUpdateAt || data.latestWorkUpdate;
          const updateBreak = document.createElement('br');
          progressText.appendChild(updateBreak);
          progressText.appendChild(document.createTextNode(latestWorkUpdate ? `เธเธฃเธนเธญเธฑเธเน€เธ”เธ•เธชเธ–เธฒเธเธฐเธเธฒเธเธฅเนเธฒเธชเธธเธ” ${latestWorkUpdate}` : 'เธขเธฑเธเนเธกเนเธกเธตเธเนเธญเธกเธนเธฅเธเธฒเธฃเธญเธฑเธเน€เธ”เธ•'));
        } else {
          summarySection.classList.add('hidden');
        }

        // Handle exam/scores data
        const examSection = document.getElementById('exam-section');
        const examGrid = document.getElementById('exam-grid');
        
        // Support both data.exams and data.scores, filter out undefined values
        const allExams = (data.exams || data.scores || []).filter(e => e && e.name && e.score !== undefined && e.score !== 'undefined');
        const grades = allExams.filter(e => /เน€เธเธฃเธ”|grade/i.test(String(e.name)));
        const exams = allExams.filter(e => !/เน€เธเธฃเธ”|grade/i.test(String(e.name)));
        const gradeSection = document.getElementById('grade-section');
        const gradeContent = document.getElementById('grade-content');
        if (grades.length > 0) {
          gradeContent.innerHTML = '';
          grades.forEach(g => {
            const gradeCard = document.createElement('div');
            gradeCard.className = 'w-full max-w-md rounded-xl p-5 border-2 border-amber-500 bg-white/80 shadow-sm text-center';
            const gradeNumber = Number(String(g.score).replace(/[^0-9.]/g, ''));
            const encouragementMap = {
              1: 'เธชเธนเนเธญเธตเธเธเธดเธ”',
              1.5: 'เธกเธฒเธญเธตเธเธซเธเนเธญเธข เธ—เธณเนเธ”เนเธญเธขเธนเนเนเธฅเนเธง',
              2: 'เธญเธ”เธ—เธเธญเธตเธเธซเธเนเธญเธข เธเธฃเธถเนเธเธ—เธฒเธเนเธฅเนเธง',
              2.5: 'เธกเธฒเธ–เธนเธเธ—เธฒเธเนเธฅเนเธง เนเธเธเธฑเธเธ•เนเธญ',
              3: 'เธ—เธฃเธเธกเธฒเธ”เธตเนเธฅเนเธงเธกเธฒเธ',
              3.5: 'เน€เธเนเธเธกเธฒเธ เธญเธตเธเธเธดเธ”เธเธฐเธ—เนเธญเธเนเธฅเนเธง',
              4: 'เน€เธเนเธเธ—เธตเนเธชเธธเธ” เธ—เนเธญเธเธเธญเธฃเนเธกเธกเธฒเธ'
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
              ? 'เธขเธฑเธเนเธกเนเธกเธตเธเนเธญเธกเธนเธฅเธเนเธฒเน€เธเธฅเธตเนเธข'
              : `เธเธฐเนเธเธเน€เธเธฅเธตเนเธขเธซเนเธญเธ ${e.classAverage}`;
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
   TEACHER LOGIN - GOOGLE APPS SCRIPT
   Uses hidden form POST + iframe bridge (no password in URL)
========================================= */
(function initTeacherLogin() {
  function setup() {
    const openButton = document.getElementById("teacher-login-open");
    const closeButton = document.getElementById("teacher-login-close");
    const backdrop = document.getElementById("teacher-login-backdrop");
    const modal = document.getElementById("teacher-login-modal");
    const form = document.getElementById("teacher-login-form");
    const message = document.getElementById("teacher-login-message");
    const usernameInput = document.getElementById("teacher-username");
    const passwordInput = document.getElementById("teacher-password");

    if (!openButton || !modal || !form || !usernameInput || !passwordInput) {
      console.error("Teacher login: เนเธกเนเธเธเธญเธเธเนเธเธฃเธฐเธเธญเธ HTML เธ—เธตเนเธเธณเน€เธเนเธ");
      return;
    }
    if (openButton.dataset.initialized === "true") return;
    openButton.dataset.initialized = "true";

    let pendingNonce = "";
    let loginTimeout = null;
    let loginFrame = document.getElementById("teacher-login-frame");
    if (!loginFrame) {
      loginFrame = document.createElement("iframe");
      loginFrame.name = "teacher-login-frame";
      loginFrame.id = "teacher-login-frame";
      loginFrame.title = "Teacher login response";
      loginFrame.style.display = "none";
      loginFrame.setAttribute("aria-hidden", "true");
      document.body.appendChild(loginFrame);
    }

    let postForm = document.getElementById("teacher-login-post-form");
    if (!postForm) {
      postForm = document.createElement("form");
      postForm.id = "teacher-login-post-form";
      postForm.method = "POST";
      postForm.action = WEB_APP_URL;
      postForm.target = loginFrame.name;
      postForm.acceptCharset = "UTF-8";
      postForm.style.display = "none";
      ["action", "username", "password", "nonce"].forEach((name) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        postForm.appendChild(input);
      });
      document.body.appendChild(postForm);
    }

    const postField = (name) => postForm.querySelector(`[name="${name}"]`);
    const setMessage = (text, isError = false) => {
      if (!message) return;
      message.textContent = text;
      message.style.color = isError ? "#dc2626" : "#16834a";
    };
    const makeNonce = () => {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      const bytes = new Uint8Array(24);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    };

    openButton.addEventListener("click", () => {
      modal.hidden = false;
      setMessage("");
      usernameInput.focus();
    });

    function closeModal() {
      modal.hidden = true;
      if (passwordInput) passwordInput.value = "";
    }
    if (closeButton) closeButton.addEventListener("click", closeModal);
    if (backdrop) backdrop.addEventListener("click", closeModal);

    // Apps Script HtmlService response sends a message back to this page.
    window.addEventListener("message", (event) => {
      const data = event.data;
      if (!data || data.type !== "TEACHER_LOGIN_RESULT" || !pendingNonce) return;
      if (data.nonce !== pendingNonce) return;
      clearTimeout(loginTimeout);
      pendingNonce = "";

      const submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = false;

      if (!data.success) {
        setMessage(data.message || "เธเธทเนเธญเธเธนเนเนเธเนเธซเธฃเธทเธญเธฃเธซเธฑเธชเธเนเธฒเธเนเธกเนเธ–เธนเธเธ•เนเธญเธ", true);
        passwordInput.value = "";
        passwordInput.focus();
        return;
      }

      // Store only the short-lived session token, never the password.
      try {
        sessionStorage.setItem("teacherSessionToken", data.token);
        sessionStorage.setItem("teacherRole", data.role);
        sessionStorage.setItem("teacherUsername", data.username);
      } catch (storageError) {
        console.warn("เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธ session เนเธ sessionStorage เนเธ”เน", storageError);
      }

      passwordInput.value = "";
      setMessage("เน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธเธชเธณเน€เธฃเนเธ โ€” " + data.username + " (" + data.role + ")");
      form.dispatchEvent(new CustomEvent("teacherlogin:success", { detail: {
        username: data.username,
        role: data.role,
        token: data.token
      }}));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      if (!username || !password) {
        setMessage("เธเธฃเธธเธ“เธฒเธเธฃเธญเธเธเธทเนเธญเธเธนเนเนเธเนเนเธฅเธฐเธฃเธซเธฑเธชเธเนเธฒเธ", true);
        return;
      }
      if (!WEB_APP_URL || !/\/exec(?:$|[?#])/.test(WEB_APP_URL)) {
        setMessage("เนเธกเนเธเธ URL เธเธญเธ Apps Script Web App", true);
        return;
      }

      pendingNonce = makeNonce();
      postField("action").value = "teacherLogin";
      postField("username").value = username;
      postField("password").value = password;
      postField("nonce").value = pendingNonce;

      const submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      setMessage("เธเธณเธฅเธฑเธเธ•เธฃเธงเธเธชเธญเธเธเธฑเธเธเธตเธเธฃเธนโ€ฆ");
      postForm.submit();

      clearTimeout(loginTimeout);
      loginTimeout = setTimeout(() => {
        if (!pendingNonce) return;
        pendingNonce = "";
        if (submitButton) submitButton.disabled = false;
        setMessage("เนเธกเนเนเธ”เนเธฃเธฑเธเธเธณเธ•เธญเธเธเธฒเธเธฃเธฐเธเธ เธเธฃเธธเธ“เธฒเธ•เธฃเธงเธเธชเธญเธเธงเนเธฒเนเธ”เนเธญเธฑเธเน€เธ”เธ• Apps Script เน€เธเนเธเน€เธงเธญเธฃเนเธเธฑเธเธฅเนเธฒเธชเธธเธ”เนเธฅเนเธง", true);
      }, 25000);
    });

    console.log("Teacher login initialized");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup);
  } else {
    setup();
  }
})();
